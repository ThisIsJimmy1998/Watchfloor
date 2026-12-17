// The look of the weather in the sensor's picture (weather-visuals.js, sensor-atmosphere.js): the conditions at a
// place, lightning and its thunder, the cloud the picture draws against the cloud the evidence rule samples, the
// sky as one thing whichever frame it is drawn in, and the wind on the sea. None of it is a rule: the rules are
// tested in rules.test.js and must not notice any of this.
import test from 'node:test';
import {CustomBlending, OneFactor, OneMinusSrcAlphaFactor, ZeroFactor} from 'three';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {world, still} from './helpers.js';
import {km, sunLocal} from '../src/geo.js';
import {cloudFraction, density} from '../src/weather-field.js';
import {conditions, coverOf, densityFor, steeringWind, tideAt, topOf, cycloneAt} from '../src/weather-visuals.js';
import {ALT, createAtmosphere, drawnCloud, skyField, sheetOf, needsOf, worldLayers, _test as air} from '../src/sensor-atmosphere.js';
import {evidenceShown, _test as sensor} from '../src/sensor-view.js';
import {frameFor, toLocal, toGeo, siteGroups} from '../src/world-frame.js';
import {setSeaWeather, worldSea} from '../src/target-water.js';
import {_test as ground} from '../src/world-ground.js';

vm.runInThisContext('var window = globalThis;' + readFileSync(new URL('../../watchfloor/web/geo.js', import.meta.url), 'utf8'));
const LAYERS = [[5200, .956, .292, .4], [8300, .616, .788, .33], [37000, .423, -.906, .27]];
const storm = {lat: 16.25, lon: 126.5}, RAD = Math.PI / 180;
const close = (a, b, tolerance, what) => assert.ok(Math.abs(a - b) <= tolerance, `${what || ''}: ${a} is not within ${tolerance} of ${b}`);
const pirOf = key => world.pirs.find(p => p.key === key);
// the drift of the evidence rule's tile, as sensor-view.js works it out (it is not exported: this is the same arithmetic)
const driftOf = (frame, t) => {
  const f = world.weather.flow, wrap = v => ((v % 1) + 1) % 1, x = -f.u * 111194.93 * Math.cos(frame.lat * RAD) / 3600 * t, z = f.v * 111194.93 / 3600 * t;
  return LAYERS.map(([size, c, sn]) => [wrap((c * x + sn * z) / size), wrap((-sn * x + c * z) / size)]);
};
// everything the picture's cloud is drawn from, at a point of a frame
const skyOver = (frame, centre, t, fixed = null) => ({frame, sheet: sheetOf(world, frame, t, LAYERS), sky: skyField(world, frame, centre, t, fixed),
  site: sensor.coverField(world, frame, centre, t, fixed ?? undefined), drift: driftOf(frame, t)});

test('weather follows local density and the watch sun, including a clear area in a typhoon watch', () => {
  const clear = conditions(world, world.pirs[0], 15900);
  assert.equal(clear.cover + clear.rain + clear.fog + clear.flash + clear.thunder, 0);
  const wet = conditions(world, world.pirs[1], 6060);
  assert.ok(wet.cover > .9 && wet.rain > 0 && wet.rain < 1 && wet.fog > 0);
  assert.equal(wet.cover, cloudFraction(world.weather, world.pirs[1].lat, world.pirs[1].lon, 6060 / 3600));
  assert.equal(wet.local, density(world.weather, world.pirs[1].lat, world.pirs[1].lon, 6060 / 3600));
  assert.ok(wet.sun.x > 0 && wet.daylight === 1);
  assert.deepEqual(wet.sun, sunLocal(world.pirs[1].lat, world.pirs[1].lon, Date.parse(world.epoch) + 6060000));
  const dusk = conditions(world, world.pirs[5], 33120);
  assert.ok(dusk.sun.x < 0 && dusk.daylight < 1 && dusk.daylight > 0 && dusk.fog > 0);
  assert.equal(conditions(world, world.pirs[5], 54000).daylight, 0);
  const gale = conditions(world, storm, 0);
  assert.ok(gale.wind.speed > 2 * wet.wind.speed && gale.wind.steady > gale.wind.baseSpeed + 10, 'the wind freshens under the cyclone');
  assert.equal(clear.wind.steady, clear.wind.baseSpeed, 'and is the steering wind where the sky is clear');
  // a picture drawn with a given share of sky has the rain that goes with that much cloud
  assert.equal(conditions(world, storm, 0, .3, true).rain, 0);
  assert.ok(conditions(world, world.pirs[0], 15900, 1, true).rain > .7);
  for (const c of [0, .1, .37, .5, .82, 1]) close(coverOf(densityFor(c)), c, 1e-9, 'cover and the density that gives it');
});

