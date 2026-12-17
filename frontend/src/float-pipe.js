// Floating hose and moulded collars on the civilian dredging scene.
// Use the author's curve in plan, but seat it on the water and beach.
// Interpolating height freely across the long spans made the middle dip
// under the water, then emerge through the sand well past the shoreline.
import * as THREE from 'three';
import {C, tone, kitMesh} from './target-core.js';
import {yard, painted, shade} from './target-shipyard.js';
import {compactKit} from './coastal-batches.js';
import {hullFinish} from './hull-finish.js';

const pipe = tone(0x2b2e31,.7,.5), shell = painted(C.orange,pipe);
const clamp = painted(0x818784,pipe), boot = painted(0x663f28,pipe);
const lip = shade(shell,.68), collar = shade(shell,1.17);
const dark = shade(pipe,.36), join = shade(pipe,1.71);
const profile = [
  [-1.3,.47,boot],[-1.3,.705,boot],[-1.09,.902,shell],[-.84,.923,shell],
  [-.81,.95,lip],[-.654,.95,lip],[-.617,.93,collar],[.617,.93,shell],
  [.654,.95,collar],[.81,.95,lip],[.84,.923,lip],[1.09,.902,shell],
  [1.3,.705,shell],[1.3,.47,boot],
];
const coupling = [[-.25,.444,pipe],[-.25,.515,join],[-.074,.523,clamp],
  [-.043,.547,dark],[.043,.547,dark],[.074,.523,join],[.25,.515,clamp],[.25,.444,join]];

// Spaced stations on a continuous centreline. Sample the short curved
// elbow and the transition to the beach more closely than open water.
function route(points, height) {
  const line = points.map(([x,z,y=.15]) => new THREE.Vector3(x,y,z));
  const spline = new THREE.CatmullRomCurve3(line);
  spline.arcLengthDivisions = Math.max(256,Math.ceil(spline.getLength()*.68));
  const length = spline.getLength();
  function at(d) {
    const p = spline.getPointAt(Math.max(0,Math.min(1,d/length)));
    if (height && d > 14) {
      p.y = height(p.x,p.z) + .4;
      // Retain the supplied height at the lip, including where it
      // overhangs a sloping part of the beach rather than the flat berm.
      const end = Math.max(0,1-(length-d)/6);
      p.y += end*end * (line.at(-1).y - p.y);
    } else if (height) p.y = Math.max(.15,p.y);
    return p;
  }
  const stations = [], floats = [];
  let d = 0;
  while (d < length) {
    const point = at(d);
    stations.push(point);
    const step = d < 22 ? .73 : d > length-248 ? 1.31 : 4.37;
    d = length - d < step*1.22 ? length : d+step;
  }
  stations.push(line.at(-1).clone());
  // A collar stays out of the elbow and clear of the sand. It follows
  // the line tangent, so there are no steps in the hose between floats.
  for (let s = 6; s + 1.32 < length; s += 12) {
    const a = at(s-1.3), b = at(s+1.3);
    if (Math.max(a.y,b.y) < .23) floats.push({along:s,centre:at(s),direction:b.sub(a).normalize()});
  }
  return {stations,floats,at,length};
}

// A rotating local frame, shared by all sides of the hose at a station.
const samples = Array.from({length:12},(_,i) => [Math.cos(i*Math.PI/6),Math.sin(i*Math.PI/6)]);
function frame(dir) {
  const {x,y,z} = dir, h = Math.hypot(x,z);
  const u = h ? x/h : 1, v = h ? z/h : 0;
  return samples.map(([c,s]) => [-v*c-y*u*s, h*s, u*c-y*v*s]);
}
function ring(point, normals, radius) {
  const {x,y,z} = point;
  return normals.map(([u,v,w]) => [x+radius*u,y+radius*v,z+radius*w]);
}
function joinRings(m,a,b,paint,na,nb) {
  for (let i = 0; i < a.length; i++) {
    const j = (i+1)%a.length;
    m.quad(paint,a[i],a[j],b[j],b[i],[na[i],na[j],nb[j],nb[i]]);
  }
}

function pipeSkin(m,points) {
  let last, before;
  for (let i = 0; i < points.length; i++) {
    const a = points[Math.max(0,i-1)], b = points[Math.min(points.length-1,i+1)];
    const direction = b.clone().sub(a).normalize();
    const normals = frame(direction), shell = ring(points[i],normals,.45);
    if (last) joinRings(m,last,shell,pipe,before,normals);
    if (i === 0 || i === points.length-1) m.face(dark,shell,(i ? a : b).toArray());
    last = shell;
    before = normals;
  }
}

function fitting(m,centre,direction,section) {
  const radial = frame(direction);
  let prev, axis, width;
  for (const [d,r,tint] of section) {
    const circle = ring(centre.clone().addScaledVector(direction,d),radial,r);
    if (prev) {
      const dx = d-axis, dr = r-width, inverse = 1/Math.hypot(dx,dr);
      const normal = radial.map(([u,v,w]) => [
        (dx*u-dr*direction.x)*inverse, (dx*v-dr*direction.y)*inverse, (dx*w-dr*direction.z)*inverse,
      ]);
      joinRings(m,prev,circle,tint,normal,normal);
    }
    prev = circle;
    axis = d; width = r;
  }
}

// A timber cradle under the short overhang, on the sloping lip of the
// berm. On the flat part the hose rests directly on the sand.
function support(m,point,axis,height) {
  const {x,y,z} = point, base = height(x,z);
  if (base <= .05 || y-base < .68) return;
  const angle = Math.atan2(-axis.z,axis.x), timber = painted(0x967b55,pipe);
  for (const s of [-1,1]) {
    const u = x+s*.48*Math.sin(angle), v = z+s*.48*Math.cos(angle);
    m.box(u,v,.43,.25,y-base+.01,timber,base-.31,angle);
  }
  m.box(x,z,.59,1.51,.213,timber,y-.626,angle);
}

export function pipeline(g, points, {height = null} = {}) {
  const m = yard(), {stations,floats,at,length} = route(points,height);
  pipeSkin(m,stations);
  for (const {centre,direction} of floats) fitting(m,centre,direction,profile);
  for (let d = 3; d < length-.94; d += 24) {
    const p = at(d), tangent = at(d+.25).sub(at(d-.25)).normalize();
    fitting(m,p,tangent,coupling);
  }
  const tangent = at(length).sub(at(length-.46)).normalize();
  if (length > .6) fitting(m,at(length-.29),tangent,coupling);
  if (height) support(m,at(length-.54),tangent,height);

  const shape = compactKit(m.geometry());
  shape.userData.shared = false;
  // Diffuse sky on the sides of each curved float, dark underneath.
  const normal = shape.attributes.normal, light = new Uint8Array(normal.count);
  for (let i = 0; i < normal.count; i++) light[i] = Math.round(221+34*normal.getY(i));
  shape.setAttribute('deckLight',new THREE.BufferAttribute(light,1,true));
  const mesh = kitMesh(shape);
  mesh.material = hullFinish();
  mesh.name = 'pipeline';
  g.add(mesh);
  return mesh;
}
