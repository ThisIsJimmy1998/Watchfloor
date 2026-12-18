// Low-rise townships and a busier retail centre in the valleys. A district
// has four corners but its intervening streets can bend. The houses take
// their position and heading from their own short length of frontage.
import {park} from './subic-parked.js';
import {tone} from './target-core.js';
import {P, hash, paint, draft} from './target-works.js';
import {runway} from './subic-coast.js';

const steel = [0xbdc2bc, 0x968c83, 0x8a827e, 0xb7a491, 0x9b5747, 0xa96c53, 0x935646,
  0x7f8a86, 0x835a4c, 0xb9b4a9, 0x9ca0a0, 0xba7356, 0x5b7893, 0x7797a3, 0x506e78].map(c => tone(c, .93, .69));
const walls = [0xd9cec1, 0xbab4ac, 0xa09992, 0xceb591, 0xcccac0, 0x95a18f, 0xb59383, 0xa9acab,
  0xb6b9b8, 0xd5cabd].map(c => tone(c, .72, .56));
const yards = [0x847a69, 0x827e6d, 0x6e754e, 0x8f8b78, 0x696d59, 0x9b9680, 0x73786a, 0xb5a48f].map(c => paint(c, P.gravel));
const streets = [P.old, paint(0x797970, P.tarmac), paint(0x726e65, P.tarmac), P.tarmac];
const colours = [P.white, P.roofRed, P.roofBlue, P.cream, P.roofGreen, P.galv];
const mix = (a, b, t) => a + (b - a) * t;
const lerp = ([x, z], [u, v], t) => [mix(x, u, t), mix(z, v, t)];
const distance = ([x, z], [u, v]) => Math.hypot(u - x, v - z);
const choose = (list, k) => list[Math.floor(list.length * k)];
const sides = [-1, 1];

// [seed, mean space between streets, occupancy, corners clockwise].
// Vary the street direction and the spacing with each neighbourhood.
const precincts = [
  // The old quarter, against the two waterways.
  [101, 71, .95, [-722,-2328], [-280,-2280], [-375,-1517], [-1178,-1777]],
  [102, 67, .96, [-238,-2309], [718,-2122], [535,-1509], [-284,-1533]],
  [103, 69, .91, [-538,-2890], [-8,-2813], [-257,-2318], [-763,-2336]],
  [104, 79, .92, [39,-2823], [738,-2803], [641,-2192], [-190,-2369]],
  [105, 85, .87, [760,-2659], [1287,-2637], [1150,-1961], [721,-2179]],
  [106, 78, .92, [-472,-3680], [376,-3448], [423,-2931], [-595,-2906]],
  [107, 91, .83, [492,-3450], [1645,-3480], [1324,-2788], [668,-2890]],
  // Narrower valley streets north of the civic centre.
  [111, 84, .86, [127,-4140], [850,-4340], [1234,-3615], [357,-3562]],
  [112, 81, .86, [-490,-4400], [413,-4990], [126,-4140], [-929,-3780]],
  [113, 86, .78, [-436,-5510], [57,-5610], [-122,-4790], [-673,-4360]],
  [114, 102, .75, [1602,-3860], [3755,-3848], [3316,-3361], [1513,-3430]],
  [115, 79, .83, [-1270,-3712], [-470,-3610], [-732,-2920], [-1132,-3106]],
  [116, 83, .85, [-1405,-2770], [-715,-2692], [-1261,-1821], [-1678,-2016]],
  // Hotels and fishing communities round the smaller bays.
  [121, 94, .75, [-5365,-5123], [-4102,-4921], [-4331,-4289], [-5369,-4682]],
  [122, 82, .82, [-4425,-4797], [-3215,-4670], [-3425,-4135], [-4177,-4200]],
  [123, 84, .72, [-2991,-4765], [-2099,-4331], [-2200,-3965], [-3250,-4435]],
  [124, 92, .79, [-2015,-3700], [-1771,-3485], [-1588,-2751], [-2009,-3294]],
  // Waterfront hotels and street markets.
  [131, 68, .83, [-1302,-1508], [-696,-1392], [-830,-1010], [-1380,-1301]],
  [132, 79, .84, [-614,-1386], [141,-1340], [-117,-1052], [-706,-1095]],
  [133, 91, .72, [-666,-1044], [-260,-1061], [28,-540], [-475,-717]],
  // Across the docks and on the hillside side of the airport road.
  [141, 88, .73, [1497,-1904], [2040,-1775], [1983,-884], [1521,-1026]],
  [142, 99, .68, [1582,-825], [2139,-710], [1893,-166], [1434,-339]],
  [143, 90, .74, [1410,110], [1638,119], [1322,856], [1123,642]],
  [144, 88, .78, [621,1198], [1233,968], [1077,1622], [425,1948]],
  // The south-facing valley behind the airport.
  [151, 77, .89, [-2078,3452], [-1479,3305], [-1329,3702], [-2039,3830]],
  [152, 84, .82, [-1347,3270], [-592,2962], [-967,3547], [-1369,3720]],
  [153, 96, .77, [-994,3522], [-591,3037], [91,3113], [-266,3596]],
  [154, 77, .82, [-2208,3940], [-1151,3730], [-964,4112], [-1932,4355]],
  [155, 90, .74, [-2785,3796], [-2233,3491], [-2164,3930], [-2928,4076]],
];