test('lightning is a place on the map: it precedes its thunder and replays after a seek with nothing queued', () => {
  const samples = Array.from({length: 120}, (_, i) => conditions(world, storm, i / 4));
  const first = samples.findIndex(w => w.flash > .1);
  assert.ok(first > 0 && samples[first].rain === 1 && samples[first].thunder === 0);
  const strike = samples[first].strike;
  assert.ok(km(storm, strike) < 120 && Math.abs(km(storm, strike) - samples[first].strikeKm) < 1e-9);
  assert.deepEqual(samples[first + 1].strike, strike, 'the strike stays put across the pulse');
  assert.ok(samples.findIndex(w => w.thunder > .1) > first + 4, 'thunder follows');
  conditions(world, storm, 81000);
  assert.deepEqual(conditions(world, storm, first / 4), samples[first]);
  // the same discharge seen from somewhere else near by is the same discharge
  const beside = conditions(world, {lat: storm.lat + .05, lon: storm.lon - .04}, first / 4);
  assert.deepEqual(beside.strike, strike); assert.equal(beside.flash, samples[first].flash);
  const other = {...world, weather: {...world.weather, noise_seed: 31415}};
  assert.notDeepEqual(conditions(other, storm, first / 4).strike, strike);
  // no convection, no lightning: a clear watch never flashes
  for (let t = 0; t < 300; t += 7) assert.equal(conditions(world, world.pirs[0], 15000 + t).flash, 0);
});

test('the cloud the picture draws is the cloud the evidence rule samples, at shallow and orbital angles', () => {
  const tile = sensor.clouds(), size = {width: 1920, height: 1153};
  let hidden = 0, open = 0;
  for (const [key, t, cover] of [['COMBATANTS', 7200, .53], ['SORTIE', 21600, null], ['RADARS', 58000, null], ['SUBS', 80000, .3]]) {
    const pir = pirOf(key), frame = frameFor(world, pir), site = toLocal(frame, pir);
    for (const elevation of [2, 9, 45, 89]) for (const azimuth of [0, 61, 207, 314]) {
      const view = {mode: 'EO', orbital: elevation > 25, azimuth, elevation, gsd: .5, at: {lat: pir.lat, lon: pir.lon}, extent: 40000, zoom: 1, dazzle: 0, jam: 0, scenes: []};
      if (cover != null) view.cover = cover;
      const slope = ALT / Math.tan(Math.max(4, elevation) * RAD), east = Math.sin(azimuth * RAD) * slope, south = -Math.cos(azimuth * RAD) * slope;
      const over = skyOver(frame, site, t, cover);
      for (let x = -1100; x <= 1100; x += 220) {
        const z = .43 * x, cx = site.x + x + east, cz = site.z + z + south, drawn = drawnCloud(tile, LAYERS, over, cx, cz);
        // the rule itself, asked about this one point
        // (asked of the exercise with every subject at its named site: this is about the sky over a place, and
        // the evidence of a subject under way is counted where the subject is, which is not this place)
        const shown = evidenceShown(still, view, t, size, pir, [{x, z, r: 0}]);
        assert.equal(drawn.weight, 0, 'this near a site the layout is the site\'s own');
        assert.equal(drawn.cover, over.site.at(cx, cz)); assert.equal(drawn.threshold, tile.threshold(over.site.at(cx, cz)));
        if (drawn.cover >= .012) assert.equal(drawn.value, tile.sample(cx, cz, over.drift));
        assert.equal(drawn.edge > .01, shown === 0, `${key} el ${elevation} az ${azimuth} x ${x}`);
        if (shown) open++; else hidden++;
      }
    }
  }
  assert.ok(hidden > 100 && open > 100, `both verdicts were met (${hidden} hidden, ${open} open)`);
});

