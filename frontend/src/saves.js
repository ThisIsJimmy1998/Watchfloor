// Named saves of a watch.
//
// A watch is a pure replay of the exercise and the analyst's own record: the orders, exposures, findings, fixes,
// reports and extensions in the game's log (game.js). A save is therefore that log, the time the clock stood at,
// and where the analyst had the interface. It holds nothing else: no ground truth, no score, no picture. The
// pictures are drawn again from the exposures' records when a save is loaded (pictures.js), which is why a save
// is small enough to keep many of, to copy as text and to paste into another browser.
//
// Saves are kept apart from the watch in progress, under their own keys, so starting a new watch never touches
// them. A save carries the identity of the exercise it was made in and is loaded only into that exercise.
import {dtg} from './geo.js';
import {pirsAt, requirementState, shotsAt, delivered} from './game.js';

export const FORMAT = 1;
const PREFIX = 'watchfloor.save.v1.', TEXT = 'WATCHFLOOR-SAVE-1', MAX_BYTES = 4 * 1024 * 1024;
export const PREVIOUS = 'previous';            // the one save the game makes itself: the watch that a load replaced
const LISTS = ['orders', 'shots', 'reports', 'escalations', 'fixes'];

// The exercise a watch belongs to. The server gives every watch its own id (`<exercise>.watch.<token>`) and the
// standalone file numbers its runs (`<exercise>.offline.<n>`); the part before is a fingerprint of the seed, the
// load, the scenario and the orbits, the same for every watch of one exercise.
export function exerciseOf(world) {
  return {id: String(world.id).split(/\.(?:watch|offline)\./)[0], seed: world.seed, load: world.meta?.load || 'standard', epoch: world.epoch,
    title: world.meta?.title || world.label || 'Watchfloor', version: world.meta?.version ?? null};
}
const pad = n => String(n).padStart(2, '0');
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
// The real date and time, as the player's own clock shows it.
export const dateText = date => `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
// "CORAL SENTRY · D1 0412Z · 15 Dec 2026 14:32": the exercise, the watch time and the real date.
export function defaultName(world, t, date = new Date()) {
  const title = String(world.meta?.title || world.label || 'Watchfloor').replace(/^operation\s+/i, '').toUpperCase();
  return `${title} · ${dtg(t)} · ${dateText(date)}`;
}
// What a row of the list says about a save, worked out from the analyst's own record at the save's latest time:
// the time left to the decision, how many of the requirements issued have a report delivered, the exposures and how many have been
// exploited, and the reports filed.
export function summarise(world, game, t) {
  const states = pirsAt(game.sim, t).map(p => requirementState(world, game, p.id, t)), shots = shotsAt(game, t).filter(s => !s.bumped);
  return {left: Math.max(0, world.duration - t), requirements: states.length, answered: states.filter(s => s.status !== 'open').length,
    exposures: shots.length, exploited: shots.filter(s => delivered(s, t) && s.finding).length, reports: game.log.reports.filter(r => r.t <= t).length};
}
export const newId = () => 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

// A save of the watch as it stands. `state` is where the clock is (`t`), the latest time reached (`highWater`),
// the speed, and the interface (`ui`: free-form, restored where it still makes sense).
export function snapshot(world, game, state, {id = newId(), name, date = new Date()} = {}) {
  const high = Math.max(state.highWater, state.t);
  return {watchfloor_save: FORMAT, id, name: cleanName(name) || defaultName(world, high, date), saved_at: date.toISOString(), build: state.build ?? null,
    exercise: exerciseOf(world), t: state.t, high_water: high, rate: state.rate, summary: summarise(world, game, high),
    ui: structuredClone(state.ui || {}), log: structuredClone(game.log)};
}
export const cleanName = name => String(name ?? '').replace(/\s+/g, ' ').trim().slice(0, 80);

// ---------------------------------------------------------------- reading a save that came from somewhere else
export class SaveError extends Error {}
const refuse = why => { throw new SaveError(why); };
const number = v => typeof v === 'number' && Number.isFinite(v);

// The shape every save has, whatever exercise it is of. Returns the save, tidied; throws a SaveError that says in
// plain words what is wrong. Fields this build does not know are kept: the log must ride along whole.
export function checkShape(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw) || !('watchfloor_save' in raw)) refuse('That is not a Watchfloor save.');
  if (raw.watchfloor_save !== FORMAT) refuse(number(raw.watchfloor_save) && raw.watchfloor_save > FORMAT
    ? 'This save was made by a newer version of Watchfloor and cannot be read by this one.' : 'This save was made by an earlier version of Watchfloor and cannot be read by this one.');
  const ex = raw.exercise, log = raw.log;
  if (!ex || typeof ex.id !== 'string' || !Number.isInteger(ex.seed) || typeof ex.epoch !== 'string') refuse('This save does not say which exercise it belongs to.');
  if (!number(raw.t) || !number(raw.high_water) || raw.t < 0 || raw.high_water < raw.t) refuse('This save is damaged: its watch time cannot be read.');
  if (!log || typeof log !== 'object' || log.v !== 1 || !Number.isInteger(log.seq) || log.seq < 0 || !LISTS.every(k => Array.isArray(log[k]))) refuse('This save is damaged: the record of the watch is missing or incomplete.');
  if (log.airReports != null) {
    if (!Array.isArray(log.airReports)) refuse('Invalid air contact reports.');
    const contacts = new Set();
    for (const r of log.airReports) {
      if (!r || typeof r.contact !== 'string' || typeof r.asset !== 'string' || !number(r.seen) ||
          !number(r.t) || r.seen < 0 || r.seen > r.t || r.t > raw.high_water || contacts.has(r.contact))
        refuse('Invalid air contact report.');
      contacts.add(r.contact);
    }
  }
  if (log.intercepts != null) {
    if (!Array.isArray(log.intercepts)) refuse('Invalid intercept record.');
    for (const call of log.intercepts) {
      if (!call || !number(call.t) || call.t<0 || call.t>raw.high_water || !number(call.lossAt) ||
          call.lossAt<=call.t || typeof call.asset!=='string' || typeof call.patrol!=='string' ||
          typeof call.order!=='string' || (call.choice!=null && (!['proceed','retask'].includes(call.choice)
            || !number(call.responded) || call.responded<call.t || call.responded>raw.high_water)))
        refuse('Invalid intercept record.');
    }
  }
  for (const k of LISTS) for (const row of log[k]) {
    if (!row || typeof row !== 'object' || !number(row.t) || row.t < 0) refuse('This save is damaged: an entry in the record of the watch cannot be read.');
    // nothing is decided after the latest time the watch had reached
    if (row.t > raw.high_water + 1e-6) refuse('This save is damaged: it records a decision later than the time it was saved at.');
  }
  for (const s of log.shots) if (typeof s.id !== 'string' || typeof s.pir !== 'string' || typeof s.asset !== 'string' || !s.crop || !number(s.crop.width) || !number(s.crop.height)) refuse('This save is damaged: an exposure in it cannot be read.');
  const saved = new Date(raw.saved_at);
  return {...raw, id: typeof raw.id === 'string' && /^[\w-]{1,40}$/.test(raw.id) ? raw.id : newId(), name: cleanName(raw.name) || 'Imported save',
    saved_at: Number.isFinite(+saved) ? saved.toISOString() : new Date(0).toISOString(), rate: number(raw.rate) && raw.rate ? raw.rate : 1,
    summary: raw.summary && typeof raw.summary === 'object' ? raw.summary : {}, ui: raw.ui && typeof raw.ui === 'object' && !Array.isArray(raw.ui) ? raw.ui : {}};
}
// Whether a save belongs to the exercise that is open. `{ok: true}`, or why not: `kind` is 'version' when it is
// the same seed and load but the exercise has changed since (its scenario or its orbits), 'exercise' when it is
// another exercise altogether.
export function fits(save, world) {
  const here = exerciseOf(world), ex = save.exercise, load = ex.load || 'standard';
  if (ex.id === here.id) return save.high_water <= world.duration ? {ok: true} : {ok: false, kind: 'version', why: 'This save runs past the end of this exercise and cannot be loaded into it.'};
  if (ex.seed === here.seed && load === here.load) return {ok: false, kind: 'version',
    why: `This save was made in an earlier version of this exercise (seed ${ex.seed}). The exercise has changed since, so the save cannot be replayed in it.`};
  return {ok: false, kind: 'exercise', why: `This save is of another exercise: seed ${ex.seed}, ${load} load. The watch that is open is seed ${here.seed}, ${here.load} load.`};
}

// ---------------------------------------------------------------- a save as text and as a file
// As text a save is one unbroken line that survives being copied through a chat window or an e-mail:
// WATCHFLOOR-SAVE-1.<Z or J>.<base64url>.<check>, the record deflated where the browser can (Z) and plain
// where it cannot (J), with a check on the record so a clipped paste is caught. As a file it is the record itself.
const b64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
function toBase64(bytes) {
  let out = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i], b = bytes[i + 1], c = bytes[i + 2], n = a << 16 | (b ?? 0) << 8 | (c ?? 0);
    out += b64[n >> 18] + b64[n >> 12 & 63] + (b === undefined ? '' : b64[n >> 6 & 63]) + (c === undefined ? '' : b64[n & 63]);
  }
  return out;
}
function fromBase64(text) {
  const out = new Uint8Array(Math.floor(text.length * 3 / 4));
  let n = 0, bits = 0, at = 0;
  for (const ch of text) {
    const v = b64.indexOf(ch);
    if (v < 0) refuse('The text is not a complete Watchfloor save. Copy all of it and paste it again.');
    n = n << 6 | v; bits += 6;
    if (bits >= 8) { bits -= 8; out[at++] = n >> bits & 255; }
  }
  return out.subarray(0, at);
}
// FNV-1a over the record's text: enough to tell a clipped or altered paste from a whole one.
export function check(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(16).padStart(8, '0');
}
async function through(bytes, stream) {
  const writer = stream.writable.getWriter();
  writer.write(bytes).catch(() => {}); writer.close().catch(() => {});
  return new Uint8Array(await new Response(stream.readable).arrayBuffer());
}
export const toFile = save => JSON.stringify(save);
export async function toText(save, {compress = true} = {}) {
  const json = toFile(save);
  let bytes = new TextEncoder().encode(json), kind = 'J';
  if (compress && globalThis.CompressionStream) {
    try { const small = await through(bytes, new CompressionStream('deflate-raw')); if (small.length && small.length < bytes.length) { bytes = small; kind = 'Z'; } } catch { /* plain text will do */ }
  }
  return `${TEXT}.${kind}.${toBase64(bytes)}.${check(json)}`;
}
// Read a save from what the player pasted or the file they chose: the one-line text above, or the record itself.
export async function fromText(input) {
  const text = String(input ?? '').trim();
  if (!text) refuse('There is nothing to import. Paste the text of a save, or choose its file.');
  if (text.length > MAX_BYTES) refuse('That is too large to be a Watchfloor save.');
  let json;
  if (text[0] === '{') json = text;
  else {
    // a chat window or a mail program may have wrapped the line or put quotation marks round it
    const [head, kind, body, sum] = text.replace(/[\s"'“”‘’<>]/g, '').split('.');
    if (!head || !/^WATCHFLOOR-SAVE-\d+$/.test(head)) refuse('That is not a Watchfloor save. A save copied as text begins WATCHFLOOR-SAVE.');
    if (head !== TEXT) refuse('This save was made by another version of Watchfloor and cannot be read by this one.');
    if (!body || !sum || !'ZJ'.includes(kind)) refuse('The text is not a complete Watchfloor save. Copy all of it and paste it again.');
    let bytes = fromBase64(body);
    if (kind === 'Z') {
      if (!globalThis.DecompressionStream) refuse('This browser cannot open a save copied as text from that browser. Export it there as a file and import the file here.');
      try { bytes = await through(bytes, new DecompressionStream('deflate-raw')); } catch { refuse('The text is not a complete Watchfloor save. Copy all of it and paste it again.'); }
    }
    json = new TextDecoder().decode(bytes);
    if (check(json) !== sum) refuse('The text is not a complete Watchfloor save. Copy all of it and paste it again.');
  }
  let raw;
  try { raw = JSON.parse(json); } catch { refuse('That is not a Watchfloor save: it cannot be read.'); }
  return checkShape(raw);
}
export const fileName = save => 'watchfloor-save-' + (cleanName(save.name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'watch') + '.json';

// ---------------------------------------------------------------- where saves are kept
// One key for each save in the browser's storage. Storage can be missing, blocked or full: a browser that will
// not keep a save says so (`put` returns false and `kept` turns false) and the save is held for this visit only,
// so it can still be loaded and exported while the page is open.
export function createStore(storage = safeStorage()) {
  const session = new Map();
  let kept = !!storage;
  const read = key => { try { return checkShape(JSON.parse(storage.getItem(key))); } catch { return null; } };
  function keys() {
    const out = [];
    try { for (let i = 0; i < storage.length; i++) { const k = storage.key(i); if (k?.startsWith(PREFIX)) out.push(k); } } catch { /* blocked: this visit's saves only */ }
    return out;
  }
  return {
    get kept() { return kept; },
    // newest first; the watch a load replaced is listed last
    list() {
      const all = new Map();
      if (storage) for (const k of keys()) { const s = read(k); if (s) all.set(s.id, s); }
      for (const [id, s] of session) all.set(id, s);
      return [...all.values()].sort((a, b) => (a.id === PREVIOUS) - (b.id === PREVIOUS) || b.saved_at.localeCompare(a.saved_at));
    },
    get(id) { return session.get(id) || (storage ? read(PREFIX + id) : null); },
    // true when the browser kept it; false when it is held for this visit only
    put(save) {
      try { if (!storage) throw new Error('no storage'); storage.setItem(PREFIX + save.id, JSON.stringify(save)); session.delete(save.id); kept = true; return true; }
      catch { session.set(save.id, save); kept = false; return false; }
    },
    remove(id) { session.delete(id); try { storage?.removeItem(PREFIX + id); } catch { /* nothing was kept */ } },
    rename(id, name) { const s = this.get(id); if (!s || !cleanName(name)) return null; const next = {...s, name: cleanName(name)}; this.put(next); return next; }
  };
}
// The browser's storage, or nothing where reaching for it throws (a sandboxed page, a private window).
export function safeStorage() {
  try { const s = globalThis.localStorage; if (!s) return null; s.getItem(PREFIX + 'probe'); return s; } catch { return null; }
}

// ---------------------------------------------------------------- can this page download a file?
// A page shown inside a sandboxed frame cannot start a download unless its host allowed it, and a blocked download
// fails without a word. What can be found out: 'yes' when the page is not in a frame at all; 'no' when the frame is
// sandboxed (an opaque origin, or the one assignment a sandbox always forbids being refused); otherwise 'unknown'.
export function downloads(win = globalThis.window) {
  if (!win || !win.document) return 'no';
  let framed = true;
  try { framed = win.top !== win.self; } catch { /* a cross-origin parent: framed */ }
  if (!framed) return 'yes';
  // (a page opened from a file has no origin to speak of whether or not it is sandboxed: that says nothing)
  try { if (win.location.protocol !== 'file:' && (win.origin === 'null' || win.location.origin === 'null')) return 'no'; } catch { return 'no'; }
  try { const d = win.document.domain; if (d) win.document.domain = d; } catch (error) { if (error?.name === 'SecurityError') return 'no'; }
  return 'unknown';
}