function pegGrid(quad, nx, nz, seed) {
  const [a, b, c, d] = quad;
  // The whole street shares a bend. A smaller shift at the junction
  // breaks the long roof lines without opening cracks between lots.
  return Array.from({length: nz + 1}, (_, j) => Array.from({length: nx + 1}, (_, i) => {
    const u = i / nx, v = j / nz;
    const [x, z] = lerp(lerp(a, b, u), lerp(d, c, u), v);
    const run = Math.min(1, (seed < 110 ? .46 : .84) + Math.min(i, j, nx - i, nz - j) / 2);
    return [
      x + run * (23 * Math.sin(j / 2.36 + seed) + 25 * (hash(i, j + seed) - .5)),
      z + run * (17 * Math.cos(i / 2.21 + seed * 3) + 13 * (hash(j, i + seed) - .5)),
    ];
  }));
}

function frontage(d, x, z, yaw, length, width, floors, seed, shop) {
  const h = k => hash(seed, k), height = 3.14 * floors + .38;
  const cap = choose(steel, h(1)), wall = choose(walls, h(2));
  if (!shop && length > 16 && width > 11.4 && h(14) > .71) {
    // A wing facing the lane and a shallower return give the larger
    // plots a small courtyard. The two roofs meet at different heights.
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const front = width * (.39 + .21 * h(15)), wing = .41 + .31 * h(16);
    const side = h(17) > .5 ? 1 : -1;
    const u = side * length * (1 - wing) * .5;
    const h2 = Math.max(3, height - 3.06);
    const rearX = x - s * front * .5, rearZ = z - c * front * .5;
    d.box(rearX, rearZ, length, width - front, height, wall, 0, yaw);
    d.roof(rearX, rearZ, length + 1, width - front + .96,
      1.18 + 1.47 * h(20), cap, height, yaw, .72);
    const px = x + c * u + s * (width - front) * .5, pz = z - s * u + c * (width - front) * .5;
    d.box(px, pz, length * wing, front, h2, wall, 0, yaw);
    d.roof(px, pz, length * wing + .84, front + .51, 1.11,
      h(19) > .33 ? cap : choose(steel, h(18)), h2, yaw, .84);
    return;
  }
  d.box(x, z, length, width, height, wall, 0, yaw);
  if (h(3) > (shop ? .63 : .2))
    d.roof(x, z, length + .74, width + .83, .93 + width * h(4) * .19, cap, height, yaw, .56 + h(6) * .44);
  else {
    d.plate(x, z, length - .52, width - .58, h(5) < .5 ? P.roofFlat : P.old, height + .072, yaw);
    // Dark blue solar collectors share the terrace with the stairhead.
    if (h(18) > .53 && length > 12) {
      const px = x - Math.cos(yaw) * length * .22, pz = z + Math.sin(yaw) * length * .22;
      d.plate(px, pz, length * .39, 4.7, P.glass, height + .26, yaw);
      d.plate(px, pz, .11, 4.74, P.galv, height + .3, yaw);
    }
    if (h(7) > .6) {
      const px = x + Math.cos(yaw) * length * .26, pz = z - Math.sin(yaw) * length * .26;
      d.box(px, pz, 3.26, 4.3, 2.12, wall, height, yaw);
      d.plate(px, pz, 3.7, 4.72, cap, height + 2.19, yaw);
    }
  }
  // Narrow projecting canopies and painted fascias at street level.
  if (shop || h(10) < .22) {
    const extent = shop ? 3.16 : 2.11, off = (width + extent) * .5 - .1;
    const px = x + Math.sin(yaw) * off, pz = z + Math.cos(yaw) * off;
    d.plate(px, pz, length - .41, extent, choose(colours, h(11)), 2.99, yaw);
    if (shop) {
      d.box(px, pz, length - .36, extent, .47, choose(colours, h(12)), 2.5, yaw);
      const u = width / 2 + .03;
      if (h(13) > .57) {
        const ox = Math.sin(yaw) * u, oz = Math.cos(yaw) * u;
        d.plate(x + ox, z + oz, length - 1.3, 2.72, P.concrete, 6.22, yaw);
        d.box(x + ox, z + oz, length - 1.6, .73, .96, choose(steel, h(14)), 6.19, yaw);
      }
      d.box(x + Math.sin(yaw) * u, z + Math.cos(yaw) * u, length - 1.5, .43, 1.97, P.glass, .44, yaw);
    }
  }
}

