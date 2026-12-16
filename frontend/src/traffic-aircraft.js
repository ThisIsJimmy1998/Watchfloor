// Local airfield traffic. Like Blue's own aircraft these face +x with +z to starboard
// and y=0 through the tyre contact patches. Dimensions are in metres. The silhouettes,
// panel breaks and liveries are drawn by eye from the supplied aircraft photographs.
import * as THREE from 'three';
import {kit, kitMesh, tone} from './target-core.js';
import {aircraftLights, aircraftStrut, aircraftWheel} from './blue-aircraft.js';

const sides = [-1, 1], tau = Math.PI * 2, lerp = THREE.MathUtils.lerp;
const dark = tone(0x343c45, .8, .52), recess = tone(0x151920, .65, .53), glass = tone(0x233447, .46, .38);
const satin = tone(0xaeb5bb, .91, .55), bright = tone(0xd5d7d3, .92, .51), metal = tone(0x595757, .91, .68);
const slate = tone(0x656d76, .9, .57), grey = tone(0x858d95, .92, .55), pale = tone(0xbac3cb, .91, .55);
const skin35 = tone(0x636b74, .29, .55), skin22 = tone(0x889099, .26, .54), edge = tone(0xa1a8af, .29, .55);
const joint = tone(0x454d56, .55, .52), stripe = tone(0x873e37, .72, .52);
const ring = (n, point) => Array.from({length: n}, (_, i) => point(tau * i / n));

// Join successive closed sections, with smooth normals across paint changes but
// a hard crease where the end caps meet the skin. 'paint' may vary by panel.
function skin(k, rows, paint, flip = false, ends = null) {
  const n = rows[0].length, batches = new Map();
  for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < n; j++) {
    const p = typeof paint === 'function' ? paint(i, j) : paint;
    if (!batches.has(p)) batches.set(p, []);
    const a = i * n + j, b = i * n + (j + 1) % n;
    if (flip) batches.get(p).push(a, b, a + n, b, b + n, a + n);
    else batches.get(p).push(a, a + n, b, b, a + n, b + n);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(rows.flat(2), 3));
  g.setIndex([...batches.values()].flat());
  g.computeVertexNormals();
  for (const [p, indices] of batches) k.part(g.setIndex(indices), p);
  if (ends) for (const end of [0, 1]) {
    const row = end ? rows.at(-1) : rows[0], v = [];
    const face = !!end !== flip ? row.slice().reverse() : row;
    for (let j = 1; j < n - 1; j++) v.push(...face[0], ...face[j], ...face[j + 1]);
    const cap = new THREE.BufferGeometry();
    cap.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    cap.computeVertexNormals();
    k.part(cap, ends[end]);
  }
}

// Stations run nose to tail: x, height of the belt line, half width, crown,
// depth below the belt (equal to crown unless specified), lateral offset.
function hull(k, rows, paint, {n = 24, shape = 1, z = 0, front, rear} = {}) {
  const curve = u => Math.sign(u) * Math.pow(Math.abs(u), shape);
  const loops = rows.map(([x, y, w, top, bottom = top, offset = z]) => ring(n, a =>
    [x, y + curve(Math.cos(a)) * (Math.cos(a) > 0 ? top : bottom), offset + w * curve(Math.sin(a))]));
  const p = typeof paint === 'function' ? paint : () => paint;
  skin(k, loops, p, false, [front || p(0, 0), rear || p(rows.length - 2, 0)]);
}

// [span station, leading edge x, trailing edge x, height, half thickness].
// On a fin the span station is vertical and the fourth value is the lateral offset.
const chord = [[0, 0], [.025, .48], [.1, .8], [.11, .83], [.38, 1], [.7, .65],
  [.712, .63], [.94, .17], [.96, .12], [1, 0], [.712, -.45], [.7, -.46], [.38, -.7], [.1, -.54], [.025, -.34]];
function foil(k, stations, paint, trim, side, vertical = false) {
  const rows = stations.map(([d, a, b, h, t]) => chord.map(([f, r]) => vertical ?
    [lerp(a, b, f), d, side * h + t * r] : [lerp(a, b, f), h + t * r, side * d]));
  const panel = (i, j) => {
    if (j === 5 || j === 10) return joint;
    if (vertical && i === rows.length - 2) return trim;
    if (j <= 1 || j === 8 || j === 14) return vertical ? grey : trim;
    return j === 6 || j === 7 || j === 9 ? (paint === bright ? pale : paint === skin22 ? edge : grey) : paint;
  };
  skin(k, rows, panel, !vertical && side > 0, [paint, trim]);
}
function wings(k, stations, paint, trim, emblem = false) {
  for (const side of sides) foil(k, stations, paint, trim, side);
  if (emblem) wingMark(k, stations);
}

