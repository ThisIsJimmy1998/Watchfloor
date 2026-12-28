// node Tests/yard-vehicle.mjs [path/to/pre-detail/yard_vehicle.wfr]
// Verify the AMPHIB shared casting independently of the scene generator.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {finishVehicle} from '../Tools/Art/yard-vehicle.mjs';
const root=new URL('..',import.meta.url);
const read=name=>readFileSync(new URL(name,root));
const mesh=read('Content/Art/Models/yard_vehicle.wfr');
if(process.argv[2])assert.deepEqual(finishVehicle(readFileSync(process.argv[2])),mesh);
const n=mesh.readUInt32LE(4),nf=mesh.readUInt32LE(8)/3;
assert.equal(mesh.toString('ascii',0,4),'WFR1');
assert.equal(mesh.length,12+24*n+12*nf);
assert.ok(nf*108<210000);
const points=Array.from({length:n},(_,i)=>{
  const p=12+24*i;
  return {x:mesh.readFloatLE(p),y:mesh.readFloatLE(p+4),z:mesh.readFloatLE(p+8),
    radar:mesh[p+15],heat:mesh[p+19]};
});
assert.deepEqual([...new Set(points.map(p=>p.radar+'/'+p.heat))].sort(),
  ['140/128','229/128','229/153','229/219','242/140','31/128']);
const close=(a,b)=>assert.ok(Math.abs(a-b)<.0001,a+' != '+b);
for(const [key,lo,hi] of [['x',-3.4,3.4],['y',0,2.94],['z',-1.285,1.285]]) {
  close(Math.min(...points.map(p=>p[key])),lo);
  close(Math.max(...points.map(p=>p[key])),hi);
}
const shade=points.filter(p=>p.radar===31);
assert.ok(shade.length>=8 && shade.every(p=>Math.abs(p.z)<1 && Math.abs(p.x)<3.2));
const wheels=points.filter(p=>p.radar===140);
for(const side of [-1,1])for(const x of [-2.25057,-.89830,1.03352,2.38580]) {
  const onWheel=p=>side*p.z>0 && Math.abs(p.x-x)<.57;
  const tire=wheels.filter(onWheel);
  close(Math.min(...tire.map(p=>p.y)),0);
  close(Math.max(...tire.map(p=>p.y)),1.18897);
  const profile=tire.filter(p=>Math.abs(Math.abs(p.z)-1.202)<.001);
  const rim=points.filter(p=>onWheel(p) && p.radar===229 && p.heat===128);
  assert.equal(profile.length,16);
  assert.equal(new Set(rim.map(p=>p.z)).size,3);
  close(Math.max(...rim.map(p=>Math.abs(p.z))),1.285);
}
const hot=points.filter(p=>p.heat===219);
assert.ok(hot.every(p=>p.x>1.03 && p.x<1.96 && p.z>.21 && p.z<.96));
assert.equal(new Set(hot.filter(p=>p.y>2.17).map(p=>p.x)).size,7);
const scene=read('Rules/Engine/scenes.js').toString();
assert.match(scene,/object\('vehicle'.*count:108,columns:27,dx:9\.5,dz:14/);
assert.ok(read('Source/Watchfloor/Localities/YardArt.inl').toString().includes('Yard.Add(FYardArt::Vehicle,A,Angle+90.)'));
console.log(nf,'triangles, eight grounded wheels, original 6.8 × 2.57 × 2.94 m envelope and six sensor pairs, 108 shared instances.');
