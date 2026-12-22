// Open water and the shoals: the Bashi Channel (mid-strait and northern entrance) and Scarborough Shoal
// (the lee of the bank, the waters east of it, the lagoon entrance).
// x is east, z is south, in metres from the target's centre. Each scene returns its evidence anchors [x, z, radius].
import * as THREE from 'three';
import {M, C, ship, things, box} from './target-models.js';
import {random, sea, land, blob, shallows, reef, lagoon, channel, place, stand, curved, rounded, wake} from './target-ground.js';
import {hash} from './target-works.js';
import {brokenShore} from './coastal-groves.js';
import {cayFinish, cayRubble, entranceShoals} from './shoal-cay.js';
import {coral} from './unreal-shore.js';
import {reefStone} from './reef-surface.js';
import {islandThickets} from './island-thickets.js';
import {beachFinish} from './beach-finish.js';
import {sandBank} from './shoal-sand.js';
import {headingAt, trackState} from './tracks.js';

// The north-east monsoon: a fresh breeze and a long swell down the Luzon Strait, a moderate one over the shoal.
const STRAIT = {wind: {from: 42, speed: 9}, swell: {from: 52, height: 2, length: 150}};
const SHOAL = {wind: {from: 50, speed: 7}, swell: {from: 60, height: 1.3, length: 120}};
const within = (points, x, z) => {
  let odd = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [ax, az] = points[i], [bx, bz] = points[j];
    if ((az > z) !== (bz > z) && x < ax + (bx - ax) * (z - az) / (bz - az)) odd = !odd;
  }
  return odd;
};

// ------------------------------------------------------------------ Scarborough Shoal
// One atoll for the two requirements that are about it, laid out once in metres from the lagoon entrance
// (where DREDGE's site is; x east, z south). It is a triangle of reef 17 km from its south-east corner to its
// north point: a rim awash a couple of hundred metres wide, steep-to outside, round a lagoon of some
// 135 square kilometres with coral heads and patch reefs in it, one entrance through the south side near the
// south-east corner, and a few rocks that stay dry. The north-east side takes the monsoon swell; the south side
// is the lee, and MILITIA's site lies off it, 9,017 m west and 3,002 m north of the entrance.
const LEE = [-9017, -3002];
// The crest of the rim, going round from the east lip of the entrance: up the east side, over the north point,
// down the west side and back along the south to the west lip. The first points and the last two are the
// entrance as DREDGE has always had it; the run past LEE is the bank as MILITIA has always had it.
export const RIM = [[-130, 363], [495, 255], [915, -140], [975, -700], [1000, -1400], [960, -2600], [700, -4300], [150, -6600], [-700, -9000], [-1900, -11300], [-3400, -13300], [-5000, -14700], [-6300, -15150],
  [-7500, -14800], [-8900, -13500], [-10300, -11600], [-11600, -9300], [-12600, -7200], [-13150, -5600], [-13100, -4600], [-12450, -3980], [-11500, -3740],
  [LEE[0] - 1500, LEE[1] - 640], [LEE[0] - 760, LEE[1] - 575], [LEE[0] - 60, LEE[1] - 545], [LEE[0] + 640, LEE[1] - 585], [LEE[0] + 1350, LEE[1] - 560], [LEE[0] + 2300, LEE[1] - 250],
  [-5300, -2200], [-3800, -1050], [-2500, -160], [-1500, 340], [-490, 398]];
