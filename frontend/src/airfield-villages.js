// Neighbourhoods along roads and coasts outside the airfields.
import {curved} from './target-ground.js';
import {housing} from './airfield-district.js';
import {driveway} from './airfield-streets.js';
import {parcels} from './airfield-parcels.js';
import {P, hash} from './target-works.js';

// Small headlands between the control points. Leave the two endpoints
// fixed so the local and regional coasts still meet at the same elevation.
export function strand(points, spacing = 108, roughness = 1) {
  const path = curved(points, spacing);
  return path.map(([x, z], i) => {
    if (!i || i === path.length - 1) return points[i ? points.length - 1 : 0];
    const dx = path[i + 1][0] - path[i - 1][0], dz = path[i + 1][1] - path[i - 1][1];
    const wave = 32 * Math.sin(x / 186 + z / 146) + 18 * Math.cos(x / 94 - z / 85) + 7 * Math.cos(x / 47 + z / 23);
    const f = wave * roughness * Math.min(1, i / 4, (path.length - 1 - i) / 4) / Math.hypot(dx, dz);
    return [x + dz * f, z - dx * f];
  });
}

export function avenue(d, width, line, seed, startJoin, endJoin) {
  const lots = housing(d), path = curved(line, 83);
  // Preserve the actual road centre before the overlap at each seam.
  // At the top and toe of a grade the street surface meets the slope.
  const route = path.slice();
  if (startJoin) route[0] = [...path[0], .051];
  if (endJoin) route[route.length - 1] = [...path.at(-1), .051];
  lots.roads.push({line: route, width, seed});
  for (let i = 1; i < path.length; i++) {
    const [x, z] = path[i - 1], [a, b] = path[i];
    const run = Math.hypot(a - x, b - z), u = (a - x) / run, v = (b - z) / run;
    const mx = (x + a) * .5, mz = (z + b) * .5;
    d.claim(mx, mz, run, width, 3.8, Math.atan2(-v, u));
    const salt = hash(seed, i);
    const start = [x - u, z - v], end = [a + u, b + v];
    lots.plots.street(start, end, width);
    const joins = (i === 1 && startJoin) || (i === path.length - 1 && endJoin)
      ? [i === 1 && startJoin, i === path.length - 1 && endJoin] : null;
    lots.ways.push([start, end, width, salt, 2, joins]);
    if (salt > .46 && !joins) {
      const side = i % 2 ? 1 : -1;
      const r = side * (.5 * width + 1.2);
      lots.posts.push([mx - r * v, mz + r * u, -side * v, side * u, true, seed * 19 + i, true]);
    }
    // Scattered planted avenues give way to breaks at junctions.
    for (const side of [1, -1]) {
      if (hash(seed * 91 + Math.floor(i / 4), side) < .39) continue;
      for (let n = 0; n < 5; n++) {
        const along = run * (n + .23 + .45 * hash(i, n)) / 5;
        const across = side * (.5 * width + 8.7 + 4.7 * hash(n, i));
        lots.trees.push([x + along * u - across * v, z + along * v + across * u, 5.4 + 3.3 * hash(i * n, side)]);
      }
    }
  }
}

