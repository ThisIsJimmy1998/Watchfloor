// What the two reefs lack beyond their requirement scenes: Fiery Cross Reef's long reef north-east of the island, its
// lagoon and the anchorage where the supply ships lie; and on Scarborough Shoal's rim, the wrecks. These are places
// that stand in the world (country-places.js reefPlaces) and no requirement: no worksheet asks about them, they hold
// no evidence, nothing of them lies within a requirement's frame, and they leave the requirement scenes and their charts
// of the water exactly as they are.
//
// The far reef is drawn as the colour of shoal water laid over the world's sea (a thin sheet that lets the sea's own
// waves and glitter through), the white of the surf on its outer edge, and the patch reefs of its lagoon, not as a chart
// the sea reads: the sea's chart of the island is the requirement scenes' own, and a chart of the whole 25 km reef
// would be too coarse for them (see the report). To a radar the surf is bright and the calm water inside the reef dark.
//
// From knowledge: Fiery Cross Reef runs some 25 km south-west to north-east, a few kilometres wide, the island built on
// its south-western end; a shallow lagoon inside a reef flat, the surf heaviest on the side that takes the north-east
// monsoon; supply ships and dredgers lie in its lee. Scarborough Shoal's rim carries stranded hulks. Fill: the reef's
// outline beyond the island, every patch reef, which ships lie at anchor and where, and the wrecks' places and kinds.
import * as THREE from 'three';
import {CURVE, CURVE_GLSL, CURVE_EYE} from './earth-curve.js';
import {kitMesh, tone, look} from './target-core.js';
import {random} from './target-ground.js';
import {draft, hash, P} from './target-works.js';
import {shipModel} from './target-ships.js';
import {fleetMesh} from './scenes-hainan.js';
import {RIM} from './scenes-sea.js';

const rgb = (color, sar = .85, ir = .58) => tone(color, sar, ir);

// ---- A sheet of shoal colour on the sea: each vertex carries its optical colour and opacity, its radar return and its
// infrared brightness; the sensor in use picks which (target-core.js `look.sensor`: 0 optical, 1 radar, 2 infrared).
const vertex = `${CURVE_GLSL}attribute vec4 tint; attribute vec2 tones; varying vec4 vTint; varying vec2 vTones; void main(){ vTint = tint; vTones = tones; gl_Position = projectionMatrix * ${CURVE_EYE}; }`;
const fragment = `uniform float wfSensor; varying vec4 vTint; varying vec2 vTones;
void main(){ if (wfSensor < .5) gl_FragColor = vTint; else if (wfSensor < 1.5) gl_FragColor = vec4(vec3(pow(vTones.x, 1.6)), vTint.a * .9); else gl_FragColor = vec4(vec3(.08 + .8 * vTones.y), vTint.a * .6); }`;
function sheet(name) {
  const at = [], tint = [], tones = [];
  const c = new THREE.Color();
  const api = {
    // a ribbon between two lines of points (the same count), coloured hex with opacity a, radar s, infrared i
    band(left, right, hex, a, s, i, y = .08) {
      c.set(hex);
      for (let k = 1; k < left.length; k++) for (const [p, q, r] of [[left[k - 1], right[k - 1], right[k]], [left[k - 1], right[k], left[k]]])
        for (const v of [p, q, r]) { at.push(v[0], y, v[1]); tint.push(c.r, c.g, c.b, a); tones.push(s, i); }
    },
    // a closed blob of points about (x, z)
    blob(x, z, rx, rz, turn, hex, a, s, i, rnd, y = .09) {
      c.set(hex); const n = 16, pts = Array.from({length: n}, (_, k) => { const t = k / n * 2 * Math.PI, r = 1 + .25 * (rnd() - .5); return [x + Math.cos(t + turn) * rx * r, z + Math.sin(t + turn) * rz * r]; });
      for (let k = 0; k < n; k++) for (const v of [[x, z], pts[k], pts[(k + 1) % n]]) { at.push(v[0], y, v[1]); tint.push(c.r, c.g, c.b, a); tones.push(s, i); }
    },
    mesh() {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); g.setAttribute('tint', new THREE.Float32BufferAttribute(tint, 4)); g.setAttribute('tones', new THREE.Float32BufferAttribute(tones, 2)); g.computeBoundingSphere();
      const m = new THREE.Mesh(g, new THREE.ShaderMaterial({uniforms: {wfSensor: look.sensor, wfCurve: {value: CURVE}}, vertexShader: vertex, fragmentShader: fragment, transparent: true, depthWrite: false, side: THREE.DoubleSide}));
      m.name = name; m.renderOrder = 2; m.frustumCulled = false;
      // (water is not a thing standing in the world: a pass that draws everything with one material draws none of it)
      m.onBeforeRender = (renderer, scene, camera, geometry, material) => { if (material !== m.material) geometry.setDrawRange(0, 0); };
      m.onAfterRender = (renderer, scene, camera, geometry) => { geometry.setDrawRange(0, Infinity); };
      return m;
    },
  };
  return api;
}

