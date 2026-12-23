// Dockside scenery drawn into the same draft as its host buildings.
// All dimensions are metres. These fittings stay fixed in every variant.
import * as THREE from 'three';
import {tone} from './target-core.js';
import {P, hash, paint} from './target-works.js';

const sides = [-1, 1], cross = Math.PI / 2;
const tar = tone(0x66686b, .13, .63), shoulder = tone(0x848486, .16, .6);
const seam = paint(0x515457, tar), edge = paint(0xe0ddcf, tar), ochre = paint(0xe1ad42, tar);
const zinc = tone(0x898b87, .85, .53), chalk = paint(0xe8e1ce), faded = paint(0xd8a24b);

// The inside fillet between perpendicular strips of paving. A curved edge
// leaves enough room for a truck to swing across from a loading aisle.
const fillet = (() => {
  const p = [], pt = k => [1 - Math.cos(k * cross / 9), 0, 1 - Math.sin(k * cross / 9)];
  for (let i = 0; i < 9; i++) p.push(0, 0, 0, ...pt(i), ...pt(i + 1));
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.computeVertexNormals();
  return g;
})();

function junction(d, along, across, a, b, det, radius) {
  const exits = (u, n, dir) => sides.filter(s => s * dir > 0 ? u < n - .01 : u > .01);
  const horiz = exits(along, a.length, 1), vert = exits(across, b.length, det);
  const x = along, hw = b.width / 2, hh = a.width / 2;
  for (const sx of horiz) for (const sz of vert) {
    const start = Math.atan2(-sz, -sx) - Math.PI / 4;
    const yaw = Math.PI / 4 - Math.atan2(sz, sx);
    d.put(fillet, tar, x + sx * hw, .11, sz * hh, radius, 1, radius, yaw);
    const cx = x + sx * (hw + radius), cz = sz * (hh + radius);
    d.arc(cx, cz, radius + .57, start, start + cross, .23, a.width > 7 ? edge : ochre, .143, 9);
    d.arc(cx, cz, radius + 1.56, start, start + cross, .21, seam, .127, 9);
  }
  // A T-junction has one straight edge, uninterrupted by the side street.
  if (horiz.length === 2 && vert.length === 1)
    d.plate(x, -vert[0] * (hh - .57), 2 * (hw + radius), .21, a.width > 7 ? edge : ochre, .145);
  if (vert.length === 2 && horiz.length === 1)
    d.plate(x - horiz[0] * (hw - .57), 0, .21, 2 * (hh + radius), b.width > 7 ? edge : ochre, .145);
}

// A diagonal drive meets a slab at a constant site x. Cut each edge at
// that plane and rise from the slab to the road before the paint begins.
function apronDrive(d, {x, dx, dz, width, length, apron}) {
  const half = width / 2, centre = length / 2;
  function edge(v, height) {
    // Local (u, v) maps to site x + dx*u - dz*v.
    return [[(apron.x - x + dz*v) / dx, apron.height, v], [0, height, v]];
  }
  const panel = ([a,b], [c,e]) => [a,c,e, a,e,b];
  // Keep each finish in one part. Paving uses the bounds of the whole
  // part for its joint spacing and texture coordinates, even on a grade.
  function strip(finish, radius, y, ramp) {
    const side = v => [[0,y,v], [length+half,y,v]];
    const points = panel(side(-radius), side(radius)).concat(ramp);
    const shape = new THREE.BufferGeometry();
    shape.setAttribute('position', new THREE.Float32BufferAttribute(
      points.flatMap(([u,h,v]) => [u-centre,h,v]), 3));
    shape.computeVertexNormals();
    d.put(shape, finish, centre, 0, 0, 1, 1, 1);
    shape.dispose();
  }
  const left = edge(-half, .11), right = edge(half, .11);
  strip(shoulder, half+.6, .085, [
    ...panel(edge(-half-.6, .085), left),
    ...panel(right, edge(half+.6, .085)),
  ]);
  strip(tar, half, .11, panel(left, right));
}