test('the atmosphere projects the deck along the line of sight and is the same after a rewind', () => {
  const tile = sensor.clouds(), layer = createAtmosphere(tile, LAYERS), pir = pirOf('COMBATANTS'), frame = frameFor(world, pir), aim = toLocal(frame, pir);
  const spot = {x: aim.x, z: aim.z, radius: 3000, whole: true};
  const set = (t, look) => {
    const view = {mode: 'EO', orbital: true, azimuth: 207, elevation: 45, extent: 3600, ...look};
    return layer.update({world, frame, t, view, aim, spot, site: sensor.coverField(world, frame, spot, t, view.cover), drift: driftOf(frame, t),
      weather: conditions(world, pir, t, view.cover, view.cover != null), pixel: 3});
  };
  const state = () => JSON.stringify([layer.uniforms, layer.mesh.material.name], (k, v) => v?.isTexture ? v.image.data.join() : v);
  for (const elevation of [2, 9, 45, 89]) for (const azimuth of [0, 61, 207, 314]) {
    set(82351.75, {azimuth, elevation, cover: .53});
    const u = layer.uniforms, slope = ALT / Math.tan(Math.max(4, elevation) * RAD);
    close(u.offset.value.x, Math.sin(azimuth * RAD) * slope, 1e-9); close(u.offset.value.y, -Math.cos(azimuth * RAD) * slope, 1e-9);
  }
  set(46723.25, {cover: .5});
  const before = state();
  set(86210, {cover: .5}); assert.notEqual(state(), before);
  set(46723.25, {mode: 'IR', cover: .5}); assert.notEqual(state(), before);
  set(46723.25, {cover: .5}); assert.equal(state(), before, 'a seek away and back, and a change of sensor, leave no trace');
  // the shadow lies down-sun of the cloud, at the deck's height
  const sun = sunLocal(pir.lat, pir.lon, Date.parse(world.epoch) + 46723250), u = layer.uniforms;
  close(u.shadow.value.x, sun.x * ALT / Math.max(.12, sun.y), 1e-6); close(u.shadow.value.y, sun.z * ALT / Math.max(.12, sun.y), 1e-6);
  layer.dispose();
});

