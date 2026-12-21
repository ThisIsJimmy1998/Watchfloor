// The free look: an aircraft's turret lifted off the ground to the horizon (sensor-horizon.js, sensor-aim.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {EARTH, REACH, LIMITS, RANGE_STEPS, COVERAGE_MAX, FAR_NODES, FAR_STEP, FAR_SECONDS, wavePhases, surfaceUV, solid, groundRange, horizonDip, anchorOf, gazeOf, touching, drop, farField} from '../src/sensor-horizon.js';
import {sightOf, gazeAt, canGaze, turretOf, lensOf, FREE} from '../src/sensor-aim.js';
import {maskSource} from '../src/sensor-atmosphere.js';
import {worldDensity} from '../src/wide-weather.js';
import {topOf, rainOf, moonLocal} from '../src/weather-visuals.js';
import {sunLocal} from '../src/geo.js';
import {simulate, aircraftAt} from '../src/game.js';
import {findCollector, collectors, isSatellite} from '../src/sensors.js';
import {standing, _test as scene} from '../src/sensor-view.js';
import {toGeo, toLocal} from '../src/world-frame.js';
import {km, bearing, sunElevation} from '../src/geo.js';

const world = JSON.parse(readFileSync(new URL('./fixtures/world-42.json', import.meta.url)));
const close = (a, b, tol, what) => assert.ok(Math.abs(a - b) <= tol, `${what || ''} ${a} is not within ${tol} of ${b}`);
const size = {width: 1600, height: 1000};
const sim = simulate(world, {orders: [{id: 'O2', asset: 'MQ9-1', pir: 'PIR-4', profile: 'close', t: 23200}]});
const reaper = findCollector(world, 'MQ9-1'), triton = findCollector(world, 'MQ4C-1'), hawk = findCollector(world, 'RQ4-1');

test('a close ramp shadow follows local height, covers the apron and expands smoothly on tilt up', () => {
  let previous;
  const eye = {x:-230, z:108};
  for (let range=0; range<=900; range++) {
    const aim = {x:eye.x+.8*range,z:eye.z-.6*range};
    const a = scene.gazeShadow({alt:190.2,agl:1.9,fov:39},eye,aim,180);
    const b = scene.gazeShadow({alt:5,agl:1.9,fov:39},eye,aim,180);
    close(a.height,188.3,1e-5);
    assert.deepEqual({...a,height:b.height},b);
    assert.ok(Math.hypot(a.x-eye.x,a.z-eye.z)<a.radius);
    if (range<=255) assert.ok(Math.hypot(a.x-aim.x,a.z-aim.z)<a.radius);
    if (range<121) assert.ok(a.radius<110);
    if (previous) {
      assert.ok(Math.abs(a.radius-previous.radius)<5);
      assert.ok(Math.abs(a.local-previous.local)<.01);
      assert.ok(Math.hypot(a.x-previous.x,a.z-previous.z)<3);
    }
    previous=a;
  }
  const high = scene.gazeShadow({alt:3200,agl:2840,fov:30},eye,{x:40,z:3},1700);
  assert.deepEqual(high,{x:40,z:3,height:0,radius:1275,whole:true});
});

test('airborne shadows follow the Andersen tower plateau through a narrow pan', () => {
  const field = {x:300, z:-700, ground:{heightAt:(x,z) => x === 130 && z === -80 ? 188 : 0}};
  const aim = {x:430,z:-780}, eye = {x:15,z:-780};
  const shown = [field, {x:0,z:0,ground:{heightAt:()=>3}}, {}];
  for (const fov of [8,6]) {
    const width = Math.hypot(415,308) * fov * Math.PI / 180;
    const spot = scene.gazeShadow({alt:308,agl:120,fov},eye,aim,width,shown);
    assert.equal(spot.height,188);
    assert.equal(spot.radius,width*.75);
    const sea = scene.gazeShadow({alt:308,agl:120,fov},eye,eye,width,[field]);
    assert.equal(sea.height,0);
  }
});