// Each link in a road grid gives its end points and full paved width.
// An optional apron at its start replaces the square cap on that end.
// Clip paint and tyre marks out of intersections. This also lets a
// narrow loading aisle enter a wider road without a doubled centreline.
export function yardRoads(d, links) {
  const roads = (d.site ? d.site.cut(links) : links).map(([x, z, tx, tz, width = 9, apron]) => {
    const length = Math.hypot(tx - x, tz - z);
    const dx = (tx - x) / length, dz = (tz - z) / length;
    return {x, z, dx, dz, length, width, apron, yaw: Math.atan2(-dz, dx)};
  });
  roads.forEach(({x, z, dx, dz, length, width, yaw}, i) => {
    const gaps = [], turns = [];
    for (let j = 0; j < roads.length; j++) {
      const other = roads[j];
      const det = dx * other.dz - dz * other.dx;
      if (Math.abs(det) < .01) continue;
      const u = other.x - x, v = other.z - z;
      const along = (u * other.dz - v * other.dx) / det;
      const across = (u * dz - v * dx) / det;
      if (along < -.01 || along > length + .01 || across < -.01 || across > other.length + .01) continue;
      const radius = Math.abs(det) > .999 ? Math.min(width, other.width) * .46 : .7;
      const cut = (other.width / 2 + radius) / Math.abs(det);
      if (i < j && Math.abs(det) > .999) turns.push({along, across, j, det, radius});
      gaps.push([along - cut, along + cut]);
    }
    gaps.sort((a, b) => a[0] - b[0]);
    d.in(x, z, yaw, () => {
      const half = width / 2;
      if (roads[i].apron) apronDrive(d, roads[i]);
      else {
        d.plate(length / 2, 0, length + width, width + 1.2, shoulder, .085);
        d.plate(length / 2, 0, length + width, width, tar, .11);
      }
      for (const {along, across, j, det, radius} of turns)
        junction(d, along, across, roads[i], roads[j], det, radius);
      // The slab apron stays visible on each side of the bitumen.
      const paintLane = (lo, hi) => {
        const mid = (lo + hi) / 2, len = hi - lo;
        if (len < 3) return;
        if (width > 7) d.line(lo, 0, hi, 0, .24, edge, .143, 3.5, 5);
        for (const s of sides) {
          const z = s * (half - .57), lane = s * half * .46;
          d.plate(mid, z, len, .21, width > 7 ? edge : ochre, .145);
          for (const offset of [-.83, .83]) d.stain('rubber', mid, lane + offset, len, .43, 0, false, .134);
          if (len > 14 && (s > 0 ? hi < length : lo > 0)) {
            const u = s > 0 ? hi : lo;
            d.plate(u - s * 1.5, lane, .43, half * .79, edge, .16);
            if (len > 47 && width > 7 && (s > 0 ? length - u : u) > 25) {
              d.plate(u - s * 9, lane, 5, .48, edge, .16);
              for (const side of sides) d.line(u - s * 6.5, lane, u - s * 8.44,
                lane + side * 1.12, .49, edge, .16);
            }
          }
        }
        if (len > 38) {
          const x = lo + len * .39, z = half * .6;
          d.spot(x, z, .68, seam, .135);
          d.spot(x, z, .56, shoulder, .14);
          d.plate(x, z, .73, .11, seam, .16);
        }
        // Narrow resurfacing patches have a dark lip at one end.
        for (let u = lo + 10, j = 0; u + 11 < hi; u += 29, j++) {
          const l = 3 + hash(i, j) * 7, z = (hash(i + 1, j) - .5) * width * .56;
          d.plate(u, z, l, width * .31, hash(j + 39, i) > .4 ? seam : shoulder, .123);
          d.plate(u + l / 2, z, .12, width * .34, seam, .131);
        }
      };
      let cursor = 0;
      for (const [lo, hi] of gaps) {
        paintLane(cursor, lo);
        cursor = Math.max(cursor, hi);
      }
      paintLane(cursor, length);
    });
  });
}

// Poured ramps join a raised wharf (positive z) to the older coast road.
// At each end the surfacing meets the painted strips in its own frame.
export function quayRamp(d, x, z, width, rise, run) {
  const angle = -Math.atan2(rise, run), span = Math.hypot(rise, run);
  d.in(x, z - run / 2, 0, () => {
    for (const side of sides) {
      const u = side * width / 2;
      d.put(beam, P.kerb, u, .22, 0, .76, .49, span, 0, 0, angle);
      d.put(panel, ochre, u - side * .72, .138, 0, .22, 1, span, 0, 0, angle);
      for (let i = 0; i < 4; i++) {
        const a = (i + .5) / 4 - .5;
        d.put(panel, seam, u, .49 + rise * a, run * a, .72, 1, span / 8, 0, 0, angle);
      }
    }
    d.put(beam, tar, 0, -.42, 0, width, 1, span + .24, 0, 0, angle);
    d.put(panel, edge, 0, .13, 0, .21, 1, span, 0, 0, angle);
  }, rise / 2);
}

// Worn pavement and striped margins around an open stack of material.
function loadingBay(d, length, width, seed) {
  d.plate(0, 0, length + 3, width + 3, seed % 3 ? P.old : P.fresh, .065);
  for (const side of sides) {
    d.plate(0, side * width / 2, length, .24, chalk, .086);
    d.plate(side * length / 2, 0, .24, width, chalk, .086);
    for (let x = -length / 2; x < length / 2 - 3; x += 5.1)
      d.plate(x + 2, side * (width / 2 + .65), 2.2, .43, faded, .086);
  }
  for (let i = 1; i < width / 4; i++)
    d.plate(0, -width / 2 + i * 4, length - .4, .12, P.joint, .084);
  for (let i = 0; i < length / 7; i++) {
    const x = -.5 * length + 2.5 + i * 6.5;
    d.stain(i % 2 ? 'oil' : 'grime', x, (hash(seed, i) - .5) * width * .85, 4, 8, hash(i, seed), true, .104);
  }
}

