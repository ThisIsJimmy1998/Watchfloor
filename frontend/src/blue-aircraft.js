// Blue's aircraft as they stand in the world, at true size, and the ground equipment about them.
//
// The models are the Hangar's (gallery-aircraft.js), which are the detailed ones: each is turned into one mesh of
// the scenes' own kind (target-core.js kit: every vertex carries its colour, its radar return and its infrared
// brightness, so the three sensors read it as they read everything else) and scaled from the Hangar's arbitrary
// units to the type's real span. That is twenty to thirty thousand triangles an aircraft, made once for each type
// the first time one is in a picture and shared by every copy; a base holds four at most.
//
// What moves is kept apart from the airframe so that it can: the undercarriage (the Hangar's own legs on the Reaper
// and the two flying wings, plain legs made here for the Global Hawk and the Triton, whose Hangar models have none)
// is shown on the ground and low in the air and gone once the aircraft has climbed away; the Reaper's propeller
// turns while its engine runs; the navigation lights and the red beacon burn while the engine runs; and an
// infrared camera sees the engine's heat while it runs and for a while after.
//
// Everything is in metres: x forward along the nose, z to starboard, y up from the pavement the wheels stand on.
import {CURVE} from './earth-curve.js';
import * as THREE from 'three';
import {kit, kitMesh, tone, C, M, look} from './target-core.js';
import {sunElevation} from './geo.js';
import {blueMiniature} from './blue-art.js';
import {AIRFRAMES} from './blue-bases.js';

const STYLE = {MQ9: 'cloud', MQ4: 'mist', RQ4: 'dusk', RQ170: 'graphite', RQ180: 'pearl'};
// Radar and infrared: a conventional airframe is a strong return; the two low-observable wings are nearly none.
const TONES = {MQ9: [.9, .6], MQ4: [.9, .6], RQ4: [.9, .6], RQ170: [.07, .52], RQ180: [.05, .52]};
// Where the wheels are on the types whose Hangar model has none: [metres ahead of the middle, metres out from the
// centreline, height of the leg]. The Reaper's own model stands on its undercarriage already.
const GEAR = {MQ4: {nose: 4.6, main: -.9, track: 3.2, leg: 1.25}, RQ4: {nose: 4.6, main: -.9, track: 3.2, leg: 1.25}};
// Where the engine's heat shows, in the aircraft's own metres from its tail and its lowest skin: [ahead of the tail,
// above the wheels, length, breadth, how warm an infrared camera finds it]. A turboprop's cowling and exhaust are
// plain to see; a turbofan in a pod on the spine likewise; the two flying wings bury theirs and shield the exhaust.
const HEAT = {MQ9: [1.5, 1.45, 2.6, .9, .97], MQ4: [3.4, 2.75, 4.6, 1.5, .95], RQ4: [3.4, 2.75, 4.6, 1.5, .95], RQ170: [.9, 1.5, 1.4, 1.0, .72], RQ180: [1.6, 2.0, 2.2, 2.4, .7]};
// Lamp centres in model coordinates, at the actual wingtips, tail and spine.
const LAMPS = {
  MQ9: [[.05, 2.43, 10], [-5.86, 2.13, 0], [.2, 2, 0]],
  MQ4: [[-.9, 2.9, 19.95], [-7.2, 3.5, 0], [.2, 3.08, 0]],
  RQ4: [[-.85, 2.8, 19.95], [-7.2, 3.3, 0], [.2, 2.98, 0]],
  RQ170: [[-1.74, 1.15, 5.8], [-2.21, 1.15, 0], [.1, 1.86, 0]],
  RQ180: [[-6, 2.41, 20], [-6.8, 2.38, 19.9], [.2, 2.98, 0]],
};

