"use strict";

// Dedicated OPFS Web Worker.
// Uses FileSystemFileHandle.createSyncAccessHandle() (WebKit/iOS Safari's reliable
// OPFS write API) with fallback to createWritable() for environments where sync
// access handles are unavailable.

const STATE_FILE = "import_state.json";
const META_FILE = "meta.json";
const ESSENTIAL_DIR = "essential_cache";

let activeHandle = null;
let activeMode = null; // "sync" | "writable"
let activeStagingName = null;
let activeMeta = null;
let lastWrittenOffset = 0;
let bytesSinceFlush = 0;
const FLUSH_INTERVAL = 16 * 1024 * 1024; // Flush every 16 MB

async function getRoot() {
  if (!self.navigator || !navigator.storage || !navigator.storage.getDirectory) {
    throw new Error("OPFS غير مدعوم في هذا المتصفح.");
  }
  return await navigator.storage.getDirectory();
}

async function readJsonFile(dir, name) {
  try {
    const h = await dir.getFileHandle(name);
    const f = await h.getFile();
    const txt = await f.text();
    return txt ? JSON.parse(txt) : null;
  } catch (_) {
    return null;
  }
}

async function writeTextFile(dir, name, text) {
  const h = await dir.getFileHandle(name, { create: true });
  if (typeof h.createSyncAccessHandle === "function") {
    const access = await h.createSyncAccessHandle();
    try {
      const bytes = new TextEncoder().encode(text);
      access.truncate(0);
      if (bytes.byteLength > 0) {
        access.write(bytes, { at: 0 });
      }
      access.flush();
    } finally {
      access.close();
    }
    return;
  }
  if (typeof h.createWritable === "function") {
    const w = await h.createWritable();
    try {
      await w.write(text);
      await w.close();
    } catch (e) {
      try { await w.abort(); } catch (_) {}
      throw e;
    }
    return;
  }
  throw new Error("لا تتوفر واجهة كتابة OPFS صالحة في هذا المتصفح.");
}

async function closeActive() {
  if (!activeHandle) return;
  const h = activeHandle;
  const mode = activeMode;
  activeHandle = null;
  activeMode = null;
  if (mode === "sync") {
    try { h.flush(); } catch (_) {}
    try { h.close(); } catch (_) {}
  } else if (mode === "writable") {
    try { await h.close(); } catch (_) {}
  }
}

async function openStagingWriter(dir, fileName, resumeOffset) {
  await closeActive();
  const fh = await dir.getFileHandle(fileName, { create: true });
  if (typeof fh.createSyncAccessHandle === "function") {
    const access = await fh.createSyncAccessHandle();
    const currentSize = access.getSize();
    let offset = Math.min(resumeOffset || 0, currentSize);
    if (offset === 0 && currentSize > 0) {
      access.truncate(0);
    } else if (currentSize > offset) {
      access.truncate(offset);
    }
    activeHandle = access;
    activeMode = "sync";
    activeStagingName = fileName;
    bytesSinceFlush = 0;
    return { mode: "sync", resumeOffset: offset };
  }
  if (typeof fh.createWritable === "function") {
    const keepExisting = (resumeOffset || 0) > 0;
    const writable = await fh.createWritable({ keepExistingData: keepExisting });
    let actualSize = 0;
    try {
      const existing = await fh.getFile();
      actualSize = existing.size;
    } catch (_) {}
    const offset = keepExisting ? Math.min(resumeOffset, actualSize) : 0;
    activeHandle = writable;
    activeMode = "writable";
    activeStagingName = fileName;
    bytesSinceFlush = 0;
    return { mode: "writable", resumeOffset: offset };
  }
  throw new Error("المتصفح لا يدعم createSyncAccessHandle أو createWritable في OPFS.");
}

