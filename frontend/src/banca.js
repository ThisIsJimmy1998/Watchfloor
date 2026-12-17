// Small double-outrigger fishing boats. Build the hull from curved
// stations and trim it with contrasting gunwales and a narrow sheer
// stripe. Local +X points to the bow. The waterline is at Y = 0.
import * as THREE from 'three';
import {kit, tone} from './target-core.js';
import {P} from './target-works.js';

const colours = [0x297b9a,0xa3402d,0x3d8271,0xebac37].map(n => tone(n,.42,.54));
const rope = tone(0xb59064,.4,.5);
const spar = new THREE.CylinderGeometry(1,1,1,10).toNonIndexed();
const up = new THREE.Vector3(0,1,0);

function beam(k, a, b, r, c) {
  const start = new THREE.Vector3(...a), end = new THREE.Vector3(...b);
  const delta = end.clone().sub(start), size = new THREE.Vector3(r,delta.length(),r);
  const q = new THREE.Quaternion().setFromUnitVectors(up,delta.normalize());
  k.part(spar,c,new THREE.Matrix4().compose(start.lerp(end,.5),q,size));
}

// A row along the keel, then the chine, waterline, two paint bands,
// top edge and the inside of the hull down to the footboards.
function plankHull(k, accent) {
  const bands = [P.roofDark,accent,P.white,accent,P.white,accent,P.timber,P.cream,P.timber];
  const strips = bands.map(() => []);
  const n = 42;
  let prev = null;
  for (let i = 0; i <= n; i++) {
    const t = i * 2 / n - 1, x = t * 5.1;
    const w = .82 * (1 - .997 * t ** 2) * (1 - .2 * t);
    const sheer = .11 * t ** 2 + (t > 0 ? .29 : .13) * t ** 6;
    const h = .61 + sheer;
    const row = [[x*.83,-.57+sheer,0],[x*.91,-.29+sheer,w*.48],[x*.95,.045+sheer,w*.84],
      [x*.98,h-.23,w*.94],[x*.99,h-.15,w*.98],[x,h-.071,w],[x,h,w*1.02],[x,h,w*.92],
      [x*.965,h-.48,w*.73],[x*.965,h-.48,0]];
    if (prev) for (let j = 0; j < bands.length; j++) {
      // From aft to forward, then up the starboard side.
      strips[j].push(...prev[j],...row[j],...row[j+1],...prev[j],...row[j+1],...prev[j+1]);
    }
    prev = row;
  }
  for (let j = 0; j < bands.length; j++) {
    const p = strips[j], both = p.slice();
    for (let i = 0; i < p.length; i += 9) for (const a of [0,6,3]) both.push(p[i+a],p[i+a+1],-p[i+a+2]);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(both,3));
    g.computeVertexNormals();
    k.part(g,bands[j]);
    g.dispose();
  }
  for (const sign of [-1,1]) beam(k,[4.24*sign,-.28,0],[5.18*sign,sign>0?1.12:.92,0],.065,accent);
}

// A shallow arch pulled tight at each rib. Between ribs the canvas
// sags a few centimetres. Separate inside and outside faces let a low
// camera see the dark side of the fabric through the poles.
function awning(k, colour, trim) {
  const point = (i, j) => {
    const x = i / 36, z = (j - 10) * .091, drop = .042 * Math.sin(4*Math.PI*x) ** 2;
    return [-2.43+4.56*x, 2.364 - .285*z*z - drop + .006*Math.sin(9*j), z];
  };
  const outside = [], inside = [], edge = [];
  for (let i=0;i<36;i++) for (let j=0;j<20;j++) {
    const a = point(i,j), b = point(i,j+1), c = point(i+1,j+1), d = point(i+1,j);
    const layer = j===0 || j===19 ? edge : outside;
    layer.push(...a,...b,...c,...a,...c,...d);
    inside.push(...a,...c,...b,...a,...d,...c);
  }
  for (const [p,paint] of [[outside,colour],[inside,P.render],[edge,trim]]) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.computeVertexNormals();
    k.part(g,paint);
    g.dispose();
  }
}

