// Ropes between civilian floats and two chains reaching up the beach.
// All in the drawing's frame, so the complete tow can turn as one unit.
import {compactKit} from './coastal-batches.js';
import {tone, kitMesh} from './target-core.js';
import {painted, shade, yard} from './target-shipyard.js';

const rope = tone(0x2a2c2e,.3,.5);
const steel = painted(0x454c4f,rope), zinc = painted(0x777e7c,rope);
const wrap = painted(0x897856,rope), wet = shade(rope,.62);
const tau = Math.PI * 2;

// Each cable is unique to the scene, and released with it.
function lineMesh(g, m, name) {
  const geometry = compactKit(m.geometry());
  geometry.userData.shared = false;
  const mesh = kitMesh(geometry);
  mesh.name = name;
  mesh.castShadow = false;
  g.add(mesh);
  return mesh;
}

function span(m, [ax,az], [bx,bz], y, fromPen, toPen, curveEnd = false) {
  const length = Math.hypot(bx-ax,bz-az);
  if (length < .01) return;
  const dx = (bx-ax)/length, dz = (bz-az)/length;
  const at = (d,h) => [ax + dx*d,h,az + dz*d];
  const rim = Math.min(13.63, length * .45);
  for (const s of [-1,1]) {
    if (!(s === 1 ? fromPen : toPen)) continue;
    const p = (d,h) => at((s === 1 ? 0 : length) + s*d,h);
    const a = p(.49,y+.125), b = p(rim*.43,y-.047), c = p(rim,y+.125);
    m.tube(a,b,.063,steel,6);
    m.tube(b,c,.063,steel,6);
    m.tube(p(rim-.55,y+.09),p(rim+.68,y+.119),.12,wet,8);
    for (let k = 0; k < 3; k++) {
      const x = rim + .41 + .13*k;
      m.tube(p(x,y+.119),p(x+.073,y+.119),.13,wrap,8);
    }
  }
  const a = fromPen ? rim : 0, b = toPen ? length - rim : length;
  const slack = Math.min(.32, length * .004, y * .9);
  const p = t => at(a + t*(b-a), y + .125 - slack * 4*t*(1-t));
  const n = Math.max(3, Math.ceil((b-a)/9));
  const nStraight = curveEnd ? n - 1 : n;
  for (let i = 0; i < nStraight; i++) m.tube(p(i/n),p((i+1)/n),.105,rope,8);
  return p(nStraight/n);
}

export function cable(g, points, y = .35) {
  const m = yard();
  for (let i = 1; i < points.length; i++) span(m, points[i-1], points[i], y, false, false);
  return lineMesh(g,m,'cable');
}

// The old straight part of each lead ends six metres short of the
// tender. Continue above the wash, over the stern, to a deck fitting.
function fairlead(m, [x,z], heading, [px,pz], start) {
  const a = heading * Math.PI / 180;
  const along = (d,y) => [x - d * Math.sin(a),y,z + d * Math.cos(a)];
  const [u,,v] = along(8.24,0);
  m.box(u,v,.77,.74,.11,steel,1.49,Math.PI/2 - a);
  m.post(u,v,.21,.72,steel,1.58,12);
  m.post(u,v,.246,.104,zinc,2.291,12);
  const guide = along(11.25,1.46), end = along(8.87,2.256);
  const curve = t => {
    const f = 1-t;
    return start.map((v,k) => v*f*f*f + 3*f*f*t*[px,.475,pz][k] + 3*f*t*t*guide[k] + t*t*t*end[k]);
  };
  for (let j = 0; j < 10; j++) m.tube(curve(j/10),curve((j+1)/10),.109,rope,8);
  m.tube(end,along(8.24,2.161),.111,rope,8);
  for (const t of [.87,.915,.96]) m.tube(curve(t),curve(t+.018),.127,wrap,8);
}

export function penTow(g, pens, tenders, heading) {
  const m = yard();
  for (let i = 1; i < pens.length; i++) span(m,pens[i-1],pens[i],.35,true,true);
  for (const boat of tenders) {
    const lead = [boat[0]-12,boat[1]+9];
    const start = span(m,pens.at(-1),lead,.35,true,false,true);
    fairlead(m,boat,heading,lead,start);
  }
  return lineMesh(g,m,'pen tow');
}

// A continuous tube around an oval, eight stations with four sides
// each. Tilt successive links by a quarter turn so the eyes meet.
function link(m, centre, tangent, side, up, colour) {
  const ring = i => {
    const c = Math.cos(i*tau/8), s = Math.sin(i*tau/8);
    const point = (d,h) => centre.map((v,k) =>
      v + tangent[k] * (.171+d)*c + side[k] * (.09+d)*s + up[k] * h);
    return [point(.036,0),point(0,.036),point(-.036,0),point(0,-.036)];
  };
  let a = ring(0);
  for (let i = 1; i <= 8; i++) {
    const b = ring(i), inside = a[0].map((v,k) => (v+a[2][k]+b[0][k]+b[2][k])*.25);
    for (let j = 0; j < 4; j++) {
      const k = (j+1)%4;
      m.face(colour,[a[j],a[k],b[k],b[j]],inside);
    }
    a = b;
  }
}

export function shoreChain(g, [ax,az], [bx,bz]) {
  const m = yard(), length = Math.hypot(bx-ax,bz-az);
  const dx = (bx-ax)/length, dz = (bz-az)/length;
  const chain = painted(0x423e38,rope), oxide = painted(0x694d39,rope);
  for (const [x,z,y,rise] of [[ax,az,4.2,.47], [bx,bz,1.01,.29]]) {
    m.box(x,z,.83,.61,.09,steel,y,-Math.atan2(dz,dx));
    m.post(x,z,.17,rise,chain,y+.09,12);
    m.post(x,z,.238,.075,zinc,y+rise+.072,12);
    for (const s of [-1,1]) for (const u of [-1,1])
      m.post(x+dx*.31*s-dz*.21*u,z+dz*.31*s+dx*.21*u,.055,.14,zinc,y,6);
  }
  const n = Math.max(2,Math.round(length/.24));
  for (let j = 0; j < n; j++) {
    const t = (j+.5)/n;
    const mid = [ax+dx*t*length, 4.67-3.41*t-.88*t*(1-t), az+dz*t*length];
    const slope = (-3.41-.88+1.76*t)/length, c = 1/Math.hypot(1,slope), s = c*slope;
    const axis = [dx*c,s,dz*c], flat = [-dz,0,dx], high = [-dx*s,c,-dz*s];
    const angle = (j%2)*tau/4 + .21 * Math.cos(j*.43);
    const side = flat.map((v,k) => v*Math.cos(angle) + high[k]*Math.sin(angle));
    const up = high.map((v,k) => v*Math.cos(angle) - flat[k]*Math.sin(angle));
    link(m,mid,axis,side,up,j%7 === 3 ? oxide : j%2 ? chain : steel);
  }
  const chainMesh = lineMesh(g,m,'shore chain');
  chainMesh.castShadow = true;
  return chainMesh;
}