// ---- Fiery Cross: in the FIGHTERS site's metres (x east, z south); the island's middle is at about (0, -40).
// The reef's axis runs 055 from the island; the place draws it from 2.6 km out, where the island scene's own shoals end.
const AXIS = 55 * Math.PI / 180, UX = Math.sin(AXIS), UZ = -Math.cos(AXIS), NX = -UZ, NZ = UX;
function fiery(group, rnd) {
  const S = sheet('far reef'), along = (s, v) => [s * UX + v * NX, -40 + s * UZ + v * NZ];
  const s0 = 3200, s1 = 25000, n = 90;
  // half-width of the reef at distance s along the axis, and the crest's wander; the north-west side (v < 0) is the windward
  const half = s => 2900 * Math.pow(Math.sin(Math.PI * Math.min(1, (s + 1500) / (s1 + 1800))), .7) * (1 + .12 * Math.sin(s / 2300 + 1.3));
  const wob = (s, k) => 120 * Math.sin(s / 700 + k) + 60 * Math.sin(s / 260 + 2 * k);
  const line = (side, off) => Array.from({length: n + 1}, (_, i) => { const s = s0 + (s1 - s0) * i / n, fade = Math.min(1, (s - s0) / 1500); return along(s, side * (half(s) + wob(s, side + 3) - off) * (.35 + .65 * fade)); });
  for (const side of [-1, 1]) {
    const surf = side < 0 ? 70 : 35;                                      // the windward side's surf is wider
    // the outer slope's green, the surf's white, the reef flat awash, the inner slope to the lagoon
    S.band(line(side, -160), line(side, 0), 0x2f8f96, .35, .05, .45);
    S.band(line(side, 0), line(side, surf), 0xe9f1ef, .85, .55, .5, .1);
    S.band(line(side, surf), line(side, 520), 0x6cc9c0, .6, .12, .47);
    S.band(line(side, 520), line(side, 820), 0x3fa7a5, .45, .07, .45);
  }
  // the lagoon between, shallow and turquoise, with patch reefs
  S.band(line(-1, 820), line(1, 820), 0x2f9a9e, .4, .04, .45, .07);
  for (let k = 0; k < 160; k++) { const s = s0 + 1500 + rnd() * (s1 - s0 - 3000), v = (rnd() - .5) * 2 * Math.max(0, half(s) - 1000), r = 40 + 180 * rnd() ** 2;
    S.blob(...along(s, v), r, r * (.5 + .6 * rnd()), rnd() * 6, 0x8fd8cc, .55, .1, .47, rnd); }
  group.add(S.mesh());
  // the anchorage in the reef's lee, five to seven kilometres out: a replenishment ship, a heavy-lift ship and a dredger
  // laid up, a tug by them
  const fleet = [['replenishment', 5200, 900, 200], ['heavylift', 6100, 1300, 215], ['dredger', 6900, 700, 190], ['tug', 6300, 1050, 120]]
    .map(([kind, s, v, h]) => { const [x, z] = along(s, v); return {geometry: shipModel(kind, {}).geometry, x, z, heading: h}; });
  group.add(fleetMesh(fleet));
}

// ---- Scarborough: in the DREDGE site's metres. Hulks stranded on the rim: a fishing boat's, a small freighter's and a
// trawler's, rusted, listing, half on the reef flat; none within either requirement's frame.
function scarborough(group) {
  const d = draft(), rust = rgb(0x7d4a34, .88, .55), dark = rgb(0x3b3430, .85, .55);
  for (const [share, L, B, list] of [[.18, 48, 9, .18], [.42, 72, 12, .12], [.7, 34, 7, .25]]) {
    const i = Math.round(share * (RIM.length - 1)), [x, z] = RIM[i], [x2, z2] = RIM[Math.min(RIM.length - 1, i + 1)], yaw = Math.atan2(-(z2 - z), x2 - x) + .5;
    d.in(x + 40, z - 30, yaw, () => {
      d.put(new THREE.BoxGeometry(1, 1, 1).toNonIndexed(), rust, 0, .9, 0, L, 3, B, 0, 0, list);
      d.box(-L * .3, 0, L * .22, B * .7, 4, dark, 2.2); d.box(L * .2, 0, L * .3, B * .8, 1, rust, 2.4); d.pole(L * .1, 0, .2, 8, dark, 2.4);
    });
  }
  d.build(group, 0);
}

// `place` is its entry in country-places.js reefPlaces().
export function buildReefScene(place) {
  const group = new THREE.Group(), rnd = random('reef/' + place.reef);
  group.name = place.key;
  if (place.reef === 'FIERY') fiery(group, rnd); else scarborough(group);
  return {group, extent: place.extent_m, evidence: [], hulls: [], animate() {},
    dispose() { group.traverse(o => { if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose(); if (o.material?.isShaderMaterial) o.material.dispose(); }); }};
}
