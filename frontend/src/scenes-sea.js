// Open water and the shoals: the Bashi Channel (mid-strait and northern entrance) and Scarborough Shoal
// (the lee of the bank, the waters east of it, the lagoon entrance).
// x is east, z is south, in metres from the target's centre. Each scene returns its evidence anchors [x, z, radius].
import {M, C, ship, things, box} from './target-models.js';
import {sea, land, dress, blob, shallows, reef, rounded} from './target-ground.js';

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

export const seas = {
  // ------------------------------------------------------------------ Bashi Channel, mid-strait
  COMBATANTS(g, v) {
    sea(g, 3600, 0x10344f, STRAIT);
    if (v === 'true') { g.add(ship('destroyer', -40, -420, 184, {speed: 16})); g.add(ship('destroyer', 30, 470, 184, {speed: 16, helicopter: true})); return [[0, 20, 700]]; }
    if (v === 'benign') { g.add(ship('cable', 0, -60, 186, {speed: 6})); g.add(ship('tug', 150, 120, 186, {speed: 6})); return [[60, 20, 420]]; }
    g.add(ship('tender', -20, -260, 184, {speed: 9})); g.add(ship('submarine', 40, 240, 184, {speed: 9}));
    return [[10, 0, 520]];
  },
  // ------------------------------------------------------------------ Bashi Channel, northern entrance
  // A steep volcanic island on the west side of the entrance and an islet to the south-east, each on a
  // narrow fringing reef, with deep water between them.
  BARRIER(g, v, ccd, rnd) {
    sea(g, 3200, 0x11374f, STRAIT);
    const island = rounded(blob(-1750, -700, 520, 900, rnd, 20, .2));
    land(g, island, {h: 5, color: 0x5f6f55, kind: 'scrub', edge: 'beach', relief: 190});
    land(g, rounded(blob(1500, 900, 200, 140, rnd, 14, .25)), {h: 4, color: 0x5f6f55, kind: 'scrub', edge: 'beach', relief: 70});
    shallows(g, -1750, -700, 640, 1040, 0x2b7480, .4, {depth: 5, reef: true}); shallows(g, 1500, 900, 300, 235, 0x2b7480, .4, {depth: 4, reef: true});
    dress(g, rnd, -2100, -1500, -1250, 200, {trees: 230, huts: 0, y: 14}); dress(g, rnd, 1320, 780, 1680, 1020, {trees: 26, huts: 0, y: 9});
    if (v === 'true') {
      // the barrier leaves the island's beach and runs straight across the entrance to the craft laying it
      const far = [-40, -142], dx = far[0] + 1500, dz = far[1] + 284, len = Math.hypot(dx, dz), ux = dx / len, uz = dz / len;
      let d = 0;
      while (d < len && within(island, -1500 + ux * d, -284 + uz * d)) d += 2;
      const shore = [-1500 + ux * d, -284 + uz * d];
      things.boom(g, [shore[0] + ux * 3, shore[1] + uz * 3], far);
      // made fast ashore: a deadman on the berm and two chains down the beach
      box(g, shore[0] - ux * 14, shore[1] - uz * 14, 3, 3, 1.6, M(C.concrete, .6, .5), 2.6).rotation.y = -Math.atan2(uz, ux);
      things.cable(g, [[shore[0] - ux * 14 - uz * 1, shore[1] - uz * 14 + ux * 1], [shore[0] + ux * 4 - uz * 1.4, shore[1] + uz * 4 + ux * 1.4]], 1.2);
      things.cable(g, [[shore[0] - ux * 14 + uz * 1, shore[1] - uz * 14 - ux * 1], [shore[0] + ux * 4 + uz * 1.4, shore[1] + uz * 4 - ux * 1.4]], 1.2);
      g.add(ship('workboat', -20, -150, 96)); g.add(ship('workboat', 40, -40, 80));
      for (let i = 0; i < 5; i++) things.pontoon(g, 30 + i * 3, -24 + i * 5, 1.2);
      return [[-640, -200, 700]];
    }
    if (v === 'benign') {
      // ten pens in a string on one tow, running up the channel behind two tenders
      const pens = Array.from({length: 10}, (_, i) => [-620 + i * 96, 330 - i * 78]);
      for (const [x, z] of pens) things.pen(g, x, z, {heading: 51, speed: 4});
      things.cable(g, pens); things.cable(g, [pens[9], [400 - 12, -470 + 9]]); things.cable(g, [pens[9], [470 - 12, -400 + 9]]);
      g.add(ship('workboat', 400, -470, 52, {speed: 4})); g.add(ship('workboat', 470, -400, 52, {speed: 4}));
      return [[-180, -20, 640]];
    }
    // two craft laying on parallel runs across the channel, each run a lane's width south of the last
    g.add(ship('workboat', -420, -210, 90, {speed: 5, spheres: true})); g.add(ship('workboat', 330, 40, 270, {speed: 5, spheres: true}));
    const lanes = (rows, x0, x1, end) => { const pts = []; rows.forEach((z, i) => { const from = i % 2 ? x1 : x0, to = i % 2 ? x0 : x1; pts.push([from, z], [i === rows.length - 1 ? end : to, z]);
      if (i < rows.length - 1) pts.push([to + (to > from ? 62 : -62), (z + rows[i + 1]) / 2]); }); return pts; };
    things.track(g, lanes([-470, -340, -210], -1050, 700, -445)); things.track(g, lanes([300, 170, 40], 700, -1050, 355));
    return [[-40, -90, 560]];
  },
  // ------------------------------------------------------------------ Scarborough Shoal, lee of the bank
  // The south side of the bank: the lagoon at the top of the frame, then the reef flat awash with a sand cay
  // on it, then deep water in its lee where the vessels lie.
  MILITIA(g, v, ccd, rnd) {
    sea(g, 2200, 0x143f58, SHOAL);
    const rim = [[-1500, -640], [-760, -575], [-60, -545], [640, -585], [1500, -690]];
    shallows(g, -200, -1330, 1800, 600, 0x55b7ae, .6, {depth: 11, reef: true});
    reef(g, rim, 420, {depth: 6}); reef(g, rim, 250, {depth: .4});
    land(g, rounded(blob(-380, -590, 190, 40, rnd, 16, .2)), {h: 1.4, color: 0xe2d6b4, kind: 'sand', edge: 'beach'});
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
  SAG(g, v, ccd, rnd) {
    sea(g, 5200, 0x0f3350, {wind: {from: 48, speed: 7.5}, swell: {from: 58, height: 1.6, length: 135}});
    if (v === 'true') {
      g.add(ship('cruiser', 0, 0, 120, {speed: 12, helicopter: true}));
      for (const [x, z, h] of [[-760, -560, true], [-620, 640, false], [820, 250, true]]) g.add(ship('frigate', x, z, 120, {speed: 12, helicopter: h}));
      return [[0, 0, 1100]];
    }
    if (v === 'benign') { [[-700, -480, 40, 210], [420, -620, 135, 225], [-300, 560, 250, 190], [900, 380, 10, 200]].forEach(([x, z, h, L]) => g.add(ship('bulk', x, z, h, {L}))); return [[60, -40, 1100]]; }
    for (const [x, z, h] of [[-520, -220, 80], [560, 260, 100]]) {
      g.add(ship('replenishment', x, z, h)); g.add(ship('tanker', x + 40, z + 190, h));
      for (let i = 0; i < 3; i++) { g.add(ship('trawler', x - 60 + i * 62, z + 30 + (i % 2 ? 0 : 0), h, {tint: i})); box(g, x - 60 + i * 62, z + 18, 1, 8, .5, M(C.black, .5, .5), 9); }
      for (let i = 0; i < 2; i++) g.add(ship('trawler', x - 30 + i * 70, z + 222, h, {tint: i + 1}));
    }
    return [[20, 60, 1000]];
  },
  // ------------------------------------------------------------------ Scarborough Shoal, lagoon entrance
  // The south-east corner of the atoll. The rim is a reef flat awash, 200 m wide, with the swell breaking
  // along its outer edge and nothing dry on it but a few rocks; the lagoon lies north-west of it and the one
  // entrance cuts the southern arm. Deep water lies outside.
  DREDGE(g, v, ccd, rnd) {
    sea(g, 2400, 0x134058, SHOAL);
    const east = [[-130, 363], [495, 255], [915, -140], [975, -700], [1000, -1400]], west = [[-490, 398], [-1500, 340]];
    shallows(g, -600, -700, 1450, 1105, 0x4fb5ad, .6, {depth: 13, reef: true});
    for (const arm of [east, west]) { reef(g, arm, 390, {depth: 5}); reef(g, arm, 205, {depth: .35}); }
    for (const [x, z, r] of [[905, -330, 11], [-980, 372, 8], [150, 318, 6]]) land(g, rounded(blob(x, z, r, r * .7, rnd, 9, .3), 2), {h: 1.5, color: 0x6e6b63, kind: 'rock', sar: .5});
    const ev = [];
    if (ccd) {
      for (let i = 0; i < 11; i++) g.add(ship('trawler', -410 + i * 21, 395 + (i % 2) * 5, 4 + i % 3, {tint: i}));
      things.smoke(g, -330, 20, 560, 24); things.smoke(g, 520, 190, 380, 14); things.smoke(g, 60, 240, 420, 14);
    }
    if (v === 'true') {
      // three dredgers cutting inside the entrance, each pumping down a floating line to the fill on the rim
      land(g, rounded(blob(640, 150, 170, 110, rnd, 14, .25)), {h: 2, color: 0xefe6c6, sar: .4, kind: 'fill', edge: 'beach'});
      [[-560, 120, 60], [-330, -20, 75], [-80, -150, 55]].forEach(([x, z, h], i) => {
        g.add(ship('dredger', x, z, h));
        const ashore = [520 + i * 40, 250 - i * 60];
        things.pipeline(g, [[x - 40, z + 40, .15], [x + 120 + i * 60, z + 190 - i * 20, .15], [ashore[0] - 60, ashore[1] + 6, .15], [ashore[0], ashore[1], 2.4], [ashore[0] + 48, ashore[1] - 22, 2.4]]);
        // slurry spreading where the line discharges, and the cloud each cutter raises
        things.patch(g, ashore[0] + 66, ashore[1] - 30, 34, 22, 0x8f8468, .75, 2.06, .3).rotation.z = .4;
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
