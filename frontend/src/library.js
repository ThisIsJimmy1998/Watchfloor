// The cell's imagery library: every exposure's pixels, kept in this browser. The shot's record
// (time, sensor, geometry, the analyst's findings) lives with the watch's decision log; this
// store holds only the picture and its thumbnail, by shot id.
const DB = 'watchfloor.imagery', STORE = 'shots', JPEG = 'image/jpeg';
const memory = new Map(), urls = new Map(), encoding = new Map();
// Old saves retain their decision logs. Never serve a hybrid-era thumbnail
// or JPEG for a native exposure, even if the watch and shot IDs still match.
const keyFor = (world, id) => JSON.stringify(['WatchCamera/2',world.id,world.seed,world.epoch,id]);

function open() {
  return new Promise((resolve, reject) => {
    if (!globalThis.indexedDB) { reject(new Error('no database')); return; }
    const request = indexedDB.open(DB, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onerror = request.onblocked = () => reject(request.error || new Error('blocked'));
    request.onsuccess = () => resolve(request.result);
  });
}
async function store(mode, run) {
  const db = await open();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, mode), request = run(tx.objectStore(STORE));
      tx.oncomplete = () => resolve(request?.result);
      tx.onabort = tx.onerror = () => reject(tx.error);
    });
  } finally { db.close(); }
}
function thumbnail(canvas) {
  const scale = Math.min(1, 360 / Math.max(canvas.width, canvas.height)), c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(canvas.width * scale)); c.height = Math.max(1, Math.round(canvas.height * scale));
  c.getContext('2d').drawImage(canvas, 0, 0, c.width, c.height);
  return c.toDataURL(JPEG, .72);
}

// Keep one exposure. Returns 'saved', or 'session' when the browser will not store it.
// `mark` says which exposure the picture is of (pictures.js): an image id is used again when a save is loaded and
// the watch goes another way, and the mark is how a picture left from the other way is told from the right one.
export async function saveImage(world, id, canvas, mark, current = () => true) {
  const key = keyFor(world, id);
  // The record already exists while its JPEG encodes. Keep thumbnail and desk
  // requests waiting for this picture, even if the operator closed the camera.
  const pending = new Promise(resolve => canvas.toBlob(resolve, JPEG, .92));
  encoding.set(key, pending);
  try {
    const image = await pending;
    if (encoding.get(key) !== pending || !current()) return 'superseded';
    if (!image) return 'failed';
    const thumb = thumbnail(canvas);
    forget(key);
    memory.set(key, mark ? {image, thumb, mark} : {image, thumb});
  } catch { return 'failed'; }
  finally { if (encoding.get(key) === pending) encoding.delete(key); }
  const row = memory.get(key);
  try { await store('readwrite', s => s.put(row, key)); return 'saved'; }
  catch { return 'session'; }
}
// A picture that has been replaced or removed is not shown again from an address handed out earlier.
function forget(key) {
  memory.delete(key);
  if (urls.has(key)) { URL.revokeObjectURL(urls.get(key)); urls.delete(key); }
}
// The mark on the picture kept for an exposure: null when no picture is kept, '' when one is kept unmarked
// (every picture taken before saves existed).
export async function imageMark(world, id) { const row = await record(world, id); return row ? row.mark || '' : null; }
export async function markImage(world, id, mark) {
  const key = keyFor(world, id), row = await record(world, id);
  if (!row || row.mark === mark) return;
  const next = {...row, mark};
  memory.set(key, next);
  try { await store('readwrite', s => s.put(next, key)); } catch { /* this session only */ }
}
export async function dropImage(world, id) {
  const key = keyFor(world, id);
  encoding.delete(key);
  forget(key);
  try { await store('readwrite', s => s.delete(key)); } catch { /* nothing was stored */ }
}
async function record(world, id) {
  const key = keyFor(world, id);
  while (encoding.has(key)) await encoding.get(key).catch(() => null);
  if (memory.has(key)) return memory.get(key);
  try { const row = await store('readonly', s => s.get(key)); if (row?.image) { memory.set(key, row); return row; } } catch { /* this session only */ }
  return null;
}
export async function loadImage(world, id) {
  const row = await record(world, id), key = keyFor(world, id);
  if (!row) return null;
  if (!urls.has(key)) urls.set(key, URL.createObjectURL(row.image));
  return {url: urls.get(key), thumb: row.thumb};
}
export async function thumbFor(world, id) { return (await record(world, id))?.thumb || null; }