// A local street grid follows each sweep of the through road. Thin the
// village in lobes along the outskirts, leaving woods between the streets.
export function ward(town, d, keep, x, z, nx, nz, yaw, seed, fill, density) {
  const block = density ? 60 : 72;
  const c = Math.cos(yaw), s = Math.sin(yaw);
  // Where the through road bends, let the settlement follow the longer
  // frontage. Other wards grow across the road around a side street.
  let nearest=Infinity, across=nx>nz;
  for (const [[a,b],[u,v],,,kind] of housing(d).ways) {
    if (kind!==2) continue;
    const range=(.5*(a+u)-x)**2+(.5*(b+v)-z)**2;
    if (range>=nearest) continue;
    nearest=range;
    across=Math.abs((u-a)*c-(v-b)*s)>Math.abs((u-a)*s+(v-b)*c);
  }
  const stretch=1.05+.49*hash(seed,723);
  const w=Math.round(nx*(across?stretch:1/stretch))*block;
  const h=Math.round(nz*(across?1/stretch:stretch))*block;
  const branch=.91*hash(seed,826)-.455, side=hash(seed,827)<.5?-1:1;
  const boundary = (a,b) => {
    const u=((a-x)*c-(b-z)*s)*2/w, v=((a-x)*s+(b-z)*c)*2/h;
    if (Math.abs(u)>1 || Math.abs(v)>1) return false;
    const run=across?u:v, depth=across?v:u;
    // A wider cross street interrupts the setback on one side. Leave
    // small pockets for household gardens along the outer blocks.
    const spur=Math.max(0,1-Math.abs(run-branch)*2.13);
    const bend=.18*Math.sin(seed+run*3.4);
    const edge=.74+.14*Math.sin(seed+a/134-b/93)+.12*Math.cos(a/62+b/72);
    return Math.abs(run)**4+Math.abs(depth-bend)**2 < edge+side*depth*spur*.84 && keep(a,b);
  };
  town(d, x, z, w, h, {seed, block, fill, keep: boundary, yaw, density, tall: .07 + .37 * density,
    roofs: [P.roofGrey, P.roofRed, P.roofFlat, P.roofGrey, P.roofGreen, P.roofFlat]});
  (housing(d).wards ??= []).push(boundary);
}