// Keep free the small crossing streets as well as the main roads. Check
// the corners and midpoints in the actual heading of the finished plot.
function openLot(inputs, x, z, l, w, yaw) {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
    const a = x + (i * l * c + j * w * s) / 2, b = z + (j * w * c - i * l * s) / 2;
    if (inputs.lanes.taken(a, b, .4) || inputs.d.claimed(a, b, -.79) ||
        inputs.floor.heightAt(a, b) > 3.027) return false;
  }
  return true;
}

function plots(inputs, a, b, side, street, seed, density, centre) {
  const {d, floor, lights, trees, buildings} = inputs;
  const l = distance(a, b), ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l;
  const heading = Math.atan2(-uz, ux) + (side > 0 ? Math.PI : 0);
  if (!(l > 30)) return;
  const land = (u, v) => [a[0] + ux * u - uz * v * side, a[1] + uz * u + ux * v * side];
  const interval = (centre ? 16 : 18) + (centre ? 10 : 13) * hash(seed, 149);
  const count = Math.max(1, Math.floor((l - 12) / interval));
  const space = (l - 12) / count;
  const shops = centre && hash(seed, 93) > .67;
  for (let i = 0; i < count; i++) {
    const id = seed * 23 + i, h = k => hash(id, k);
    let width = 9.4 + 8.9 * h(7) + (centre ? 3.1 : 0);
    let length = Math.min(35, space * ((centre ? .666 : .52) + .26 * h(8)));
    const setback = street / 2 + (shops ? 3.61 : 2.37 + h(9) * (centre ? 3.4 : 7.73)), centreline = setback + width / 2;
    const along = 6 + space * (i + .5 + (h(4) - .5) * .07);
    const [x, z] = land(along, centreline), [u, v] = runway.local(x, z);
    const radius = Math.hypot(length, width) * .5;
    if (floor.inset(x, z) < radius + 24 || floor.heightAt(x, z) > 3 ||
        (Math.abs(u) < 1600 && v < 624 && v > -224) || buildings.taken(x, z, radius)) continue;
    if (d.claimed(x, z, radius * .5)) continue;
    const tilt = heading + (h(2) - .5) * (centre ? .028 : .122);
    if (!inputs.distant && !openLot(inputs, x, z, length, width, tilt)) {
      width *= .91;
      length *= .814;
      if (!openLot(inputs, x, z, length, width, tilt)) continue;
    }
    const shade = h(3) > density;
    // Worn side yards meet the next plot at varying depths.
    const depth = Math.max(27, width + setback + 3 + h(31) * 6);
    if (!shade || h(2) < .62) {
      const [px, pz] = land(along, street * .5 + depth * .5);
      d.plate(px, pz, space, depth, choose(yards, h(1)), .032 + .013 * h(3), heading);
    }
    if (!shade) {
      const floors = shops ? (h(10) < .86 ? 3 : 5) :
        1 + Math.floor((centre ? 3.7 : 2.7) * (.73 * h(11) + .27 * hash(seed, 11)));
      const attached = h(15) > .83 && length > 15;
      const xspan = attached ? length * .48 : length;
      if (inputs.distant) {
        const high = 3.14 * floors + .38;
        d.box(x, z, length, width, high, choose(walls, h(2)), 0, tilt);
        d.plate(x, z, length, width, choose(steel, h(1)), high + .03, tilt);
      } else if (attached) {
        for (const s of sides) {
          const [a, b] = land(along + length * .25 * s, centreline);
          frontage(d, a, b, tilt, xspan, width, s > 0 ? floors : Math.max(1, floors - 1), id + s * 749, false);
        }
      } else frontage(d, x, z, tilt, length, width, floors, id, shops);
      d.occupy(x, z, length, width, tilt);
      if (h(13) < .17) lights.lamp(x, z, h(16) > .4 ? 'warm' : 'white', .79, floors * 2.9);
    }
    if (shade || h(17) < .148) {
      const [tx, tz] = shade ? [x, z] : land(along, centreline + width * .5 + 4.2);
      if (floor.heightAt(tx, tz) === 3 && floor.inset(tx, tz) > 13 && !buildings.taken(tx, tz, 4))
        trees.push({x: tx, z: tz, y: 2.52, r: 3.1 + 3.53 * h(18), palm: h(19) > .74});
    }
  }
}

