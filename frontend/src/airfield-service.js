// Hand-laid service streets behind the aprons. Their centrelines also
// carry the animated vans. Reuse the district's pavement and light maps
// without adding new roads to its passenger or pedestrian routes.
import {hash} from './target-works.js';

export function serviceRoad(d, lots, a, b, width, {lampSide = 0, green = true} = {}) {
  const from = d.where(...a), to = d.where(...b);
  const x = to[0] - from[0], z = to[1] - from[1], length = Math.hypot(x, z);
  if (length < 1) return;
  // Keep the same claim as the thin road formerly stamped into the
  // buildings, including the two metres of shoulder on either side.
  d.claim((a[0]+b[0])*.5, (a[1]+b[1])*.5, Math.hypot(b[0]-a[0], b[1]-a[1]),
    width, 2, Math.atan2(a[1]-b[1], b[0]-a[0]));
  const cross = Math.abs(b[0]-a[0]) < Math.abs(b[1]-a[1]);
  const roads = lots.service ??= [];
  roads.push({claim:d.claims.at(-1), from, width, length, x:x/length, z:z/length, cross, lampSide, green});
}

// The small residential grid is built after the offices and workshops.
// Clip each road to the existing plots, allowing genuine crossings with
// the main roads but no overlapping parallel lanes. Measure along the
// centreline in each plot's frame and include both edges of the street.
export function servicePlots(d, lots) {
  const streets = new Set((lots.service ?? []).map(road => road.claim));
  // Reserve an extra strip for the bay windows and canopies projecting
  // past the older footprint. Keep these new checks local to this grid.
  const clearance = 1.58;
  const occupied = d.claims.map(claim => {
    const [x,z,l,w,yaw] = claim;
    return {x,z,l,w,c:Math.cos(yaw),s:Math.sin(yaw),street:streets.has(claim)};
  });
  function overlap(plot, x,z,dx,dz, length,half, crossing) {
    const {x:a,z:b,l,w,c,s,street} = plot;
    const u = dx*c-dz*s, v = dx*s+dz*c;
    if (crossing && street && Math.abs(v) > .45) return;
    let lo = 0, hi = length;
    function clip(value, slope, span) {
      if (Math.abs(slope) < 1e-8) return Math.abs(value) < span;
      const centre = -value/slope, reach = span/Math.abs(slope);
      lo = Math.max(lo,centre-reach);
      hi = Math.min(hi,centre+reach);
      return hi > lo;
    }
    if (clip((x-a)*c-(z-b)*s, u, l + clearance + half*Math.abs(v))
        && clip((x-a)*s+(z-b)*c, v, w + clearance + half*Math.abs(u))) return [lo,hi];
  }
  return {
    street([x,z],[a,b], width) {
      const length = Math.hypot(a-x,b-z);
      if (length < 12) return [];
      const dx = (a-x)/length, dz = (b-z)/length;
      const cuts = [], open = [];
      for (const plot of occupied) {
        const hit = overlap(plot,x,z,dx,dz,length,width*.5+1.17,true);
        if (hit) cuts.push(hit);
      }
      const point = t => [x+t*dx,z+t*dz];
      const append = (from,to) => {
        // A disconnected road between two solid buildings goes nowhere.
        if (to-from >= 12 && (from === 0 || to === length)) open.push([point(from),point(to)]);
      };
      let t = 0;
      for (const [lo,hi] of cuts.sort((a,b)=>a[0]-b[0])) {
        append(t,lo);
        t = Math.max(t,hi);
      }
      append(t,length);
      return open;
    },
    house(x,z,l,w,yaw) {
      const a=d.where(x-.5*l*Math.cos(yaw),z+.5*l*Math.sin(yaw));
      const b=d.where(x+.5*l*Math.cos(yaw),z-.5*l*Math.sin(yaw));
      const dx=(b[0]-a[0])/l, dz=(b[1]-a[1])/l;
      return !occupied.some(p=>overlap(p,a[0],a[1],dx,dz,l,w*.5,false));
    },
  };
}

