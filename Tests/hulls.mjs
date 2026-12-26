// Run from Watchfloor Native with node Tests/hulls.mjs ../Watchfloor.
// Optional third argument is the directory of numbered variant JSON watches.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync,existsSync} from 'node:fs';
import {createRequire} from 'node:module';
import {src} from '../Tools/Art/visitors.mjs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

const root=pathToFileURL(resolve('.')+'/');
const {layout}=await import(new URL('Rules/Engine/scenes.js',root));
const {random}=await import(new URL('Rules/Engine/src/scene-random.js',root));
const {shipModel,nativeHull}=await import(src+'target-ships.js');
const {works}=await import(src+'target-works.js');
const {seas}=await import(src+'scenes-sea.js');
const {dusk}=await import(src+'night-light.js');
const THREE=createRequire(src)('three');
const asset=name=>readFileSync('Content/Art/Models/'+name+'.wfr');
const bytes=v=>Math.round(255*Math.min(1,Math.max(0,v)));
const close=(a,b,eps=1e-7)=>assert.ok(Math.abs(a-b)<eps,`${a} vs ${b}`);
let vertices=0,triangles=0,rooms=0,models=0,degenerate=0;

const originals=new Set();
for(const kind of ['destroyer','frigate','cruiser','lhd','dredger','ssbn','ssn','workboat','trawler'])
 for(const flag of [false,true]) for(let tint=0;tint<3;tint++) {
  const name=nativeHull(kind,{helicopter:flag,spheres:flag,cargo:flag,dock:kind==='ssbn'&&flag,tint});
  if(name) originals.add(name);
 }
for(const name of originals) {
 const old=execFileSync('git',['show','4242bba:Unreal/Content/Models/'+name+'.wfr'],{maxBuffer:32*1024*1024});
 assert.ok(old.equals(asset(name)),name+' differs from its original Blender export');
}

// Check every original vertex, both sensor tones, the actual coating and
// room tags, and every nonzero source triangle including the underside.
function verify(name,kind,options={}) {
 const g=kind==='staging'?works.staging({add(){}},0,0,150,20).geometry:shipModel(kind,options).geometry;
 const {position,normal,tone,color,deckLight,coating,cabinLight}=g.attributes;
 const buf=asset(name),n=buf.readUInt32LE(4),ni=buf.readUInt32LE(8);
 assert.equal(buf.subarray(0,4).toString(),'WFR1');
 assert.equal(n,position.count,name);
 const faces=new Uint32Array(buf.buffer,buf.byteOffset+12+24*n,ni);
 const points=position.array;
 for(let i=0;i<n;i++) {
  const p=12+i*24;
  const norm=Math.hypot(...normal.array.subarray(i*3,i*3+3));
  for(let k=0;k<3;k++) {
   assert.equal(buf.readFloatLE(p+k*4),points[i*3+k],name);
   assert.equal(buf.readInt8(p+12+k)||0,Math.round(127*normal.array[i*3+k]/norm)||0);
  }
  const light=deckLight?.getX(i)??1;
  assert.equal(buf[p+15],bytes(tone.getX(i)));
  assert.equal(buf[p+16],bytes(color.getX(i)*light));
  assert.equal(buf[p+17],bytes(color.getY(i)*light));
  assert.equal(buf[p+18],bytes(color.getZ(i)*light));
  assert.equal(buf[p+19],bytes(tone.getY(i)));
  const coat=coating?.getX(i)??0;
  assert.equal(buf[p+22],128+coat);
  assert.equal(buf[p+23],bytes(cabinLight?.getX(i)??0));
  if(buf[p+23]) {
   assert.equal(coat,2);
   rooms++;
  }
 }
 const srcFaces=g.index?.array??Array.from({length:n},(_,i)=>i);
 let j=0;
 for(let i=0;i<srcFaces.length;i+=3) {
  const a=srcFaces[i],b=srcFaces[i+1],c=srcFaces[i+2];
  if(faces[j]!==a || !((faces[j+1]===b && faces[j+2]===c)||(faces[j+1]===c && faces[j+2]===b))) {
   const ab=[0,1,2].map(k=>points[3*b+k]-points[3*a+k]);
   const ac=[0,1,2].map(k=>points[3*c+k]-points[3*a+k]);
   const cross=ab.map((_,k)=>ab[(k+1)%3]*ac[(k+2)%3]-ab[(k+2)%3]*ac[(k+1)%3]);
   assert.ok(Math.hypot(...cross)<1e-10,`${name} dropped face ${i/3}`);
   degenerate++;
  } else j+=3;
 }
 assert.equal(j,ni,name);
 vertices+=n;triangles+=ni/3;models++;
}
for(const kind of ['fac','submarine','hospital','minelayer','tender','replenishment','heavylift',
 'tug','bulk','survey','tanker','roro','cable','cranebarge','auxiliary','missileboat','barge'])
 verify(kind,kind);
verify('wreck','fishing',{size:2,tint:2});
verify('dock_staging','staging');
verify('amphib_storm','lhd',{awning:14.4});
for(const L of [190,200,225]) verify('bulk'+L,'bulk',{L});
for(let i=0;i<45;i++) verify(i?'fishing'+i:'fishing','fishing',{size:Math.floor(i/15),tint:i%15});
console.log(`${originals.size} original WFRs byte-identical. ${models} procedural models, ${vertices} vertices, ${triangles} faces, ${rooms} pane vertices. ${degenerate} zero-area source triangles omitted.`);