// Concentrate shops and cottages at the entrances to the built wards.
// Leave both sides of rural stretches open together so that fields and
// orchard belts can reach the road between settlements.
export function roadside(d, keep) {
  const lots = housing(d), links = lots.ways.filter(w => w[4] === 2);
  const fields = parcels();
  const available = (x, z) => keep(x, z) && !lots.wards.some(inside => inside(x, z));
  const roof = [0x9a9b91, 0x91776b, 0xbba493, 0x889592, 0xb9b4a4, 0x93887a, 0x677675];
  for (const [[x, z], [u, v], width, seed] of links) {
    const yaw = Math.atan2(z - v, u - x), run = Math.hypot(x - u, z - v);
    const lane = (x + u) * .5, bank = (z + v) * .5;
    if (!available(lane, bank)) continue;
    const fringe = lots.wards.some(inside =>
      inside(lane-165,bank) || inside(lane+165,bank) ||
      inside(lane,bank-165) || inside(lane,bank+165));
    // Neighbouring segments on both sides share a clearing or a hamlet.
    const east = (lane+.37*bank)/540, south = (bank-.37*lane)/565;
    const patch = Math.floor(east)*173 + Math.floor(south);
    const hamlet = hash(patch, 81);
    const du = east-Math.floor(east)-.4-.2*hash(patch, 82);
    const dv = south-Math.floor(south)-.4-.2*hash(patch, 83);
    // Taper within a patch, even when the next patch is developed too.
    const settled = fringe || (hamlet > .28 && Math.hypot(du,dv) < .27+.12*hamlet);
    d.in(lane, bank, yaw, () => {
      for (const s of [-1, 1]) {
        const close = .5 * width + 2;
        const cluster = .47*hamlet + .53*hash(patch, s);
        const n = cluster > .74 ? 4 : cluster < .22 ? 2 : 3;
        const pitch = (run - 2) / n;
        for (let i = 0; i < n; i++) {
          const h = k => hash(Math.floor(seed * 75013) + 362 * i + 49 * s, k);
          const a = pitch * (i - .5 * (n - 1)), length = 38 + 24 * h(2);
          const far = d.where(a, s * length), near = d.where(a, s * close);
          if (!available(...far) || !available(...near) || d.taken(...far, 5)) continue;
          let fits = true;
          for (const offset of [-.5, .5]) for (const r of [close, length])
            if (!available(...d.where(a + offset * pitch, s * r))) fits = false;
          if (!fits) continue;
          lots.ways.push([near, far, pitch, h(7), -4]);
          const commercial = pitch > 25 && h(4) < (fringe ? .51 : .16);
          const l = commercial ? pitch - 7 : 10 + 6 * h(10), w = commercial ? 14 + h(12) * 5 : 9 + 3 * h(12);
          const b = s * (close + .5 * w + 5.5 + h(11) * 8);
          const centre = d.where(a, b);
          if (settled && h(3) < .24 + .81 * cluster && !d.taken(...centre) && available(...centre)) {
            let free = true;
            for (const k of [-.56, .56]) for (const j of [-.58, .58]) {
              const p = d.where(a + k * l, b + j * w);
              if (!available(...p) || d.taken(...p)) free = false;
            }
            if (free) {
              const door = driveway(d, lots, a, b, l, w, 0, 120, -b, h, keep);
              if (door) {
                d.claim(a, b, l, w, 1.2);
                const storey = commercial ? 5 + 5.4 * h(14) : 3.4 + 1.5 * h(14);
                const type = commercial ? 2 : Number(h(13) < .67);
                lots.homes[type].push([...centre, l, w, storey, yaw, roof[Math.floor(h(15) * roof.length)], door]);
                if (commercial) {
                  const back = d.where(a, b - s * .5 * w);
                  lots.ways.push([near, back, l * .97, h(15), -1.25]);
                }
              }
            }
          }
          // Shade trees and smaller volunteers along the irregular back
          // fence. Leave breaks for the occasional cleared garden and
          // keep the undergrowth away from driveways and paths.
          if (h(55) > .14) {
            const stand = 1 + Math.floor(1.9 * h(56) + .035 * pitch);
            for (let j = 0; j < stand; j++) {
              const k = 310 + j * 7;
              const u = a + pitch * ((j + .23 + .54 * h(k)) / stand - .5);
              const r = 3.57 + 4.42 * h(k+1);
              const lateral = s * (length - 2.56 + 6.16 * h(k+2));
              const point = d.where(u, lateral);
              if (!available(...point) || d.taken(...point, r * .64) ||
                  !lots.plots.planting(...point, r * .74)) continue;
              lots.trees.push([...point, r]);
              if (h(k+3) < .47) continue;
              const shrub = d.where(u + 5.1 * (h(k+4)-.5), lateral - s * (.67 + .52 * h(k+5)) * r);
              if (available(...shrub) && !d.taken(...shrub, 1.6) && lots.plots.planting(...shrub, 1.92))
                lots.trees.push([...shrub, 1.34 + 1.18 * h(k+6)]);
            }
          }
          // Set the smallholdings well back, with a row of shade trees at
          // the head of the plots and gaps for the lanes between them.
          if (i || cluster < .17 || h(44) < .39) continue;
          const depth = 72 + h(70) * 124, first = 55 + h(81) * 19;
          const front = d.where(0, s * first), end = d.where(0, s * (first + depth));
          if (!available(...front) || !available(...end) || d.taken(...end, 6)) continue;
          let clear = true;
          for (const side of [-.53, .53]) for (const t of [0, .5, 1]) {
            const p = d.where(side * run, s * (first + depth * t));
            if (!available(...p) || d.taken(...p, 1)) clear = false;
          }
          if (!clear || !fields.house(d, 0, s * (first + depth * .5), run * .94, depth, 0)) continue;
          lots.ways.push([front, end, run * .94, h(77), -5]);
          for (let k = 0; k < 9; k++) {
            if (h(k + 220) > .68) continue;
            const p = d.where((k - 4) * run / 9, s * (first + 6 * h(118 + k)));
            lots.trees.push([...p, 3 + 4.7 * h(156 + k)]);
          }
        }
      }
    });
  }
}

