// A fictional limestone rim around the level part of the Guam scenery.
// Walk from the wooded crest down two exposed steps to a spreading talus.
// The same faces place the trees, carry the beach road and shade the bluff.
import * as THREE from 'three';
import {hash, P} from './target-works.js';
import {mownTurf, turfFrame} from './airfield-turf.js';
import {random} from './target-water.js';

const profile = [
  [0, 0], [.064, .023], [.123, .071], [.175, .284], [.247, .344],
  [.316, .553], [.421, .638], [.663, .854], [1, 1],
];
const unit = (x, z) => {
  const m = Math.hypot(x, z) || 1;
  return [x / m, z / m];
};
const between = (a, b, t) => a + (b - a) * t;
function ridgeNormal(points, i) {
  const [x, z] = points[i], n = points.length;
  const [a, b] = points[(i + n - 1) % n], [c, d] = points[(i + 1) % n];
  const [u, v] = unit(z - b, a - x), [w, t] = unit(d - z, x - c);
  return unit(u + w, v + t);
}

// Interpolate the exact height of the visible triangles. Only the narrow
// sloping strip needs indexing. Everything inside it sits at field level.
function sampler(position, index, top) {
  const grid = new Map(), pitch = 160;
  for (let i = 0; i < index.length; i += 3) {
    const a = 3 * index[i], b = 3 * index[i + 1], c = 3 * index[i + 2];
    const xs = [position[a], position[b], position[c]];
    const zs = [position[a + 2], position[b + 2], position[c + 2]];
    const right = Math.floor(Math.max(...xs) / pitch), bottom = Math.floor(Math.max(...zs) / pitch);
    for (let x = Math.floor(Math.min(...xs) / pitch); x <= right; x++) {
      for (let z = Math.floor(Math.min(...zs) / pitch); z <= bottom; z++) {
        const key = x + ',' + z;
        if (!grid.has(key)) grid.set(key, []);
        grid.get(key).push(i);
      }
    }
  }
  return (x, z, fallback = top) => {
    const nearby = grid.get(Math.floor(x / pitch) + ',' + Math.floor(z / pitch));
    if (!nearby) return fallback;
    for (const i of nearby) {
      const a = 3 * index[i], b = 3 * index[i + 1], c = 3 * index[i + 2];
      const ux = position[b] - position[a], uz = position[b + 2] - position[a + 2];
      const vx = position[c] - position[a], vz = position[c + 2] - position[a + 2];
      const dx = x - position[a], dz = z - position[a + 2];
      const det = ux * vz - uz * vx;
      if (Math.abs(det) < 1e-8) continue;
      const u = (dx * vz - dz * vx) / det, v = (dz * ux - dx * uz) / det;
      if (u >= -1e-6 && v >= -1e-6 && u + v <= 1.000001)
        return position[a + 1] * (1 - u - v) + position[b + 1] * u + position[c + 1] * v;
    }
    return fallback;
  };
}

// Stop a sloping face short of the first cove along its outward normal.
// Carry the retreat to adjacent stations to avoid notching the hillside.
function leaveBeach(stations, beach) {
  for (const q of stations) {
    const {x, z, nx, nz} = q;
    const reserve = 108 + 54 * q.shoulder;
    for (let i = 1; i < beach.length; i++) {
      const [ax, az] = beach[i - 1], [bx, bz] = beach[i];
      const dx = bx - ax, dz = bz - az, det = nx * dz - nz * dx;
      if (Math.abs(det) < 1e-6) continue;
      const t = ((ax - x) * dz - (az - z) * dx) / det;
      if (t <= 0 || t >= q.span + reserve) continue;
      const u = ((ax - x) * nz - (az - z) * nx) / det;
      if (u >= 0 && u <= 1) q.span = Math.max(32, t - reserve);
    }
  }
  for (const step of [-1, 1]) {
    for (let i = step > 0 ? 1 : stations.length - 2; i >= 0 && i < stations.length; i += step) {
      const q = stations[i], prev = stations[i - step];
      if (q.shoulder > 0) q.span = Math.min(q.span, prev.span + .74 * Math.abs(q.s - prev.s));
    }
  }
}