const tyre = tone(0x1f2226, .32, .51), alloy = tone(0xb9bec2, .9, .55), steelHub = tone(0x59616b, .8, .54);
export function aircraftWheel(k, x, z, r, width) {
  const profile = [[.52, -.42], [.83, -.5], [.96, -.39], [1, -.23], [1, .23], [.96, .39], [.83, .5], [.52, .42]];
  const points = profile.map(([a, b]) => new THREE.Vector2(r*a, width*b));
  k.part(new THREE.LatheGeometry(points, 16).rotateX(Math.PI / 2).translate(x, r, z), tyre);
  for (const [radius, depth, paint] of [[r * .57, width * .89, alloy], [r * .42, width * .91, steelHub], [r * .18, width, alloy]]) {
    k.part(new THREE.CylinderGeometry(radius, radius, depth, 12).rotateX(Math.PI / 2).translate(x, r, z), paint);
  }
}
export function aircraftStrut(k, from, to, radius, paint = alloy) {
  const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to), v = b.clone().sub(a);
  const rod = new THREE.CylinderGeometry(radius, radius, v.length(), 8);
  rod.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()));
  k.part(rod.translate(...a.lerp(b, .5).toArray()), paint);
}

const made = new Map();
// The geometry of one type: the airframe, and its undercarriage where that is separate. `nose` is how far ahead of
// the model's middle its foremost point is, `sits` how high its lowest skin is above the pavement.
export function blueModel(type) {
  if (made.has(type)) return made.get(type);
  // (the Hangar's standing pose: the Reaper and the two flying wings on their own undercarriage)
  const source = blueMiniature(STYLE[type] || 'cloud', 'studio'), spec = AIRFRAMES[type] || AIRFRAMES.MQ9, [sar, ir] = TONES[type] || TONES.MQ9;
  source.updateMatrixWorld(true);
  const box = new THREE.Box3(), frame = new THREE.Box3(), parts = [], legs = [], blades = [];
  source.traverse(o => {
    if (!o.isMesh) return;
    if (o.name === 'spinning-art') { blades.push(o); return; }
    if (o.material.transparent) return;
    if (o.name === 'display-wheels') legs.push(o); else { parts.push(o); frame.union(new THREE.Box3().setFromObject(o)); }
    box.union(new THREE.Box3().setFromObject(o));
  });
  const scale = spec.span / (frame.max.x - frame.min.x), leg = GEAR[type]?.leg || 0, mid = (frame.max.z + frame.min.z) / 2;
  // the Hangar's axes (nose along +z, port on +x) to the world's (nose along +x, starboard on +z), on its wheels
  const turn = new THREE.Matrix4().set(0, 0, scale, -mid * scale, 0, scale, 0, -box.min.y * scale + leg, -scale, 0, 0, 0, 0, 0, 0, 1);
  const v = new THREE.Vector3(), n = new THREE.Vector3(), nm = new THREE.Matrix3();
  // some of the Hangar's meshes as one geometry of the scenes' kind, in the world's axes; `about` is taken off every point
  const gather = (meshes, about = null) => {
    const position = [], normal = [], color = [], tones = [];
    for (const mesh of meshes) {
      const g = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry, m = new THREE.Matrix4().multiplyMatrices(turn, mesh.matrixWorld);
      nm.getNormalMatrix(m);
      const p = g.attributes.position, q = g.attributes.normal, c = g.attributes.color;
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i).applyMatrix4(m); if (about) v.sub(about); position.push(v.x, v.y, v.z);
        n.fromBufferAttribute(q, i).applyMatrix3(nm).normalize(); normal.push(n.x, n.y, n.z);
        color.push(c ? c.getX(i) : .7, c ? c.getY(i) : .7, c ? c.getZ(i) : .7); tones.push(sar, ir);
      }
      if (g !== mesh.geometry) g.dispose();
    }
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.Float32BufferAttribute(position, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
    out.setAttribute('color', new THREE.Float32BufferAttribute(color, 3)); out.setAttribute('tone', new THREE.Float32BufferAttribute(tones, 2));
    out.computeBoundingSphere(); out.computeBoundingBox(); out.userData.shared = true;
    return out;
  };
  const body = gather(parts), position = body.attributes.position.array;
  // the propeller, about its own hub: it is turned about the aircraft's long axis
  let prop = null, hub = null;
  if (blades.length) { hub = new THREE.Vector3().setFromMatrixPosition(blades[0].matrixWorld).applyMatrix4(turn); prop = gather(blades, hub); }
  let gear = legs.length ? gather(legs) : null;
  source.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose?.(); } });
  if (GEAR[type]) {
    const k = kit(), w = GEAR[type];
    for (const [x, z] of [[w.nose, 0], [w.main, -w.track / 2], [w.main, w.track / 2]]) {
      const r = z ? .42 : .32, high = [x + .1, z ? 2.08 : 2.12, z * .86];
      aircraftStrut(k, high, [x, r, z], .075);
      aircraftStrut(k, [x + .57, high[1] - .14, z * .85], [x, r + .31, z], .045);
      for (const offset of z ? [Math.sign(z) * .14] : [-.16, .16]) aircraftWheel(k, x, z + offset, r, z ? .32 : .21);
    }
    gear = k.geometry();
  }
  const out = {body, gear, prop, hub, span: spec.span, length: (frame.max.z - frame.min.z) * scale, nose: (frame.max.z - mid) * scale, sits: leg, triangles: position.length / 9};
  made.set(type, out);
  return out;
}