test('the horizon dips and a line of sight comes down where the sphere says', () => {
  close(horizonDip(7600), 2.797, .01); close(horizonDip(18300), 4.338, .01);
  assert.equal(groundRange(7600, -2), Infinity); assert.equal(groundRange(7600, 5), Infinity);
  close(groundRange(7600, -90), 0, 1e-6);
  // just under the horizon the ground is nearly the horizon's distance off
  close(groundRange(7600, -2.8), Math.sqrt(2 * EARTH * 7600), 16000);
  // a steep look is the flat Earth's: height over the tangent, less a little for the curve
  close(groundRange(7600, -45), 7600, 12);
  const free = {lat: 15, lon: 118, alt: 7600, yaw: 90, pitch: -30, fov: 26};
  close(km(free, anchorOf(free)) * 1000, groundRange(7600, -30), 5); close(bearing(free, anchorOf(free)), 90, .01);
  // level and above, the picture is laid out about a point as far ahead as a frame reaches
  close(km(free, anchorOf({...free, pitch: 3})) * 1000, REACH, 5);
});

test('the flat world touches the Earth at the anchor and falls away from it by the curve', () => {
  const anchor = {x: 30000, z: -40000}, flat = touching(anchor);
  const here = flat.point(solid(anchor, 120));
  close(here.x, 30000, .01); close(here.y, 120, .01); close(here.z, -40000, .01);
  const far = flat.point(solid({x: 30000, z: -140000}, 0));
  close(far.y, -drop(100000), 1); close(far.x, 30000, 20); close(far.z, -140000, 20);
  close(drop(100000), 784.8, .1);
  // a direction keeps its length, and up at the anchor is up
  close(flat.way(solid(anchor, 0).normalize()).y, 1, 1e-9);
});

test('the turret is level with the horizon wherever the aircraft is, and looks where its yaw and pitch say', () => {
  const frame = {lat: 15, lon: 118, id: 'open:15:118'}, free = {lat: 15.6, lon: 118.9, alt: 15200, yaw: 0, pitch: 0, fov: 30};
  const g = gazeOf(frame, free, 1.6);
  close(g.eye.length() - EARTH, 15200, .01); close(g.up.dot(g.eye.clone().normalize()), 1, 1e-12);
  close(g.fwd.dot(g.up), 0, 1e-9, 'a level look'); close(g.right.dot(g.up), 0, 1e-9, 'a level horizon');
  close(g.fwd.dot(g.north), 1, 1e-9); close(g.right.dot(g.east), 1, 1e-9);
  // north there is toward the pole: a step along it gains latitude and no longitude
  const step = toGeo(frame, toLocal(frame, free).x + g.north.x * 1000, toLocal(frame, free).z + g.north.z * 1000);
  close(step.lon, free.lon, 2e-4); assert.ok(step.lat > free.lat + .008);
  const down = gazeOf(frame, {...free, yaw: 135, pitch: -40}, 1.6);
  close(down.fwd.dot(down.up), -Math.sin(40 * Math.PI / 180), 1e-9);
  close(Math.atan2(down.fwd.dot(down.east), down.fwd.dot(down.north)) * 180 / Math.PI, 135, 1e-6);
  close(g.tanY * 1.6, g.tanX, 1e-12); close(g.c0, 15200 * (2 * EARTH + 15200), 1);
});