export const SCARBOROUGH = place('scarborough', {
  sites: {DREDGE: {x: 0, z: 0, extent: 2400}, MILITIA: {x: LEE[0], z: LEE[1], extent: 2200}},
  sea: {color: 0x14325a, ...SHOAL},
}, g => {
  const rnd = random('scarborough'), rim = curved(RIM, 60);
  // the lagoon, shoaling to an apron of sand inside the reef; the reef flat awash, and the slope it stands on
  lagoon(g, rim, {depth: 15, rim, apron: {depth: 5.5, width: 950}});
  reef(g, rim, 400, {depth: 5.5}); reef(g, rim, 215, {depth: .38});
  // Uneven sand tongues and subsidiary coral patches off the inner slope.
  // Use a separate random stream so the central lagoon and cays stay fixed.
  const fans = random('scarborough/sand');
  for (let i = 8; i < rim.length - 8; i += 6 + Math.floor(fans() * 12)) {
    const [x, z] = rim[i], dx = rim[i + 1][0] - rim[i - 1][0], dz = rim[i + 1][1] - rim[i - 1][1];
    const offset = (320 + fans() * 295) / Math.hypot(dx, dz);
    const u = x + offset * dz, v = z - offset * dx;
    if (Math.hypot(u, v) < 2350 || Math.hypot(u - LEE[0], v - LEE[1]) < 2100 || !within(rim, u, v)) continue;
    shallows(g, u, v, 105 + fans() * 250, 160 + fans() * 160, undefined, undefined, {depth: 2.6 + 2 * fans(), reef: true});
  }
  entranceShoals(g);
  // the entrance: 360 m between the lips, swept to eleven metres by the tide
  channel(g, [[-350, 40], [-312, 385], [-290, 700]], 170, 11);
  // patch reefs in the lagoon, thicker in some parts of it than others; none where a ship works at the entrance
  const clearOf = (x, z, far) => rim.every(([px, pz], i) => i % 4 || (px - x) ** 2 + (pz - z) ** 2 > far * far);
  for (let i = 0, laid = 0; i < 2600 && laid < 170; i++) {
    const x = -13000 + rnd() * 14000, z = -15000 + rnd() * 15400, r = 50 + 200 * rnd() ** 2.4, long = .6 + .8 * rnd(), deep = rnd() < .3 ? .5 : 1.2 + 2.6 * rnd(), chance = rnd(), lobes = 1 + Math.floor(rnd() * 3), turn = rnd() * 6.3;
    const thick = .5 + .5 * Math.sin(x / 2100 + 1.7) * Math.sin(z / 1700 + .6);
    if (chance > .2 + .8 * thick || Math.hypot(x, z) < 1900 || !within(rim, x, z) || !clearOf(x, z, 420 + 2 * r)) continue;
    // a patch reef is a knot of coral with others grown against it, not a disc
    for (let k = 0; k < lobes; k++) { const a = turn + k * 2.2, out = k ? r * (.6 + .5 * rnd()) : 0, size = k ? r * (.45 + .4 * rnd()) : r;
      shallows(g, x + Math.cos(a) * out, z + Math.sin(a) * out, size, size * (k ? .7 + .5 * rnd() : long), undefined, undefined, {depth: k ? deep + rnd() : deep, reef: true}); }
    laid++;
  }
  // the rocks that stay dry: three by the entrance, and one here and there round the rim
  const rocks = [[905, -330, 11], [-980, 372, 8], [150, 318, 6]];
  for (const share of [.12, .2, .29, .385, .47, .56, .64, .9]) { const [x, z] = rim[Math.round(share * (rim.length - 1))]; rocks.push([x + 60 * (rnd() - .5), z + 60 * (rnd() - .5), 5 + 9 * rnd()]); }
  for (const [x, z, r] of rocks) land(g, rounded(blob(x, z, r, r * .7, rnd, 9, .3), 2), {h: 1.5, color: 0x6e6b63, kind: 'rock', sar: .5, finish: reefStone});
  // a sand cay on the south side of the bank
  land(g, rounded(blob(LEE[0] - 380, LEE[1] - 590, 190, 40, rnd, 16, .2)), {h: 1.4, color: 0xe2d6b4, kind: 'sand', edge: 'beach', finish: cayFinish});
});
// A broken crown of coral on each outcrop. Start in the common
// atoll frame so the same rock always has the same ridges and facets.
export function shoal(g, key, shared) {
  const at = stand(g, SCARBOROUGH, key, {shared});
  if (shared) return;
  const rocks = [];
  for (const {kind, points} of SCARBOROUGH.records.lands) {
    if (kind !== 'rock') continue;
    const [x, z] = points.reduce(([u, v], [a, b]) => [u + a / points.length, v + b / points.length], [0, 0]);
    const r = Math.min(...points.map(([a, b]) => Math.hypot(x - a, z - b)));
    coral(g, at, x, z, r, points);
    for (let i = 0; i < 31; i++) {
      const a = i*2.4, edge = Math.sqrt(i/31);
      const out = r*.88*edge;
      const size = Math.min(2.1,r*(.17+.24*hash(i,x)))*(1.-.51*edge);
      rocks.push([x + out*Math.cos(a),1.48-.84*edge**3,z + out*Math.sin(a),
        size,a*.37 + 2.1*hash(i,z)]);
    }
    // Smaller pieces lie in the swash along the outside of the lip.
    points.forEach(([u,v],i) => {
      const size = .28 + hash(i,x)*.66;
      rocks.push([u,.14,v,size,hash(i,z)*6.28]);
    });
  }
  for (const {kind,points,top} of SCARBOROUGH.records.lands)
    if (kind==='sand') rocks.push(...cayRubble(points,top));
  const ledges = new THREE.Group();
  ledges.name = 'coral outcrops';
  ledges.position.set(-at.x,0,-at.z);
  brokenShore(ledges,rocks);
  g.add(ledges);
}
// A scene that used to lay ground from its own stream of chance draws as many numbers as it did then, so that
// what it still lays from that stream lies where it always has.
const spend = (rnd, n) => { for (let i = 0; i < n; i++) rnd(); };

