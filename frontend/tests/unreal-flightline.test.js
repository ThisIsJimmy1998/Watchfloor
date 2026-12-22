import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {buildTargetScene} from '../src/target-scenes.js';
import {toSite,SITES} from '../src/scenes-reef.js';
import {draft,P} from '../src/target-works.js';
import {compactKit} from '../src/coastal-batches.js';
import {nativeSections} from '../src/unreal-sections.js';
import {encodeMesh} from '../src/unreal-camera.js';
import {prepareTerrain,visibleTerrain} from '../src/unreal-terrain.js';
import {setCurve,CURVE} from '../src/earth-curve.js';

test('open and closed service bays leave their pavement, white lines and pairs of yellow posts intact',()=>{
  const ranges=[],d=draft({});
  d.shed(0,0,86,26,7.5,{roof:P.roofBlue,doors:7,seed:33,apron:10,onStructure:(a,b)=>ranges.push([a,b])});
  const [mesh]=d.build(new THREE.Group(),0).children;
  assert.equal(ranges.length,7);
  mesh.userData.fallbackFaces=ranges;
  mesh.userData.blockMetres=60;
  mesh.geometry=compactKit(mesh.geometry,{adjacent:true});
  const {position:p}=mesh.geometry.attributes;
  const source=mesh.geometry.index.count;
  const sections=nativeSections(mesh);
  // A loading pad, two lines and two posts remain at each threshold.
  assert.equal(sections.reduce((n,c)=>n+c.index.count,0),7*(3*6+2*36));
  for (const section of sections) for (const k of section.sourceVertices) {
    assert(p.getZ(k)>12.99 && p.getZ(k)<23.01);
    assert(p.getY(k)<=1.001);
  }
  assert.equal(mesh.geometry.index.count,source);
  mesh.geometry.dispose(); mesh.material.dispose();
});

test('both island origins use the same pours, elevations and sensor materials on all twelve surfaces',()=>{
  for (const key of ['FIGHTERS','RADARS']) {
    const site=buildTargetScene({id:'PIR-'+key,key,variant:'true',extent_m:1400});
    try {
      const root=site.group;
      const parts=prepareTerrain(root);
      assert.equal(prepareTerrain(root),parts);
      assert.deepEqual(parts.map(p=>p.geometry.surfaceKind),[5,7,7,6,6,6,6,6,6,6,3,4]);
      for (const {model,geometry,pose} of parts) {
        const {position:p}=geometry.attributes, kind=geometry.surfaceKind;
        const original=model.geometry.attributes.position;
        assert.notEqual(original,p);
        assert(!model.geometry.attributes.tone);
        const data=new DataView(encodeMesh(geometry,{roughness:.88}));
        for (let j=0;j<original.count;j++) {
          const v=new THREE.Vector3().fromBufferAttribute(p,j).applyMatrix4(pose);
          assert(v.distanceTo(new THREE.Vector3().fromBufferAttribute(original,j))<.0003);
          const off=12+24*j;
          assert.equal(data.getUint8(off+22),kind);
          assert.equal(data.getUint8(off+23),0);
          assert.equal(data.getUint8(off+15),Math.round((kind===7 ? .1:.16)*255));
          assert.equal(data.getUint8(off+19),Math.round((kind===7 ? .64:.56)*255));
        }
        for (let j=0;j<geometry.index.count;j+=3) for(let i=0;i<3;i++){
          const a=new THREE.Vector3().fromBufferAttribute(p,geometry.index.getX(j+i));
          const b=new THREE.Vector3().fromBufferAttribute(p,geometry.index.getX(j+(i+1)%3));
          assert(a.distanceTo(b)<190.001);
        }
      }
      root.position.set(SITES[key][0],0,SITES[key][1]);
      root.updateWorldMatrix(true,true);
      const [x,z]=toSite([-50,-80]);
      const vp=new THREE.Matrix4().makeScale(.022,.022,.003).multiply(new THREE.Matrix4().makeRotationX(Math.PI/2))
        .multiply(new THREE.Matrix4().makeTranslation(-x,0,-z));
      const lens=new THREE.Frustum().setFromProjectionMatrix(vp);
      setCurve(-3800,1500,1/12742000);
      const near=visibleTerrain(root,lens);
      const stand=near.find(p=>p.geometry.surfaceKind===3);
      assert(stand && !near.some(p=>p.geometry.surfaceKind===4));
      const ground=new THREE.Vector3(250,2.9,90).applyMatrix4(new THREE.Matrix4().fromArray(stand.m));
      assert(Math.hypot(ground.x-x,ground.z-z)<.0001);
      const [a,b,c,d]=stand.curve;
      const y=ground.y-(a*250+b*90+c*250**2+d*90**2);
      assert(Math.abs(y-(2.9-CURVE[2]*((x-CURVE[0])**2+(z-CURVE[1])**2)))<1.e-6);
      root.visible=false;
      assert.equal(visibleTerrain(root,lens).length,0);
    } finally { setCurve(); site.dispose(); }
  }
});

test('each native flight building fits its own lens bounds and vertex allowance',()=>{
  const buildings=[['vault_open',53,41500],['vault_closed',53,41500],['reef_fire',26,19000],['reef_office',26,14500],
    ...['long','west','slate','blue','pair','grey'].map(n=>['workshop_'+n,50,n==='long'?19000:14500])];
  for (const [name,radius,limit] of buildings) {
    const raw=readFileSync(new URL('../../Unreal/Content/Models/'+name+'.wfr',import.meta.url));
    const n=raw.readUInt32LE(4), count=raw.readUInt32LE(8);
    assert.equal(raw.toString('ascii',0,4),'WFR1');
    assert(n>10000 && n<=limit);
    assert.equal(raw.length,12+24*n+4*count);
    for(let j=0,off=12;j<n;j++,off+=24) {
      const v=[0,4,8].map(k=>raw.readFloatLE(off+k));
      assert(Math.hypot(...v)<radius,name);
      assert.equal(raw.readUInt16LE(off+22),0);
    }
  }
});
