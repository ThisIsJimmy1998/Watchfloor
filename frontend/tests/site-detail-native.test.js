import test from 'node:test';
import assert from 'node:assert/strict';
import {webcrypto} from 'node:crypto';
import * as THREE from 'three';
import {siteDetail} from '../src/site-detail.js';
import {basaShelters} from '../src/basa-shelter.js';
import {FIELDS} from '../src/blue-bases.js';
import {draft} from '../src/target-works.js';
import {COAT, dryFinish} from '../src/lacquer.js';
import {encodeMesh, unrealCamera} from '../src/unreal-camera.js';
import {wharfShops} from '../src/scenes-subic.js';

const assets = [
  'apron-tower-jianqiao','apron-tower-lingshui',
  'andersen-apron-door','andersen-apron-mesh','bautista-apron-doors','bautista-apron-fascia',
  'batanes-works-keeper','batanes-works-landing','batanes-works-parish','fiery-works',
  'shoal-rim-loaita','shoal-rim-north-danger','shoal-rim-scarborough','subi-works-dome',
  'subi-works-hulk','subic-works-fabrication','subic-works-stores','yulin-works-freight','yulin-works-pump',
];

function checkNative(mesh, asset) {
  const {geometry:g,material:m}=mesh;
  const {position,normal,color,tone,coat}=g.attributes;
  const bytes=Buffer.from(encodeMesh(g,m));
  assert.equal(bytes.toString('ascii',0,4),'WFR1');
  assert.equal(bytes.readUInt32LE(4),position.count);
  assert.equal(bytes.readUInt32LE(8),g.index.count);
  assert.equal(bytes.length,12+24*position.count+4*g.index.count);
  assert.ok(g.index.count>0 && g.index.count%3===0);
  // Compare directly to the Blender export, before browser decoding. Basa
  // uses a separate indexed vault format with occlusion baked in at runtime.
  const points=asset && Buffer.from(asset.points,'base64');
  const faces=asset && Buffer.from(asset.faces,'base64');
  if (asset) {
    assert.equal(points.length,17*position.count);
    assert.equal(faces.length,2*g.index.count);
  }
  const byte=x=>Math.round(255*Math.fround(x));
  for (let i=0,j=12;i<position.count;i++,j+=24) {
    const palette=asset?.palette[points.readUInt16LE(i*17+15)];
    for (let k=0;k<3;k++) {
      const xyz=points ? Math.fround(points.readInt32LE(17*i+4*k)/1000) : position.array[i*3+k];
      assert.ok(Number.isFinite(xyz));
      assert.equal(bytes.readFloatLE(j+4*k),xyz);
      assert.equal(bytes.readInt8(j+12+k),points ? points.readInt8(17*i+12+k) : Math.round(127*normal.array[i*3+k]));
      assert.equal(bytes[j+16+k],byte(palette?.[k] ?? color.array[3*i+k]));
    }
    assert.equal(bytes[j+15],byte(palette?.[3] ?? tone.getX(i)));
    assert.equal(bytes[j+19],byte(palette?.[4] ?? tone.getY(i)));
    const finish=dryFinish[coat.getX(i)];
    assert.equal(bytes[j+20],Math.round(255*(finish?.roughness ?? m.roughness)));
    assert.equal(bytes[j+21],Math.round(255*(finish?.metalness ?? m.metalness)));
    assert.equal(bytes[j+22],0,'scenery must not select a terrain material');
    assert.equal(bytes[j+23],palette?.[5]==='light' ? COAT.marker : 0);
  }
  for (let i=0,j=12+24*position.count;i<g.index.count;i++,j+=4) {
    const v=bytes.readUInt32LE(j);
    assert.ok(v<position.count);
    assert.equal(v,faces ? faces.readUInt16LE(2*i) : g.index.getX(i));
  }
}

for (const name of assets) test(name+' preserves Blender vertices and both sensor channels in WFR1',async()=>{
  const {default:asset}=await import('../src/'+name+'.js');
  checkNative(siteDetail(new THREE.Group(),name,asset,[[0,0,0]]),asset);
});

test('Basa vault carries native finishes through its geometry tag',()=>{
  const group=new THREE.Group();
  basaShelters(group,FIELDS.BASA,draft());
  checkNative(group.getObjectByName('Basa alert shelters'));
});

test('Subic native capture follows the crop and reuses both hall uploads across sensors',async t=>{
  const uploads=[], frames=[];
  const group=new THREE.Group();
  wharfShops(group,draft());
  group.position.set(1300,0,-1270);
  const scene=new THREE.Scene().add(group);
  const camera=new THREE.OrthographicCamera(-80,80,80,-80,.1,1000);
  const savedLocation=globalThis.location;
  globalThis.location=new URL('http://localhost/?unreal=1');
  if (!globalThis.crypto) {
    globalThis.crypto=webcrypto;
    t.after(()=>{delete globalThis.crypto;});
  }
  t.after(()=>{
    if (savedLocation) globalThis.location=savedLocation;
    else delete globalThis.location;
  });
  t.mock.method(globalThis,'fetch',async(url,{body})=>{
    if (url.startsWith('/api/unreal/mesh/')) {
      uploads.push(url.split('/').at(-1));
      return {ok:true};
    }
    assert.equal(url,'/api/unreal/frame');
    const frame=JSON.parse(body);
    frames.push(frame);
    const raw=new ArrayBuffer(4+8*frame.width*frame.height);
    new DataView(raw).setUint32(0,frame.seq,true);
    return {ok:true,arrayBuffer:async()=>raw};
  });
  const feed=unrealCamera(scene,camera,new THREE.DirectionalLight(),new THREE.HemisphereLight());
  t.after(()=>feed.dispose());
  const shown=[{entry:{key:'subic',pir:{key:'SUBIC'},scn:{group}}}];
  const halls=['North wharf stores','Quay fabrication hall'].map(name=>group.getObjectByName(name));
  for (const [mode,i] of [['EO',0],['IR',1],['SAR',0],['EO',1]]) {
    const hall=halls[i], target=new THREE.Matrix4();
    hall.getMatrixAt(0,target);
    group.updateMatrixWorld(true);
    target.premultiply(hall.matrixWorld);
    const p=new THREE.Vector3().setFromMatrixPosition(target);
    camera.position.copy(p).add(new THREE.Vector3(0,400,10));
    camera.lookAt(p);
    const still={};
    feed.update({mode},42,shown,'wharf',64,64,still);
    const sample=await still.ready;
    assert.ok(sample?.distances);
    assert.deepEqual([...sample.models],[hall.id]);
    assert.equal(frames.at(-1).mode,mode);
    const objects=frames.at(-1).objects;
    assert.deepEqual(objects.map(o=>o.id),[uploads[i]]);
    assert.deepEqual(objects[0].m.map(Math.fround),target.toArray().map(Math.fround));
  }
  assert.equal(uploads.length,2);
  assert.notEqual(uploads[0],uploads[1]);
});