export function bluffOf(cap, top, beach) {
  const stations = [], normals = cap.map((_, i) => ridgeNormal(cap, i));
  let length = 0;
  for (let i = 0; i < cap.length; i++) {
    const j = (i + 1) % cap.length, [x, z] = cap[i], [xx, zz] = cap[j];
    const [u, v] = normals[i], [uu, vv] = normals[j];
    const run = Math.hypot(xx - x, zz - z);
    const n = Math.ceil(run / (x < -7500 || z > 4800 ? 82 : 34));
    for (let k = 0; k < n; k++) {
      const f = k / n, s = length + run * f;
      const [nx, nz] = unit(between(u, uu, f), between(v, vv, f));
      const a = between(x, xx, f), b = between(z, zz, f);
      // A broad, south-facing shoulder descends to the low country. Its
      // long undulations come from the watershed, not the rock bedding.
      const shoulder = THREE.MathUtils.smoothstep(b, 4870, 7460) * THREE.MathUtils.smoothstep(nz, .19, .87);
      const face = 182 + 29 * Math.sin(s / 149) + 25 * Math.sin(s / 372) + 47 * (hash(i, k) - .5);
      const span = between(face, 1490 + 267 * Math.sin(s / 741) + 181 * Math.cos(s / 382), shoulder);
      stations.push({x: a, z: b, nx, nz, s, span, shoulder});
    }
    length += run;
  }
  if (beach) leaveBeach(stations, beach);

  // Snap each descent to the crest and foot. Make the road part of the
  // cross section, with the grass bank and the cut rock meeting its two
  // edges. Sloping the road in its long direction leaves its width level.
  const descents = [
    [[-1500, -2880], [-2900, -3700]],
    [[-6700, -6300], [-7540, -6880]],
    [[-10760, 6760], [-9910, 8390], true],
  ];
  const snap = ([x, z], foot) => {
    const delta = q => Math.hypot(q.x + q.nx * foot * q.span - x, q.z + q.nz * foot * q.span - z);
    return stations.reduce((a, b) => delta(a) < delta(b) ? a : b);
  };
  const lanes = descents.map(([start, finish, rolling]) => {
    const a = snap(start, 0).s, b = snap(finish, 1).s;
    return {a, b, rolling, edge: [], ends: [], line: []};
  });
  // Round the transitions to flat paving at the top and bottom of
  // the descent. A constant grade would crease the road at both ends.
  const ease = (t, d = .16) => t > .5 ? 1 - ease(1 - t, d)
    : (t < d ? .5 * t * t / d : t - .5 * d) / (1 - d);
  // A road cutting obliquely across the hillside needs a wider strip
  // in the downhill cross section. Preserve the actual carriageway
  // width normal to travel, including its kerbs and guardrail.
  for (const {a, b, rolling} of lanes) {
    if (!rolling) continue;
    const cuts = stations.filter(({s}) => (a - s) * (b - s) <= 0);
    const axis = cuts.map(({x, z, nx, nz, s, span}) => {
      const t = (s - a) / (b - a);
      const at = 4.8 + (span - 9.6) * t * (.41 + .59 * t);
      return [x + nx * at, z + nz * at];
    });
    cuts.forEach((q, i) => {
      const [x, z] = axis[Math.max(0, i - 1)], [u, v] = axis[Math.min(axis.length - 1, i + 1)];
      const [dx, dz] = unit(u - x, v - z);
      q.roadHalf = 4.8 / Math.max(.35, Math.abs(dx * q.nz - dz * q.nx));
      q.tangent = dx * q.nx + dz * q.nz;
      // A skewed cross-section runs partway uphill. Correct the
      // levels at its edges so the car does not lean into the bank.
      if (i && i + 1 < cuts.length) {
        const h = j => ease((cuts[j].s - a) / (b - a));
        const grade = (h(i + 1) - h(i - 1)) / Math.hypot(u - x, v - z);
        q.roadRise = grade * q.roadHalf * (dx * q.nx + dz * q.nz);
      }
    });
  }
  const position = [], index = [], coast = [], grade = [], station = [], outline = [];
  function crossSection(q, i) {
    const {x, z, nx, nz, s, shoulder} = q;
    const lane = lanes.find(({a, b}) => (a - s) * (b - s) <= 0);
    const t = lane ? (s - lane.a) / (lane.b - lane.a) : -1;
    const level = lane?.rolling ? ease(t) : t;
    const span = lane && !lane.rolling ? 187 + 14 * Math.sin(s / 372) : q.span;
    const half = q.roadHalf ?? 4.8;
    const centre = half + (span - 2 * half) * t * (.41 + .59 * t);
    if (lane) q.roadRadius = centre;
    const samples = [];
    const bias = .08 * Math.sin(s / 77) + .069 * Math.cos(s / 209) + .117 * (hash(i, 12) - .5);
    for (let j = 0; j < profile.length; j++) {
      const [t, fall] = profile[j], edge = j === 0 || j === profile.length - 1;
      const reach = span * (t + 1.55 * t * (1 - t) * bias + (edge ? 0 : .033 * (hash(i, j) - .5)));
      // At each end of a road one verge coincides with a vertex of
      // the rim. Keep the explicit verge below as the sole sample so
      // the adjoining strips cannot form zero-area triangles.
      if (lane && edge && Math.abs(Math.abs(reach - centre) - half) < 1e-7) continue;
      if (lane && !edge && Math.abs(reach - centre) < half + 2.2) continue;
      let h = fall + bias * Math.sin(Math.PI * fall) * .63 + (edge ? 0 : .035 * (hash(j, i) - .5));
      if (shoulder) {
        const grade = reach / span;
        const roll = Math.sin(s / 344 + 2.3 * grade) + .45 * Math.cos(s / 133 - 5.2 * grade);
        h = between(h, THREE.MathUtils.smoothstep(grade, 0, 1) + .12 * roll * Math.sin(Math.PI * grade), shoulder);
      }
      if (lane) {
        const mix = THREE.MathUtils.smoothstep(Math.abs(reach - centre), half, 36);
        const bank = reach < centre ? Math.min(h, level) : Math.max(h, level);
        h = between(level + (reach < centre ? -.036 : .043), bank, mix);
        if (edge) h = fall;
      }
      samples.push({reach, h: THREE.MathUtils.clamp(h, 0, 1)});
    }
    if (lane) {
      const cross = q.roadRise ?? 0;
      samples.push({reach: centre - half, h: level - cross, side: -1},
        {reach: centre + half, h: level + cross, side: 1});
      samples.sort((a, b) => a.reach - b.reach);
      const pos = d => [x + nx * d, z + nz * d];
      if (!level) lane.start = pos(centre);
      if (level === 1) lane.finish = pos(centre);
      if (level === 0 || level === 1) lane.ends[level] = [pos(centre - half), pos(centre + half)];
      lane.edge.push([...pos(centre + 4.15 * half / 4.8), between(top, 3, level + cross * 4.15 / 4.8)]);
      const point = pos(centre), previous = lane.line.at(-1);
      lane.distance = previous ? lane.distance + Math.hypot(point[0]-previous[0], point[1]-previous[1]) : 0;
      lane.line.push([...point, (3 - top) * level]);
    }
    let inner, outer;
    const row = samples.map(({reach, h, side}, j) => {
      const a = x + reach * nx, b = z + reach * nz;
      const v = position.length / 3;
      position.push(a, between(top, 3, h), b);
      coast.push(0, 0);
      grade.push(h, s, hash(i, j) - .5, lane ? (reach - centre) * 4.8 / half : 900);
      // The two lanes see the same length scale even where a diagonal
      // slice crosses the road several metres ahead on the far verge.
      station.push(lane?.rolling ? lane.distance + (reach-centre)*q.tangent : -32000);
      if (j === samples.length - 1) outline.push([a, b]);
      if (side < 0) inner = j;
      if (side > 0) outer = j;
      return {v, t: reach / span};
    });
    return {row, lane, inner, outer};
  }
  // The neighbouring cross sections may have different numbers of
  // vertices. Walk both of them outward in order and share the long edge.
  function join(a, b) {
    let i = 0, j = 0;
    while (i + 1 < a.length || j + 1 < b.length) {
      if (j + 1 >= b.length || (i + 1 < a.length && a[i + 1].t < b[j + 1].t)) {
        index.push(a[i].v, b[j].v, a[i + 1].v);
        i++;
      } else {
        index.push(a[i].v, b[j].v, b[j + 1].v);
        j++;
      }
    }
  }
  const rows = stations.map(crossSection);
  rows.forEach((p, i) => {
    const q = rows[(i + 1) % rows.length];
    if (!p.lane && !q.lane) return join(p.row, q.row);
    // At the end, stitch the road to a point at the same level.
    // A diagonal from the high bank can otherwise cap the pavement.
    const side = p.lane ? p : q;
    const atTop = side.row[side.inner].t < .5;
    const a = p.inner ?? (atTop ? 0 : p.row.length - 1), b = p.outer ?? a;
    const c = q.inner ?? (atTop ? 0 : q.row.length - 1), d = q.outer ?? c;
    join(p.row.slice(0, a + 1), q.row.slice(0, c + 1));
    join(p.row.slice(a, b + 1), q.row.slice(c, d + 1));
    join(p.row.slice(b), q.row.slice(d));
  });
  const heightAt = sampler(position, index, top);
  // Keep the crest's shading separate from the horizontal surface.
  const first = position.length / 3;
  for (const [x, z] of cap) {
    position.push(x, top, z);
    coast.push(0, 0);
    grade.push(-1, 0, 0, 900);
    station.push(-32000);
  }
  for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(cap.map(p => new THREE.Vector2(...p)), []))
    index.push(first + a, first + c, first + b);

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute('coast', new THREE.Float32BufferAttribute(coast, 2));
  geometry.setAttribute('grade', new THREE.Float32BufferAttribute(grade, 4));
  geometry.setAttribute('station', new THREE.Float32BufferAttribute(station, 1));
  geometry.setIndex(index);
  geometry.computeVertexNormals();

  function drivingHeight(x, z, level) {
    const floor = heightAt(x, z, null);
    if (floor != null) return floor;
    if (level > top || level <= 3.113) return level;
    // The skewed end of a lane can put one axle on the adjoining
    // roadside while the other is still on the hillside.
    return level > (top + 3) / 2 ? Math.max(top + .051, level) : Math.min(3.051, level);
  }
  function road(i) {
    const {start, finish} = lanes[i];
    return [start, finish];
  }
  function finish(material) {
    const before = material.onBeforeCompile;
    material.customProgramCacheKey = () => 'wf-limestone';
    material.onBeforeCompile = shader => {
      before(shader);
      const lanes = 'varying vec4 wfGrade; varying vec3 wfLanePoint;\n';
      shader.vertexShader = 'attribute vec4 grade; attribute float station;\n' + lanes + shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nwfGrade = grade; wfLanePoint = vec3(position.xz, station);');
      shader.fragmentShader = lanes
        + shader.fragmentShader.replace('/*wf-site-finish*/', bluffFinish);
    };
  }
  return {geometry, heightAt, drivingHeight, outline, road, ends: i => lanes[i].ends, track: i => lanes[i].line, finish, stations, rails: lanes.map(l => l.edge)};
}