test('a free look is for seeing: it has no target, a camera\'s lens and the mode the light allows', () => {
  const t = 26500, base = sightOf(world, sim, reaper, t, {size});
  assert.ok(base.ok && !base.free);
  const s = sightOf(world, sim, reaper, t, {size, gaze: {yaw: base.aim.heading, pitch: -6, fov: 26}});
  assert.ok(s.ok && s.free && s.view.free === s.free);
  assert.equal(s.chosen, null, 'nothing is chosen, so nothing can be collected');
  assert.equal(s.look.mode, 'EO'); assert.equal(s.free.alt, base.aim.from.alt * 1000);
  close(s.free.lat, base.aim.from.lat, 1e-12); close(km(s.free, s.at) * 1000, Math.min(REACH, groundRange(s.free.alt, -6)), 5);
  assert.equal(s.horizon.heading, base.aim.heading); close(s.horizon.dip, horizonDip(7600), 1e-9);
  // the lens and the gimbal have their stops
  const lens = lensOf(turretOf(reaper, 'EO'), size.width);
  const wide = sightOf(world, sim, reaper, t, {size, gaze: {yaw: 400, pitch: 60, fov: 170}}).free, tight = sightOf(world, sim, reaper, t, {size, gaze: {yaw: -10, pitch: -120, fov: .001}}).free;
  assert.deepEqual([wide.fov, wide.pitch, wide.yaw], [LIMITS.wide, LIMITS.up, 40]); assert.deepEqual([tight.fov, tight.pitch, tight.yaw], [lens.narrowest, LIMITS.down, 350]);
  assert.ok(lens.narrowest < 1 && lens.ifov > 0);
  // left to itself the turret is its television through the twilight and its infrared in the dark
  const sunAt = x => { const a = aircraftAt(sim, 'MQ9-1', x); return a.airborne ? sunElevation(a.lat, a.lon, Date.parse(world.epoch) + x * 1000) : null; };
  const times = [...Array(40)].map((_, i) => 33000 + i * 300), dusk = times.find(x => sunAt(x) != null && sunAt(x) < 0 && sunAt(x) > FREE.twilight + 1), dark = times.find(x => sunAt(x) != null && sunAt(x) < FREE.twilight - 1);
  assert.ok(dusk && dark, 'the Reaper is still flying at dusk and after dark');
  assert.equal(sightOf(world, sim, reaper, dusk, {size, gaze: {yaw: 0, pitch: -5, fov: 26}}).look.mode, 'EO');
  assert.equal(sightOf(world, sim, reaper, dark, {size, gaze: {yaw: 0, pitch: -5, fov: 26}}).look.mode, 'IR');
  // and whichever of them the operator has chosen (the television at night shows the stars and the lightning)
  assert.equal(sightOf(world, sim, reaper, dark, {size, mode: 'EO', gaze: {yaw: 0, pitch: -5, fov: 26}}).look.mode, 'EO');
  assert.equal(sightOf(world, sim, reaper, dusk, {size, mode: 'IR', gaze: {yaw: 0, pitch: -5, fov: 26}}).look.mode, 'IR');
  assert.ok(!sightOf(world, sim, reaper, dusk, {size, mode: 'SAR', gaze: {yaw: 0, pitch: -5, fov: 26}}).free, 'with its radar chosen there is no free look');
});

test('the Triton looks ahead through its turret when its camera is chosen; its radar, a radar with no camera and a satellite have no such look', () => {
  const plain = simulate(world, {}), t = 5400;
  assert.ok(canGaze(triton) && turretOf(triton).mode === 'EO' && turretOf(triton, 'IR').mode === 'IR');
  const sat = collectors(world).find(isSatellite);
  assert.ok(!canGaze(hawk)); assert.ok(!canGaze(sat));
  const s = sightOf(world, plain, triton, t, {size, mode: 'EO', gaze: {yaw: 10, pitch: -8, fov: 30}});
  assert.ok(s.free && s.look.mode === 'EO');
  assert.ok(!sightOf(world, plain, triton, t, {size, gaze: {yaw: 10, pitch: -8, fov: 30}}).free, 'on its radar, which it opens on, it has none');
  const h = sightOf(world, plain, hawk, t, {size, gaze: {yaw: 10, pitch: -8, fov: 30}});
  assert.ok(h.ok && !h.free, 'the Global Hawk keeps its radar picture');
  const o = sightOf(world, plain, sat, t, {size, gaze: {yaw: 10, pitch: -8, fov: 30}});
  assert.ok(!o.free);
});

test('lifting off a target starts from the same line of sight: the same point, the same ground across the picture', () => {
  for (const t of [26500, 28000, 30000]) {
    const base = sightOf(world, sim, reaper, t, {size});
    const s = sightOf(world, sim, reaper, t, {size, gaze: gazeAt(base.aim.from, base.at, base.field)});
    assert.ok(km(base.at, s.at) * 1000 < Math.max(40, .004 * base.look.slantKm * 1000), `the anchor at ${t} is the point looked at (${(km(base.at, s.at) * 1000).toFixed(1)} m off)`);
    close(s.field / base.field, 1, .02, 'the field');
  }
});

test('a free look stands the scenes round the aircraft as well as those round what it looks at', () => {
  const t = 26500, base = sightOf(world, sim, reaper, t, {size});
  const away = sightOf(world, sim, reaper, t, {size, gaze: {yaw: bearing(base.aim.from, world.pirs[3]) + 180, pitch: -3, fov: 26}});
  assert.ok(km(away.at, world.pirs[3]) > 100 && km(base.aim.from, world.pirs[3]) < 110);
  assert.ok(standing(world, away.view, t).some(x => x.pir.id === 'PIR-4'), 'looking away, the reef behind still stands');
  assert.ok(!standing(world, {...away.view, free: null}, t).some(x => x.pir.id === 'PIR-4'));
});