test('infrared keeps the mask without optical lightning, a clear sky draws only haze, night casts no cloud shadow', () => {
  const tile = sensor.clouds(), layer = createAtmosphere(tile, LAYERS), frame = frameFor(world, storm), aim = toLocal(frame, storm), spot = {x: aim.x, z: aim.z, radius: 20000, whole: true};
  const t = Array.from({length: 400}, (_, i) => i / 4).find(t => conditions(world, storm, t).flash > .3);
  const weather = conditions(world, storm, t), site = sensor.coverField(world, frame, spot, t), drift = driftOf(frame, t);
  for (const mode of ['EO', 'IR', 'EO']) {
    const made = layer.update({world, frame, t, view: {mode, orbital: true, azimuth: 45, elevation: 60, extent: 40000}, aim, spot, site, drift, weather, pixel: 28});
    assert.equal(made.needs.thermal, mode === 'IR'); assert.equal(/#define THERMAL/.test(layer.mesh.material.fragmentShader), mode === 'IR');
    assert.equal(layer.uniforms.flash.value, mode === 'IR' ? 0 : weather.flash);
    assert.equal(made.needs.shadow, mode === 'EO'); assert.equal(made.needs.rain, true); assert.equal(made.needs.clear, false);
    assert.equal(made.needs.pattern, 1, 'far from any site the layout is the world\'s');
    assert.match(layer.mesh.material.fragmentShader, /#define PATTERN 1/);
  }
  assert.equal(layer.update({world, frame, t, view: {mode: 'EO', orbital: true, azimuth: 45, elevation: 60, extent: 40000}, aim, spot, site, drift, weather, flashes: false, pixel: 28}).needs.rain, true);
  assert.equal(layer.uniforms.flash.value, 0, 'and reduced motion leaves the flash out');
  // a clear day over a site
  const pir = world.pirs[0], home = frameFor(world, pir), at = toLocal(home, pir), here = {x: at.x, z: at.z, radius: 3000, whole: true}, calm = conditions(world, pir, 15900);
  const made = layer.update({world, frame: home, t: 15900, view: {mode: 'EO', orbital: true, azimuth: 200, elevation: 62, extent: 3600}, aim: at, spot: here, site: sensor.coverField(world, home, here, 15900), drift: driftOf(home, 15900), weather: calm, pixel: 3});
  assert.equal(made.needs.clear, true); assert.match(layer.mesh.material.fragmentShader, /#define CLEAR/);
  const night = layer.update({world, frame: home, t: 54000, view: {mode: 'EO', orbital: true, azimuth: 200, elevation: 62, extent: 3600, cover: .5}, aim: at, spot: here, site: sensor.coverField(world, home, here, 54000, .5), drift: driftOf(home, 54000), weather: conditions(world, pir, 54000, .5, true), pixel: 3});
  assert.equal(night.needs.shadow, false); assert.equal(night.needs.pattern, 0, 'on a site the layout is the site\'s own');
  // the mask is read from the tile itself, never from its coarser levels: what is half opaque is what the rule calls hidden
  assert.match(layer.mesh.material.fragmentShader, /float patternOwn\(vec2 p\) \{ return [^;]*texture2D\(tile,/);
  assert.match(layer.mesh.material.fragmentShader, /float d = cover < \.012 \? MEAN : pattern\(cloud, sheet\.xy, sheet\.z, sky\.g\)/);
  assert.match(layer.mesh.material.fragmentShader, /opacity = smoothstep\(-\.052, \.052, boundary \+ erosion\)/);
  layer.dispose();
});

test('far from every site the sky is laid out on the Earth: the same cloud whichever frame the picture is drawn in', () => {
  const tile = sensor.clouds(), t = 30000;
  // a place in open water where two lattice frames meet, and the two frames either side of it
  for (const place of [{lat: 12.25, lon: 115.2}, {lat: 17.26, lon: 126.74}, {lat: -41.3, lon: 152.25}, {lat: 63.2, lon: -27.75}]) {
    const a = frameFor(world, {lat: place.lat - .01, lon: place.lon - .01}), b = frameFor(world, {lat: place.lat + .01, lon: place.lon + .01});
    assert.notEqual(a.id, b.id, 'two frames');
    let worst = 0, worstCover = 0;
    for (let i = 0; i < 40; i++) {
      const p = {lat: place.lat + .2 * Math.sin(i * 1.7), lon: place.lon + .2 * Math.cos(i * 2.3)};
      const pa = toLocal(a, p), pb = toLocal(b, p), da = drawnCloud(tile, LAYERS, skyOver(a, pa, t), pa.x, pa.z), db = drawnCloud(tile, LAYERS, skyOver(b, pb, t), pb.x, pb.z);
      assert.equal(da.weight, 1); assert.equal(db.weight, 1);
      worstCover = Math.max(worstCover, Math.abs(da.cover - db.cover));
      if (da.cover >= .012 && db.cover >= .012) worst = Math.max(worst, Math.abs(da.value - db.value));
    }
    // (the tile's value changes by about .004 over ten metres at its steepest: the two frames place a cloud within a few metres)
    assert.ok(worst < .004, `the tile's value in two frames differs by at most ${worst} at ${place.lat}, ${place.lon}`);
    assert.ok(worstCover < 1e-4, `and the cover by ${worstCover}`);
  }
  // the cover out there is the field's own at the very point; the rules' cloud fraction is that averaged over a
  // neighbourhood, and across a cyclone the two are never far apart (its very centre is left out: its arms all meet there)
  const eye = world.weather.systems[0], hours = t / 3600, centre = {lat: eye.lat0 + eye.dlat * hours, lon: eye.lon0 + eye.dlon * hours};
  let apart = 0, worst = 0, met = new Set();
  for (let i = 0; i < 240; i++) {
    const p = toGeo(centre, (60000 + 1900 * i) * Math.cos(i * 2.399), (60000 + 1900 * i) * Math.sin(i * 2.399)), frame = frameFor(world, p);
    if (!/^open:/.test(frame.id)) continue;
    const at = toLocal(frame, p), drawn = drawnCloud(tile, LAYERS, skyOver(frame, at, t), at.x, at.z);
    worst = Math.max(worst, Math.abs(drawn.density - density(world.weather, p.lat, p.lon, hours)));
    close(drawn.cover, coverOf(drawn.density), 1e-12);
    apart = Math.max(apart, Math.abs(drawn.cover - cloudFraction(world.weather, p.lat, p.lon, hours)));
    met.add(drawn.cover < .1 ? 'clear' : drawn.cover > .9 ? 'overcast' : 'broken');
  }
  assert.ok(worst < .06, `the lattice holds the field to ${worst}`);
  assert.ok(apart < .2, `the sky at a point is within ${apart} of the rules' area average`);
  assert.equal(met.size, 3, 'clear lanes, broken cloud and solid overcast were all met');
});

test('the sky changes over from a site\'s own layout to the world\'s between forty and a hundred kilometres out, with no step', () => {
  const tile = sensor.clouds(), pir = pirOf('RADARS'), frame = frameFor(world, pir), t = 20000, site = toLocal(frame, pir);
  let last = null, steps = 0;
  for (let d = 0; d <= 140000; d += 250) {
    const x = site.x + d * .8, z = site.z - d * .6, c = drawnCloud(tile, LAYERS, skyOver(frame, {x, z}, t), x, z);
    if (d < 30000) assert.equal(c.weight, 0);
    if (d > air.FAR + 12000) assert.equal(c.weight, 1);
    if (last) { assert.ok(Math.abs(c.weight - last.weight) < .02); assert.ok(Math.abs(c.cover - last.cover) < .05, `cover steps by ${Math.abs(c.cover - last.cover)} at ${d} m`); if (c.cover >= .012 && last.cover >= .012 && Math.abs(c.value - last.value) > .2) steps++; }
    last = c;
  }
  assert.equal(steps, 0, 'the tile\'s value never jumps');
  // where the site frame hands over to an open one (150 km from the site) the two draw the same sky
  const out = toGeo(frame, site.x + 151000, site.z), open = frameFor(world, out), a = toLocal(frame, out), b = toLocal(open, out);
  assert.match(open.id, /^open:/);
  const da = drawnCloud(tile, LAYERS, skyOver(frame, a, t), a.x, a.z), db = drawnCloud(tile, LAYERS, skyOver(open, b, t), b.x, b.z);
  assert.equal(da.weight, 1); close(da.cover, db.cover, 1e-4); if (da.cover >= .012) close(da.value, db.value, .02, 'the same cloud from either frame');
});

test('the fine cloud rides the steering wind, and its layout closes on itself round the Earth', () => {
  const tile = sensor.clouds(), t = 40000, dt = 900, place = {lat: 12.03, lon: 115.21}, frame = frameFor(world, place), f = world.weather.flow;
  // a quarter of an hour on, the tile that was over a place is over the place the wind has carried it to
  const then = sheetOf(world, frame, t, LAYERS), later = sheetOf(world, frame, t + dt, LAYERS), layers = worldLayers(LAYERS);
  const east = air.RK * f.u * RAD * dt / 3600, north = 6371008.8 * f.v * RAD * dt / 3600;
  layers.forEach((l, i) => {
    const wrap = v => v - Math.round(v), du = (l.a * -east + l.b * north) / air.ROUND, dv = (-l.b * -east + l.a * north) / air.ROUND;
    close(wrap(later.origin[i][0] - then.origin[i][0] - du), 0, 1e-9); close(wrap(later.origin[i][1] - then.origin[i][1] - dv), 0, 1e-9);
  });
  const wind = steeringWind(world.weather, 15);
  close(wind.x, east / dt, 1e-2, 'the wind\'s own speed east at the latitude the sheet is true at'); close(wind.z, -north / dt, 1e-2);
  // whole numbers of the tile go round the globe at every size, and at an eighth of that for the octaves toward the poles
  for (const l of layers) { assert.equal(Math.abs(l.a) % 8, 0); assert.equal(Math.abs(l.b) % 8, 0); }
  LAYERS.forEach(([size, c, sn], i) => { close(air.ROUND / Math.hypot(layers[i].a, layers[i].b), size, size * .005, 'the size it was'); close(Math.atan2(layers[i].b, layers[i].a), Math.atan2(sn, c), .005, 'and its turn'); });
  // so the same place reached from either side of the antimeridian is under the same cloud
  const west = frameFor(world, {lat: 20.2, lon: 179.9}), eastSide = frameFor(world, {lat: 20.2, lon: -179.9});
  for (const lon of [179.97, -179.96, 180]) {
    const p = {lat: 20.3, lon}, pa = toLocal(west, p), pb = toLocal(eastSide, p);
    const da = drawnCloud(tile, LAYERS, skyOver(west, pa, t), pa.x, pa.z), db = drawnCloud(tile, LAYERS, skyOver(eastSide, pb, t), pb.x, pb.z);
    close(da.cover, db.cover, 1e-6, 'cover across the antimeridian'); if (da.cover >= .012 && db.cover >= .012) close(da.value, db.value, .004, 'cloud across the antimeridian');
  }
});

test('toward the poles the tile is laid larger as the sheet stretches, an octave at a time', () => {
  const at = lat => sheetOf(world, frameFor(world, {lat, lon: 10.2}), 0, LAYERS);
  assert.equal(at(12).octave, 0); assert.equal(at(40).octave, 0); assert.equal(at(65).octave, 1); assert.equal(at(80).octave, 2);
  for (const lat of [0, 20, 45, 61, 70, 80]) {
    // metres of true ground across the finest tile where it is drawn: within a factor of two of 5.2 km everywhere
    const s = at(lat), across = 5200 * s.scale * Math.cos(Math.round(lat * 2) / 2 * RAD) / air.K0;
    assert.ok(across > 2600 && across < 10400, `${across} m at ${lat}`);
  }
});

test('the wind of the watch is on the sea: the open theatre runs before it, a scene keeps its charted wind and freshens', () => {
  const calm = conditions(world, world.pirs[0], 15900), gale = conditions(world, storm, 0);
  const open = ground.seaAt({x: 0, z: 0}, [], calm), rough = ground.seaAt({x: 0, z: 0}, [], gale), still = ground.seaAt({x: 0, z: 0}, []);
  close(open.wind.from, world.weather.flow.from_deg, 5, 'the sea runs before the weather\'s wind');
  close(open.wind.speed, calm.wind.baseSpeed, 1e-9);
  assert.ok(rough.wind.speed > open.wind.speed + 10 && rough.swell.height > 2 * open.swell.height, 'and is far rougher under the cyclone');
  assert.deepEqual(still.wind, {from: 50, speed: 6.5}, 'with no weather it is the sea it was');
  // the shared uniform every sea reads: gusts and rain change it, the wave phases do not move
  const sea = worldSea({}), u = sea.uniforms.wfWeather.value;
  setSeaWeather(); assert.deepEqual(u.toArray(), [1, 0, 0, 0]);
  setSeaWeather({gust: .1, rain: .7, tide: -.3}); close(u.x, 1.16, 1e-6); close(u.y, .7, 1e-9); close(u.z, -.3, 1e-9);
  setSeaWeather({gust: 9}); assert.equal(u.x, 1.6);
  setSeaWeather();
  sea.mesh.geometry.dispose(); sea.mesh.material.dispose();
});

test('local mixed tides have two unequal highs a day and stay within half a metre of mean level', () => {
  const place = {lat: 15, lon: 112}, levels = Array.from({length: 145}, (_, i) => tideAt(place, 42, i * 600));
  const peaks = levels.filter((h, i) => h > levels[i - 1] && h > levels[i + 1]);
  assert.equal(peaks.length, 2);
  assert.ok(Math.abs(peaks[0] - peaks[1]) > .01);
  assert.ok(Math.min(...levels) > -.5 && Math.max(...levels) < .5);
  assert.notEqual(levels[0], tideAt(place, 93, 0));
  assert.notEqual(levels[0], tideAt({lat: 20, lon: 109}, 42, 0));
});

test('the shader a picture is given is the cheapest that draws it', () => {
  const tile = sensor.clouds(), pir = pirOf('RADARS'), frame = frameFor(world, pir), site = toLocal(frame, pir), t = 20000;
  const needs = (x, z, reach, fixed = null) => { const spot = {x, z}; const s = skyOver(frame, spot, t, fixed); return needsOf(world, frame, spot, reach, s.sky, s.site, s.sheet); };
  assert.equal(needs(site.x, site.z, 15000).pattern, 0, 'on the site: its own layout alone');
  assert.equal(needs(site.x + 60000, site.z, 15000).pattern, 2, 'in the changeover: both');
  assert.equal(needs(site.x + 135000, site.z, 15000).pattern, 1, 'beyond it: the world\'s alone');
  assert.equal(needs(site.x, site.z, 15000, 0).clear, true); assert.equal(needs(site.x, site.z, 15000, .4).clear, false);
  assert.equal(needs(site.x, site.z, 15000, .4).rain, false); assert.equal(needs(site.x, site.z, 15000, 1).rain, true);
});

// ---------------------------------------------------------------- the top of the deck, seen from orbit
test('the cloud top stands as high as the weather says: deck, showers, deep convection, a cyclone\'s canopy and wall', () => {
  const wx = world.weather, none = {...wx, systems: []};
  // by density alone it only rises
  let last = -1;
  for (let d = 0; d <= 1.0001; d += .05) { const h = topOf(none, 15, 115, 3, d); assert.ok(h >= last && h >= 0 && h <= 1); last = h; }
  assert.ok(topOf(none, 15, 115, 3, .5) < .3 && topOf(none, 15, 115, 3, .75) > .35 && topOf(none, 15, 115, 3, 1) > .7, 'a layer is low, showers stand over it, deep convection over them');
  // the cyclone: a canopy higher than any plain convection, tallest in a ring round the eye, low in the eye itself
  const hours = 5, eye = cycloneAt(wx, hours), at = km => topOf(wx, eye.lat, eye.lon + km / (111.2 * Math.cos(eye.lat * RAD)), hours);
  assert.deepEqual([eye.lat, eye.lon, eye.km], [wx.systems[0].lat0 + wx.systems[0].dlat * hours, wx.systems[0].lon0 + wx.systems[0].dlon * hours, wx.systems[0].r_km]);
  assert.ok(at(46) > at(150) && at(46) > topOf(none, 15, 115, 3, 1) && at(0) < .3, `eye ${at(0)}, wall ${at(46)}, canopy ${at(150)}`);
  assert.equal(cycloneAt(none, hours), null);
  // a front's cloud lies in ropes along its line: across it the top rises and falls, along it it does not
  const front = {kind: 'front', lat0: 15, lon0: 115, dlat: 0, dlon: 0, rot: 0, len_km: 900, wid_km: 150, bend: 0, peak: 1, t0: -97, t1: 103}, lined = {...wx, systems: [front]};
  const across = [0, 17, 34].map(km => topOf(lined, 15 + km / 111.2, 115, 3, .7)), along = [0, 17, 34].map(km => topOf(lined, 15, 115 + km / (111.2 * Math.cos(15 * RAD)), 3, .7));
  assert.ok(across[0] - across[1] > .08 && Math.abs(across[0] - across[2]) < .02, `ropes thirty-four kilometres apart (${across})`);
  assert.ok(Math.abs(along[0] - along[1]) < 1e-9 && Math.abs(along[0] - along[2]) < 1e-9);
  // and it is on the lattice the picture reads, beside the density it was worked out from
  const frame = frameFor(world, eye), spot = toLocal(frame, eye), sky = skyField(world, frame, spot, hours * 3600), v = sky.values, o = (20 * sky.n + 31) * 4;
  const lat = frame.lat + sky.box[1] + 20.5 * sky.box[3] / sky.n, lon = frame.lon + sky.box[0] + 31.5 * sky.box[2] / sky.n;
  close(v[o + 3], topOf(wx, lat, lon, hours), 1e-6, 'the lattice\'s top'); close(v[o], density(wx, lat, lon, hours), 1e-6);
  // a picture drawn with one share of sky has the top that goes with that much cloud, and no cyclone
  const flat = skyField(world, frame, spot, hours * 3600, .5).values;
  close(flat[3], topOf(wx, 0, 0, 0, densityFor(.5), []), 1e-6); assert.equal(new Set(flat.filter((x, i) => i % 4 === 3)).size, 1);
});

test('the deck\'s cells, rough and masses ride the wind, each tile laid in the wind\'s frame', () => {
  const t = 40000, dt = 900, frame = frameFor(world, {lat: 12.03, lon: 115.21}), f = world.weather.flow;
  const then = sheetOf(world, frame, t, LAYERS), later = sheetOf(world, frame, t + dt, LAYERS), wrapped = v => v - Math.round(v);
  const east = air.RK * f.u * RAD * dt / 3600, north = 6371008.8 * f.v * RAD * dt / 3600, [wx, wz] = then.windWay;
  // the pattern has moved (east, north) metres: a point that rides it keeps its place in every tile
  const moved = {across: -wz * -east + wx * north, along: wx * -east + wz * north};
  close(Math.hypot(wx, wz), 1, 1e-12); close(wx * -wz + wz * wx, 0, 1e-12);
  const turn = (x, z) => [.8 * x - .6 * z, .6 * x + .8 * z], back = (x, z) => [.8 * x + .6 * z, -.6 * x + .8 * z];
  const expect = [[moved.across / air.CELL[0], moved.along / air.CELL[1]], turn(moved.across / air.MASS, moved.along / (1.5 * air.MASS)), turn(moved.across / air.FINE_CELL, moved.along / air.FINE_CELL), back(moved.across / air.ROUGH, moved.along / air.ROUGH)];
  assert.equal(then.cells.length, 4);
  expect.forEach(([du, dv], i) => { close(wrapped(later.cells[i][0] - then.cells[i][0] - du), 0, 1e-9, 'tile ' + i); close(wrapped(later.cells[i][1] - then.cells[i][1] - dv), 0, 1e-9, 'tile ' + i); });
  // and the same instant asked twice is the same sheet
  assert.deepEqual(sheetOf(world, frame, t, LAYERS), then);
  // the same place in two frames is at the same point of every tile (so no cell jumps when the world changes frame)
  const place = {lat: 12.25, lon: 115.2}, a = frameFor(world, {lat: 12.24, lon: 115.19}), b = frameFor(world, {lat: 12.26, lon: 115.21});
  assert.notEqual(a.id, b.id);
  const at = fr => { const s = sheetOf(world, fr, t, LAYERS), p = toLocal(fr, place), q = air.placeOf(fr, p.x, p.z);
    const X = air.RK * q.dlon, Z = -air.RK * (air.merc(q.lat) - air.merc(fr.lat * RAD)), [ax, az] = s.windWay, u = -az * X + ax * Z, w = ax * X + az * Z;
    return [u / air.CELL[0] + s.cells[0][0], w / air.CELL[1] + s.cells[0][1]]; };
  const pa = at(a), pb = at(b);
  close(wrapped(pa[0] - pb[0]), 0, 3e-4, 'cells across the wind'); close(wrapped(pa[1] - pb[1]), 0, 3e-4, 'cells along it');
});

test('a wide picture is given the top\'s own relief and its shadows, a close one a cloud\'s own outline; lightning calms at speed', () => {
  const tile = sensor.clouds(), layer = createAtmosphere(tile, LAYERS), hours = 5, eye = cycloneAt(world.weather, hours);
  const needs = (at, pixel, radius, t, more = {}) => { const frame = frameFor(world, at), aim = toLocal(frame, at), spot = {x: aim.x, z: aim.z, radius, whole: true};
    const view = {mode: 'EO', orbital: true, azimuth: 200, elevation: 62, extent: 40000, ...more};
    return layer.update({world, frame, t, view, aim, spot, site: sensor.coverField(world, frame, spot, t, view.cover), drift: driftOf(frame, t), weather: conditions(world, at, t, view.cover, view.cover != null), pixel}).needs; };
  const inCanopy = {lat: eye.lat, lon: eye.lon + 1.1}, inArms = {lat: eye.lat, lon: eye.lon + 3}, far = world.pirs[0];
  const noon = hours * 3600;
  let n = needs(inCanopy, 28, 25000, noon);
  // A plan view must not reproduce the silhouettes of structures in
  // an opaque cloud. Only unoccluded ground keeps its contact strength.
  const m = layer.mesh.material;
  assert.deepEqual([m.blending, m.blendSrc, m.blendDst, m.blendSrcAlpha, m.blendDstAlpha],
    [CustomBlending, OneFactor, OneMinusSrcAlphaFactor, ZeroFactor, OneMinusSrcAlphaFactor]);
  assert.deepEqual([n.near, n.wide, n.cyclone, n.detail], [false, true, 2, 1]);
  assert.match(layer.mesh.material.fragmentShader, /#define CYCLONE 2/); assert.match(layer.mesh.material.fragmentShader, /#define WIDE/); assert.doesNotMatch(layer.mesh.material.fragmentShader, /#define NEAR/);
  close(layer.uniforms.storm.value.z, eye.km * 1000, 1e-3); close(Math.hypot(layer.uniforms.storm.value.x, layer.uniforms.storm.value.y), km(frameFor(world, inCanopy), eye) * 1000, 2);
  assert.equal(needs(inArms, 28, 25000, noon).cyclone, 1); assert.equal(needs(far, 28, 25000, noon).cyclone, 0);
  assert.equal(needs({lat: eye.lat, lon: eye.lon + .3}, 28, 25000, noon).cyclone, 1, 'about the eye the cells are a layer\'s as well');
  assert.equal(needs(inCanopy, 28, 25000, noon, {cover: .9}).cyclone, 0, 'a picture drawn with one share of sky has no cyclone in it');
  n = needs(inCanopy, 3, 2500, noon);
  assert.deepEqual([n.near, n.wide, n.raking, n.bank2, n.detail], [true, false, false, false, 3]);
  n = needs(inCanopy, 16, 14000, noon);
  assert.deepEqual([n.near, n.wide, n.bank2], [true, true, true], 'between the two a picture has both');
  // a low sun rakes a wide picture; an aircraft's oblique look is always close
  const sunAt = t => conditions(world, inCanopy, t).sun, dusk = [...Array(48)].map((_, i) => i * 1800).find(t => { const s = sunAt(t); return s.y > .1 && s.y < .3; });
  assert.equal(needs(inCanopy, 28, 25000, dusk).raking, true); assert.equal(needs(inCanopy, 28, 25000, noon).raking, sunAt(noon).y / Math.hypot(sunAt(noon).x, sunAt(noon).z) < .6);
  n = needs(inCanopy, 28, 25000, dusk, {orbital: false, elevation: 30});
  assert.deepEqual([n.near, n.wide, n.raking, n.slant], [true, false, false, true]);
  // every one of those shaders reads the mask from the tile itself
  for (const m of [layer.mesh.material]) assert.match(m.fragmentShader, /float d = cover < \.012 \? MEAN : pattern\(cloud, sheet\.xy, sheet\.z, sky\.g\)/);
  // lightning: full at the watch's own pace and when a time is asked twice, gone when the watch is run fast
  assert.equal(layer.calm(100, 0), 1); assert.equal(layer.calm(101, 1000), 1, 'one second of watch in one of the clock');
  assert.equal(layer.calm(131, 2000), 0, 'thirty in one'); assert.equal(layer.calm(131, 2500), 1, 'held');
  assert.ok(layer.calm(135, 3000) > 0 && layer.calm(139, 3500) < 1, 'between four and twelve times it fades');
  layer.dispose();
});
