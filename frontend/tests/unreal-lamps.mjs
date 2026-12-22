// Inspect the optical lamp finishes in the real Unreal capture before
// weather, glare and film grain. This probe never starts a watch.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import * as THREE from 'three';
import {COAT} from '../src/lacquer.js';
import {encodeMesh} from '../src/unreal-camera.js';

const url=new URL('/api/unreal/',process.env.WATCHFLOOR_URL || 'http://127.0.0.1:8876/');
assert(url.protocol==='http:' && ['localhost','127.0.0.1'].includes(url.hostname));
const width=400,height=80;
const eye=new THREE.PerspectiveCamera(2*Math.atan(.1)*180/Math.PI,width/height,1,20);
eye.position.set(0,0,10);
eye.updateMatrixWorld();
const panels=[COAT.paint,COAT.headlamp,COAT.marker,COAT.cabin,COAT.beacon];
const objects=[];
for(const tag of panels) {
  const g=new THREE.PlaneGeometry(1,1);
  g.setAttribute('coat',new THREE.Uint8BufferAttribute(new Array(4).fill(tag),1));
  g.setAttribute('color',new THREE.Float32BufferAttribute([.4,.06,.01,.4,.06,.01,.4,.06,.01,.4,.06,.01],3));
  g.setAttribute('tone',new THREE.Float32BufferAttribute(new Array(8).fill(.37),2));
  const body=encodeMesh(g,{roughness:.5});
  const id=createHash('sha256').update(new Uint8Array(body)).digest('hex');
  const upload=await fetch(new URL('mesh/'+id,url),{method:'POST',body});
  assert(upload.ok,'Lamp mesh upload '+upload.status);
  objects.push({id,m:new THREE.Matrix4().makeTranslation(-4+objects.length*2,0,0).toArray()});
  g.dispose();
}

let seq=Math.floor(Math.random()*1e9);
async function read(mode,lamps) {
  const data={seq:++seq,width,height,depth:true,mode,lamps,objects,
    sun:[0,1,0],tint:[1,1,1],power:0,ambient:.3,precipitation:[0,0,0,0,0,0,0,1],
    camera:eye.matrixWorld.toArray(),projection:eye.projectionMatrix.toArray()};
  const response=await fetch(new URL('frame',url),{method:'POST',
    headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
  assert(response.ok,'Frame '+response.status);
  const bytes=Buffer.from(await response.arrayBuffer());
  assert.equal(bytes.length,4+8*width*height);
  assert.equal(bytes.readUInt32LE(0),seq);
  const rgb=panels.map((_,i)=>{
    const p=(40*width+40+80*i)*4+4;
    assert.equal(bytes[p+3],255);
    return [...bytes.subarray(p,p+3)];
  });
  return {rgb,depth:bytes.subarray(4+4*width*height)};
}
function same(a,b) {
  assert(a.depth.equals(b.depth));
  a.rgb.flat().forEach((v,i)=>assert(Math.abs(v-b.rgb.flat()[i])<=1));
}
const dark=await read('EO',[0,0]), on=await read('EO',[1,0]), off=await read('EO',[1,.4]);
assert(on.depth.equals(dark.depth) && off.depth.equals(on.depth));
const [paint,head,marker,cabin,beacon]=on.rgb;
console.log('Night lamp samples',{paint,head,marker,cabin,beacon});
assert.deepEqual(paint,dark.rgb[0]);
assert(head[0]>200 && head[2]>150);
assert(marker[0]>90 && marker[0]>3*marker[1]);
assert(cabin[0]>60 && cabin[0]>cabin[1] && cabin[1]>cabin[2]);
assert(beacon[0]-off.rgb[4][0]>100);
same(on,await read('EO',[1,0]));
same(dark,await read('EO'));
same(dark,await read('EO',[1,-1]));
for(const mode of ['IR','SAR','ISAR']) same(await read(mode,[1,0]),await read(mode));
console.log('Lamp phase rewind, legacy reset, sensor isolation and depth passed');
