// The ground of every target scene, in metres: the land and what grows on it. The sea, the shallows and the
// wake of a moving hull are target-water.js; this file passes them on under the names the scenes use.
// x is east, z is south, the water surface is y = 0.
//
// A scene describes its ground as it is laid out (land, shelf, shallows, dress); nothing is drawn until
// finishGround(), because a shoreline cannot be drawn until every outline is known: where one piece of
// ground is buried in another it has no shore, and the sea needs the whole coast for its chart.
import {pavingGLSL, surfaceUniforms} from './surface-material.js';
import * as THREE from 'three';
import {CURVE} from './earth-curve.js';
import {LATTICE_GLSL, STREET_GLSL} from './city-pattern.js';
import {inside, beachDistance} from './land-outlines.js';
import {shadePars, shadeUniforms} from './aircraft-shade.js';
import {C, look, paintMaterial} from './target-core.js';
import {works} from './target-works.js';
import {canopyGLSL, canopyUniform} from './canopy-shade.js';
import {random, sea, wake, note, taken, gathered, finishWater, seaTiles, worldPars} from './target-water.js';

const unit = v => Math.max(0, Math.min(1, v));
const smooth = (a, b, v) => { const t = unit((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const KINDS = ['scrub', 'grass', 'sand', 'fill', 'rock', 'concrete', 'tarmac'], MADE = new Set(['concrete', 'tarmac']);
// What a colour is most likely to be, for calls that give no kind: green is scrub, pale buff is sand, bright
// buff is fresh fill, grey is concrete if light, tarmac if dark, and rock if it is dark and returns radar strongly.
function kindOf(kind, color, sar) {
  if (KINDS.includes(kind)) return kind;
  if (color === C.concrete) return 'concrete';
  if (color === C.tarmac) return 'tarmac';
  const r = color >> 16 & 255, g = color >> 8 & 255, b = color & 255, top = Math.max(r, g, b), sat = top ? (top - Math.min(r, g, b)) / top : 0, lum = .3 * r + .59 * g + .11 * b;
  if (g >= r && g > b && sat > .1) return 'scrub';
  if (sat < .12) return lum < 100 ? 'tarmac' : lum < 125 && sar >= .45 ? 'rock' : 'concrete';
  if (r >= g && g >= b) return lum > 215 ? 'fill' : lum > 150 ? 'sand' : 'rock';
  return 'scrub';
}

// Extruded ground: [[x, z], ...] going round the outline, its top `h` metres above the water.
//   kind  what the surface is: 'scrub', 'grass', 'sand', 'fill' (reclaimed reef sand), 'rock', 'concrete', 'tarmac'.
//         Left out, it is guessed from the colour.
//   edge  how the outline meets the water: 'beach' (shelving sand and swash), 'riprap' (armour stone),
//         'wall' (a vertical quay or seawall face), 'none' (no treatment: ground laid on other ground).
//         Left out, natural kinds get a beach and made ground gets a wall.
// Scenes say what the ground is with these two options; how it is drawn is this file's business.
// The outline is the waterline: a beach or a stone slope rises inward from it to the top, which is flat at
// `h` so that anything a scene stands on it sits true. Where the outline lies inside other ground the edge is
// only a soft step up from that ground's top. `relief` (metres) lets natural ground with a rounded outline
// rise into hills above `h`: use it for an island nothing is built on, or lay such a piece on other ground
// (it rises from that ground's top) to put a hill behind a base without lifting the base. `spacing` (metres) is how far
// apart the points round such a hill's rim are: by default close enough for a shore, which a range of hills kilometres
// across laid inland does not need.
// `mainland` says this ground does not end where its outline is cut off square: it is a piece of a coast that
// runs on. The continuous world carries the country on from those edges and the shore on from where it leaves them.
// A custom surface can supply the same geometry and height query when an
// outline has several levels, as on the Guam limestone terraces. An optional
// finish(material) decorates either the default ground or that custom surface.
// Set chartPoints to false for a visual layer whose shore is already charted.
function land(g, points, {h = 3, color = C.sand, sar = .28, ir = .56, y = 0, kind, edge, relief = 0, mainland = false, ofPlace = false, spacing = 0, surface = null, chartPoints = null, surf = null, finish = null} = {}) {
  kind = kindOf(kind, color, sar);
  edge = ['beach', 'riprap', 'wall', 'none'].includes(edge) ? edge : MADE.has(kind) ? 'wall' : 'beach';
  const mesh = new THREE.Mesh(new THREE.BufferGeometry());
  mesh.receiveShadow = true; mesh.castShadow = h > 1.5 || relief > 0; mesh.name = 'land';
  g.add(mesh);
  // how far this shore lets the sea break on it, for the chart
  surf ??= edge === 'beach' ? kind === 'rock' ? .55 : 1 : edge === 'riprap' ? .55 : 0;
  note(g, {type: 'land', points, h, y, top: y + h, color, sar, ir, kind, edge, relief, surf, mesh, mainland, ofPlace, spacing, surface, chartPoints, finish});
  return mesh;
}
const rect = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
// Scatter tree clumps and small buildings over a rectangle of ground. Each stands on whatever ground lies
// under it (`y` is used only where the scene has laid none); none is put on water, on a beach or on paving.
function dress(g, rnd, x0, z0, x1, z1, {trees = 60, huts = 8, y = 3, keep = () => true, crowns} = {}) {
  note(g, {type: 'dress', seed: `dress/${rnd()}`, x0, z0, x1, z1, trees, huts, y, keep, crowns});
}
const raised = (g, y) => { const top = new THREE.Group(); top.position.y = y; g.add(top); return top; };
// Shoal water. The colour that used to be painted on the sea is read as a depth: the paler and greener, the
// shallower; pale turquoise means reef. Pass {depth, reef} to say so outright.
const depthOf = color => 12 * Math.exp(-((color >> 8 & 255) - 116) / 44);
const marker = g => { const o = new THREE.Group(); g.add(o); return o; };
// A shelf of shallow water along a straight shore.
function shelf(g, x0, z0, x1, z1, {depth = 11} = {}) {
  note(g, {type: 'shoal', x: (x0 + x1) / 2, z: (z0 + z1) / 2, rx: Math.abs(x1 - x0) / 2, rz: Math.abs(z1 - z0) / 2, depth, square: true});
  return marker(g);
}
function blob(cx, cz, rx, rz, rnd, n = 18, rough = .18) {
  return Array.from({length: n}, (_, i) => { const a = i / n * Math.PI * 2, r = 1 + rough * (rnd() - .5) * 2; return [cx + Math.cos(a) * rx * r, cz + Math.sin(a) * rz * r]; });
}
// A patch of shallow water about (x, z), rx by rz. Its edge is soft and irregular; patches overlap freely.
function shallows(g, x, z, rx, rz, color = 0x2f8f96, opacity = .62, {depth = depthOf(color), reef = (color >> 8 & 255) >= 0x88} = {}) {
  note(g, {type: 'shoal', x, z, rx, rz, depth: Math.max(.2, depth), reef});
  return marker(g);
}
// A reef drawn as a band `width` metres wide along a path of [x, z] points: the drying rim of an atoll, a bar.
// `depth` is the water over it; a rim is awash.
function reef(g, path, width, {depth = .35, coral = true} = {}) {
  note(g, {type: 'shoal', path, width, depth, reef: coral});
  return marker(g);
}
// The same outline with its corners rounded off: a smooth closed curve through the points, for a natural coast.
// A lagoon: the water inside a closed `outline`, `depth` metres to a floor that rolls a little. Given the path
// of the reef that rings it (`rim`, the same array a reef() follows) it shoals to `apron.depth` at the reef over
// `apron.width` metres of sand; where the rim is broken, so is the apron. `zones` and `patches` (reef-zones.js) draw the
// whole section of a rim instead, fore-reef to lagoon slope, and the patch reefs on the floor.
function lagoon(g, outline, {depth = 15, rim = null, apron = {depth: 5, width: 800}, coral = true, zones = null, patches = null} = {}) {
  note(g, {type: 'lagoon', outline, depth, rim, apron, reef: coral, zones, patches});
  return marker(g);
}
// A surveyed bed (reef-survey.js reefBed): what lies under the water, in the scene's own metres. It is laid over every
// shoal and lagoon the scene draws, and under its channels, shores and lands.
function sounding(g, bed) {
  note(g, {type: 'sounding', ...bed});
  return marker(g);
}
// A channel cut `depth` metres deep and `width` wide along a path, through whatever shoals it crosses.
function channel(g, path, width, depth) {
  note(g, {type: 'channel', path, width, depth});
  return marker(g);
}

// ---------------------------------------------------------------------------------------------------
// A place that more than one scene stands in: an atoll with one requirement at its entrance and another in
// its lee. It is laid out once, by one function, in its own metres, with the calls a scene uses (land, reef,
// lagoon, channel, shallows), and each scene says where in it the scene stands. Whichever scene draws it, the
// place comes out the same, because every scene draws it from the same record and the same chart.
//   name   what the place is called (target-scenes.js PLACES names the scenes that share it)
//   sites  {KEY: {x, z, extent}}: where each scene's own origin lies in the place, and the width of its frame
//   sea    {color, wind, swell}: the sea there, the same for every scene that stands in it
//   lay    g => { ... } lays the place out
const place = (name, {sites, sea: water}, lay) => ({name, sites, sea: water, lay, records: null});
// Stand a scene in a place at one of its sites. The place's sea, its ground and its chart come with it, moved
// so that the scene's origin is the site. Built `shared`, the scene leaves all of that to the other scene that
// is drawing the place: it gets no sea and no ground, and its chart holds only what it adds to the water itself.
function stand(g, where, site, {shared = false} = {}) {
  if (!where.records) {
    const noted = gathered(() => where.lay(new THREE.Group())), pick = type => noted.filter(r => r.type === type).map(({g: _, mesh, ...r}) => r);
    where.records = {lands: pick('land'), shoals: pick('shoal'), lagoons: pick('lagoon'), channels: pick('channel'), soundings: pick('sounding')};
  }
  const at = where.sites[site];
  note(g, {type: 'place', place: where, records: where.records, site, shared});
  if (shared) return at;
  sea(g, at.extent, where.sea.color, where.sea);
  for (const {points, type, top, surf, bounds, ...options} of where.records.lands) land(g, points.map(([x, z]) => [x - at.x, z - at.z]), {...options, ofPlace: true});
  return at;
}

// A smooth open curve through the given points, sampled about every `step` metres: the run of a reef.
function curved(points, step) {
  const c = new THREE.CatmullRomCurve3(points.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal');
  c.arcLengthDivisions = 40 * points.length;
  return c.getSpacedPoints(Math.max(2, Math.round(c.getLength() / step))).map(v => [v.x, v.z]);
}
function rounded(points, perEdge = 4) {
  return new THREE.CatmullRomCurve3(points.map(([x, z]) => new THREE.Vector3(x, 0, z)), true, 'centripetal').getPoints(points.length * perEdge).slice(0, -1).map(v => [v.x, v.z]);
}
function grid(n, perRow, x0, z0, dx, dz, place) { for (let i = 0; i < n; i++) place(x0 + (i % perRow) * dx, z0 + Math.floor(i / perRow) * dz, i); }

// ---------------------------------------------------------------------------------------------------
// Outlines.
function measure(points) {
  let area = 0, perimeter = 0, cx = 0, cz = 0, longest = 0, along = [1, 0];
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [ax, az] = points[j], [bx, bz] = points[i], cross = ax * bz - bx * az, len = Math.hypot(bx - ax, bz - az);
    area += cross / 2; cx += (ax + bx) * cross / 6; cz += (az + bz) * cross / 6; perimeter += len;
    if (len > longest) { longest = len; along = [(bx - ax) / len, (bz - az) / len]; }
  }
  const b = points.reduce((q, [x, z]) => [Math.min(q[0], x), Math.min(q[1], z), Math.max(q[2], x), Math.max(q[3], z)], [Infinity, Infinity, -Infinity, -Infinity]);
  return {area: Math.abs(area), turn: Math.sign(area) || 1, perimeter, centre: area ? [cx / area, cz / area] : [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2], along, bounds: b};
}
// The shape of a shore in section, 0 at the waterline to 1 at the top: a beach is steep at the swash and
// flattens to its berm; stone is laid at one slope.
const profile = (f, stone) => stone ? unit(f) : 1 - (1 - unit(f)) ** 1.7;
// Horizontal run for each metre of rise.
const runOf = (land, rise) => land.edge === 'riprap' ? 1.5 : land.kind === 'rock' ? 1.8 : rise > 8 ? 2.4 : 5;

// Low hills for an island: smooth, ridged, fixed by where the island is.
function hillsOf(seed) {
  const rnd = random(seed), waves = Array.from({length: 7}, (_, i) => { const a = rnd() * Math.PI * 2, k = (1.2 + 2.6 * rnd()) * (1 + i * .35); return [Math.cos(a) * k, Math.sin(a) * k, rnd() * 7, 1 / (1 + i * .5)]; });
  const total = waves.reduce((s, w) => s + w[3], 0);
  return (u, v) => { let s = 0; for (const [kx, kz, p, a] of waves) s += a * Math.sin(kx * u + kz * v + p); const t = unit(.42 + 1.05 * s / total); return t * t * t * (t * (6 * t - 15) + 10) * (.55 + .45 * t); };
}

// ---------------------------------------------------------------------------------------------------
// One piece of ground as a mesh, and (on the record) a function giving the height of its surface.
function build(land, lands) {
  const {points, top, y, kind, edge} = land, m = land.shape;
  const others = lands.filter(o => o !== land);
  // the level of the ground just outside an outline point: 0 is the sea
  const baseAt = (x, z) => { let b = 0; for (const o of others) { const q = o.shape.bounds; if (x >= q[0] && x <= q[2] && z >= q[1] && z <= q[3] && o.top > b && inside(o.points, x, z)) b = o.top; } return b; };
  const position = [], coast = [], index = [];
  // Decide the winding at the precision used by the GPU. On long, nearly
  // straight shores, rounding the vertices after triangulation can turn a
  // sliver over and cancel its neighbour's normal at their common vertex.
  const push = (x, yy, z, s, stone) => {
    position.push(Math.fround(x), Math.fround(yy), Math.fround(z));
    coast.push(s, stone);
    return position.length / 3 - 1;
  };
  const tri = (a, b, c) => {
    const ax = position[a * 3], ay = position[a * 3 + 1], az = position[a * 3 + 2];
    const ux = position[b * 3] - ax, uy = position[b * 3 + 1] - ay, uz = position[b * 3 + 2] - az;
    const vx = position[c * 3] - ax, vy = position[c * 3 + 1] - ay, vz = position[c * 3 + 2] - az;
    const ny = uz * vx - ux * vz;
    // Adjacent contours coincide at a buried shoreline.
    if (ny === 0 && uy * vz === uz * vy && ux * vy === uy * vx) return;
    if (ny < 0) index.push(a, c, b); else index.push(a, b, c);
  };
  const quad = (a, b, c, d) => { tri(a, b, c); tri(a, c, d); };
  const stone = edge === 'riprap' || kind === 'rock' ? 1 : 0, jitter = random(`stone/${points[0]}`);
  const ordered = m.turn > 0 ? points : [...points].reverse();           // the land on the left hand, looking down with x right and z up

  if (land.relief > 0 && starShaped(points, m.centre)) {
    // An island, or a hill laid on other ground: rings shrinking from the outline to the middle, a shore
    // round the rim where it stands in the sea, and hills within.
    const [cx, cz] = m.centre, spokes = resample(ordered, land.spacing || Math.max(3, Math.min(14, m.perimeter / 150))), n = spokes.length;
    const floor = baseAt(cx, cz), afloat = floor < .01, radius = spokes.reduce((s, [x, z]) => s + Math.hypot(x - cx, z - cz), 0) / n;
    const rise = Math.max(.3, top - floor), width = Math.min(Math.max(2, rise * runOf(land, rise)), radius * .3), w = width / radius;
    const hills = hillsOf(`hills/${Math.round(cx)}/${Math.round(cz)}`);
    const rings = [1 + w * .4, 1, 1 - w * .33, 1 - w * .66, 1 - w];
    for (let k = 1; k <= 16; k++) rings.push((1 - w) * (1 - k / 16) ** 1.15);
    const height = (rho, x, z) => {
      const d = (1 - rho) / w;                                       // 1 at the head of the shore
      if (d < 1) return floor + (d < 0 ? d * rise * .45 - (afloat ? 0 : .4) : rise * profile(d, stone));
      const inner = unit((1 - w - rho) / (1 - w));
      return floor + rise + land.relief * hills((x - cx) / radius, (z - cz) / radius) * smooth(0, .45, inner) * (.55 + .45 * smooth(0, 1, inner));
    };
    let below = null;
    for (const rho of rings) {
      const ring = rho < 1e-6 ? [push(cx, height(0, cx, cz), cz, 0, 0)] : spokes.map(([x, z]) => { const px = cx + (x - cx) * rho, pz = cz + (z - cz) * rho, d = (1 - rho) / w; return push(px, height(rho, px, pz), pz, afloat ? unit(1 - d) : 0, afloat && d < 1 ? stone : 0); });
      if (below) for (let i = 0; i < n; i++) { const j = (i + 1) % n; if (ring.length === 1) tri(below[i], ring[0], below[j]); else quad(below[i], ring[i], ring[j], below[j]); }
      below = ring;
    }
    land.heightAt = (x, z) => {
      const dx = x - cx, dz = z - cz;
      if (Math.hypot(dx, dz) < 1e-6) return height(0, cx, cz);
      // where the ray from the middle leaves the outline, as a multiple of the way to (x, z)
      let reach = Infinity;
      for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
        const [ax, az] = points[j], [bx, bz] = points[i], ex = bx - ax, ez = bz - az, den = dx * ez - dz * ex;
        if (Math.abs(den) < 1e-9) continue;
        const t = ((ax - cx) * ez - (az - cz) * ex) / den, s = ((ax - cx) * dz - (az - cz) * dx) / den;
        if (t > 0 && s >= 0 && s <= 1) reach = Math.min(reach, t);
      }
      return height(Math.min(1.2, 1 / reach), x, z);
    };
    land.shoreWidth = width;
  } else if (edge === 'wall' || edge === 'none') {
    // a vertical face straight down from the outline, and a flat top
    const n = ordered.length;
    for (let i = 0; i < n; i++) {
      const [ax, az] = ordered[i], [bx, bz] = ordered[(i + 1) % n];
      const a = push(ax, top, az, 0, 0), b = push(bx, top, bz, 0, 0), c = push(bx, y, bz, 0, 0), d = push(ax, y, az, 0, 0);
      // the outline runs with the land on its left, so the sea is to the right: wind the face to look that way
      const ux = bx - ax, uz = bz - az, faceX = (top - y) * uz, faceZ = -(top - y) * ux;       // (b - a) x (d - a)
      if (faceX * uz - faceZ * ux >= 0) index.push(a, b, c, a, c, d); else index.push(a, c, b, a, d, c);
    }
    const cap = ordered.map(([x, z]) => push(x, top, z, 0, 0));
    for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(ordered.map(([x, z]) => new THREE.Vector2(x, z)), [])) tri(cap[a], cap[b], cap[c]);
    land.heightAt = () => top;
  } else {
    // Rings stepping inward from the outline up the shore, and a flat cap. Each outline point knows whether
    // it faces the sea or other ground, and rises from that level.
    const spacing = Math.max(3, Math.min(30, m.perimeter / 220)), rim = resample(ordered, spacing), n = rim.length, limit = .8 * m.area / m.perimeter;
    const inward = rim.map((_, i) => {
      const [px, pz] = rim[(i + n - 1) % n], [qx, qz] = rim[i], [rx, rz] = rim[(i + 1) % n];
      let ax = qx - px, az = qz - pz, bx = rx - qx, bz = rz - qz;
      const al = Math.hypot(ax, az) || 1, bl = Math.hypot(bx, bz) || 1;
      ax /= al; az /= al; bx /= bl; bz /= bl;
      const nx = -(az + bz), nz = ax + bx, len = Math.hypot(nx, nz) || 1, cosHalf = Math.max(.4, Math.sqrt(unit((1 + ax * bx + az * bz) / 2)));
      return [nx / len / cosHalf, nz / len / cosHalf];
    });
    const base = rim.map(([x, z], i) => {
      const u = x - inward[i][0] * .6, v = z - inward[i][1] * .6;
      // At a handoff to the regional land there is no sandy bank. Keep
      // the local ground level where the wider outline still covers it.
      return land.chartPoints && inside(land.chartPoints, u, v) ? top : baseAt(u, v);
    });
    const widths = base.map(b => b >= top - .02 ? 0 : Math.max(.8, Math.min(limit, (top - b) * runOf(land, top - b))));
    let below = null;
    for (const f of [-.4, 0, .2, .45, .72, 1]) {
      const ring = rim.map(([x, z], i) => {
        const b = base[i], wide = widths[i], rise = top - b, wet = b < .01;
        const off = (f < 0 && !wet ? 0 : f) * wide;
        let yy = wide ? f < 0 ? wet ? b + f * rise * .45 : b : b + rise * profile(f, stone) : top;
        let px = x + inward[i][0] * off, pz = z + inward[i][1] * off;
        if (stone && wide && f > 0 && f < 1) { px += (jitter() - .5) * .9; pz += (jitter() - .5) * .9; yy += (jitter() - .5) * .7; }
        return push(px, yy, pz, wet && wide ? unit(1 - f) : 0, wide && f < 1 ? stone : 0);       // the head of the slope belongs to the top
      });
      if (below) for (let i = 0; i < n; i++) { const j = (i + 1) % n; quad(below[i], below[j], ring[j], ring[i]); }
      below = ring;
    }
    const capPoints = below.map(i => new THREE.Vector2(position[i * 3], position[i * 3 + 2]));
    for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(capPoints, [])) tri(below[a], below[b], below[c]);
    // the height of the surface anywhere on this ground, for what is planted on it
    const steps = base.some((b, i) => b > .01 && widths[i] > 0), widest = Math.max(...widths);
    const nearest = widest > 0 && beachDistance(points, widest);
    land.heightAt = (x, z) => {
      // well inland of every shore the ground is its flat top: the chart says how far the water is without a search
      if (!steps && land.chart && -land.chart.at(x, z).shore > widest + 2 * land.chart.cell) return top;
      const distance = widest > 0 ? nearest(x, z) : 0;
      if (distance >= widest) return top;
      let best = Infinity, at = 0;
      for (let i = 0; i < n; i++) { const d = (rim[i][0] - x) ** 2 + (rim[i][1] - z) ** 2; if (d < best) { best = d; at = i; } }
      const wide = widths[at];
      return wide ? base[at] + (top - base[at]) * profile(distance / wide, stone) : top;
    };
    land.shoreWidth = Math.max(...widths);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute('coast', new THREE.Float32BufferAttribute(coast, 2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  // The collapsed rings still have slots in the buffer. Give any unused
  // or cancelling vertex a well-defined up direction for both shader passes.
  const normal = geometry.attributes.normal;
  for (let i = 0; i < normal.count; i++) {
    if (!(normal.getX(i) || normal.getY(i) || normal.getZ(i))) normal.setY(i, 1);
  }
  return geometry;
}
// Points along a closed outline no further apart than `spacing`, keeping every corner.
function resample(points, spacing) {
  const out = [];
  for (let i = 0; i < points.length; i++) {
    const [ax, az] = points[i], [bx, bz] = points[(i + 1) % points.length], steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / spacing));
    for (let k = 0; k < steps; k++) out.push([ax + (bx - ax) * k / steps, az + (bz - az) * k / steps]);
  }
  return out;
}
// Can every point of the outline be seen from the middle? Then rings toward the middle never cross.
function starShaped(points, [cx, cz]) {
  let sign = 0;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const cross = (points[j][0] - cx) * (points[i][1] - cz) - (points[i][0] - cx) * (points[j][1] - cz);
    if (Math.abs(cross) < 1e-9) continue;
    if (sign && Math.sign(cross) !== sign) return false;
    sign = Math.sign(cross);
  }
  return true;
}

