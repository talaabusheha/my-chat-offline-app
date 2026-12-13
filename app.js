(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const input = $("fileInput");
  const statusEl = $("status");
  const welcome = $("welcome");
  const chatArea = $("chatArea");
  const messagesEl = $("messages");
  const titleEl = $("chatTitle");
  const subEl = $("chatSub");
  const searchEl = $("search");
  const resultInfo = $("resultInfo");
  const olderBtn = $("older");
  const progress = $("progress");
  const progressBar = $("progressBar");
  const progressDetail = $("progressDetail");
  const deleteBtn = $("deleteSaved");
  const recoveryBar = $("recoveryBar");
  const retryBtn = $("retryBtn");
  const essentialBtn = $("essentialBtn");
  const directViewBtn = $("directViewBtn");
  const discardStagingBtn = $("discardStagingBtn");
  const backToChatBtn = $("backToChatBtn");
  const storageInfoEl = $("storageInfo");
  const meSelectWrap = $("meSelectWrap");
  const meSelect = $("meSelect");
  const modeBadge = $("modeBadge");

  const META_NAME = "meta.json";
  const STATE_NAME = "import_state.json";
  const LEGACY_ZIP_NAME = "conversation.zip";
  const ESSENTIAL_DIR = "essential_cache";
  const CHUNK_SIZE = 2 * 1024 * 1024; // 2 MB bounded chunks for iOS Safari stability
  const PAGE_SIZE = 400;
  const IDB_NAME = "my_chat_offline_db";
  const IDB_STORE = "kv";

  let zipFile = null;
  let entries = [];
  let byExact = new Map();
  let byBase = new Map();
  let byLoose = new Map();
  let essentialMap = new Map(); // normalized key -> filename in essential_cache/ or IDB key
  let allMessages = [];
  let sendersList = [];
  let visibleStart = 0;
  let contactName = "";
  let myName = "";
  let currentArchiveName = "";
  let currentMode = "none"; // "full-zip" | "essential" | "idb-essential" | "direct" | "txt"
  let currentMeta = null;
  let objectUrls = [];
  let decodedOpusUrls = new Map();
  let pendingFile = null;
  let pendingParsed = null; // { entries, chosenTxtName, chatText, messages, contactGuess }
  let isImporting = false;
  let opusDecoderLoader = null;
  let opfsWorker = null;
  let workerSeq = 1;
  const workerPending = new Map();

  // ---- Utilities ----
  const BIDI_RE = /[\u200e\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g;
  const ARABIC_DIGITS = { "٠": "0", "١": "1", "٢": "2", "٣": "3", "٤": "4", "٥": "5", "٦": "6", "٧": "7", "٨": "8", "٩": "9",
                          "۰": "0", "۱": "1", "۲": "2", "۳": "3", "۴": "4", "۵": "5", "۶": "6", "۷": "7", "۸": "8", "۹": "9" };

  function stripBidi(s) {
    return (s || "").replace(BIDI_RE, "");
  }

  function toAsciiDigits(s) {
    return (s || "").replace(/[٠-٩۰-۹]/g, (ch) => ARABIC_DIGITS[ch] || ch);
  }

  function baseName(s) {
    const clean = stripBidi(s || "").replace(/\\/g, "/");
    return (clean.split("/").pop() || clean);
  }

  function normKey(s) {
    let clean = stripBidi(s || "").replace(/\\/g, "/").trim();
    if (clean.startsWith("./")) clean = clean.slice(2);
    if (typeof clean.normalize === "function") clean = clean.normalize("NFC");
    return clean.toLowerCase();
  }

  function looseKey(s) {
    return normKey(baseName(s)).replace(/[\s_()-]+/g, "");
  }

  function formatBytes(bytes) {
    if (!Number.isFinite(bytes) || bytes < 0) return "0 B";
    if (bytes >= 1024 * 1024 * 1024) return (bytes / (1024 * 1024 * 1024)).toFixed(2) + " GB";
    if (bytes >= 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + " MB";
    if (bytes >= 1024) return (bytes / 1024).toFixed(0) + " KB";
    return bytes + " B";
  }

  function mime(name) {
    const ext = (baseName(name).split(".").pop() || "").toLowerCase();
    return (
      {
        jpg: "image/jpeg",
        jpeg: "image/jpeg",
        png: "image/png",
        webp: "image/webp",
        gif: "image/gif",
        heic: "image/heic",
        mp4: "video/mp4",
        mov: "video/quicktime",
        m4v: "video/x-m4v",
        "3gp": "video/3gpp",
        opus: 'audio/ogg; codecs="opus"',
        ogg: 'audio/ogg; codecs="opus"',
        mp3: "audio/mpeg",
        m4a: "audio/mp4",
        aac: "audio/aac",
        wav: "audio/wav",
        amr: "audio/amr",
        pdf: "application/pdf",
        txt: "text/plain; charset=utf-8",
        vcf: "text/vcard"
      }[ext] || "application/octet-stream"
    );
  }

  function makeEl(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }

  function sayStatus(text, kind) {
    statusEl.textContent = text || "";
    statusEl.className = "status" + (kind ? " " + kind : "");
  }

  function setProgress(pct, detail) {
    progress.classList.remove("hidden");
    progressBar.style.width = Math.max(0, Math.min(100, pct)) + "%";
    if (detail) {
      progressDetail.textContent = detail;
      progressDetail.classList.remove("hidden");
    } else {
      progressDetail.classList.add("hidden");
    }
  }

  function hideProgress() {
    progress.classList.add("hidden");
    progressBar.style.width = "0%";
    progressDetail.classList.add("hidden");
    progressDetail.textContent = "";
  }

  function setRecoveryActions(opts) {
    const {
      retry = false,
      essential = false,
      direct = false,
      discardStaging = false,
      backToChat = false
    } = opts || {};
    retryBtn.classList.toggle("hidden", !retry);
    essentialBtn.classList.toggle("hidden", !essential);
    directViewBtn.classList.toggle("hidden", !direct);
    discardStagingBtn.classList.toggle("hidden", !discardStaging);
    backToChatBtn.classList.toggle("hidden", !backToChat);
    const any = retry || essential || direct || discardStaging || backToChat;
    recoveryBar.classList.toggle("hidden", !any);
  }

  function revokeUrls() {
    for (const u of objectUrls) {
      try { URL.revokeObjectURL(u); } catch (_) {}
    }
    objectUrls = [];
    decodedOpusUrls.clear();
  }

  function objectUrl(blob) {
    const u = URL.createObjectURL(blob);
    objectUrls.push(u);
    return u;
  }

  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  // ---- Resilient File Slice Reader (Never uses File.stream()) ----
  async function readSliceWithRetry(file, start, end, retries = 3) {
    let lastErr = null;
    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        const slice = file.slice(start, end);
        return await slice.arrayBuffer();
      } catch (err) {
        lastErr = err;
        if (attempt < retries) {
          await sleep(120 * Math.pow(2, attempt));
        }
      }
    }
    const name = (lastErr && lastErr.name) || "ReadError";
    const msg = (lastErr && lastErr.message) || String(lastErr || "Unknown read error");
    const wrapped = new Error(`تعذّر قراءة جزء من الملف (${start}-${end}) [${name}: ${msg}]`);
    wrapped.name = name;
    throw wrapped;
  }

  // ---- OPFS & IndexedDB Helpers ----
  function hasOPFS() {
    return !!(navigator.storage && typeof navigator.storage.getDirectory === "function");
  }

  async function getAppDir() {
    if (!hasOPFS()) {
      throw new Error("التخزين المحلي OPFS غير متاح في هذا المتصفح.");
    }
    return await navigator.storage.getDirectory();
  }

  async function readOpfsJson(dir, name) {
    try {
      const h = await dir.getFileHandle(name);
      const f = await h.getFile();
      const txt = await f.text();
      return txt ? JSON.parse(txt) : null;
    } catch (_) {
      return null;
    }
  }

  async function writeOpfsTextMain(dir, name, text) {
    const h = await dir.getFileHandle(name, { create: true });
    if (typeof h.createWritable === "function") {
      const w = await h.createWritable();
      try {
        await w.write(text);
        await w.close();
        return;
      } catch (e) {
        try { await w.abort(); } catch (_) {}
        throw e;
      }
    }
    throw new Error("لا توجد واجهة كتابة صالحة على المسار الرئيسي.");
  }

  function openIdb() {
    return new Promise((resolve, reject) => {
      if (!("indexedDB" in window)) {
        reject(new Error("IndexedDB غير مدعوم."));
        return;
      }
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error("تعذّر فتح IndexedDB."));
    });
  }

  async function idbPut(key, val) {
    const db = await openIdb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, "readwrite");
      tx.objectStore(IDB_STORE).put(val, key);
      tx.oncomplete = () => { db.close(); resolve(); };
      tx.onerror = () => { const err = tx.error; db.close(); reject(err); };
    });
  }

  async function idbGet(key) {
    const db = await openIdb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, "readonly");
      const req = tx.objectStore(IDB_STORE).get(key);
      req.onsuccess = () => { db.close(); resolve(req.result); };
      req.onerror = () => { const err = req.error; db.close(); reject(err); };
    });
  }

  async function idbClearAll() {
    if (!("indexedDB" in window)) return;
    try {
      const db = await openIdb();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, "readwrite");
        tx.objectStore(IDB_STORE).clear();
        tx.oncomplete = () => { db.close(); resolve(); };
        tx.onerror = () => { db.close(); reject(tx.error); };
      });
    } catch (_) {}
  }

  // ---- Worker RPC ----
  function getWorker() {
    if (typeof Worker === "undefined") return null;
    if (!opfsWorker) {
      opfsWorker = new Worker("./opfs-worker.js");
      opfsWorker.onmessage = (event) => {
        const { id, ok, result, error } = event.data || {};
        const p = workerPending.get(id);
        if (!p) return;
        workerPending.delete(id);
        if (ok) p.resolve(result);
        else {
          const err = new Error((error && error.message) || "خطأ في عامل التخزين.");
          err.name = (error && error.name) || "WorkerError";
          p.reject(err);
        }
      };
      opfsWorker.onerror = (event) => {
        const err = new Error(event.message || "توقف عامل التخزين OPFS.");
        for (const p of workerPending.values()) p.reject(err);
        workerPending.clear();
        try { opfsWorker.terminate(); } catch (_) {}
        opfsWorker = null;
      };
    }
    return opfsWorker;
  }

  function callWorker(cmd, payload, transferables) {
    const w = getWorker();
    if (!w) return Promise.reject(new Error("Web Worker غير متاح."));
    const id = workerSeq++;
    return new Promise((resolve, reject) => {
      workerPending.set(id, { resolve, reject });
      w.postMessage({ id, cmd, payload }, transferables || []);
    });
  }

  async function writeMetaSafe(meta) {
    currentMeta = meta;
    if (hasOPFS()) {
      try {
        await callWorker("writeMeta", { meta });
        return;
      } catch (_) {
        const dir = await getAppDir();
        await writeOpfsTextMain(dir, META_NAME, JSON.stringify(meta));
        return;
      }
    }
    await idbPut("meta", meta);
  }

  async function updateStorageInfo() {
    try {
      const parts = [];
      let persisted = null;
      if (navigator.storage && navigator.storage.persisted) {
        try { persisted = await navigator.storage.persisted(); } catch (_) {}
      }
      if (navigator.storage && navigator.storage.estimate) {
        const est = await navigator.storage.estimate();
        const quota = est.quota || 0;
        const usage = est.usage || 0;
        const free = Math.max(0, quota - usage);
        if (quota > 0) {
          parts.push(`المساحة المتاحة للتطبيق: ${formatBytes(free)} من أصل ${formatBytes(quota)} (المستخدم: ${formatBytes(usage)})`);
        }
      }
      if (persisted !== null) {
        parts.push(`الحفظ الدائم: ${persisted ? "مفعّل" : "غير مضمون من النظام"}`);
      }
      parts.push(`التخزين OPFS: ${hasOPFS() ? "متاح" : "غير متاح (IndexedDB بديل)"}`);
      if (parts.length) {
        storageInfoEl.textContent = parts.join(" • ");
        storageInfoEl.classList.remove("hidden");
      }
    } catch (_) {}
  }

  // ---- ZIP & ZIP64 Parser ----
  function u64(dv, p) {
    return Number(dv.getBigUint64(p, true));
  }

  function decodeZipName(bytes, flags) {
    if (flags & 0x0800) {
      return new TextDecoder("utf-8", { fatal: false }).decode(bytes);
    }
    try {
      return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    } catch (_) {
      return new TextDecoder("windows-1252", { fatal: false }).decode(bytes);
    }
  }

  async function readZipDirectory(file) {
    if (file.size < 22) {
      throw new Error("الملف صغير جداً ولا يمثل أرشيف ZIP صالحاً.");
    }
    const tailLen = Math.min(file.size, 70 * 1024);
    const tailStart = file.size - tailLen;
    const tail = await readSliceWithRetry(file, tailStart, file.size);
    const tv = new DataView(tail);

    let e = -1;
    const minPos = Math.max(0, tv.byteLength - 65557);
    for (let i = tv.byteLength - 22; i >= minPos; i--) {
      if (tv.getUint32(i, true) === 0x06054b50) {
        const commentLen = tv.getUint16(i + 20, true);
        if (i + 22 + commentLen === tv.byteLength) {
          e = i;
          break;
        }
        if (e < 0) e = i; // fallback if trailing garbage exists
      }
    }
    if (e < 0) {
      throw new Error("لم أستطع قراءة فهرس ZIP (EOCD غير موجود). تأكدي أن التصدير اكتمل.");
    }

    let count = tv.getUint16(e + 10, true);
    let cdSize = tv.getUint32(e + 12, true);
    let cdOffset = tv.getUint32(e + 16, true);
    const absEocd = tailStart + e;

    const needsZip64 = count === 0xffff || cdSize === 0xffffffff || cdOffset === 0xffffffff;
    if (absEocd >= 20) {
      const locBuf = await readSliceWithRetry(file, absEocd - 20, absEocd);
      const lv = new DataView(locBuf);
      if (lv.getUint32(0, true) === 0x07064b50) {
        const zoff = u64(lv, 8);
        if (!Number.isSafeInteger(zoff) || zoff + 56 > file.size) {
          throw new Error("موضع فهرس ZIP64 خارج حدود الملف.");
        }
        const zbuf = await readSliceWithRetry(file, zoff, zoff + 56);
        const zv = new DataView(zbuf);
        if (zv.getUint32(0, true) !== 0x06064b50) {
          throw new Error("ملف ZIP64 غير مكتمل أو تالف.");
        }
        count = u64(zv, 32);
        cdSize = u64(zv, 40);
        cdOffset = u64(zv, 48);
      } else if (needsZip64) {
        throw new Error("الأرشيف يتطلب ZIP64 لكن سجل ZIP64 Locator مفقود.");
      }
    }

    if (
      !Number.isSafeInteger(cdOffset) ||
      !Number.isSafeInteger(cdSize) ||
      cdOffset < 0 ||
      cdSize <= 0 ||
      cdOffset + cdSize > file.size
    ) {
      throw new Error("فهرس ZIP المركزي يتجاوز حدود الملف (قد يكون الأرشيف ناقصاً).");
    }
    if (cdSize > 256 * 1024 * 1024) {
      throw new Error("فهرس ZIP أكبر من الحد المدعوم في المتصفح (256 MB).");
    }

    const cdBuf = await readSliceWithRetry(file, cdOffset, cdOffset + cdSize);
    const dv = new DataView(cdBuf);
    const list = [];
    let p = 0;

    for (let i = 0; i < count && p + 46 <= dv.byteLength; i++) {
      if (dv.getUint32(p, true) !== 0x02014b50) break;
      const flags = dv.getUint16(p + 8, true);
      const method = dv.getUint16(p + 10, true);
      let comp = BigInt(dv.getUint32(p + 20, true));
      let uncomp = BigInt(dv.getUint32(p + 24, true));
      const nl = dv.getUint16(p + 28, true);
      const el = dv.getUint16(p + 30, true);
      const cl = dv.getUint16(p + 32, true);
      let diskStart = BigInt(dv.getUint16(p + 34, true));
      let off = BigInt(dv.getUint32(p + 42, true));

      if (p + 46 + nl + el + cl > dv.byteLength) break;
      const nameBytes = new Uint8Array(cdBuf, p + 46, nl);
      const name = decodeZipName(nameBytes, flags);
      const extraStart = p + 46 + nl;
      const extraEnd = extraStart + el;

      if (
        comp === 0xffffffffn ||
        uncomp === 0xffffffffn ||
        off === 0xffffffffn ||
        diskStart === 0xffffn
      ) {
        let q = extraStart;
        while (q + 4 <= extraEnd) {
          const id = dv.getUint16(q, true);
          const len = dv.getUint16(q + 2, true);
          q += 4;
          if (q + len > extraEnd) break;
          if (id === 1) {
            let r = q;
            if (uncomp === 0xffffffffn && r + 8 <= q + len) {
              uncomp = dv.getBigUint64(r, true);
              r += 8;
            }
            if (comp === 0xffffffffn && r + 8 <= q + len) {
              comp = dv.getBigUint64(r, true);
              r += 8;
            }
            if (off === 0xffffffffn && r + 8 <= q + len) {
              off = dv.getBigUint64(r, true);
              r += 8;
            }
            if (diskStart === 0xffffn && r + 4 <= q + len) {
              diskStart = BigInt(dv.getUint32(r, true));
            }
            break;
          }
          q += len;
        }
      }

      const compSize = Number(comp);
      const uncompSize = Number(uncomp);
      const localOffset = Number(off);
      if (
        Number.isSafeInteger(compSize) &&
        Number.isSafeInteger(uncompSize) &&
        Number.isSafeInteger(localOffset) &&
        !name.endsWith("/")
      ) {
        list.push({ name, flags, method, compSize, uncompSize, localOffset });
      }
      p += 46 + nl + el + cl;
    }
    return list;
  }

  function makeChunkedBlobStream(file, start, end) {
    let pos = start;
    const SLICE_STEP = 512 * 1024; // 512 KB stream slices for low memory
    return new ReadableStream({
      async pull(controller) {
        if (pos >= end) {
          controller.close();
          return;
        }
        const next = Math.min(end, pos + SLICE_STEP);
        const buf = await readSliceWithRetry(file, pos, next);
        pos = next;
        controller.enqueue(new Uint8Array(buf));
      }
    });
  }

  async function extractFromZipFile(file, entry) {
    if (entry.flags & 1) {
      throw new Error("يوجد ملف مشفّر داخل ZIP ولا يمكن فتحه.");
    }
    if (entry.localOffset + 30 > file.size) {
      throw new Error("موضع الملف داخل الأرشيف غير صالح: " + entry.name);
    }
    const head = await readSliceWithRetry(file, entry.localOffset, entry.localOffset + 30);
    const hv = new DataView(head);
    if (hv.getUint32(0, true) !== 0x04034b50) {
      throw new Error("تعذّر قراءة رأس الملف: " + entry.name);
    }
    const start = entry.localOffset + 30 + hv.getUint16(26, true) + hv.getUint16(28, true);
    const end = start + entry.compSize;
    if (end > file.size) {
      throw new Error("بيانات الملف مبتورة داخل الأرشيف: " + entry.name);
    }
    const contentType = mime(entry.name);

    if (entry.method === 0) {
      return file.slice(start, end, contentType);
    }
    if (entry.method === 8) {
      if (typeof DecompressionStream === "undefined") {
        throw new Error("هذا المتصفح لا يدعم DecompressionStream('deflate-raw'). حدّثي iOS/Safari.");
      }
      try {
        const stream = makeChunkedBlobStream(file, start, end).pipeThrough(
          new DecompressionStream("deflate-raw")
        );
        const reader = stream.getReader();
        const chunks = [];
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          if (value && value.byteLength) chunks.push(value);
        }
        return new Blob(chunks, { type: contentType });
      } catch (e) {
        throw new Error("تعذّر فك ضغط " + baseName(entry.name) + " (" + (e.message || e.name) + ")");
      }
    }
    throw new Error("طريقة ضغط غير مدعومة داخل ZIP (" + entry.method + "): " + entry.name);
  }

  async function extractEntry(entryOrRef) {
    if (currentMode === "essential") {
      const cacheKey = essentialMap.get(normKey(entryOrRef.name)) || essentialMap.get(normKey(baseName(entryOrRef.name)));
      if (!cacheKey) {
        throw new Error("هذا المرفق غير محفوظ في وضع توفير المساحة (ربما تم استثناء الملفات الكبيرة مثل الفيديو).");
      }
      const dir = await getAppDir();
      const essDir = await dir.getDirectoryHandle(ESSENTIAL_DIR);
      const fh = await essDir.getFileHandle(cacheKey);
      const f = await fh.getFile();
      return f.slice(0, f.size, mime(entryOrRef.name));
    }
    if (currentMode === "idb-essential") {
      const cacheKey = essentialMap.get(normKey(entryOrRef.name)) || essentialMap.get(normKey(baseName(entryOrRef.name)));
      if (!cacheKey) {
        throw new Error("هذا المرفق غير محفوظ في وضع توفير المساحة.");
      }
      const rec = await idbGet("file:" + cacheKey);
      if (!rec) throw new Error("المرفق غير موجود في الذاكرة المحلية.");
      return new Blob([rec], { type: mime(entryOrRef.name) });
    }
    if (!zipFile) {
      throw new Error("ملف الأرشيف غير مفتوح حالياً.");
    }
    return await extractFromZipFile(zipFile, entryOrRef);
  }

  // ---- Indexing & Attachment Lookup ----
  function buildEntryIndexes(list) {
    byExact.clear();
    byBase.clear();
    byLoose.clear();
    for (const e of list) {
      const exact = normKey(e.name);
      const base = normKey(baseName(e.name));
      const loose = looseKey(e.name);
      if (!byExact.has(exact)) byExact.set(exact, e);
      if (!byBase.has(base)) byBase.set(base, []);
      byBase.get(base).push(e);
      if (!byLoose.has(loose)) byLoose.set(loose, []);
      byLoose.get(loose).push(e);
    }
  }

  function findEntry(name) {
    if (!name) return null;
    const exact = normKey(name);
    if (byExact.has(exact)) return byExact.get(exact);
    const base = normKey(baseName(name));
    const list = byBase.get(base);
    if (list && list.length) return list[0];
    const loose = looseKey(name);
    const llist = byLoose.get(loose);
    if (llist && llist.length) return llist[0];
    return null;
  }

  // ---- WhatsApp Chat Parser ----
  const MEDIA_EXT_RE =
    "(?:opus|ogg|mp3|m4a|aac|wav|amr|3gp|jpg|jpeg|png|webp|gif|heic|mp4|mov|m4v|pdf|vcf|docx?|xlsx?|pptx?|zip)";

  function detectDateOrder(lines) {
    let dmyVotes = 0;
    let mdyVotes = 0;
    const dateHeadRe = /^\s*(?:\[)?(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})/;
    for (let i = 0; i < lines.length && i < 2000; i++) {
      const clean = toAsciiDigits(stripBidi(lines[i]));
      const m = clean.match(dateHeadRe);
      if (!m) continue;
      const a = +m[1];
      const b = +m[2];
      if (a > 12 && b <= 12) dmyVotes++;
      else if (b > 12 && a <= 12) mdyVotes++;
    }
    return mdyVotes > dmyVotes ? "MDY" : "DMY";
  }

  function parseDate(dateStr, timeStr, dateOrder) {
    const cleanDate = toAsciiDigits(stripBidi(dateStr)).trim();
    const m = cleanDate.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})$/);
    if (!m) return null;
    let a = +m[1];
    let b = +m[2];
    let y = +m[3];
    if (y < 100) y += y < 70 ? 2000 : 1900;

    let day, month;
    if (dateOrder === "MDY") {
      month = a;
      day = b;
      if (month > 12 && day <= 12) {
        day = a;
        month = b;
      }
    } else {
      day = a;
      month = b;
      if (month > 12 && day <= 12) {
        month = a;
        day = b;
      }
    }

    const cleanTime = toAsciiDigits(stripBidi(timeStr)).trim();
    const tm = cleanTime.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*([AP]M|ص|م)?$/i);
    let hh = 0, mm = 0, ss = 0;
    if (tm) {
      hh = +tm[1];
      mm = +tm[2];
      ss = +(tm[3] || 0);
      const ap = (tm[4] || "").toUpperCase();
      if ((ap === "PM" || ap === "م") && hh < 12) hh += 12;
      if ((ap === "AM" || ap === "ص") && hh === 12) hh = 0;
    }

    const d = new Date(y, month - 1, day, hh, mm, ss);
    const dayKey =
      y +
      "-" +
      String(month).padStart(2, "0") +
      "-" +
      String(day).padStart(2, "0");
    return { date: d, dayKey, time: stripBidi(timeStr).trim() };
  }

  function extractAttachments(body) {
    const clean = stripBidi(body || "");
    const results = [];
    const seen = new Set();

    function addFound(raw) {
      const f = stripBidi(raw).trim().replace(/[),.;]+$/, "");
      if (!f) return;
      const k = normKey(f);
      if (!seen.has(k)) {
        seen.add(k);
        results.push(f);
      }
    }

    // 1. iOS WhatsApp format: <attached: filename.ext> or <مرفق: filename.ext> / <مُرفق: filename.ext>
    const iosRe = new RegExp(
      `<\\s*(?:attached|مُ?رفق)\\s*:\\s*([^<>\\r\\n]+?\\.${MEDIA_EXT_RE})\\s*>`,
      "ig"
    );
    let m;
    while ((m = iosRe.exec(clean)) !== null) {
      addFound(m[1]);
    }

    // 2. Android WhatsApp format: filename.ext (file attached) / (تم إرفاق ملف)
    const andRe = new RegExp(
      `([^\\r\\n<>:"|?*]+?\\.${MEDIA_EXT_RE})\\s*(?:\\(\\s*(?:file attached|تم إرفاق ملف)\\s*\\)|<\\s*(?:attached|مرفق)\\s*>)`,
      "ig"
    );
    while ((m = andRe.exec(clean)) !== null) {
      addFound(m[1]);
    }

    // 3. Fallback bare filename token if not already caught
    if (!results.length) {
      const bareRe = new RegExp(
        `([^\\s<>:"|?*]+\\.${MEDIA_EXT_RE})`,
        "ig"
      );
      while ((m = bareRe.exec(clean)) !== null) {
        addFound(m[1]);
      }
    }

    return results;
  }

  function cleanBodyText(body, attList) {
    let txt = stripBidi(body || "");
    for (const att of attList) {
      const esc = att.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      txt = txt
        .replace(new RegExp(`<\\s*(?:attached|مُ?رفق)\\s*:\\s*${esc}\\s*>`, "ig"), "")
        .replace(new RegExp(`${esc}\\s*\\(\\s*(?:file attached|تم إرفاق ملف)\\s*\\)`, "ig"), "")
        .replace(new RegExp(`${esc}\\s*<\\s*(?:attached|مرفق)\\s*>`, "ig"), "")
        .replace(att, "");
    }
    txt = txt
      .replace(/\(file attached\)/ig, "")
      .replace(/\(تم إرفاق ملف\)/ig, "")
      .replace(/<\s*(?:attached|مُ?رفق)\s*:\s*>/ig, "")
      .trim();
    return txt;
  }

  function parseChat(text) {
    const rawLines = text.replace(/^\uFEFF/, "").replace(/\r/g, "").split("\n");
    const dateOrder = detectDateOrder(rawLines);
    const out = [];
    let cur = null;

    // Support both iOS `[date, time] Sender: msg` and Android `date, time - Sender: msg`,
    // including Arabic digits, Arabic comma `،`, and Arabic AM/PM `ص`/`م` + leading bidi marks.
    const iosLineRe =
      /^\[(\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4})[,،]?\s+(\d{1,2}:\d{2}(?::\d{2})?\s*(?:[AP]M|ص|م)?)\]\s+(.*)$/i;
    const andLineRe =
      /^(\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4})[,،]?\s+(\d{1,2}:\d{2}(?::\d{2})?\s*(?:[AP]M|ص|م)?)\s+[-–]\s+(.*)$/i;

    for (const rawLine of rawLines) {
      const cleanStart = toAsciiDigits(stripBidi(rawLine)).trimStart();
      let m = cleanStart.match(iosLineRe) || cleanStart.match(andLineRe);
      if (m) {
        if (cur) out.push(cur);
        // Preserve original payload (with Unicode text intact, only strip bidi around markers)
        const payloadRaw = stripBidi(rawLine).trimStart();
        const pm = payloadRaw.match(iosLineRe) || payloadRaw.match(andLineRe);
        const payload = (pm ? pm[3] : m[3]) || "";

        const colon = payload.indexOf(":");
        let sender = "WhatsApp";
        let body = payload;
        if (colon > 0 && colon < 120) {
          sender = payload.slice(0, colon).trim();
          body = payload.slice(colon + 1).trimStart();
        }
        const parsedDt = parseDate(m[1], m[2], dateOrder);
        cur = {
          sender,
          body,
          date: parsedDt ? parsedDt.date : null,
          dayKey: parsedDt ? parsedDt.dayKey : m[1],
          time: parsedDt ? parsedDt.time : m[2]
        };
      } else if (cur) {
        cur.body += (cur.body ? "\n" : "") + stripBidi(rawLine);
      }
    }
    if (cur) out.push(cur);
    return out;
  }

  function guessContactFromFileName(fileName) {
    let c = (fileName || "")
      .replace(/\.zip$/i, "")
      .replace(/^WhatsApp Chat(?:\s+with|\s*-)\s*/i, "")
      .replace(/^(?:محادثة|دردشة)\s+واتساب\s+مع\s+/i, "")
      .trim();
    if (!c || c === fileName || !fileName.toLowerCase().endsWith(".zip")) return "";
    return c;
  }

  function computeSenders(messages) {
    const counts = new Map();
    for (const m of messages) {
      if (!m.sender || m.sender === "WhatsApp") continue;
      counts.set(m.sender, (counts.get(m.sender) || 0) + 1);
    }
    return Array.from(counts.keys());
  }

  function resolveMyName(senders, guessedContact, savedMyName) {
    if (savedMyName && senders.includes(savedMyName)) return savedMyName;
    if (guessedContact && senders.length >= 2) {
      const gc = normKey(guessedContact);
      const other = senders.find((s) => normKey(s) !== gc && !normKey(s).includes(gc));
      if (other) return other;
    }
    return "";
  }

  function isMine(sender) {
    if (!sender || sender === "WhatsApp") return false;
    if (myName) return normKey(sender) === normKey(myName);
    if (contactName) return normKey(sender) !== normKey(contactName);
    return false;
  }

  // ---- Offline Ogg/Opus Decoder (Fallback for iOS < 18.4 or unsupported <audio>) ----
  function loadOpusDecoderLib() {
    if (window["ogg-opus-decoder"] && window["ogg-opus-decoder"].OggOpusDecoder) {
      return Promise.resolve(window["ogg-opus-decoder"]);
    }
    if (opusDecoderLoader) return opusDecoderLoader;
    opusDecoderLoader = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = "./vendor/ogg-opus-decoder.min.js";
      s.onload = () => {
        if (window["ogg-opus-decoder"] && window["ogg-opus-decoder"].OggOpusDecoder) {
          resolve(window["ogg-opus-decoder"]);
        } else {
          reject(new Error("تعذّر تحميل مكتبة فك ترميز OPUS."));
        }
      };
      s.onerror = () => reject(new Error("فشل تحميل ملف ogg-opus-decoder.min.js المحلي."));
      document.head.appendChild(s);
    });
    return opusDecoderLoader;
  }

  function encodePcmToWavBlob(channelData, sampleRate) {
    const numChannels = channelData.length;
    const samplesLength = channelData[0].length;
    const dataBytes = samplesLength * numChannels * 2;
    const buffer = new ArrayBuffer(44 + dataBytes);
    const view = new DataView(buffer);

    function writeStr(off, str) {
      for (let i = 0; i < str.length; i++) view.setUint8(off + i, str.charCodeAt(i));
    }

    writeStr(0, "RIFF");
    view.setUint32(4, 36 + dataBytes, true);
    writeStr(8, "WAVE");
    writeStr(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true); // PCM
    view.setUint16(22, numChannels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * numChannels * 2, true);
    view.setUint16(32, numChannels * 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, "data");
    view.setUint32(40, dataBytes, true);

    let offset = 44;
    for (let i = 0; i < samplesLength; i++) {
      for (let ch = 0; ch < numChannels; ch++) {
        let s = channelData[ch][i];
        if (s > 1) s = 1;
        else if (s < -1) s = -1;
        view.setInt16(offset, s < 0 ? s * 32768 : s * 32767, true);
        offset += 2;
      }
    }
    return new Blob([buffer], { type: "audio/wav" });
  }

  async function decodeOpusBlobToWavUrl(blob, cacheKey) {
    if (decodedOpusUrls.has(cacheKey)) {
      return decodedOpusUrls.get(cacheKey);
    }
    const lib = await loadOpusDecoderLib();
    const decoder = new lib.OggOpusDecoder();
    await decoder.ready;
    try {
      const bytes = new Uint8Array(await blob.arrayBuffer());
      const res = await decoder.decodeFile(bytes);
      if (!res || !res.channelData || !res.channelData.length || !res.channelData[0].length) {
        throw new Error("ملف الصوت OPUS لا يحتوي على عينات قابلة للفك.");
      }
      const wavBlob = encodePcmToWavBlob(res.channelData, res.sampleRate || 48000);
      const wavUrl = objectUrl(wavBlob);
      decodedOpusUrls.set(cacheKey, wavUrl);
      return wavUrl;
    } finally {
      try { decoder.free(); } catch (_) {}
    }
  }

  function supportsNativeOpus() {
    const a = document.createElement("audio");
    if (!a || typeof a.canPlayType !== "function") return false;
    return a.canPlayType('audio/ogg; codecs="opus"') !== "";
  }

  // ---- Rendering ----
  function renderAttachmentItem(wrap, name) {
    const entry = findEntry(name);
    const ext = (baseName(name).split(".").pop() || "").toLowerCase();

    if (!entry) {
      wrap.appendChild(makeEl("div", "missing", "المرفق غير موجود داخل ملف التصدير: " + name));
      return;
    }

    if (["jpg", "jpeg", "png", "webp", "gif", "heic"].includes(ext)) {
      const img = document.createElement("img");
      img.alt = "صورة مرفقة";
      img.loading = "lazy";
      wrap.appendChild(img);
      const b = makeEl("button", "secondary", "عرض الصورة");
      b.type = "button";
      b.style.marginTop = "6px";
      wrap.appendChild(b);
      b.addEventListener("click", async () => {
        b.disabled = true;
        b.textContent = "جاري التحميل…";
        try {
          const blob = await extractEntry(entry);
          img.src = objectUrl(blob);
          b.remove();
        } catch (e) {
          b.disabled = false;
          b.textContent = "إعادة المحاولة";
          alert(e.message);
        }
      });
    } else if (["opus", "ogg", "mp3", "m4a", "aac", "wav", "amr", "3gp"].includes(ext)) {
      const card = makeEl("div", "filecard");
      card.appendChild(makeEl("div", "fileicon", "🎙️"));
      card.appendChild(makeEl("div", "filename", baseName(name)));
      const b = makeEl("button", "", "تشغيل");
      b.type = "button";
      card.appendChild(b);
      const dl = makeEl("button", "secondary", "حفظ");
      dl.type = "button";
      dl.style.padding = "8px 10px";
      card.appendChild(dl);
      wrap.appendChild(card);

      const audio = document.createElement("audio");
      audio.controls = true;
      audio.preload = "none";
      audio.className = "audio-wrap hidden";
      wrap.appendChild(audio);

      const noteEl = makeEl("div", "note hidden", "");
      wrap.appendChild(noteEl);

      dl.addEventListener("click", async () => {
        try {
          const blob = await extractEntry(entry);
          const a = document.createElement("a");
          a.href = objectUrl(blob);
          a.download = baseName(name);
          a.click();
        } catch (e) {
          alert(e.message);
        }
      });

      b.addEventListener("click", async () => {
        b.disabled = true;
        b.textContent = "جاري التحضير…";
        noteEl.classList.add("hidden");
        try {
          const blob = await extractEntry(entry);
          const isOpusLike = ext === "opus" || ext === "ogg";

          async function playViaWasmFallback() {
            b.textContent = "فك ترميز OPUS…";
            const wavUrl = await decodeOpusBlobToWavUrl(blob, normKey(entry.name));
            audio.src = wavUrl;
            audio.classList.remove("hidden");
            await audio.play();
            b.classList.add("hidden");
            noteEl.textContent = "تم تشغيل الرسالة الصوتية عبر مفكك OPUS المحلي (دون إنترنت).";
            noteEl.classList.remove("hidden");
          }

          if (isOpusLike && !supportsNativeOpus()) {
            await playViaWasmFallback();
            return;
          }

          audio.src = objectUrl(blob);
          audio.classList.remove("hidden");
          try {
            await audio.play();
            b.classList.add("hidden");
          } catch (playErr) {
            if (isOpusLike) {
              await playViaWasmFallback();
            } else {
              throw playErr;
            }
          }
        } catch (e) {
          b.disabled = false;
          b.textContent = "إعادة المحاولة";
          noteEl.textContent = "تعذّر التشغيل: " + (e.message || e.name);
          noteEl.classList.remove("hidden");
        }
      });
    } else if (["mp4", "mov", "m4v"].includes(ext)) {
      const b = makeEl("button", "secondary", "عرض الفيديو (" + baseName(name) + ")");
      b.type = "button";
      wrap.appendChild(b);
      const v = document.createElement("video");
      v.controls = true;
      v.playsInline = true;
      v.className = "hidden";
      wrap.appendChild(v);
      b.addEventListener("click", async () => {
        b.disabled = true;
        b.textContent = "جاري التحميل…";
        try {
          const blob = await extractEntry(entry);
          v.src = objectUrl(blob);
          v.classList.remove("hidden");
          b.remove();
        } catch (e) {
          b.disabled = false;
          b.textContent = "إعادة المحاولة";
          alert(e.message);
        }
      });
    } else {
      const card = makeEl("div", "filecard");
      card.appendChild(makeEl("div", "fileicon", "📎"));
      card.appendChild(makeEl("div", "filename", baseName(name)));
      const b = makeEl("button", "", "حفظ");
      b.type = "button";
      card.appendChild(b);
      wrap.appendChild(card);
      b.addEventListener("click", async () => {
        try {
          const blob = await extractEntry(entry);
          const a = document.createElement("a");
          a.href = objectUrl(blob);
          a.download = baseName(name);
          a.click();
        } catch (e) {
          alert(e.message);
        }
      });
    }
  }

  function renderAttachment(parent, msg) {
    const names = extractAttachments(msg.body);
    if (!names.length) return;
    const wrap = makeEl("div", "attachment");
    parent.appendChild(wrap);
    for (const name of names) {
      renderAttachmentItem(wrap, name);
    }
  }

  function renderMessages() {
    messagesEl.innerHTML = "";
    const q = searchEl.value.trim().toLowerCase();
    const list = q
      ? allMessages.filter((m) => (m.body + " " + m.sender).toLowerCase().includes(q))
      : allMessages;
    resultInfo.textContent = q
      ? `نتائج البحث: ${list.length} من ${allMessages.length} رسالة`
      : `عدد الرسائل: ${allMessages.length} رسالة`;

    const start = q ? Math.max(0, list.length - 500) : visibleStart;
    if (!q && start > 0) olderBtn.classList.remove("hidden");
    else olderBtn.classList.add("hidden");

    const showSenderName = sendersList.length > 2;
    let day = "";
    const frag = document.createDocumentFragment();
    for (const m of list.slice(start)) {
      if (m.dayKey !== day) {
        frag.appendChild(makeEl("div", "day", m.dayKey));
        day = m.dayKey;
      }
      const mine = isMine(m.sender);
      const row = makeEl("div", "msgrow " + (mine ? "me" : "them"));
      const bubble = makeEl("div", "bubble");
      if (!mine && (showSenderName || !myName)) {
        if (m.sender && m.sender !== "WhatsApp") {
          bubble.appendChild(makeEl("div", "sender", m.sender));
        }
      }
      const atts = extractAttachments(m.body);
      const body = cleanBodyText(m.body, atts);
      if (body) bubble.appendChild(makeEl("div", "body", body));
      renderAttachment(bubble, m);
      const meta = makeEl("div", "meta", m.time || "");
      if (mine) meta.appendChild(makeEl("span", "ticks", "✓✓"));
      bubble.appendChild(meta);
      row.appendChild(bubble);
      frag.appendChild(row);
    }
    if (!list.length) {
      frag.appendChild(makeEl("div", "empty", "ما لقيت رسائل مطابقة."));
    }
    messagesEl.appendChild(frag);
  }

  function populateMeSelect() {
    meSelect.innerHTML = "";
    if (sendersList.length < 2) {
      meSelectWrap.classList.add("hidden");
      return;
    }
    const autoOpt = document.createElement("option");
    autoOpt.value = "";
    autoOpt.textContent = contactName ? `تلقائي (غير ${contactName})` : "تلقائي";
    meSelect.appendChild(autoOpt);
    for (const s of sendersList) {
      const opt = document.createElement("option");
      opt.value = s;
      opt.textContent = s;
      meSelect.appendChild(opt);
    }
    meSelect.value = myName || "";
    meSelectWrap.classList.remove("hidden");
  }

  function showChatView(metaInfo) {
    const modeLabels = {
      "full-zip": "محفوظة كاملة • دون إنترنت",
      essential: "وضع توفير المساحة (النص + الصوتيات والصور)",
      "idb-essential": "وضع البديل المحلي (النص + الصوتيات)",
      direct: "عرض مباشر من الملف (مؤقت)",
      txt: "ملف نصي فقط"
    };
    const label = modeLabels[currentMode] || "";
    modeBadge.textContent = label;
    modeBadge.classList.toggle("hidden", !label);

    titleEl.textContent = contactName || "محادثة واتساب";
    subEl.textContent =
      (metaInfo && metaInfo.sub) ||
      `${allMessages.length} رسالة • ${label}`;

    populateMeSelect();
    visibleStart = Math.max(0, allMessages.length - PAGE_SIZE);
    welcome.classList.add("hidden");
    chatArea.classList.remove("hidden");
    deleteBtn.classList.toggle("hidden", currentMode === "direct" || currentMode === "txt");
    hideProgress();
    setRecoveryActions({});
    sayStatus("");
    renderMessages();
  }

  // ---- Archive Activation Helpers ----
  async function indexAndParseZip(file, fileName) {
    sayStatus("جاري فهرسة الأرشيف وقراءة الرسائل عبر القراءة المتدفقة…");
    setProgress(5, "قراءة فهرس ZIP…");
    const parsedEntries = await readZipDirectory(file);
    if (!parsedEntries.length) {
      throw new Error("الأرشيف فارغ أو لا يحتوي على ملفات صالحة.");
    }
    const txts = parsedEntries.filter((e) => e.name.toLowerCase().endsWith(".txt"));
    if (!txts.length) {
      throw new Error("لم أجد ملف TXT للمحادثة داخل ZIP.");
    }
    const chosen =
      txts.find((e) => /(?:^|\/)_?chat\.txt$/i.test(e.name)) ||
      txts.find((e) => /chat|محادثة|دردشة/i.test(baseName(e.name))) ||
      txts[0];

    setProgress(10, "فك ضغط وقراءة نص المحادثة…");
    const txtBlob = await extractFromZipFile(file, chosen);
    const chatText = await txtBlob.text();
    const msgs = parseChat(chatText);
    if (!msgs.length) {
      throw new Error("لم أستطع التعرّف على تنسيق الرسائل داخل " + baseName(chosen));
    }
    return {
      entries: parsedEntries,
      chosenTxtName: chosen.name,
      chatText,
      messages: msgs,
      contactGuess: guessContactFromFileName(fileName)
    };
  }

  function applyLoadedData({ file, parsed, fileName, mode, savedMyName, essMap }) {
    revokeUrls();
    zipFile = file || null;
    entries = parsed.entries || [];
    buildEntryIndexes(entries);
    essentialMap = essMap || new Map();
    allMessages = parsed.messages;
    sendersList = computeSenders(allMessages);
    contactName = parsed.contactGuess || "";
    myName = resolveMyName(sendersList, contactName, savedMyName);
    currentArchiveName = fileName;
    currentMode = mode;
  }

  // ---- Worker Chunked OPFS Save ----
  async function saveFullZipToOpfs(file, parsed, forceRestart = false) {
    if (!hasOPFS()) {
      const err = new Error("OPFS غير مدعوم في هذا المتصفح.");
      err.name = "NotSupportedError";
      throw err;
    }

    if (navigator.storage && navigator.storage.persist) {
      try { await navigator.storage.persist(); } catch (_) {}
    }

    // Account for existing saved archive if replacing.
    let existingSize = 0;
    const dir = await getAppDir();
    if (currentMeta && currentMeta.activeArchive) {
      try {
        const eh = await dir.getFileHandle(currentMeta.activeArchive);
        existingSize = (await eh.getFile()).size;
      } catch (_) {}
    }

    if (navigator.storage && navigator.storage.estimate) {
      const est = await navigator.storage.estimate();
      const free = Math.max(0, (est.quota || 0) - (est.usage || 0));
      if (est.quota && file.size > free * 0.96) {
        if (existingSize > 0 && file.size <= (free + existingSize) * 0.95) {
          // Old archive occupies quota; let user know or remove old staging? Don't silently delete old archive without keeping safe fallback!
          throw Object.assign(
            new Error(
              `المساحة الحرة الحالية (${formatBytes(free)}) لا تكفي للاحتفاظ بالمحادثة القديمة (${formatBytes(existingSize)}) والجديدة (${formatBytes(file.size)}) معاً أثناء النسخ الآمن. احذفي المحادثة المحفوظة أولاً ثم أعيدي الاستيراد، أو استخدمي «وضع توفير المساحة».`
            ),
            { name: "QuotaExceededError" }
          );
        }
        throw Object.assign(
          new Error(
            `حجم الأرشيف (${formatBytes(file.size)}) يتجاوز المساحة المسموح بها للمتصفح (${formatBytes(free)} متاحة من أصل ${formatBytes(est.quota)}). يمكنكِ استخدام «حفظ المحادثة والصوتيات والصور الأساسية» أو «العرض المباشر».`
          ),
          { name: "QuotaExceededError" }
        );
      }
    }

    let useWorker = typeof Worker !== "undefined";
    let initRes;
    if (useWorker) {
      try {
        initRes = await callWorker("initStaging", {
          fileName: file.name,
          size: file.size,
          lastModified: file.lastModified || 0,
          forceRestart
        });
      } catch (wErr) {
        useWorker = false;
        if (wErr && wErr.name === "QuotaExceededError") throw wErr;
      }
    }

    const total = file.size;
    let offset = initRes ? initRes.resumeOffset : 0;
    const startedAt = performance.now();
    const initialOffset = offset;

    if (useWorker) {
      let chunkIndex = 0;
      try {
        while (offset < total) {
          const end = Math.min(total, offset + CHUNK_SIZE);
          const buf = await readSliceWithRetry(file, offset, end);
          const isLast = end >= total;
          await callWorker(
            "writeChunk",
            { offset, buffer: buf, isLast },
            [buf]
          );
          offset = end;
          chunkIndex++;
          const pct = (offset / total) * 100;
          const elapsed = Math.max(0.1, (performance.now() - startedAt) / 1000);
          const speed = (offset - initialOffset) / elapsed;
          setProgress(
            pct,
            `${Math.round(pct)}% • ${formatBytes(offset)} / ${formatBytes(total)} • ${formatBytes(speed)}/ث (${initRes.mode})`
          );
          sayStatus(
            offset > initialOffset && initialOffset > 0 && chunkIndex <= 2
              ? `تم استئناف الحفظ من ${formatBytes(initialOffset)}… لا تغلقي التطبيق.`
              : `جاري حفظ الأرشيف بأمان داخل التطبيق… لا تغلقي التطبيق.`
          );
          if (chunkIndex % 4 === 0) await sleep(0);
        }
      } catch (err) {
        try { await callWorker("pauseStaging", {}); } catch (_) {}
        throw err;
      }

      sayStatus("جاري التحقق من سلامة الأرشيف المحفوظ…");
      setProgress(99, "التحقق النهائي من الفهرس…");
      const stagingHandle = await dir.getFileHandle(initRes.stagingName);
      const stagingFile = await stagingHandle.getFile();
      await readZipDirectory(stagingFile);

      const meta = {
        name: file.name,
        size: file.size,
        lastModified: file.lastModified || 0,
        contactGuess: parsed.contactGuess,
        myName: resolveMyName(computeSenders(parsed.messages), parsed.contactGuess, ""),
        chosenTxtName: parsed.chosenTxtName
      };
      const fin = await callWorker("finishStaging", { meta });
      const activeHandle = await dir.getFileHandle(fin.activeArchive);
      return { savedFile: await activeHandle.getFile(), meta: Object.assign({}, meta, { activeArchive: fin.activeArchive, mode: "full-zip" }) };
    }

    // Main-thread fallback using chunked createWritable (when Web Worker unavailable)
    const stagingName = "staging_" + Date.now() + ".zip";
    const fh = await dir.getFileHandle(stagingName, { create: true });
    if (typeof fh.createWritable !== "function") {
      throw new Error("المتصفح لا يدعم Web Worker أو createWritable لكتابة OPFS.");
    }
    const w = await fh.createWritable();
    try {
      while (offset < total) {
        const end = Math.min(total, offset + CHUNK_SIZE);
        const buf = await readSliceWithRetry(file, offset, end);
        await w.write({ type: "write", position: offset, data: new Uint8Array(buf) });
        offset = end;
        const pct = (offset / total) * 100;
        setProgress(pct, `${Math.round(pct)}% • ${formatBytes(offset)} / ${formatBytes(total)}`);
        await sleep(0);
      }
      await w.close();
    } catch (e) {
      try { await w.abort(); } catch (_) {}
      try { await dir.removeEntry(stagingName); } catch (_) {}
      throw e;
    }

    const stagingFile = await fh.getFile();
    await readZipDirectory(stagingFile);
    const prevMeta = await readOpfsJson(dir, META_NAME);
    const meta = {
      mode: "full-zip",
      activeArchive: stagingName,
      name: file.name,
      size: file.size,
      lastModified: file.lastModified || 0,
      contactGuess: parsed.contactGuess,
      myName: resolveMyName(computeSenders(parsed.messages), parsed.contactGuess, ""),
      chosenTxtName: parsed.chosenTxtName,
      updated: Date.now()
    };
    await writeOpfsTextMain(dir, META_NAME, JSON.stringify(meta));
    if (prevMeta && prevMeta.activeArchive && prevMeta.activeArchive !== stagingName) {
      try { await dir.removeEntry(prevMeta.activeArchive); } catch (_) {}
    }
    return { savedFile: stagingFile, meta };
  }

  // ---- Essential Offline Mode (Fallback when 1.6 GB exceeds iOS quota) ----
  async function saveEssentialOffline(file, parsed) {
    sayStatus("جاري تجهيز وضع توفير المساحة (النص + الصوتيات + الصور)…");
    setProgress(5, "حساب المرفقات الأساسية…");

    const audioExts = new Set(["opus", "ogg", "mp3", "m4a", "aac", "wav", "amr", "3gp"]);
    const imageExts = new Set(["jpg", "jpeg", "png", "webp", "gif"]);

    // Collect referenced attachments (prioritize voice notes first, then images)
    const audioEntries = [];
    const imageEntries = [];
    const seen = new Set();
    buildEntryIndexes(parsed.entries);
    for (const msg of parsed.messages) {
      for (const attName of extractAttachments(msg.body)) {
        const entry = findEntry(attName);
        if (!entry || seen.has(normKey(entry.name))) continue;
        seen.add(normKey(entry.name));
        const ext = (baseName(entry.name).split(".").pop() || "").toLowerCase();
        if (audioExts.has(ext)) audioEntries.push(entry);
        else if (imageExts.has(ext)) imageEntries.push(entry);
      }
    }
    // Also include any unreferenced .opus/.ogg audio files just in case
    for (const entry of parsed.entries) {
      if (seen.has(normKey(entry.name))) continue;
      const ext = (baseName(entry.name).split(".").pop() || "").toLowerCase();
      if (audioExts.has(ext)) {
        seen.add(normKey(entry.name));
        audioEntries.push(entry);
      }
    }

    // Sort images smaller-first so max number of images fit in remaining quota
    imageEntries.sort((a, b) => a.uncompSize - b.uncompSize);
    const ordered = [...audioEntries, ...imageEntries];

    let maxBytes = 250 * 1024 * 1024;
    if (navigator.storage && navigator.storage.estimate) {
      try {
        const est = await navigator.storage.estimate();
        const free = Math.max(0, (est.quota || 0) - (est.usage || 0));
        if (free > 0) maxBytes = Math.floor(free * 0.75);
      } catch (_) {}
    }

    const essMap = new Map();
    const manifestEntries = [];
    let usedBytes = parsed.chatText.length * 2;
    let skippedCount = 0;

    if (hasOPFS()) {
      const chatBuf = new TextEncoder().encode(parsed.chatText).buffer;
      await callWorker("saveEssentialFiles", {
        clearExisting: true,
        files: [{ key: "chat.txt", buffer: chatBuf }]
      }, [chatBuf]);

      let batch = [];
      let batchBytes = 0;
      const totalItems = Math.max(1, ordered.length);

      for (let i = 0; i < ordered.length; i++) {
        const entry = ordered[i];
        const approxSize = Math.max(entry.uncompSize || 0, entry.compSize || 0);
        if (usedBytes + approxSize > maxBytes) {
          skippedCount++;
          continue;
        }
        try {
          const blob = await extractFromZipFile(file, entry);
          const buf = await blob.arrayBuffer();
          const key = "f_" + i + "_" + baseName(entry.name).replace(/[^a-zA-Z0-9._-]/g, "_");
          batch.push({ key, buffer: buf });
          batchBytes += buf.byteLength;
          usedBytes += buf.byteLength;
          essMap.set(normKey(entry.name), key);
          essMap.set(normKey(baseName(entry.name)), key);
          manifestEntries.push({ name: entry.name, key, size: buf.byteLength });

          if (batch.length >= 16 || batchBytes >= 8 * 1024 * 1024) {
            const xfer = batch.map((x) => x.buffer);
            await callWorker("saveEssentialFiles", { clearExisting: false, files: batch }, xfer);
            batch = [];
            batchBytes = 0;
          }
        } catch (err) {
          if (err && err.name === "QuotaExceededError") {
            skippedCount++;
            break;
          }
          skippedCount++;
        }
        const pct = 10 + ((i + 1) / totalItems) * 85;
        setProgress(pct, `حفظ الصوتيات والصور (${i + 1}/${totalItems}) • ${formatBytes(usedBytes)}`);
      }

      if (batch.length) {
        const xfer = batch.map((x) => x.buffer);
        await callWorker("saveEssentialFiles", { clearExisting: false, files: batch }, xfer);
      }

      const meta = {
        mode: "essential",
        name: file.name,
        size: file.size,
        contactGuess: parsed.contactGuess,
        myName: resolveMyName(computeSenders(parsed.messages), parsed.contactGuess, ""),
        chosenTxtName: parsed.chosenTxtName,
        manifest: manifestEntries,
        skippedCount
      };
      await callWorker("saveEssentialFiles", { clearExisting: false, files: [], meta });
      return { mode: "essential", essMap, meta, skippedCount };
    }

    // IndexedDB fallback if OPFS unavailable
    await idbClearAll();
    await idbPut("chat.txt", parsed.chatText);
    for (let i = 0; i < audioEntries.length; i++) {
      const entry = audioEntries[i];
      if (usedBytes + (entry.uncompSize || entry.compSize) > maxBytes) {
        skippedCount++;
        continue;
      }
      const blob = await extractFromZipFile(file, entry);
      const buf = await blob.arrayBuffer();
      const key = "f_" + i + "_" + baseName(entry.name);
      await idbPut("file:" + key, buf);
      usedBytes += buf.byteLength;
      essMap.set(normKey(entry.name), key);
      essMap.set(normKey(baseName(entry.name)), key);
      manifestEntries.push({ name: entry.name, key, size: buf.byteLength });
      setProgress(10 + ((i + 1) / Math.max(1, audioEntries.length)) * 85, `حفظ الصوتيات (${i + 1}/${audioEntries.length})`);
    }
    const meta = {
      mode: "idb-essential",
      name: file.name,
      size: file.size,
      contactGuess: parsed.contactGuess,
      myName: resolveMyName(computeSenders(parsed.messages), parsed.contactGuess, ""),
      chosenTxtName: parsed.chosenTxtName,
      manifest: manifestEntries,
      skippedCount
    };
    await idbPut("meta", meta);
    return { mode: "idb-essential", essMap, meta, skippedCount };
  }

  // ---- Main Import Orchestrator ----
  async function runFullImport(file, forceRestart = false) {
    if (isImporting) return;
    isImporting = true;
    setRecoveryActions({});
    let stage = "فحص الأرشيف";

    try {
      if (file.name.toLowerCase().endsWith(".txt")) {
        setProgress(50, "قراءة الملف النصي…");
        const text = await file.text();
        const msgs = parseChat(text);
        if (!msgs.length) throw new Error("لم أستطع قراءة تنسيق TXT.");
        applyLoadedData({
          file: null,
          parsed: { entries: [], chosenTxtName: file.name, chatText: text, messages: msgs, contactGuess: "" },
          fileName: file.name,
          mode: "txt"
        });
        showChatView({ sub: "ملف نصي — لا يحتوي على الوسائط" });
        return;
      }

      if (!file.name.toLowerCase().endsWith(".zip")) {
        throw new Error("اختاري ملف ZIP أو TXT.");
      }

      pendingFile = file;
      stage = "فهرسة الأرشيف وقراءة الرسائل";
      const parsed = await indexAndParseZip(file, file.name);
      pendingParsed = parsed;

      stage = "حفظ الأرشيف داخل التطبيق (OPFS)";
      const { savedFile, meta } = await saveFullZipToOpfs(file, parsed, forceRestart);
      applyLoadedData({
        file: savedFile,
        parsed,
        fileName: file.name,
        mode: "full-zip",
        savedMyName: meta.myName
      });
      currentMeta = meta;
      showChatView({ sub: `محفوظة كاملة على الجهاز (${formatBytes(savedFile.size)}) • جاهزة دون إنترنت` });
      pendingFile = null;
      pendingParsed = null;
      await updateStorageInfo();
    } catch (err) {
      hideProgress();
      const errName = (err && err.name) || "Error";
      const errMsg = (err && err.message) || String(err);
      const isQuota = errName === "QuotaExceededError" || /مساحة|quota/i.test(errMsg);
      const detail =
        `تعذّر إتمام مرحلة «${stage}».\n` +
        `السبب (${errName}): ${errMsg}\n` +
        (pendingParsed
          ? `ملاحظة: تمت فهرسة المحادثة بنجاح (${pendingParsed.messages.length} رسالة). يمكنكِ إعادة المحاولة، أو حفظ النص والصوتيات والصور فقط، أو عرض المحادثة الآن مباشرة من الملف.`
          : "");
      sayStatus(detail, isQuota ? "warn" : "error");
      setRecoveryActions({
        retry: !!pendingFile,
        essential: !!(pendingFile && pendingParsed),
        direct: !!(pendingFile && pendingParsed),
        discardStaging: hasOPFS(),
        backToChat: allMessages.length > 0
      });
      await updateStorageInfo();
    } finally {
      isImporting = false;
      input.value = "";
    }
  }

  // ---- Restore Saved Conversation on Startup ----
  async function loadSaved() {
    if (hasOPFS()) {
      try {
        const dir = await getAppDir();
        const meta = await readOpfsJson(dir, META_NAME);
        if (meta && meta.mode === "essential") {
          const essDir = await dir.getDirectoryHandle(ESSENTIAL_DIR);
          const chatHandle = await essDir.getFileHandle("chat.txt");
          const chatText = await (await chatHandle.getFile()).text();
          const msgs = parseChat(chatText);
          if (msgs.length) {
            const essMap = new Map();
            const fakeEntries = [];
            for (const item of meta.manifest || []) {
              essMap.set(normKey(item.name), item.key);
              essMap.set(normKey(baseName(item.name)), item.key);
              fakeEntries.push({ name: item.name, uncompSize: item.size || 0, compSize: item.size || 0 });
            }
            applyLoadedData({
              file: null,
              parsed: { entries: fakeEntries, chosenTxtName: meta.chosenTxtName || "chat.txt", chatText, messages: msgs, contactGuess: meta.contactGuess || guessContactFromFileName(meta.name || "") },
              fileName: meta.name || "WhatsApp Chat.zip",
              mode: "essential",
              savedMyName: meta.myName,
              essMap
            });
            currentMeta = meta;
            showChatView({
              sub: `وضع توفير المساحة • ${msgs.length} رسالة${meta.skippedCount ? ` (استثناء ${meta.skippedCount} ملف كبير)` : ""}`
            });
            return true;
          }
        }

        const archiveName = (meta && meta.activeArchive) || LEGACY_ZIP_NAME;
        const h = await dir.getFileHandle(archiveName);
        const f = await h.getFile();
        if (f && f.size > 0) {
          const originalName = (meta && meta.name) || "WhatsApp Chat.zip";
          const parsed = await indexAndParseZip(f, originalName);
          applyLoadedData({
            file: f,
            parsed,
            fileName: originalName,
            mode: "full-zip",
            savedMyName: meta && meta.myName
          });
          currentMeta = Object.assign({ activeArchive: archiveName, name: originalName }, meta || {});
          showChatView({ sub: `محفوظة كاملة (${formatBytes(f.size)}) • جاهزة دون إنترنت` });
          return true;
        }
      } catch (_) {}
    }

    // Check IndexedDB fallback
    try {
      const meta = await idbGet("meta");
      const chatText = await idbGet("chat.txt");
      if (meta && chatText) {
        const msgs = parseChat(chatText);
        if (msgs.length) {
          const essMap = new Map();
          const fakeEntries = [];
          for (const item of meta.manifest || []) {
            essMap.set(normKey(item.name), item.key);
            essMap.set(normKey(baseName(item.name)), item.key);
            fakeEntries.push({ name: item.name, uncompSize: item.size || 0, compSize: item.size || 0 });
          }
          applyLoadedData({
            file: null,
            parsed: { entries: fakeEntries, chosenTxtName: meta.chosenTxtName || "chat.txt", chatText, messages: msgs, contactGuess: meta.contactGuess || "" },
            fileName: meta.name || "WhatsApp Chat.zip",
            mode: "idb-essential",
            savedMyName: meta.myName,
            essMap
          });
          currentMeta = meta;
          showChatView({ sub: `البديل المحلي • ${msgs.length} رسالة` });
          return true;
        }
      }
    } catch (_) {}

    return false;
  }

  async function checkInterruptedImport() {
    if (!hasOPFS()) return;
    try {
      const dir = await getAppDir();
      const st = await readOpfsJson(dir, STATE_NAME);
      if (st && st.fileName && st.size > 0) {
        const pct = Math.round((st.written / st.size) * 100);
        sayStatus(
          `يوجد استيراد متوقف لملف «${st.fileName}» عند ${pct}% (${formatBytes(st.written)} من ${formatBytes(st.size)}).\nاختاري نفس الملف لاستكمال الحفظ من حيث توقف، أو اضغطي «تجاهل الاستيراد المؤقت».`,
          "warn"
        );
        setRecoveryActions({
          discardStaging: true,
          backToChat: allMessages.length > 0
        });
      }
    } catch (_) {}
  }

  // ---- Event Listeners ----
  input.addEventListener("change", (e) => {
    const f = e.target.files && e.target.files[0];
    if (f) runFullImport(f, false);
  });

  retryBtn.addEventListener("click", () => {
    if (pendingFile) runFullImport(pendingFile, false);
  });

  essentialBtn.addEventListener("click", async () => {
    if (!pendingFile || !pendingParsed || isImporting) return;
    isImporting = true;
    setRecoveryActions({});
    try {
      const res = await saveEssentialOffline(pendingFile, pendingParsed);
      applyLoadedData({
        file: null,
        parsed: pendingParsed,
        fileName: pendingFile.name,
        mode: res.mode,
        savedMyName: res.meta.myName,
        essMap: res.essMap
      });
      currentMeta = res.meta;
      showChatView({
        sub: `وضع توفير المساحة • ${allMessages.length} رسالة${res.skippedCount ? ` (استثناء ${res.skippedCount} ملف كبير)` : ""}`
      });
      pendingFile = null;
      pendingParsed = null;
      await updateStorageInfo();
    } catch (e) {
      hideProgress();
      sayStatus(`فشل الحفظ في وضع توفير المساحة (${e.name || "Error"}): ${e.message}`, "error");
      setRecoveryActions({
        direct: !!(pendingFile && pendingParsed),
        retry: !!pendingFile,
        backToChat: allMessages.length > 0
      });
    } finally {
      isImporting = false;
    }
  });

  directViewBtn.addEventListener("click", () => {
    if (!pendingFile || !pendingParsed) return;
    applyLoadedData({
      file: pendingFile,
      parsed: pendingParsed,
      fileName: pendingFile.name,
      mode: "direct",
      savedMyName: ""
    });
    showChatView({ sub: "عرض مباشر من الملف (لا يستهلك مساحة التخزين)" });
  });

  discardStagingBtn.addEventListener("click", async () => {
    try {
      if (hasOPFS()) {
        try {
          await callWorker("discardStaging", {});
        } catch (_) {
          const dir = await getAppDir();
          const st = await readOpfsJson(dir, STATE_NAME);
          if (st && st.stagingName) {
            try { await dir.removeEntry(st.stagingName); } catch (_) {}
          }
          try { await dir.removeEntry(STATE_NAME); } catch (_) {}
        }
      }
      sayStatus("تم مسح ملف الاستيراد المؤقت.");
      setRecoveryActions({ backToChat: allMessages.length > 0 });
      await updateStorageInfo();
    } catch (e) {
      sayStatus("تعذّر مسح الاستيراد المؤقت: " + e.message, "error");
    }
  });

  backToChatBtn.addEventListener("click", () => {
    if (!allMessages.length) return;
    welcome.classList.add("hidden");
    chatArea.classList.remove("hidden");
    setRecoveryActions({});
    sayStatus("");
  });

  $("changeFile").addEventListener("click", () => {
    chatArea.classList.add("hidden");
    welcome.classList.remove("hidden");
    sayStatus("اختاري ملف ZIP آخر.");
    setRecoveryActions({ backToChat: allMessages.length > 0 });
    updateStorageInfo();
  });

  searchEl.addEventListener("input", renderMessages);

  olderBtn.addEventListener("click", () => {
    visibleStart = Math.max(0, visibleStart - PAGE_SIZE);
    renderMessages();
  });

  meSelect.addEventListener("change", async () => {
    myName = meSelect.value;
    renderMessages();
    if (currentMeta && (currentMode === "full-zip" || currentMode === "essential" || currentMode === "idb-essential")) {
      try {
        currentMeta.myName = myName;
        await writeMetaSafe(currentMeta);
      } catch (_) {}
    }
  });

  deleteBtn.addEventListener("click", async () => {
    if (!confirm("هل تريدين حذف المحادثة المحفوظة من هذا التطبيق؟")) return;
    try {
      if (hasOPFS()) {
        try { await callWorker("discardStaging", {}); } catch (_) {}
        const dir = await getAppDir();
        if (currentMeta && currentMeta.activeArchive) {
          try { await dir.removeEntry(currentMeta.activeArchive); } catch (_) {}
        }
        try { await dir.removeEntry(LEGACY_ZIP_NAME); } catch (_) {}
        try { await dir.removeEntry(META_NAME); } catch (_) {}
        try { await dir.removeEntry(STATE_NAME); } catch (_) {}
        try { await dir.removeEntry(ESSENTIAL_DIR, { recursive: true }); } catch (_) {}
      }
      await idbClearAll();
      revokeUrls();
      allMessages = [];
      sendersList = [];
      zipFile = null;
      entries = [];
      byExact.clear();
      byBase.clear();
      byLoose.clear();
      essentialMap.clear();
      currentMeta = null;
      currentMode = "none";
      chatArea.classList.add("hidden");
      welcome.classList.remove("hidden");
      deleteBtn.classList.add("hidden");
      setRecoveryActions({});
      sayStatus("تم حذف النسخة المحفوظة من التطبيق. احتفظي بنسخة ZIP في تطبيق «الملفات» إذا أردتِ.");
      await updateStorageInfo();
    } catch (e) {
      alert("تعذّر حذف الملف: " + e.message);
    }
  });

  // ---- Startup & Service Worker Registration ----
  (async () => {
    if ("serviceWorker" in navigator) {
      try {
        const reg = await navigator.serviceWorker.register("./sw.js");
        reg.update().catch(() => {});
        let reloaded = false;
        navigator.serviceWorker.addEventListener("controllerchange", () => {
          if (reloaded || isImporting) return;
          reloaded = true;
          window.location.reload();
        });
      } catch (_) {}
    }

    await updateStorageInfo();
    try {
      const ok = await loadSaved();
      if (ok) return;
    } catch (_) {}
    await checkInterruptedImport();
  })();
})();