function quarter(inputs, seed, stride, density, ...quad) {
  const {d, floor, lights} = inputs;
  const nx = Math.max(1, Math.round((distance(quad[0], quad[1]) + distance(quad[2], quad[3])) / 248));
  const nz = Math.max(1, Math.round((distance(quad[0], quad[3]) + distance(quad[2], quad[1])) / (2 * stride)));
  const rows = pegGrid(quad, nx, nz, seed), centre = seed < 110;
  const dry = ([x, z]) => {
    const [u, v] = runway.local(x, z);
    return floor.inset(x, z) > 23 && floor.heightAt(x, z) <= 3.032 &&
      (Math.abs(u) > 1600 || v > 610 || v < -215);
  };
  function street(a, b, width, k, cross) {
    if (!dry(a) || !dry(b) || !dry(lerp(a, b, .5))) return;
    const [x, z] = lerp(a, b, .5), angle = Math.atan2(a[1] - b[1], b[0] - a[0]);
    const l = distance(a, b);
    d.plate(x, z, l + 1.5, width + 1.91, P.old, .052, angle);
    d.plate(x, z, l + 1, width, cross ? P.tarmac : choose(streets, hash(k, 6)), .065, angle);
    inputs.lanes.claim(x, z, l + width, width, .5, angle);
    if (cross && hash(k, 4) > .76) lights.lamp(x, z, 'street', .9, 7);
  }
  // Two neighbourhoods on the east slope are set back from the
  // airport road. Extend selected cross streets to its centreline
  // before placing any of the shops and their parking along the road.
  if (seed===141 || seed===142) {
    // Leave the northern end of the second block clear of the container yard.
    for (const j of (seed===141 ? [1,Math.floor(nz/2),nz-1] : [2,nz-1])) {
      const a=rows[j][0];
      let end=null, best=380;
      for (const link of inputs.links) {
        if (link.over || link.width<16) continue;
        const along=(a[0]-link.x)*link.ux+(a[1]-link.z)*link.uz;
        const b=link.at(Math.min(link.length,Math.max(0,along)));
        const run=distance(a,b);
        if (run>=best || b[0]>=a[0]) continue;
        best=run;
        end=b;
      }
      if (!end || best<10 || !dry(rows[j][1])) continue;
      let clear=true;
      for (let d=0;d<best;d+=12) if (!dry(lerp(a,end,d/best))) {clear=false; break;}
      if (clear) street(a,end,6.2,seed*1259+j*83,false);
    }
  }
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
    const a = rows[j][i], k = seed * 1259 + j * 83 + i;
    if (j < nz && (nx < 4 || i % 4 !== 2)) street(a, rows[j + 1][i], i % 3 ? 4.8 : 7.23, k, true);
    if (i >= nx) continue;
    const b = rows[j][i + 1], width = j % 3 === 2 ? 6.73 : 4.21;
    street(a, b, width, k, false);
    for (const side of sides) {
      if (!j && side < 0 || j === nz && side > 0) continue;
      const outer = !centre && (!i || i === nx - 1 || !j || j === nz);
      const occupancy = density * (outer ? .58 + .45 * hash(k, 82) : 1);
      inputs.parcels.push([a, b, side, width, 2 * k + (side > 0 ? 1 : 0), occupancy, centre]);
    }
  }
}

