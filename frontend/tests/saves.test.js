// Named saves: what one holds, that it can be read back from text and from a file, what is refused and why,
// where saves are kept when storage fails, and that a watch gone back to adjudicates as one never saved.
import test from 'node:test';
import assert from 'node:assert/strict';
import {world, memoryStorage} from './helpers.js';
import {openGame, forgetGames} from '../src/game.js';
import {assess} from '../src/scoring.js';
import {outbriefHtml} from '../src/outbrief.js';
import {playWatch} from '../../scripts/autoplay.mjs';
import {snapshot, summarise, defaultName, exerciseOf, checkShape, fits, toText, toFile, fromText, fileName, createStore, check, downloads, SaveError, PREVIOUS, FORMAT} from '../src/saves.js';
import {markOf} from '../src/pictures.js';
import {progressText, whenText, exerciseText} from '../src/saves-ui.js';

// A storage like the browser's, that can be made to refuse.
function browserStorage({full = false, blocked = false} = {}) {
  const rows = new Map();
  return {rows, get length() { if (blocked) throw new Error('blocked'); return rows.size; }, key: i => [...rows.keys()][i] ?? null,
    getItem(k) { if (blocked) throw new Error('blocked'); return rows.get(k) ?? null; },
    setItem(k, v) { if (full || blocked) throw new Error('quota'); rows.set(k, String(v)); }, removeItem: k => { rows.delete(k); }};
}
const num = id => Number(id.split('-')[1]);
// The scripted analyst's whole watch, and the record as it stood when the clock read `t`.
const played = playWatch(world);
function asAt(log, t) {
  const made = [...log.orders, ...log.shots, ...log.reports, ...log.fixes].filter(x => x.t <= t), seq = Math.max(0, ...made.map(x => num(x.id)));
  const keep = list => list.filter(x => num(x.id) <= seq);
  return {...log, orders: keep(log.orders), shots: keep(log.shots).map(s => s.finding && s.finding.t > t ? (({finding, ...rest}) => rest)(s) : s), reports: keep(log.reports),
    fixes: keep(log.fixes), escalations: log.escalations.filter(e => e.t <= t), seq};
}
function watchAt(t) {
  forgetGames();
  const game = openGame(world, memoryStorage());
  Object.assign(game.log, structuredClone(asAt(played.game.log, t))); game.save();
  return game;
}
// Going back to a save, as the watch floor does it: the record is replaced whole and replayed.
function load(game, save) { game.reset(); Object.assign(game.log, structuredClone(save.log)); game.save(); return game; }
// Everything the analyst did after `seq`, done again through the game's own doors in the order it was done.
function playOn(game, log, from) {
  const later = [...log.orders.map(x => ['order', x]), ...log.shots.map(x => ['shot', x]), ...log.reports.map(x => ['report', x]), ...log.fixes.map(x => ['fix', x])]
    .filter(([, x]) => num(x.id) > from).sort((a, b) => num(a[1].id) - num(b[1].id));
  const escalations = log.escalations.filter(e => !game.log.escalations.some(x => x.pir === e.pir && x.t === e.t));
  for (const [kind, x] of later) {
    while (game.log.seq + 1 < num(x.id)) game.nextId('ORD');          // an order the rules refused used an id and left no entry
    for (const e of escalations.filter(e => e.t <= x.t && !game.log.escalations.some(y => y.pir === e.pir))) assert.ok(game.escalate(e.pir, e.t).ok);
    if (kind === 'order') { if (x.rtb) game.recall(x.asset, x.t); else assert.equal(game.order(x.asset, x.pir, x.profile, x.t).order.id, x.id); }
    else if (kind === 'shot') { const {finding, ...taken} = x; assert.equal(game.addShot({...taken, id: game.nextId('IMG')}).id, x.id); }
    else if (kind === 'report') assert.equal(game.fileReport({...x, id: game.nextId('RPT')}).id, x.id);
    else if (x.clear) assert.ok(game.clearFix(x.shot, x.t).ok);
    else assert.equal(game.markFix(x.shot, {lat: x.lat, lon: x.lon}, x.t).fix.id, x.id);
  }
  for (const e of escalations.filter(e => !game.log.escalations.some(y => y.pir === e.pir))) assert.ok(game.escalate(e.pir, e.t).ok);
  for (const s of log.shots) if (s.finding && !game.log.shots.find(y => y.id === s.id).finding) game.updateShot(s.id, {finding: s.finding});
  return game;
}