// The lights of an aircraft: points, as an airfield's lamps are (a radar sees none; an infrared camera a faint warm dot).
const lightVertex = `attribute vec3 color; attribute float size; varying vec3 vColor; varying float vSize;
uniform float uNight; uniform vec3 wfCurve; vec4 wfCurved(vec4 w){ vec2 o = w.xz - wfCurve.xy; w.y -= wfCurve.z * dot(o, o); return w; }
void main(){ vec4 mv = viewMatrix * wfCurved(modelMatrix * vec4(position, 1.)); gl_Position = projectionMatrix * mv; float px = size * projectionMatrix[1][1] * 420. / max(1., -mv.z); vColor = color; vSize = px; gl_PointSize = clamp(px, 2., mix(10., 22., uNight)); }`;
const lightFragment = `uniform float uNight; uniform float wfSensor; varying vec3 vColor; varying float vSize;
void main(){ float d = length(gl_PointCoord - .5) * 2.; float a = 1. - smoothstep(.06, 1., d); if (wfSensor > .5 && wfSensor < 1.5) discard;
  gl_FragColor = vec4(wfSensor > 1.5 ? vec3(.8) : vColor, a * (wfSensor > 1.5 ? .25 : mix(.27, 1., uNight)) * clamp(vSize / 2., .5, 1.)); }`;
// Whether an aircraft's engine is running in the state it is drawn in: not while it stands on its parking place.
const running = a => !a.ground || !(a.phase === 'parked' || a.phase === 'shutdown' || a.phase === 'lost');

// Both the Hangar and passing aircraft use the same sun, strobe pattern and sensor shader.
const epochOf = new WeakMap();
export function aircraftLights([x, y, z], tail, beacon) {
  const at = new Float32Array([x, y, -z, x, y, z, ...tail, ...beacon, x, y + .05, -z, x, y + .05, z]);
  const colour = new Float32Array([1, .12, .1, .15, 1, .4, 1, 1, .95, 1, .1, .08, 1, 1, 1, 1, 1, 1]);
  const size = new Float32Array([1.1, 1.1, 1, 1.8, 1.7, 1.7]);
  const lg = new THREE.BufferGeometry();
  lg.setAttribute('position', new THREE.BufferAttribute(at, 3)); lg.setAttribute('color', new THREE.BufferAttribute(colour, 3)); lg.setAttribute('size', new THREE.BufferAttribute(size, 1));
  const night = {value: 0}, lights = new THREE.Points(lg, new THREE.ShaderMaterial({uniforms: {uNight: night, wfSensor: look.sensor, wfCurve: {value: CURVE}}, vertexShader: lightVertex, fragmentShader: lightFragment, transparent: true, depthWrite: false}));
  lights.frustumCulled = false; lights.renderOrder = 6; lights.name = 'aircraft lights';
  // (a light is not a thing: drawn with any material but its own it draws nothing; see scenes-blue.js)
  lights.onBeforeRender = (renderer, scene, camera, geometry, material) => { if (material !== lights.material) geometry.setDrawRange(0, 0); };
  lights.onAfterRender = (renderer, scene, camera, geometry) => { geometry.setDrawRange(0, Infinity); };
  function update(a, t, world) {
    const on = running(a);
    lights.visible = on;
    if (on) {
      let epoch = world ? epochOf.get(world) : null;
      if (world && epoch == null) epochOf.set(world, epoch = Date.parse(world.epoch));
      const sun = epoch == null ? 30 : sunElevation(a.lat, a.lon, epoch + t * 1000), k = Math.max(0, Math.min(1, (4 - sun) / 8));
      night.value = k * k * (3 - 2 * k);
      const beat = t % 1.2;
      size[3] = beat < .12 ? 1.8 : .01;
      size[4] = size[5] = beat > .55 && beat < .62 || beat > .7 && beat < .77 ? 1.7 : .01;
      lg.attributes.size.needsUpdate = true;
    }
  }
  return {lights, update, dispose() { lg.dispose(); lights.material.dispose(); }};
}

