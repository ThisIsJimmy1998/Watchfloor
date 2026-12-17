// Only run on trusted local builds. Node's VM executes the actual inline scripts.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { extname } from 'node:path';
import vm from 'node:vm';

const file = process.argv[2];
assert(file, 'Usage: node scripts/verify-standalone.mjs <standalone.html>');
const html = readFileSync(file, 'utf8');
const web = new URL('../watchfloor/web/', import.meta.url);
const read = path => readFileSync(new URL(path, web), 'utf8').replace(/\r\n?/g, '\n');
const inline = path => read(path).replace(/<\/(?=script)/gi, '<\\/');
function checkAssignment(source, prefix, suffix) {
  assert(source.startsWith(prefix) && source.endsWith(suffix), `Incorrect inline script for ${prefix}`);
  // Only the JSON payload may vary between generated builds.
  JSON.parse(source.slice(prefix.length, -suffix.length));
}
const scripts = [];
// Match the classic inline scripts emitted by standalone.py in document order.
const markup = html.replace(/<script>([\s\S]*?)<\/script>/gi, (_, source) => {
  if (scripts.length === 0) assert(source === inline('geo.js'), 'Incorrect embedded geography');
  if (scripts.length === 1) checkAssignment(source, 'window.CA_EMBEDDED=', ';');
  if (scripts.length === 2) {
    const game = inline('continuous.js').replaceAll(
      '/*! For license information please see continuous.js.LEGAL.txt */',
      '/*! See #credits for license information. */');
    assert(source === game, 'Embedded game differs from the web build');
  }
  if (scripts.length === 3) {
    const divider = source.indexOf(';\nconst exerciseBank=');
    assert(divider > 0, 'Missing seed bank');
    checkAssignment(source.slice(0, divider+1), 'const exercise=', ';');
    const suffix = ';\n' + inline('../../frontend/offline.js');
    checkAssignment(source.slice(divider+2), 'const exerciseBank=', suffix);
    const first = JSON.parse(source.slice('const exercise='.length, divider));
    const bank = JSON.parse(source.slice(divider + ';\nconst exerciseBank='.length, -suffix.length));
    const routes = [first.satellites, ...bank.routes];
    const draws = [first, ...bank.games.map(({route,changes})=>({...first,...changes,satellites:routes[route]}))];
    assert.equal(draws.length,32);
    assert.equal(new Set(draws.map(w=>w.seed)).size,32);
    assert.equal(new Set(draws.map(w=>w.weather.pattern)).size,5);
    assert.equal(new Set(draws.map(w=>w.pirs.map(p=>p.key).join('/'))).size,32);
    for (const w of draws) {
      assert(w.satellites?.length && w.satellites.every(s=>s.route?.length));
      assert.equal(w.pirs.length, first.pirs.length);
      assert(w.pirs.every(p=>p.issued < p.deadline && p.deadline <= w.duration));
      assert(w.pirs.some(p=>p.issued>0));
    }
  }
  scripts.push(new vm.Script(source, {
    filename: `${file}:script-${scripts.length + 1}`, displayErrors: false,
  }));
  return '';
});
assert.equal(scripts.length, 4, 'Expected geography, images, app and startup scripts');
const icon = readFileSync(new URL('logo_mark.svg', web), 'base64');
const favicon = `<link rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,${icon}">`;
assert(markup.includes(favicon), 'Missing or damaged embedded favicon');
assert(!/<(?:script|link|base|object|embed|iframe)\b|\b(?:src|srcset|poster)\s*=|\bhref\s*=(?!\s*["']#)/i.test(markup.replace(favicon, '')),
  'Standalone markup references an external resource');
const credits = markup.match(/<section id="credits"[^>]*>[\s\S]*?<pre>([\s\S]*?)<\/pre>/)?.[1];
for (const source of ['continuous.js.LEGAL.txt', '../../node_modules/three/LICENSE', 'assets/ATTRIBUTION.md']) {
  const notice = read(source)
    .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  assert(notice.trim() && credits?.includes(notice), `Missing credits from ${source}`);
}
assert(markup.includes('id="root"'), 'Missing app container');
const sheets = [...markup.matchAll(/<style>([\s\S]*?)<\/style>/gi)].map(([, textContent]) => ({ textContent }));
const css = sheets.map(sheet => sheet.textContent).join('\n');
assert(!/@import\b|url\((?!\s*["']?(?:data:|#))/i.test(markup.replace(credits, '')), 'CSS references an external resource');
const cssFiles = new Set([...css.matchAll(/var\((--file-[\w-]+)\)/g)].map(match => match[1]));
assert(cssFiles.size, 'Expected embedded image references in CSS');

function boot(localStorage) {
  const root = {};
  const styles = new Map();
  const blobs = new Map();
  const context = vm.createContext({
    localStorage, Blob, atob,
    URL: class extends URL {
      static createObjectURL(blob) {
        const url = `blob:mock-${blobs.size}`;
        blobs.set(`url("${url}")`, blob);
        return url;
      }
    },
    document: {
      querySelectorAll: selector => selector === 'style' ? sheets : [],
      getElementById: id => id === 'root' ? root : null,
      documentElement: { style: { setProperty: (key, value) => styles.set(key, value) } },
    },
  });
  context.window = context;
  for (const script of scripts.slice(0, -1)) script.runInContext(context, { displayErrors: false });
  assert(context.CA_GEO?.land50?.length && context.CA_GEO.coast110?.length, 'Missing geography');
  const view = context.CA.views.continuous;
  assert.equal(typeof view.render, 'function', 'App did not register a renderer');

  // Capture the bootstrap handoff without creating a WebGL context.
  const renders = [];
  view.render = (element, world, bridge) => {
    assert.equal(element, root);
    assert.equal(bridge.local, true);
    renders.push({ world, bridge });
  };
  scripts.at(-1).runInContext(context, { displayErrors: false });
  assert.equal(renders.length, 1, 'Startup should render once');
  return { renders, styles, blobs, assets: context.CA_EMBEDDED };
}

const records = new Map();
const storage = {
  getItem: key => records.get(key) ?? null,
  setItem: (key, value) => records.set(key, value),
};
const { renders, styles, blobs, assets } = boot(storage);
const directory = new URL('assets/', web);
const types = { '.png': 'png', '.jpg': 'jpeg', '.jpeg': 'jpeg', '.svg': 'svg+xml', '.webp': 'webp', '.avif': 'avif' };
const images = readdirSync(directory, { withFileTypes: true })
  .filter(entry => entry.isFile() && entry.name !== 'ship.png' && types[extname(entry.name).toLowerCase()]).map(entry => entry.name);
assert.deepEqual(Object.keys(assets).sort(), [...images].sort(), 'Unexpected embedded asset inventory');
assert.deepEqual(new Set(styles.keys()), cssFiles, 'Incorrect CSS background bindings');
assert.equal(blobs.size, cssFiles.size, 'Expected one object URL per CSS background');
for (const name of images) {
  const mime = types[extname(name).toLowerCase()];
  const bytes = readFileSync(new URL(name, directory));
  assert(bytes.length && assets[name] === `data:image/${mime};base64,${bytes.toString('base64')}`,
    `Incorrect embedded image: ${name}`);
  const variable = '--file-' + name.replaceAll('.', '-');
  if (cssFiles.has(variable)) {
    const blob = blobs.get(styles.get(variable));
    assert(blob?.type === `image/${mime}` && bytes.equals(Buffer.from(await blob.arrayBuffer())),
      `Missing or incorrect CSS image: ${name}`);
  }
}
for (const name of ['earth-day.jpg', 'earth-lights.jpg', 'earth-lights-small.jpg', 'earth-clouds.png']) {
  assert(assets[name], `Missing globe texture: ${name}`);
}

const checkpoint = { type: 'checkpoint', t: 120, high_water: 300, rate: 10, playing: true };
const initial = renders[0];
const blue = initial.world.assets.filter(record => record.side === 'blue');
assert.deepEqual(Array.from(blue, record => record.name),
  ['MQ-9A 01', 'MQ-9A 02', 'MQ-9A 03', 'MQ-4C 01', 'RQ-4B 01', 'RQ-170 01', 'RQ-180 01'], 'Unexpected Blue aircraft');
assert.equal(initial.world.label, 'Operation CORAL SENTRY');
assert.equal(initial.bridge.fixed, false);
assert(initial.world.pirs.length >= 6 && initial.world.pirs.every(pir => pir.truth && pir.reading), 'Missing requirements or their ground truth');
assert(initial.world.briefing?.speakers?.length === 3, 'Missing the briefing');
assert.match(initial.world.id, /^.+\.offline\.0$/);
initial.bridge.setValue({ type: 'continuous_briefed' });
initial.bridge.setValue(checkpoint);
const saveKey = 'watchfloor.offline.v1.' + initial.world.id.replace(/\.offline\.0$/, '');
assert(records.has(saveKey), 'Expected a per-exercise save');
initial.bridge.setValue({ type: 'checkpoint', t: -1, high_water: 10, rate: 0, playing: 'no' });
const resumed = boot(storage).renders;
assert.equal(resumed[0].world.id, initial.world.id);
const meta = resumed[0].world.meta;
assert.equal(meta.briefed, true);
assert.equal(meta.playback_time, checkpoint.t);
assert.equal(meta.playback_high_water, checkpoint.high_water);
assert.equal(meta.playback_rate, checkpoint.rate);
assert.equal(meta.playback_playing, checkpoint.playing);

// The speeds are 1, 10, 50, 100 and 1000 times: one kept by an earlier build becomes the nearest of them.
// A save the player loads puts the watch back at its own time, which alone may move the latest time back.
for (const [old, now] of [[30, 50], [-120, -100], [600, 1000], [3600, 1000], [1000, 1000]]) {
  resumed[0].bridge.setValue({ type: 'checkpoint', t: 130, rate: old });
  assert.equal(boot(storage).renders[0].world.meta.playback_rate, now, `speed ${old}`);
}
resumed[0].bridge.setValue({ type: 'checkpoint', t: 250, high_water: 400, rate: 10, playing: true });
resumed[0].bridge.setValue({ type: 'restore', t: 60, high_water: 90, rate: 100 });
const restored = boot(storage).renders[0].world.meta;
assert.deepEqual([restored.playback_time, restored.playback_high_water, restored.playback_rate, restored.playback_playing, restored.briefed], [60, 90, 100, false, true]);
resumed[0].bridge.setValue({ type: 'restore', t: -5, high_water: 90 });
assert.equal(boot(storage).renders[0].world.meta.playback_time, 60, 'a restore without a valid time changes nothing');
resumed[0].bridge.setValue(checkpoint);

function checkReset(history) {
  history[0].bridge.setValue({ type: 'reset' });
  assert.equal(history.length, 2, 'Reset should render once more');
  const { world } = history[1];
  assert.equal(world.id, initial.world.id.replace(/0$/, '1'));
  assert.equal(world.meta.run, 1);
  assert.equal(world.meta.briefed, undefined);
  assert.equal(world.meta.playback_time, undefined);
}
checkReset(resumed);
resumed[0].bridge.setValue(checkpoint);
assert.deepEqual(JSON.parse(records.get(saveKey)), { run: 1 }, 'Stale callback changed the new run');
assert.equal(boot(storage).renders[0].world.id, resumed[1].world.id, 'Reset did not persist');
const active = resumed[1], previous = active.world;
active.bridge.setValue({type:'reset', new_game:true});
const fresh = resumed[2].world;
assert.notEqual(fresh.seed,previous.seed);
assert.notEqual(fresh.weather.noise_seed,previous.weather.noise_seed);
assert.notEqual(fresh.weather.pattern,previous.weather.pattern);
const lineup = (w, opening) => Array.from(w.pirs.filter(p => !opening || !p.issued),p=>p.key).sort();
assert.notDeepEqual(lineup(fresh),lineup(previous));
assert.notDeepEqual(lineup(fresh,true),lineup(previous,true));
assert.equal(fresh.meta.playback_time,undefined);
assert.equal(boot(storage).renders[0].world.id, fresh.id);
assert(resumed[2].bridge.canStart({seed:previous.seed, id:previous.id.split('.offline.')[0],load:previous.meta.load}));
resumed[2].bridge.setValue({type:'reset',seed:previous.seed,load:previous.meta.load});
assert.equal(resumed[3].world.seed,previous.seed);
assert.deepEqual(resumed[3].world.weather,previous.weather);
assert.deepEqual(resumed[3].world.pirs,previous.pirs);
records.set(saveKey, '{');
assert.equal(boot(storage).renders[0].world.id, initial.world.id, 'Damaged save prevented startup');
const unavailable = boot().renders;
unavailable[0].bridge.setValue(checkpoint);
checkReset(unavailable);
console.log(`Verified ${scripts.length} scripts, ${images.length} images, ${cssFiles.size} backgrounds, favicon, credits, ${blue.length} Blue records, startup, checkpoint, seed change and replay.`);
