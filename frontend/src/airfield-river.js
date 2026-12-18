// Foreground details of an invented braided river on the plain. Distances
// along the bed are t. The road crossing it is parallel to the s axis.
import * as THREE from 'three';
import {hash, P} from './target-works.js';
import {floodPoint, floodBank, riverAngle, span, bridgeStation as crossing} from './country-river.js';
import {housing} from './airfield-district.js';
import {woodland} from './airfield-foliage.js';

const beam = new THREE.BoxGeometry().toNonIndexed();
const strip = new THREE.PlaneGeometry().rotateX(-Math.PI / 2).toNonIndexed();
const stone = new THREE.OctahedronGeometry(1, 0);

// Both highway approaches climb to the deck. Work in this frame so the
// painted edges, pavement, wing walls and railings all have the same slope.
function approach(d, start, end, from, to) {
  const run = end - start, angle = Math.atan2(to - from, run);
  function member(a, b, offset, width, h, colour, y) {
    const x = (a + b) * .5, rise = from + (to - from) * (x - start) / run;
    d.put(h ? beam : strip, colour, x, rise + y - h * .5, offset,
      (b - a) / Math.cos(angle), h || 1, width, 0, angle);
  }
  member(start, end, 0, 12.3, .87, P.concrete, -.048);
  member(start, end, 0, 9.51, 0, P.tarmac, 0);
  const n = Math.round(run / 3);
  for (const side of [-1, 1]) {
    member(start, end, side * 4.22, .14, 0, P.fresh, .018);
    member(start, end, side * 5.48, 1.47, .21, P.kerb, .14);
    member(start, end, side * 5.96, .32, .54, P.white, .66);
    member(start, end, side * 5.96, .14, .12, P.galv, 1.24);
    for (let i = 0; i < n; i++) {
      const t = i / n;
      d.box(start + run * t, side * 5.96, .15, .15, .52, P.steel, from + t * (to - from) + .62);
    }
  }
  for (let i = 0; i < n - 2; i += 3) {
    const x = start + (i + 1) * run / n;
    member(x, x + 3.15, 0, .17, 0, P.plant, .019);
  }
  if (angle) {
    // A skewed trapezoidal fill retains each climb to the two abutments.
    const up = to > from ? 1 : -1, high = Math.max(from, to) - .62;
    d.taper((start + end) * .5, 0, run + .4, 18, high + .16, P.old, -.16, 0, .018, .68, .49 * up);
  }
}

export function riverBridge(d) {
  const north = floodBank(crossing, -1) - 61;
  const south = floodBank(crossing, 1) + 61;
  const low = north - 95, high = south + 95;
  const yaw = riverAngle - Math.PI / 2;
  const lots = housing(d);
  const left = floodPoint(crossing, low), right = floodPoint(crossing, high);
  lots.plots.street(left, right, 16);
  d.in(...floodPoint(crossing, 0), yaw, () => {
    d.claim((low + high) / 2, 0, high - low, 17, 2);
    const deck = 5.72;
    lots.roads.push({bridge: true, line: [
      [...left, .059], [...floodPoint(crossing, north), deck],
      [...floodPoint(crossing, south), deck], [...right, .059],
    ]});
    approach(d, low, north, .059, deck);
    approach(d, north, south, deck, deck);
    approach(d, south, high, deck, .059);
    for (const side of [-1, 1]) {
      d.box((north + south) / 2, side * 4.4, south - north, .91, .84, P.old, deck - 1.75);
      d.box((north + south) / 2, side * 1.47, south - north, .91, .84, P.old, deck - 1.75);
      for (const x of [north, south]) {
        d.box(x, side * 5.92, 1.15, .51, 1.37, P.concrete, deck - .04);
        d.box(x, side * 5.92, 1.21, .67, .18, P.white, deck + 1.33);
      }
    }
    const n = Math.round((south - north) / 28);
    for (let i = 0; i <= n; i++) {
      const x = north + i * (south - north) / n;
      if (i % 2 === 0) d.plate(x, 0, .12, 9.42, P.dark, deck + .026);
      if (!i || i === n) {
        d.box(x, 0, 2.9, 13.1, deck - .54, P.concrete, -.37);
        continue;
      }
      d.box(x, 0, 2.3, 12.08, .82, P.render, deck - 2.55);
      for (const side of [-1, 1]) {
        d.cyl(x, side * 3.96, .72, deck - 2.14, P.concrete, -.41);
        d.cyl(x, side * 3.96, 1.2, 1.1, P.old, -.27);
      }
      if (i % 2) {
        const sign = i % 4 === 1 ? -1 : 1;
        (lots.courtLamps ??= []).push([...d.where(x, sign * 5.37),
          sign * Math.sin(yaw), sign * Math.cos(yaw), true, i * 41, true, deck + .14]);
      }
    }
  });
  return {west: left, east: right};
}

// Undercut banks, a low alluvial terrace, and the old high-water line. Put
// trees and stones on the same sampled sections as the coloured triangles.
export function woodedBanks(g, d, floor, leaves, banks) {
  const trees = [];
  const n = Math.ceil(span / 7.8);
  for (const side of [-1, 1]) {
    const frames = [];
    for (let i = 0; i <= n; i++) {
      const t = span * i / n, h = k => hash(816 * side + i, k);
      const wave = .64 * Math.sin(t / 63 + side) + .21 * Math.sin(t / 21) + .15 * Math.sin(t / 8);
      const fade = Math.min(1, t / 145, (span - t) / 145, Math.max(0, (Math.abs(t - crossing) - 10) / 23));
      const crown = (1.8 + 1.12 * Math.sin(t / 193) + .55 * wave + .66 * h(1)) * fade;
      const w = 1 + .38 * wave + .32 * (h(17) - .5);
      const s = floodBank(t, side);
      const point = (offset, height) => {
        const [x, z] = floodPoint(t, s + side * (offset * w + wave * 5));
        return [x, height, z];
      };
      const ridge = Math.max(.42 * fade, crown), base = .45 * fade;
      const row = [point(-17, -.31), point(-7, base), point(-2, ridge * .7),
        point(5, ridge), point(14, ridge * .86), point(23, ridge * .55), point(36, -.14)];
      frames.push(row);
      if (fade < .82) continue;
      // Open stretches of gravel alternate with thickets on the outer
      // bends. Keep gaps on the approaches so both bridgeheads read.
      const orchard = .29 + .37 * Math.sin(t / 168 + side) + .29 * Math.sin(t / 38);
      const leafy = Math.min(1, .19 + Math.abs(t - crossing) / 157);
      for (let j = 0; j < 8; j++) {
        if (h(20 + j) > leafy * (.09 + .68 * orchard)) continue;
        const [x, y, z] = row[2 + j % 4];
        const size = 2.1 + h(30 + j) * (4.7 + orchard * 4.8);
        const a = x + (h(40 + j) - .5) * 6, b = z + (h(50 + j) - .5) * 6;
        if (d.taken(a, b, size * .39)) continue;
        trees.push([a, floor + y - .42, b, size]);
      }
      if (h(3) > .29) {
        const r = .38 + 1.47 * h(4);
        const [x, y, z] = point(-7 - 9 * h(5), .31);
        d.put(stone, h(6) > .5 ? P.rockLight : P.rock, x, y, z, r * 1.66, r * .52, r, h(7) * 6, h(8) * .32);
      }
    }
    banks.strip(frames, [0xb3a98f, 0xa4977f, 0x817559, 0x655d43, 0x566337, 0x596b39, 0x425534], side);
  }
  woodland(g, [trees], leaves, true, true, 8600);
}