test('a save is the record, the clock and the interface, and nothing the analyst could not already see', () => {
  const t = 5 * 3600, game = watchAt(t), date = new Date(2026, 11, 15, 14, 32);
  const save = snapshot(world, game, {t: t - 600, highWater: t, rate: 100, build: 'TEST', ui: {tab: 'imagery', panel: true}}, {date});
  assert.equal(save.watchfloor_save, FORMAT);
  assert.equal(save.name, 'CORAL SENTRY · D1 0500Z · 15 Dec 2026 14:32');
  assert.equal(defaultName(world, 0, date), 'CORAL SENTRY · D1 0000Z · 15 Dec 2026 14:32');
  assert.deepEqual([save.t, save.high_water, save.rate], [t - 600, t, 100]);
  assert.deepEqual(save.log, game.log);
  assert.notEqual(save.log, game.log, 'a copy: what the analyst does next does not reach into the save');
  assert.deepEqual(save.exercise, {id: world.id.split('.watch.')[0], seed: 42, load: 'standard', epoch: world.epoch, title: world.meta.title, version: world.meta.version});
  assert.deepEqual(save.summary, summarise(world, game, t));
  assert.ok(save.summary.exposures > 0 && save.summary.exploited <= save.summary.exposures && save.summary.answered <= save.summary.requirements);
  assert.deepEqual(Object.keys(save).sort(), ['build', 'exercise', 'high_water', 'id', 'log', 'name', 'rate', 'saved_at', 'summary', 't', 'ui', 'watchfloor_save']);
  // none of the exercise rides in it: not the ground truth, the requirements' variants, Red's plan or the weather
  const text = JSON.stringify(save);
  for (const pir of world.pirs) assert.ok(!text.includes(pir.truth), pir.id + ': the ground truth is not in a save');
  for (const secret of ['"variant"', '"truth"', '"white_events"', '"doctrine"', '"narratives"', '"weather"']) assert.ok(!text.includes(secret), secret);
  // a whole watch is a few tens of kilobytes as kept, and a few as text
  const whole = snapshot(world, played.game, {t: world.duration, highWater: world.duration, rate: 1000, ui: {}});
  assert.ok(toFile(whole).length < 60_000, 'a whole watch: ' + toFile(whole).length + ' bytes');
  assert.match(progressText(save), /^\d of 4 requirements answered · \d+ exposures, \d+ exploited · \d+ reports?$/);
  assert.equal(whenText(save), 'D1 0500Z · 19 h to the decision');
  assert.equal(whenText({high_water: 15120, summary: {left: 71280}}), 'D1 0412Z · 19 h 48 min to the decision');
  assert.equal(whenText({high_water: 15120, summary: {period: 1, periods: 4}}), 'D1 0412Z', 'a save from before the continuous clock names no period');
  assert.equal(exerciseText(save), 'Operation CORAL SENTRY · seed 42');
});

test('the watch in every host is the same exercise, and a save knows which', () => {
  const base = world.id.split('.watch.')[0];
  for (const id of [base, base + '.watch.0123456789abcdef', base + '.offline.7']) assert.equal(exerciseOf({...world, id}).id, base);
  const save = snapshot(world, watchAt(3600), {t: 3600, highWater: 3600, rate: 10});
  assert.deepEqual(fits(save, {...world, id: base + '.offline.3'}), {ok: true});
  const changed = fits(save, {...world, id: 'sentry-0000000000000000.watch.x'});
  assert.equal(changed.kind, 'version');
  assert.match(changed.why, /earlier version of this exercise \(seed 42\)/);
  const other = fits(save, {...world, id: 'sentry-1111111111111111', seed: 73});
  assert.equal(other.kind, 'exercise');
  assert.match(other.why, /another exercise: seed 42, standard load\. The watch that is open is seed 73, standard load\./);
  assert.equal(fits(save, {...world, id: 'sentry-2222222222222222', meta: {...world.meta, load: 'heavy'}}).kind, 'exercise');
});

test('a save survives being copied as text and as a file, whole and exactly', async () => {
  const save = snapshot(world, played.game, {t: 80000.375, highWater: world.duration, rate: 1000, ui: {tab: 'log'}}, {name: '  Before   the “Yulin” pass · 日本  '});
  assert.equal(save.name, 'Before the “Yulin” pass · 日本');
  const packed = await toText(save), plain = await toText(save, {compress: false});
  assert.match(packed, /^WATCHFLOOR-SAVE-1\.Z\.[\w-]+\.[0-9a-f]{8}$/);
  assert.match(plain, /^WATCHFLOOR-SAVE-1\.J\.[\w-]+\.[0-9a-f]{8}$/);
  assert.ok(packed.length < plain.length / 3 && packed.length < 12_000, `packed ${packed.length}, plain ${plain.length}`);
  for (const text of [packed, plain, toFile(save), '\n  ' + packed.replace(/(.{76})/g, '$1\n') + '  \n', '“' + packed + '”', '> ' + packed.slice(0, 500) + ' ' + packed.slice(500)])
    assert.deepEqual(await fromText(text), save);
  assert.equal(fileName(save), 'watchfloor-save-before-the-yulin-pass.json');
  assert.equal(check('abc'), check('abc')); assert.notEqual(check('abc'), check('abd'));
});