const input=process.argv[3]||'Saved/QA/VariantQA';
const worlds=new Map();
function watch(seed) {
 if(worlds.has(seed)) return worlds.get(seed);
 const file=resolve(input,seed+'.json');
 const world=JSON.parse(existsSync(file)?readFileSync(file):execFileSync(process.env.PYTHON||'python3',
  ['-B','-c','import json,sys; from watchfloor.continuous import build_world; s=int(sys.argv[1]); print(json.dumps(build_world(seed=s,load="standard" if s==42 else "heavy")))',String(seed)],
  {cwd:'Rules/Generator',maxBuffer:16*1024*1024}));
 assert.equal(world.seed,seed);
 worlds.set(seed,world);
 return world;
}
let poses=0,frames=0;
const types=new Set();
for(const [key,seeds] of [['COMBATANTS',[42,15,218]],['SAG',[42,12,17]],['MILITIA',[42,14,43]],['DREDGE',[97,17]]]) {
 for(const seed of seeds) {
  const w=watch(seed),p=w.pirs.find(o=>o.key===key),group=new THREE.Group();
  const anchors=seas[p.key](group,p.variant,false,random(key+'/'+p.variant),{steam:p.track?p:null,shared:true});
  const ships=group.children.filter(o=>o.userData.kind);
  const times=[0,125.5,900,41280.125,86400,0];
  if(group.userData.animate) {
   for(const {t} of p.track) times.push(Math.max(0,t-.01),t,Math.min(86400,t+.01));
   for(let t=85500;t>=0;t-=601) times.push(t);
  }
  for(const t of times) {
   group.userData.animate?.(t);
   const {objects,evidence}=layout(w,p,t,false);
   const rows=objects.filter(o=>o.kind!=='platform');
   assert.equal(rows.length,ships.length,key);
   assert.equal(anchors.length,evidence.length,key);
   for(let a=0;a<anchors.length;a++) {
    const e=evidence[a],old=anchors[a];
    close(e.x,old[0]);close(e.z,old[1]);close(e.r,old[2]);
   }
   for(const [i,o] of rows.entries()) {
    const old=ships[i],data=old.userData,kind=o.kind==='wreck'?'fishing':o.kind;
    assert.equal(kind,data.kind);
    close(o.x,old.position.x);close(o.z,old.position.z);
    close(o.heading,data.heading);
    if(o.kn!=null)close(o.kn,data.speed);
    if(kind==='bulk')close(o.L,data.L);
    if(kind==='fishing' && key==='MILITIA') {
     const size=i<40?i%3:0,tint=i<40?i:i-38;
     assert.equal(old.children[0].geometry,shipModel('fishing',{size,tint}).geometry);
     assert.equal(data.L,[24,30,38][size]);
    }
    if(kind==='trawler') {
     const slot=i%7;
     const tint=o.tint??(key==='SAG'?slot<5?slot-2:slot-4:i);
     assert.equal(nativeHull(kind,{tint,cargo:o.cargo}),old.children[0].userData.unrealAsset);
    }
    if(kind==='destroyer'||kind==='frigate') assert.equal(nativeHull(kind,{helicopter:o.helicopter}),old.children[0].userData.unrealAsset);
    poses++;types.add(kind);
   }
   frames++;
  }
 }
}
const w=watch(14),p=w.pirs.find(p=>p.key==='SUBS');
const docked=layout(w,p,0,false).objects.filter(o=>o.dock);
assert.equal(docked.length,2);
const boat=asset('ssbn_dock');
let bottom=Infinity;
for(let i=0;i<boat.readUInt32LE(4);i++)bottom=Math.min(bottom,boat.readFloatLE(16+i*24));
close(bottom,-8.9,1e-5);
const originalDock=shipModel('ssbn',{dock:true}).geometry;
originalDock.computeBoundingBox();
close(bottom,originalDock.boundingBox.min.y,1e-5);
const z=-2+.5+1.4-bottom;
close(z+bottom,-.1);
for(const ship of docked) {
 const D=[...docked].indexOf(ship)===0?614:414;
 const bx=-149+.811*D,by=-291-.584*D;
 const across=(ship.x-bx)*.811-(ship.z-by)*.584;
 const inward=(ship.x-bx)*.584+(ship.z-by)*.811;
 assert.ok(Math.abs(across)<1 && Math.abs(inward-100)<1);
 close((ship.heading-90)*Math.PI/180,Math.atan2(.811,.584),.002);
}
for(let elevation=-90;elevation<=90;elevation+=.1) {
 const sun=Math.sin(elevation*Math.PI/180);
 const x=Math.max(0,Math.min(1,(.05234-sun)/.15687));
 const level=Math.round(32*x*x*(3-2*x))/32;
 assert.ok(Math.abs(level-dusk(sun))<=1/64);
}
console.log(`${frames} watch times, ${poses} static and moving hull poses across ${types.size} classes. Two dry keels, original anchors and optical dusk response verified.`);