// A rope coil and a small pail at the bow. The thwarts fit inside
// the tapered hull at both ends.
function tackle(k, accent) {
  k.box(-3.65,0,.49,.608,.044,P.timber,.456);
  for (let i=0;i<5;i++) {
    const coil = new THREE.TorusGeometry(.139 + .012*i,.016,6,28).rotateX(Math.PI*.5);
    k.part(coil,rope,new THREE.Matrix4().makeTranslation(-3.65,.51+i*.025,.01));
    coil.dispose();
  }
  k.cyl(2.666,-.18,.174,.31,accent,.24);
  k.cyl(2.666,-.18,.184,.026,P.cream,.55);
  k.cyl(2.666,-.18,.15,.009,P.void,.576);
  for (const side of [-1,1]) for (const x of [-1.31,1.22]) {
    const z = side*.827;
    beam(k,[x,.62,z*.78],[x,.41,z],.01,P.cream);
    const tyre = new THREE.TorusGeometry(.093,.041,7,18).translate(x,.369,z);
    k.part(tyre,P.rubber);
    tyre.dispose();
  }
}

export function banca(number) {
  const k = kit(), trim = colours[number % colours.length], roof = [P.cream, P.roofBlue, P.roofGreen][number%3];
  plankHull(k, trim);
  for (const side of [-1,1]) {
    // Poles with bent ends, crossbeams and lashings.
    const z = 2.48 * side;
    for (let i = 0; i < 14; i++) {
      const at = t => [t*7.2 - 3.6,.006 + .18*(2*t-1)**6,z + .04 * side * Math.sin(Math.PI*t)];
      beam(k,at(i/14),at((i+1)/14),.1,i%3 ? P.cream : P.coral);
    }
    for (const x of [-2.27,1.96]) {
      const bend = [x,.88,side*1.89];
      beam(k,[x,.728,0],bend,.061,rope);
      beam(k,bend,[x,.1,z],.058,rope);
      beam(k,[x,.705,.65*side],[x,.104,z],.04,P.timber);
      for (const dx of [-.11,0,.11]) beam(k,[x+dx-.014,.027,z],[x+dx+.014,.027,z],.108,trim);
    }
  }
  for (let i = 0; i < 9; i++) {
    const x = -3.24 + .79*i;
    const width = 1.41 * (1 - (x / 4.78) ** 2) * (1 - .2 * x / 5.1);
    k.box(x,0,.24,width,.049,i%2 ? P.timber : P.brick,.474);
  }
  k.box(-2.94,0,.57,.86,.42,trim,.5);
  k.box(-2.94,0,.59,.89,.057,P.cream,.92);
  if (number%3 !== 2) {
    // A fabric shade drawn over five bowed hoops.
    for (const x of [-2.27,-1.2,-.14,.91,1.96]) {
      for (const side of [-1,1]) {
        beam(k,[x,.64,side*.69],[x,2.1,side*.85],.026,P.galv);
        beam(k,[x,2.1,side*.85],[x,2.33,0],.026,P.galv);
      }
    }
    awning(k,roof,trim);
    for (const side of [-1,1]) beam(k,[-2.36,2.125,.89*side],[2.06,2.125,.89*side],.039,trim);
  }
  tackle(k,trim);
  const boat = k.mesh();
  boat.geometry.userData.shared = false;
  boat.name = 'banca';
  return boat;
}

export function mooredBoats(group, berths) {
  const boats = berths.map(([x,z,yaw,scale],i) => {
    const boat = banca(i);
    boat.position.set(x,0,z);
    boat.rotation.order = 'YZX';
    boat.rotation.y = yaw;
    boat.scale.setScalar(scale);
    group.add(boat);
    return boat;
  });
  // The moorings allow a little roll and pitch, never a free drift.
  return t => {
    for (let i = 0; i < boats.length; i++) {
      const boat = boats[i], phase = t * .041 + i * 2.3;
      boat.position.y = .044 * Math.sin(phase) + .02 * Math.cos(phase*1.71);
      boat.rotation.x = .034 * Math.sin(phase*.87);
      boat.rotation.z = .011 * Math.cos(phase*1.24);
    }
  };
}
