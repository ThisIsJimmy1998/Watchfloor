// Yulin Naval Base, Hainan: the east pier, the basin and harbour mouth, and the submarine piers.
// x is east, z is south, in metres from the target's centre. Each scene returns its evidence anchors [x, z, radius].
import * as THREE from 'three';
import {M, C, ship, things, box, cyl, disc} from './target-models.js';
import {sea, land, rect, dress, raised, shelf, blob, shallows, grid} from './target-ground.js';

export const yulin = {
  // ------------------------------------------------------------------ Yulin, east pier
  AMPHIB(g, v, ccd, rnd) {
    sea(g, 2400);
    land(g, rect(-1400, -1300, 1400, -210), {color: 0x6b7559});
    shelf(g, -1400, -260, 1400, -90);
    dress(g, rnd, -1380, -1250, 1380, -230, {trees: 150, huts: 26, keep: (x, z) => !(x > -700 && x < 700 && z > -720) && Math.abs(z + 555) > 26});
    land(g, rect(-640, -520, 640, -196), {h: 4.2, color: C.concrete, sar: .22});
    box(g, 0, -198, 1280, 3, .4, M(0x55595c, .3, .5), 4.2);
    for (let i = 0; i < 17; i++) box(g, -620 + i * 77.5, -200, 1.6, 1.6, 1.2, M(C.yellow, .8, .5), 4.2);
    for (const x of [-560, 560]) things.mobileCrane(g, x, -226, 90, 4.2);
    grid(36, 12, 420, -300, 13, 7, (x, z, i) => box(g, x, z, 12, 2.5, 2.6 * (1 + (i % 3 === 0 ? 1 : 0)), M([0x9a3b32, 0x2e6a83, 0x8a7a55, 0x3f6b4f][i % 4], .9, .55), 4.2));
    land(g, rect(700, -205, 760, 420), {h: 3.5, color: 0x77766f, sar: .5});
    for (const [x, z, l, w] of [[-430, -640, 150, 50], [-230, -640, 150, 50], [-20, -650, 180, 60], [240, -640, 150, 50], [470, -640, 110, 70]])
      things.building(g, x, z, l, w, 13, 0xb9b5a8).position.y += 3;
    land(g, rect(-1400, -565, 1400, -545), {h: 3.2, color: C.tarmac, sar: .12});
    const xs = [-405, -135, 135, 405], berth = [];
    const fleet = {true: ['lhd', 'lhd', 'lhd', 'lhd'], benign: ['roro', 'roro', 'hospital', 'roro'], different: ['minelayer', 'auxiliary', 'minelayer', 'auxiliary']}[v];
    fleet.forEach((kind, i) => { const s = ship(kind, xs[i], -196 + 9 + ({lhd: 18, roro: 13.5, hospital: 12.5, minelayer: 7.5, auxiliary: 8.5}[kind]), 90); g.add(s); berth.push(s); });
    const top = raised(g, 4.2);
    if (v === 'true') { grid(108, 27, -520, -470, 9.5, 14, (x, z) => things.vehicle(top, x, z, 0)); grid(24, 12, 230, -470, 12, 16, (x, z) => things.truck(top, x, z, Math.PI / 2)); }
    if (v === 'benign') { grid(12, 6, -360, -440, 22, 20, (x, z) => things.bus(top, x, z, .12));
      for (const [x, z] of [[-60, -300], [120, -330], [-250, -290], [330, -300]]) things.crowd(top, x, z, 70, 34); }
    if (v === 'different') { things.mines(top, -300, -440, 6, 34); things.mines(top, 130, -440, 6, 34);
      things.mobileCrane(top, -400, -240, 80); things.mobileCrane(top, 140, -240, 100); things.mines(top, -390, -262, 1, 8); }
    if (ccd) { for (const s of berth) things.net(g, s.userData.x, s.userData.z, 262, 60); things.net(g, -200, -420, 520, 150); things.smoke(g, 60, -60, 300, 14); things.smoke(g, -420, -160, 220, 9); }
    return [...xs.map(x => [x, -178, 120]), [-100, -420, 260]];
  },
  // ------------------------------------------------------------------ Yulin, basin and harbour mouth
  SORTIE(g, v, ccd, rnd) {
    sea(g, 4200);
    land(g, rect(-2600, -2600, 2600, -1210), {color: 0x6b7559});
    shelf(g, -2600, -1260, 2600, -1060);
    dress(g, rnd, -2500, -2500, 2500, -1240, {trees: 220, huts: 40, keep: (x, z) => !(x > -720 && x < 720 && z > -1640)});
    land(g, rect(-640, -1420, 640, -1196), {h: 4.2, color: C.concrete, sar: .22});
    for (const x of [-430, -150, 130, 400]) things.building(g, x, -1520, 170, 55, 13).position.y += 3;
    // two rock breakwaters leave a 520 m mouth
    land(g, [[-2600, 120], [-320, 60], [-260, 130], [-2600, 230]], {h: 5, color: 0x6e6b63, sar: .55});
    land(g, [[2600, 60], [320, 20], [260, 90], [2600, 180]], {h: 5, color: 0x6e6b63, sar: .55});
    const xs = [-405, -135, 135, 405], atPier = () => xs.map(x => g.add(ship('lhd', x, -1168, 90)));
    const ev = [];
    if (ccd) {                                           // netted hull shapes at the pier, smoke across the basin
      for (const x of xs) { box(g, x, -1168, 230, 34, 12, M(0x8a8f8a, .06, .5)); things.net(g, x, -1168, 262, 60); }
      things.smoke(g, 0, -600, 520, 16); things.smoke(g, 0, 80, 420, 12);
      return [...xs.map(x => [x, -1168, 130]), [0, 300, 500]];
    }
    if (v === 'true') { [420, 780, 1140, 1500].forEach((z, i) => g.add(ship('lhd', 30 + i * 14, z, 180, {speed: 15}))); ev.push([40, 900, 700], [0, -1168, 500]); }
    if (v === 'benign') { [[-520, -520, 70], [-170, -360, 95], [230, -480, 80], [560, -300, 110]].forEach(([x, z, h]) => g.add(ship('lhd', x, z, h, {awning: 14.4})));
      ev.push([0, -420, 650], [0, -1168, 500]); }
    if (v === 'different') { atPier(); for (let i = 0; i < 8; i++) g.add(ship('fac', -30 + (i % 2) * 22, -150 + i * 175, 180, {speed: 30})); ev.push([0, 480, 700], [0, -1168, 500]); }
    return ev;
  },
  // ------------------------------------------------------------------ Yulin, submarine piers
  SUBS(g, v, ccd, rnd) {
    sea(g, 2000);
    land(g, rect(-1300, -1300, 1300, -160), {color: 0x68735a});
    shelf(g, -1300, -200, 1300, -70);
    dress(g, rnd, -1250, -1250, 1250, -440, {trees: 130, huts: 22});
    land(g, rect(-700, -420, 700, -150), {h: 4, color: C.concrete, sar: .22});
    shallows(g, -120, -40, 760, 150, 0x2f7f8d, .5); shallows(g, -470, 420, 260, 130, 0x2f7f8d, .5);
    land(g, rect(-1300, 240, -520, 900), {color: 0x68735a});
    dress(g, rnd, -1280, 300, -720, 880, {trees: 50, huts: 6});
    const piers = [-450, -250, -50, 150], ev = [];
    for (const x of piers) land(g, rect(x - 9, -150, x + 9, 20), {h: 3.6, color: 0x8d8e8a, sar: .5});
    land(g, rect(430, -150, 440, 110), {h: 3.6, color: 0x8d8e8a, sar: .5}); for (let i = 0; i < 5; i++) land(g, rect(412, -100 + i * 44, 458, -92 + i * 44), {h: 3.6, color: 0x8d8e8a, sar: .5});
    const home = v === 'different' ? [0, 1, 2, 3] : [0, 2];
    piers.forEach((x, i) => {
      if (home.includes(i)) g.add(ship('ssbn', x + 17, -62, 0));
      else if (ccd) things.cover(g, x + 17, -62, 138, 14, Math.PI / 2);
      ev.push([x + 17, -62, 80]);
    });
    // dry docks cut into the north side
    for (const [i, x] of [[0, -330], [1, -130]]) {
      const dry = v === 'benign';
      box(g, x, -300, 40, 190, .4, M(dry ? 0x7f8082 : 0x1b4258, dry ? .3 : .04, dry ? .5 : .15), 4.2).receiveShadow = true;
      box(g, x, -204, 40, 5, dry ? 7 : .6, M(C.dark, .8, .5), 4.2);
      if (dry) { const s = ship('ssbn', x, -300, 0); s.position.y = 4.6; g.add(s); things.staging(g, x, -300, 150, 20); }
      ev.push([x, -300, 110]);
    }
    for (const x of [-560, 330]) things.building(g, x, -330, 130, 60, 16, 0xb3b0a4).position.y += 4;
    // attack-submarine piers to the south-west
    const south = [[-560, 330], [-560, 400], [-560, 470]];
    for (const [x, z] of south) land(g, rect(x, z - 7, x + 150, z + 7), {h: 3.4, color: 0x8d8e8a, sar: .5});
    if (v !== 'different') for (const [x, z] of south) g.add(ship('ssn', x + 90, z + 16, 90));
    g.add(ship('tender', v === 'different' ? -180 : -330, v === 'different' ? 610 : 545, v === 'different' ? 118 : 90, v === 'different' ? {speed: 3} : {}));
    if (v === 'different') { g.add(ship('tug', -60, 560, 140, {speed: 3})); }
    if (ccd) things.smoke(g, -430, 420, 190, 8);
    ev.push([-470, 400, 170]);
    return ev;
  },
};