test('what is not a whole save of this version is refused in plain words', async () => {
  const save = snapshot(world, watchAt(4 * 3600), {t: 4 * 3600, highWater: 4 * 3600, rate: 50}), text = await toText(save);
  const refused = async (input, pattern) => { await assert.rejects(() => Promise.resolve().then(() => fromText(input)), e => e instanceof SaveError && pattern.test(e.message), String(input).slice(0, 40)); };
  await refused('', /nothing to import/);
  await refused('hello there', /not a Watchfloor save/);
  await refused('{"a":1}', /not a Watchfloor save/);
  await refused('{"a":', /cannot be read/);
  await refused(text.slice(0, -40), /not a complete Watchfloor save/);
  await refused(text.slice(0, 200) + text.slice(260), /not a complete Watchfloor save/);
  await refused(text.replace('SAVE-1', 'SAVE-2'), /another version of Watchfloor/);
  await refused(JSON.stringify({...save, watchfloor_save: 2}), /newer version of Watchfloor/);
  await refused(JSON.stringify({...save, watchfloor_save: 0}), /earlier version of Watchfloor/);
  await refused(JSON.stringify({...save, exercise: {seed: 42}}), /which exercise/);
  await refused(JSON.stringify({...save, t: 'noon'}), /watch time/);
  await refused(JSON.stringify({...save, high_water: save.t - 1}), /watch time/);
  await refused(JSON.stringify({...save, log: {...save.log, shots: null}}), /record of the watch is missing/);
  await refused(JSON.stringify({...save, log: {...save.log, v: 2}}), /record of the watch is missing/);
  await refused(JSON.stringify({...save, log: {...save.log, orders: [...save.log.orders, {id: 'ORD-999', t: save.high_water + 60, asset: 'MQ9-1'}]}}), /later than the time it was saved/);
  await refused(JSON.stringify({...save, log: {...save.log, shots: [{id: 'IMG-001', t: 5}]}}), /an exposure in it cannot be read/);
  await refused('x'.repeat(5 * 1024 * 1024), /too large/);
  // what this build does not know rides along untouched: a field another part of the game adds to the record
  const more = {...save, log: {...save.log, shots: save.log.shots.map(s => ({...s, sensor_mode: 'spot', look: {pitch: 12.5}})), modes: [{t: 60, asset: 'MQ9-1', mode: 'wide'}]}, future: {a: 1}};
  const back = await fromText(await toText(more));
  assert.deepEqual(back.log, more.log); assert.deepEqual(back.future, {a: 1});
  assert.equal(checkShape({...save, name: '', id: '../../x', rate: 0, saved_at: 'yesterday'}).name, 'Imported save');
  assert.match(checkShape({...save, id: '../../x'}).id, /^s[a-z0-9]+$/);
});

test('saves are kept one to a key, outlive a new watch, and a browser that will not keep one says so', () => {
  const storage = browserStorage(), store = createStore(storage), game = watchAt(3 * 3600);
  const a = snapshot(world, game, {t: 3600, highWater: 3 * 3600, rate: 10}, {name: 'first', date: new Date(2026, 0, 1)});
  const b = snapshot(world, game, {t: 3 * 3600, highWater: 3 * 3600, rate: 10}, {name: 'second', date: new Date(2026, 0, 2)});
  const left = snapshot(world, game, {t: 0, highWater: 3 * 3600, rate: 10}, {id: PREVIOUS, name: 'The watch you left', date: new Date(2026, 0, 3)});
  assert.ok(store.put(a) && store.put(left) && store.put(b) && store.kept);
  assert.deepEqual(store.list().map(s => s.name), ['second', 'first', 'The watch you left'], 'newest first, the replaced watch last');
  assert.deepEqual([...storage.rows.keys()].sort(), [a.id, b.id, PREVIOUS].map(id => 'watchfloor.save.v1.' + id).sort());
  // the watch in progress is the game's own record under its own key: starting it again leaves every save alone
  storage.setItem('watchfloor.sentry.v1.x', '{}'); storage.setItem('watchfloor.offline.v1.x', '{"run":1}');
  game.reset();
  assert.equal(store.list().length, 3);
  assert.deepEqual(store.get(a.id).log, a.log);
  assert.equal(store.rename(a.id, '  renamed  ').name, 'renamed');
  assert.equal(store.rename(a.id, '   '), null);
  assert.equal(store.get(a.id).name, 'renamed');
  store.remove(b.id);
  assert.deepEqual(store.list().map(s => s.name), ['renamed', 'The watch you left']);
  // a damaged row is not a save and does not stop the others being listed
  storage.setItem('watchfloor.save.v1.bad', '{"watchfloor_save":1,"log":');
  assert.equal(store.list().length, 2);
  // full, blocked or absent storage: the save is held for this visit, and the store says it was not kept
  for (const broken of [browserStorage({full: true}), browserStorage({blocked: true}), null, undefined]) {
    const session = createStore(broken ?? null);
    assert.equal(session.put(a), false);
    assert.equal(session.kept, false);
    assert.deepEqual(session.list().map(s => s.id), [a.id]);
    assert.deepEqual(session.get(a.id).log, a.log);
    session.remove(a.id);
    assert.equal(session.list().length, 0);
  }
});