// Mixed-height planting along service roads. Use the existing canopy
// batches so these gardens cost no extra draws. The high-detail trees
// are interspersed with smaller clumps of shrubs and isolated clearings.
export function serviceGardens(d, lots, floor, trees, detail, palms) {
  if (!lots.service) return;
  const lightCanopy = palms.length > 0;
  for (const [i, road] of lots.service.entries()) {
    if (!road.green) continue;
    const {from:[x,z], x:dx, z:dz, width, length} = road;
    const groups = Math.floor(length / 32);
    for (let j = 0; j < groups; j++) for (const side of [-1,1]) {
      const seed = 819 * i + j * 37 + 3 * side;
      const choose = n => hash(seed,n);
      const cluster = hash(713*i + side, Math.floor(j/5));
      if (choose(1) > .31 + .53 * cluster) continue;
      const along = length * (j + .28 + .44*choose(2)) / groups;
      const garden = width*.5 + 8 + 13*choose(3);
      const coconut = choose(4) > .72;
      const count = coconut ? 2 : 1 + Math.floor(3.52*choose(5));
      for (let k = 0; k < count; k++) {
        const n = 71 + 11*k;
        const t = along + (k-.5*(count-1))*(6.3+2.8*choose(n));
        const b = side * (garden + (choose(n+1)-.5)*4.7);
        const u = x + t*dx - b*dz, v = z + t*dz + b*dx;
        const r = 3.7 + 3.06*choose(n+2);
        const clearance = Math.max(3.85,.92*r);
        if (d.taken(u,v,clearance) || !lots.plots.planting(u,v,clearance)) continue;
        if (coconut) {
          // Space the long fronds out on the more open lots.
          if (k && choose(n+5) > .74) continue;
          const row = !lightCanopy || choose(n+3) > .79 ? detail : palms;
          row.push({x:u, z:v, y:floor, r, palm:true});
        } else {
          const specimen = choose(n+3) < .139;
          if (specimen) detail.push({x:u, z:v, y:floor, r});
          trees.push([u, floor, v, specimen ? .66*r : r]);
        }
        if (choose(n+4) < .27) continue;
        const step = 5.2*(choose(n+6)-.5), into = side*(1.9 + 1.8*choose(n+7));
        const sx = u + dx*step - dz*into, sz = v + dz*step + dx*into;
        if (!d.taken(sx,sz,1.56) && lots.plots.planting(sx,sz,1.68))
          trees.push([sx, floor, sz, .96 + 1.62*choose(n+8)]);
      }
    }
  }
}

// Split at actual intersections so white edge lines, drains and painted
// stops give way to traffic. Long uninterrupted stretches are tessellated
// at intervals too, to follow the very slight curve of the ground.
function sections(road, roads) {
  const {from:[x,z], x:dx, z:dz, length} = road;
  const edges = [0, length];
  for (const {from:[u,v], x:a, z:b, length:run} of roads) {
    const den = dx*b - dz*a;
    if (Math.abs(den) < .03) continue;
    const t = ((u-x)*b - (v-z)*a)/den;
    const h = ((u-x)*dz - (v-z)*dx)/den;
    if (t > 1 && t < length-1 && h > -1 && h < run+1) edges.push(t);
  }
  edges.sort((a,b)=>a-b);
  return edges;
}

export function serviceStreets(lots, ways, sites) {
  const roads = lots.service;
  if (!roads) return;
  for (const [id, road] of roads.entries()) {
    const {from:[x,z], x:dx, z:dz, width, cross} = road;
    const edges = sections(road, roads);
    const point = t => [x + dx*t, z + dz*t];
    for (let i = 1; i < edges.length; i++) {
      const first = edges[i-1], span = edges[i] - first;
      if (span < 1) continue;
      const n = Math.ceil(span / 175);
      const key = 1789*id + 37*i, salt = hash(key, 601);
      for (let j = 0; j < n; j++) {
        // Kind 5 is an axial road, 6 a cross street. The next two
        // bits mark internal cuts, which do not need a stop line.
        const type = (cross ? 6 : 5) + (j ? 2 : 0) + (j+1 < n ? 4 : 0);
        const a = point(first+j*span/n), b = point(first+(j+1)*span/n);
        // Keep distances measured from the real junction through a
        // split. Paint, drains and the grass run continuously across it.
        const station = [j*span/n, span];
        ways.push([a, b, width, salt, type, null, station]);
        if (road.green) ways.push([a, b, width+25.8, salt, -9, null, station]);
      }
      const count = Math.floor(span / (cross ? 66 : 49));
      if (count < 1 || (cross && salt < .24)) continue;
      const side = road.lampSide || (hash(key, 194) > .5 ? 1 : -1);
      const offset = side * (width*.5 + 2.77);
      for (let j = 0; j < count; j++) {
        const at = first + (j+.5)*span/count;
        const a = x + dx*at - dz*offset, b = z + dz*at + dx*offset;
        if (!lots.plots.planting(a,b,.47) || sites.some(d=>d.taken(a,b,.57))) continue;
        lots.posts.push([a,b,-dz*side,dx*side,true,147101 + key + j]);
      }
    }
  }
}