// Guardrail strips follow each strip of asphalt in three dimensions.
const beam = new THREE.BoxGeometry().toNonIndexed();
export function railings(d, bluff, top) {
  for (const trail of bluff.rails) {
    for (let i = 1; i < trail.length; i++) {
      const [x, z, y] = trail[i - 1], [a, b, h] = trail[i];
      const run = Math.hypot(a - x, b - z);
      d.put(beam, P.galv, .5 * (x + a), .5 * (y + h) + .86 - top, .5 * (z + b),
        Math.hypot(run, h - y) + .14, .34, .19, Math.atan2(z - b, a - x), Math.atan2(h - y, run));
      const count = Math.max(1, Math.ceil(run / 7.5));
      for (let j = 0; j < count || (i === trail.length - 1 && j === count); j++) {
        const t = j/count, mid = between(y,h,t) - top;
        const px = between(x,a,t), pz = between(z,b,t);
        d.box(px,pz,.146,.146,.96,P.steel,mid-.06);
        if (j%5 === 0 || j === count) {
          d.box(px,pz,.185,.185,.27,P.white,mid+1.03);
          d.box(px,pz,.198,.198,.089,P.orange,mid+1.17);
        }
      }
    }
  }
}

export function bluffWoods(bluff, clear) {
  const rnd = random('forest over the coastal terrace'), stands = [];
  for (const q of bluff.stations) {
    const {x, z, nx, nz, span, roadRadius} = q;
    // Groves mass at the foot of the slope, on the crest and along the
    // coastal terrace. On the face itself, vegetation takes to the shelves.
    for (const [fraction, spread, count] of [[-.52, 148, 7], [-.03, 46, 7], [.28, 44, 4], [.78, 69, 7], [1.17, 94, 7], [1.57, 103, 4]]) {
      if (rnd() < (fraction === .28 ? .57 : .29)) continue;
      const stand = fraction * span + spread * (rnd() - .5);
      for (let j = 0; j < count; j++) {
        const r = (fraction === .28 ? 2.1 : 4.9) + rnd() * 5.7;
        const a = stand + 29 * (rnd() - .5), b = 52 * (rnd() - .5);
        if (roadRadius != null && Math.abs(a - roadRadius) < (q.roadHalf ?? 4.8) + 4.2 + r) continue;
        const px = x + a * nx - b * nz, pz = z + a * nz + b * nx;
        if (!clear(px, pz, r)) continue;
        const y = bluff.heightAt(px, pz, a > .62 * span ? 3 : undefined);
        stands.push([px, y, pz, r]);
      }
    }
  }
  return stands;
}