// One aircraft: its airframe, and what moves or changes on it, as a group to be placed, turned and banked.
// `update(a, t, world)` sets them for the aircraft as it is drawn at time t (blue-flight.js flightAt).
export function blueAircraft(type) {
  const model = blueModel(type), group = new THREE.Group(), body = kitMesh(model.body), spec = AIRFRAMES[type] || AIRFRAMES.MQ9;
  group.add(body);
  let gear = null, prop = null, disc = null;
  if (model.gear) { gear = kitMesh(model.gear); group.add(gear); }
  if (model.prop) {
    prop = kitMesh(model.prop); prop.position.copy(model.hub); group.add(prop);
    // turning, the blades are a faint disc
    disc = new THREE.Mesh(new THREE.CircleGeometry(model.prop.boundingSphere.radius, 20).rotateY(Math.PI / 2), M(0x8a8d8f, .95, .55, {transparent: true, opacity: .2, side: THREE.DoubleSide, depthWrite: false}));
    disc.position.copy(model.hub); disc.castShadow = false; group.add(disc);
  }
  const tail = model.nose - model.length, [hx, hy, hl, hw, warm] = HEAT[type] || HEAT.MQ9;
  // the engine's heat: seen by an infrared camera alone
  const heat = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 6).scale(hl / 2, hw / 2, hw / 2), M(0x808080, .5, warm, {hide: {EO: true, SAR: true}}));
  heat.position.set(tail + hx, model.sits + hy, 0); heat.castShadow = false; group.add(heat);
  const plume = new THREE.Mesh(new THREE.ConeGeometry(hw * .32, hl * 1.4, 8).rotateZ(-Math.PI / 2), M(0x808080, .5, warm * .92, {hide: {EO: true, SAR: true}, transparent: true, opacity: .55, depthWrite: false}));
  plume.position.set(tail + hx - hl * 1.1, model.sits + hy, 0); plume.castShadow = false; group.add(plume);
  const lamps = aircraftLights(...(LAMPS[type] || LAMPS.MQ9));
  group.add(lamps.lights);
  group.userData.blue = type;
  function update(a, t, world) {
    const on = running(a);
    if (gear) gear.visible = a.gear > .5;
    if (prop) { prop.rotation.x = on ? t * 41 : .5; prop.visible = !on || a.ground && a.speed < 3; disc.visible = on; }
    // (warm for as long as the engine runs, and cooling on the stand for some minutes after it stops)
    heat.visible = plume.visible = on; plume.visible = on && !(a.ground && a.speed < 1 && a.phase === 'start');
    lamps.update(a, t, world);
  }
  function dispose() {
    lamps.dispose();
    disc?.geometry.dispose();
    heat.geometry.dispose();
    plume.geometry.dispose();
  }
  return {group, gear, model, update, spec, dispose};
}

