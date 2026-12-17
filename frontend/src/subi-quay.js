// Public quays inside the lagoon, in waterfront coordinates. At each
// terminal +Z runs out over the water and the road lies at about -24.
import * as THREE from 'three';
import {random, land} from './target-ground.js';
import {addBlocks} from './airfield-blocks.js';
import {draft, P, paint, hash} from './target-works.js';
import {weatheredWorks} from './surface-finish.js';
import {launch, ferry} from './harbour-craft.js';
import {inSight} from './observed.js';
import {ground, shore} from './subi-coast.js';

export const quays = [
  {x:1131,z:-1069,yaw:-33*Math.PI/180, width:472,front:41},
  {x:226,z:1705,yaw:184*Math.PI/180,width:205,front:37},
  {x:229,z:-1031,yaw:18*Math.PI/180,width:277,front:27},
];
const faded = paint(0xe0d7ba);
const ochre = paint(0xd6ab39);

function byQuay(x,z,margin = 0) {
  return quays.some(q => {
    const dx = x-q.x, dz = z-q.z, c = Math.cos(q.yaw), s = Math.sin(q.yaw);
    return Math.abs(c*dx-s*dz) < q.width/2+margin && Math.abs(s*dx+c*dz) < 33+margin;
  });
}

// The near face of the seawall has two uneven courses of armour. The
// low row enters the swash and the upper row is buried in the incline.
// At wide fields of view the terrain shader carries the joint pattern.
export function revetment(group) {
  const rnd = random('subi/stone');
  // A chipped, oblong rock, rotated to present different faces. The
  // same corner coordinates must move together on adjoining faces.
  const stone = new THREE.IcosahedronGeometry(1,0);
  const p = stone.attributes.position;
  for (let i=0;i<p.count;i++) {
    const x=p.getX(i), y=p.getY(i), z=p.getZ(i);
    const k=.91+.24*hash(Math.round(x*7+y*41),Math.round(z*13));
    p.setXYZ(i,k*(x+.12*y),Math.min(.72,k*y),k*(z-.08*y));
  }
  stone.computeVertexNormals();
  const part = draft();
  part.put(stone,P.rockLight,0,0,0,1,1,1);
  stone.dispose();
  const geometry = part.kit.geometry();
  const tintMap=geometry.attributes.color;
  for (let i=0;i<tintMap.count;i++) {
    const k=.71+.24*p.getY(i)+.39*hash((i/3)|0,71);
    tintMap.setXYZ(i,k*tintMap.getX(i),k*tintMap.getY(i),1.08*k*tintMap.getZ(i));
  }
  geometry.userData.shared = false;
  const course = [];
  for (let i=0;i<shore.length;i++) {
    const [x,z] = shore[i], [a,b] = shore[(i+1)%shore.length];
    const len = Math.hypot(a-x,b-z), n = Math.max(1,Math.round(len/2.48));
    const dx=(a-x)/len, dz=(b-z)/len;
    const yaw=Math.atan2(-dz,dx);
    for (let j=0;j<n;j++) {
      const p=(j+.31+.38*rnd())/n, u=x+p*(a-x), v=z+p*(b-z);
      if (byQuay(u,v,5)) continue;
      const low = rnd()*1.09-.14;
      course.push([u-dz*low,v+dx*low,low*.667-.14,yaw,.71]);
      if (rnd() < .19) continue;
      const high = 1.84 + rnd()*1.34;
      course.push([u+dx-dz*high,v+dz+dx*high,high*.667-.38,yaw,1.04]);
    }
  }
  const mesh = new THREE.InstancedMesh(geometry,weatheredWorks(),course.length);
  const matrix = new THREE.Matrix4(), turn = new THREE.Euler(), tint = new THREE.Color();
  const scale = new THREE.Vector3();
  mesh.name = 'seawall armour';
  mesh.castShadow = mesh.receiveShadow = true;
  course.forEach(([x,z,y,yaw,shade],i)=>{
    turn.set((rnd()-.5)*1.29,yaw+(rnd()-.5)*2.35,(rnd()-.5)*1.25,'YZX');
    scale.set(1.19+rnd()*.86,.73+rnd()*.56,1.04+rnd()*.61);
    matrix.makeRotationFromEuler(turn).scale(scale).setPosition(x,y,z);
    mesh.setMatrixAt(i,matrix);
    const k=shade*(.74+.54*rnd());
    mesh.setColorAt(i,tint.setRGB(k,k*(.95+.07*rnd()),k*(.85+.16*rnd())));
  });
  addBlocks(group,mesh,128,12,845);
  const blocks = mesh.parent;
  blocks.visible = false;
  return view => { blocks.visible = inSight(view,0,0,2890,1.32); };
}

// Break the roadside curb at each entrance. Subdivide long sections
// without leaving gaps between successive strips away from the quays.
export function curb(d, x, z, a, b) {
  const n = Math.ceil(Math.hypot(a-x,b-z)/7);
  let start = 0;
  for (let i=0; i<=n; i++) {
    const k = (i+.5)/n;
    const blocked = i===n || byQuay(x+(a-x)*k, z+(b-z)*k);
    if (!blocked) continue;
    if (i > start) d.run(x + (a-x)*start/n,z + (b-z)*start/n,x + (a-x)*i/n,z + (b-z)*i/n,
      1.13,.87,P.concrete);
    start=i+1;
  }
}

