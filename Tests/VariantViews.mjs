// Exercise real tasking, camera constraints and intercept detection without
// a renderer. The native pass records the same values with its screenshots.
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import '../Rules/Engine/bridge.js';

const {worlds, looks} = JSON.parse(fs.readFileSync(0, 'utf8'));
const bundle = new vm.Script(fs.readFileSync('Content/Rules/watch.js', 'utf8'));

// Test the actual bundle against the source bridge, including positive cases
// where the background layers are populated. Reads must not change decisions.
function trafficCheck(world) {
  const context = vm.createContext({});
  bundle.runInContext(context);
  const both = (op, data = {}) => {
    const message = JSON.stringify({op, ...data});
    const cooked = JSON.parse(context.watchRequest(message));
    const source = JSON.parse(globalThis.watchRequest(message));
    assert.ok(cooked.ok, cooked.why);
    assert.deepEqual(cooked, source, op + ' bundle mismatch');
    return cooked;
  };
  both('open', {world});
  const before = both('save').save;
  const seen = new Set();
  for (const [asset, t] of [['MQ9-1', 14400], ['MQ9-3', 14400], ['RQ180-1', 0]]) {
    const {camera:c} = both('read', {asset, t});
    assert.equal(c.state, 'airfield');
    assert.ok(c.visitors.length && c.redAir.length);
    for (const a of c.visitors) assert.ok(Number.isFinite(a.x+a.y+a.yaw+a.agl+a.gear));
    for (const a of c.redAir) {
      seen.add(a.type);
      assert.ok(Number.isFinite(a.x+a.z+a.heading+a.height+a.bank) && a.height > 0);
    }
    const next = both('read', {asset, t:t+1}).camera;
    assert.notDeepEqual(next.redAir, c.redAir);
    assert.deepEqual(both('read', {asset, t}).camera, c);
  }
  assert.deepEqual(seen, new Set(['MALE', 'HALE']));

  // Survey both patrols, then steer onto the frigate for an isolated exposure.
  // Replay must use the acquisition time after a later read and a reload.
  const query = {asset:'LEGION-6', pir:'PIR-3', t:14785, width:1600, height:900};
  const wide = both('read', {...query, field:40000}).camera;
  assert.deepEqual(wide.redShips.map(s => s.kind).sort(), ['destroyer', 'frigate']);
  assert.deepEqual(wide.redAir, []);
  const {x, z} = wide.redShips.find(s => s.kind === 'frigate');
  const lens = {width:1600, height:900, field:600, pan:{x:Math.round(x), z:Math.round(z)}};
  const live = both('read', {...query, ...lens}).camera;
  assert.equal(live.redShips.length, 1);
  const ship = live.redShips[0];
  assert.ok(ship.kn > 0 && !live.objects.some(o => o.id === ship.id));
  assert.deepEqual(both('save').save, before);
  const {asset, pir, t} = query;
  const exposure = both('action', {action:'capture', args:[asset, pir, 'EO', t, lens]}).result;
  const later = both('read', {...query, ...lens, t:t+1}).camera.redShips[0];
  assert.ok(Math.hypot(ship.x-later.x, ship.z-later.z) > 1);
  const save = both('save', {t:t+1}).save;
  both('open', {world, save, t:t+1});
  const replay = both('shot', {shot:exposure.id, t:t+1}).camera.redShips;
  assert.equal(replay.length, 1);
  assert.equal(replay[0].id, ship.id);
  // Stored coordinates are rounded to six decimal degrees.
  assert.ok(Math.hypot(ship.x-replay[0].x, ship.z-replay[0].z) < .15);
}
trafficCheck(worlds.find(w => w.seed === 42));

const results = {};
for (const [width, height] of [[1600, 900], [3840, 2160]]) {
  const records = results[width] = [];
  let current, context;
  const ask = (op, data) => {
    const reply = JSON.parse(context.watchRequest(JSON.stringify({op, ...data})));
    assert.ok(reply.ok, reply.why);
    return reply;
  };
  const order = (asset, pir, t) => {
    const plan = ask('read', {asset, pir, t, plan:true}).plan[asset];
    const close = plan.find(option => option.profile === 'close');
    assert.ok(close && !close.blocked, asset);
    ask('action', {action:'order', args:[asset, pir, close.profile, t, {search:true}]});
  };
  for (const {step, seed, asset, pir, t, x, z, width:span, index} of looks) {
    if (seed !== current) {
      const world = worlds.find(w => w.seed === seed);
      assert.ok(world, seed);
      context = vm.createContext({});
      bundle.runInContext(context);
      assert.equal(ask('open', {world}).t, 0);
      if (seed === 12) order('MQ9-3', 'PIR-3', 0);
      if (seed === 61) order('RQ170-1', 'PIR-5', 14640);
      current = seed;
    }
    const cue = {asset, pir, t, width, height, detectIntercept:true};
    const initial = ask('read', cue).camera;
    assert.ok(initial.live && initial.ok && initial.pir === pir, step);
    const zoom = Math.fround(initial.extent / span);
    assert.ok(zoom !== 1 && zoom > .025 && zoom < 128, step);
    const field = Math.min(initial.widest, Math.max(initial.narrowest, initial.extent / zoom));
    const row = ask('read', {...cue, field, pan:{x,z}});
    const c = row.camera;
    assert.ok(!row.intercept && c.live && c.ok && !c.ccd && !c.jam && !c.dazzle && c.objects[index], step);
    records.push({step, seed, asset, pir:c.pir, t:row.t, key:c.scene, variant:c.variant, mode:c.mode,
      width:c.field, panX:c.panX, panZ:c.panZ, object:c.objects[index]});
  }
  const saved = ask('save', {t:looks.at(-1).t, high:looks.at(-1).t}).save;
  assert.equal(saved.shots.length + saved.reports.length, 0);
}
console.log(JSON.stringify(results));