async function handleInitStaging(payload) {
  const { fileName, size, lastModified, forceRestart } = payload;
  const dir = await getRoot();
  const prevState = await readJsonFile(dir, STATE_FILE);

  let stagingName = "staging_" + Date.now() + ".zip";
  let resumeOffset = 0;

  if (
    !forceRestart &&
    prevState &&
    prevState.stagingName &&
    prevState.fileName === fileName &&
    prevState.size === size &&
    prevState.lastModified === lastModified &&
    prevState.written > 0 &&
    prevState.written <= size
  ) {
    try {
      const sh = await dir.getFileHandle(prevState.stagingName);
      const sf = await sh.getFile();
      if (sf.size >= prevState.written) {
        stagingName = prevState.stagingName;
        resumeOffset = prevState.written;
      }
    } catch (_) {
      resumeOffset = 0;
    }
  } else if (prevState && prevState.stagingName) {
    // Clean up stale staging file from a different import.
    try { await dir.removeEntry(prevState.stagingName); } catch (_) {}
  }

  const opened = await openStagingWriter(dir, stagingName, resumeOffset);
  lastWrittenOffset = opened.resumeOffset;
  activeMeta = {
    stagingName,
    fileName,
    size,
    lastModified,
    written: opened.resumeOffset,
    updated: Date.now()
  };
  await writeTextFile(dir, STATE_FILE, JSON.stringify(activeMeta));
  return {
    stagingName,
    resumeOffset: opened.resumeOffset,
    mode: opened.mode
  };
}

async function handleWriteChunk(payload) {
  const { offset, buffer, isLast } = payload;
  if (!activeHandle) {
    throw new Error("مقبض الكتابة غير مفتوح.");
  }
  const view = new Uint8Array(buffer);
  if (activeMode === "sync") {
    let written = 0;
    while (written < view.byteLength) {
      const slice = written === 0 ? view : view.subarray(written);
      const n = activeHandle.write(slice, { at: offset + written });
      if (!n) throw new Error("توقفت كتابة البيانات إلى OPFS.");
      written += n;
    }
    bytesSinceFlush += view.byteLength;
    if (isLast || bytesSinceFlush >= FLUSH_INTERVAL) {
      activeHandle.flush();
      bytesSinceFlush = 0;
      if (activeMeta) {
        activeMeta.written = offset + view.byteLength;
        activeMeta.updated = Date.now();
        const dir = await getRoot();
        await writeTextFile(dir, STATE_FILE, JSON.stringify(activeMeta));
      }
    }
  } else if (activeMode === "writable") {
    await activeHandle.write({ type: "write", position: offset, data: view });
    bytesSinceFlush += view.byteLength;
    if (isLast || bytesSinceFlush >= FLUSH_INTERVAL) {
      if (activeMeta) {
        activeMeta.written = offset + view.byteLength;
        activeMeta.updated = Date.now();
        const dir = await getRoot();
        await writeTextFile(dir, STATE_FILE, JSON.stringify(activeMeta));
      }
      bytesSinceFlush = 0;
    }
  }
  lastWrittenOffset = offset + view.byteLength;
  return { writtenOffset: lastWrittenOffset };
}

async function handleFinishStaging(payload) {
  const { meta } = payload;
  const dir = await getRoot();
  const stagingName = activeStagingName || (activeMeta && activeMeta.stagingName);
  await closeActive();
  if (!stagingName) {
    throw new Error("لم يتم العثور على الملف المؤقت للاستيراد.");
  }

  // Verify the written file size matches expected size.
  const sh = await dir.getFileHandle(stagingName);
  const sf = await sh.getFile();
  if (meta && typeof meta.size === "number" && sf.size !== meta.size) {
    throw new Error(
      `حجم الملف المحفوظ (${sf.size}) لا يطابق حجم الملف الأصلي (${meta.size}).`
    );
  }

  const prevMeta = await readJsonFile(dir, META_FILE);
  const nextMeta = Object.assign({}, meta || {}, {
    mode: "full-zip",
    activeArchive: stagingName,
    updated: Date.now()
  });

  // Update metadata first (atomic switch), then remove previous archive.
  await writeTextFile(dir, META_FILE, JSON.stringify(nextMeta));
  try { await dir.removeEntry(STATE_FILE); } catch (_) {}

  if (prevMeta && prevMeta.activeArchive && prevMeta.activeArchive !== stagingName) {
    try { await dir.removeEntry(prevMeta.activeArchive); } catch (_) {}
  }
  // Remove legacy conversation.zip if present and distinct.
  if (stagingName !== "conversation.zip") {
    try { await dir.removeEntry("conversation.zip"); } catch (_) {}
  }
  // Clear any old essential cache since full archive is now active.
  try { await dir.removeEntry(ESSENTIAL_DIR, { recursive: true }); } catch (_) {}

  activeStagingName = null;
  activeMeta = null;
  return { ok: true, activeArchive: stagingName, size: sf.size };
}