// Larger civic and commercial frontages along the busier streets. A lower
// base meets the pavement. Some buildings have a taller, narrower rear
// block, exposed stairs and projecting balconies facing the boulevard.
function shopRow(d, x, z, yaw, l, w, tall, seed) {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  const pt = (u, v) => [x + c * u + s * v, z - s * u + c * v];
  const h = k => hash(seed, k);
  const wall = choose(walls, h(8)), trim = choose(steel, h(10));
  const top = h(3) > .41 ? P.cream : P.roofGrey;
  const base = tall ? 6.35 : 3.36, height = base + Math.floor(h(12) * (tall ? 7 : 3) + 1) * 3.06;
  const inset = (tall ? .13 : .02) * l, shift = (h(13) - .5) * inset * 1.7;
  d.box(x, z, l, w, base, wall, 0, yaw);
  d.box(...pt(0, w * .5), l * .93, .14, 2.28, P.glass, .57, yaw);
  d.plate(...pt(0, w * .5 + 1.26), l + .43, 3.11, trim, 3.12, yaw);
  d.box(...pt(shift, -.81), l - inset * 2, w - 2, height - base, wall, base, yaw);
  d.plate(...pt(shift, -.81), l - inset * 2 + .2, w - 1.56, top, height + .06, yaw);
  if (tall) {
    const colour = h(11) > .56 ? top : P.kerb;
    for (let y = base; y < height; y += 6.12)
      d.plate(...pt(shift, (w - 1.85) * .5), l - inset * 2, 1.88, colour, y + .2, yaw);
    d.box(...pt(shift + l * .21,-w * .28), 4.21, 4.13, 3.44, wall, height, yaw);
    d.plate(...pt(shift + l * .21,-w * .28), 4.71, 4.65, trim, height + 3.5, yaw);
  }
}