test('the weather to the horizon is the exercise\'s own field, read every five minutes', () => {
  const frame = {lat: 17, lon: 126, id: 'open:17:126'}, far = farField(world, frame, 5760), n = FAR_NODES;
  assert.equal(far.values.length, n * n * 4); assert.equal(far.box[2], n * FAR_STEP);
  const hours = Math.floor(5760 / FAR_SECONDS) * FAR_SECONDS / 3600;
  for (const [i, j] of [[3, 5], [64, 64], [100, 20], [127, 127]]) {
    const g = toGeo(frame, (i + .5) * FAR_STEP + far.box[0], (j + .5) * FAR_STEP + far.box[1]), o = (j * n + i) * 4, d = worldDensity(world.weather, g.lat, g.lon, hours);
    close(far.values[o], d, 1e-6); close(far.values[o + 1], rainOf(d), 1e-6); close(far.values[o + 3], topOf(world.weather, g.lat, g.lon, hours, d), 1e-6);
  }
  assert.equal(farField(world, frame, 5999).key, far.key); assert.notEqual(farField(world, frame, 6000).key, far.key);
  // a picture drawn with one share of sky has that sky to the horizon
  const fixed = farField(world, frame, 5760, .5).values; close(fixed[0], fixed[4 * 9000], 1e-9);
  // the mask the volume is cut from is the ground picture's own: its readers, by name
  const glsl = maskSource([[5200, .956, .292, .4], [8300, .616, .788, .33], [37000, .423, -.906, .27]], .5, 2);
  for (const name of ['float pattern(', 'float deck(', 'float deckSheet(', 'float glance(', 'float glanceSheet(', 'float thresholdOf(', 'float coverAt(', 'vec3 sheetOf(', '#define PATTERN 2']) assert.ok(glsl.includes(name), name);
});

test('the moon is where the almanac puts it: opposite the sun and whole when full, beside it and dark when new', () => {
  const at = {lat: 15, lon: 119}, dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;
  const full = Date.UTC(2026, 11, 24, 1, 28), dark = Date.UTC(2026, 11, 9, 0, 52), quarter = Date.UTC(2026, 11, 17, 5, 43);
  const f = moonLocal(at.lat, at.lon, full), n = moonLocal(at.lat, at.lon, dark), q = moonLocal(at.lat, at.lon, quarter);
  for (const m of [f, n, q]) close(Math.hypot(m.x, m.y, m.z), 1, 1e-9, 'a direction');
  assert.ok(f.lit > .985 && dot(f, sunLocal(at.lat, at.lon, full)) < -.985, `full: lit ${f.lit.toFixed(3)}`);
  assert.ok(n.lit < .015 && dot(n, sunLocal(at.lat, at.lon, dark)) > .985, `new: lit ${n.lit.toFixed(3)}`);
  close(q.lit, .5, .06, 'first quarter');
  // through a night it crosses the sky from the east to the west as the sun does by day
  const rising = [...Array(48)].map((_, i) => full + i * 1800e3).map(ms => moonLocal(at.lat, at.lon, ms)), up = rising.filter(m => m.y > .2);
  assert.ok(up.length > 10 && up[0].x > .3 && up.at(-1).x < -.3, 'east at its rising, west at its setting');
});

test('the country round a place is of the place: a rice plain in Pampanga, forest and scrub on Guam and Palawan', async () => {
  const {countryAt} = await import('../src/sensor-horizon.js');
  assert.ok(countryAt(14.99, 120.49) > .85, 'Basa stands in worked fields');
  assert.ok(countryAt(13.55, 144.9) < .2, 'the north of Guam is forest and scrub');
  assert.ok(countryAt(9.74, 118.75) < .35, 'Palawan is forest behind its towns');
  assert.ok(Math.abs(countryAt(27, 140) - .5) < 1e-9, 'elsewhere a mixture');
  assert.equal(countryAt(14.99, 120.49), countryAt(14.99, 120.49));
  for (let lon = 119; lon < 123; lon += .1) { const v = countryAt(15.2, lon); assert.ok(v >= .1 && v <= .95); }
});