// Pallets of fresh steel, slung bundles of boards, tarped skids and piles
// of yellow moulds. Short stacks have a visible lower runner or shadow gap.
const stocks = {
  form: [tone(0xd9aa53, .82, .61), tone(0xd7b975, .8, .55), tone(0xc09451, .8, .53)],
  plate: [P.steel, P.roofDark, tone(0x825f53, .95, .62)],
  timber: [P.timber, tone(0xad9168, .34, .57), tone(0xc4ac86, .32, .58)],
  tarp: [tone(0x71817a, .62, .52), tone(0x8f9783, .64, .53), tone(0xa5a594, .65, .56)],
};
export function stockpile(d, x, z, kind, cols, rows, seed, yaw = 0) {
  const long = kind === 'plate' || kind === 'timber', l = long ? 9.4 : 4.5, w = 2.7;
  const dx = l + .78, dz = w + .57;
  d.in(x, z, yaw, () => {
    loadingBay(d, cols * dx + 1, rows * dz + 1, seed);
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const id = i * rows + j;
      if (hash(seed + 61, id) < .16) continue;
      const cx = dx * (i - (cols - 1) / 2) + .24 * (hash(seed + 7, id) - .5);
      const cz = dz * (j - (rows - 1) / 2);
      const tier=Math.floor(3 * hash(seed, id)), h=.65+.58*tier;
      const skin = stocks[kind][Math.floor(3 * hash(seed + 12, i + j))];
      d.plate(cx, cz, l + .5, w + .36, P.dark, .115);
      const first=d.kit.triangles;
      d.box(cx, cz, l * .91, w * .91, .24, P.timber, .11);
      if (kind === 'tarp') d.taper(cx, cz, l, w, h, skin, .35, 0, .88, .76);
      else d.box(cx, cz, l, w, h, skin, .35);
      if (kind === 'form') {
        d.plate(cx, cz, l - .39, w - .39, P.timber, h + .38);
        for (const a of [-1, 0, 1]) d.box(cx + a * 1.15, cz, .17, w - .11, .12, skin, h + .38);
      } else {
        for (const a of sides) d.plate(cx + a * l * .29, cz, .18, w * (kind === 'tarp' ? .76 : .96),
          kind === 'plate' ? P.galv : P.dark, h + .4);
      }
      d.freight?.('stock_'+kind+'_'+(tier+1),cx,0,cz,first,skin);
    }
  });
}

// Steel lattice sections on sleepers. The light diagonals in
// the reference contrast against the shadows through the open trusses.
export function trussStack(d, x, z, rows, seed, yaw = 0) {
  d.in(x, z, yaw, () => {
    loadingBay(d, 23, 4.7 * rows, seed);
    for (let row = 0; row < rows; row++) {
      const cz = 4.7 * (row - .5 * (rows - 1)), first=d.kit.triangles;
      const steel = row % 3 === 0 ? stocks.form[0] : stocks.form[1];
      for (const x of [-7.8, 0, 7.8]) d.box(x, cz, .48, 3.9, .4, P.timber);
      for (const side of sides) {
        const z = cz + side * 1.55;
        d.box(0, z, 21.6, .29, .28, steel, .42);
        d.box(0, z, 21.6, .26, .24, steel, 2.2);
        for (let i = 0; i <= 6; i++) d.box(-10.8 + i * 3.6, z, .21, .2, 1.73, steel, .65);
      }
      for (let i = 0; i < 6; i++) {
        const x = -10.8 + 3.6 * i, step = i % 2 ? 1.55 : -1.55;
        d.run(x, cz - step, x + 3.6, cz + step, .24, .19, steel, 2.23);
        d.box(x, cz, .23, 3.25, .15, steel, .42);
      }
      d.equipment?.(row%3===0?'lattice_gold':'lattice_sand',0,cz,first);
    }
  });
}