async function handlePauseStaging() {
  await closeActive();
  if (activeMeta) {
    try {
      const dir = await getRoot();
      try {
        const sh = await dir.getFileHandle(activeMeta.stagingName);
        const sf = await sh.getFile();
        activeMeta.written = Math.min(lastWrittenOffset, sf.size);
      } catch (_) {
        activeMeta.written = lastWrittenOffset;
      }
      activeMeta.updated = Date.now();
      await writeTextFile(dir, STATE_FILE, JSON.stringify(activeMeta));
    } catch (_) {}
  }
  return { ok: true, written: activeMeta ? activeMeta.written : 0 };
}

async function handleDiscardStaging() {
  const dir = await getRoot();
  const state = activeMeta || (await readJsonFile(dir, STATE_FILE));
  await closeActive();
  if (state && state.stagingName) {
    try { await dir.removeEntry(state.stagingName); } catch (_) {}
  }
  try { await dir.removeEntry(STATE_FILE); } catch (_) {}
  activeStagingName = null;
  activeMeta = null;
  return { ok: true };
}

async function handleSaveEssentialFiles(payload) {
  // Stores essential files (chat.txt + voice notes + optional photos) under essential_cache/.
  const { meta, files, clearExisting } = payload;
  const dir = await getRoot();
  const prevMeta = await readJsonFile(dir, META_FILE);
  if (clearExisting) {
    try { await dir.removeEntry(ESSENTIAL_DIR, { recursive: true }); } catch (_) {}
  }
  const essDir = await dir.getDirectoryHandle(ESSENTIAL_DIR, { create: true });

  let savedCount = 0;
  let savedBytes = 0;
  for (const item of files) {
    const fh = await essDir.getFileHandle(item.key, { create: true });
    const bytes = new Uint8Array(item.buffer);
    if (typeof fh.createSyncAccessHandle === "function") {
      const access = await fh.createSyncAccessHandle();
      try {
        access.truncate(0);
        if (bytes.byteLength > 0) access.write(bytes, { at: 0 });
        access.flush();
      } finally {
        access.close();
      }
    } else if (typeof fh.createWritable === "function") {
      const w = await fh.createWritable();
      try {
        await w.write(bytes);
        await w.close();
      } catch (e) {
        try { await w.abort(); } catch (_) {}
        throw e;
      }
    }
    savedCount++;
    savedBytes += bytes.byteLength;
  }

  if (meta) {
    const nextMeta = Object.assign({}, meta, {
      mode: "essential",
      updated: Date.now()
    });
    await writeTextFile(dir, META_FILE, JSON.stringify(nextMeta));
    if (prevMeta && prevMeta.activeArchive) {
      try { await dir.removeEntry(prevMeta.activeArchive); } catch (_) {}
    }
    try { await dir.removeEntry("conversation.zip"); } catch (_) {}
  }

  return { savedCount, savedBytes };
}

async function handleWriteMeta(payload) {
  const dir = await getRoot();
  await writeTextFile(dir, META_FILE, JSON.stringify(payload.meta));
  return { ok: true };
}

self.onmessage = async (event) => {
  const { id, cmd, payload } = event.data || {};
  try {
    let result;
    if (cmd === "initStaging") result = await handleInitStaging(payload);
    else if (cmd === "writeChunk") result = await handleWriteChunk(payload);
    else if (cmd === "finishStaging") result = await handleFinishStaging(payload);
    else if (cmd === "pauseStaging") result = await handlePauseStaging();
    else if (cmd === "discardStaging") result = await handleDiscardStaging();
    else if (cmd === "saveEssentialFiles") result = await handleSaveEssentialFiles(payload);
    else if (cmd === "writeMeta") result = await handleWriteMeta(payload);
    else throw new Error("أمر غير معروف في العامل: " + cmd);
    self.postMessage({ id, ok: true, result });
  } catch (err) {
    self.postMessage({
      id,
      ok: false,
      error: {
        name: (err && err.name) || "Error",
        message: (err && err.message) || String(err)
      }
    });
  }
};
