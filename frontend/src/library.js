// The cell's imagery library: every exposure's pixels, kept in this browser. The shot's record
// (time, sensor, geometry, the analyst's findings) lives with the watch's decision log; this
// store holds only the picture and its thumbnail, by shot id.
const DB = 'watchfloor.imagery', STORE = 'shots', JPEG = 'image/jpeg';
const memory = new Map(), urls = new Map();
const keyFor = (world, id) => JSON.stringify([world.id, world.seed, world.epoch, id]);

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
export async function saveImage(world, id, canvas) {
  const key = keyFor(world, id), thumb = thumbnail(canvas);
  const image = await new Promise(resolve => canvas.toBlob(resolve, JPEG, .92));
  if (!image) return 'failed';
  memory.set(key, {image, thumb});
  try { await store('readwrite', s => s.put({image, thumb}, key)); return 'saved'; }
  catch { return 'session'; }
}
async function record(world, id) {
  const key = keyFor(world, id);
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