// Civilian cab-over delivery truck. Tyre rims, a dark recess
// behind the cab and a framed roller shutter distinguish a truck from
// a roof or a container at a distance.
const wheel = new THREE.CylinderGeometry(1, 1, 1, 8).rotateX(Math.PI / 2).toNonIndexed();
const tyre = new THREE.CylinderGeometry(1, 1, 1, 12).rotateX(Math.PI / 2).toNonIndexed();
const rim = new THREE.CircleGeometry(1, 10).toNonIndexed();
const boss = new THREE.CircleGeometry(1, 6).toNonIndexed();
const cabs = [P.craneRed, P.white, P.roofBlue, P.plant, P.galv];
export function delivery(d, x, z, yaw = 0, seed = 0, boxed = true) {
  d.in(x, z, yaw, () => {
    const cab = cabs[Math.abs(seed) % cabs.length];
    const first=d.kit.triangles;
    const condenser=d.truckTrim?.(d,cab,boxed,seed);
    const body=boxed ? (seed%3 ? P.white : P.galv) : stocks.tarp[seed%3];
    d.stain('grime', -.1, .13, 10.6, 3.1, 0, false, .155);
    d.box(-.3, 0, 9.5, 1.9, .45, P.dark, .57);
    for (const axle of [-3.6, -2.39, 3.32]) for (const side of sides) {
      const turn = side > 0 ? 0 : Math.PI;
      d.put(tyre, P.rubber, axle, .53, side * 1.03, .53, .53, .44);
      d.put(rim, zinc, axle, .53, side * 1.268, .304, .304, 1, turn);
      d.put(boss, P.dark, axle, .53, side * 1.281, .117, .117, 1, turn);
    }
    d.box(3.38, 0, 2.33, 2.41, 1.21, cab, 1);
    d.taper(3.42, 0, 2.1, 2.29, .94, P.glass, 2.21, 0, .87, .94, -.05);
    d.box(3.25, 0, 2.11, 2.39, .23, cab, 3.16);
    d.box(4.54, 0, .09, 1.38, .54, P.dark, 1.17);
    for (const side of sides) {
      d.box(4.54, .91 * side, .12, .48, .24, P.white, 1.2);
      d.box(2.52, 1.13 * side, .29, .14, 1.09, cab, 2.1);
      d.box(4.19, 1.29 * side, .16, .27, .4, P.dark, 2.43);
    }
    d.box(-1.47, 0, 6.86, 2.47, .34, zinc, 1.04);
    if (boxed) {
      d.box(-1.47, 0, 6.78, 2.5, 2.46, body, 1.38);
      d.box(-4.88, 0, .09, 2.22, 2.24, P.door, 1.53);
      d.plate(-1.47, 0, 6.42, 2.18, P.cream, 3.87);
      for (let j = -2; j <= 2; j++) d.plate(-1.47 + j * 1.14, 0, .095, 2.2, P.fresh, 3.91);
    } else {
      for (const side of sides) d.box(-1.47, 1.19 * side, 6.86, .12, .51, cab, 1.38);
      d.taper(-1.62, 0, 5.35, 2.15, 1.43, body, 1.38, 0, .92, .84);
      for (const side of sides) d.plate(-1.62 + side * 1.62, 0, .18, 1.84, P.dark, 2.84);
    }
    d.equipment?.(boxed?'delivery_box':'delivery_tarp',0,0,first,[cab,body],condenser);
  });
}

export function truckBays(d, x, z, count, seed, yaw = 0) {
  d.in(x, z, yaw, () => {
    const width = count * 4.3;
    d.plate(0, 0, 15.4, width + .9, shoulder, .072);
    d.plate(-6.6, 0, .29, width, chalk, .12);
    for (let i = 0; i <= count; i++) {
      const dz = -width / 2 + i * 4.3;
      d.plate(0, dz, 13.6, .17, chalk, .116);
      if (i < count && hash(seed, i) < .63) delivery(d, -.65 + hash(seed + 7, i), dz + 2.15, .027 * (hash(seed, i + 2) - .5), seed + i, i % 3 !== 1);
    }
  });
}

const panel = new THREE.PlaneGeometry(1, 1).rotateX(-cross).toNonIndexed();
const beam = new THREE.BoxGeometry(1, 1, 1).toNonIndexed();
const amber = tone(0xdf8120, .81, .61);
const glazing = tone(0x456572, .51, .54);

// Yard lift in work yellow, with a rolled guard above the seat and
// two dark forks at ground level. It fits a standard vehicle bay.
export function liftTruck(d, x, z, yaw = 0, crate = false) {
  d.in(x, z, yaw, () => {
    const first=d.kit.triangles;
    d.stain('oil', -.2, .14, 4.5, 2.2, 0, true, .14);
    for (const s of sides) for (const axle of [-1.04, .9]) {
      d.put(wheel, P.rubber, axle, .45, s * .78, .45, .45, .32);
      d.put(wheel, P.steel, axle, .45, s * .96, .24, .24, .07);
    }
    d.box(-.13, 0, 2.84, 1.5, .61, P.plant, .45);
    d.taper(-1.18, 0, .96, 1.46, .84, amber, 1.06, 0, .78, .86);
    d.box(-.35, 0, .53, .68, .29, P.dark, 1.14);
    d.box(-.59, 0, .15, .65, .52, P.dark, 1.4);
    d.box(-.04, 0, 1.83, 1.67, .18, P.plant, 2.86);
    d.box(-.13, 0, 1.36, 1.3, .11, P.dark, 3);
    for (let i = -2; i <= 2; i++) d.plate(-.13 + .27 * i, 0, .093, 1.3, P.steel, 3.13);
    d.pole(-.79, -.51, .11, .21, amber, 3.04);
    for (const side of sides) {
      for (const ax of [-.82, .69]) d.box(ax, .67 * side, .12, .12, 1.89, P.dark, 1);
      d.box(1.33, .58 * side, .23, .16, 3.46, P.dark, .22);
      d.box(1.55, .44 * side, .14, .17, 2.27, P.galv, .18);
      d.box(2.29, .44 * side, 1.67, .19, .1, P.dark, .22);
    }
    for (const y of [.51, 1.44, 3.47]) d.box(1.4, 0, .21, 1.28, .21, P.dark, y);
    if (crate) {
      d.box(2.29, 0, 1.19, 1.46, .94, P.timber, .32);
      for (const side of sides) d.box(2.29, side * .48, 1.21, .094, 1, P.kerb, .32);
    }
    d.equipment?.(crate?'lift_crate':'lift_empty',0,0,first);
  });
}

