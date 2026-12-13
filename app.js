(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const appHeader = $("appHeader");
  const input = $("fileInput");
  const statusEl = $("status");
  const welcomeWrap = $("welcomeWrap");
  const chatArea = $("chatArea");
  const chatScroller = $("chatScroller");
  const messagesEl = $("messages");
  const titleEl = $("chatTitle");
  const subEl = $("chatSub");
  const contactAvatarEl = $("contactAvatar");
  const contactHeaderInfo = $("contactHeaderInfo");
  const headerBackBtn = $("headerBackBtn");
  const toggleSearchBtn = $("toggleSearchBtn");
  const chatMenuWrap = $("chatMenuWrap");
  const chatMenuBtn = $("chatMenuBtn");
  const chatMenuPop = $("chatMenuPop");
  const menuContactInfoBtn = $("menuContactInfoBtn");
  const menuGalleryBtn = $("menuGalleryBtn");
  const menuStarredBtn = $("menuStarredBtn");
  const menuIdentityBtn = $("menuIdentityBtn");
  const menuReplaceBtn = $("menuReplaceBtn");
  const menuDeleteBtn = $("menuDeleteBtn");
  const deleteBtn = $("deleteSaved");

  const searchBar = $("searchBar");
  const searchInput = $("searchInput");
  const searchCounter = $("searchCounter");
  const searchPrevBtn = $("searchPrevBtn");
  const searchNextBtn = $("searchNextBtn");
  const searchCloseBtn = $("searchCloseBtn");
  const datePickerBtn = $("datePickerBtn");
  const dateFilterBar = $("dateFilterBar");
  const dateChipText = $("dateChipText");
  const clearDateBtn = $("clearDateBtn");
  const prevDayBtn = $("prevDayBtn");
  const nextDayBtn = $("nextDayBtn");
  const jumpTodayBtn = $("jumpTodayBtn");
  const openCalChipBtn = $("openCalChipBtn");
  const dateEmptyNotice = $("dateEmptyNotice");
  const dateEmptyText = $("dateEmptyText");
  const nearestPrevBtn = $("nearestPrevBtn");
  const nearestNextBtn = $("nearestNextBtn");
  const scrollBottomBtn = $("scrollBottomBtn");

  const datePickerModal = $("datePickerModal");
  const dpTodayBtn = $("dpTodayBtn");
  const dpPrevMonthBtn = $("dpPrevMonthBtn");
  const dpNextMonthBtn = $("dpNextMonthBtn");
  const dpMonthSelect = $("dpMonthSelect");
  const dpYearSelect = $("dpYearSelect");
  const dpGrid = $("dpGrid");
  const dpSelectedSummary = $("dpSelectedSummary");
  const dpCancelBtn = $("dpCancelBtn");
  const dpConfirmBtn = $("dpConfirmBtn");

  const progress = $("progress");
  const progressBar = $("progressBar");
  const progressDetail = $("progressDetail");
  const recoveryBar = $("recoveryBar");
  const retryBtn = $("retryBtn");
  const essentialBtn = $("essentialBtn");
  const directViewBtn = $("directViewBtn");
  const discardStagingBtn = $("discardStagingBtn");
  const backToChatBtn = $("backToChatBtn");
  const storageInfoEl = $("storageInfo");

  // Contact Info & Galleries & Starred Views
  const contactInfoView = $("contactInfoView");
  const ciBackBtn = $("ciBackBtn");
  const ciEditBtn = $("ciEditBtn");
  const ciAvatar = $("ciAvatar");
  const ciName = $("ciName");
  const ciSub = $("ciSub");
  const ciStatMedia = $("ciStatMedia");
  const ciStatLinks = $("ciStatLinks");
  const ciStatDocs = $("ciStatDocs");
  const ciStatAudio = $("ciStatAudio");
  const ciMediaCount = $("ciMediaCount");
  const ciLinksCount = $("ciLinksCount");
  const ciDocsCount = $("ciDocsCount");
  const ciAudioCount = $("ciAudioCount");
  const ciMediaRow = $("ciMediaRow");
  const ciMediaTotal = $("ciMediaTotal");
  const ciStarredRow = $("ciStarredRow");
  const ciStarredCount = $("ciStarredCount");
  const ciAudioRow = $("ciAudioRow");
  const ciAudioRowCount = $("ciAudioRowCount");
  const ciIdentityRow = $("ciIdentityRow");
  const ciMeLabel = $("ciMeLabel");
  const ciReplaceRow = $("ciReplaceRow");
  const ciDeleteRow = $("ciDeleteRow");

  const galleryView = $("galleryView");
  const galBackBtn = $("galBackBtn");
  const galTabs = $("galTabs");
  const galBody = $("galBody");

  const starredView = $("starredView");
  const starBackBtn = $("starBackBtn");
  const starredList = $("starredList");

  const msgActionSheet = $("msgActionSheet");
  const sheetPreview = $("sheetPreview");
  const actStarBtn = $("actStarBtn");
  const actCopyBtn = $("actCopyBtn");
  const actCancelBtn = $("actCancelBtn");

  const identityModal = $("identityModal");
  const meSelect = $("meSelect");
  const contactNameInput = $("contactNameInput");
  const saveIdentityBtn = $("saveIdentityBtn");
  const closeIdentityBtn = $("closeIdentityBtn");

  const lightbox = $("lightbox");
  const lbImg = $("lbImg");
  const lbStage = $("lbStage");
  const lbSender = $("lbSender");
  const lbDate = $("lbDate");
  const lbCounter = $("lbCounter");
  const lbCloseBtn = $("lbCloseBtn");
  const lbJumpBtn = $("lbJumpBtn");
  const lbDownloadBtn = $("lbDownloadBtn");
  const lbPrevBtn = $("lbPrevBtn");
  const lbNextBtn = $("lbNextBtn");
  const lbZoomInBtn = $("lbZoomInBtn");
  const lbZoomOutBtn = $("lbZoomOutBtn");
  const lbZoomResetBtn = $("lbZoomResetBtn");

  const META_NAME = "meta.json";
  const STATE_NAME = "import_state.json";
  const LEGACY_ZIP_NAME = "conversation.zip";
  const ESSENTIAL_DIR = "essential_cache";
  const CHUNK_SIZE = 2 * 1024 * 1024;
  const BLOCK_SIZE = 40;
  const VIRTUAL_THRESHOLD = 1200;
  const MEDIA_CACHE_LIMIT = 120;
  const IDB_NAME = "my_chat_offline_db";
  const IDB_STORE = "kv";

  const DEFAULT_SELF_ALIASES = ["tala abusheha", "تالا أبو شيحة", "تالا ابوشيحة"];

  let zipFile = null;
  let entries = [];
  let byExact = new Map();
  let byBase = new Map();
  let byLoose = new Map();
  let essentialMap = new Map();
  let allMessages = [];
  let sendersList = [];

  // Conversation Media, Link & Date Indexes
  let allImagesList = [];
  let allMediaGalleryList = []; // photos & videos (newest first)
  let allLinksList = [];
  let allDocsList = [];
  let allAudioList = [];
  let dateIndexMap = new Map(); // YYYY-MM-DD -> { firstIdx, lastIdx, count, indices }
  let sortedDateKeys = [];
  let blocks = [];

  let contactName = "";
  let contactDisplayOverride = "";
  let myName = "";
  let currentArchiveName = "";
  let currentMode = "none";
  let currentMeta = null;
  let pendingFile = null;
  let pendingParsed = null;
  let isImporting = false;

  // Navigation & Scroll state
  let currentScreen = "welcome"; // "welcome" | "chat" | "contactInfo" | "gallery" | "starred"
  let savedChatScrollTop = 0;
  let galleryReturnScreen = "contactInfo";
  let activeGalleryTab = "media";

  // Starred messages state: Map<msgIndex, { msgIndex, fp, sender, dayKey, time, cleanBody, atts, starredAt }>
  let starredMap = new Map();
  let sheetTargetMsg = null;

  // Media / Audio state
  const mediaLru = new Map();
  const audioMetaCache = new Map();
  const audioInFlight = new Map();
  let mediaObserver = null;
  let galleryObserver = null;
  const mediaQueue = [];
  let mediaActiveCount = 0;
  const MAX_MEDIA_CONCURRENCY = 3;

  let activeAudioState = null;
  let globalPlaybackSpeed = 1;
  let sharedAudioCtx = null;
  let opusDecoderLoader = null;

  // Search & Search-by-Date state
  let searchQuery = "";
  let searchMatches = [];
  let searchCursor = -1;
  let activeSearchMsgIndex = -1;
  let savedScrollBeforeSearch = 0;
  let selectedDateKey = "";
  let highlightedDateKey = "";
  let dateHighlightTimer = null;
  let dpViewYear = new Date().getFullYear();
  let dpViewMonth = new Date().getMonth() + 1; // 1..12
  let dpPendingKey = "";
  let savedScrollBeforeDatePicker = 0;

  // Lightbox state
  let lbIndex = -1;
  let lbScale = 1;
  let lbTx = 0;
  let lbTy = 0;
  let lbCurrentUrl = "";
  let lbCurrentName = "";

  // Worker RPC
  let opfsWorker = null;
  let workerSeq = 1;
  const workerPending = new Map();
  let virtualRafPending = false;

  // ---- Unicode & Formatting Helpers ----
  const BIDI_RE = /[\u200e\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g;
  const ARABIC_DIACRITICS_RE = /[\u064b-\u065f\u0670\u0640]/g;
  const ARABIC_DIGITS = {
    "٠": "0", "١": "1", "٢": "2", "٣": "3", "٤": "4",
    "٥": "5", "٦": "6", "٧": "7", "٨": "8", "٩": "9",
    "۰": "0", "۱": "1", "۲": "2", "۳": "3", "۴": "4",
    "۵": "5", "۶": "6", "۷": "7", "۸": "8", "۹": "9"
  };

  function stripBidi(s) {
    return (s || "").replace(BIDI_RE, "");
  }

  function toAsciiDigits(s) {
    return (s || "").replace(/[٠-٩۰-۹]/g, (ch) => ARABIC_DIGITS[ch] || ch);
  }

  function baseName(s) {
    const clean = stripBidi(s || "").replace(/\\/g, "/");
    return clean.split("/").pop() || clean;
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

  function normSearchText(s) {
    return stripBidi(s || "")
      .normalize("NFC")
      .replace(ARABIC_DIACRITICS_RE, "")
      .replace(/[أإآ]/g, "ا")
      .toLowerCase();
  }

  function formatBytes(bytes) {
    if (!Number.isFinite(bytes) || bytes < 0) return "0 B";
    if (bytes >= 1024 * 1024 * 1024) return (bytes / (1024 * 1024 * 1024)).toFixed(2) + " GB";
    if (bytes >= 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + " MB";
    if (bytes >= 1024) return (bytes / 1024).toFixed(0) + " KB";
    return bytes + " B";
  }

  function formatDuration(sec) {
    if (!Number.isFinite(sec) || sec <= 0) return "0:00";
    const total = sec < 1 ? 1 : Math.floor(sec);
    const m = Math.floor(total / 60);
    const s = total % 60;
    return m + ":" + String(s).padStart(2, "0");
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

  function isStickerAttachment(attName, msgBody) {
    const base = baseName(attName).toLowerCase();
    const ext = base.split(".").pop() || "";
    if (ext !== "webp") return false;
    if (/^(?:stk-|sticker[-_.]|\d+-sticker-)/i.test(base)) return true;
    if (/(?:^|[-_])sticker(?:[-_.]|$)/i.test(base)) return true;
    if (msgBody && /<\s*attached:\s*[^>]*(?:stk-|sticker)[^>]*\.webp\s*>/i.test(msgBody)) return true;
    return false;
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

  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function clearMediaCaches() {
    stopActiveAudio();
    for (const item of mediaLru.values()) {
      try { URL.revokeObjectURL(item.url); } catch (_) {}
    }
    mediaLru.clear();
    for (const item of audioMetaCache.values()) {
      if (item && item.url) {
        try { URL.revokeObjectURL(item.url); } catch (_) {}
      }
    }
    audioMetaCache.clear();
    audioInFlight.clear();
    mediaQueue.length = 0;
  }

  function cacheMediaUrl(key, blob) {
    if (mediaLru.has(key)) {
      const existing = mediaLru.get(key);
      mediaLru.delete(key);
      mediaLru.set(key, existing);
      return existing.url;
    }
    const url = URL.createObjectURL(blob);
    mediaLru.set(key, { url, size: blob.size });
    while (mediaLru.size > MEDIA_CACHE_LIMIT) {
      const oldestKey = mediaLru.keys().next().value;
      const oldest = mediaLru.get(oldestKey);
      mediaLru.delete(oldestKey);
      if (oldest && oldest.url) {
        const nodes = document.querySelectorAll("img, video");
        let stillShown = false;
        for (let i = 0; i < nodes.length; i++) {
          if (nodes[i].src === oldest.url) {
            stillShown = true;
            break;
          }
        }
        if (!stillShown) {
          try { URL.revokeObjectURL(oldest.url); } catch (_) {}
        }
      }
    }
    return url;
  }

  // ---- Resilient File Slice Reader (Never uses File.stream()) ----
  async function readSliceWithRetry(file, start, end, retries = 3) {
    let lastErr = null;
    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        return await file.slice(start, end).arrayBuffer();
      } catch (err) {
        lastErr = err;
        if (attempt < retries) await sleep(120 * Math.pow(2, attempt));
      }
    }
    const name = (lastErr && lastErr.name) || "ReadError";
    const msg = (lastErr && lastErr.message) || String(lastErr || "Unknown read error");
    const wrapped = new Error(`تعذّر قراءة جزء من الملف (${start}-${end}) [${name}: ${msg}]`);
    wrapped.name = name;
    throw wrapped;
  }

  // ---- OPFS & IndexedDB Helpers (Preserves All Existing Data) ----
  function hasOPFS() {
    return !!(navigator.storage && typeof navigator.storage.getDirectory === "function");
  }

  async function getAppDir() {
    if (!hasOPFS()) throw new Error("التخزين المحلي OPFS غير متاح في هذا المتصفح.");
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
      req.onerror = () => { const err = tx.error; db.close(); reject(err); };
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
    if (currentMode === "idb-essential") {
      await idbPut("meta", meta);
      return;
    }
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

  // ---- Starred Messages Persistence (IndexedDB + OPFS meta backup) ----
  function getConversationStorageKey() {
    return "starred:" + normKey(currentArchiveName || (currentMeta && currentMeta.name) || "chat") + "::" + allMessages.length;
  }

  function msgFingerprint(m) {
    return `${m.dayKey}|${m.time}|${m.sender}|${(m.cleanBody || "").slice(0, 60)}|${(m.atts || []).join(",")}`;
  }

  async function loadStarredMessages() {
    starredMap.clear();
    if (!allMessages.length) return;
    const key = getConversationStorageKey();
    let list = null;
    try {
      list = await idbGet(key);
    } catch (_) {}
    if ((!list || !list.length) && currentMeta && Array.isArray(currentMeta.starredItems)) {
      list = currentMeta.starredItems;
    }
    if (!Array.isArray(list)) return;

    for (const item of list) {
      if (!item || typeof item.msgIndex !== "number") continue;
      const m = allMessages[item.msgIndex];
      if (m && (!item.fp || msgFingerprint(m) === item.fp)) {
        starredMap.set(m.index, item);
      } else if (item.fp) {
        const found = allMessages.find((x) => msgFingerprint(x) === item.fp);
        if (found) {
          starredMap.set(found.index, Object.assign({}, item, { msgIndex: found.index }));
        }
      }
    }
  }

  async function persistStarredMessages() {
    const key = getConversationStorageKey();
    const arr = Array.from(starredMap.values()).sort((a, b) => a.msgIndex - b.msgIndex);
    try {
      await idbPut(key, arr);
    } catch (_) {}
    if (currentMeta && ["full-zip", "essential", "idb-essential"].includes(currentMode)) {
      try {
        currentMeta.starredItems = arr;
        await writeMetaSafe(currentMeta);
      } catch (_) {}
    }
  }

  async function toggleStarMessage(msg) {
    if (!msg) return;
    const idx = msg.index;
    if (starredMap.has(idx)) {
      starredMap.delete(idx);
    } else {
      starredMap.set(idx, {
        msgIndex: idx,
        fp: msgFingerprint(msg),
        sender: msg.sender,
        dayKey: msg.dayKey,
        time: msg.time,
        cleanBody: msg.cleanBody,
        atts: msg.atts || [],
        starredAt: Date.now()
      });
    }

    // Update live bubble star indicator without full chat re-render
    const row = messagesEl.querySelector(`.msgrow[data-msg-idx="${idx}"]`);
    if (row) {
      const meta = row.querySelector(".meta");
      if (meta) {
        const existingStar = meta.querySelector(".star-ind");
        const isNowStarred = starredMap.has(idx);
        if (isNowStarred && !existingStar) {
          const starSpan = makeEl("span", "star-ind", "★");
          meta.insertBefore(starSpan, meta.firstChild);
        } else if (!isNowStarred && existingStar) {
          existingStar.remove();
        }
      }
    }
    await persistStarredMessages();
    if (currentScreen === "contactInfo") renderContactInfo();
    if (currentScreen === "starred") renderStarredPage();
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
        if (e < 0) e = i;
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
    const SLICE_STEP = 512 * 1024;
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
    if (entry.flags & 1) throw new Error("يوجد ملف مشفّر داخل ZIP ولا يمكن فتحه.");
    if (entry.localOffset + 30 > file.size) throw new Error("موضع الملف خارج الأرشيف: " + entry.name);
    const head = await readSliceWithRetry(file, entry.localOffset, entry.localOffset + 30);
    const hv = new DataView(head);
    if (hv.getUint32(0, true) !== 0x04034b50) throw new Error("تعذّر قراءة رأس الملف: " + entry.name);
    const start = entry.localOffset + 30 + hv.getUint16(26, true) + hv.getUint16(28, true);
    const end = start + entry.compSize;
    if (end > file.size) throw new Error("بيانات الملف مبتورة داخل الأرشيف: " + entry.name);
    const contentType = mime(entry.name);

    if (entry.method === 0) {
      return file.slice(start, end, contentType);
    }
    if (entry.method === 8) {
      if (typeof DecompressionStream === "undefined") {
        throw new Error("هذا المتصفح لا يدعم DecompressionStream('deflate-raw').");
      }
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
    }
    throw new Error("طريقة ضغط غير مدعومة (" + entry.method + "): " + entry.name);
  }

  async function extractEntry(entryOrRef) {
    if (currentMode === "essential") {
      const cacheKey =
        essentialMap.get(normKey(entryOrRef.name)) ||
        essentialMap.get(normKey(baseName(entryOrRef.name)));
      if (!cacheKey) throw new Error("هذا المرفق غير محفوظ في وضع توفير المساحة.");
      const dir = await getAppDir();
      const essDir = await dir.getDirectoryHandle(ESSENTIAL_DIR);
      const fh = await essDir.getFileHandle(cacheKey);
      const f = await fh.getFile();
      return f.slice(0, f.size, mime(entryOrRef.name));
    }
    if (currentMode === "idb-essential") {
      const cacheKey =
        essentialMap.get(normKey(entryOrRef.name)) ||
        essentialMap.get(normKey(baseName(entryOrRef.name)));
      if (!cacheKey) throw new Error("هذا المرفق غير محفوظ في وضع توفير المساحة.");
      const rec = await idbGet("file:" + cacheKey);
      if (!rec) throw new Error("المرفق غير موجود في الذاكرة المحلية.");
      return new Blob([rec], { type: mime(entryOrRef.name) });
    }
    if (!zipFile) throw new Error("ملف الأرشيف غير مفتوح حالياً.");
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
    let day, month, y;
    const iso = cleanDate.match(/^(\d{4})[\/.-](\d{1,2})[\/.-](\d{1,2})$/);
    if (iso) {
      y = +iso[1];
      month = +iso[2];
      day = +iso[3];
    } else {
      const m = cleanDate.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})$/);
      if (!m) return null;
      const a = +m[1];
      const b = +m[2];
      y = +m[3];
      if (y < 100) y += y < 70 ? 2000 : 1900;
      if (dateOrder === "MDY") {
        month = a;
        day = b;
        if (month > 12 && day <= 12) { day = a; month = b; }
      } else {
        day = a;
        month = b;
        if (month > 12 && day <= 12) { month = a; day = b; }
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
    const dayKey = y + "-" + String(month).padStart(2, "0") + "-" + String(day).padStart(2, "0");

    let displayTime = stripBidi(timeStr).trim();
    if (tm) {
      const hStr = tm[1];
      const mStr = tm[2];
      const apRaw = tm[4] ? (tm[4].toUpperCase() === "PM" || tm[4] === "م" ? "م" : "ص") : "";
      displayTime = apRaw ? `${hStr}:${mStr} ${apRaw}` : `${hStr}:${mStr}`;
    }
    return { date: d, dayKey, time: displayTime };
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
    const iosRe = new RegExp(`<\\s*(?:attached|مُ?رفق)\\s*:\\s*([^<>\\r\\n]+?\\.${MEDIA_EXT_RE})\\s*>`, "ig");
    let m;
    while ((m = iosRe.exec(clean)) !== null) addFound(m[1]);
    const andRe = new RegExp(`([^\\r\\n<>:"|?*]+?\\.${MEDIA_EXT_RE})\\s*(?:\\(\\s*(?:file attached|تم إرفاق ملف)\\s*\\)|<\\s*(?:attached|مرفق)\\s*>)`, "ig");
    while ((m = andRe.exec(clean)) !== null) addFound(m[1]);
    if (!results.length) {
      const bareRe = new RegExp(`([^\\s<>:"|?*]+\\.${MEDIA_EXT_RE})`, "ig");
      while ((m = bareRe.exec(clean)) !== null) addFound(m[1]);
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
    return txt
      .replace(/\(file attached\)/ig, "")
      .replace(/\(تم إرفاق ملف\)/ig, "")
      .replace(/<\s*(?:attached|مُ?رفق)\s*:\s*>/ig, "")
      .trim();
  }

  function parseChat(text) {
    const rawLines = text.replace(/^\uFEFF/, "").replace(/\r/g, "").split("\n");
    const dateOrder = detectDateOrder(rawLines);
    const out = [];
    let cur = null;

    const DATE_TOKEN = "(?:\\d{4}[\\/.-]\\d{1,2}[\\/.-]\\d{1,2}|\\d{1,2}[\\/.-]\\d{1,2}[\\/.-]\\d{2,4})";
    const iosLineRe = new RegExp(`^\\[(${DATE_TOKEN})[,،]?\\s+(\\d{1,2}:\\d{2}(?::\\d{2})?\\s*(?:[AP]M|ص|م)?)\\]\\s+(.*)$`, "i");
    const andLineRe = new RegExp(`^(${DATE_TOKEN})[,،]?\\s+(\\d{1,2}:\\d{2}(?::\\d{2})?\\s*(?:[AP]M|ص|م)?)\\s+[-–]\\s+(.*)$`, "i");

    for (const rawLine of rawLines) {
      const cleanStart = toAsciiDigits(stripBidi(rawLine)).trimStart();
      const m = cleanStart.match(iosLineRe) || cleanStart.match(andLineRe);
      if (m) {
        if (cur) out.push(cur);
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

    for (let i = 0; i < out.length; i++) {
      const msg = out[i];
      msg.index = i;
      msg.atts = extractAttachments(msg.body);
      msg.cleanBody = cleanBodyText(msg.body, msg.atts);
      msg.searchNorm = normSearchText(msg.cleanBody + " " + msg.sender);
    }
    return out;
  }

  // ---- Identity & Contact Name Resolution ----
  function isSelfAliasName(name) {
    const n = normKey(name);
    if (!n) return false;
    return DEFAULT_SELF_ALIASES.some((alias) => n === alias || n.includes(alias));
  }

  function guessContactFromFileName(fileName) {
    const c = (fileName || "")
      .replace(/\.zip$/i, "")
      .replace(/^WhatsApp Chat(?:\s+with|\s*-)\s*/i, "")
      .replace(/^(?:محادثة|دردشة)\s+واتساب\s+مع\s+/i, "")
      .trim();
    if (!c || c === fileName || !fileName.toLowerCase().endsWith(".zip")) return "";
    if (isSelfAliasName(c)) return "";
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

  function resolveIdentity(senders, guessedContact, savedMyName, savedContactDisplay) {
    let resolvedMe = "";
    if (savedMyName && senders.includes(savedMyName)) {
      resolvedMe = savedMyName;
    } else {
      const talaMatch =
        senders.find((s) => normKey(s) === "tala abusheha") ||
        senders.find((s) => isSelfAliasName(s));
      if (talaMatch) {
        resolvedMe = talaMatch;
      } else if (guessedContact && senders.length >= 2) {
        const gc = normKey(guessedContact);
        const matchesContact = senders.some((s) => normKey(s) === gc || normKey(s).includes(gc));
        if (matchesContact) {
          const other = senders.find((s) => normKey(s) !== gc && !normKey(s).includes(gc));
          if (other) resolvedMe = other;
        }
      }
    }

    let resolvedContact = "";
    if (savedContactDisplay && !isSelfAliasName(savedContactDisplay)) {
      resolvedContact = savedContactDisplay;
    } else if (senders.length >= 2) {
      const others = resolvedMe ? senders.filter((s) => normKey(s) !== normKey(resolvedMe)) : senders;
      if (others.length === 1) resolvedContact = others[0];
      else if (others.length > 1) {
        resolvedContact =
          guessedContact && !isSelfAliasName(guessedContact)
            ? guessedContact
            : others.slice(0, 3).join("، ");
      }
    } else if (senders.length === 1) {
      if (!resolvedMe || normKey(senders[0]) !== normKey(resolvedMe)) resolvedContact = senders[0];
      else if (guessedContact && !isSelfAliasName(guessedContact)) resolvedContact = guessedContact;
    } else if (guessedContact && !isSelfAliasName(guessedContact)) {
      resolvedContact = guessedContact;
    }

    if (!savedContactDisplay && resolvedMe && normKey(resolvedContact) === normKey(resolvedMe)) {
      resolvedContact = "";
    }
    return {
      myName: resolvedMe,
      contactName: resolvedContact || "محادثة واتساب",
      contactDisplayOverride: savedContactDisplay || ""
    };
  }

  function isMine(sender) {
    if (!sender || sender === "WhatsApp") return false;
    if (myName) return normKey(sender) === normKey(myName);
    if (contactName && contactName !== "محادثة واتساب") {
      return normKey(sender) !== normKey(contactName);
    }
    return false;
  }

  // ---- Offline Ogg/Opus Decoder + Real Waveform Analysis ----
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
          reject(new Error("تعذّر تحميل مكتبة OPUS."));
        }
      };
      s.onerror = () => reject(new Error("فشل تحميل ملف ogg-opus-decoder.min.js المحلي."));
      document.head.appendChild(s);
    });
    return opusDecoderLoader;
  }

  function computePeaksFromPcm(samples, barCount = 34) {
    const len = samples.length;
    if (!len) return Array(barCount).fill(0.18);
    const step = Math.max(1, Math.floor(len / barCount));
    const peaks = [];
    let maxVal = 0.001;
    for (let i = 0; i < barCount; i++) {
      const start = i * step;
      const end = Math.min(len, start + step);
      let sumSq = 0;
      let count = 0;
      const stride = Math.max(1, Math.floor((end - start) / 64));
      for (let j = start; j < end; j += stride) {
        const v = samples[j];
        sumSq += v * v;
        count++;
      }
      const rms = count ? Math.sqrt(sumSq / count) : 0;
      peaks.push(rms);
      if (rms > maxVal) maxVal = rms;
    }
    return peaks.map((p) => Math.max(0.14, Math.min(1, p / maxVal)));
  }

  function encodePcmToWavBlob(channelData, sampleRate) {
    const numChannels = channelData.length;
    const samplesLength = channelData[0].length;
    const dataBytes = samplesLength * numChannels * 2;
    const buffer = new ArrayBuffer(44 + dataBytes);
    const view = new DataView(buffer);
    const writeStr = (off, str) => {
      for (let i = 0; i < str.length; i++) view.setUint8(off + i, str.charCodeAt(i));
    };
    writeStr(0, "RIFF");
    view.setUint32(4, 36 + dataBytes, true);
    writeStr(8, "WAVE");
    writeStr(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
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

  function supportsNativeOpus() {
    const a = document.createElement("audio");
    if (!a || typeof a.canPlayType !== "function") return false;
    return a.canPlayType('audio/ogg; codecs="opus"') !== "";
  }

  function getAudioCtx() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!sharedAudioCtx) sharedAudioCtx = new AC();
    return sharedAudioCtx;
  }

  async function probeAudioDuration(url) {
    return new Promise((resolve) => {
      const a = new Audio();
      a.preload = "metadata";
      const done = (dur) => { a.src = ""; resolve(Number.isFinite(dur) && dur > 0 ? dur : 0); };
      a.onloadedmetadata = () => done(a.duration);
      a.onerror = () => done(0);
      a.src = url;
    });
  }

  async function prepareAudioEntry(entry, forceWavFallback = false) {
    const key = normKey(entry.name) + (forceWavFallback ? "::wav" : "");
    if (audioMetaCache.has(key)) return audioMetaCache.get(key);
    if (audioInFlight.has(key)) return audioInFlight.get(key);

    const task = (async () => {
      const blob = await extractEntry(entry);
      const ext = (baseName(entry.name).split(".").pop() || "").toLowerCase();
      const isOpusLike = ext === "opus" || ext === "ogg";
      const needWasm = isOpusLike && (forceWavFallback || !supportsNativeOpus());

      let peaks = null;
      let duration = 0;
      let playableUrl = "";
      let isWav = false;

      if (needWasm) {
        const lib = await loadOpusDecoderLib();
        const decoder = new lib.OggOpusDecoder();
        await decoder.ready;
        try {
          const bytes = new Uint8Array(await blob.arrayBuffer());
          const res = await decoder.decodeFile(bytes);
          if (!res || !res.channelData || !res.channelData.length || !res.channelData[0].length) {
            throw new Error("ملف الصوت OPUS لا يحتوي على بيانات صالحة.");
          }
          const sr = res.sampleRate || 48000;
          duration = res.channelData[0].length / sr;
          peaks = computePeaksFromPcm(res.channelData[0], 34);
          const wavBlob = encodePcmToWavBlob(res.channelData, sr);
          playableUrl = URL.createObjectURL(wavBlob);
          isWav = true;
        } finally {
          try { decoder.free(); } catch (_) {}
        }
      } else {
        playableUrl = URL.createObjectURL(blob);
        const ctx = getAudioCtx();
        if (ctx) {
          try {
            const arr = await blob.arrayBuffer();
            const audioBuf = await ctx.decodeAudioData(arr);
            duration = audioBuf.duration || 0;
            peaks = computePeaksFromPcm(audioBuf.getChannelData(0), 34);
          } catch (_) {
            if (isOpusLike) {
              try {
                const lib = await loadOpusDecoderLib();
                const decoder = new lib.OggOpusDecoder();
                await decoder.ready;
                try {
                  const res = await decoder.decodeFile(new Uint8Array(await blob.arrayBuffer()));
                  if (res && res.channelData && res.channelData[0] && res.channelData[0].length) {
                    const sr = res.sampleRate || 48000;
                    duration = res.channelData[0].length / sr;
                    peaks = computePeaksFromPcm(res.channelData[0], 34);
                  }
                } finally {
                  try { decoder.free(); } catch (_) {}
                }
              } catch (_) {}
            }
          }
        }
        if (!duration) duration = await probeAudioDuration(playableUrl);
        if (!peaks) peaks = Array(34).fill(0.25);
      }

      const info = { url: playableUrl, duration, peaks, isWav };
      audioMetaCache.set(key, info);
      return info;
    })();

    audioInFlight.set(key, task);
    try { return await task; } finally { audioInFlight.delete(key); }
  }

  // ---- Active Audio Player Controller ----
  const SVG_PLAY = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';
  const SVG_PAUSE = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14"/><rect x="14" y="5" width="4" height="14"/></svg>';
  const SVG_MIC = '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M12 14a3 3 0 003-3V5a3 3 0 10-6 0v6a3 3 0 003 3zm5-3a5 5 0 01-10 0H5a7 7 0 006 6.92V21h2v-3.08A7 7 0 0019 11h-2z"/></svg>';

  function updateVoiceVisuals(bars, knobEl, timeEl, ratio, currentSec, totalSec) {
    const clamped = Math.max(0, Math.min(1, ratio));
    const litCount = Math.round(clamped * bars.length);
    for (let i = 0; i < bars.length; i++) bars[i].classList.toggle("played", i < litCount);
    knobEl.style.left = clamped * 100 + "%";
    timeEl.textContent = currentSec > 0 && currentSec < totalSec ? formatDuration(currentSec) : formatDuration(totalSec);
  }

  function stopActiveAudio() {
    if (!activeAudioState) return;
    const st = activeAudioState;
    activeAudioState = null;
    try { st.audio.pause(); } catch (_) {}
    st.playBtn.innerHTML = SVG_PLAY;
    st.playBtn.setAttribute("aria-label", "تشغيل");
  }

  function applyAudioMetaToUi(ui, info) {
    for (let i = 0; i < ui.bars.length; i++) {
      const hPct = Math.round((info.peaks[i] || 0.22) * 100);
      ui.bars[i].style.height = Math.max(18, hPct) + "%";
    }
    ui.totalDuration = info.duration || 0;
    if (!activeAudioState || activeAudioState.ui !== ui) {
      ui.timeEl.textContent = formatDuration(ui.totalDuration);
    }
  }

  function createVoicePlayerElement(entry, origName) {
    const wrap = makeEl("div", "voice-msg");
    const playBtn = makeEl("button", "voice-play");
    playBtn.type = "button";
    playBtn.innerHTML = SVG_PLAY;
    playBtn.setAttribute("aria-label", "تشغيل الرسالة الصوتية");
    wrap.appendChild(playBtn);

    const body = makeEl("div", "voice-body");
    const wave = makeEl("div", "voice-wave");
    const bars = [];
    for (let i = 0; i < 34; i++) {
      const b = makeEl("span", "wbar");
      b.style.height = "26%";
      wave.appendChild(b);
      bars.push(b);
    }
    const knob = makeEl("span", "voice-knob");
    wave.appendChild(knob);
    body.appendChild(wave);

    const foot = makeEl("div", "voice-foot");
    const timeWrap = makeEl("div", "voice-time-wrap");
    const mic = makeEl("span", "voice-mic");
    mic.innerHTML = SVG_MIC;
    const timeEl = makeEl("span", "voice-time", "0:00");
    timeWrap.appendChild(mic);
    timeWrap.appendChild(timeEl);

    const speedBtn = makeEl("button", "voice-speed", globalPlaybackSpeed + "×");
    speedBtn.type = "button";
    speedBtn.setAttribute("aria-label", "سرعة التشغيل");

    foot.appendChild(timeWrap);
    foot.appendChild(speedBtn);
    body.appendChild(foot);

    const errEl = makeEl("div", "voice-err hidden");
    body.appendChild(errEl);
    wrap.appendChild(body);

    const ui = { wrap, playBtn, wave, bars, knob, timeEl, speedBtn, errEl, entry, origName, totalDuration: 0, loadedInfo: null, audio: null };

    function attachAudioElement(srcUrl) {
      if (!ui.audio) {
        const audio = new Audio();
        audio.preload = "auto";
        audio.playbackRate = globalPlaybackSpeed;
        audio.addEventListener("loadedmetadata", () => {
          if (Number.isFinite(audio.duration) && audio.duration > 0) {
            ui.totalDuration = audio.duration;
            if (audio.paused) timeEl.textContent = formatDuration(audio.duration);
          }
        });
        audio.addEventListener("timeupdate", () => {
          const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : ui.totalDuration;
          const ratio = dur > 0 ? audio.currentTime / dur : 0;
          updateVoiceVisuals(bars, knob, timeEl, ratio, audio.currentTime, dur);
        });
        audio.addEventListener("ended", () => {
          playBtn.innerHTML = SVG_PLAY;
          playBtn.setAttribute("aria-label", "تشغيل");
          const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : ui.totalDuration;
          updateVoiceVisuals(bars, knob, timeEl, 0, 0, dur);
          if (activeAudioState && activeAudioState.ui === ui) activeAudioState = null;
        });
        ui.audio = audio;
      }
      if (srcUrl && ui.audio.src !== srcUrl) ui.audio.src = srcUrl;
      return ui.audio;
    }

    async function ensureLoaded(forceWasm = false) {
      if (ui.loadedInfo && (!forceWasm || ui.loadedInfo.isWav)) {
        attachAudioElement(ui.loadedInfo.url);
        return ui.loadedInfo;
      }
      const info = await prepareAudioEntry(entry, forceWasm);
      ui.loadedInfo = info;
      applyAudioMetaToUi(ui, info);
      attachAudioElement(info.url);
      return info;
    }

    async function ensureAudioObject(forceWasm = false) {
      const info = await ensureLoaded(forceWasm);
      return attachAudioElement(info.url);
    }

    async function startPlay() {
      errEl.classList.add("hidden");
      if (activeAudioState && activeAudioState.ui === ui && ui.audio) {
        if (!ui.audio.paused) {
          ui.audio.pause();
          playBtn.innerHTML = SVG_PLAY;
          playBtn.setAttribute("aria-label", "تشغيل");
          return;
        }
      } else {
        stopActiveAudio();
      }

      playBtn.disabled = true;
      try {
        let audio = attachAudioElement(ui.loadedInfo ? ui.loadedInfo.url : "");
        const ext = (baseName(entry.name).split(".").pop() || "").toLowerCase();
        const isOpusLike = ext === "opus" || ext === "ogg";
        const mustForceWasm = isOpusLike && !supportsNativeOpus() && !(ui.loadedInfo && ui.loadedInfo.isWav);

        if (!ui.loadedInfo || mustForceWasm) {
          audio = await ensureAudioObject(mustForceWasm);
        }
        audio.playbackRate = globalPlaybackSpeed;
        try {
          await audio.play();
        } catch (playErr) {
          if (isOpusLike && !(ui.loadedInfo && ui.loadedInfo.isWav)) {
            audio = await ensureAudioObject(true);
            audio.playbackRate = globalPlaybackSpeed;
            await audio.play();
          } else {
            throw playErr;
          }
        }
        playBtn.innerHTML = SVG_PAUSE;
        playBtn.setAttribute("aria-label", "إيقاف مؤقت");
        activeAudioState = { ui, audio, playBtn };
      } catch (e) {
        errEl.textContent = "تعذّر تشغيل الصوت: " + (e.message || e.name);
        errEl.classList.remove("hidden");
        playBtn.innerHTML = SVG_PLAY;
      } finally {
        playBtn.disabled = false;
      }
    }

    playBtn.addEventListener("click", startPlay);

    speedBtn.addEventListener("click", () => {
      const speeds = [1, 1.5, 2];
      const next = speeds[(speeds.indexOf(globalPlaybackSpeed) + 1) % speeds.length];
      globalPlaybackSpeed = next;
      document.querySelectorAll(".voice-speed").forEach((el) => { el.textContent = next + "×"; });
      if (ui.audio) ui.audio.playbackRate = next;
      if (activeAudioState && activeAudioState.audio) activeAudioState.audio.playbackRate = next;
    });

    let dragging = false;
    async function scrubAt(clientX) {
      const rect = wave.getBoundingClientRect();
      if (!rect.width) return;
      const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      const audio = await ensureAudioObject(false);
      const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : ui.totalDuration;
      if (dur > 0) {
        audio.currentTime = ratio * dur;
        updateVoiceVisuals(bars, knob, timeEl, ratio, audio.currentTime, dur);
      }
    }
    wave.addEventListener("pointerdown", (ev) => {
      dragging = true;
      try { wave.setPointerCapture(ev.pointerId); } catch (_) {}
      scrubAt(ev.clientX);
    });
    wave.addEventListener("pointermove", (ev) => { if (dragging) scrubAt(ev.clientX); });
    const endDrag = () => { dragging = false; };
    wave.addEventListener("pointerup", endDrag);
    wave.addEventListener("pointercancel", endDrag);

    wrap._lazyLoad = () => ensureLoaded(false).catch(() => {});
    return wrap;
  }

  // ---- Lazy Media Observer Queue ----
  function enqueueMediaTask(fn) {
    mediaQueue.push(fn);
    pumpMediaQueue();
  }

  function pumpMediaQueue() {
    while (mediaActiveCount < MAX_MEDIA_CONCURRENCY && mediaQueue.length) {
      const fn = mediaQueue.shift();
      mediaActiveCount++;
      Promise.resolve()
        .then(fn)
        .catch(() => {})
        .finally(() => {
          mediaActiveCount--;
          pumpMediaQueue();
        });
    }
  }

  function ensureMediaObserver() {
    if (mediaObserver) return mediaObserver;
    if (typeof IntersectionObserver === "undefined") return null;
    mediaObserver = new IntersectionObserver(
      (items) => {
        for (const item of items) {
          if (!item.isIntersecting) continue;
          const el = item.target;
          mediaObserver.unobserve(el);
          if (typeof el._lazyLoad === "function") enqueueMediaTask(el._lazyLoad);
        }
      },
      { root: chatScroller, rootMargin: "1400px 0px" }
    );
    return mediaObserver;
  }

  function observeLazy(el) {
    const obs = ensureMediaObserver();
    if (obs) obs.observe(el);
    else if (typeof el._lazyLoad === "function") enqueueMediaTask(el._lazyLoad);
  }

  // ---- Rich Text Rendering (Search Highlights + Clickable URLs, safe DOM nodes) ----
  const URL_TOKEN_RE = /(https?:\/\/[^\s<>"{}|\\^`\[\]]+|www\.[^\s<>"{}|\\^`\[\]]+)/gi;

  function appendLinkedSegment(parent, segmentText) {
    let last = 0;
    URL_TOKEN_RE.lastIndex = 0;
    let m;
    while ((m = URL_TOKEN_RE.exec(segmentText)) !== null) {
      if (m.index > last) parent.appendChild(document.createTextNode(segmentText.slice(last, m.index)));
      const rawUrl = m[0].replace(/[),.;]+$/, "");
      const href = /^https?:\/\//i.test(rawUrl) ? rawUrl : "https://" + rawUrl;
      const a = document.createElement("a");
      a.href = href;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.textContent = rawUrl;
      parent.appendChild(a);
      const trailing = m[0].slice(rawUrl.length);
      if (trailing) parent.appendChild(document.createTextNode(trailing));
      last = m.index + m[0].length;
    }
    if (last < segmentText.length) parent.appendChild(document.createTextNode(segmentText.slice(last)));
  }

  function appendRichBodyText(parent, text, query) {
    if (!query) {
      appendLinkedSegment(parent, text);
      return;
    }
    const normQ = normSearchText(query);
    if (!normQ) {
      appendLinkedSegment(parent, text);
      return;
    }

    const lowerText = text.toLowerCase();
    const lowerQ = query.toLowerCase();
    let idx = lowerText.indexOf(lowerQ);
    if (idx !== -1) {
      let pos = 0;
      while (idx !== -1) {
        if (idx > pos) appendLinkedSegment(parent, text.slice(pos, idx));
        parent.appendChild(makeEl("mark", "hl", text.slice(idx, idx + query.length)));
        pos = idx + query.length;
        idx = lowerText.indexOf(lowerQ, pos);
      }
      if (pos < text.length) appendLinkedSegment(parent, text.slice(pos));
      return;
    }

    const origChars = Array.from(text);
    let normStr = "";
    const mapIdx = [];
    for (let i = 0; i < origChars.length; i++) {
      const ch = origChars[i];
      if (BIDI_RE.test(ch) || ARABIC_DIACRITICS_RE.test(ch)) continue;
      const nch = ch.normalize("NFC").replace(/[أإآ]/g, "ا").toLowerCase();
      for (let k = 0; k < nch.length; k++) {
        normStr += nch[k];
        mapIdx.push(i);
      }
    }
    const nIdx = normStr.indexOf(normQ);
    if (nIdx !== -1) {
      let pos = 0;
      let cur = nIdx;
      while (cur !== -1) {
        const origStart = mapIdx[cur];
        const origEnd = mapIdx[cur + normQ.length - 1] + 1;
        if (origStart > pos) appendLinkedSegment(parent, origChars.slice(pos, origStart).join(""));
        parent.appendChild(makeEl("mark", "hl", origChars.slice(origStart, origEnd).join("")));
        pos = origEnd;
        cur = normStr.indexOf(normQ, cur + normQ.length);
      }
      if (pos < origChars.length) appendLinkedSegment(parent, origChars.slice(pos).join(""));
      return;
    }

    appendLinkedSegment(parent, text);
  }

  // ---- Attachment Rendering (Images, Stickers, Voice, Video, Docs) ----
  function renderAttachmentItem(wrap, name, msg) {
    const entry = findEntry(name);
    const ext = (baseName(name).split(".").pop() || "").toLowerCase();

    if (!entry) {
      wrap.appendChild(makeEl("div", "missing", "المرفق غير موجود داخل ملف التصدير: " + baseName(name)));
      return;
    }

    if (["jpg", "jpeg", "png", "webp", "gif", "heic"].includes(ext)) {
      const isSticker = isStickerAttachment(name, msg.body);
      const box = makeEl("div", isSticker ? "media-sticker-wrap" : "media-img-wrap");
      const loader = isSticker ? null : makeEl("div", "media-loading", "جاري عرض الصورة…");
      const img = document.createElement("img");
      img.alt = isSticker ? "ملصق واتساب" : "صورة مرفقة";
      img.decoding = "async";
      if (loader) box.appendChild(loader);
      box.appendChild(img);

      const entryKey = normKey(entry.name);
      const revealImage = (url) => {
        if (img.dataset.loaded === "1") return;
        img.dataset.loaded = "1";
        img.addEventListener("load", () => {
          box.classList.add("loaded");
          if (loader) loader.remove();
        }, { once: true });
        img.addEventListener("error", () => {
          if (loader) loader.textContent = "تعذّر عرض الصورة: " + baseName(name);
        }, { once: true });
        img.src = url;
        if (img.complete && img.naturalWidth > 0) {
          box.classList.add("loaded");
          if (loader) loader.remove();
        }
      };

      box._lazyLoad = async () => {
        if (img.dataset.loaded === "1") return;
        const cached = mediaLru.get(entryKey);
        if (cached) { revealImage(cached.url); return; }
        const blob = await extractEntry(entry);
        revealImage(cacheMediaUrl(entryKey, blob));
      };

      if (!isSticker) {
        box.addEventListener("click", () => {
          const imgIdx = allImagesList.findIndex(
            (x) => x.msgIndex === msg.index && normKey(x.entry.name) === entryKey
          );
          openLightbox(imgIdx >= 0 ? imgIdx : 0);
        });
      }

      wrap.appendChild(box);
      observeLazy(box);
      return;
    }

    if (["opus", "ogg", "mp3", "m4a", "aac", "wav", "amr", "3gp"].includes(ext)) {
      const voiceEl = createVoicePlayerElement(entry, name);
      wrap.appendChild(voiceEl);
      observeLazy(voiceEl);
      return;
    }

    if (["mp4", "mov", "m4v"].includes(ext)) {
      const vbox = makeEl("div", "media-video-wrap");
      const video = document.createElement("video");
      video.controls = true;
      video.playsInline = true;
      video.preload = "metadata";
      vbox.appendChild(video);

      const entryKey = normKey(entry.name);
      vbox._lazyLoad = async () => {
        if (video.dataset.loaded === "1") return;
        const cached = mediaLru.get(entryKey);
        if (cached) { video.src = cached.url; video.dataset.loaded = "1"; return; }
        const blob = await extractEntry(entry);
        video.src = cacheMediaUrl(entryKey, blob);
        video.dataset.loaded = "1";
      };

      wrap.appendChild(vbox);
      observeLazy(vbox);
      return;
    }

    const card = makeEl("div", "doc-card");
    card.appendChild(makeEl("div", "doc-badge", ext.slice(0, 4) || "FILE"));
    const info = makeEl("div", "doc-info");
    info.appendChild(makeEl("div", "doc-name", baseName(name)));
    info.appendChild(makeEl("div", "doc-size", entry.uncompSize ? formatBytes(entry.uncompSize) : "مرفق"));
    card.appendChild(info);
    card.addEventListener("click", async () => {
      try {
        const blob = await extractEntry(entry);
        const url = cacheMediaUrl(normKey(entry.name), blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = baseName(name);
        a.click();
      } catch (e) {
        alert(e.message);
      }
    });
    wrap.appendChild(card);
  }

  // ---- Long-Press & Context Menu Handler ----
  function openMessageActionSheet(msg) {
    if (!msg) return;
    sheetTargetMsg = msg;
    const label = msg.cleanBody || (msg.atts && msg.atts.length ? baseName(msg.atts[0]) : "رسالة");
    sheetPreview.textContent = `${msg.sender}: ${label}`;
    actStarBtn.textContent = starredMap.has(msg.index) ? "إزالة النجمة ★" : "تمييز بنجمة ☆";
    actCopyBtn.classList.toggle("hidden", !msg.cleanBody);
    msgActionSheet.classList.remove("hidden");
  }

  function attachBubbleInteractions(bubble, msg) {
    let pressTimer = null;
    let startX = 0;
    let startY = 0;

    bubble.addEventListener("touchstart", (e) => {
      if (e.touches.length !== 1) return;
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      pressTimer = setTimeout(() => {
        pressTimer = null;
        openMessageActionSheet(msg);
      }, 480);
    }, { passive: true });

    bubble.addEventListener("touchmove", (e) => {
      if (!pressTimer || !e.touches.length) return;
      if (Math.hypot(e.touches[0].clientX - startX, e.touches[0].clientY - startY) > 10) {
        clearTimeout(pressTimer);
        pressTimer = null;
      }
    }, { passive: true });

    const cancelPress = () => { if (pressTimer) { clearTimeout(pressTimer); pressTimer = null; } };
    bubble.addEventListener("touchend", cancelPress);
    bubble.addEventListener("touchcancel", cancelPress);

    bubble.addEventListener("contextmenu", (e) => {
      if (e.target && e.target.closest("a")) return;
      e.preventDefault();
      openMessageActionSheet(msg);
    });
  }

  // ---- Block-Based Virtualized Continuous Chat Renderer ----
  function renderBlockContent(block) {
    if (block.rendered) return;
    const frag = document.createDocumentFragment();
    const showSenderName = sendersList.length > 2;
    let prevDay = block.start > 0 ? allMessages[block.start - 1].dayKey : "";
    let prevSender = block.start > 0 ? allMessages[block.start - 1].sender : "";

    for (let i = block.start; i < block.end; i++) {
      const m = allMessages[i];
      const dayChanged = m.dayKey !== prevDay;
      if (dayChanged) {
        const dayEl = makeEl("div", "day" + (m.dayKey === highlightedDateKey ? " date-highlight" : ""), m.dayKey);
        dayEl.dataset.dayKey = m.dayKey;
        frag.appendChild(dayEl);
        prevDay = m.dayKey;
      }

      const mine = isMine(m.sender);
      const firstInGroup = dayChanged || m.sender !== prevSender;
      prevSender = m.sender;

      const isStickerOnly =
        m.atts &&
        m.atts.length === 1 &&
        !m.cleanBody &&
        isStickerAttachment(m.atts[0], m.body) &&
        !!findEntry(m.atts[0]);

      const row = makeEl(
        "div",
        "msgrow " +
          (mine ? "me" : "them") +
          (firstInGroup ? " first-in-group" : "") +
          (isStickerOnly ? " sticker-only" : "")
      );
      row.dataset.msgIdx = String(m.index);
      if (m.index === activeSearchMsgIndex) row.classList.add("search-active");

      const bubble = makeEl("div", "bubble");
      const moreBtn = makeEl("button", "msg-more-btn", "⋯");
      moreBtn.type = "button";
      moreBtn.setAttribute("aria-label", "خيارات الرسالة");
      moreBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        openMessageActionSheet(m);
      });
      bubble.appendChild(moreBtn);
      attachBubbleInteractions(bubble, m);

      if (!isStickerOnly && !mine && firstInGroup && (showSenderName || !myName)) {
        if (m.sender && m.sender !== "WhatsApp") {
          bubble.appendChild(makeEl("div", "sender", m.sender));
        }
      }

      if (m.atts && m.atts.length) {
        const attWrap = makeEl("div", "attachment");
        for (const attName of m.atts) renderAttachmentItem(attWrap, attName, m);
        bubble.appendChild(attWrap);
      }

      if (m.cleanBody) {
        const bodyEl = makeEl("div", "body");
        bodyEl.setAttribute("dir", "auto");
        appendRichBodyText(bodyEl, m.cleanBody, searchQuery);
        bubble.appendChild(bodyEl);
      }

      const meta = makeEl("div", "meta");
      if (starredMap.has(m.index)) meta.appendChild(makeEl("span", "star-ind", "★"));
      meta.appendChild(document.createTextNode(m.time || ""));
      bubble.appendChild(meta);

      row.appendChild(bubble);
      frag.appendChild(row);
    }

    block.el.style.height = "";
    block.el.style.minHeight = "";
    block.el.appendChild(frag);
    block.rendered = true;
    block.height = block.el.offsetHeight || block.height;
  }

  function unrenderBlockContent(block) {
    if (!block.rendered) return;
    const h = block.el.offsetHeight;
    if (h > 0) block.height = h;
    block.el.style.height = block.height + "px";
    block.el.textContent = "";
    block.rendered = false;
  }

  function updateVirtualWindow() {
    if (!blocks.length) return;
    if (allMessages.length <= VIRTUAL_THRESHOLD) {
      for (const b of blocks) if (!b.rendered) renderBlockContent(b);
      return;
    }

    const scrollTop = chatScroller.scrollTop;
    const viewH = chatScroller.clientHeight || 800;
    const renderTop = Math.max(0, scrollTop - 1600);
    const renderBottom = scrollTop + viewH + 1600;
    const keepTop = Math.max(0, scrollTop - 3200);
    const keepBottom = scrollTop + viewH + 3200;

    let y = 0;
    let scrollDelta = 0;
    for (let i = 0; i < blocks.length; i++) {
      const b = blocks[i];
      const bTop = y;
      const bH = b.rendered ? b.el.offsetHeight : b.height;
      const bBot = bTop + bH;
      const inRender = bBot >= renderTop && bTop <= renderBottom;
      const inKeep = bBot >= keepTop && bTop <= keepBottom;

      if (inRender && !b.rendered) {
        const oldH = b.height;
        renderBlockContent(b);
        const newH = b.el.offsetHeight || oldH;
        b.height = newH;
        if (bTop < scrollTop) scrollDelta += newH - oldH;
      } else if (!inKeep && b.rendered) {
        unrenderBlockContent(b);
      }
      y += b.rendered ? b.el.offsetHeight : b.height;
    }
    if (scrollDelta !== 0) chatScroller.scrollTop += scrollDelta;
  }

  function scheduleVirtualUpdate() {
    if (virtualRafPending) return;
    virtualRafPending = true;
    requestAnimationFrame(() => {
      virtualRafPending = false;
      updateVirtualWindow();
      updateScrollBottomFab();
    });
  }

  function updateScrollBottomFab() {
    const distFromBottom = chatScroller.scrollHeight - (chatScroller.scrollTop + chatScroller.clientHeight);
    scrollBottomBtn.classList.toggle("hidden", distFromBottom < 300);
  }

  function buildMessageBlocks(scrollToBottom = true) {
    messagesEl.innerHTML = "";
    blocks = [];
    if (!allMessages.length) {
      messagesEl.appendChild(makeEl("div", "empty", "لا توجد رسائل للعرض."));
      return;
    }

    for (let start = 0; start < allMessages.length; start += BLOCK_SIZE) {
      const end = Math.min(allMessages.length, start + BLOCK_SIZE);
      const estHeight = (end - start) * 74;
      const el = makeEl("div", "vblock");
      el.dataset.block = String(blocks.length);
      if (allMessages.length > VIRTUAL_THRESHOLD) el.style.height = estHeight + "px";
      messagesEl.appendChild(el);
      blocks.push({ start, end, el, height: estHeight, rendered: false });
    }

    if (allMessages.length <= VIRTUAL_THRESHOLD) {
      for (const b of blocks) renderBlockContent(b);
    } else {
      const startB = Math.max(0, blocks.length - 4);
      for (let i = startB; i < blocks.length; i++) renderBlockContent(blocks[i]);
    }

    if (scrollToBottom) {
      chatScroller.scrollTop = chatScroller.scrollHeight;
      savedChatScrollTop = chatScroller.scrollTop;
      requestAnimationFrame(() => {
        chatScroller.scrollTop = chatScroller.scrollHeight;
        savedChatScrollTop = chatScroller.scrollTop;
        updateScrollBottomFab();
      });
    }
  }

  function rerenderRenderedBlocksOnly() {
    for (const b of blocks) {
      if (b.rendered) {
        b.el.textContent = "";
        b.rendered = false;
        renderBlockContent(b);
      }
    }
  }

  function scrollToMessageIndex(msgIdx, tempHighlight = false) {
    if (msgIdx < 0 || msgIdx >= allMessages.length) return;
    const bIdx = Math.floor(msgIdx / BLOCK_SIZE);
    for (let i = Math.max(0, bIdx - 1); i <= Math.min(blocks.length - 1, bIdx + 1); i++) {
      if (!blocks[i].rendered) renderBlockContent(blocks[i]);
    }
    const row = messagesEl.querySelector(`.msgrow[data-msg-idx="${msgIdx}"]`);
    if (row) {
      row.scrollIntoView({ block: "center", behavior: "auto" });
      scheduleVirtualUpdate();
      if (tempHighlight) {
        row.classList.add("jump-highlight");
        setTimeout(() => row.classList.remove("jump-highlight"), 2200);
      }
    }
  }

  function jumpToOriginalMessage(msgIndex) {
    if (!lightbox.classList.contains("hidden")) closeLightbox();
    switchScreen("chat", { preserveScroll: false });
    requestAnimationFrame(() => scrollToMessageIndex(msgIndex, true));
  }

  // ---- Screen Navigation (Preserves Chat Scroll Position) ----
  function switchScreen(target, opts = {}) {
    if (currentScreen === "chat" && target !== "chat") {
      savedChatScrollTop = chatScroller.scrollTop;
    }
    currentScreen = target;
    chatMenuPop.classList.add("hidden");

    const showMainHeader = target === "welcome" || target === "chat";
    appHeader.classList.toggle("hidden", !showMainHeader);
    searchBar.classList.toggle("hidden", target !== "chat" || !searchBar.dataset.open);
    dateFilterBar.classList.toggle("hidden", target !== "chat" || !selectedDateKey);
    welcomeWrap.classList.toggle("hidden", target !== "welcome");
    chatArea.classList.toggle("hidden", target !== "chat");
    contactInfoView.classList.toggle("hidden", target !== "contactInfo");
    galleryView.classList.toggle("hidden", target !== "gallery");
    starredView.classList.toggle("hidden", target !== "starred");
    document.body.classList.toggle("in-view", target !== "welcome");

    if (target === "chat") {
      headerBackBtn.classList.remove("hidden");
      toggleSearchBtn.classList.remove("hidden");
      chatMenuWrap.classList.remove("hidden");
      deleteBtn.classList.add("hidden");
      refreshHeader();
      if (opts.preserveScroll !== false) {
        requestAnimationFrame(() => {
          chatScroller.scrollTop = savedChatScrollTop;
          scheduleVirtualUpdate();
        });
      }
    } else if (target === "welcome") {
      headerBackBtn.classList.add("hidden");
      toggleSearchBtn.classList.add("hidden");
      chatMenuWrap.classList.add("hidden");
      titleEl.textContent = "محادثتي";
      contactAvatarEl.textContent = "♡";
      subEl.textContent = "عارض محادثات واتساب الخاص";
      deleteBtn.classList.toggle("hidden", !allMessages.length || currentMode === "direct" || currentMode === "txt");
      setRecoveryActions({ backToChat: allMessages.length > 0 });
      updateStorageInfo();
    } else if (target === "contactInfo") {
      renderContactInfo();
    } else if (target === "gallery") {
      renderGallery(opts.tab || activeGalleryTab);
    } else if (target === "starred") {
      renderStarredPage();
    }
  }

  // ---- Contact Information Page ----
  function renderContactInfo() {
    const firstChar = (contactName || "و").trim().charAt(0).toUpperCase();
    ciAvatar.textContent = firstChar || "و";
    ciName.textContent = contactName || "محادثة واتساب";
    ciSub.textContent = `${allMessages.length} رسالة • ${myName ? `أنتِ: ${myName}` : "تحديد الهوية متاح"}`;
    const mediaTotal = allMediaGalleryList.length + allLinksList.length + allDocsList.length;
    ciMediaCount.textContent = String(allMediaGalleryList.length);
    ciLinksCount.textContent = String(allLinksList.length);
    ciDocsCount.textContent = String(allDocsList.length);
    ciAudioCount.textContent = String(allAudioList.length);
    ciMediaTotal.textContent = String(mediaTotal);
    ciStarredCount.textContent = String(starredMap.size);
    ciAudioRowCount.textContent = String(allAudioList.length);
    ciMeLabel.textContent = myName || "تلقائي";
  }

  // ---- Media, Links, Docs & Audio Gallery ----
  function renderGallery(tab) {
    activeGalleryTab = tab || "media";
    galTabs.querySelectorAll(".gal-tab").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === activeGalleryTab);
    });
    if (galleryObserver) {
      galleryObserver.disconnect();
      galleryObserver = null;
    }
    galBody.innerHTML = "";
    galBody.scrollTop = 0;

    if (activeGalleryTab === "media") renderMediaGridTab();
    else if (activeGalleryTab === "links") renderLinksTab();
    else if (activeGalleryTab === "docs") renderDocsTab();
    else if (activeGalleryTab === "audio") renderAudioTab();
  }

  function renderMediaGridTab() {
    if (!allMediaGalleryList.length) {
      galBody.appendChild(makeEl("div", "empty", "لا توجد صور أو فيديوهات في هذه المحادثة."));
      return;
    }
    const grid = makeEl("div", "gal-grid");
    galBody.appendChild(grid);

    let cursor = 0;
    const BATCH = 60;
    const sentinel = makeEl("div", "empty");
    sentinel.style.padding = "12px";
    galBody.appendChild(sentinel);

    const obs = typeof IntersectionObserver !== "undefined"
      ? new IntersectionObserver((items) => {
          for (const it of items) {
            if (!it.isIntersecting) continue;
            const el = it.target;
            obs.unobserve(el);
            if (typeof el._lazyLoad === "function") enqueueMediaTask(el._lazyLoad);
          }
        }, { root: galBody, rootMargin: "500px 0px" })
      : null;

    function appendNextBatch() {
      const end = Math.min(allMediaGalleryList.length, cursor + BATCH);
      const frag = document.createDocumentFragment();
      for (let i = cursor; i < end; i++) {
        const item = allMediaGalleryList[i];
        const tile = makeEl("div", "gal-tile");
        const entryKey = normKey(item.entry.name);

        if (item.kind === "video") {
          const v = document.createElement("video");
          v.muted = true;
          v.playsInline = true;
          v.preload = "metadata";
          tile.appendChild(v);
          tile.appendChild(makeEl("span", "gal-badge", "▶ فيديو"));
          tile._lazyLoad = async () => {
            const cached = mediaLru.get(entryKey);
            if (cached) { v.src = cached.url; return; }
            const blob = await extractEntry(item.entry);
            v.src = cacheMediaUrl(entryKey, blob);
          };
          tile.addEventListener("click", () => jumpToOriginalMessage(item.msgIndex));
        } else {
          const img = document.createElement("img");
          img.alt = "صورة";
          img.decoding = "async";
          tile.appendChild(img);
          tile._lazyLoad = async () => {
            const cached = mediaLru.get(entryKey);
            if (cached) { img.src = cached.url; return; }
            const blob = await extractEntry(item.entry);
            img.src = cacheMediaUrl(entryKey, blob);
          };
          tile.addEventListener("click", () => {
            const lbIdx = allImagesList.findIndex(
              (x) => x.msgIndex === item.msgIndex && normKey(x.entry.name) === entryKey
            );
            openLightbox(lbIdx >= 0 ? lbIdx : 0);
          });
        }

        const jumpBtn = makeEl("button", "gal-jump", "الرسالة");
        jumpBtn.type = "button";
        jumpBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          jumpToOriginalMessage(item.msgIndex);
        });
        tile.appendChild(jumpBtn);

        frag.appendChild(tile);
        if (obs) obs.observe(tile);
        else enqueueMediaTask(tile._lazyLoad);
      }
      grid.appendChild(frag);
      cursor = end;
      if (cursor >= allMediaGalleryList.length) {
        sentinel.textContent = `إجمالي الوسائط: ${allMediaGalleryList.length}`;
      } else {
        sentinel.textContent = `عرض ${cursor} من ${allMediaGalleryList.length}…`;
      }
    }

    appendNextBatch();
    if (cursor < allMediaGalleryList.length && typeof IntersectionObserver !== "undefined") {
      galleryObserver = new IntersectionObserver((entriesList) => {
        if (entriesList.some((e) => e.isIntersecting) && cursor < allMediaGalleryList.length) {
          appendNextBatch();
        }
      }, { root: galBody, rootMargin: "400px 0px" });
      galleryObserver.observe(sentinel);
    }
  }

  function renderLinksTab() {
    if (!allLinksList.length) {
      galBody.appendChild(makeEl("div", "empty", "لا توجد روابط في هذه المحادثة."));
      return;
    }
    const listEl = makeEl("div", "gal-list");
    const frag = document.createDocumentFragment();
    for (const item of allLinksList.slice(0, 500)) {
      const card = makeEl("div", "gal-card");
      const head = makeEl("div", "gal-card-head");
      head.appendChild(makeEl("span", "", item.sender));
      head.appendChild(makeEl("span", "", `${item.dayKey} • ${item.time}`));
      card.appendChild(head);

      const a = document.createElement("a");
      a.className = "gal-link-url";
      a.href = /^https?:\/\//i.test(item.url) ? item.url : "https://" + item.url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.textContent = item.url;
      card.appendChild(a);

      if (item.snippet) card.appendChild(makeEl("div", "gal-card-snippet", item.snippet));
      const actions = makeEl("div", "gal-card-actions");
      const openBtn = makeEl("button", "btn secondary", "فتح الرابط");
      openBtn.type = "button";
      openBtn.addEventListener("click", () => window.open(a.href, "_blank", "noopener,noreferrer"));
      const jumpBtn = makeEl("button", "btn", "عرض في المحادثة");
      jumpBtn.type = "button";
      jumpBtn.addEventListener("click", () => jumpToOriginalMessage(item.msgIndex));
      actions.appendChild(openBtn);
      actions.appendChild(jumpBtn);
      card.appendChild(actions);
      frag.appendChild(card);
    }
    listEl.appendChild(frag);
    galBody.appendChild(listEl);
  }

  function renderDocsTab() {
    if (!allDocsList.length) {
      galBody.appendChild(makeEl("div", "empty", "لا توجد مستندات في هذه المحادثة."));
      return;
    }
    const listEl = makeEl("div", "gal-list");
    const frag = document.createDocumentFragment();
    for (const item of allDocsList) {
      const card = makeEl("div", "gal-card");
      const head = makeEl("div", "gal-card-head");
      head.appendChild(makeEl("span", "", item.sender));
      head.appendChild(makeEl("span", "", `${item.dayKey} • ${item.time}`));
      card.appendChild(head);

      const docRow = makeEl("div", "doc-card");
      docRow.appendChild(makeEl("div", "doc-badge", item.ext.slice(0, 4) || "DOC"));
      const info = makeEl("div", "doc-info");
      info.appendChild(makeEl("div", "doc-name", baseName(item.name)));
      info.appendChild(makeEl("div", "doc-size", item.size ? formatBytes(item.size) : "مستند"));
      docRow.appendChild(info);
      docRow.addEventListener("click", async () => {
        try {
          const blob = await extractEntry(item.entry);
          const url = cacheMediaUrl(normKey(item.entry.name), blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = baseName(item.name);
          a.click();
        } catch (e) {
          alert(e.message);
        }
      });
      card.appendChild(docRow);

      const actions = makeEl("div", "gal-card-actions");
      const jumpBtn = makeEl("button", "btn", "عرض في المحادثة");
      jumpBtn.type = "button";
      jumpBtn.addEventListener("click", () => jumpToOriginalMessage(item.msgIndex));
      actions.appendChild(jumpBtn);
      card.appendChild(actions);
      frag.appendChild(card);
    }
    listEl.appendChild(frag);
    galBody.appendChild(listEl);
  }

  function renderAudioTab() {
    if (!allAudioList.length) {
      galBody.appendChild(makeEl("div", "empty", "لا توجد رسائل صوتية أو ملفات صوت في هذه المحادثة."));
      return;
    }
    const listEl = makeEl("div", "gal-list");
    const frag = document.createDocumentFragment();

    const obs = typeof IntersectionObserver !== "undefined"
      ? new IntersectionObserver((items) => {
          for (const it of items) {
            if (!it.isIntersecting) continue;
            obs.unobserve(it.target);
            if (typeof it.target._lazyLoad === "function") enqueueMediaTask(it.target._lazyLoad);
          }
        }, { root: galBody, rootMargin: "600px 0px" })
      : null;

    for (const item of allAudioList) {
      const card = makeEl("div", "gal-card");
      const head = makeEl("div", "gal-card-head");
      head.appendChild(makeEl("span", "", `${item.sender} (${isMine(item.sender) ? "صادرة" : "واردة"})`));
      head.appendChild(makeEl("span", "", `${item.dayKey} • ${item.time}`));
      card.appendChild(head);

      const voiceEl = createVoicePlayerElement(item.entry, item.name);
      card.appendChild(voiceEl);
      if (obs) obs.observe(voiceEl);
      else enqueueMediaTask(voiceEl._lazyLoad);

      const actions = makeEl("div", "gal-card-actions");
      const jumpBtn = makeEl("button", "btn secondary", "عرض في المحادثة");
      jumpBtn.type = "button";
      jumpBtn.addEventListener("click", () => jumpToOriginalMessage(item.msgIndex));
      actions.appendChild(jumpBtn);
      card.appendChild(actions);
      frag.appendChild(card);
    }
    listEl.appendChild(frag);
    galBody.appendChild(listEl);
  }

  // ---- Starred Messages Page ----
  function renderStarredPage() {
    starredList.innerHTML = "";
    const items = Array.from(starredMap.values()).sort((a, b) => b.msgIndex - a.msgIndex);
    if (!items.length) {
      starredList.appendChild(makeEl("div", "empty", "لا توجد رسائل مميّزة بنجمة بعد.\nاضغطي مطولاً على أي رسالة (أو على ⋯) لتمييزها بنجمة."));
      return;
    }

    const frag = document.createDocumentFragment();
    for (const item of items) {
      const m = allMessages[item.msgIndex] || item;
      const card = makeEl("div", "star-card");
      const head = makeEl("div", "star-card-head");
      head.appendChild(makeEl("span", "star-card-sender", m.sender || ""));
      head.appendChild(makeEl("span", "", `★ ${m.dayKey} • ${m.time}`));
      card.appendChild(head);

      const preview = makeEl("div", "star-card-preview");
      const firstAtt = m.atts && m.atts[0];
      if (firstAtt) {
        const entry = findEntry(firstAtt);
        const ext = (baseName(firstAtt).split(".").pop() || "").toLowerCase();
        if (entry && ["jpg", "jpeg", "png", "webp", "gif", "heic"].includes(ext)) {
          const isSt = isStickerAttachment(firstAtt, m.body);
          const img = document.createElement("img");
          img.className = "star-card-thumb" + (isSt ? " is-sticker" : "");
          img.alt = "";
          const cached = mediaLru.get(normKey(entry.name));
          if (cached) img.src = cached.url;
          else extractEntry(entry).then((b) => { img.src = cacheMediaUrl(normKey(entry.name), b); }).catch(() => {});
          preview.appendChild(img);
        }
      }

      const bodyText =
        m.cleanBody ||
        (firstAtt ? `مرفق: ${baseName(firstAtt)}` : "رسالة");
      preview.appendChild(makeEl("div", "star-card-body", bodyText));
      card.appendChild(preview);

      const actions = makeEl("div", "gal-card-actions");
      const jumpBtn = makeEl("button", "btn", "الانتقال للرسالة");
      jumpBtn.type = "button";
      jumpBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        jumpToOriginalMessage(item.msgIndex);
      });
      const unstarBtn = makeEl("button", "btn secondary", "إزالة النجمة");
      unstarBtn.type = "button";
      unstarBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        toggleStarMessage(m);
      });
      actions.appendChild(jumpBtn);
      actions.appendChild(unstarBtn);
      card.appendChild(actions);

      card.addEventListener("click", () => jumpToOriginalMessage(item.msgIndex));
      frag.appendChild(card);
    }
    starredList.appendChild(frag);
  }

  // ---- WhatsApp In-Chat Search & Search by Date ----
  const AR_MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];

  function localTodayKey() {
    const d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  function parseDayKeyParts(dayKey) {
    const m = (dayKey || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return null;
    return { y: +m[1], m: +m[2], d: +m[3] };
  }

  function shiftDayKey(dayKey, deltaDays) {
    const p = parseDayKeyParts(dayKey);
    if (!p) return localTodayKey();
    const dt = new Date(p.y, p.m - 1, p.d + deltaDays);
    return dt.getFullYear() + "-" + String(dt.getMonth() + 1).padStart(2, "0") + "-" + String(dt.getDate()).padStart(2, "0");
  }

  function formatDisplayDate(dayKey) {
    const p = parseDayKeyParts(dayKey);
    if (!p) return dayKey;
    return `${String(p.d).padStart(2, "0")}/${String(p.m).padStart(2, "0")}/${p.y}`;
  }

  function formatLongArabicDate(dayKey) {
    const p = parseDayKeyParts(dayKey);
    if (!p) return dayKey;
    try {
      const dt = new Date(p.y, p.m - 1, p.d);
      return new Intl.DateTimeFormat("ar", { weekday: "long", year: "numeric", month: "long", day: "numeric" }).format(dt);
    } catch (_) {
      return formatDisplayDate(dayKey);
    }
  }

  function findNearestDates(dayKey) {
    if (!sortedDateKeys.length) return { prev: null, next: null };
    let lo = 0;
    let hi = sortedDateKeys.length - 1;
    let prev = null;
    let next = null;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      const k = sortedDateKeys[mid];
      if (k === dayKey) {
        prev = mid > 0 ? sortedDateKeys[mid - 1] : null;
        next = mid < sortedDateKeys.length - 1 ? sortedDateKeys[mid + 1] : null;
        return { prev, next };
      }
      if (k < dayKey) {
        prev = k;
        lo = mid + 1;
      } else {
        next = k;
        hi = mid - 1;
      }
    }
    return { prev, next };
  }

  function scrollToDateSeparator(dayKey, firstIdx) {
    if (firstIdx < 0 || firstIdx >= allMessages.length) return;
    if (dateHighlightTimer) {
      clearTimeout(dateHighlightTimer);
      dateHighlightTimer = null;
    }
    highlightedDateKey = dayKey;

    const bIdx = Math.floor(firstIdx / BLOCK_SIZE);
    for (let i = Math.max(0, bIdx - 1); i <= Math.min(blocks.length - 1, bIdx + 1); i++) {
      if (!blocks[i].rendered) renderBlockContent(blocks[i]);
    }
    messagesEl.querySelectorAll(".day.date-highlight").forEach((el) => el.classList.remove("date-highlight"));

    const dayEl = messagesEl.querySelector(`.day[data-day-key="${dayKey}"]`);
    const targetEl = dayEl || messagesEl.querySelector(`.msgrow[data-msg-idx="${firstIdx}"]`);
    if (targetEl) {
      targetEl.scrollIntoView({ block: "start", behavior: "auto" });
      scheduleVirtualUpdate();
      if (dayEl) {
        dayEl.classList.add("date-highlight");
      } else {
        targetEl.classList.add("jump-highlight");
        setTimeout(() => targetEl.classList.remove("jump-highlight"), 2500);
      }
    }
    dateHighlightTimer = setTimeout(() => {
      highlightedDateKey = "";
      messagesEl.querySelectorAll(".day.date-highlight").forEach((el) => el.classList.remove("date-highlight"));
    }, 3000);
  }

  function updateDateFilterBarUi() {
    if (!selectedDateKey) {
      dateFilterBar.classList.add("hidden");
      datePickerBtn.classList.remove("cal-active");
      return;
    }
    datePickerBtn.classList.add("cal-active");
    dateFilterBar.classList.remove("hidden");

    const info = dateIndexMap.get(selectedDateKey);
    const disp = formatDisplayDate(selectedDateKey);
    if (info) {
      dateChipText.textContent = `${disp} • ${info.count} رسالة`;
      dateEmptyNotice.classList.add("hidden");
    } else {
      dateChipText.textContent = `${disp} • 0 رسائل`;
      dateEmptyText.textContent = `لا توجد رسائل في هذا اليوم (${disp}).`;
      const near = findNearestDates(selectedDateKey);
      if (near.prev) {
        nearestPrevBtn.textContent = `أقرب يوم سابق (${formatDisplayDate(near.prev)})`;
        nearestPrevBtn.dataset.dayKey = near.prev;
        nearestPrevBtn.classList.remove("hidden");
      } else {
        nearestPrevBtn.classList.add("hidden");
      }
      if (near.next) {
        nearestNextBtn.textContent = `أقرب يوم تالٍ (${formatDisplayDate(near.next)})`;
        nearestNextBtn.dataset.dayKey = near.next;
        nearestNextBtn.classList.remove("hidden");
      } else {
        nearestNextBtn.classList.add("hidden");
      }
      dateEmptyNotice.classList.remove("hidden");
    }
  }

  function selectAndJumpToDate(dayKey) {
    if (!dayKey) return;
    selectedDateKey = dayKey;
    searchBar.dataset.open = "1";
    searchBar.classList.remove("hidden");
    updateDateFilterBarUi();

    const info = dateIndexMap.get(dayKey);
    if (searchQuery) {
      runSearch(searchQuery);
      return;
    }
    if (info) {
      scrollToDateSeparator(dayKey, info.firstIdx);
    }
  }

  function clearDateFilter() {
    selectedDateKey = "";
    highlightedDateKey = "";
    dateFilterBar.classList.add("hidden");
    dateEmptyNotice.classList.add("hidden");
    datePickerBtn.classList.remove("cal-active");
    messagesEl.querySelectorAll(".day.date-highlight").forEach((el) => el.classList.remove("date-highlight"));
    if (searchQuery) {
      runSearch(searchQuery);
    }
  }

  function populateCalendarControls() {
    if (!dpMonthSelect.options.length) {
      for (let m = 1; m <= 12; m++) {
        const opt = document.createElement("option");
        opt.value = String(m);
        opt.textContent = `${AR_MONTHS[m - 1]} (${m})`;
        dpMonthSelect.appendChild(opt);
      }
    }
    const yearsSet = new Set([new Date().getFullYear(), dpViewYear]);
    if (sortedDateKeys.length) {
      const minY = +sortedDateKeys[0].slice(0, 4);
      const maxY = +sortedDateKeys[sortedDateKeys.length - 1].slice(0, 4);
      for (let y = minY; y <= maxY; y++) yearsSet.add(y);
    }
    const years = Array.from(yearsSet).sort((a, b) => a - b);
    dpYearSelect.innerHTML = "";
    for (const y of years) {
      const opt = document.createElement("option");
      opt.value = String(y);
      opt.textContent = String(y);
      dpYearSelect.appendChild(opt);
    }
  }

  function updateCalendarSummary() {
    const info = dateIndexMap.get(dpPendingKey);
    const label = formatLongArabicDate(dpPendingKey);
    dpSelectedSummary.textContent = info
      ? `${label} (${formatDisplayDate(dpPendingKey)}) • ${info.count} رسالة`
      : `${label} (${formatDisplayDate(dpPendingKey)}) • لا توجد رسائل`;
  }

  function renderCalendarGrid() {
    dpMonthSelect.value = String(dpViewMonth);
    dpYearSelect.value = String(dpViewYear);
    dpGrid.innerHTML = "";

    const firstDayDow = new Date(dpViewYear, dpViewMonth - 1, 1).getDay(); // 0=Sun..6=Sat
    const daysInMonth = new Date(dpViewYear, dpViewMonth, 0).getDate();
    const todayKey = localTodayKey();
    const frag = document.createDocumentFragment();

    for (let i = 0; i < firstDayDow; i++) {
      const blank = makeEl("button", "dp-day is-empty");
      blank.type = "button";
      blank.disabled = true;
      frag.appendChild(blank);
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const key =
        dpViewYear +
        "-" +
        String(dpViewMonth).padStart(2, "0") +
        "-" +
        String(d).padStart(2, "0");
      const hasMsg = dateIndexMap.has(key);
      const cls =
        "dp-day" +
        (hasMsg ? " has-msg" : " no-msg") +
        (key === todayKey ? " is-today" : "") +
        (key === dpPendingKey ? " is-selected" : "");
      const btn = makeEl("button", cls);
      btn.type = "button";
      btn.dataset.dayKey = key;
      btn.appendChild(document.createTextNode(String(d)));
      if (hasMsg) btn.appendChild(makeEl("span", "dp-dot"));
      btn.addEventListener("click", () => {
        dpPendingKey = key;
        renderCalendarGrid();
        updateCalendarSummary();
      });
      frag.appendChild(btn);
    }

    dpGrid.appendChild(frag);
    updateCalendarSummary();
  }

  function openDatePicker() {
    savedScrollBeforeDatePicker = chatScroller.scrollTop;
    const baseKey =
      selectedDateKey ||
      (allMessages.length ? allMessages[allMessages.length - 1].dayKey : localTodayKey());
    const p = parseDayKeyParts(baseKey) || parseDayKeyParts(localTodayKey());
    dpPendingKey = baseKey;
    dpViewYear = p.y;
    dpViewMonth = p.m;
    populateCalendarControls();
    renderCalendarGrid();
    datePickerModal.classList.remove("hidden");
  }

  function closeDatePicker(restoreScroll = true) {
    datePickerModal.classList.add("hidden");
    if (restoreScroll) {
      chatScroller.scrollTop = savedScrollBeforeDatePicker;
    }
  }

  function runSearch(query) {
    searchQuery = (query || "").trim();
    searchMatches = [];
    searchCursor = -1;
    activeSearchMsgIndex = -1;

    if (!searchQuery) {
      searchCounter.textContent = "";
      searchPrevBtn.disabled = true;
      searchNextBtn.disabled = true;
      rerenderRenderedBlocksOnly();
      return;
    }

    const normQ = normSearchText(searchQuery);
    if (selectedDateKey) {
      const info = dateIndexMap.get(selectedDateKey);
      if (info) {
        for (const idx of info.indices) {
          if (allMessages[idx].searchNorm.includes(normQ)) searchMatches.push(idx);
        }
      }
    } else {
      for (let i = 0; i < allMessages.length; i++) {
        if (allMessages[i].searchNorm.includes(normQ)) searchMatches.push(i);
      }
    }

    if (!searchMatches.length) {
      searchCounter.textContent = selectedDateKey ? "0 نتائج في هذا اليوم" : "0 نتائج";
      searchPrevBtn.disabled = true;
      searchNextBtn.disabled = true;
      rerenderRenderedBlocksOnly();
      return;
    }

    searchCursor = searchMatches.length - 1;
    goToSearchResult(searchCursor);
  }

  function goToSearchResult(cursor) {
    if (!searchMatches.length) return;
    searchCursor = Math.max(0, Math.min(searchMatches.length - 1, cursor));
    activeSearchMsgIndex = searchMatches[searchCursor];
    searchCounter.textContent = `${searchCursor + 1} من ${searchMatches.length}`;
    searchPrevBtn.disabled = searchCursor <= 0;
    searchNextBtn.disabled = searchCursor >= searchMatches.length - 1;
    rerenderRenderedBlocksOnly();
    scrollToMessageIndex(activeSearchMsgIndex);
  }

  function openSearchBar() {
    savedScrollBeforeSearch = chatScroller.scrollTop;
    searchBar.dataset.open = "1";
    searchBar.classList.remove("hidden");
    if (selectedDateKey) updateDateFilterBarUi();
    searchInput.focus();
    chatScroller.scrollTop = savedScrollBeforeSearch;
  }

  function closeSearchBar() {
    const hadQuery = !!searchQuery;
    const hadDate = !!selectedDateKey;
    delete searchBar.dataset.open;
    searchBar.classList.add("hidden");
    searchInput.value = "";
    searchQuery = "";
    searchMatches = [];
    searchCursor = -1;
    activeSearchMsgIndex = -1;
    searchCounter.textContent = "";
    searchPrevBtn.disabled = true;
    searchNextBtn.disabled = true;
    clearDateFilter();
    if (hadQuery || hadDate) rerenderRenderedBlocksOnly();
    chatScroller.scrollTop = savedScrollBeforeSearch;
  }

  // ---- Full-Screen Lightbox Viewer ----
  function applyLightboxTransform() {
    lbImg.style.transform = `translate(${lbTx}px, ${lbTy}px) scale(${lbScale})`;
    lbZoomResetBtn.textContent = Math.round(lbScale * 100) + "%";
  }

  function resetLightboxZoom() {
    lbScale = 1;
    lbTx = 0;
    lbTy = 0;
    applyLightboxTransform();
  }

  async function openLightbox(index) {
    if (!allImagesList.length) return;
    lbIndex = Math.max(0, Math.min(allImagesList.length - 1, index));
    const item = allImagesList[lbIndex];
    resetLightboxZoom();

    lbSender.textContent = item.sender || contactName;
    lbDate.textContent = `${item.dayKey} • ${item.time}`;
    lbCounter.textContent = `${lbIndex + 1} / ${allImagesList.length}`;
    lbPrevBtn.classList.toggle("hidden", lbIndex <= 0);
    lbNextBtn.classList.toggle("hidden", lbIndex >= allImagesList.length - 1);
    lightbox.classList.remove("hidden");

    const entryKey = normKey(item.entry.name);
    lbCurrentName = baseName(item.entry.name);
    const cached = mediaLru.get(entryKey);
    if (cached) { lbCurrentUrl = cached.url; lbImg.src = cached.url; return; }
    const blob = await extractEntry(item.entry);
    const url = cacheMediaUrl(entryKey, blob);
    if (lbIndex === index) { lbCurrentUrl = url; lbImg.src = url; }
  }

  function closeLightbox() {
    lightbox.classList.add("hidden");
    lbImg.removeAttribute("src");
    resetLightboxZoom();
  }

  let lbStartDist = 0, lbStartScale = 1, lbSwipeX = 0, lbPanStartX = 0, lbPanStartY = 0, lbPanOrigTx = 0, lbPanOrigTy = 0, lbPanning = false;
  lbStage.addEventListener("dblclick", () => {
    if (lbScale > 1.1) resetLightboxZoom();
    else { lbScale = 2.5; lbTx = 0; lbTy = 0; applyLightboxTransform(); }
  });
  lbStage.addEventListener("touchstart", (e) => {
    if (e.touches.length === 2) {
      lbStartDist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
      lbStartScale = lbScale;
    } else if (e.touches.length === 1) {
      lbSwipeX = e.touches[0].clientX;
      lbPanStartX = e.touches[0].clientX;
      lbPanStartY = e.touches[0].clientY;
      lbPanOrigTx = lbTx;
      lbPanOrigTy = lbTy;
      lbPanning = lbScale > 1.05;
    }
  }, { passive: true });
  lbStage.addEventListener("touchmove", (e) => {
    if (e.touches.length === 2 && lbStartDist > 0) {
      const dist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
      lbScale = Math.max(1, Math.min(4, lbStartScale * (dist / lbStartDist)));
      applyLightboxTransform();
    } else if (e.touches.length === 1 && lbPanning) {
      lbTx = lbPanOrigTx + (e.touches[0].clientX - lbPanStartX);
      lbTy = lbPanOrigTy + (e.touches[0].clientY - lbPanStartY);
      applyLightboxTransform();
    }
  }, { passive: true });
  lbStage.addEventListener("touchend", (e) => {
    if (e.touches.length === 0 && !lbPanning && lbScale <= 1.05 && lbSwipeX) {
      const dx = (e.changedTouches[0]?.clientX || lbSwipeX) - lbSwipeX;
      if (dx > 60 && lbIndex > 0) openLightbox(lbIndex - 1);
      else if (dx < -60 && lbIndex < allImagesList.length - 1) openLightbox(lbIndex + 1);
    }
    lbSwipeX = 0;
    lbPanning = false;
  });

  lbZoomInBtn.addEventListener("click", () => { lbScale = Math.min(4, lbScale + 0.5); applyLightboxTransform(); });
  lbZoomOutBtn.addEventListener("click", () => { lbScale = Math.max(1, lbScale - 0.5); if (lbScale === 1) { lbTx = 0; lbTy = 0; } applyLightboxTransform(); });
  lbZoomResetBtn.addEventListener("click", resetLightboxZoom);
  lbPrevBtn.addEventListener("click", () => { if (lbIndex > 0) openLightbox(lbIndex - 1); });
  lbNextBtn.addEventListener("click", () => { if (lbIndex < allImagesList.length - 1) openLightbox(lbIndex + 1); });
  lbCloseBtn.addEventListener("click", closeLightbox);
  lbJumpBtn.addEventListener("click", () => {
    const item = allImagesList[lbIndex];
    if (item) jumpToOriginalMessage(item.msgIndex);
  });
  lbDownloadBtn.addEventListener("click", () => {
    if (!lbCurrentUrl) return;
    const a = document.createElement("a");
    a.href = lbCurrentUrl;
    a.download = lbCurrentName || "whatsapp-image.jpg";
    a.click();
  });

  // ---- Header & Identity Modal ----
  function refreshHeader() {
    const modeLabels = {
      "full-zip": "محفوظة كاملة • دون إنترنت",
      essential: "وضع توفير المساحة • دون إنترنت",
      "idb-essential": "البديل المحلي • دون إنترنت",
      direct: "عرض مباشر من الملف",
      txt: "ملف نصي"
    };
    titleEl.textContent = contactName || "محادثة واتساب";
    const firstChar = (contactName || "و").trim().charAt(0).toUpperCase();
    contactAvatarEl.textContent = firstChar || "و";
    subEl.textContent = `${allMessages.length} رسالة • ${modeLabels[currentMode] || ""}`;
  }

  function showChatView() {
    switchScreen("chat", { preserveScroll: false });
    hideProgress();
    setRecoveryActions({});
    sayStatus("");
    buildMessageBlocks(true);
  }

  function showWelcomeView(statusMsg, statusKind) {
    switchScreen("welcome");
    if (statusMsg !== undefined) sayStatus(statusMsg, statusKind);
  }

  function openIdentityModal() {
    chatMenuPop.classList.add("hidden");
    meSelect.innerHTML = "";
    const autoOpt = document.createElement("option");
    autoOpt.value = "";
    autoOpt.textContent = "تلقائي (Tala Abusheha إن وُجدت)";
    meSelect.appendChild(autoOpt);
    for (const s of sendersList) {
      const opt = document.createElement("option");
      opt.value = s;
      opt.textContent = s;
      meSelect.appendChild(opt);
    }
    meSelect.value = myName || "";
    contactNameInput.value = contactDisplayOverride || contactName || "";
    identityModal.classList.remove("hidden");
  }

  // ---- Build Full Conversation Indexes (Images, Videos, Links, Docs, Audio) ----
  function buildConversationIndexes(messages) {
    allImagesList = [];
    allMediaGalleryList = [];
    allLinksList = [];
    allDocsList = [];
    allAudioList = [];
    dateIndexMap = new Map();
    sortedDateKeys = [];

    const imgExts = new Set(["jpg", "jpeg", "png", "webp", "gif", "heic"]);
    const vidExts = new Set(["mp4", "mov", "m4v"]);
    const audExts = new Set(["opus", "ogg", "mp3", "m4a", "aac", "wav", "amr", "3gp"]);

    for (const msg of messages) {
      if (msg.dayKey && /^\d{4}-\d{2}-\d{2}$/.test(msg.dayKey)) {
        let info = dateIndexMap.get(msg.dayKey);
        if (!info) {
          info = { firstIdx: msg.index, lastIdx: msg.index, count: 0, indices: [] };
          dateIndexMap.set(msg.dayKey, info);
        }
        info.lastIdx = msg.index;
        info.count++;
        info.indices.push(msg.index);
      }
      for (const att of msg.atts || []) {
        const entry = findEntry(att);
        if (!entry) continue;
        const ext = (baseName(att).split(".").pop() || "").toLowerCase();
        if (imgExts.has(ext)) {
          const isSticker = isStickerAttachment(att, msg.body);
          if (!isSticker) {
            allImagesList.push({ msgIndex: msg.index, entry, sender: msg.sender, dayKey: msg.dayKey, time: msg.time, name: att });
            allMediaGalleryList.push({ kind: "image", msgIndex: msg.index, entry, sender: msg.sender, dayKey: msg.dayKey, time: msg.time, name: att });
          }
        } else if (vidExts.has(ext)) {
          allMediaGalleryList.push({ kind: "video", msgIndex: msg.index, entry, sender: msg.sender, dayKey: msg.dayKey, time: msg.time, name: att });
        } else if (audExts.has(ext)) {
          allAudioList.push({ msgIndex: msg.index, entry, sender: msg.sender, dayKey: msg.dayKey, time: msg.time, name: att });
        } else {
          allDocsList.push({ msgIndex: msg.index, entry, sender: msg.sender, dayKey: msg.dayKey, time: msg.time, name: att, ext, size: entry.uncompSize || entry.compSize || 0 });
        }
      }

      if (msg.cleanBody) {
        URL_TOKEN_RE.lastIndex = 0;
        let um;
        while ((um = URL_TOKEN_RE.exec(msg.cleanBody)) !== null) {
          const url = um[0].replace(/[),.;]+$/, "");
          allLinksList.push({
            msgIndex: msg.index,
            url,
            snippet: msg.cleanBody.slice(0, 140),
            sender: msg.sender,
            dayKey: msg.dayKey,
            time: msg.time
          });
        }
      }
    }

    // Reverse gallery lists so newest items appear first (WhatsApp convention)
    allMediaGalleryList.reverse();
    allLinksList.reverse();
    allDocsList.reverse();
    allAudioList.reverse();
    sortedDateKeys = Array.from(dateIndexMap.keys()).sort();
  }

  async function indexAndParseZip(file, fileName) {
    sayStatus("جاري فهرسة الأرشيف وقراءة الرسائل عبر القراءة المتدفقة…");
    setProgress(5, "قراءة فهرس ZIP…");
    const parsedEntries = await readZipDirectory(file);
    if (!parsedEntries.length) throw new Error("الأرشيف فارغ أو لا يحتوي على ملفات صالحة.");
    const txts = parsedEntries.filter((e) => e.name.toLowerCase().endsWith(".txt"));
    if (!txts.length) throw new Error("لم أجد ملف TXT للمحادثة داخل ZIP.");
    const chosen =
      txts.find((e) => /(?:^|\/)_?chat\.txt$/i.test(e.name)) ||
      txts.find((e) => /chat|محادثة|دردشة/i.test(baseName(e.name))) ||
      txts[0];

    setProgress(12, "فك ضغط وقراءة نص المحادثة…");
    const txtBlob = await extractFromZipFile(file, chosen);
    const chatText = await txtBlob.text();
    const msgs = parseChat(chatText);
    if (!msgs.length) throw new Error("لم أستطع التعرّف على تنسيق الرسائل داخل " + baseName(chosen));
    return {
      entries: parsedEntries,
      chosenTxtName: chosen.name,
      chatText,
      messages: msgs,
      contactGuess: guessContactFromFileName(fileName)
    };
  }

  async function applyLoadedData({ file, parsed, fileName, mode, savedMyName, savedContactDisplay, essMap }) {
    clearMediaCaches();
    zipFile = file || null;
    entries = parsed.entries || [];
    buildEntryIndexes(entries);
    essentialMap = essMap || new Map();
    allMessages = parsed.messages;
    sendersList = computeSenders(allMessages);
    const identity = resolveIdentity(
      sendersList,
      parsed.contactGuess || guessContactFromFileName(fileName),
      savedMyName,
      savedContactDisplay
    );
    myName = identity.myName;
    contactName = identity.contactName;
    contactDisplayOverride = identity.contactDisplayOverride;
    currentArchiveName = fileName;
    currentMode = mode;
    buildConversationIndexes(allMessages);
    await loadStarredMessages();
  }

  // ---- OPFS Chunked Save & Essential Mode ----
  async function saveFullZipToOpfs(file, parsed, forceRestart = false) {
    if (!hasOPFS()) {
      const err = new Error("OPFS غير مدعوم في هذا المتصفح.");
      err.name = "NotSupportedError";
      throw err;
    }
    if (navigator.storage && navigator.storage.persist) {
      try { await navigator.storage.persist(); } catch (_) {}
    }

    let existingSize = 0;
    const dir = await getAppDir();
    if (currentMeta && currentMeta.activeArchive) {
      try { existingSize = (await (await dir.getFileHandle(currentMeta.activeArchive)).getFile()).size; } catch (_) {}
    }

    if (navigator.storage && navigator.storage.estimate) {
      const est = await navigator.storage.estimate();
      const free = Math.max(0, (est.quota || 0) - (est.usage || 0));
      if (est.quota && file.size > free * 0.96) {
        if (existingSize > 0 && file.size <= (free + existingSize) * 0.95) {
          throw Object.assign(
            new Error(`المساحة الحرة الحالية (${formatBytes(free)}) لا تكفي للاحتفاظ بالمحادثة القديمة (${formatBytes(existingSize)}) والجديدة (${formatBytes(file.size)}) معاً أثناء النسخ الآمن. احذفي المحادثة القديمة أولاً أو استخدمي «وضع توفير المساحة».`),
            { name: "QuotaExceededError" }
          );
        }
        throw Object.assign(
          new Error(`حجم الأرشيف (${formatBytes(file.size)}) يتجاوز المساحة المسموح بها للمتصفح (${formatBytes(free)} متاحة من أصل ${formatBytes(est.quota)}). يمكنكِ استخدام «حفظ المحادثة والصوتيات والصور الأساسية» أو «العرض المباشر».`),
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
    const senders = computeSenders(parsed.messages);
    const id = resolveIdentity(senders, parsed.contactGuess, "", "");

    if (useWorker) {
      let chunkIndex = 0;
      try {
        while (offset < total) {
          const end = Math.min(total, offset + CHUNK_SIZE);
          const buf = await readSliceWithRetry(file, offset, end);
          const isLast = end >= total;
          await callWorker("writeChunk", { offset, buffer: buf, isLast }, [buf]);
          offset = end;
          chunkIndex++;
          const pct = (offset / total) * 100;
          const elapsed = Math.max(0.1, (performance.now() - startedAt) / 1000);
          const speed = (offset - initialOffset) / elapsed;
          setProgress(pct, `${Math.round(pct)}% • ${formatBytes(offset)} / ${formatBytes(total)} • ${formatBytes(speed)}/ث (${initRes.mode})`);
          sayStatus(initialOffset > 0 && chunkIndex <= 2 ? `تم استئناف الحفظ من ${formatBytes(initialOffset)}… لا تغلقي التطبيق.` : `جاري حفظ الأرشيف بأمان داخل التطبيق… لا تغلقي التطبيق.`);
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
        myName: id.myName,
        contactDisplayName: "",
        chosenTxtName: parsed.chosenTxtName
      };
      const fin = await callWorker("finishStaging", { meta });
      const activeHandle = await dir.getFileHandle(fin.activeArchive);
      return {
        savedFile: await activeHandle.getFile(),
        meta: Object.assign({}, meta, { activeArchive: fin.activeArchive, mode: "full-zip" })
      };
    }

    const stagingName = "staging_" + Date.now() + ".zip";
    const fh = await dir.getFileHandle(stagingName, { create: true });
    if (typeof fh.createWritable !== "function") throw new Error("المتصفح لا يدعم Web Worker أو createWritable لكتابة OPFS.");
    const w = await fh.createWritable();
    try {
      while (offset < total) {
        const end = Math.min(total, offset + CHUNK_SIZE);
        const buf = await readSliceWithRetry(file, offset, end);
        await w.write({ type: "write", position: offset, data: new Uint8Array(buf) });
        offset = end;
        setProgress((offset / total) * 100, `${Math.round((offset / total) * 100)}% • ${formatBytes(offset)} / ${formatBytes(total)}`);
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
      myName: id.myName,
      contactDisplayName: "",
      chosenTxtName: parsed.chosenTxtName,
      updated: Date.now()
    };
    await writeOpfsTextMain(dir, META_NAME, JSON.stringify(meta));
    if (prevMeta && prevMeta.activeArchive && prevMeta.activeArchive !== stagingName) {
      try { await dir.removeEntry(prevMeta.activeArchive); } catch (_) {}
    }
    return { savedFile: stagingFile, meta };
  }

  async function saveEssentialOffline(file, parsed) {
    sayStatus("جاري تجهيز وضع توفير المساحة (النص + الصوتيات + الصور)…");
    setProgress(5, "حساب المرفقات الأساسية…");

    const audioExts = new Set(["opus", "ogg", "mp3", "m4a", "aac", "wav", "amr", "3gp"]);
    const imageExts = new Set(["jpg", "jpeg", "png", "webp", "gif"]);
    const audioEntries = [];
    const imageEntries = [];
    const seen = new Set();
    buildEntryIndexes(parsed.entries);
    for (const msg of parsed.messages) {
      for (const attName of msg.atts || []) {
        const entry = findEntry(attName);
        if (!entry || seen.has(normKey(entry.name))) continue;
        seen.add(normKey(entry.name));
        const ext = (baseName(entry.name).split(".").pop() || "").toLowerCase();
        if (audioExts.has(ext)) audioEntries.push(entry);
        else if (imageExts.has(ext)) imageEntries.push(entry);
      }
    }
    for (const entry of parsed.entries) {
      if (seen.has(normKey(entry.name))) continue;
      const ext = (baseName(entry.name).split(".").pop() || "").toLowerCase();
      if (audioExts.has(ext)) { seen.add(normKey(entry.name)); audioEntries.push(entry); }
    }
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
    const senders = computeSenders(parsed.messages);
    const id = resolveIdentity(senders, parsed.contactGuess, "", "");

    if (hasOPFS()) {
      const chatBuf = new TextEncoder().encode(parsed.chatText).buffer;
      await callWorker("saveEssentialFiles", { clearExisting: true, files: [{ key: "chat.txt", buffer: chatBuf }] }, [chatBuf]);
      let batch = [];
      let batchBytes = 0;
      const totalItems = Math.max(1, ordered.length);

      for (let i = 0; i < ordered.length; i++) {
        const entry = ordered[i];
        const approxSize = Math.max(entry.uncompSize || 0, entry.compSize || 0);
        if (usedBytes + approxSize > maxBytes) { skippedCount++; continue; }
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
          skippedCount++;
          if (err && err.name === "QuotaExceededError") break;
        }
        setProgress(10 + ((i + 1) / totalItems) * 85, `حفظ الصوتيات والصور (${i + 1}/${totalItems}) • ${formatBytes(usedBytes)}`);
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
        myName: id.myName,
        contactDisplayName: "",
        chosenTxtName: parsed.chosenTxtName,
        manifest: manifestEntries,
        skippedCount
      };
      await callWorker("saveEssentialFiles", { clearExisting: false, files: [], meta });
      return { mode: "essential", essMap, meta, skippedCount };
    }

    // Store only essential keys without wiping unrelated IDB keys (like starred records)
    await idbPut("chat.txt", parsed.chatText);
    for (let i = 0; i < audioEntries.length; i++) {
      const entry = audioEntries[i];
      if (usedBytes + (entry.uncompSize || entry.compSize) > maxBytes) { skippedCount++; continue; }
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
      myName: id.myName,
      contactDisplayName: "",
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
        await applyLoadedData({
          file: null,
          parsed: { entries: [], chosenTxtName: file.name, chatText: text, messages: msgs, contactGuess: "" },
          fileName: file.name,
          mode: "txt"
        });
        showChatView();
        return;
      }

      if (!file.name.toLowerCase().endsWith(".zip")) throw new Error("اختاري ملف ZIP أو TXT.");

      pendingFile = file;
      stage = "فهرسة الأرشيف وقراءة الرسائل";
      const parsed = await indexAndParseZip(file, file.name);
      pendingParsed = parsed;

      stage = "حفظ الأرشيف داخل التطبيق (OPFS)";
      const { savedFile, meta } = await saveFullZipToOpfs(file, parsed, forceRestart);
      await applyLoadedData({
        file: savedFile,
        parsed,
        fileName: file.name,
        mode: "full-zip",
        savedMyName: meta.myName,
        savedContactDisplay: meta.contactDisplayName
      });
      currentMeta = meta;
      showChatView();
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

  // ---- Restore Existing Saved Data (Backward Compatible) ----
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
            currentMeta = meta;
            await applyLoadedData({
              file: null,
              parsed: { entries: fakeEntries, chosenTxtName: meta.chosenTxtName || "chat.txt", chatText, messages: msgs, contactGuess: meta.contactGuess || guessContactFromFileName(meta.name || "") },
              fileName: meta.name || "WhatsApp Chat.zip",
              mode: "essential",
              savedMyName: meta.myName,
              savedContactDisplay: meta.contactDisplayName,
              essMap
            });
            showChatView();
            return true;
          }
        }

        const archiveName = (meta && meta.activeArchive) || LEGACY_ZIP_NAME;
        const h = await dir.getFileHandle(archiveName);
        const f = await h.getFile();
        if (f && f.size > 0) {
          const originalName = (meta && meta.name) || "WhatsApp Chat.zip";
          const parsed = await indexAndParseZip(f, originalName);
          currentMeta = Object.assign({ activeArchive: archiveName, name: originalName }, meta || {});
          await applyLoadedData({
            file: f,
            parsed,
            fileName: originalName,
            mode: "full-zip",
            savedMyName: meta && meta.myName,
            savedContactDisplay: meta && meta.contactDisplayName
          });
          showChatView();
          return true;
        }
      } catch (_) {}
    }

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
          currentMeta = meta;
          await applyLoadedData({
            file: null,
            parsed: { entries: fakeEntries, chosenTxtName: meta.chosenTxtName || "chat.txt", chatText, messages: msgs, contactGuess: meta.contactGuess || "" },
            fileName: meta.name || "WhatsApp Chat.zip",
            mode: "idb-essential",
            savedMyName: meta.myName,
            savedContactDisplay: meta.contactDisplayName,
            essMap
          });
          showChatView();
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
        setRecoveryActions({ discardStaging: true, backToChat: allMessages.length > 0 });
      }
    } catch (_) {}
  }

  async function deleteSavedConversation() {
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
      clearMediaCaches();
      starredMap.clear();
      allMessages = [];
      sendersList = [];
      allImagesList = [];
      allMediaGalleryList = [];
      allLinksList = [];
      allDocsList = [];
      allAudioList = [];
      dateIndexMap = new Map();
      sortedDateKeys = [];
      selectedDateKey = "";
      highlightedDateKey = "";
      blocks = [];
      zipFile = null;
      entries = [];
      byExact.clear();
      byBase.clear();
      byLoose.clear();
      essentialMap.clear();
      currentMeta = null;
      currentMode = "none";
      myName = "";
      contactName = "";
      contactDisplayOverride = "";
      messagesEl.innerHTML = "";
      showWelcomeView("تم حذف النسخة المحفوظة من التطبيق. احتفظي بنسخة ZIP في تطبيق «الملفات» إذا أردتِ.");
    } catch (e) {
      alert("تعذّر حذف الملف: " + e.message);
    }
  }

  // ---- Event Listeners ----
  input.addEventListener("change", (e) => {
    const f = e.target.files && e.target.files[0];
    if (f) runFullImport(f, false);
  });

  retryBtn.addEventListener("click", () => { if (pendingFile) runFullImport(pendingFile, false); });

  essentialBtn.addEventListener("click", async () => {
    if (!pendingFile || !pendingParsed || isImporting) return;
    isImporting = true;
    setRecoveryActions({});
    try {
      const res = await saveEssentialOffline(pendingFile, pendingParsed);
      currentMeta = res.meta;
      await applyLoadedData({
        file: null,
        parsed: pendingParsed,
        fileName: pendingFile.name,
        mode: res.mode,
        savedMyName: res.meta.myName,
        savedContactDisplay: res.meta.contactDisplayName,
        essMap: res.essMap
      });
      showChatView();
      pendingFile = null;
      pendingParsed = null;
      await updateStorageInfo();
    } catch (e) {
      hideProgress();
      sayStatus(`فشل الحفظ في وضع توفير المساحة (${e.name || "Error"}): ${e.message}`, "error");
      setRecoveryActions({ direct: !!(pendingFile && pendingParsed), retry: !!pendingFile, backToChat: allMessages.length > 0 });
    } finally {
      isImporting = false;
    }
  });

  directViewBtn.addEventListener("click", async () => {
    if (!pendingFile || !pendingParsed) return;
    await applyLoadedData({
      file: pendingFile,
      parsed: pendingParsed,
      fileName: pendingFile.name,
      mode: "direct",
      savedMyName: "",
      savedContactDisplay: ""
    });
    showChatView();
  });

  discardStagingBtn.addEventListener("click", async () => {
    try {
      if (hasOPFS()) {
        try { await callWorker("discardStaging", {}); } catch (_) {
          const dir = await getAppDir();
          const st = await readOpfsJson(dir, STATE_NAME);
          if (st && st.stagingName) { try { await dir.removeEntry(st.stagingName); } catch (_) {} }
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
    if (allMessages.length) switchScreen("chat", { preserveScroll: true });
  });

  headerBackBtn.addEventListener("click", () => {
    showWelcomeView("اختاري ملفاً آخر أو اضغطي «العودة للمحادثة المحفوظة».");
  });

  chatMenuBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    chatMenuPop.classList.toggle("hidden");
  });
  document.addEventListener("click", (e) => {
    if (!chatMenuWrap.contains(e.target)) chatMenuPop.classList.add("hidden");
  });

  // Contact Header -> Opens Contact Info page!
  contactHeaderInfo.addEventListener("click", () => {
    if (allMessages.length && currentScreen === "chat") switchScreen("contactInfo");
  });
  contactAvatarEl.addEventListener("click", () => {
    if (allMessages.length && currentScreen === "chat") switchScreen("contactInfo");
  });

  menuContactInfoBtn.addEventListener("click", () => switchScreen("contactInfo"));
  menuGalleryBtn.addEventListener("click", () => {
    galleryReturnScreen = "chat";
    switchScreen("gallery", { tab: "media" });
  });
  menuStarredBtn.addEventListener("click", () => switchScreen("starred"));
  menuIdentityBtn.addEventListener("click", openIdentityModal);
  menuReplaceBtn.addEventListener("click", () => showWelcomeView("اختاري ملف ZIP آخر لاستبدال المحادثة."));
  menuDeleteBtn.addEventListener("click", () => { chatMenuPop.classList.add("hidden"); deleteSavedConversation(); });
  deleteBtn.addEventListener("click", deleteSavedConversation);

  // Contact Info navigation
  ciBackBtn.addEventListener("click", () => switchScreen("chat", { preserveScroll: true }));
  ciEditBtn.addEventListener("click", openIdentityModal);
  ciIdentityRow.addEventListener("click", openIdentityModal);
  ciMediaRow.addEventListener("click", () => { galleryReturnScreen = "contactInfo"; switchScreen("gallery", { tab: "media" }); });
  ciStatMedia.addEventListener("click", () => { galleryReturnScreen = "contactInfo"; switchScreen("gallery", { tab: "media" }); });
  ciStatLinks.addEventListener("click", () => { galleryReturnScreen = "contactInfo"; switchScreen("gallery", { tab: "links" }); });
  ciStatDocs.addEventListener("click", () => { galleryReturnScreen = "contactInfo"; switchScreen("gallery", { tab: "docs" }); });
  ciStatAudio.addEventListener("click", () => { galleryReturnScreen = "contactInfo"; switchScreen("gallery", { tab: "audio" }); });
  ciAudioRow.addEventListener("click", () => { galleryReturnScreen = "contactInfo"; switchScreen("gallery", { tab: "audio" }); });
  ciStarredRow.addEventListener("click", () => switchScreen("starred"));
  ciReplaceRow.addEventListener("click", () => showWelcomeView("اختاري ملف ZIP آخر لاستبدال المحادثة."));
  ciDeleteRow.addEventListener("click", deleteSavedConversation);

  // Gallery navigation & tabs
  galBackBtn.addEventListener("click", () => switchScreen(galleryReturnScreen || "contactInfo", { preserveScroll: true }));
  galTabs.addEventListener("click", (e) => {
    const btn = e.target.closest(".gal-tab");
    if (btn && btn.dataset.tab) renderGallery(btn.dataset.tab);
  });

  // Starred view navigation
  starBackBtn.addEventListener("click", () => switchScreen("contactInfo", { preserveScroll: true }));

  // Message Action Sheet
  actStarBtn.addEventListener("click", async () => {
    const m = sheetTargetMsg;
    msgActionSheet.classList.add("hidden");
    sheetTargetMsg = null;
    if (m) await toggleStarMessage(m);
  });
  actCopyBtn.addEventListener("click", async () => {
    const m = sheetTargetMsg;
    msgActionSheet.classList.add("hidden");
    sheetTargetMsg = null;
    if (!m || !m.cleanBody) return;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(m.cleanBody);
      } else {
        const ta = document.createElement("textarea");
        ta.value = m.cleanBody;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
      }
    } catch (_) {}
  });
  actCancelBtn.addEventListener("click", () => { msgActionSheet.classList.add("hidden"); sheetTargetMsg = null; });
  msgActionSheet.addEventListener("click", (e) => {
    if (e.target === msgActionSheet) { msgActionSheet.classList.add("hidden"); sheetTargetMsg = null; }
  });

  // Identity Modal
  closeIdentityBtn.addEventListener("click", () => identityModal.classList.add("hidden"));
  saveIdentityBtn.addEventListener("click", async () => {
    const selectedMe = meSelect.value;
    const customContact = contactNameInput.value.trim();
    const id = resolveIdentity(sendersList, guessContactFromFileName(currentArchiveName), selectedMe, customContact);
    myName = id.myName;
    contactName = id.contactName;
    contactDisplayOverride = customContact;
    identityModal.classList.add("hidden");
    refreshHeader();
    rerenderRenderedBlocksOnly();
    if (currentScreen === "contactInfo") renderContactInfo();

    if (currentMeta && ["full-zip", "essential", "idb-essential"].includes(currentMode)) {
      try {
        currentMeta.myName = myName;
        currentMeta.contactDisplayName = contactDisplayOverride;
        await writeMetaSafe(currentMeta);
      } catch (_) {}
    }
  });

  // Search events
  toggleSearchBtn.addEventListener("click", () => {
    if (searchBar.classList.contains("hidden")) openSearchBar();
    else closeSearchBar();
  });
  searchCloseBtn.addEventListener("click", closeSearchBar);
  let searchTimer = null;
  searchInput.addEventListener("input", () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => runSearch(searchInput.value), 120);
  });
  searchInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (searchMatches.length) goToSearchResult(searchCursor > 0 ? searchCursor - 1 : searchMatches.length - 1);
    } else if (e.key === "Escape") {
      closeSearchBar();
    }
  });
  searchPrevBtn.addEventListener("click", () => { if (searchCursor > 0) goToSearchResult(searchCursor - 1); });
  searchNextBtn.addEventListener("click", () => { if (searchCursor < searchMatches.length - 1) goToSearchResult(searchCursor + 1); });

  // Search by Date & Calendar Picker events
  datePickerBtn.addEventListener("click", openDatePicker);
  openCalChipBtn.addEventListener("click", openDatePicker);
  clearDateBtn.addEventListener("click", clearDateFilter);
  prevDayBtn.addEventListener("click", () => {
    if (selectedDateKey) selectAndJumpToDate(shiftDayKey(selectedDateKey, -1));
  });
  nextDayBtn.addEventListener("click", () => {
    if (selectedDateKey) selectAndJumpToDate(shiftDayKey(selectedDateKey, 1));
  });
  jumpTodayBtn.addEventListener("click", () => selectAndJumpToDate(localTodayKey()));
  nearestPrevBtn.addEventListener("click", () => {
    if (nearestPrevBtn.dataset.dayKey) selectAndJumpToDate(nearestPrevBtn.dataset.dayKey);
  });
  nearestNextBtn.addEventListener("click", () => {
    if (nearestNextBtn.dataset.dayKey) selectAndJumpToDate(nearestNextBtn.dataset.dayKey);
  });

  dpPrevMonthBtn.addEventListener("click", () => {
    dpViewMonth--;
    if (dpViewMonth < 1) { dpViewMonth = 12; dpViewYear--; }
    populateCalendarControls();
    renderCalendarGrid();
  });
  dpNextMonthBtn.addEventListener("click", () => {
    dpViewMonth++;
    if (dpViewMonth > 12) { dpViewMonth = 1; dpViewYear++; }
    populateCalendarControls();
    renderCalendarGrid();
  });
  dpMonthSelect.addEventListener("change", () => {
    dpViewMonth = +dpMonthSelect.value;
    renderCalendarGrid();
  });
  dpYearSelect.addEventListener("change", () => {
    dpViewYear = +dpYearSelect.value;
    renderCalendarGrid();
  });
  dpTodayBtn.addEventListener("click", () => {
    const tk = localTodayKey();
    const p = parseDayKeyParts(tk);
    dpPendingKey = tk;
    dpViewYear = p.y;
    dpViewMonth = p.m;
    populateCalendarControls();
    renderCalendarGrid();
  });
  dpCancelBtn.addEventListener("click", () => closeDatePicker(true));
  datePickerModal.addEventListener("click", (e) => {
    if (e.target === datePickerModal) closeDatePicker(true);
  });
  dpConfirmBtn.addEventListener("click", () => {
    const chosen = dpPendingKey;
    closeDatePicker(false);
    selectAndJumpToDate(chosen);
  });

  // Virtualized scrolling & jump-to-bottom
  chatScroller.addEventListener("scroll", scheduleVirtualUpdate, { passive: true });
  scrollBottomBtn.addEventListener("click", () => {
    if (!blocks.length) return;
    const startB = Math.max(0, blocks.length - 4);
    for (let i = startB; i < blocks.length; i++) renderBlockContent(blocks[i]);
    chatScroller.scrollTo({ top: chatScroller.scrollHeight, behavior: "smooth" });
  });

  // Lightbox keyboard shortcuts
  document.addEventListener("keydown", (e) => {
    if (lightbox.classList.contains("hidden")) return;
    if (e.key === "Escape") closeLightbox();
    else if (e.key === "ArrowLeft" && lbIndex < allImagesList.length - 1) openLightbox(lbIndex + 1);
    else if (e.key === "ArrowRight" && lbIndex > 0) openLightbox(lbIndex - 1);
    else if (e.key === "+" || e.key === "=") { lbScale = Math.min(4, lbScale + 0.5); applyLightboxTransform(); }
    else if (e.key === "-") { lbScale = Math.max(1, lbScale - 0.5); if (lbScale === 1) { lbTx = 0; lbTy = 0; } applyLightboxTransform(); }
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
