// Blue's aircraft as they stand in the world, at true size, and the ground equipment about them.
//
// The models are the Hangar's (gallery-aircraft.js), which are the detailed ones: each is turned into one mesh of
// the scenes' own kind (target-core.js kit: every vertex carries its colour, its radar return and its infrared
// brightness, so the three sensors read it as they read everything else) and scaled from the Hangar's arbitrary
// units to the type's real span. That is twenty to thirty thousand triangles an aircraft, made once for each type
// the first time one is in a picture and shared by every copy; a base holds four at most. The Hangar's models of
// the two high-altitude aircraft and the two flying wings are drawn in flight, so their undercarriage is added
// here, a separate small mesh that is shown on the ground and low in the air.
//
// Everything is in metres: x forward along the nose, z to starboard, y up from the pavement the wheels stand on.
import * as THREE from 'three';
import {kit, kitMesh, tone, C} from './target-core.js';
import {blueMiniature} from './blue-art.js';
import {AIRFRAMES} from './blue-bases.js';

const STYLE = {MQ9: 'cloud', MQ4: 'mist', RQ4: 'dusk', RQ170: 'graphite', RQ180: 'pearl'};
// Radar and infrared: a conventional airframe is a strong return; the two low-observable wings are nearly none.
const TONES = {MQ9: [.9, .6], MQ4: [.9, .6], RQ4: [.9, .6], RQ170: [.07, .52], RQ180: [.05, .52]};
// Where the wheels are on the types whose Hangar model has none: [metres ahead of the middle, metres out from the
// centreline, height of the leg]. The Reaper's own model stands on its undercarriage already.
const GEAR = {MQ4: {nose: 4.6, main: -.9, track: 3.2, leg: 1.25}, RQ4: {nose: 4.6, main: -.9, track: 3.2, leg: 1.25}, RQ170: {nose: 1.5, main: -.5, track: 2.4, leg: 1.0}, RQ180: {nose: 4.8, main: -.4, track: 6.4, leg: 1.6}};

const made = new Map();
// The geometry of one type: the airframe, and its undercarriage where that is separate. `nose` is how far ahead of
// the model's middle its foremost point is, `sits` how high its lowest skin is above the pavement.
export function blueModel(type) {
  if (made.has(type)) return made.get(type);
  const source = blueMiniature(STYLE[type] || 'cloud', 'world'), spec = AIRFRAMES[type] || AIRFRAMES.MQ9, [sar, ir] = TONES[type] || TONES.MQ9;
  source.updateMatrixWorld(true);
  const box = new THREE.Box3(), parts = [];
  source.traverse(o => { if (o.isMesh && !o.material.transparent) { parts.push(o); box.union(new THREE.Box3().setFromObject(o)); } });
  const scale = spec.span / (box.max.x - box.min.x), leg = GEAR[type]?.leg || 0, mid = (box.max.z + box.min.z) / 2;
  // the Hangar's axes (nose along +z, port on +x) to the world's (nose along +x, starboard on +z), on its wheels
  const turn = new THREE.Matrix4().set(0, 0, scale, -mid * scale, 0, scale, 0, -box.min.y * scale + leg, -scale, 0, 0, 0, 0, 0, 0, 1);
  const position = [], normal = [], color = [], tones = [], v = new THREE.Vector3(), n = new THREE.Vector3(), nm = new THREE.Matrix3();
  for (const mesh of parts) {
    const g = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry, m = new THREE.Matrix4().multiplyMatrices(turn, mesh.matrixWorld);
    nm.getNormalMatrix(m);
    const p = g.attributes.position, q = g.attributes.normal, c = g.attributes.color;
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(m); position.push(v.x, v.y, v.z);
      n.fromBufferAttribute(q, i).applyMatrix3(nm).normalize(); normal.push(n.x, n.y, n.z);
      color.push(c ? c.getX(i) : .7, c ? c.getY(i) : .7, c ? c.getZ(i) : .7); tones.push(sar, ir);
    }
    if (g !== mesh.geometry) g.dispose();
  }
  source.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose?.(); } });
  const body = new THREE.BufferGeometry();
  body.setAttribute('position', new THREE.Float32BufferAttribute(position, 3)); body.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
  body.setAttribute('color', new THREE.Float32BufferAttribute(color, 3)); body.setAttribute('tone', new THREE.Float32BufferAttribute(tones, 2));
  body.computeBoundingSphere(); body.computeBoundingBox(); body.userData.shared = true;
  let gear = null;
  if (GEAR[type]) {
    const k = kit(), w = GEAR[type], strut = tone(0xb9bec2, .9, .55), tyre = tone(0x1d1e20, .3, .55), r = type === 'RQ170' ? .28 : .42;
    for (const [x, z] of [[w.nose, 0], [w.main, -w.track / 2], [w.main, w.track / 2]]) {
      k.box(x, z, .16, .16, w.leg + .25, strut, r);
      for (const side of z ? [0] : [-.2, .2]) k.box(x, z + side + (z ? Math.sign(z) * .1 : 0), 2 * r, z ? .34 : .18, 2 * r, tyre);
      k.box(x + .25, z, .5, .08, w.leg * .6, strut, r + .2);
    }
    gear = k.geometry();
  }
  const out = {body, gear, span: spec.span, length: (box.max.z - box.min.z) * scale, nose: (box.max.z - mid) * scale, sits: leg, triangles: position.length / 9};
  made.set(type, out);
  return out;
}

// One aircraft: its airframe and undercarriage as a group to be placed, turned and banked.
export function blueAircraft(type) {
  const model = blueModel(type), group = new THREE.Group(), body = kitMesh(model.body);
  group.add(body);
  let gear = null;
  if (model.gear) { gear = kitMesh(model.gear); group.add(gear); }
  group.userData.blue = type;
  return {group, gear, model};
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

const crews = new Map();
// The equipment about an aircraft of `type` in a `state`: parked (ready: chocked, a power cart and an extinguisher by
// the nose, cones at the wingtips), start (the cart alone, plugged in), turnaround (a refueller alongside, the cart,
// a crew truck), repair (a platform at the nose, tool trolleys, a tug with its towbar, cones all round).
export function groundCrew(type, state) {
  const key = type + '/' + state;
  if (crews.has(key)) return crews.get(key);
  const spec = AIRFRAMES[type] || AIRFRAMES.MQ9, g = GEAR[type] || {nose: 3.2, main: -.6, track: 2.6}, half = spec.span / 2, nose = spec.nose, k = kit();
  const wheels = [[g.nose, 0], [g.main, -g.track / 2], [g.main, g.track / 2]];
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