// Extra detail for the barrel-vaulted workshops at the quay. The
// skylights lie on the same chords as the roof in target-works.js.
export function vaultDetails(d, x, z, l, w, h, seed = 1, hall = null, shutters = 0, onOverlap) {
  d.in(x, z, 0, () => {
    const rise = Math.min(7, w * .22), bays = Math.floor(l / 8);
    const arc = i => [(w + .8) * .5 * Math.cos(i * Math.PI / 10), h + rise * Math.sin(i * Math.PI / 10)];
    for (let j = 1; j < 9; j++) {
      const [z0, y0] = arc(j), [z1, y1] = arc(j + 1);
      const roll = Math.atan2(y1 - y0, z0 - z1), depth = Math.hypot(y0 - y1, z0 - z1);
      const sheet = (t, u, v, l, w, height = .13) => d.put(panel, t, u, y0 + v * (y1 - y0) + height, z0 + v * (z1 - z0), l, 1, w, 0, 0, roll);
      for (let i = 0; i < bays; i++) {
        const u = -l / 2 + 4 + 8 * i;
        if ((j === 2 || j === 7) && (i + seed + j) % 4 !== 1) {
          sheet(P.roofDark, u, .5, 5.45, depth * .84);
          sheet(glazing, u, .5, 5.16, depth * .77, .16);
          for (const k of [-1, 0, 1]) sheet(P.galv, u + k * 1.32, .5, .14, depth * .79, .19);
        } else if (hash(i + 2 * seed, j) > .86) {
          sheet(hall ? P.galv : P.steel, u + 1.8, .5, 2.83, depth * .97);
        }
      }
      sheet(zinc, 0, .013, l, .11, .11);
    }
    const crest = h + rise;
    d.box(0, 0, l - 3, 1.27, .51, P.roofDark, crest - .21);
    for (let i = 0; i < Math.floor(l / 19); i++) {
      const u = (i - .5 * (Math.floor(l / 19) - 1)) * 19;
      for (const side of sides) {
        d.box(u, 2.7 * side, 8.58, 2.36, 1.07, P.steel, crest - .52);
        d.box(u, 2.7 * side, 8.38, 2.17, .44, P.roofDark, crest + .55);
        d.box(u, 2.7 * side, 8.87, 2.51, .19, P.galv, crest + .98);
        if ((i + side) % 2) for (const dx of [-2.5, 0, 2.5]) {
          d.spot(u + dx, 2.7 * side, .87, zinc, crest + 1.19);
          d.spot(u + dx, 2.7 * side, .71, P.roofDark, crest + 1.22);
          d.plate(u + dx, 2.7 * side, 1.44, .15, P.galv, crest + 1.26, .69);
        }
      }
    }
    if (hall?.roofOnly) return;
    // A legacy pilaster or side door can span an actual loading bay.
    // Keep those details in the original kit, omit just the conflicting
    // runs of faces in the native render. Roof lights and plant survive.
    function overlaps(first,u,half) {
      if (!onOverlap || !shutters) return;
      const pitch=l/shutters;
      const nearest=Math.round(u/pitch+shutters/2-.5);
      const centre=(nearest+.5)*pitch-l/2;
      if (nearest>=0 && nearest<shutters && Math.abs(u-centre)<3.5+half)
        onOverlap(first,d.kit.triangles);
    }
    for (const side of sides) {
      const edge = w / 2 * side;
      d.box(0, edge + .19 * side, l + .37, .64, .49, P.roofDark, h - .38);
      if (hall && side > 0) continue;
      d.plate(0, edge + .2 * side, l, 1.9, P.joint, .077);
      for (let i = 0; i <= bays; i++) {
        const px = (i / bays - .5) * (l - .5), first = d.kit.triangles;
        d.box(px, edge, .36, .65, h - .39, P.galv, .22);
        if (i % 3 === 0) {
          d.pole(px, edge + .37 * side, .16, h, P.steel);
          d.box(px, edge + .39 * side, .48, .48, .74, P.dark);
          d.plate(px, edge + .73 * side, 1.35, 1.29, P.roofDark, .099);
        }
        if (side>0) overlaps(first,px,.68);
      }
      const doors = Math.min(hall ? 5 : 4, Math.floor(l / 20));
      for (let i = 0; i < doors; i++) {
        const u = (i + .5) * l / doors - l / 2, first = d.kit.triangles;
        d.put(panel, P.render, u + 7, 3.14, edge + side * .12, 3.85, 1, 6.24, 0, 0, side * cross);
        d.put(panel, P.door, u + 7, 1.28, edge + side * .19, 1.67, 1, 2.53, 0, 0, side * cross);
        d.box(u + 7, edge + .61 * side, 3.1, 1.4, .21, P.roofDark, 2.66);
        d.box(u + 8.04, edge + .78 * side, .73, 1.13, 1.51, zinc);
        d.box(u + 8.04, edge + .78 * side, .79, 1.2, .14, P.galv, 1.49);
        for (let j = 0; j < 5; j++) d.put(panel, P.steel, u + 7, 3.64 + .25 * j, edge + side * .15,
          2.17, 1, .14, 0, 0, side * cross);
        if (side > 0) {
          overlaps(first,u+7,1.93);
          d.box(u, edge + 1.66, 11.77, 3.82, .36, P.steel, 6.3);
          d.box(u, edge + 1.66, 11.56, 3.65, .13, P.roofGrey, 6.66);
          for (const sx of sides) {
            const post=d.kit.triangles;
            d.box(u + 5.45 * sx, edge + 3.3, .32, .32, 6.3, P.steel);
            overlaps(post,u+5.45*sx,.16);
          }
        }
      }
    }
    // Glazed strip and alternating wall panels on the end elevations.
    for (const side of sides) d.in(side * l / 2, 0, side * cross, () => {
      d.box(0, .02, w - .34, .08, 1.47, P.render);
      d.box(0, .12, w * .89, .32, 1.9, P.glass, h * .76);
      for (let i = -8; i <= 8; i++) d.box(i * w * .053, .36, .23, .27, 2.19, P.galv, h * .76 - .13);
      d.box(0, .41, w * .91, .94, .21, P.roofDark, h * .76 + 1.97);
      d.box(0, .12, w * .52, .37, 2.51, P.roofDark, h + 1.55);
      for (let i = 0; i < 5; i++) d.box(0, .37, w * .52, .37, .24, zinc, h + 1.62 + i * .5);
      for (let i = -3; i <= 3; i++) {
        const dx = w * i * .145;
        d.box(dx, .19, .55, .5, h * .7, P.steel);
        d.box(dx, .25, .76, .76, .66, P.render);
      }
    });
    if (hall) {
      d.plate(0, w / 2 + 2.8, l + 18, 1.34, P.joint, .105);
      d.box(0, w / 2 + .6, l + 21, 2.51, .53, P.roofDark, h * .78);
      for (const sx of sides) {
        d.box(sx * (l * .5 + 9), w / 2 + .5, .65, .72, h * .78, P.roofDark);
        d.box(sx * (l * .5 + 9), w / 2 + .5, .91, .91, 2.15, P.plant);
        d.box(sx * (l * .5 - 1), w / 2 + 1.4, 1.44, .42, h * .78, P.steel);
      }
      for (let i = 0; i < 4; i++) {
        const leaf = (l - 4) / 4, px = -l / 2 + 2 + (i + .5) * leaf + (i < 2 ? -1 : 1) * hall.open * .9 * leaf;
        for (let j = 1; j <= 8; j++) d.box(px, w / 2 + .5 + i % 2 * .35, leaf - .33, .14, .14, zinc, j * h * .06);
      }
    }
  });
}