// ---- Ground equipment, each kind one small mesh shared by every copy. Laid out about an aircraft parked at the
// origin with its nose along +x; `span` and `nose` size the layout to the type.
const yellow = tone(0xe0a21c, .9, .6), white = tone(0xe7e8e3, .9, .52), dark = tone(0x33373b, .7, .5), rubber = tone(0x1d1e20, .3, .55), olive = tone(C.olive, .9, .6), red = tone(0xb5382c, .9, .55),
  orange = tone(0xd9661f, .5, .55), steel = tone(0x8a9096, .95, .58), glass = tone(0x2d3f4b, .5, .42), tank = tone(0xa7aa9c, .9, .6), blue = tone(0x3d566e, .85, .58);
function cart(k, x, z, yaw = 0) {                       // a ground power unit on its four wheels, with its cable
  const c = Math.cos(yaw), s = Math.sin(yaw), at = (a, b) => [x + a * c + b * s, z - a * s + b * c];
  k.box(...at(0, 0), 2.6, 1.4, 1.1, yellow, .35, yaw); k.box(...at(.9, 0), .5, 1.2, .35, dark, 1.45, yaw);
  for (const [a, b] of [[-.9, -.6], [.9, -.6], [-.9, .6], [.9, .6]]) k.box(...at(a, b), .5, .2, .5, rubber, 0, yaw);
  k.box(...at(-1.9, 0), 1.2, .08, .08, dark, .5, yaw);
}
function cones(k, places) { for (const [x, z] of places) { k.box(x, z, .36, .36, .04, orange); k.box(x, z, .16, .16, .55, orange); } }
function chocks(k, places) { for (const [x, z] of places) for (const side of [-.42, .42]) k.box(x + side, z, .18, .5, .18, yellow); }
function bottle(k, x, z) { k.cyl(x, z, .18, .9, red, .12); k.box(x, z, .5, .4, .12, dark); k.box(x, z + .28, .04, .04, 1.1, dark); }
function pickup(k, x, z, yaw, colour = white) {
  const c = Math.cos(yaw), s = Math.sin(yaw), at = (a, b) => [x + a * c + b * s, z - a * s + b * c];
  k.box(...at(0, 0), 5.2, 1.9, .7, colour, .35, yaw); k.box(...at(.7, 0), 1.9, 1.8, .75, glass, 1.05, yaw); k.box(...at(.7, 0), 1.7, 1.6, .06, colour, 1.8, yaw);
  for (const [a, b] of [[-1.6, -.85], [1.6, -.85], [-1.6, .85], [1.6, .85]]) k.box(...at(a, b), .7, .24, .7, rubber, 0, yaw);
}
function bowser(k, x, z, yaw) {                         // an airfield refueller: cab, tank and the hose run out to the aircraft
  const c = Math.cos(yaw), s = Math.sin(yaw), at = (a, b) => [x + a * c + b * s, z - a * s + b * c];
  k.box(...at(3.6, 0), 2.2, 2.4, 2.1, olive, .5, yaw); k.box(...at(3.9, 0), 1.2, 2.2, .7, glass, 1.75, yaw);
  k.box(...at(-.8, 0), 6.4, 2.3, 1.9, tank, .9, yaw); k.box(...at(-.8, 0), 6, 1.2, .3, tank, 2.8, yaw); k.box(...at(-.8, 0), 6.6, 2.4, .25, dark, .65, yaw);
  for (const a of [3.4, -1.6, -3]) for (const b of [-1.05, 1.05]) k.box(...at(a, b), 1, .3, 1, rubber, 0, yaw);
}
function stand(k, x, z, yaw, h = 2.2) {                 // a maintenance platform with its steps
  const c = Math.cos(yaw), s = Math.sin(yaw), at = (a, b) => [x + a * c + b * s, z - a * s + b * c];
  k.box(...at(0, 0), 2.4, 1.4, .1, yellow, h, yaw);
  for (const [a, b] of [[-1.1, -.6], [1.1, -.6], [-1.1, .6], [1.1, .6]]) { k.box(...at(a, b), .08, .08, h, yellow); k.box(...at(a, b), .06, .06, 1, yellow, h); }
  for (const b of [-.65, .65]) k.box(...at(0, b), 2.3, .05, .05, yellow, h + 1, yaw);
  for (let i = 0; i < 6; i++) k.box(...at(-1.4 - i * .32, 0), .3, 1.1, .05, steel, h - (i + 1) * h / 7, yaw);
}
function trolley(k, x, z, yaw) { const c = Math.cos(yaw), s = Math.sin(yaw); k.box(x, z, 1.6, .9, .7, red, .3, yaw); k.box(x, z, 1.7, 1, .06, steel, 1, yaw); for (const a of [-.6, .6]) k.box(x + a * c, z - a * s, .25, 1, .25, rubber, 0, yaw); }
function tug(k, x, z, yaw) { const c = Math.cos(yaw), s = Math.sin(yaw), at = (a, b) => [x + a * c + b * s, z - a * s + b * c]; k.box(...at(0, 0), 3.2, 1.8, .9, white, .35, yaw); k.box(...at(-.5, 0), 1.2, 1.5, .8, glass, 1.25, yaw);
  for (const [a, b] of [[-1, -.8], [1, -.8], [-1, .8], [1, .8]]) k.box(...at(a, b), .8, .3, .8, rubber, 0, yaw); k.box(...at(3.4, 0), 3.6, .1, .1, yellow, .4, yaw); }

