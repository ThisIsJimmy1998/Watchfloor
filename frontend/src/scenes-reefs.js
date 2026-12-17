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
import {strandedHull} from './reef-hulks.js';
import {reefSurface} from './reef-surface.js';
import {random, finishGround} from './target-ground.js';
import {hash} from './target-works.js';
import {shipModel} from './target-ships.js';
import {fleetMesh} from './scenes-hainan.js';
import {RIM, SCARBOROUGH, shoal} from './scenes-sea.js';
import {SITES, layIsland} from './scenes-reef.js';

// ---- A sheet of shoal colour on the sea: each vertex carries its optical colour and opacity, its radar return and its
// infrared brightness; the sensor in use picks which (target-core.js `look.sensor`: 0 optical, 1 radar, 2 infrared).
function sheet(name) {
  const at = [], tint = [], tones = [], layer = [];
  const c = new THREE.Color();
  const api = {
    // a ribbon between two lines of points (the same count), coloured hex with opacity a, radar s, infrared i
    band(left, right, hex, a, s, i, y = .08, end = a) {
      c.set(hex);
      const put = (row, k, strength) => {
        const [x, z] = row[k], fade = Math.min(1, k / 8, (row.length - 1 - k) / 6);
        const fleck = .46 + .73 * hash(Math.floor(x), Math.floor(z));
        at.push(x, y, z); tint.push(c.r, c.g, c.b, strength * fade * fleck); tones.push(s, i); layer.push(0);
      };
      for (let k = 1; k < left.length; k++) {
        put(left, k - 1, a); put(right, k - 1, end); put(right, k, end);
        put(left, k - 1, a); put(right, k, end); put(left, k, a);
      }
    },
    // a closed blob of points about (x, z)
    blob(x, z, rx, rz, turn, hex, a, s, i, rnd, y = .09) {
      c.set(hex);
      const n = 16, centre = [x, z], co = Math.cos(turn), si = Math.sin(turn);
      const pts = Array.from({length: n}, (_, k) => {
        const t = k / n * 2 * Math.PI, r = .7 + .6 * rnd(), u = Math.cos(t) * rx * r, v = Math.sin(t) * rz * r;
        return [x + co * u - si * v, z + si * u + co * v];
      });
      for (let k = 0; k < n; k++) for (const v of [centre, pts[k], pts[(k + 1) % n]]) {
        at.push(v[0], y, v[1]); tint.push(c.r, c.g, c.b, v === centre ? a : 0); tones.push(s, i); layer.push(y > .1 ? 2 : 1);
      }
    },
    mesh() {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); g.setAttribute('tint', new THREE.Float32BufferAttribute(tint, 4)); g.setAttribute('tones', new THREE.Float32BufferAttribute(tones, 2)); g.computeBoundingSphere();
      g.setAttribute('layer',new THREE.Uint8BufferAttribute(layer,1));
      const m = new THREE.Mesh(g,reefSurface(UX,UZ));
      g.addEventListener('dispose', () => m.material.dispose());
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
  const s0 = 3200, s1 = 25000, n = 632;
  // half-width of the reef at distance s along the axis, and the crest's wander; the north-west side (v < 0) is the windward
  const half = s => 2900 * Math.pow(Math.sin(Math.PI * Math.min(1, (s + 1500) / (s1 + 1800))), .7) * (1 + .12 * Math.sin(s / 2300 + 1.3));
  const wob = (s, k) => 120 * Math.sin(s / 700 + k) + 60 * Math.sin(s / 260 + 2 * k);
  const line = (side, off) => Array.from({length: n + 1}, (_, i) => {
    const s = s0 + (s1 - s0) * i / n, fade = Math.min(1, (s - s0) / 1500);
    const radius = half(s) + wob(s, side + 3) + 50 * (hash(side, i) - .5);
    const inset = off * (.66 + .28 * Math.sin(s / 1700 + side) + .27 * hash(i, side));
    return along(s, side * (radius - Math.min(.97 * radius, inset)) * (.35 + .65 * fade));
  });
  for (const side of [-1, 1]) {
    const surf = side < 0 ? 70 : 35;                                      // the windward side's surf is wider
    // the outer slope's green, the surf's white, the reef flat awash, the inner slope to the lagoon
    S.band(line(side, -450), line(side, 0), 0x2f8f96, 0, .05, .45, .08, .43);
    S.band(line(side, -8), line(side, surf * .44), 0xe3ece6, .72, .55, .5, .1, .24);
    S.band(line(side, surf * .44), line(side, surf * 1.3), 0x99d0c4, .36, .18, .48, .095, .21);
    S.band(line(side, surf), line(side, 520), 0x63b6b4, .45, .12, .47, .08, .34);
    S.band(line(side, 520), line(side, 820), 0x3fa7a5, .43, .07, .45, .08, .14);
  }
  // the lagoon between, shallow and turquoise, with patch reefs
  S.band(line(-1, 820), line(1, 820), 0x297d95, .22, .04, .45, .07);
  for (let k = 0; k < 160; k++) { const s = s0 + 1500 + rnd() * (s1 - s0 - 3000), v = (rnd() - .5) * 2 * Math.max(0, half(s) - 1000), r = 40 + 180 * rnd() ** 2;
    S.blob(...along(s, v), r, r * (.5 + .6 * rnd()), rnd() * 6, 0x8fd8cc, .55, .1, .47, rnd); }
  // Broken lace behind the surf. Use a separate random stream from
  // the patches of coral so their locations are unchanged.
  const spray = random('outer-foam');
  for (const side of [-1, 1]) {
    const edge = line(side, side < 0 ? 42 : 21);
    for (let i = 15; i < edge.length - 8; i++) {
      const [x, z] = edge[i], k = spray();
      if (k < .23) continue;
      S.blob(x, z, 48 + 96 * k, 7 + 29 * spray(), AXIS - Math.PI / 2, 0xe8f3e8, .44 * k, .52, .5, spray, .115);
      S.blob(x - NX * side * 185, z - NZ * side * 185, 140 * k, 84 * spray() + 16,
        AXIS - Math.PI / 2, k < .48 ? 0x3c6665 : 0x97d6bc, .38, .12, .47, spray, .105);
    }
  }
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
  for (const [share, L, B, list] of [[.18, 48, 9, .18], [.42, 72, 12, .12], [.7, 34, 7, .25]]) {
    const i = Math.round(share * (RIM.length - 1)), [x, z] = RIM[i], [x2, z2] = RIM[Math.min(RIM.length - 1, i + 1)], yaw = Math.atan2(-(z2 - z), x2 - x) + .5;
    const hulk = strandedHull(L,B,list);
    hulk.rotation.y = yaw;
    hulk.position.set(x + 40,0,z - 30);
    group.add(hulk);
  }
}

// A reef with no requirement has no other scene to draw its permanent
// ground. Use the same origin, native chart resolution and fixed scenery
// as a hosted reef. Never introduce a variant or any of its activity.
// Without a world this builder still returns just the surrounding scenery.
export function buildReefScene(place, world = null) {
  const group = new THREE.Group(), rnd = random('reef/' + place.reef);
  group.name = place.key;
  const isFiery = place.reef === 'FIERY', sites = isFiery ? SITES : SCARBOROUGH.sites;
  if (world?.pirs && !world.pirs.some(p => Object.hasOwn(sites, p.key))) {
    if (isFiery) layIsland(group, 'FIGHTERS');
    else shoal(group, 'DREDGE', false);
    finishGround(group, isFiery ? 1400 : SCARBOROUGH.sites.DREDGE.extent);
  }
  if (isFiery) fiery(group, rnd); else scarborough(group);
  return {group, extent: place.extent_m, evidence: [], hulls: [],
    animate(t,observed) { group.userData.animate?.(t,observed); },
    dispose() {
      group.userData.disposeTraffic?.();
      group.traverse(o => {
        if (o.isInstancedMesh) o.dispose();
        const g = o.geometry;
        if (g && !g.userData.shared && g.type !== 'BoxGeometry' && g.type !== 'CylinderGeometry'
          && g.type !== 'CircleGeometry' && g.type !== 'RingGeometry' && g.type !== 'SphereGeometry') g.dispose();
      });
    }};
}