// Small trees and coconut palms planted in service strips by the roads.
// Broadleaf crowns are several offset clumps, palms have a separate tilted
// frond for each sweep from the crown. Both are baked into the site mesh.
const foliage = [0x536745, 0x687952, 0x596e48, 0x405849, 0x778453].map(c => tone(c, .34, .46));
// Rounded but uneven crowns. A little normal variation keeps the many
// clumps readable in low angled sunlight, without hard triangular facets.
const leaf = (() => {
  const shape = new THREE.IcosahedronGeometry(1, 0);
  const p = shape.attributes.position, n = shape.attributes.normal, dir = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    dir.fromBufferAttribute(p, i);
    const r = 1 + .13 * Math.sin(dir.x * 29 + dir.y * 18 + dir.z * 9);
    p.setXYZ(i, dir.x * r, dir.y * r, dir.z * r);
    dir.x += n.getX(i) * .6; dir.y += n.getY(i) * .6; dir.z += n.getZ(i) * .6;
    dir.normalize();
    n.setXYZ(i, dir.x, dir.y, dir.z);
  }
  return shape;
})();
const frond = (() => {
  const p = [], sections = [[0, 0, .02], [.3, .28, .125], [.68, .22, .143], [1, -.22, .015]];
  const point = (i, side) => [sections[i][0], sections[i][1] - Math.abs(side) * sections[i][2], side * sections[i][2]];
  for (const side of [-1, 1]) for (let i = 0; i < sections.length - 1; i++) {
    const a = point(i, 0), b = point(i, side), c = point(i + 1, side), e = point(i + 1, 0);
    const faces = side === 1 ? [a, b, c, a, c, e] : [a, c, b, a, e, c];
    for (const v of faces) p.push(...v);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.computeVertexNormals();
  return g;
})();
const trunk = new THREE.CylinderGeometry(.13, .23, 1, 5, 1, true).toNonIndexed();
const grass = [tone(0x7e865a, .21, .55), tone(0x718057, .22, .54), tone(0x8d926c, .2, .54)];
const bark = tone(0x827158, .25, .53);

export function planted(d, x, z, length, width, seed, yaw = 0, palms = false) {
  d.in(x, z, yaw, () => {
    const count = Math.max(1, Math.floor(length / (palms ? 10 : 8.5)));
    d.plate(0, 0, length + .72, width + .72, P.kerb, .059);
    for (const edge of sides)
      d.box(0, edge * (width / 2 + .16), length, .34, .24, P.kerb);
    d.plate(0, 0, length, width, grass[Math.abs(seed) % 3], .082);
    for (let i = 0; i < count; i++) {
      const k = seed + i * 29, px = ((i + .5) / count - .5) * length + hash(seed, i) - .5;
      const pz = (hash(k, 3) - .5) * width * .42, yaw = hash(k, 1) * 6.28;
      const scale = .8 + .47 * hash(k, 4), height = (palms ? 8.55 : 3.62) * scale;
      d.spot(px, pz, Math.min(width * .28, 1.76), P.earth, .103);
      d.stain('grime', px, pz, width * .82, width * .72, yaw, true, .108);
      if (d.streetTree) {
        d.streetTree(px,pz,scale*(palms?2.51:3.25),palms,true);
        continue;
      }
      if (hash(k, 18) > .39) {
        const sz = .84 + .96 * hash(k, 19);
        d.put(leaf, foliage[k % 2 === 0 ? 1 : 3], px + 2.6, .48, -.1 * width,
          sz, sz * .61, sz * .8, yaw);
      }
      d.put(trunk, bark, px, height / 2, pz, 1, height, 1);
      if (palms) {
        for (let j = 0; j < 11; j++) {
          const l = scale * (3.14 + 1.32 * hash(k, 15 + j));
          d.put(frond, foliage[j % 5], px, height, pz, l, l, l, yaw + j * 2.39, .7 - .088 * j, .09 * Math.sin(j));
        }
      } else {
        for (let j = 0; j < 6; j++) {
          const a = yaw + j * 2.35, r = scale * ((j > 3 ? .88 : 1.76) + hash(k, 8 + j));
          const reach = j === 0 ? 0 : j > 3 ? 2.56 : 1.5;
          d.put(leaf, foliage[Math.floor(hash(k, 12 + j) * 5)], px + reach * Math.cos(a),
            height + (j ? .48 * Math.sin(a) : 1.34), pz + reach * .85 * Math.sin(a),
            r, r * 1.24, r * .93, a, .4 * Math.sin(j), .65 * Math.cos(j));
        }
      }
    }
  });
}

export function pedestrian(d, x, z, w, yaw = 0) {
  d.in(x, z, yaw, () => {
    const n = Math.floor(w / .86);
    for (let i = 0; i < n; i++) d.plate(0, (i - (n - 1) / 2) * .82, 3.65, .41, edge, .174);
    for (const s of sides) d.plate(-s * 3.22, s * w * .22, .34, w * .4, edge, .17);
  });
}

// Low office kiosk with continuous glazing and a generous roof overhang.
export function officeHut(d, x, z, side, height, roof) {
  d.in(x, z, 0, () => {
    const half = side / 2;
    d.box(0, 0, side + .84, side + .84, .21, P.render);
    d.box(0, 0, side, side, 1.18, P.cream, .21);
    d.box(0, 0, side - .14, side - .14, height - 1.38, P.glass, 1.36);
    for (const u of [-half, 0, half]) for (const s of sides) {
      d.box(u, s * half, .19, .19, height - 1.3, P.wall, 1.3);
      if (!u) d.box(s * half, u, .19, .19, height - 1.3, P.wall, 1.3);
    }
    d.box(0, half + .1, .95, .1, 2.27, P.roofFlat, .21);
    d.box(0, half + .16, .71, .04, 1.08, P.glass, 1.2);
    d.box(0, 0, side + .82, side + .82, .19, P.cream, height - .2);
    d.taper(0, 0, side + .92, side + .92, .64, roof, height, 0, .28, .25);
  });
}

// Wall-side shade, a concrete drip edge, drain inlets, waste bins and
// grouped air conditioning units. The south facade is free for loading.
export function serviceStrip(d, x, z, l, w, h, seed, yaw = 0) {
  d.in(x, z, yaw, () => {
    const half = l / 2, side = seed % 2 === 0 ? 1 : -1;
    for (const s of sides) {
      d.stain('grime', s * half, 0, 3.63, w + 2.4, 0, false, .136);
      d.stain('grime', 0, s * w / 2, l + 2.4, 2.86, 0, false, .138);
      d.plate(s * (half + 1.34), 0, 1.8, w, P.kerb, .078);
      d.box(s * (half + 2.22), 0, .16, w, .29, P.fresh);
      for (let v = -w / 2 + 2; v < w / 2 - 1; v += 7.3)
        d.plate(s * (half + 1.34), v, 1.7, .1, P.joint, .096);
      for (let u = -half + 1; u < half; u += (l - 2) / Math.ceil(l / 24)) {
        d.pole(u, s * (w / 2 + .53), .17, h - .25, P.galv);
        for (const y of [.5, h * .57, h - .87]) d.box(u, s * (w / 2 + .43), .43, .53, .12, P.dark, y);
        d.plate(u, s * (w / 2 + .9), .95, 1.37, P.roofDark, .143);
        for (const q of [-1, 0, 1]) d.plate(u, s * (w / 2 + .88) + q * .35, .92, .09, P.galv, .149);
      }
    }
    const px = side * (half + 4.6);
    d.box(px, 0, 3.86, 15.5, .34, P.render);
    for (let i = 0; i < 4; i++) {
      const u = (i - 1.5) * 3.6;
      d.box(px, u, 2.78, 3.3, 2.45, P.steel, .34);
      d.box(px, u, 2.83, 3.35, .14, P.galv, 2.79);
      d.spot(px, u, 1.14, P.roofDark, 2.95);
      d.spot(px, u, .79, P.steel, 2.96);
      for (let j = 0; j < 4; j++) {
        d.plate(px, u, 2.22, .12, P.dark, 3, j * Math.PI / 4);
        d.box(px + 1.42 * side, u, .09, 3.01, .17, P.roofDark, .58 + j * .52);
      }
    }
    const back = -px;
    d.plate(back, w / 2 - 6, 3.48, 10.4, P.old, .07);
    for (let j = 0; j < 3; j++) {
      const u = w / 2 - 3 - j * 2.8, skin = j === 1 ? P.roofGreen : P.roofBlue;
      d.taper(back, u, 1.65, 2.06, 1.42, skin, .19, 0, 1.14, 1.08);
      d.box(back, u, 1.94, 2.35, .18, P.dark, 1.61);
      d.box(back + .18, u, 1.34, 2.21, .07, P.roofDark, 1.8);
    }
  });
}

// Three lanes around a small pitch. The ends are continuous arcs so the
// outside edge stays closed at any zoom, right down to the painted lines.
const circuits = new Map();
export function sportsField(d, x, z, straight, radius, track, yaw = 0) {
  const key = radius + '/' + track, outer = radius + track / 2, inner = radius - track / 2;
  if (!circuits.has(key)) circuits.set(key, new THREE.RingGeometry(inner, outer, 40, 1,
    -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2).toNonIndexed());
  const curve = circuits.get(key), l = straight - 5, w = inner * 2 - 7;
  d.in(x, z, yaw, () => {
    d.plate(0, 0, straight - 1, w + 4, P.court, .07);
    for (let i = 0; i < 6; i++)
      d.plate(l * ((i + .25) / 6 - .5), 0, l / 12, w + 1, paint(0x538965, P.court), .077);
    d.plate(0, 0, .25, w, chalk, .093);
    d.hoop(0, 0, w * .15, chalk, .09);
    for (const s of sides) {
      const end = l * .5 * s;
      d.plate(end, 0, .25, w, chalk, .095);
      d.plate(0, s * w / 2, l, .25, chalk, .095);
      d.plate(0, s * radius, straight, track, P.track, .071);
      d.put(curve, P.track, straight / 2 * s, .071, 0, 1, 1, 1, s > 0 ? 0 : Math.PI);
      for (let i = 0; i < 4; i++) {
        const r = inner + .38 + i * (track - .76) / 3, start = s > 0 ? -cross : cross;
        d.plate(0, s * r, straight, .18, chalk, .09);
        d.arc(s * straight / 2, 0, r, start, start + Math.PI, .18, chalk, .09, 40);
        d.plate(s * (straight / 2 - i * 1.69), s * radius, .24, track - .5, chalk, .098);
      }
      d.plate(end - s * 8.8, 0, .25, 18, chalk, .094);
      for (const dz of [-9, 9]) d.plate(end - s * 4.4, dz, 8.8, .25, chalk, .094);
      d.box(end, 0, .14, 5.8, .14, P.white, 2);
      for (const dz of [-2.9, 2.9]) d.box(end, dz, .14, .14, 2.1, P.white);
      // Short goal frames and a painted crossbar.
      d.box(end + s * 1.7, 0, .09, 5.74, .09, P.galv, .13);
      for (const dz of [-2.9, 2.9])
        d.put(beam, P.galv, end + s * .85, 1.13, dz, 2.55, .09, .09, 0, -s * .84);
    }
  });
}