// (where the wheels of the types that stand on the Hangar's own legs are, for the chocks)
const WHEELS = {MQ9: {nose: 3.2, main: -.6, track: 2.6}, RQ170: {nose: 1.5, main: -.5, track: 2.4}, RQ180: {nose: 4.8, main: -.4, track: 6.4}};
const crews = new Map();
// The equipment about an aircraft of `type` in a `state`: parked (ready: chocked, a power cart and an extinguisher by
// the nose, cones at the wingtips), start (the cart alone, plugged in), turnaround (a refueller alongside, the cart,
// a crew truck), repair (a platform at the nose, tool trolleys, a tug with its towbar, cones all round).
export function groundCrew(type, state) {
  const key = type + '/' + state;
  if (crews.has(key)) return crews.get(key);
  const spec = AIRFRAMES[type] || AIRFRAMES.MQ9, g = GEAR[type] || WHEELS[type] || WHEELS.MQ9, half = spec.span / 2, nose = spec.nose, k = kit();
  const wheels = [[g.nose, 0], [g.main, -g.track / 2], [g.main, g.track / 2]];
  // ready on the pad with its engine running: nothing about it but the crew's truck and an extinguisher, well clear
  if (state === 'ready') { pickup(k, -spec.length / 2 - 9, half * .5 + 6, .6); bottle(k, -spec.length / 2 - 6, half * .5 + 4); const geometry = k.geometry(); crews.set(key, geometry); return geometry; }
  if (state !== 'start') chocks(k, wheels);
  cart(k, nose - 2.2, 6.2, .5); bottle(k, nose - 3.4, -(Math.min(half, 8) * .5 + 2.2));
  if (state === 'parked') cones(k, [[-1, half + 1], [-1, -half - 1], [nose + 2, 0]]);
  if (state === 'turnaround') { bowser(k, -1.5, -(Math.min(half, 9) * .55 + 4.5), .12); k.box(-.6, -(Math.min(half, 9) * .3 + 2), .12, Math.min(half, 9) * .5 + 3.5, .12, dark, .05); pickup(k, -spec.length / 2 - 7, 5, 2.2);
    cones(k, [[-1, half + 1], [-1, -half - 1], [nose + 2, 0], [-spec.length / 2 - 2, 0]]); }
  if (state === 'repair') { stand(k, nose - 1.2, 2.6, Math.PI / 2); trolley(k, 1.5, -4.2, .3); trolley(k, -2.4, 4.6, 1.2); tug(k, nose + 9, 1.2, Math.PI - .15); pickup(k, -spec.length / 2 - 8, -4, .9, blue);
    cones(k, [[-1, half + 1], [-1, -half - 1], [nose + 3, -3], [nose + 3, 3], [-spec.length / 2 - 3, -3], [-spec.length / 2 - 3, 3], [3, half * .6], [3, -half * .6]]); }
  const geometry = k.geometry();
  crews.set(key, geometry);
  return geometry;
}
export const crewMesh = (type, state) => kitMesh(groundCrew(type, state));