// Vessels in company, laid out as first found on the course `drawn` (degrees), each [kind, x, z, options] with the
// speed its wake is drawn for. Standing at its site the company is exactly that. Under way (`steam` is the
// requirement, with its true track and the axis its formation keeps) the company is turned as a whole to the
// axis, and from then on its ships turn together: each hull shows the course of the moment and the wake of the
// leg's speed, and holds its place in the formation, which keeps its shape about the axis through every zig.
// Returns the evidence anchors, turned with the company.
export function company(g, steam, drawn, vessels, anchors) {
  const turn = steam?.axis == null ? 0 : (steam.axis - drawn) * Math.PI / 180, c = Math.cos(turn), s = Math.sin(turn);
  const about = (x, z) => [x * c - z * s, x * s + z * c];                 // a turn clockwise on the chart (x east, z south)
  const hulls = vessels.map(([kind, x, z, options]) => { const hull = ship(kind, ...about(x, z), drawn + turn * 180 / Math.PI, options); hull.userData.speed = options.speed; g.add(hull); return hull; });
  if (steam?.track) {
    let shown = null;
    g.userData.animate = t => {
      const heading = headingAt(steam.track, t), speed = trackState(steam.track, t).kn;
      const kn = Math.round(speed * 10) / 10;
      for (const hull of hulls) {
        hull.rotation.y = (90 - heading) * Math.PI / 180; hull.userData.heading = heading;
        hull.userData.speed = speed;
        if (kn === shown) continue;
        // a new leg at a new speed: the old wake goes and the wake of this speed is laid
        for (const old of hull.children.filter(o => o.name === 'wake')) { hull.remove(old); old.geometry.dispose(); old.material.dispose(); }
        wake(hull, {L: hull.userData.L, B: hull.userData.B}, kn);
      }
      shown = kn;
    };
  }
  return anchors.map(([x, z, r]) => [...about(x, z), r]);
}