const bluffFinish = /* glsl */`
  if (wfGrade.x >= 0.) {
    vec2 cliff = vec2(wfGrade.y, wfWorld.y);
    vec4 folds = texture2D(wfGrainMap, cliff / vec2(2630., 780.));
    vec4 joints = texture2D(wfGrainMap, cliff / vec2(820., 294.));
    vec4 cover = texture2D(wfGrainMap, cliff / vec2(5900., 3500.));
    float stone = .4 * folds.r + .34 * n2.g + .26 * joints.g;
    float slope = flatness + .25 * wfGrade.z + .64 * (stone - .5);
    float exposed = 1. - smoothstep(.32, .68, slope + .46 * (cover.a - .5));
    float ledge = smoothstep(.61, .78, .44 * cover.r + .31 * folds.g + .25 * n1.a);
    float beds = .5 + .5 * sin(.672 * cliff.y + 6.3 * cover.r + .003 * cliff.x + folds.r);
    float streak = texture2D(wfGrainMap, cliff / vec2(1160., 6800.)).g;
    vec3 rock = mix(vec3(.095, .069, .047), vec3(.53, .495, .46), .56 * stone + .44 * streak);
    rock *= .56 + .31 * joints.a + .35 * wfGrade.z + .36 * folds.b + .18 * beds;
    vec3 woods = wfBase * mix(vec3(.29, .47, .53), vec3(1.16, 1.18, .84), n2.g);
    woods *= (.27 + .57 * n1.g + .69 * folds.a + .27 * wfGrade.z);
    float chalk = exposed * (1. - .74 * ledge);
    vec3 talus = mix(woods, rock, chalk) * (.84 + .25 * n3.b);
    float edge = smoothstep(.0, .05, wfGrade.x) * (1. - smoothstep(.75, 1., wfGrade.x));
    // Keep the ordinary forest patina over a gently sloping saddle.
    edge *= 1. - smoothstep(.88, .999, flatness);
    col = mix(col, talus, edge);
    lumpy = mix(lumpy, .25 + .19 * chalk, edge);
    lumpSize = 18.;
    if (wfLanePoint.z > -20. && abs(wfGrade.w) < 8.) {
      // The town road narrows as it crosses the shoulder. Match the
      // paired wheel marks and aggregate to the paving on both ends.
      float d = abs(wfGrade.w), t = wfLanePoint.z;
      float aa = clamp(fwidth(wfGrade.w), .025, 2.2);
      vec4 stains = texture2D(wfGrainMap, wfLanePoint.xy/58.);
      vec4 grit = texture2D(wfGrainMap, wfLanePoint.xy/7.);
      float wear = .28*stains.g+.38*stains.r+.34*grit.r;
      float wheel = abs(abs(d-1.90)-.79);
      float worn = .83+.17*smoothstep(.02,.5,wheel);
      vec3 asphalt = vec3(.076,.079,.078) * worn;
      float stripe = 1.-smoothstep(.048-aa*.44,.102+aa*.6,d);
      float gap = 1.-smoothstep(.18,.26,abs(fract(t/8.)-.5));
      float clear = 1.-smoothstep(.12,.61,aa);
      asphalt = mix(asphalt,vec3(.53,.436,.203),stripe*gap*clear);
      float edging = 1.-smoothstep(.04,.095+.53*aa,abs(d-3.43));
      asphalt = mix(asphalt,vec3(.52,.51,.46),edging*clear);
      vec3 verge = vec3(.196,.177,.15)*(.71+.58*grit.b);
      float shoulder = smoothstep(3.67-aa,3.87+aa,d+.17*(stains.b-.5));
      vec3 strip = mix(asphalt,verge,shoulder)*(.81+.43*wear);
      float lane = (1.-smoothstep(4.45-aa,4.82+aa,d))*(1.-smoothstep(9.,35.,wfPixel));
      col = mix(col,strip,lane);
      lumpy *= 1.-lane;
    } else if (abs(wfGrade.w) < 12.) {
      float delta = abs(wfGrade.w);
      float width = min(2., .42 * wfPixel);
      float gravel = (1. - smoothstep(3., 5.3 + width, delta)) * (1. - smoothstep(9., 35., wfPixel));
      float asphalt = 1. - smoothstep(2.3, 3.1 + width, delta);
      vec3 track = mix(vec3(.31, .286, .236), vec3(.096, .092, .087), asphalt);
      float paint = 1. - smoothstep(.06, .09 + width, abs(delta - 2.19));
      track += .36 * paint / (1. + 9. * width);
      track *= .71 + .56 * joints.r;
      col = mix(col, track, gravel);
      lumpy *= 1. - gravel;
    }
  } else if (abs(wfLanePoint.x) < 2520. && abs(wfLanePoint.y) < 2110.) {
    vec2 strip = ${turfFrame('ANDERSEN')} * wfLanePoint.xy;
    // Ease the rectangular edges into the low forest. The clearing
    // follows the taxi aprons and narrows around each approach.
    vec2 airside = abs(strip + vec2(0.,40.)) - vec2(1920.,728.);
    float corridor = 1. - smoothstep(80.,278.,abs(abs(strip.y)-380.));
    airside.x -= 198.*corridor;
    vec2 hangars = abs(strip - vec2(10.,809.)) - vec2(1660.,217.);
    vec2 rotary = abs(strip + vec2(80.,713.)) - vec2(1420.,158.);
    float edge = min(max(airside.x,airside.y),min(max(hangars.x,hangars.y),max(rotary.x,rotary.y)));
    float wind = .52*n4.r + .31*n3.g + .17*n2.b - .5;
    float mown = 1. - smoothstep(-48.,58.,edge + 136.*wind);
    float salt = .18 * smoothstep(.41,.73,.6*n4.b+.4*n3.r);
    ${mownTurf('ANDERSEN')}
  }
`;