test('overlapping map frames agree on the moving swell, including across the hour', () => {
  const frame = {mapAt: [12980000, -1695401], mapScale: [1.012, 1]};
  const [dx, dz] = [31200, -37400];
  const shifted = {...frame, mapAt: [frame.mapAt[0] + dx * frame.mapScale[0], frame.mapAt[1] + dz]};
  for (const t of [0, 3599.995, 3600, 170015.72]) {
    const a = wavePhases(frame, t), b = wavePhases(shifted, t);
    assert.equal(a.length, 4);
    for (const [i, band] of a.entries()) {
      const {x, y, z, w} = band;
      assert.ok(Math.abs(z) <= Math.PI * 2 && w > 0);
      close(Math.cos(x * dx + y * dz + z), Math.cos(b[i].z), 1e-8);
    }
  }
  const phases = wavePhases(frame, 3599.999), previous = phases.map(v => v.z);
  assert.equal(wavePhases(frame, 3600.001, phases), phases);
  assert.ok(phases.every((v, i) => Math.abs(Math.sin((v.z - previous[i]) / 2)) < .002));
  assert.notDeepEqual(wavePhases(frame, 0), wavePhases(frame, 3600));
});

test('coastal chop and hillside texture stay registered when a low camera changes frames', () => {
  const scale = [1.012, 1], origin = [12980000, -1695401];
  const first = surfaceUV({mapScale: scale, mapAt: origin});
  const slot = first.clone();
  const phase = t => [Math.sin(t * Math.PI * 2), Math.cos(t * Math.PI * 2)];
  for (const [x,z] of [[31200,-37400],[-43000,3820],[0,0]]) {
    const at = [origin[0]+x*scale[0], origin[1]+z*scale[1]];
    assert.equal(surfaceUV({mapScale: scale, mapAt: at},slot),slot);
    assert.ok(Math.abs(slot.z)<1 && Math.abs(slot.w)<1);
    const u=first.x*x+first.z, v=first.y*z+first.w;
    // The rotated short waves and the two vertical projections all
    // sample a repeating texture. Compare across positive and negative wraps.
    for(const [a,b] of [[3*u-4*v,3*slot.z-4*slot.w],[4*u+3*v,4*slot.z+3*slot.w],
      [3*u,3*slot.z],[4*v,4*slot.w]]) {
      phase(a).forEach((value,i)=>close(value,phase(b)[i],1e-9));
    }
  }
  assert.deepEqual(slot,first);
});

test('resolving a partial silhouette preserves the air path in an eight-bit target', () => {
  for (const samples of [1,2,4]) for (let hits=1;hits<=samples;hits++) {
    const resolve = b => Math.round(Math.round(b) * hits / samples);
    const coverage = resolve(COVERAGE_MAX);
    assert.equal(coverage / COVERAGE_MAX, hits / samples);
    for (let r=1; r<1e6; r*=1.031) {
      const d = Math.log2(r) / 20 * RANGE_STEPS;
      const hi = resolve(Math.floor(d) * 4);
      const lo = resolve(COVERAGE_MAX * (d - Math.floor(d)));
      const back = 2 ** (20 * (hi + lo / RANGE_STEPS) / coverage);
      assert.ok(Math.abs(back/r - 1) < .003, 'range error at '+r);
    }
  }
});

test('terrain and objects share a depth pass with separate coverage for exposed dry ground', async () => {
  const {createWorldGround}=await import('../src/world-ground.js');
  const terrain=createWorldGround();
  let released=false;
  try {
    const mask=terrain.landMask, shader={uniforms:{},vertexShader:'',fragmentShader:''};
    terrain.land.material.onBeforeCompile(shader);
    assert.equal(mask.allowOverride,false);
    assert.equal(mask.depthWrite,true);
    assert.equal(mask.depthTest,true);
    for (const name of ['wfHole','wfField','wfCoastShift','wfGrainMap','wfFieldBox'])
      assert.equal(mask.uniforms[name],shader.uniforms[name]);
    assert.match(mask.fragmentShader,/wfShore\.x > 0\.\) discard/);
    assert.match(mask.fragmentShader,/vec4\(0\.,0\.,0\.,1\.\)/);
    mask.addEventListener('dispose',()=>{released=true;});
  } finally { terrain.dispose(); }
  assert.ok(released);
});