// A point on a wing or a fin, for markings that should wrap over the
// camber and taper. Stations have the same layout as foil() above.
function section(stations, d) {
  const i = stations.findIndex(row => row[0] >= d), a = stations[i-1], b = stations[i];
  return a.map((v,j) => lerp(v, b[j], (d-a[0])/(b[0]-a[0])));
}
function surface(stations, d, x) {
  const [, a, b, h, t] = section(stations, d), f = (x-a)/(b-a);
  const i = chord.findIndex(row => row[0] >= f), p = chord[i-1], q = chord[i];
  return h + t*lerp(p[1], q[1], (f-p[0])/(q[0]-p[0]));
}
function patch(k, points, paint) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(points.flat(), 3));
  g.computeVertexNormals();
  k.part(g, paint);
}
// Subdued stars and bars on the port wing.
function wingMark(k, stations) {
  const centre = stations.at(-1)[0]*.71, r = centre*.066;
  const [, le, te] = section(stations, centre), x = lerp(le, te, .42);
  function stamp(points, offset, paint) {
    const vertex = ([u, v]) => {
      const px = x + u*r, z = centre + v*r;
      return [px, surface(stations, z, px) + offset, -z];
    };
    const triangles = [], origin = vertex([0, 0]), vertices = points.map(vertex);
    for (let i = 0; i < vertices.length; i++) triangles.push(origin, vertices[i], vertices[(i+1)%vertices.length]);
    patch(k, triangles, paint);
  }
  stamp([[-.41,-1.84],[.41,-1.84],[.41,1.84],[-.41,1.84]], .017, joint);
  stamp(ring(24, a => [Math.cos(a), Math.sin(a)]), .027, joint);
  stamp(ring(10, a => { const f = Math.cos(5*a) > 0 ? .89 : .37; return [Math.cos(a)*f, Math.sin(a)*f]; }), .041, pale);
}

