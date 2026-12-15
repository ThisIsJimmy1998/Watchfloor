// Fiery Cross Reef: the radar pads under construction on the north spit, and the airfield apron.
// x is east, z is south, in metres from the target's centre. Each scene returns its evidence anchors [x, z, radius].
import * as THREE from 'three';
import {M, C, ship, things, box, cyl, disc} from './target-models.js';
import {sea, land, rect, dress, raised, shelf, blob, shallows, grid} from './target-ground.js';

export const fieryCross = {
  // ------------------------------------------------------------------ Fiery Cross Reef, north spit
  RADARS(g, v, ccd, rnd) {
    sea(g, 1400, 0x17485e);
    shallows(g, 0, 80, 900, 620, 0x2d8d92, .5); shallows(g, -40, 60, 640, 420, 0x4fb3ad, .55);
    land(g, blob(-20, 60, 520, 300, rnd, 26, .1), {h: 2.6});
    land(g, [[-700, 250], [700, 110], [700, 170], [-700, 310]], {h: 2.9, color: C.tarmac, sar: .1});
    for (const [x, z] of [[-300, 150], [-200, 135], [140, 250], [260, 240]]) things.building(g, x, z, 60, 26, 8).position.y += 2.6;
    dress(g, rnd, -420, -40, 420, 100, {trees: 26, huts: 10, y: 2.6});
    land(g, blob(10, -110, 360, 120, rnd, 16, .12), {h: 2.8, color: 0xcdbd95});
    const pads = [[-150, -120], [130, -110]], top = raised(g, 2.8);
    for (const [x, z] of pads) things.pad(top, x, z, 62, v !== 'benign');
    if (ccd) { for (const [x, z] of pads) { things.tarp(top, x, z, 50, 44); things.tarp(top, x + 60, z + 46, 30, 16); } return pads.map(([x, z]) => [x, z, 55]); }
    if (v === 'true') pads.forEach(([x, z], i) => things.radar(top, x, z, i * 1.3));
    if (v === 'benign') { things.dome(top, pads[0][0], pads[0][1]); things.plant(top, pads[1][0], pads[1][1]); }
    if (v === 'different') { for (const [x, z] of pads) { things.tel(top, x - 14, z - 6, .5); things.tel(top, x + 14, z + 8, .5); } things.truck(top, 0, -86, .2); things.mobileCrane(top, 14, -70, 30); }
    return pads.map(([x, z]) => [x, z, 55]);
  },
  // ------------------------------------------------------------------ Fiery Cross Reef, apron
  FIGHTERS(g, v, ccd, rnd) {
    sea(g, 1200, 0x17485e);
    shallows(g, 0, 0, 1100, 640, 0x3a9c9c, .5);
    land(g, blob(0, 0, 760, 400, rnd, 24, .07), {h: 2.6});
    land(g, rect(-800, 120, 800, 180), {h: 2.9, color: C.tarmac, sar: .1});
    for (let i = -7; i <= 7; i++) box(g, i * 100, 150, 30, 1.2, .05, M(C.white, .1, .5), 2.92);
    land(g, rect(-300, -150, 300, 60), {h: 2.9, color: C.concrete, sar: .16});
    land(g, rect(-40, 60, 40, 120), {h: 2.9, color: C.concrete, sar: .16});
    for (const x of [-250, -150, 150, 250]) things.building(g, x, -200, 60, 44, 11, 0x9c9f93).position.y += 2.6;
    things.building(g, 0, -215, 90, 30, 14, 0xb9b5a8).position.y += 2.6;
    dress(g, rnd, -640, -330, 640, -250, {trees: 30, huts: 8, y: 2.6});
    for (let i = -5; i <= 5; i++) box(g, i * 56, -45, 1, 190, .05, M(C.yellow, .1, .5), 2.92);
    const spots = [], top = raised(g, 2.9);
    grid(8, 4, -150, -80, 100, 80, (x, z, i) => spots.push([x, z, i]));
    for (const [x, z, i] of spots) {
      if (v === 'true') { things.fighter(top, x, z, Math.PI / 2 + .04 * (i % 3 - 1)); things.bowser(top, x + 22, z + 12, .3); things.trolley(top, x - 14, z + 9); things.trolley(top, x - 14, z - 9); }
      if (v === 'benign') things.fighter(top, x, z, Math.PI / 2 + .3 * (rnd() - .5), true, i === 2 || i === 5);
      if (v === 'different') things.uav(top, x, z, Math.PI / 2);
    }
    if (v === 'different') for (const x of [-210, 0, 210]) things.van(top, x, -128, 0);
    return [[0, -40, 230]];
  },
};