// Fit between existing streets, respecting the actual bends and setbacks
// of each block. A bus stop, tree line or shaded forecourt can fill a gap
// too narrow for another shop.
function avenue(inputs, civic) {
  const {d, lanes, floor, trees, buildings, lights, links} = inputs;
  for (const [index, {ux, uz, length, at, width, over}] of links.entries()) {
    const angle = Math.atan2(-uz, ux);
    for (const side of sides) {
      const yaw = angle + (side > 0 ? Math.PI : 0);
      const reach = (t, v) => {
        const [x, z] = at(t);
        return [x - uz * v * side, z + ux * v * side];
      };
      const edge = width * .5;
      for (let t = 23; t < length - 20;) {
        const seed = Math.round(t) + index * 3791 + side * 426159;
        const h = k => hash(seed, k);
        const place = t;
        t += 17 + h(1) * 20;
        if (over && Math.abs(place - over.t) < over.half + over.ramp + 22) continue;
        const [cx, cz] = at(place);
        const centre = Math.hypot(cx + 127, cz + 2160) < 1620;
        const industrial = cx > 304 && cx < 1480 && cz > -1680 && cz < 915;
        const [u, v] = runway.local(cx, cz);
        if (industrial || (Math.abs(u) < 1660 && v < 617 && v > -224) ||
            floor.inset(cx, cz) < 29) continue;
        const [a, b] = reach(place, edge + 2.72);
        if (floor.inset(a, b) < 24 || lanes.taken(a, b, 3.7)) continue;
        const tall = h(3) < (centre ? .228 : .055);
        if (civic && !tall) continue;
        if (!civic && (centre || width > 13))
          d.plate(a, b, Math.min(28, t - place), 5.43, P.concrete, .067, angle);
        const l = (tall ? 27 : 13) + 15 * h(4), w = (tall ? 17 : 10) + 8 * h(5);
        const r = .5 * Math.hypot(l, w);
        const setback = edge + 7 + r + 9 * h(6);
        const [x, z] = reach(place, setback);
        if (h(2) < (centre ? .93 : .45) && floor.inset(x, z) > r + 23 &&
            floor.heightAt(x, z) === 3 && !buildings.taken(x, z, r) &&
            !lanes.taken(x, z, r) && !d.claimed(x, z, r) &&
            !sides.some(i => sides.some(j => floor.heightAt(
              ...reach(place + i * l * .5, setback + j * w * .5)) > 3.028))) {
          const front = setback - edge;
          d.plate(...reach(place, edge + front / 2 + w * .25),
            l + 1.8, front + w * .5, choose(yards, h(8)), .047, yaw);
          d.occupy(x, z, l, w, yaw);
          if (centre || tall || h(23) > .79) shopRow(d, x, z, yaw, l, w, tall, seed);
          else frontage(d, x, z, yaw, l, w, h(22) > .53 ? 2 : 1, seed, false);
          if (tall || h(19) > .69) lights.lamp(x, z, 'warm', 1.14, 8.2);
          t = Math.max(t, place + l * .5 + 9);
        }
        if (civic) continue;
        if (h(15) < (centre ? .31 : .141)) {
          const [px, pz] = reach(place, edge + 5);
          if (!d.claimed(px, pz, 4) && !lanes.taken(px, pz, 5) &&
              !buildings.taken(px, pz, -.61) && floor.heightAt(px, pz) === 3) {
            d.occupy(px,pz,8,3.61,yaw);
            d.plate(px, pz, 12.57, 7.5, P.old, .078, yaw);
            park(buildings,px,pz,yaw+.069*h(14),.087,seed);
          }
        } else if (h(18) > (centre ? .15 : .6)) {
          const [tx, tz] = reach(place + 5.9 * h(24), edge + 4.4 + 6.8 * h(25));
          if (!d.claimed(tx, tz, 2) && !buildings.taken(tx, tz, 1.41) && floor.heightAt(tx, tz) === 3)
            trees.push({x: tx, z: tz, y: 2.84, r: 3.9 + 3.1 * h(20), palm: h(21) > .41, near: centre});
        }
      }
    }
  }
}

export function neighbourhoods(geometry, reserved, inputs) {
  const d = {
    box: geometry.box, plate: geometry.plate, roof: geometry.roof,
    claimed: (x, z, r) => reserved.taken(x, z, r),
    occupy: (x, z, l, w, yaw) => reserved.claim(x, z, l, w, 1.5, yaw),
  };
  const packing = {...inputs, d, lanes: draft(), parcels: []};
  for (const district of precincts) quarter(packing, ...district);
  if (!inputs.distant) avenue(packing, true);
  for (const parcel of packing.parcels) plots(packing, ...parcel);
  if (!inputs.distant) avenue(packing, false);
  return packing.lanes;
}