// Packing tables and stacked produce crates under a lean-to. At the
// larger holdings the storage bins share a catwalk. The orchard relies
// instead on a raised water tank and a propagation shade.
function farmEquipment(d, gate, side, seed, full) {
  const x = gate - 5, z = 11.8 * side, top = full ? P.galv : P.roofGreen;
  d.claim(x, z, 10.4, 6.2, .48);
  d.taper(x, z, 10.6, 6.6, .74, top, 3.7, 0, 1, .02);
  for (const a of [-4.74, 0, 4.74]) for (const b of [-2.84, 2.84])
    d.box(x + a, z + b, .16, .16, 3.71, P.timber);
  for (const a of [-1, 1]) {
    d.box(x + a * 3.7, z, .91, 4.1, .88, P.timber);
    d.box(x + a * 3.7, z, 1.16, 4.12, .18, P.galv, .87);
    for (let i = -1; i <= 1; i++) {
      const height = .42 + .37 * Math.floor(3 * hash(seed + i, a));
      d.box(x + a * 1.91, z + i * 1.37, 1.39, 1.18, height, a > 0 ? P.green : P.plant, .14);
      d.box(x + a * 1.91, z + i * 1.37, 1.46, 1.26, .091, P.steel, height + .11);
    }
  }

  const across = -side * 38.5;
  d.claim(11, across, 15, 12.4, .4);
  d.plate(11, across, 16, 16, P.gravel, .061);
  d.road([[11,across],[11,-27*side],[gate,-27*side]], 4, P.earth, .074);
  if (full) {
    const height = 7.6 + 3.4 * hash(seed, 174);
    for (const u of [7.45, 14.55]) {
      d.cyl(u, across, 3.18, .55, P.kerb);
      d.cyl(u, across, 2.98, height, P.galv, .54);
      d.cone(u, across, 3.12, 1.65, P.roofGrey, height + .54);
      d.pole(u, across, .51, .59, P.steel, height + 2);
      for (const k of [.23, .59, .95]) d.cyl(u, across, 3.03, .193, P.steel, k * height + .52);
      d.pole(u, across - side * 3.06, .14, height + .31, P.roofDark, .32);
    }
    d.box(11, across - 3.12 * side, 12.8, .94, .18, P.steel, height);
    d.box(11, across - 3.49 * side, 12.8, .086, .081, P.tank, height + 1.19);
    for (let j = -3; j <= 3; j++) d.box(11 + j * 2.07, across - 3.49 * side, .08, .08, 1.24, P.tank, height);
  } else {
    for (const a of [-1,1]) for (const b of [-1,1])
      d.box(8 + 1.56 * a, across + 1.56 * b, .31, .31, 5.83, P.kerb);
    d.box(8, across, 4.6, 4.6, .46, P.kerb, 5.72);
    d.cyl(8, across, 2.04, 3.47, seed % 3 === 1 ? P.roofBlue : P.tank, 6.18);
    d.cone(8, across, 2.1, .38, P.roofDark, 9.65);
    d.pole(10.22, across, .14, 9.43, P.roofDark);
    d.box(10.06, across, .61, .28, .28, P.roofDark, 9.22);
    d.box(14.83, across, 6.71, 9.42, 2.9, P.timber);
    d.taper(14.83, across, 7.37, 10.23, 1.57, P.roofRed, 2.9, 0, .001, 1);
  }

  // Rice drying on mats opposite the packing shed. Leave a way
  // through to the store at the back, beyond the second drive.
  const pad = gate + 14;
  d.plate(pad, -16.1 * side, 20.5, 12.25, P.fresh, .061);
  d.claim(pad, -16.1 * side, 20.5, 12.25, .24);
  if (full) {
    for (let i = -2; i <= 2; i++) {
      if (hash(seed, i) < .19) continue;
      const u = pad + i * 3.48;
      d.plate(u, -16.1 * side, 3.17, 10.69, P.roofBlue, .11);
      d.taper(u, -16.1 * side, 2.98, 10.29, .18, P.plant, .116, 0, .89, .98);
      for (let j = -1; j <= 1; j++) d.plate(u + j * .71, -16.1 * side, .04, 10.1, P.earth, .309);
    }
  } else {
    for (let j = 0; j < 6; j++) {
      const u = pad + (j - 2.5) * 2.94;
      d.taper(u, -16.1 * side, 2.59, 10.02, .47, P.timber, .08, 0, .98, .99);
      d.taper(u, -16.1 * side, 2.42, 9.61, .33, j % 3 ? P.lawn : P.roofGreen, .55, 0, .87, .98);
      for (const s of [-1,1]) d.pole(u, -16.1 * side + s * 5.13, .069, 2.94, P.galv);
      if (hash(seed, j) > .4) d.box(u, -16.1 * side, 2.99, 10.5, .11, P.roofGreen, 2.93);
    }
  }
}