// ---------------------------------------------------------------------------------------------------
// The surface of the ground. One shader paints every kind from the same noise at several scales, in world
// metres, so nothing tiles and neighbouring pieces of the same ground match across their joint.
const groundPars = /* glsl */`
uniform float wfSensor, wfKind;
uniform vec3 wfBase, wfTone;        // tone: radar return, infrared brightness
uniform vec2 wfAlong;
#ifdef WF_EAST_WHARF
varying vec2 wfWharf;
#endif
uniform sampler2D wfGrainMap, wfWaves;
varying vec3 wfWorld, wfUp;
varying vec2 wfCoast;
vec4 wfGrain(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return texture2D(wfGrainMap, (i + f + .5) / 256.); }
uniform sampler2D wfkTile;
${pavingGLSL}`;
const groundFragment = /* glsl */`
  vec2 wp = wfWorld.xz;
  float wfPixel = max(length(dFdx(wp)), length(dFdy(wp)));
  /*wf-world-head*/
  vec4 n1 = wfGrain(wp / 1.7), n2 = wfGrain(wp / 9.3 + 2.), n3 = wfGrain(wp / 47. + 7.), n4 = wfGrain(wp / 230. + 3.);
  vec2 along = vec2(dot(wp, wfAlong), dot(wp, vec2(-wfAlong.y, wfAlong.x)));
  #ifdef WF_EAST_WHARF
  along = wfWharf;
  const float pitch = 10.;
  #else
  const float pitch = 7.5;
  #endif
  vec3 col = wfBase;
  float radar = wfTone.x, heat = wfTone.y, lumpy = 0., lumpSize = 20.;
  if (wfKind < .5) {
    // Scrub and forest: crowns and the dark gaps between them, thicker and thinner cover, bare earth showing through.
    // Warp the crown pattern by the stand of trees. A cooler understory in
    // closed forest, sunlit olive tops and ochre clearings in the open scrub.
    vec2 canopy = wp + 8. * (n3.rg - .5) + 2. * (n2.ba - .5);
    vec4 bough = wfGrain(canopy / 6.3);
    float crown = .49 * bough.r + .32 * wfGrain(canopy / 2.9 + 5.).g + .19 * n1.b;
    float cover = smoothstep(.28, .74, .48 * n4.g + .32 * n3.b + .2 * n2.a);
    vec3 leaves = mix(vec3(.84, .91, .62), vec3(.20, .43, .45), cover);
    float light = smoothstep(.22, .79, crown + .12 * (n2.r - .5));
    col = wfBase * leaves * (.33 + .85 * light) * (.82 + .36 * bough.a);
    col = mix(col, vec3(.25, .20, .13), smoothstep(.71, .93, .62 * n3.g + .38 * n2.a) * (.28 + .3 * n1.a));
    radar *= .7 + .6 * crown; heat *= .86 + .2 * crown; lumpy = .9; lumpSize = 17.;
    if (wfSensor < .5) {
      // The optical picture takes its crowns from canopy-shade.js. Open scrub
      // keeps the grass and earth above, with bushes scattered over it.
      vec2 toSun = vec2(.6, -.5), lean;
      #if NUM_DIR_LIGHTS > 0
        vec3 sunAt = (vec4(directionalLights[0].direction, 0.) * viewMatrix).xyz;
        toSun = sunAt.xz / max(.22, sunAt.y);
      #endif
      float closed = smoothstep(.1, .42, cover + .25 * (n2.a - .5) + .14 * (n1.g - .5));
      vec3 stand = forestCanopy(wp, dFdx(wp), dFdy(wp), toSun, cover, lean) * mix(vec3(1.), wfBase / vec3(.138, .171, .102), .45);
      vec3 open = mix(col, vec3(.078, .094, .040) * (.7 + .3 * n1.g + .3 * n3.b), .62);
      col = mix(open, stand, closed);
      lumpy = .35;
    }
    if (wfSensor > .5 && wfSensor < 1.5) {
      // A radar cell spanning dozens of crowns sees stands of trees,
      // clearings and folds in the hillside rather than uniform speckle.
      vec4 wood = wfGrain(wp / 1850.);
      vec4 grove = wfGrain(wp / 545. + .82 * wood.gb);
      float stands = .44 * wood.r + .36 * grove.g + .20 * n4.b;
      radar *= mix(.58, 1.38, smoothstep(.28, .74, stands));
    }
  } else if (wfKind < 1.5) {
    // Irregular burnt patches and the finer parallel swaths of mown infields.
    float dry = smoothstep(.40, .77, .48 * n4.b + .31 * n3.r + .21 * n2.g);
    float swath = wfGrain(along / vec2(95., 3.8)).b;
    col = wfBase * mix(vec3(.65, .83, .79), vec3(1.46, 1.01, .96), dry);
    col *= (.83 + .34 * n1.g) * (.91 + .18 * swath) * (.78 + .38 * n3.b);
    // Mown grass in the dry season is olive at best: straw through all of it, worn to earth where people cut across.
    col = mix(col, vec3(dot(col, vec3(.2126, .7152, .0722))) * vec3(1.22, 1.06, .56), .42);
    col = mix(col, vec3(.21, .175, .115), .42 * smoothstep(.56, .74, .5 * n2.r + .3 * n1.g + .2 * n3.g));
    radar *= .85 + .3 * n1.r; lumpy = .2; lumpSize = 30.;
  } else if (wfKind < 2.5) {
    // Natural sand: wind ripple, damp hollows, a thin scatter of creeping plants.
    float ripple = sin(dot(wp, vec2(.83, .56)) * 1.7 + n2.r * 7.) * (1. - smoothstep(.5, 1.4, wfPixel));
    col = wfBase * (.86 + .2 * (.5 * n3.r + .3 * n2.g + .2 * n1.b) + .025 * ripple) * (1. - .1 * smoothstep(.55, .8, n4.b));
    col = mix(col, vec3(.2, .24, .13), smoothstep(.7, .84, .6 * n3.b + .4 * n2.r) * .45);
    col = mix(vec3(dot(col, vec3(.2126, .7152, .0722))) * vec3(1.06, 1., .9), col, .66);
    radar *= .85 + .3 * n1.g; heat *= .95 + .1 * n3.r; lumpy = .18; lumpSize = 34.;
  } else if (wfKind < 3.5) {
    // Fresh fill: brighter and blanker than any natural sand, scraped in the direction the plant worked, damp where it lies low.
    float scrape = wfGrain(along / vec2(34., 2.2)).g, pond = smoothstep(.62, .8, .55 * n4.r + .45 * n3.a);
    col = wfBase * (.76 + .18 * n3.r + .08 * scrape + .08 * n1.r) * (1. - .26 * pond);
    // Coral sand that has been driven on for ten years is a greyed buff, not yellow: silt in the hollows, the tracks of
    // plant across it, and paler where it has been turned over.
    col = mix(vec3(dot(col, vec3(.2126, .7152, .0722))) * vec3(1.05, 1., .91), col, .42);
    col *= mix(vec3(1.02, 1., .97), vec3(.7, .71, .66), smoothstep(.43, .8, .55 * n4.g + .45 * n2.a));
    vec2 worn = wfGrain(vec2(dot(wp, vec2(.42, .91)) / 170., dot(wp, vec2(-.91, .42)) / 3.1)).rb;
    col *= 1. - .12 * smoothstep(.5, .72, .6 * worn.x + .4 * n3.b) + .1 * smoothstep(.55, .8, n3.g);
    radar *= .9 + .2 * n1.g; lumpy = .08; lumpSize = 40.;
  } else if (wfKind < 4.5) {
    // Rock: blocks and the shadowed joints between them.
    vec2 block = wp / 2.3 + (n2.rg - .5) * .8;
    vec4 tint = texture2D(wfGrainMap, (floor(block) + .5) / 256.);
    float joint = 1. - smoothstep(.04, .2 + wfPixel * .4, min(min(fract(block.x), 1. - fract(block.x)), min(fract(block.y), 1. - fract(block.y))));
    col = wfBase * (.42 + .5 * tint.r + .14 * n1.r) * (1. - .45 * joint * (1. - smoothstep(1., 2.5, wfPixel)));
    radar *= .75 + .6 * tint.g; lumpy = .75; lumpSize = 6.;
  } else if (wfKind < 5.5) {
    // Concrete: slabs cast one at a time, each a shade off its neighbours, with sealed joints, stains and patching.
    vec2 slab = along / pitch;
    vec4 pour = texture2D(wfGrainMap, (floor(slab) + .5) / 256.);
    vec2 corner = (.5 - abs(fract(slab) - .5)) * pitch;
    float gap = min(corner.x, corner.y);
    float joint = (1. - smoothstep(.008, .026 + .65 * wfPixel, gap)) * min(.085 / max(wfPixel, .001), 1.);
    float stain = smoothstep(.58, .82, .55 * n3.a + .45 * n2.b), run = wfGrain(along / vec2(3., 26.)).r;
    // A whole run of slabs ages together. Repairs and patchy runoff are
    // visible at medium scale even when individual joints are subpixel.
    vec4 batch = texture2D(wfGrainMap, (floor(slab / vec2(8., 3.)) + .5) / 256.);
    float age = mix(.5, batch.r, 1. - smoothstep(7., 24., wfPixel));
    float panel = mix(.5, pour.r, 1. - smoothstep(2., 7.5, wfPixel));
    float streaks = wfGrain(along / vec2(37., 1.4) + 12.).b;
    col = wfBase * (.85 + .16 * panel + .1 * n1.r + .15 * n4.r + .24 * age);
    col *= (1. - .29 * stain - .12 * smoothstep(.6, .9, run)) * (1. - .67 * joint) * (.94 + .12 * streaks);
    col *= mix(vec3(.97, 1., 1.05), vec3(1.08, 1., .88), age);
    col *= 1. - .22 * step(.961, pour.g) * (1. - smoothstep(1.5, 6., wfPixel));
    // On older slabs the margins are chipped, with the occasional diagonal
    // crack from a corner. Fine aggregates and brushed scoring at wheel height.
    vec4 grit = texture2D(wfGrainMap, along / 8.1);
    vec4 abrasion = texture2D(wfGrainMap, along / vec2(4., 47.));
    float close = 1. - smoothstep(.15, .94, wfPixel);
    float lip = 1. - smoothstep(.016, .08 + .21 * grit.b, gap);
    float split = abs(corner.x * (.54 + pour.a) + corner.y - .45 - .84 * pour.b
      + .085 * (grit.g - .5) + .39 * (n1.r - .5));
    float crack = (1. - smoothstep(.004, .02 + wfPixel * .35, split)) * step(.72, pour.a);
    col *= 1. - (.42 * crack + lip * (.08 + .24 * grit.g)) * close;
    col *= .57 + .37 * grit.r + .24 * grit.b + .25 * abrasion.a;
    radar *= .9 + .2 * n1.g + .5 * joint; heat *= .96 + .06 * pour.r - .05 * stain; lumpy = .03;
  } else {
    // Tarmac: aggregate polished pale along the wheel paths, darker patching, sealed cracks.
    float lane = wfGrain(vec2(along.x / 70., along.y / 2.6)).r, seam = wfGrain(vec2(along.x / 9., along.y / 40.)).g;
    vec4 patchy = texture2D(wfGrainMap, (floor(along / vec2(46., 11.)) + .5) / 256.);
    float roll = wfGrain(along / vec2(18., .7)).b;
    float seal = (1. - smoothstep(.01, .025 + .1 * wfPixel, abs(seam + .08 * n1.g - .57))) * (1. - smoothstep(.15, 1., wfPixel));
    col = wfBase * (.62 + .31 * lane + .18 * n1.r + .14 * n4.g + .13 * roll);
    col *= 1. - .24 * step(.86, patchy.r) * (1. - smoothstep(4., 14., wfPixel));
    col *= 1. - .11 * smoothstep(.7, .85, seam) - .22 * seal;
    radar *= .9 + .2 * n1.g; heat *= 1. + .04 * lane; lumpy = .03;
  }
  // The optical picture of made ground is the paving every built slab has (surface-material.js).
  if (wfSensor < .5 && wfKind > 4.5) { float oily; col = wfkPaving(wfBase, along, dFdx(along), dFdy(along), wfKind < 5.5 ? vec2(pitch) : vec2(1e4, 3.75), wfKind > 5.5, true, oily); }
  float height = wfWorld.y, flatness = wfUp.y;
  vec2 shoreV = wfCoast;
  /*wf-world-country*/
  if (shoreV.x > .001 || shoreV.y > .5) {
    // A shore. Armour stone is piled blocks; a beach is sand below the line the plants hold, dark where it is wet.
    if (shoreV.y > .5) {
      vec2 block = wp / 1.5 + (n2.rg - .5) * 1.2;
      vec4 tint = texture2D(wfGrainMap, (floor(block) + .5) / 256.);
      float joint = 1. - smoothstep(.05, .22 + wfPixel * .5, min(min(fract(block.x), 1. - fract(block.x)), min(fract(block.y), 1. - fract(block.y))));
      col = mix(vec3(.2, .19, .17), vec3(.44, .42, .38), tint.r) * (.85 + .3 * n1.g) * (1. - .5 * joint * (1. - smoothstep(.7, 2., wfPixel)));
      radar = max(radar, .5) * (.7 + .6 * tint.g); lumpy = .8; lumpSize = 5.;
    } else if (wfKind < 1.5) {
      float sandy = smoothstep(.12, .42, shoreV.x + .3 * (n2.g - .5));
      float wrack = (1. - smoothstep(.015, .07, abs(shoreV.x + .16 * (n2.g - .5) - .52))) * smoothstep(.34, .73, n1.r);
      vec3 strand = mix(vec3(.44, .39, .28), vec3(.73, .64, .48), n3.a) * (.86 + .28 * n2.r);
      col = mix(col, strand * (1. - .42 * wrack), sandy);
      radar = mix(radar, .25, sandy); lumpy *= 1. - sandy;
    }
    float wet = (1. - smoothstep(.1, .75 + .5 * n2.b, height)) * step(.001, shoreV.x);
    col *= 1. - .42 * wet;
    heat -= .05 * wet;
  }
  if (flatness < .45 && shoreV.x < .001 && shoreV.y < .5) {
    // A wall face: weathered streaks down it, weed and wet to a metre above the water.
    float streak = wfGrain(vec2((wp.x + wp.y) / 1.2, height / 7.)).r;
    col = (wfKind > 4.5 ? wfBase : wfBase * .8) * (.62 + .3 * streak + .1 * n1.r);
    col = mix(col, vec3(.045, .055, .04), (1. - smoothstep(.35, 1.3, height + .5 * (n1.g - .5))) * step(height, 1.6));
    lumpy = 0.;
  }
  /*wf-site-finish*/
  if (wfSensor < .5) diffuseColor.rgb = col;
  else if (wfSensor < 1.5) {
    // Keep the same surface texture in the monochrome image. Vegetation
    // varies across crown and field boundaries. Slabs are smoother.
    float variation = mix(.42, .16, step(4.5, wfKind));
    float textureGain = .48 * n2.g + .33 * n3.b + .19 * n1.r;
    diffuseColor.rgb = vec3(pow(clamp(radar, 0., 1.), 1.6) * max(.35, 1. + variation * (textureGain - .5) * 3.2));
  }
  else diffuseColor.rgb = vec3(.08 + .8 * clamp(heat, 0., 1.));
`;
// Rough ground catches the light unevenly: tilt the normal by a field of lumps (the wave tile is a field of
// slopes like any other; two of them crossed have no direction).
const groundBump = /* glsl */`
  if (lumpy > .02) {
    vec2 tilt = (texture2D(wfWaves, wp / lumpSize).rg - .5) + (texture2D(wfWaves, wp.yx / (lumpSize * .37) + .3).gr - .5) * .8;
    normal = normalize(normal - lumpy * 2.2 * (viewMatrix * vec4(tilt.x, 0., tilt.y, 0.)).xyz);
  }
  /*wf-world-bump*/
`;
// ---------------------------------------------------------------------------------------------------
// The country of the continuous world: the land of the map outside every scene, drawn by the same shader as a
// scene's scrub so that the two meet without a joint. It is one flat sheet at the height of a scene's ground;
// the shore is wherever the map's coast (worldPars) says, the same answer the sea gets, so beach and swash
// meet pixel for pixel at any scale. Away from the scenes it has what a coast seen from the air has: a beach,
// a plain worked in fields, forest, and hills that take the light. The hills are shading, not height: this is
// background, and nothing stands on it.
const countryPars = /* glsl */`
uniform vec4 wfHole[4];
uniform vec2 wfHillShift[4];
// the region's rule on this frame's map (region-maps.js): height, how built-up, share worked, share of coast in ponds
uniform sampler2D wfRegion, wfSurvey;
uniform vec4 wfRegBox;
uniform vec3 wfCores[12];
${LATTICE_GLSL}
${STREET_GLSL}
uniform vec2 wfLuzon;
uniform float wfLights;
vec2 wfRelief;
`;
const countryHead = /* glsl */`
  vec2 wfShore = wfMapCoast(wp, wfPixel);
  if (wfShore.x > 0.) discard;
  for (int i = 0; i < 4; i++) if (wp.x > wfHole[i].x && wp.y > wfHole[i].y && wp.x < wfHole[i].z && wp.y < wfHole[i].w) discard;       // a scene lays its own ground here
`;
const countryBody = /* glsl */`
  {
    vec2 gp = wp * wfGeoScale;
    // (the country comes in raggedly beyond a scene's ground, not along a line ruled parallel to its edge)
    float wild = smoothstep(.18, .72, wfShore.y + .5 * (wfGrain(gp / 1300. + 7.).g - .5)) * step(.001, wfShore.y), inland = -wfShore.x;
    // Hills. The wave tile is a field of heights and slopes like any other, and three sizes of it crossed have
    // no grain: ranges a few kilometres apart, the spurs that run off them, the gullies that cut the spurs.
    vec2 ridges = gp + (n4.rg - .5) * 160. + (n3.ba - .5) * 30.;
    vec4 r1 = texture2D(wfWaves, ridges / 19000. + wfHillShift[0]), r2 = texture2D(wfWaves, ridges.yx / 6100. + wfHillShift[1]), r3 = texture2D(wfWaves, (ridges + ridges.yx * .6) / 1700. + wfHillShift[2]);
    vec2 hs = (r1.rg - .5) * 1.3 + (r2.gr - .5) + ((r3.rg - .5) + .6 * (r3.gr - .5)) * .5;
    float hgt = .5 * r1.a + .32 * r2.a + .18 * r3.a;
    // Where the high ground is: whole districts of it, and a coastal plain of no fixed width in front.
    vec4 district = wfGrain(gp / 23000. + wfHillShift[3]);
    // (where, and how high, is the region's rule: the same heights the horizon view marches and shades)
    vec2 ruv = (wp - wfRegBox.xy) / wfRegBox.zw;
    vec4 reg = texture2D(wfRegion, ruv);
    // (its foot ragged: the rule's heights are smooth at a kilometre, and a range does not end along a ruled line)
    float hReg = reg.r * reg.r * 4200., upland = smoothstep(100., 800., hReg * (.7 + .6 * district.r) + 160. * (wfGrain(gp / 7000. + wfHillShift[3] * 3.3).b - .5));
    // (the high ground rises only well clear of a standing place: a place lays its ground flat to its cut edges, and a
    // range that began there would rule a line along the edge)
    upland *= smoothstep(.1, .8, texture2D(wfField, clamp((wp - wfFieldBox.xy) / wfFieldBox.zw, 0., 1.)).b + .4 * (district.g - .5));
    float rise = wild * upland * (.5 + .5 * smoothstep(.3, .56, hgt + .12 * upland));
    wfRelief = rise * hs * (1. + .5 * smoothstep(600., 2200., hReg));
    // Cool, dark folds in the foothills, open grass and earth at the crests.
    float spur = smoothstep(.39, .78, .53 * r1.a + .27 * r2.a + .20 * r3.a);
    col *= mix(vec3(1.03), mix(vec3(.4, .63, .66), vec3(1.2, 1.22, .94), spur), rise);
    col = mix(col, vec3(.23, .19, .115), rise * smoothstep(.7, .87, .56 * spur + .44 * n3.g) * .56);
    // The plain and the valley floors: plots of crop, stubble and orchard, their hedges, and here and there the pale roofs of a village.
    float plain = wild * (1. - smoothstep(.04, .3, rise)) * smoothstep(30., 240., inland + 120. * (n4.r - .5)) * smoothstep(.04, .55, reg.b);
    if (plain > .01) {
      // Follow the slow turns of the plain. Paddy bunds are much finer than
      // the surrounding parcel boundaries and disappear first as we climb.
      vec2 fp = mat2(.951, .309, -.309, .951) * gp + (n4.rg - .5) * 78. + (n3.ba - .5) * 9.;
      vec2 plotAt = fp / vec2(210., 130.), stripAt = fp / vec2(210., 26.);
      vec4 parcel = texture2D(wfGrainMap, (floor(plotAt) + .5) / 256.), strip = texture2D(wfGrainMap, (floor(stripAt) + .5) / 256.);
      vec3 crop = mix(vec3(.105, .16, .074), vec3(.32, .27, .154), parcel.r);
      crop = mix(crop, vec3(.057, .102, .066), step(.7, parcel.g));               // orchard and wet paddy
      float irrigated = smoothstep(.55, .92, reg.b) * smoothstep(.26, .62, n4.a);
      float flooded = smoothstep(.54, .66, .56 * strip.r + .44 * parcel.a);
      vec2 rowEdge = .5 - abs(fract(stripAt * vec2(3., 1.)) - .5);
      float bund = 1. - smoothstep(.45, 1.6 + wfPixel, min(rowEdge.x * 70., rowEdge.y * 26.));
      vec3 rice = mix(crop, vec3(.11, .155, .143) * (.7 + .7 * n3.g), flooded);
      crop = mix(crop, mix(rice, col * .68, bund * (1. - smoothstep(2., 10., wfPixel))), irrigated);
      crop *= (.9 + .2 * strip.b) * (.93 + .14 * n1.g);
      // seen close, each plot is drilled in rows, one way or the other
      crop *= 1. + .16 * (wfGrain(parcel.a > .5 ? vec2(fp.x / .9, fp.y / 55.) : vec2(fp.x / 55., fp.y / .9)).r - .5) * (1. - smoothstep(.5, 1.6, wfPixel));
      float hedge = 1. - smoothstep(.0, 6. + wfPixel, min(min(fract(plotAt.x), 1. - fract(plotAt.x)) * 210., min(fract(plotAt.y), 1. - fract(plotAt.y)) * 130.));
      crop = mix(crop, col * .8, hedge * (1. - smoothstep(4., 14., wfPixel)) * .8);
      float roofs = smoothstep(.7, .78, wfGrain(gp / 1100. + 5.).a) * smoothstep(.55, .75, wfGrain(fp / 14.).r);
      crop = mix(crop, vec3(.5, .47, .43) * (.8 + .5 * n1.b), roofs * (1. - smoothstep(6., 30., wfPixel)) * .85 + roofs * .12);
      // from far off the plots run together into the colours of whole farms
      crop = mix(mix(vec3(.2, .24, .13), vec3(.31, .3, .18), wfGrain(gp / 900. + 4.).r), crop, 1. - smoothstep(40., 160., wfPixel));
      float woods = smoothstep(.5, .7, .6 * n4.b + .4 * wfGrain(gp / 800. + 2.).g);    // copses left standing among them
      float worked = plain * (1. - .8 * woods);
      col = mix(col, crop, worked);
      radar = mix(radar, radar * (.45 + .5 * parcel.b), worked); heat += .05 * worked * (parcel.r - .3); lumpy *= 1. - .85 * worked;
    }
    // Fishponds along the low coast of the deltas: dark water between pale bunds.
    float pondy = wild * reg.a * (1. - smoothstep(1500., 7000., inland)) * (1. - smoothstep(12., 40., hReg)) * (1. - smoothstep(.2, .45, reg.g));
    if (pondy > .03) {
      vec2 pq = (wp + 60. * n4.rg) / vec2(260., 150.), pf = fract(pq);
      float ph = fract(sin(dot(floor(pq), vec2(91.7, 263.3))) * 43758.5453), bund = min(min(pf.x, 1. - pf.x) * 260., min(pf.y, 1. - pf.y) * 150.), wet = step(ph, 1.25 * pondy) * smoothstep(.03, .12, pondy);
      vec3 pond = mix(vec3(.1, .2, .2), vec3(.18, .3, .25), fract(ph * 13.3)) * smoothstep(3., 7. + wfPixel, bund) + vec3(.5, .47, .4) * (1. - smoothstep(3., 7. + wfPixel, bund));
      col = mix(col, pond, wet); radar = mix(radar, .03 + .3 * (1. - smoothstep(3., 7. + wfPixel, bund)), wet); heat -= .06 * wet; lumpy *= 1. - wet;
    }
    // Towns and cities: blocks between streets, the grid turned district by district, pale sheds and dark parks among
    // the roofs, towers in the cores; to a radar the brightest ground there is; warm; and by night lit along its streets.
    float urb = wild * smoothstep(.3, .52, reg.g + .28 * (n4.b - .5) * step(.04, reg.g));
    if (urb > 0.) {
      float core = 0.;
      for (int i = 0; i < 12; i++) if (wfCores[i].z > 0.) core = max(core, 1. - smoothstep(.35, 1., length(wp - wfCores[i].xy) / wfCores[i].z));
      vec2 dq = floor(wp / 2600. + .5), dm = (fract(wp / 2600. + .5) - .5) * 2600.;
      float coreD = 0.;
      for (int i = 0; i < 12; i++) if (wfCores[i].z > 0.) coreD = max(coreD, 1. - smoothstep(.35, 1., length(dq * 2600. - wfCores[i].xy) / wfCores[i].z));
      float ang = (hLatNoise(dq * .25 + vec2(30.,-17.)) - .5) * 1.12 + (hLat(dq) - .5) * .35;
      float ca = cos(ang), sa = sin(ang), size = coreD > .2 ? 80. : 140.;
      vec2 g = vec2(ca * wp.x - sa * wp.y, sa * wp.x + ca * wp.y), gf = fract(g / size);
      float street = min(min(gf.x, 1. - gf.x), min(gf.y, 1. - gf.y)) * size, artery = min(min(abs(dm.x), abs(dm.y)), 1300. - max(abs(dm.x), abs(dm.y)));
      float hsh = fract(sin(dot(floor(g / size) + 7. * dq, vec2(127.1, 311.7))) * 43758.5453), h2 = fract(hsh * 37.7), tall = step(.42, h2) * core;
      float built = smoothstep(4., 8. + wfPixel, street) * smoothstep(9., 15. + wfPixel, artery);
      vec3 fabric = smallLots(g,street,artery,hsh,n3.a,wfPixel,col);
      vec3 roof = mix(vec3(.168,.152,.134),vec3(.347,.327,.304),hsh);
      fabric = mix(fabric,roof,tall*built*.72);
      fabric *= (.85+.31*n1.b)*(.69+.47*n2.b+.17*n4.r);
      vec3 distant = mix(vec3(.111,.097,.092),vec3(.205,.193,.181),n3.g);
      fabric = mix(fabric,distant,smoothstep(24.,72.,wfPixel));
      col = mix(col, fabric, urb);
      radar = mix(radar, mix(.8, mix(.25, .5 + .5 * hsh + .4 * tall, built * step(.09, h2)), 1. - smoothstep(22., 85., wfPixel)), urb);
      heat += urb * (.07 + .09 * (hsh - .4) * built); lumpy *= 1. - urb; wfRelief *= 1. - urb;
      float lamp = (1. - smoothstep(2., 6. + wfPixel, street)) * (.35 + .65 * hsh) + .9 * (1. - smoothstep(6., 14. + wfPixel, artery)) + 1.1 * tall * step(.5, fract(hsh * 91.));
      float glow = mix(.3 + .55 * core, lamp * (1. - .9 * step(h2, .09)), 1. - smoothstep(18., 70., wfPixel));
      if (wfSensor < .5) totalEmissiveRadiance += urb * wfLights * glow * .5 * mix(vec3(1., .7, .36), vec3(1., .93, .8), clamp(1.4 * core + .35 * h2, 0., 1.));
    }
    // The beach the map's coast has wherever no scene says otherwise, wider on an open bay than under a headland.
    float strand = 9. + 26. * wild * n4.a;
    shoreV = vec2(1. - smoothstep(0., strand, inland + 3. * (n2.r - .5)), 0.);
    // Synthetic alluvial fans on western Luzon. A meandering centre with
    // two braids cut into a wide pale deposit. Taper above the coastal plain
    // and cede all ground to a hand-built scene where the two meet.
    vec2 west = wp - wfLuzon;
    if (abs(west.y) < 47000. && abs(west.x) < 36000. && wild > .01) {
      float reach = wild * (1. - smoothstep(37000., 47000., abs(west.y))) * (1. - smoothstep(19000., 35000., abs(west.x)));
      vec4 basin = wfGrain(west / vec2(6100., 15800.));
      vec4 bend = wfGrain(west / vec2(1700., 5400.) + basin.rg * .5);
      float across = west.y + 5700. * (basin.b - .5) + 1740. * (bend.g - .5) + 250. * (n4.r - .5);
      float line = mod(across + 6800., 13600.) - 6800.;
      float span = (125. + 305. * bend.r) * (1. - .74 * smoothstep(3000., 26000., west.x));
      float dist = line + 40. * (n3.b - .5) + 9. * (n2.g - .5);
      float bar = 1. - smoothstep(span * .59, span + wfPixel, abs(dist));
      float braid = min(abs(dist + span * (n4.a - .5)), abs(dist + span * (bend.a - .5)));
      float water = 1. - smoothstep(span * .04, span * .08 + wfPixel, braid);
      vec3 sand = mix(vec3(.26, .23, .18), vec3(.71, .63, .50), .64 * n3.r + .36 * n2.g);
      float valley = reach * (1. - smoothstep(span, 2.1 * span, abs(dist)));
      col = mix(col, mix(sand, vec3(.067, .148, .14), water), bar * reach);
      wfRelief *= 1. - valley;
      lumpy *= 1. - bar * reach;
      shoreV.x *= 1. - bar * reach;
    }
    if (wfSensor > .5 && wfSensor < 1.5 && wfPixel > 15.) {
      // At regional scale, derive the return from the same relief that
      // the oblique view flies over. Break up the slopes with tributary
      // valleys on the ground, independent of display rotation.
      vec2 chartUV = (wp - wfFieldBox.xy) / wfFieldBox.zw;
      vec3 survey = texture2D(wfSurvey, chartUV).rgb;
      // Match the site's own scrub along its inland cut, then introduce
      // the wider landscape gradually beyond the last buildings.
      vec4 terrain = texture2D(wfField, chartUV);
      float regional = smoothstep(15., 60., wfPixel) * smoothstep(.08, .94, terrain.b + .22 * (district.b - .5));
      vec2 warped = gp + (district.rg - .5) * 11300.;
      vec4 basin = wfGrain(warped / 8700.);
      warped += (basin.gb - .5) * 3800.;
      vec4 fold = wfGrain(warped / 2850.);
      warped += (fold.ba - .5) * 1380.;
      vec4 cut = wfGrain(warped / 1060.);
      float fine = wfGrain((warped + (cut.rb - .5) * 340.) / 435.).a;
      float channel = abs(basin.r - .5 + .25 * (fold.r - .5) + .072 * (cut.r - .5));
      float relief = terrain.a;
      float hills = smoothstep(10., 460., relief);
      float mass = relief * (.72 + .26 * basin.a + .1 * fold.g);
      mass += hills * (105. * fold.r + 38. * cut.a + 13. * fine);
      mass *= .75 + .25 * smoothstep(.0, .21, channel);
      vec2 slope = (dFdx(wp) * dFdx(mass) + dFdy(wp) * dFdy(mass)) / max(1., wfPixel * wfPixel);
      float forest = .21 + .14 * basin.b + .15 * cut.g + .08 * fine;
      float farm = .21 + .09 * floor(4. * cut.b) + .09 * fold.r;
      float settlement = max(urb, smoothstep(.14,.85,survey.g + (cut.b - .5) * .43));
      float intensity = mix(mix(forest, farm, reg.b), .37 + .19 * cut.b, hills);
      intensity = mix(intensity, .90 + .1 * n4.b, settlement);
      intensity = mix(intensity, .08, .9 * survey.r);
      intensity *= 1. - .92 * survey.b;
      radar = mix(radar, intensity, regional);
      wfRelief = mix(wfRelief, (.57 * slope + .045 * (cut.rg - .5)) * (1. - settlement), regional);
      lumpy *= 1. - regional;
    }
    height = min(3., inland * .22);
  }
`;
const countryBump = /* glsl */`
  normal = normalize(normal - 3.4 * (viewMatrix * vec4(wfRelief.x, 0., wfRelief.y, 0.)).xyz);
`;
// The sheet itself. `field` is the map's coast as world-ground.js charts it (the uniforms of worldPars);
// `wfHole` are the rectangles of ground the scenes in view lay for themselves.
export function worldLand(field) {
  const m = new THREE.MeshStandardMaterial({color: 0xffffff, roughness: .95, metalness: 0});
  const {grain, waves} = seaTiles();
  const uniforms = {...field, ...surfaceUniforms, wfSensor: look.sensor, wfKind: {value: 0}, wfBase: {value: new THREE.Color(0x68735a)}, wfTone: {value: new THREE.Vector3(.28, .56, 0)},
    wfAlong: {value: new THREE.Vector2(1, 0)}, wfGrainMap: {value: grain}, wfWaves: {value: waves}, wfCanopyMap: canopyUniform(),
    wfRegion: {value: null}, wfSurvey: {value: null}, wfRegBox: {value: new THREE.Vector4(0, 0, 1, 1)}, wfCores: {value: Array.from({length: 12}, () => new THREE.Vector3())}, wfLights: {value: 0},
    wfLuzon: {value: new THREE.Vector2(1e7, 1e7)},
    wfHole: {value: Array.from({length: 4}, () => new THREE.Vector4(1, 1, -1, -1))}, wfHillShift: {value: Array.from({length: 4}, () => new THREE.Vector2())}};
  m.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = 'varying vec3 wfWorld, wfUp;\nvarying vec2 wfCoast;\n' + shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nwfWorld = (modelMatrix * vec4(transformed, 1.)).xyz; wfUp = vec3(0., 1., 0.); wfCoast = vec2(0.);');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\n' + groundPars + canopyGLSL + worldPars + countryPars)
      .replace('#include <color_fragment>', groundFragment.replace('/*wf-world-head*/', countryHead).replace('/*wf-world-country*/', countryBody))
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + groundBump.replace('/*wf-world-bump*/', countryBump));
  };
  m.customProgramCacheKey = () => 'wf-country';
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), m);
  mesh.receiveShadow = true; mesh.name = 'world land'; mesh.frustumCulled = false;
  // During the range pass the terrain writes its own depth and a single
  // coverage channel. Using the identical projection and shoreline cuts
  // hides buried foundations without also covering the water or a pier.
  // Reuse the mutable uniforms so a camera move updates both passes.
  const mask = new THREE.ShaderMaterial({
    uniforms: {...uniforms, wfCurve:{value:CURVE}}, toneMapped:false,
    vertexShader: /* glsl */ `
      #include <common>
      varying vec3 wfWorld;
      void main() {
        #include <begin_vertex>
        wfWorld = (modelMatrix * vec4(transformed,1.)).xyz;
        #include <project_vertex>
      }`,
    fragmentShader: /* glsl */ `
      ${groundPars}
      ${worldPars}
      uniform vec4 wfHole[4];
      void main() {
        vec2 wp = wfWorld.xz;
        float wfPixel = max(length(dFdx(wp)), length(dFdy(wp)));
        ${countryHead}
        gl_FragColor = vec4(0.,0.,0.,1.);
      }`,
  });
  mask.allowOverride = false;
  return {mesh, uniforms, mask};
}

