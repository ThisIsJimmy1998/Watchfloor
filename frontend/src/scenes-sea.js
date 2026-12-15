// Open water and the shoals: the Bashi Channel (mid-strait and northern entrance) and Scarborough Shoal
// (the lee of the bank, the waters east of it, the lagoon entrance).
// x is east, z is south, in metres from the target's centre. Each scene returns its evidence anchors [x, z, radius].
import * as THREE from 'three';
import {M, C, ship, things, box, cyl, disc} from './target-models.js';
import {sea, land, rect, dress, raised, shelf, blob, shallows, grid} from './target-ground.js';

export const seas = {
  // ------------------------------------------------------------------ Bashi Channel, mid-strait
  COMBATANTS(g, v) {
    sea(g, 3600, 0x10344f);
    if (v === 'true') { g.add(ship('destroyer', -40, -420, 184, {speed: 16})); g.add(ship('destroyer', 30, 470, 184, {speed: 16, helicopter: true})); return [[0, 20, 700]]; }
    if (v === 'benign') { g.add(ship('cable', 0, -60, 186, {speed: 6})); g.add(ship('tug', 150, 120, 186, {speed: 6})); return [[60, 20, 420]]; }
    g.add(ship('tender', -20, -260, 184, {speed: 9})); g.add(ship('submarine', 40, 240, 184, {speed: 9}));
    return [[10, 0, 520]];
  },
  // ------------------------------------------------------------------ Bashi Channel, northern entrance
  BARRIER(g, v, ccd, rnd) {
    sea(g, 3200, 0x11374f);
    land(g, blob(-1750, -700, 520, 900, rnd, 20, .2), {h: 14, color: 0x5f6f55});
    land(g, blob(1500, 900, 200, 140, rnd, 14, .25), {h: 9, color: 0x5f6f55});
    shallows(g, -1750, -700, 640, 1040, 0x2b7480, .4); shallows(g, 1500, 900, 290, 220, 0x2b7480, .4);
    dress(g, rnd, -2100, -1400, -1380, 0, {trees: 90, huts: 0, y: 14});
    if (v === 'true') {
      for (let i = 0; i < 74; i++) things.pontoon(g, -1250 + i * 16.4, -260 + i * 1.6, -.097);
      g.add(ship('workboat', -20, -150, 96)); g.add(ship('workboat', 40, -40, 80));
      for (let i = 0; i < 5; i++) things.pontoon(g, 30 + i * 3, -24 + i * 5, 1.2);
      return [[-640, -200, 700]];
    }
    if (v === 'benign') {
      for (let i = 0; i < 10; i++) { things.pen(g, -620 + i * 96, 330 - i * 78); things.patch(g, -660 + i * 96, 362 - i * 78, 26, 9, 0xe6efef, .35, .1, .2).rotation.z = .68; }
      g.add(ship('workboat', 400, -470, 52, {speed: 4})); g.add(ship('workboat', 470, -400, 52, {speed: 4}));
      return [[-180, -20, 640]];
    }
    g.add(ship('workboat', -420, -210, 92, {speed: 5, spheres: true})); g.add(ship('workboat', 330, 40, 272, {speed: 5, spheres: true}));
    for (let i = 0; i < 4; i++) things.patch(g, -900 + i * 330, -150 + (i % 2) * 130, 150, 5, 0xd5e2e4, .22, .1, .12);
    return [[-40, -90, 560]];
  },
  // ------------------------------------------------------------------ Scarborough Shoal, lee of the bank
  MILITIA(g, v, ccd, rnd) {
    sea(g, 2200, 0x143f58);
    shallows(g, -300, -900, 1500, 560, 0x2c8a90, .55); shallows(g, -300, -980, 1250, 420, 0x55b7ae, .6);
    land(g, blob(-380, -820, 210, 46, rnd, 16, .2), {h: 1.4, color: 0xe2d6b4});
    const ev = [], centres = [[-520, -190], [60, -40], [560, -260]];
    if (v === 'benign' || ccd) {
      for (let i = 0; i < 40; i++) {
        const x = -900 + rnd() * 1800, z = -520 + rnd() * 820, h = 60 + rnd() * 40;
        g.add(ccd ? ship('trawler', x, z, h, {tint: i, speed: i % 3 ? 0 : 3}) : ship('fishing', x, z, h, {tint: i, size: i}));
        if (ccd) { const a = (270 - h) * Math.PI / 180; for (let k = 1; k < 6; k++) things.patch(g, x + Math.cos(a) * (34 + k * 13), z + Math.sin(a) * (34 + k * 13), 1.6, 1.6, C.orange, .9, .5, .15); }
      }
      if (!ccd) for (let i = 0; i < 5; i++) g.add(ship('fishing', -470 + i * 44, -790 + (i % 2) * 8, 20 + i * 30, {tint: i + 2, size: 0}));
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
    sea(g, 5200, 0x0f3350);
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
  DREDGE(g, v, ccd, rnd) {
    sea(g, 2400, 0x134058);
    shallows(g, -500, -300, 1700, 1300, 0x2a8a93, .55); shallows(g, -700, -420, 1300, 950, 0x4fb5ad, .6); shallows(g, -900, -520, 900, 640, 0x7fd0c0, .5);
    // the reef rim, broken by the entrance
    land(g, [[-200, 420], [520, 300], [960, -120], [1020, -700], [930, -700], [870, -160], [470, 210], [-200, 330]], {h: 1.1, color: 0xcfc8a6, sar: .2});
    land(g, [[-420, 440], [-1500, 380], [-1500, 300], [-420, 350]], {h: 1.1, color: 0xcfc8a6, sar: .2});
    const ev = [];
    if (ccd) {
      for (let i = 0; i < 11; i++) g.add(ship('trawler', -410 + i * 21, 395 + (i % 2) * 5, 4 + i % 3, {tint: i}));
      things.smoke(g, -330, 20, 560, 24); things.smoke(g, 520, 190, 380, 14); things.smoke(g, 60, 240, 420, 14);
    }
    if (v === 'true') {
      [[-560, 120, 60], [-330, -20, 75], [-80, -150, 55]].forEach(([x, z, h], i) => {
        g.add(ship('dredger', x, z, h));
        things.pipeline(g, [[x - 40, z + 40], [x + 120 + i * 60, z + 190 - i * 20], [520 + i * 40, 250 - i * 60]]);
      });
      land(g, blob(640, 150, 170, 110, rnd, 14, .25), {h: 1.6, color: 0xefe6c6, sar: .4});
      things.patch(g, 760, 330, 300, 130, 0xb9c9b0, .55, .1, .08).rotation.z = -.5;
      ev.push([-320, -20, 330], [620, 190, 220]);
    }
    if (v === 'benign') {
      const wreck = ship('fishing', 380, 250, 30, {size: 2, tint: 2}); wreck.rotation.z = .16; wreck.position.y = 1.4; g.add(wreck);
      g.add(ship('cranebarge', 300, 150, 40)); g.add(ship('survey', 170, 20, 110)); g.add(ship('survey', 470, 60, 300, {speed: 2}));
      things.patch(g, 420, 110, 90, 40, 0xb9c9b0, .4, .1, .08);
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