test('a watch gone back to and played the same way adjudicates exactly as one never saved', async () => {
  const final = played.game.log, duration = world.duration, want = assess(world, played.game, duration), wantBrief = outbriefHtml(world, played.game, duration);
  assert.ok(want.score >= 55, 'the scripted analyst wins: ' + want.score);   // (what it scores is the release check's to say)
  for (const t of [0, 2 * 3600 + 17, 6 * 3600, 11 * 3600 + 1800, 18 * 3600]) {
    // play to t and save; the save crosses to "another browser" as text
    const game = watchAt(t), seq = game.log.seq;
    const save = await fromText(await toText(snapshot(world, game, {t, highWater: t, rate: 100})));
    assert.deepEqual(fits(save, world), {ok: true});
    // play on to the end: the same watch as the one never saved
    playOn(game, final, seq);
    assert.deepEqual(game.log, final, 'played on from ' + t);
    // go back, and play the same orders again
    load(game, save);
    assert.equal(game.log.seq, seq);
    assert.deepEqual(game.log, asAt(final, t));
    assert.ok(Number.isFinite(assess(world, game, t).score));
    playOn(game, final, seq);
    assert.deepEqual(game.log, final, 'loaded at ' + t + ' and played on');
    assert.equal(JSON.stringify(assess(world, game, duration)), JSON.stringify(want));   // (the assessment holds the replay's own objects: compare what it says)
    assert.equal(outbriefHtml(world, game, duration), wantBrief);
    // and a different line after the load is a different watch: the save does not remember the future
    load(game, save);
    assert.ok(!game.log.orders.some(o => o.t > t) && !game.log.shots.some(s => s.t > t) && !game.log.reports.some(r => r.t > t));
  }
});

test("a picture is known by its exposure's record, not by its id", () => {
  const [a, b] = played.game.log.shots;
  assert.equal(markOf(a), markOf(structuredClone(a)));
  assert.equal(markOf(a), markOf({...a, finding: {answers: [], note: 'x', t: 1}}), 'what the analyst writes on it afterwards does not change the picture');
  assert.equal(markOf(a), markOf(Object.fromEntries(Object.entries(a).reverse())), 'nor does the order the fields were written in');
  assert.notEqual(markOf(a), markOf({...a, t: a.t + 1}));
  assert.notEqual(markOf(a), markOf({...a, crop: {...a.crop, zoom: a.crop.zoom * 2}}));
  assert.notEqual(markOf(a), markOf({...a, sensor_mode: 'spot'}), 'a field added later by another part of the game counts');
  assert.notEqual(markOf(a), markOf({...b, id: a.id}), 'the same id on another line of the watch is another picture');
});

test('a page that is not in a frame can download; a sandboxed frame cannot; otherwise it is not known', () => {
  const page = (over = {}) => { const w = {document: {domain: 'example.org'}, location: {protocol: 'https:', origin: 'https://example.org'}, origin: 'https://example.org', ...over}; w.self = w; w.top = over.top ?? w; return w; };
  assert.equal(downloads(page()), 'yes');
  assert.equal(downloads(page({top: {}})), 'unknown');
  assert.equal(downloads(page({top: {}, origin: 'null'})), 'no');
  const sandboxed = page({top: {}});
  Object.defineProperty(sandboxed.document, 'domain', {get: () => 'example.org', set() { const e = new Error('Assignment is forbidden for sandboxed iframes.'); e.name = 'SecurityError'; throw e; }});
  assert.equal(downloads(sandboxed), 'no');
  const crossed = page(); Object.defineProperty(crossed, 'top', {get() { throw new Error('cross-origin'); }});
  assert.equal(downloads(crossed), 'unknown');
  assert.equal(downloads(page({top: {}, origin: 'null', location: {protocol: 'file:', origin: 'null'}, document: {domain: ''}})), 'unknown');
  assert.equal(downloads(undefined), 'no');
});