function groundMaterial(land) {
  const m = new THREE.MeshStandardMaterial({color: 0xffffff, roughness: .95, metalness: 0});
  const {grain, waves} = seaTiles();
  const uniforms = {...shadeUniforms, ...surfaceUniforms, wfSensor: look.sensor, wfKind: {value: KINDS.indexOf(land.kind)}, wfBase: {value: new THREE.Color(land.color)}, wfTone: {value: new THREE.Vector3(land.sar, land.ir, 0)},
    wfAlong: {value: new THREE.Vector2(...land.shape.along)}, wfGrainMap: {value: grain}, wfWaves: {value: waves}, wfCanopyMap: canopyUniform()};
  const paving = land.mesh.userData.paving;
  if (paving?.kind === 9) {
    // Use the same inverse surveyed pose as unreal-terrain.js, before the scene is placed in the world.
    const [x,z] = paving.origin;
    m.defines.WF_EAST_WHARF = 1;
    uniforms.wfToWharf = {value: new THREE.Matrix4().makeRotationY(paving.yaw).setPosition(x,0,z).invert()};
  }
  m.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = 'attribute vec2 coast;\nvarying vec3 wfWorld, wfUp;\nvarying vec2 wfCoast;\n' + shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nwfWorld = (modelMatrix * vec4(transformed, 1.)).xyz; wfUp = normalize(mat3(modelMatrix) * objectNormal); wfCoast = coast;');
    if (m.defines.WF_EAST_WHARF) shader.vertexShader = 'uniform mat4 wfToWharf;\nvarying vec2 wfWharf;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nwfWharf = (wfToWharf * vec4(position,1.)).xz;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\n' + groundPars + canopyGLSL + shadePars)
      .replace('#include <color_fragment>', groundFragment + '\nif (wfKind > 4.5 && wfSensor < .5 && wfOnRamp > 0) diffuseColor.rgb *= wfRampShade(wfWorld.xz);')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + groundBump);
  };
  m.customProgramCacheKey = () => 'wf-ground';
  m.userData.ground = uniforms;
  return m;
}