function deck(group,d,lights,q) {
  const l=q.width/2, back=-18, w=q.front;
  const outline = [[-l,back],[l,back],[l,w],[-l,w]].map(([x,z])=>d.where(x,z));
  land(group,outline,{h:ground+.046,color:0xb3ada3,kind:'concrete',edge:'wall'});
  d.plate(0,w-.56,q.width,1.06,P.old,.089);
  d.plate(0,w-2.5,q.width,.27,ochre,.092);
  d.path([[-l,4],[l,4]],.25,faded,.094,6,4);
  const n=Math.floor(q.width/12);
  for (let i=0;i<n;i++) {
    const x=(2*l)*(i+.5)/n-l;
    d.box(x,w+.12,.89,.57,3.06,P.rubber,-3.12);
    d.box(x,w-1.15,.64,.56,.16,P.steel,.047);
    d.pole(x,w-1.15,.16,.48,P.dark,.16);
    d.pole(x,w-1.15,.225,.11,P.plant,.57);
    d.line(x,w-3.16,x,w-5.34,.21,ochre,.091);
    if (i%5===1) {
      d.pole(x,-3,.17,10.68,P.steel);
      d.box(x,-3,1.81,.577,.55,P.dark,10.25);
      d.bulb(x,-2.59,'flood',1.72,10.46);
      lights.pool(...d.where(x,8),39,{kind:'cool',gain:.21});
    }
  }
}

function fingers(d) {
  for (let i=0;i<5;i++) {
    const x=-208+63*i, end=117-(i%3)*8;
    d.box(x,(41+end)/2,5.3,end-41,.71,P.kerb,-.68);
    d.line(x-1.98,41,x-1.98,end,.146,ochre,.053);
    d.line(x+1.98,41,x+1.98,end,.146,ochre,.053);
    d.bulb(x,end-.48,'warm',.75,1.628);
    d.pole(x,end-.48,.163,1.57,P.white);
    for (let z=44;z<end;z+=8.7) {
      d.box(x,z,5.43,.53,2.12,P.old,-2.63);
      for (const s of [-1,1]) {
        d.box(x+s*2.44,z,.83,1.23,3.89,P.joint,-4.13);
        d.box(x+s*2.91,z,.42,1.35,2.37,P.rubber,-2.68);
        d.pole(x+s*2.25,z,.144,.54,P.plant);
      }
    }
    for (const side of [-1,1]) for (let j=0;j<3;j++) {
      const seed=114+i*17+side*3+j, size=12+5*hash(seed,3);
      const z=54+j*20;
      if (z+size/2 > end || hash(seed,5)<.27) continue;
      launch(d,x+6.12*side,z,(i+j)%3 ? Math.PI/2 : -Math.PI/2,size,4.16,seed,.12-ground);
      d.bulb(x+6.12*side,z,'warm',.53,2.65);
    }
  }
}

function canopy(d,x,z,n) {
  d.in(x,z,0,()=>{
    for (let i=0;i<n;i++) {
      const u=(i-(n-1)/2)*14;
      for (const s of [-1,1]) d.pole(u-5.8,s*7,.215,5.88,P.steel);
      d.vault(u,0,17.5,14,4.83,i%3?P.cream:P.fresh,5.61,Math.PI/2);
      d.box(u,0,13.99,.26,.24,P.galv,6.25);
      d.box(u-5.8,0,.22,15,.27,P.steel,5.66);
      d.bulb(u-5.8,5.2,'warm',1.29,5.42);
      for (const s of [-1,1]) d.box(u,s*1.4,5.16,.52,.57,P.timber,.051);
    }
  });
}

// Low floating craft in two loose rafts. The tide moves each raft as
// a single object, only when the view covers its patch of the lagoon.
function fishingBoats(group,x,z,count,seed) {
  const d=draft();
  for (let i=0; i<count; i++) {
    const az=.39+.66*hash(seed,i), size=12+8*hash(i,seed);
    const u=-32+i*22, v=19*Math.cos(i*.68);
    for (let j=0;j<3;j++) {
      if (j && hash(seed+i,j) < .4) continue;
      launch(d,u+j*6*Math.sin(az),v+j*6*Math.cos(az),az,size,4.73,seed+i*18+j,.13);
    }
  }
  const boats=d.build(group,0,weatheredWorks());
  boats.position.set(x,0,z);
  boats.name='anchorage';
  boats.userData.kind='mooring';
  return (t,view)=>{
    if (inSight(view,x,z,173,3)) boats.position.y=.052*Math.sin(.723*t+seed);
  };
}

export function harbour(group, d, lights) {
  quays.forEach((q,i)=>d.in(q.x,q.z,q.yaw,()=>{
    deck(group,d,lights,q);
    if (i===0) {
      fingers(d);
      canopy(d,-109,19,9);
      d.shed(28,18,72,18,7,{seed:14,roof:P.roofGrey,doors:4});
      d.carPark(133,18,21,2,{seed:191,fill:.7});
      ferry(d,164,52,78,0,-ground);
      for (const x of [135,186]) d.bulb(x,52,'warm',1.08,5.84);
    } else if(i===1) {
      d.shed(53,15,53,17,5.6,{roof:P.roofGrey,doors:3,seed:71});
      d.containers(4,15,4,1,1,{seed:82});
      d.containers(-52,17,3,2,1,{seed:834});
      for (let j=0; j<4; j++) launch(d,-73+j*32,42,.018,15.3,4.39,41+j,.12-ground);
    } else {
      canopy(d,-47,12,7);
      d.carPark(64,14,16,1,{seed:121});
      ferry(d,52,37,65,Math.PI,-ground);
      d.bulb(52,37,'cool',.95,7.04);
    }
  }));
  const fleets=[fishingBoats(group,355,973,6,6),fishingBoats(group,481,-695,5,47)];
  return (t,observed)=>fleets.forEach(update=>update(t,observed));
}