// Keep a break in the shelter belt for the gravel track. Shallow tracks
// are cut into the gravel in the street shader using its local direction.
function farmGate(d, lots, gate, side, seed) {
  const track = [[0, 0], [gate, 0], [87, side * 3], [132, side * 5]];
  for (let i = 1; i < track.length; i++) {
    const [x,z] = track[i - 1], [a,b] = track[i];
    d.claim(.5 * (x + a), .5 * (z + b), Math.hypot(a - x, b - z), 5.6, 2, Math.atan2(z - b, a - x));
    lots.ways.push([d.where(x, z), d.where(a, b), 5.6, hash(seed, 855), -8]);
    if (i > 1) d.spot(x, z, 2.79, P.earth, .063);
  }
  d.spot(1, 0, 6.62, P.gravel, .064);
  d.road([[gate,-2.78*side],[gate,-27*side],[61,-27*side]], 4.4, P.earth, .074);
  for (const s of [1, -1]) {
    const x = 3.86;
    d.box(x, 4.71 * s, .73, .73, 2.06, P.wall);
    d.box(x, 4.71 * s, .84, .84, .18, P.cream, 1.94);
    for (let i = 0; i < 7; i++) {
      const z = (8.4 + 3.7 * i) * s;
      d.box(x, z, .21, .21, 1.49, P.timber);
      const u = hash(seed, 171 + i);
      if (u < .79) lots.trees.push([...d.where(x - .79, z + 1.21 * s), .83 + 1.13 * u]);
    }
    for (const h of [.5, 1.13]) d.box(x, 17.7 * s, .13, 25.95, .21, P.timber, h);
  }
}

// A packing shed and orchard at the far end of a rural lane.
export function smallholding(d, x, z, yaw, seed) {
  const lots = housing(d), c = Math.cos(yaw), s = Math.sin(yaw);
  const keep = (u, v) => Math.abs((u - x) * c - (v - z) * s - 77) < 79 &&
    Math.abs((u - x) * s + (v - z) * c) < 61;
  (lots.wards ??= []).push(keep);
  d.in(x, z, yaw, () => {
    const side = seed % 2 ? 1 : -1, full = seed % 3 === 0;
    const gate = 18 + hash(seed, 10) * 10;
    // This apron sits under the narrow cultivation strips. A random
    // residential lawn height would sometimes cover up those strips.
    lots.ways.push([d.where(3,0), d.where(150,0), 119, hash(seed,93), -7]);
    farmGate(d, lots, gate, side, seed);
    d.plate(gate + 11, 23 * side, 51, 35, P.old, .052);
    const roof = [P.roofGrey, P.roofGreen, P.roofRed][seed % 3];
    d.shed(gate + 6, 28 * side, 32 + hash(seed, 51) * 6, 17, 6.2,
      {roof, plant: false, seed, doors: 2, yaw: side === 1 ? Math.PI : 0});
    if (full) d.shed(49, -39 * side, 28, 14, 5.2,
      {roof: P.roofGrey, plant: false, seed: seed + 1, doors: 1, yaw: side < 0 ? Math.PI : 0});
    d.lorry(gate + 13, 13 * side, .06, 0xf4edde, full);
    farmEquipment(d, gate, side, seed, full);
    for (let i = 0; i < 4; i++) {
      const offset = (i - 1.5) * 28;
      const a = 81 + Math.abs(offset) * .47;
      lots.ways.push([d.where(a - 20, offset), d.where(144, offset), 27.4, hash(seed, i), -5]);
    }
    for (let i = 0; i < 10; i++) for (const sign of [-1, 1]) {
      const u = 67.5 + i * 8.16;
      for (let j = 0; j < (full ? 1 : 4); j++) {
        if (hash(seed + j, i * sign) < .19) continue;
        const a = u + hash(seed + j, i) * 1.9, b = (14 + j * 11 + hash(i, seed + j) * 2) * sign;
        lots.trees.push([...d.where(a, b), 3.2 + hash(i - seed, j) * 2.5]);
      }
    }
    for (let i = 0; i < 19; i++) for (const sign of [-1,1]) {
      const centre = d.where(6 + i * 7.65, sign * (51 + hash(seed + i, 21) * 8));
      lots.trees.push([...centre, 4.3 + 6.6 * hash(seed - i, 7)]);
    }
  });
}