// Two-digit exercise tail numbers, drawn on the outside of each fin. Use
// vector strokes so no font or image is needed in the standalone game.
const digits = {1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgecd'};
const bars = {a: [0, 0, 3, 1], b: [2, 0, 1, 3], c: [2, 2, 1, 3], d: [0, 4, 3, 1],
  e: [0, 2, 1, 3], f: [0, 0, 1, 3], g: [0, 2, 3, 1]};
function fin(k, stations, paint, trim, side = 1, number = '') {
  foil(k, stations, paint, trim, side, true);
  if (!number) return;
  const y = lerp(stations[0][0], stations.at(-1)[0], .56), [, a, b] = section(stations, y);
  const x = lerp(a, b, .46), unit = (a-b)*.041, lettering = paint === bright || paint === skin22 ? joint : pale;
  for (const s of stations[0][3] ? [side] : sides) {
    const triangles = [];
    function block(u, v, w, h) {
      const pt = (i, j) => {
        const xx = x + (i-3.5)*unit*s, yy = y + (2.5-j)*unit;
        return [xx, yy, s*(surface(stations, yy, xx) + .017)];
      };
      const p = pt(u, v), q = pt(u+w, v), r = pt(u+w, v+h), t = pt(u, v+h);
      triangles.push(p, r, q, p, t, r);
    }
    for (let i = 0; i < number.length; i++) for (const stroke of digits[number[i]]) {
      const [u, v, w, h] = bars[stroke];
      block(u + 4*i, v, w, h);
    }
    block(.32, 6.65, 6.4, .54);
    patch(k, triangles, lettering);
  }
}

function cockpit(k, x, y, length, width, height, gold) {
  const rows = [[0, .09, .06], [.14, .64, .51], [.28, .88, .87], [.44, 1, 1], [.64, .97, .94],
    [.66, .96, .92], [.81, .82, .69], [.96, .55, .37], [1, .21, .16]];
  const tint = gold ? tone(0x695a42, .34, .42) : glass, sky = gold ? tone(0xc2a575, .34, .4) : tone(0x5a788e, .4, .4);
  const shell = rows.map(([f, w, h]) => [x - f * length, y + .12 * f, w * width, h * height, .26]);
  hull(k, shell.map(([u, v, w, h]) => [u, v - .04, w + .055, h * .48, .22]), joint);
  hull(k, shell, (i, j) => i === 4 || i === 7 ? dark : (j === 1 || j === 22) ? sky : tint);
}

// A dark recessed mouth, rim and tapered casing under each shoulder.
function cheek(k, side, x, y, z, r, paint) {
  const rows = [[x, y, .55*r, .8*r, .72*r, side*z], [x - .14, y, .62*r, .9*r, .76*r, side*z],
    [x - 1.4, y, r, r, .96*r, side*z], [x - 5, y, r, r, r, side*(z - .1)],
    [x - 8.8, y, .36*r, .43*r, .6*r, side*(z - .48)]];
  hull(k, rows, i => i === 0 ? edge : paint, {shape: .68, front: recess, n: 16});
}
function exhaust(k, x, y, z, r, flat = false) {
  const h = flat ? r * .46 : r;
  hull(k, [[x + 1.75*r, y, r, h], [x + r, y, 1.04*r, 1.04*h], [x, y, .85*r, .86*h]],
    (i, j) => i === 0 ? dark : j % 2 ? metal : joint, {z, n: 24, shape: flat ? .3 : 1, rear: recess});
}

// Each model supplies its own wing plan, tail, fuselage, and wheel stations.
// The remaining moving parts are generated from the same stations for every copy.
function f35(k) {
  hull(k, [[7.85, 1.88, .024, .025], [7.35, 1.92, .3, .24], [6.1, 1.97, .64, .48, .47],
    [5, 2.02, .77, .6, .59], [3.3, 2.03, .93, .71, .88], [1.8, 2.04, 1.45, .89, 1.04],
    [-1, 2.05, 1.57, .92, 1.07], [-3, 2.02, 1.5, .87, .98], [-5, 2, 1.12, .74, .84], [-6.32, 2, .73, .69]],
    i => i < 2 ? grey : skin35, {shape: .86});
  cockpit(k, 5.64, 2.51, 3.18, .52, .79, false);
  wings(k, [[.55, 4.14, -5.35, 2.13, .47], [1.52, 2.53, -4.69, 2.11, .27],
    [1.88, .77, -4.41, 2.11, .22], [5.31, -1.99, -3.59, 2.04, .069], [5.35, -2.06, -3.54, 2.04, .042]], skin35, edge, true);
  wings(k, [[.74, -4.15, -7.85, 1.97, .14], [1.54, -4.78, -7.66, 1.95, .11], [3.61, -6.37, -7.26, 1.93, .042]], skin35, grey);
  for (const s of sides) {
    cheek(k, s, 3.53, 1.81, 1.08, .71, skin35);
    fin(k, [[2.04, -3.54, -6.72, 1.24, .14], [2.51, -3.92, -6.69, 1.45, .13],
      [4.22, -5.64, -6.6, 2.33, .061], [4.38, -5.81, -6.57, 2.41, .038]], skin35, grey, s, '31');
  }
  exhaust(k, -7.2, 2, 0, .75);
  return {nose: [4.25, 1.67, .29], main: [-1.08, 1.54, .39, 1.52], lamps: [[-2.25, 2.09, 5.35], [-7.81, 2, 1], [0, 3, 0]]};
}

function f22(k) {
  hull(k, [[9.45, 1.95, .025, .03], [8.36, 2.03, .46, .31], [6.72, 2.11, .86, .55, .64],
    [4.7, 2.12, 1.07, .7, .83], [3.4, 2.17, 1.59, .79, .96], [1, 2.18, 2.13, .87, 1.09],
    [-2.9, 2.14, 2.06, .87, .99], [-5.5, 2.08, 1.9, .76, .72], [-7.6, 2, 1.69, .45, .43]],
    i => i < 2 ? edge : skin22, {shape: .8});
  cockpit(k, 6.79, 2.56, 3.61, .55, .86, true);
  wings(k, [[.88, 4.05, -6.81, 2.16, .46], [2.15, 2.2, -5.7, 2.17, .34],
    [6.26, -1.57, -4.56, 2.09, .11], [6.8, -2.07, -3.66, 2.06, .063]], skin22, pale, true);
  wings(k, [[1.14, -5.39, -9.02, 2.02, .16], [2.36, -5.9, -9.45, 2.02, .13],
    [4.42, -7.8, -8.3, 2.01, .055]], skin22, pale);
  for (const s of sides) {
    cheek(k, s, 4.13, 1.87, 1.34, .79, skin22);
    fin(k, [[2.08, -3.1, -7.64, 1.85, .18], [2.82, -3.88, -7.8, 2.18, .148],
      [4.94, -6.01, -7.48, 3.16, .068], [5.1, -6.2, -7.43, 3.24, .036]], skin22, edge, s, '11');
    hull(k, [[-1.9, 2.34, .36, .51], [-4.44, 2.28, .78, .65], [-6.31, 2.18, .83, .47], [-7.83, 2.04, .77, .31]], grey, {z: .89*s});
    exhaust(k, -8.85, 2, .89*s, .83, true);
  }
  return {nose: [4.56, 1.67, .3], main: [-1.46, 1.83, .405, 1.69], lamps: [[-2.4, 2.1, 6.8], [-9.44, 2, 2.36], [.2, 3.1, 0]]};
}

function f16(k) {
  hull(k, [[7.5, 1.82, .02, .02], [6.97, 1.84, .22, .22], [5.26, 1.93, .56, .54],
    [3.49, 2.02, .69, .55, .6], [1.03, 1.98, .82, .69, .92], [-1.97, 1.9, .87, .81, .89],
    [-4.73, 1.89, .76, .74], [-6.54, 1.92, .6, .59]], i => i < 2 ? slate : i < 4 ? satin : grey);
  cockpit(k, 4.98, 2.39, 3.38, .51, .8, false);
  hull(k, [[3.74, 1.34, .6, .27, .45], [3.65, 1.34, .66, .33, .5], [2.65, 1.38, .71, .41, .54],
    [-1, 1.57, .77, .71, .58], [-3, 1.76, .66, .67]], i => i === 0 ? pale : grey, {front: recess, shape: .85});
  wings(k, [[.4, 4.32, -5.02, 2, .26], [.98, 2.28, -4.53, 2.03, .21], [1.29, 1.19, -3.04, 2.04, .18],
    [4.9, -1.56, -2.94, 2.01, .055], [5, -1.71, -2.89, 2.01, .033]], grey, satin, true);
  wings(k, [[.59, -3.88, -7.38, 1.95, .11], [2.83, -5.99, -7.21, 1.67, .046]], grey, satin);
  fin(k, [[2.39, -1.65, -6.63, 0, .22], [2.94, -2.96, -6.6, 0, .18],
    [4.72, -4.62, -6.14, 0, .066], [4.88, -4.77, -6.12, 0, .04]], grey, stripe, 1, '21');
  for (const s of sides) fin(k, [[.74, -4.79, -5.32, 1.11, .04], [.81, -4.73, -5.3, 1.07, .04],
    [1.83, -3.33, -4.86, .74, .086]], grey, grey, s);
  exhaust(k, -7.5, 1.92, 0, .63);
  return {nose: [2.76, 1.17, .25], main: [-1.05, 1.37, .36, 1.19], lamps: [[-1.85, 2.04, 5], [-6.12, 4.89, 0], [-.57, 2.76, 0]]};
}

// The cockpit panes follow the crown of the nose and wrap around onto the
// sides. The framing and the narrow joins are geometry, independent of UVs.
function windshield(k, profile, panes) {
  function at(x, degrees, side) {
    const i = profile.findIndex(row => row[0] <= x), a = profile[i - 1], b = profile[i];
    const f = (x - a[0]) / (b[0] - a[0]), angle = degrees * Math.PI / 180;
    return [x, lerp(a[1], b[1], f) + (lerp(a[3], b[3], f) + .082) * Math.cos(angle),
      side * (lerp(a[2], b[2], f) + .082) * Math.sin(angle)];
  }
  for (const s of sides) {
    const points = [];
    let prev;
    for (const [x0, d0, x1, d1] of panes) {
      const a = at(x0, d0, s), b = at(x1, d1, s);
      aircraftStrut(k, a, b, .04, satin);
      if (prev) {
        const [c, d] = prev;
        if (s > 0) points.push(...c, ...d, ...b, ...c, ...b, ...a);
        else points.push(...c, ...b, ...d, ...c, ...a, ...b);
      }
      prev = [a, b];
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
    g.computeVertexNormals();
    k.part(g, glass);
  }
}
function nacelle(k, x, y, z, r, paint) {
  // Rim, cowl panels, inner fan boss and a narrower rear section.
  const rows = [[0, .91], [-.065, .99], [-.44, 1.05], [-1.89, 1], [-1.94, 1], [-2.8, .84],
    [-3.04, .76], [-3.06, .52], [-3.9, .42]].map(([d, w]) => [x + r*d, y, r*w, r*w]);
  hull(k, rows, i => i < 2 ? satin : i === 3 || i > 5 ? metal : paint, {z, front: recess, rear: dark, n: 20});
  hull(k, [[x + r*.04, y, r*.04, r*.04], [x + r*.01, y, r*.19, r*.19]], grey, {z, n: 12});
  const fan = [];
  for (let i = 0; i < 18; i++) {
    const a = tau*i/18;
    for (const [d, offset] of [[.18, 0], [.86, .14], [.83, .25]]) fan.push(x + .006, y + d*r*Math.cos(a + offset), z + d*r*Math.sin(a + offset));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(fan, 3));
  g.computeVertexNormals();
  k.part(g, dark);
}
// Crew access outline and round window wrapped onto the fuselage.
function doors(k, x, y, radius, w, h) {
  for (const side of sides) {
    const loop = [[-.4, -.5], [-.5, -.44], [-.5, -.23], [-.5, 0], [-.5, .23], [-.5, .44],
      [-.4, .5], [.4, .5], [.5, .44], [.5, .23], [.5, 0], [.5, -.23], [.5, -.44], [.4, -.5], [-.4, -.5]];
    let previous;
    for (const [dx, dy] of loop) {
      const p = [x + w*dx, y + h*dy, side*Math.sqrt(radius**2 - (h*dy + .1)**2)];
      if (previous) aircraftStrut(k, previous, p, .027, joint);
      previous = p;
    }
    k.part(new THREE.CylinderGeometry(.145, .145, .095, 12).rotateX(Math.PI/2).translate(x, y + .32, side*(radius - .025)), glass);
  }
}
function sponson(k, z, h, length, r, paint) {
  for (const s of sides) hull(k, [[length*.49, h, .08, .1], [length*.39, h, r*.77, r*.77],
    [length*.24, h, r, r*1.15], [-length*.27, h, r, r*1.15], [-length*.43, h, r*.8, r*.95],
    [-length*.61, h + r*.22, .13, .15]], paint, {z: z*s, n: 16, shape: .77});
}

function c17(k) {
  const skin = tone(0x78818b, .95, .58);
  const profile = [[26.5, 3.35, .09, .14], [26.21, 3.43, 1.02, .74], [25.49, 3.5, 1.68, 1.16, 1.43],
    [24.25, 3.58, 2.31, 1.68, 2.04], [23.55, 3.66, 2.58, 2.43, 2.37], [22.9, 3.7, 2.76, 2.82, 2.6],
    [21.5, 3.78, 3.12, 3.12, 2.9], [18.7, 3.82, 3.31, 3.23, 3.09], [9, 3.82, 3.33, 3.23, 3.09],
    [-7.4, 3.82, 3.33, 3.23, 3.09], [-11.7, 4.21, 3.09, 2.87, 2.96], [-16.5, 5.37, 2.34, 1.84, 2.19],
    [-21, 6.21, 1.61, 1.05, 1.34], [-24, 6.6, 1.04, .68], [-26.5, 6.82, .19, .19]];
  hull(k, profile, i => i < 2 ? grey : skin, {n: 36});
  windshield(k, profile, [[24.27, 0, 23.56, 0], [24.07, 22, 23.4, 20], [23.68, 43, 23.17, 34],
    [23.05, 53, 22.7, 43], [22.15, 59, 22.04, 48], [21.46, 61, 21.48, 51]]);
  sponson(k, 3.17, 1.79, 14.9, 1.13, skin);
  hull(k, [[9.63, 6.44, .65, .31], [6.93, 6.51, 3.79, .86], [1.2, 6.54, 4.27, 1.07],
    [-4.71, 6.54, 3.68, .88], [-9.62, 6.31, .72, .63]], grey);
  wings(k, [[1.45, 7.44, -6.75, 6.86, .97], [6.81, 4.89, -6.64, 6.64, .79],
    [14.52, 1.06, -7.65, 6.09, .55], [24.62, -4.12, -8.37, 5.57, .23], [25.31, -4.53, -8.36, 5.74, .19]], skin, grey, true);
  for (const s of sides) {
    // Upswept winglets and the flap-track fairings beneath the trailing edge.
    fin(k, [[5.64, -4.48, -8.35, 25.2, .16], [6.94, -5.99, -8.22, 25.69, .095], [7.72, -7.16, -8.13, 25.87, .03]], skin, dark, s);
    for (const z of [5.53, 10.43, 13.17, 17.46, 20.75]) {
      const x = -5.64 - z*.084, y = 6.11 - z*.044;
      hull(k, [[x+3, y, .12, .18], [x, y, .24, .31], [x-2.66, y, .086, .11]], grey, {z: s*z, n: 10});
    }
    for (const [x, y, z] of [[8.62, 3.89, 7.86], [4.53, 3.48, 15.53]]) {
      fin(k, [[y + .67, x - .6, x - 5.6, z, .26], [y + 2.12, x - 1.62, x - 6.33, z, .31],
        [y + 2.86, x - 3.42, x - 7.47, z, .23]], skin, grey, s);
      nacelle(k, x, y, s*z, 1.49, skin);
    }
  }
  fin(k, [[6.41, -10.61, -25.32, 0, .86], [8.13, -15.31, -25.12, 0, .66],
    [15.9, -21.15, -25.94, 0, .32], [16.8, -21.79, -26.28, 0, .19]], skin, dark, 1, '41');
  wings(k, [[0, -20.12, -26.37, 16.01, .39], [9.9, -23.71, -26.5, 15.62, .14]], skin, grey);
  doors(k, 15.7, 4.05, 3.31, 1.22, 2.06);
  return {nose: [19.63, 1.59, .55, 2], main: [-2.36, 1.95, .63, 3.36, 3, 2], lamps: [[-5.9, 6.92, 25.74], [-26.3, 16.73, 0], [3, 7.68, 0]]};
}

function e3(k) {
  const profile = [[23.3, 3.45, .07, .09], [23.12, 3.46, .53, .44], [22.31, 3.52, 1.08, .81, 1.01],
    [21.08, 3.63, 1.51, 1.06, 1.47], [20.38, 3.7, 1.66, 1.66], [19.41, 3.71, 1.81, 1.88],
    [17.17, 3.71, 1.88, 1.99], [-10.01, 3.71, 1.88, 1.99], [-14.51, 3.97, 1.68, 1.77],
    [-19.01, 4.5, 1.11, 1.31], [-22.14, 4.91, .61, .72], [-23.3, 5, .15, .19]];
  hull(k, profile, i => i < 2 ? pale : bright, {n: 32});
  windshield(k, profile, [[21.1, 0, 20.43, 0], [20.95, 27, 20.38, 23], [20.49, 52, 20.08, 39],
    [19.87, 60, 19.62, 47], [19.11, 64, 19.1, 51]]);
  wings(k, [[1.2, 8.11, -3.87, 2.56, .7], [8.61, 3.11, -4.99, 3.17, .46],
    [16.65, -2.62, -7.49, 4.03, .28], [22.2, -6.52, -8.83, 4.81, .12]], bright, satin, true);
  hull(k, [[7.46, 2.31, .46, .52], [4.72, 2.31, 2.25, .84], [-3.11, 2.28, 2.11, .73],
    [-5.51, 2.31, .82, .51]], pale);
  for (const s of sides) {
    for (const [x, y, z] of [[7.77, 1.82, 7.28], [2.99, 2.4, 14.2]]) {
      fin(k, [[y + .32, x - .78, x - 4.29, z, .14], [y + 1.06, x - 1.66, x - 5.29, z, .2],
        [y + 1.48, x - 3.37, x - 6.24, z, .18]], pale, satin, s);
      nacelle(k, x, y, s*z, .98, bright);
    }
    hull(k, [[17.44, 3.57, .09, .17], [16.45, 3.58, .38, .37], [12.46, 3.58, .37, .34],
      [11.6, 3.57, .09, .14]], pale, {z: 1.78*s, n: 12});
    fin(k, [[5.06, -4.76, -8.39, 1.04, .17], [7.28, -5.44, -8.04, 1.3, .15],
      [9.33, -5.78, -7.66, 1.59, .12]], pale, grey, s);
  }
  fin(k, [[5.32, -9.14, -21.72, 0, .47], [6.37, -14.25, -21.51, 0, .39],
    [12.21, -18.87, -22.41, 0, .24], [12.73, -19.28, -22.51, 0, .15]], bright, dark, 1, '51');
  wings(k, [[.42, -15.86, -21.18, 4.92, .34], [7.26, -20.16, -22.77, 5.69, .13]], bright, satin);
  doors(k, 10.26, 3.77, 1.88, .99, 1.8);
  doors(k, -9.1, 3.77, 1.88, .99, 1.8);
  return {nose: [17.78, 2.11, .46, 2], main: [-1.43, 2.69, .59, 3.34, 2, 2], dome: [-6.73, 9.83, 0],
    lamps: [[-6.91, 4.88, 22.2], [-23.3, 5.1, 0], [1.14, 5.78, 0]]};
}

function kc130(k) {
  const profile = [[14.9, 2.24, .09, .09], [14.71, 2.28, .74, .64], [14.06, 2.37, 1.15, .94, 1.08],
    [13.47, 2.54, 1.49, 1.08, 1.46], [12.72, 2.61, 1.78, 1.87, 1.72], [11.66, 2.66, 1.98, 2.09, 1.95],
    [10.31, 2.67, 2.07, 2.19, 2.09], [-3.86, 2.67, 2.07, 2.19, 2.09], [-5.56, 2.95, 1.99, 1.92, 2.18],
    [-8.42, 3.94, 1.55, 1.02, 1.58], [-12.91, 4.56, .94, .64, .83], [-14.9, 4.77, .18, .29]];
  hull(k, profile, i => i < 3 ? slate : grey, {n: 32});
  windshield(k, profile, [[13.48, 0, 12.79, 0], [13.33, 26, 12.69, 20], [12.98, 45, 12.45, 37],
    [12.51, 56, 12.17, 46], [11.96, 60, 11.72, 50], [11.38, 63, 11.33, 53]]);
  sponson(k, 1.98, 1.48, 8.74, .89, grey);
  wings(k, [[.58, 5.13, -.13, 4.6, .54], [7.94, 5.13, -.13, 4.6, .44], [18.97, 4.34, 1.59, 4.72, .19],
    [20.2, 4.14, 1.98, 4.75, .13]], grey, satin, true);
  fin(k, [[4.41, -3.55, -14.83, 0, .53], [5.46, -8.37, -14.81, 0, .42], [10.97, -11.21, -14.6, 0, .22],
    [11.64, -11.82, -14.51, 0, .17], [11.8, -12.18, -14.24, 0, .11]], grey, slate, 1, '62');
  wings(k, [[.51, -9.78, -14.7, 4.79, .35], [7.86, -11, -13.51, 4.91, .17],
    [8.06, -11.2, -13.41, 4.91, .085]], grey, satin);
  const hubs = [];
  for (const s of sides) {
    for (const z of [5.16, 10.29]) {
      const y = z < 8 ? 4.15 : 4.24;
      hull(k, [[7.65, y, .49, .46], [7.44, y, .66, .64], [6.63, y, .69, .71],
        [5.21, y, .67, .68], [2.78, y + .16, .54, .44], [1.47, y + .18, .13, .17]], grey, {z: s*z, n: 16, front: dark});
      hull(k, [[8.38, y, .06, .08], [8.13, y, .29, .29], [7.63, y, .33, .33]], slate, {z: s*z, n: 16});
      hull(k, [[6.91, y - .51, .19, .18], [5.06, y - .58, .25, .22], [3.67, y - .53, .19, .18]], metal, {z: s*z, n: 12, rear: recess});
      hubs.push([7.91, y, s*z]);
    }
    for (const x of [9.32, 7.44, 5.56, -3.07]) {
      k.part(new THREE.CylinderGeometry(.16, .16, .12, 12).rotateX(Math.PI/2).translate(x, 3.1, 2.015*s), glass);
    }
    // A fairing outboard of the engines and a small fuel tank between them.
    for (const [z, r, y] of [[7.91, .53, 3.1], [15.54, .36, 3.97]]) {
      k.box(3.18, s*z, 2.14, .18, 4.49-y, slate, y);
      hull(k, [[6.77, y, .09, .08], [6.07, y, r*.85, r*.85], [4.67, y, r, r], [1.32, y, r*.96, r*.96],
        [-.08, y, .15, .17]], grey, {z: s*z, n: 14, rear: dark});
    }
  }
  doors(k, 8.34, 2.75, 2.08, .79, 1.73);
  return {nose: [10.29, 1.42, .44, 2], main: [-.94, 1.68, .58, 2.11, 1, 2], hubs,
    lamps: [[3.69, 4.84, 20.2], [-14.81, 4.9, 0], [7.19, 4.92, 0]]};
}

function propeller() {
  const k = kit();
  for (let blade = 0; blade < 6; blade++) {
    const a = tau * blade / 6, cs = Math.cos(a), sn = Math.sin(a);
    const rows = [[.19, 0, .07], [.69, -.02, .18], [1.23, .03, .21], [1.79, .14, .146],
      [1.94, .23, .113], [2.04, .32, .041]].map(([r, sweep, half]) => ring(6, b => {
        const v = half * Math.sin(b), d = sweep + v;
        return [.04 * Math.cos(b) + v * (1 - r * .45), r*cs - d*sn, r*sn + d*cs];
      }));
    skin(k, rows, i => i === 4 ? satin : recess, false, [metal, satin]);
  }
  return k.geometry();
}

function rotodome() {
  const k = kit();
  // Sample across the stripe so both edges remain straight as the disc turns.
  const profile = [4.56, 4.48, 4.22, 3.76, 3, 2.1, 1.16, 0, -1.16, -2.1, -3, -3.76, -4.22, -4.48, -4.56];
  hull(k, profile.map(x => {
    const f = Math.sqrt(1 - (x/4.57)**2);
    return [x, 0, 4.57*f, .87*f, .78*f];
  }), i => i === 6 || i === 7 ? bright : recess, {n: 36});
  return k.geometry();
}

// One rigid wheel assembly per pivot. The geometry is in aircraft coordinates
// in the extended position so a stationary example can use the same parts.
function undercarriage({nose, main}) {
  function leg(x, y, r, z, across, axles) {
    const k = kit(), into = z && y < 2 && Math.abs(z) < 2 ? .66 : .94;
    const pivot = [x + .11, y, z*into];
    for (let i = 0; i < axles; i++) {
      const station = x + (i - (axles-1)/2)*r*2.29;
      aircraftStrut(k, [station + .11, y, z*into], [station, r, z], r*.21);
      aircraftStrut(k, [station + r*1.65, y, z*into], [station, r*1.42, z], r*.12);
      aircraftStrut(k, [station, r, z], [station + .04, lerp(r, y, .39), lerp(z, z*into, .39)], r*.29, metal);
      if (across > 1) aircraftStrut(k, [station, r, z - r*.46*across], [station, r, z + r*.46*across], r*.2, metal);
      for (let j = 0; j < across; j++) aircraftWheel(k, station, z + (j - (across-1)/2)*r*.93, r, r*.72);
    }
    k.box(x, z*into + (Math.sign(z) || 1)*r*.48, r*2.3*axles, .047, y*.47, grey, y*.55);
    return {pivot, geometry: k.geometry(), aftWheel: x - (axles - 1)*r*1.145};
  }
  const [x, y, r, track, across = 1, axles = 1] = main;
  return [leg(nose[0], nose[1], nose[2], 0, nose[3] || 1, 1), ...sides.map(s => leg(x, y, r, s*track, across, axles))];
}

const build = {F16: f16, F22: f22, F35: f35, C17: c17, E3: e3, KC130: kc130};
const cache = new Map();
export function trafficModel(type) {
  if (!cache.has(type)) {
    const k = kit(), detail = build[type](k), body = k.geometry();
    body.computeBoundingBox();
    const {min, max} = body.boundingBox;
    cache.set(type, {body, span: max.z - min.z, length: max.x - min.x, nose: max.x,
      gear: undercarriage(detail), lamps: detail.lamps, hubs: detail.hubs, dome: detail.dome,
      prop: detail.hubs && propeller(), dish: detail.dome && rotodome()});
  }
  return cache.get(type);
}

// The renderer positions the group and supplies pitch and bank. Every moving
// part reads simulation time directly so pausing or scrubbing is deterministic.
export function trafficAircraft(type) {
  const model = trafficModel(type), group = new THREE.Group(), gear = new THREE.Group();
  group.name = type;
  group.rotation.order = 'ZYX';
  const lamps = aircraftLights(...model.lamps);
  group.add(kitMesh(model.body), gear, lamps.lights);
  for (const {geometry, pivot} of model.gear) {
    const joint = new THREE.Group(), part = kitMesh(geometry);
    joint.position.set(...pivot);
    part.position.copy(joint.position).negate();
    joint.add(part);
    gear.add(joint);
  }
  const rotors = (model.hubs || []).map(hub => {
    const rotor = kitMesh(model.prop);
    rotor.position.set(...hub);
    group.add(rotor);
    return rotor;
  });
  const dish = model.dish && kitMesh(model.dish);
  if (dish) { dish.position.set(...model.dome); group.add(dish); }
  function update(a, t, world) {
    const down = THREE.MathUtils.clamp(a.gear ?? (a.ground ? 1 : 0), 0, 1);
    // Rotation and flare are about the aft wheel contact point, not the
    // aircraft centre. Ease this offset away as the wheels fold.
    group.position.y = -model.gear[1].aftWheel * Math.sin((a.pitch || 0) * Math.PI / 180) * down;
    gear.visible = down > .001;
    const fold = (1 - down) * Math.PI / 2;
    gear.children[0].rotation.z = fold;
    gear.children[1].rotation.x = -fold;
    gear.children[2].rotation.x = fold;
    lamps.update(a, t, world);
    const running = lamps.lights.visible;
    if (dish) dish.rotation.y = running ? t * .59 : 0;
    rotors.forEach((rotor, i) => { rotor.rotation.x = .44*i + (running ? t * 38 : 0); });
  }
  return {group, gear, model, update, dispose: lamps.dispose};
}