export const seas = {
  // ------------------------------------------------------------------ Bashi Channel, mid-strait
  COMBATANTS(g, v, ccd, rnd, {steam = null} = {}) {
    sea(g, 3600, 0x10344f, STRAIT);
    if (v === 'true') return company(g, steam, 184, [['destroyer', -40, -420, {speed: 16}], ['destroyer', 30, 470, {speed: 16, helicopter: true}]], [[0, 20, 700]]);
    if (v === 'benign') return company(g, steam, 186, [['cable', 0, -60, {speed: 6}], ['tug', 150, 120, {speed: 6}]], [[60, 20, 420]]);
    return company(g, steam, 184, [['tender', -20, -260, {speed: 9}], ['submarine', 40, 240, {speed: 9}]], [[10, 0, 520]]);
  },
  // ------------------------------------------------------------------ Bashi Channel, northern entrance
  // A steep volcanic island on the west side of the entrance and an islet to the south-east, each on a
  // narrow fringing reef, with deep water between them.
  // Asked in two parts (tracks.js), the scene is two: `part` 'fixed' is the entrance itself, the islands and the
  // water between them; 'moving' is the line reported and the vessels with it, which in one variant lies anchored
  // where it was laid, in another works back and forth across the entrance, and in the third is a tow that has gone
  // on down the channel. Each part draws the same numbers from the scene's stream, so the island is one island.
  BARRIER(g, v, ccd, rnd, {steam = null, part = null} = {}) {
    const site = part !== 'moving', line = part !== 'fixed';
    sea(g, 3200, 0x11374f, STRAIT);
    const island = rounded(blob(-1750, -700, 520, 900, rnd, 20, .2)), islet = rounded(blob(1500, 900, 200, 140, rnd, 14, .25));
    if (site) {
      for (const [edge,h,relief] of [[island,5,190],[islet,4,70]]) {
        const seed = rnd();
        const terrain = land(g,edge,{h,relief,color:0x5f6f55,kind:'scrub',edge:'beach',finish(material) {
          beachFinish(material);
          islandThickets(g,terrain.geometry,seed);
        }});
      }
      shallows(g, -1750, -700, 640, 1040, 0x2b7480, .4, {depth: 5, reef: true}); shallows(g, 1500, 900, 300, 235, 0x2b7480, .4, {depth: 4, reef: true});
    }
    // where a barrier across the entrance would lie: the water between the island's beach and mid-channel
    const ENTRANCE = [-640, -200, 700];
    if (v === 'true') {
      if (!line) return [ENTRANCE];
      // the barrier leaves the island's beach and runs straight across the entrance to the craft laying it
      const far = [-40, -142], dx = far[0] + 1500, dz = far[1] + 284, len = Math.hypot(dx, dz), ux = dx / len, uz = dz / len;
      let d = 0;
      while (d < len && within(island, -1500 + ux * d, -284 + uz * d)) d += 2;
      const shore = [-1500 + ux * d, -284 + uz * d];
      things.boom(g, [shore[0] + ux * 3, shore[1] + uz * 3], far);
      // made fast ashore: a deadman on the berm and two chains down the beach
      box(g, shore[0] - ux * 14, shore[1] - uz * 14, 3, 3, 1.6, M(C.concrete, .6, .5), 2.6).rotation.y = -Math.atan2(uz, ux);
      things.shoreChain(g, [shore[0] - ux * 14 - uz * 1, shore[1] - uz * 14 + ux * 1], [shore[0] + ux * 4 - uz * 1.4, shore[1] + uz * 4 + ux * 1.4]);
      things.shoreChain(g, [shore[0] - ux * 14 + uz * 1, shore[1] - uz * 14 - ux * 1], [shore[0] + ux * 4 + uz * 1.4, shore[1] + uz * 4 - ux * 1.4]);
      g.add(ship('workboat', -20, -150, 96)); g.add(ship('workboat', 40, -40, 80));
      for (let i = 0; i < 5; i++) things.pontoon(g, 30 + i * 3, -24 + i * 5, 1.2);
      return [ENTRANCE];
    }
    if (v === 'benign') {
      if (!line) return [ENTRANCE];
      // ten pens in a string on one tow, running along the channel behind two tenders
      if (part === 'moving') {
        // under way: the string about its own middle, the whole turned to the course of the moment
        const tow = new THREE.Group(), DRAWN = 51, pens = Array.from({length: 10}, (_, i) => [-432 + i * 96, 351 - i * 78]);
        for (const [x, z] of pens) things.pen(tow, x, z, {heading: DRAWN, speed: 3});
        const tenders = [[588, -449], [658, -379]];
        things.penTow(tow, pens, tenders, 52);
        for (const [x, z] of tenders) tow.add(ship('workboat', x, z, 52, {speed: 3}));
        g.add(tow);
        const turned = heading => { tow.rotation.y = -(heading - DRAWN) * Math.PI / 180; };
        turned(steam?.axis ?? DRAWN);
        if (steam?.track) g.userData.animate = t => turned(headingAt(steam.track, t));
        return [[0, 0, 640]];
      }
      const pens = Array.from({length: 10}, (_, i) => [-620 + i * 96, 330 - i * 78]);
      for (const [x, z] of pens) things.pen(g, x, z, {heading: 51, speed: 4});
      const tenders = [[400, -470], [470, -400]];
      things.penTow(g, pens, tenders, 52);
      for (const [x, z] of tenders) g.add(ship('workboat', x, z, 52, {speed: 4}));
      return [[-180, -20, 640]];
    }
    // two craft laying on parallel runs across the channel, each run a lane's width south of the last
    const lanes = (rows, x0, x1, end) => { const pts = []; rows.forEach((z, i) => { const from = i % 2 ? x1 : x0, to = i % 2 ? x0 : x1; pts.push([from, z], [i === rows.length - 1 ? end : to, z]);
      if (i < rows.length - 1) pts.push([to + (to > from ? 62 : -62), (z + rows[i + 1]) / 2]); }); return pts; };
    // (the slicks of the runs already made lie on the water where they were made: they are the entrance's)
    if (site) { things.track(g, lanes([-470, -340, -210], -1050, 700, -445)); things.track(g, lanes([300, 170, 40], 700, -1050, 355)); }
    if (!line) return [ENTRANCE];
    // (under way as one target they work in company, a lane apart, and turn together at the end of each run)
    if (part === 'moving') return company(g, steam, 90, [['workboat', 40, -125, {speed: 5, spheres: true}], ['workboat', -40, 125, {speed: 5, spheres: true}]], [[0, 0, 560]]);
    g.add(ship('workboat', -420, -210, 90, {speed: 5, spheres: true})); g.add(ship('workboat', 330, 40, 270, {speed: 5, spheres: true}));
    return [[-40, -90, 560]];
  },
  // ------------------------------------------------------------------ Scarborough Shoal, lee of the bank
  // The south side of the atoll: the lagoon at the top of the frame, then the reef flat awash with its sand
  // cay, then deep water in its lee where the vessels lie. All of that is the place's; the vessels are this
  // requirement's.
  MILITIA(g, v, ccd, rnd, {shared = false} = {}) {
    shoal(g, 'MILITIA', shared);
    spend(rnd, 16);
    const ev = [], centres = [[-520, -190], [60, -40], [560, -260]];
    if (v === 'benign' || ccd) {
      const nets = [];
      for (let i = 0; i < 40; i++) {
        const x = -900 + rnd() * 1800, z = -330 + rnd() * 630, h = 60 + rnd() * 40;
        g.add(ccd ? ship('trawler', x, z, h, {tint: i, speed: i % 3 ? 0 : 3}) : ship('fishing', x, z, h, {tint: i, size: i}));
        if (ccd) { const a = (270 - h) * Math.PI / 180; for (let k = 1; k < 6; k++) nets.push([x + Math.cos(a) * (34 + k * 13), z + Math.sin(a) * (34 + k * 13)]); }
      }
      things.buoys(g, nets, .8, C.orange);
      if (!ccd) for (let i = 0; i < 5; i++) g.add(ship('fishing', -470 + i * 44, -385 + (i % 2) * 8, 20 + i * 30, {tint: i + 2, size: 0}));
      return [[0, -160, 900]];
    }
    centres.forEach(([cx, cz], c) => {
      const n = [14, 13, 13][c];
      if (v === 'different') g.add(ship('missileboat', cx, cz, 70));
      for (let i = 0; i < n; i++) {
        const row = i % 2 ? 1 : -1, k = Math.floor(i / 2) - Math.floor(n / 4), skip = v === 'different' && Math.abs(k) < 1 ? 14 * row : 0;
        g.add(ship('trawler', cx + row * 29 + (i % 3) * 2, cz + k * 10.6 + skip, 70 + row * 2, {tint: i + c, cargo: v === 'true' && c === 1 && (i === 4 || i === 7)}));
      }
      ev.push([cx, cz, 130]);
    });
    return ev;
  },
  // ------------------------------------------------------------------ east of Scarborough Shoal
  SAG(g, v, ccd, rnd, {steam = null} = {}) {
    sea(g, 5200, 0x0f3350, {wind: {from: 48, speed: 7.5}, swell: {from: 58, height: 1.6, length: 135}});
    if (v === 'true') return company(g, steam, 120, [['cruiser', 0, 0, {speed: 12, helicopter: true}],
      ...[[-760, -560, true], [-620, 640, false], [820, 250, true]].map(([x, z, h]) => ['frigate', x, z, {speed: 12, helicopter: h}])], [[0, 0, 1100]]);
    if (v === 'benign') { [[-700, -480, 40, 210], [420, -620, 135, 225], [-300, 560, 250, 190], [900, 380, 10, 200]].forEach(([x, z, h, L]) => g.add(ship('bulk', x, z, h, {L}))); return [[60, -40, 1100]]; }
    for (const [x, z, h] of [[-520, -220, 80], [560, 260, 100]]) {
      g.add(ship('replenishment', x, z, h)); g.add(ship('tanker', x + 40, z + 190, h));
      for (let i = 0; i < 3; i++) { g.add(ship('trawler', x - 60 + i * 62, z + 30 + (i % 2 ? 0 : 0), h, {tint: i})); box(g, x - 60 + i * 62, z + 18, 1, 8, .5, M(C.black, .5, .5), 9); }
      for (let i = 0; i < 2; i++) g.add(ship('trawler', x - 30 + i * 70, z + 222, h, {tint: i + 1}));
    }
    return [[20, 60, 1000]];
  },
  // ------------------------------------------------------------------ Scarborough Shoal, lagoon entrance
  // The south-east corner of the atoll: the entrance through the southern arm of the rim, the lagoon
  // north-west of it and deep water outside. That is the place's. This requirement's own are the vessels and
  // whatever is being done to the reef: fill, pipelines and the plume they raise, a wreck, a platform.
  DREDGE(g, v, ccd, rnd, {shared = false} = {}) {
    shoal(g, 'DREDGE', shared);
    spend(rnd, 27);
    const ev = [];
    if (ccd) {
      for (let i = 0; i < 11; i++) g.add(ship('trawler', -386 + i * 15, 392 + (i % 2) * 5, 4 + i % 3, {tint: i}));       // rafted across the pass, between its lips
      things.smoke(g, -330, 20, 560, 24); things.smoke(g, 520, 190, 380, 14); things.smoke(g, 60, 240, 420, 14);
    }
    if (v === 'true') {
      // three dredgers cutting inside the entrance, each pumping down a floating line to the fill on the rim
      const fill = rounded(blob(640, 150, 170, 110, rnd, 14, .25));
      const outlets = [[568,228],[608,168],[648,108]];
      const bank = sandBank(fill, outlets);
      land(g, fill, {h: 2, color: 0xefe6c6, sar: .4, kind: 'fill', edge: 'beach', finish: bank.finish});
      [[-560, 120, 60], [-330, -20, 75], [-80, -150, 55]].forEach(([x, z, h], i) => {
        g.add(ship('dredger', x, z, h));
        const [endX, endZ] = outlets[i], ashore = [endX - 48, endZ + 22];
        // The short elbow at the stern follows the vessel's yaw. Then
        // the flexible line falls to the water and bends around the quarter.
        const a = h * Math.PI / 180, sn = Math.sin(a), cs = Math.cos(a);
        const pipe = (dx, dz, y) => [x + dx * sn + dz * cs, z - dx * cs + dz * sn, y];
        things.pipeline(g, [pipe(-59.7, 6.8, 6), pipe(-62.7, 6.8, 5.5), pipe(-64, 8.2, 2.3),
          pipe(-63, 11.3, .21), pipe(-59, 14.7, .15), pipe(-47, 21.6, .15), [x + 120 + i * 60, z + 190 - i * 20, .15], [ashore[0] - 60, ashore[1] + 6, .15], [ashore[0], ashore[1], 2.4], [endX, endZ, 2.4]], bank);
        // slurry spreading where the line discharges, and the cloud each cutter raises
        const stain = things.patch(g, endX + 18, endZ - 8, 34, 22, 0x8f8468, .75, 2.06, .3);
        stain.rotation.z = .4;
        bank.settle(stain);
        things.plume(g, x + 62 * Math.sin(h * Math.PI / 180), z - 62 * Math.cos(h * Math.PI / 180), {heading: 238, length: 260, width: 26, strength: .5});
      });
      // fines washing off the fresh fill and streaming away down the outside of the reef
      things.plume(g, 700, 262, {heading: 243, length: 1150, width: 62, strength: 1});
      ev.push([-320, -20, 330], [620, 190, 220]);
    }
    if (v === 'benign') {
      const wreck = ship('fishing', 380, 250, 30, {size: 2, tint: 2}); wreck.rotation.z = .16; wreck.position.y = 1.4; g.add(wreck);
      g.add(ship('cranebarge', 300, 150, 40)); g.add(ship('survey', 170, 20, 110)); g.add(ship('survey', 470, 60, 300, {speed: 2}));
      ev.push([330, 130, 260]);
    }
    if (v === 'different') {
      g.add(ship('heavylift', -250, 130, 70)); g.add(ship('barge', -60, 250, 80)); g.add(ship('barge', -330, 300, 70));
      things.platform(g, -110, 360);
      ev.push([-180, 240, 300]);
    }
    return ev;
  },
};