// ---------------------------------------------------------------------------------------------------
// Trees. A crown is a lumpy dome; a clump is several, of different heights; a palm is a ring of drooping
// fronds on a thin trunk. Everything one dress() plants is one mesh.
let crownShapes, palmShape, bushShape;
function shapes() {
  if (crownShapes) return;
  const rnd = random('crowns');
  crownShapes = Array.from({length: 5}, () => {
    const g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position, lobes = Array.from({length: 6}, () => [rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 6]);
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = 1;
      for (const [a, b, c, ph] of lobes) r += .1 * Math.sin(3.1 * (a * x + b * y + c * z) + ph);
      y = y < 0 ? y * .45 : y;                                              // a crown is flat underneath
      p.setXYZ(i, x * r, y * r * .8 + .36, z * r);
    }
    g.computeVertexNormals();
    return {position: p.array, normal: g.attributes.normal.array, count: p.count};
  });
  bushShape = (() => { const g = new THREE.IcosahedronGeometry(1, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, Math.max(0, p.getY(i) * .6 + .3)); g.computeVertexNormals(); return {position: p.array, normal: g.attributes.normal.array, count: p.count}; })();
  // a palm of unit frond length on a trunk of unit height
  const position = [], normal = [], trunk = [];
  const tri = (a, b, c, isTrunk) => { const n = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a)).normalize(); for (const v of [a, b, c]) { position.push(v.x, v.y, v.z); normal.push(n.x, Math.abs(n.y) + .2, n.z); trunk.push(isTrunk ? 1 : 0); } };
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * Math.PI * 2, b = (i + 1) / 5 * Math.PI * 2, v = (ang, yy, r) => new THREE.Vector3(Math.cos(ang) * r, yy, Math.sin(ang) * r);
    tri(v(a, 0, .045), v(b, 1, .03), v(b, 0, .045), true); tri(v(a, 0, .045), v(a, 1, .03), v(b, 1, .03), true);
  }
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * Math.PI * 2 + (i % 2) * .2, droop = i % 3 === 0 ? .55 : .3, out = new THREE.Vector3(Math.cos(a), 0, Math.sin(a)), side = new THREE.Vector3(-Math.sin(a), 0, Math.cos(a)).multiplyScalar(.15);
    const root = new THREE.Vector3(0, 1, 0), mid = out.clone().multiplyScalar(.55).setY(1.16), tip = out.clone().setY(1 - droop);
    tri(root, mid.clone().add(side), mid.clone().sub(side), false); tri(mid.clone().sub(side), mid.clone().add(side), tip, false);
  }
  palmShape = {position: Float32Array.from(position), normal: Float32Array.from(normal), trunk, count: position.length / 3, palm: true};
}
function plant(recs, lands) {
  shapes();
  // the highest ground under a point, and its height there
  let high = 0;
  const groundAt = (x, z) => { let best = null; high = -Infinity; for (const l of lands) { const b = l.shape.bounds; if (x >= b[0] && x <= b[2] && z >= b[1] && z <= b[3] && inside(l.points, x, z)) { const y = l.heightAt(x, z); if (y > high) { high = y; best = l; } } } return best; };
  const leaves = [0x33492f, 0x3d5535, 0x2b3f2a, 0x46592f, 0x2f4a33].map(c => new THREE.Color(c)), fronds = [0x4a6234, 0x3c5a2e, 0x55703a].map(c => new THREE.Color(c)), bark = new THREE.Color(0x6b5a45), bush = [0x55653a, 0x4b5c38].map(c => new THREE.Color(c));
  for (const d of recs) {
    const rnd = random(d.seed), items = [];
    const add = (shape, x, y, z, sx, sy, sz, turn, color, shade) => items.push({shape, x, y, z, sx, sy, sz, turn, color, shade});
    const open = {kind: 'scrub', top: d.y, points: null};
    const under_ = (x, z) => { if (!lands.length) { high = d.y; return open; } return groundAt(x, z); };
    for (let i = 0; i < d.trees; i++) {
      const x = d.x0 + rnd() * (d.x1 - d.x0), z = d.z0 + rnd() * (d.z1 - d.z0), spread = 6 + rnd() * 12;
      if (!d.keep(x, z)) continue;
      const under = under_(x, z);
      // nothing roots in the swash, on a beach or on paving
      if (!under || MADE.has(under.kind) || (under.points && !under.relief && high < under.top - .25)) continue;
      const on = (px, pz) => under_(px, pz) === under && (under.relief > 0 ? high > 1.5 : high > under.top - .6);
      if (under.kind === 'sand' || under.kind === 'fill') {
        // a reef island: palms in twos and threes, and low salt scrub
        const palms = 1 + Math.floor(rnd() * 3);
        for (let k = 0; k < palms; k++) { const px = x + (rnd() - .5) * 9, pz = z + (rnd() - .5) * 9, tall = 6 + rnd() * 6, reach = 3 + rnd() * 1.6, turn = rnd() * 6.3, shade = .8 + rnd() * .3;
          if (on(px, pz)) add(palmShape, px, high, pz, reach, tall, reach, turn, fronds[(i + k) % 3], shade); }
        for (let k = 0; k < 3; k++) { const px = x + (rnd() - .5) * spread * 1.6, pz = z + (rnd() - .5) * spread * 1.6, r = 1.4 + rnd() * 2.4, wide = .7 + rnd() * .6, turn = rnd() * 6.3, shade = .85 + rnd() * .3;
          if (on(px, pz)) add(crownShapes[k], px, high, pz, r, r * .7, r * wide, turn, bush[k % 2], shade); }
      } else {
        const crowns = 4 + Math.floor(rnd() * 6);
        for (let k = 0; k < crowns; k++) {
          const a = rnd() * 6.3, far = Math.sqrt(rnd()) * spread, px = x + Math.cos(a) * far, pz = z + Math.sin(a) * far, r = 3 + rnd() * 4.5, tall = 5 + rnd() * 9, wide = .75 + rnd() * .5, turn = rnd() * 6.3, shade = .78 + rnd() * .4;
          if (on(px, pz)) add(crownShapes[(i + k) % 5], px, high + tall * .3, pz, r, tall * .7, r * wide, turn, leaves[(i + k) % 5], shade);
        }
      }
    }
    for (let i = 0; i < d.huts; i++) {
      const x = d.x0 + rnd() * (d.x1 - d.x0), z = d.z0 + rnd() * (d.z1 - d.z0);
      if (!d.keep(x, z)) continue;
      const l = 18 + rnd() * 30, w = 12 + rnd() * 14, tall = 5 + rnd() * 6, turn = rnd() * .3;
      const under = under_(x, z);
      if (!under || MADE.has(under.kind) || high < under.top - .2) continue;
      works.building(d.g, x, z, l, w, tall, [0xb9b5a8, 0xa9a59a, 0x9aa0a3, 0xb7a58f][i % 4], turn).position.y += high;
    }
    if (!items.length) continue;
    // A scene with its own instanced canopy can reuse the placement,
    // including the grade, beach and pavement checks above.
    if (d.crowns) {
      d.crowns(d.g, items.filter(t => d.keep(t.x, t.z)));
      continue;
    }
    const total = items.reduce((s, it) => s + it.shape.count, 0), position = new Float32Array(total * 3), normal = new Float32Array(total * 3), color = new Float32Array(total * 3), tones = new Float32Array(total * 2);
    let o = 0;
    for (const it of items) {
      const {shape} = it, c = Math.cos(it.turn), s = Math.sin(it.turn), src = shape.position, nrm = shape.normal;
      for (let v = 0; v < shape.count; v++, o++) {
        const isTrunk = shape.trunk?.[v], spreadX = isTrunk ? 1 : it.sx, spreadZ = isTrunk ? 1 : it.sz;
        // a palm's fronds hang from the head of its trunk: their droop is measured in frond lengths, not trunk heights
        const x = src[v * 3] * spreadX * (isTrunk ? it.sy : 1), y = shape.palm && !isTrunk ? it.sy + (src[v * 3 + 1] - 1) * it.sx : src[v * 3 + 1] * it.sy, z = src[v * 3 + 2] * spreadZ * (isTrunk ? it.sy : 1);
        position[o * 3] = it.x + x * c - z * s; position[o * 3 + 1] = it.y + y; position[o * 3 + 2] = it.z + x * s + z * c;
        const nx = nrm[v * 3], ny = nrm[v * 3 + 1], nz = nrm[v * 3 + 2];
        normal[o * 3] = nx * c - nz * s; normal[o * 3 + 1] = ny; normal[o * 3 + 2] = nx * s + nz * c;
        // the top of a crown is in the light and its skirts are in its own shade
        const tint = isTrunk ? bark : it.color, lit = isTrunk ? 1 : it.shade * (shape.palm ? 1 : .5 + .5 * smooth(-.1, .9, src[v * 3 + 1]));
        color[o * 3] = tint.r * lit; color[o * 3 + 1] = tint.g * lit; color[o * 3 + 2] = tint.b * lit;
        tones[o * 2] = .42; tones[o * 2 + 1] = .42;
      }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(position, 3)); geometry.setAttribute('normal', new THREE.BufferAttribute(normal, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(color, 3)); geometry.setAttribute('tone', new THREE.BufferAttribute(tones, 2));
    geometry.computeBoundingSphere();
    const mesh = new THREE.Mesh(geometry, paintMaterial({roughness: .9, side: THREE.DoubleSide}));
    mesh.castShadow = mesh.receiveShadow = true; mesh.name = 'trees';
    d.g.add(mesh);
  }
}

// A rotated taxiway and its apron share an edge. Ray crossing alone can
// round a wheel on that seam to the outside of BOTH polygons. Include
// boundaries for paved patches, without overlapping coplanar meshes.
function covers(l, x, z) {
  const [x0, z0, x1, z1] = l.shape.bounds, e = 1e-7;
  if (x < x0 - e || x > x1 + e || z < z0 - e || z > z1 + e) return false;
  if (inside(l.points, x, z)) return true;
  if (!MADE.has(l.kind)) return false;
  let [a, b] = l.points.at(-1);
  for (const [c, d] of l.points) {
    if (x >= Math.min(a, c) - e && x <= Math.max(a, c) + e &&
        z >= Math.min(b, d) - e && z <= Math.max(b, d) + e &&
        Math.abs((x - a) * (d - b) - (z - b) * (c - a)) <= e * Math.hypot(c - a, d - b)) return true;
    a = c; b = d;
  }
  return false;
}

// Called once when a scene has been laid out, with the width of ground it covers: the chart of the coast is
// drawn, the sea is given it, and the land and what grows on it are built.
function finishGround(group, extent) {
  const records = taken(group), lands = records.filter(r => r.type === 'land');
  for (const l of lands) l.shape = measure(l.points);
  // A patch of mainland may continue past the physical mesh. Use that
  // outline for the water chart so the join does not become a reef. Keep
  // the high-resolution window centred on the actual local geometry.
  const chart = records.filter(r => r.chartPoints !== false).map(r => r.chartPoints ? {...r, points: r.chartPoints, chartBounds: r.shape.bounds} : r);
  const water = finishWater(group, extent, chart);
  for (const l of lands) { l.bounds ??= l.shape.bounds; l.chart = water.chart; }
  for (const l of lands) {
    if (l.surface) {
      l.mesh.geometry = l.surface.geometry;
      l.heightAt = l.surface.heightAt;
    } else l.mesh.geometry = build(l, lands);
    l.mesh.material = groundMaterial(l);
    l.surface?.finish?.(l.mesh.material);
    l.finish?.(l.mesh.material);
    l.mesh.geometry.addEventListener('dispose', () => l.mesh.material.dispose());
  }
  plant(records.filter(r => r.type === 'dress'), lands);
  const before = group.userData.animate;
  group.userData.animate = (t, observed) => { before?.(t, observed); water.animate(t); };
  // `place` says which place the scene stands in, where, and whether it left the place's ground to another scene
  const stood = records.find(r => r.type === 'place'), where = stood ? {name: stood.place.name, site: stood.site, x: stood.place.sites[stood.site].x, z: stood.place.sites[stood.site].z, shared: stood.shared} : null;
  group.userData.ground = {chart: water.chart, wind: water.wind, swell: water.swell, sea: water.sea, lands, place: where, heightAt: (x, z) => lands.reduce((h, l) => covers(l, x, z) ? Math.max(h, l.heightAt(x, z)) : h, 0)};
  group.userData.onGroundReady?.();
}

export {random, sea, land, rect, dress, raised, shelf, blob, shallows, reef, lagoon, channel, sounding, place, stand, curved, rounded, grid, wake, finishGround};
export const _test = {kindOf, measure, KINDS};
