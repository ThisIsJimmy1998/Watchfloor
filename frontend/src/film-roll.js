import {captureConditions, PHOTO_ART_REVISION} from './photo-history.js';

const limit = 10;
// A replay can add an earlier exposure. Stable sorting preserves shutter
// order for paused retakes while keeping later watch photographs intact.
const newest = frames => frames.sort((a,b) => b.t - a.t).slice(0,limit);
const rolls = new Map();
const jpeg = 'image/jpeg';

function rollFor({id, seed, epoch}) {
  const key = JSON.stringify([id, seed, epoch]);
  if (!rolls.has(key)) rolls.set(key, {key, pending: Promise.resolve()});
  return rolls.get(key);
}

// Keep the public assignment alongside the display labels. Never retain a contact, its internal ID or the answer.
function metadata(row) {
  if (!row) return null;
  const {alias, source, mode, t, quality} = row;
  if (![alias, source, mode].every(s => typeof s === 'string') ||
      !Number.isFinite(t) || t < 0 || !Number.isFinite(quality)) return null;
  const conditions = captureConditions(row.conditions);
  return {alias, source, mode, t, quality, ...(conditions ? {conditions} : {}),
    ...(Number.isSafeInteger(row.artRevision) && row.artRevision>0 ? {artRevision:row.artRevision} : {}),
    ...(typeof row.sourceId==='string' && row.sourceId ? {sourceId:row.sourceId} : {}),
    ...(typeof row.pirId==='string' && row.pirId ? {pirId:row.pirId} : {}),
    ...(typeof row.shotId==='string'?{shotId:row.shotId}:{})};
}

function thumbnail(canvas) {
  const scale = Math.min(1, 320 / Math.max(canvas.width, canvas.height));
  const preview = document.createElement('canvas');
  preview.width = Math.max(1, Math.round(canvas.width * scale));
  preview.height = Math.max(1, Math.round(canvas.height * scale));
  preview.getContext('2d').drawImage(canvas, 0, 0, preview.width, preview.height);
  return preview.toDataURL(jpeg, .75);
}

function valid(frame) {
  return metadata(frame) && frame.image instanceof Blob && frame.image.type === jpeg && frame.image.size > 0 &&
    typeof frame.thumbnail === 'string' && /^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(frame.thumbnail);
}

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('watchfloor.film-roll', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('rolls');
    request.onerror = reject;
    request.onblocked = () => {
      request.onsuccess = () => request.result.close();
      reject();
    };
    request.onsuccess = () => resolve(request.result);
  });
}

// Read and prepend in one transaction, so a second tab cannot overwrite a shot.
// Blob references keep the full-size images out of the JS heap until requested.
async function update(roll, frame) {
  let db;
  // A failed read must not resurrect a cached roll that another tab replaced.
  // Only retain snapshots in memory when there are unsaved photos to protect.
  let frames = roll.session?.frames ?? [];
  let unreadable = roll.session?.unreadable ?? false;
  let sessionOnly = !!roll.session;
  let readCompleted = false;
  try {
    if (!sessionOnly) {
      db = await openDatabase();
      await new Promise((resolve, reject) => {
        const tx = db.transaction('rolls', frame ? 'readwrite' : 'readonly');
        tx.oncomplete = resolve;
        tx.onabort = reject;
        const store = tx.objectStore('rolls');
        const read = store.get(roll.key);
        read.onerror = reject;
        read.onsuccess = () => {
          const stored = read.result === undefined ? [] : read.result;
          const usable = Array.isArray(stored) ? stored.filter(valid) : [];
          unreadable = !Array.isArray(stored) || usable.length !== stored.length;
          frames = newest(usable);
          readCompleted = true;
          if (frame) {
            const next = newest([frame, ...frames]);
            if (!next.includes(frame)) return;
            try { store.put(next, roll.key); }
            catch (error) { reject(error); }
          }
        };
      });
    }
  } catch {
    sessionOnly = true;
    // A write can fail after a successful read (for example, quota exceeded).
    // Preserve those frames, but discard results from an aborted read.
    if (!readCompleted || !frame) {
      frames = [];
      unreadable = true;
    }
  } finally {
    db?.close();
  }
  if (frame) frames = newest([frame, ...frames]);
  if (frame && sessionOnly) roll.session = {frames, unreadable};
  return {frames, sessionOnly, unreadable};
}

export async function saveShot(world, canvas, details) {
  const info = metadata(details);
  if (!info || !canvas?.width || !canvas.height) return 'failed';
  const roll = rollFor(world);
  try {
    // toBlob snapshots the current pixels synchronously, before the preview redraws.
    const preview = thumbnail(canvas);
    const captured = new Promise(resolve => canvas.toBlob(resolve, jpeg, .9)).catch(() => null);
    roll.pending = roll.pending.then(async () => {
      const image = await captured;
      const frame = {...info, artRevision: PHOTO_ART_REVISION, image, thumbnail: preview};
      if (!valid(frame)) return 'failed';
      const {sessionOnly, frames} = await update(roll, frame);
      if (!frames.includes(frame)) return 'outside-roll';
      return sessionOnly ? 'session' : 'saved';
    });
    return roll.pending;
  } catch {
    // A detached or unreadable canvas must not interrupt the camera.
    return 'failed';
  }
}

function display(frame) {
  return new Promise(resolve => {
    const reader = new FileReader();
    reader.onload = () => resolve({...metadata(frame), thumbnail: frame.thumbnail, url: reader.result});
    reader.onerror = reader.onabort = () => resolve(null);
    reader.readAsDataURL(frame.image);
  }).catch(() => null);
}

async function visibleFrames(world, t) {
  const roll = rollFor(world);
  const read = roll.pending.then(() => update(roll));
  // Keep the queue ordered without retaining the last read's blobs indefinitely.
  roll.pending = read.then(() => undefined, () => undefined);
  const {frames, sessionOnly, unreadable} = await read;
  return {frames: frames.filter(frame => frame.t <= t), sessionOnly, unreadable};
}

export async function rollAt(world, t) {
  const {frames, sessionOnly, unreadable} = await visibleFrames(world, t);
  const rows = frames.map(frame => ({
    ...metadata(frame), thumbnail: frame.thumbnail, load: () => display(frame)
  }));
  return {rows, sessionOnly, unreadable};
}

export async function shotCountAt(world, t) {
  return (await visibleFrames(world, t)).frames.length;
}

export async function shotsAt(world, t) {
  const {frames} = await visibleFrames(world, t);
  return (await Promise.all(frames.map(display))).filter(Boolean);
}
