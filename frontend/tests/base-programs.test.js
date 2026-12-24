import test from 'node:test';
import assert from 'node:assert/strict';
import {prepareBaseTraffic} from '../src/sensor-view.js';
import {surveyMeshes} from '../src/unreal-land.js';
import {encodeMesh} from '../src/unreal-camera.js';
import {setCurve} from '../src/earth-curve.js';
import {paintExposure} from '../src/pictures.js';

test('each active base prepares its traffic once per scene, independent of rendering context', () => {
  const prepared=[];
  const visit=(base, label)=>({entry:{pir:{base},scn:{prepareTraffic:()=>prepared.push(label)}}});
  const a=visit('BASA','Basa'), b=visit('ANDERSEN','Andersen'), ship=visit(null,'ship');
  prepareBaseTraffic([ship]);
  prepareBaseTraffic([a,b,ship]);
  prepareBaseTraffic([b,a]);
  prepareBaseTraffic([visit('BASA','Basa reloaded')]);
  assert.deepEqual(prepared,['Basa','Andersen','Basa reloaded']);
});

test('regional terrain carries the surveyed heights and separates the curved pose from the upload', t=>{
  const chart={land:true,box:[-10000,-10000,20000,20000],
    at:(x,z)=>({shore:x>0?-20:20,wild:.25}),relief:{heightAt:()=>37}};
  const crop={x:0,z:0,radius:1800};
  assert.deepEqual(surveyMeshes({...chart,land:false},crop),[]);
  const a=surveyMeshes(chart,crop);
  assert(a.length>0);
  const g=a[0].geometry;
  assert.equal(g.surfaceKind,17);
  const p=g.attributes.position;
  assert(Math.abs(p.getY(72)-39.94)<.01);
  assert(p.getY(0)<0);
  assert(encodeMesh(g,a[0].material).byteLength>0);
  setCurve(1000,200,1/12742000);
  t.after(()=>setCurve());
  const b=surveyMeshes(chart,crop);
  assert.equal(a[0].geometry,b[0].geometry);
  assert.notDeepEqual(a[0].curve,b[0].curve);
  assert(b[0].m[13]<0);
});

test('unavailable, rejected and superseded captures cannot write to an imagery record', async()=>{
  for(const [sample,valid] of [[null,true],[{seq:3},true],[{seq:1},false]]) {
    const canvas={width:40,height:30,getContext:()=>assert.fail('unexpected drawing')};
    const lens={nativeSample:()=>1,frame(view,t,size,{still}) {
      if (still.sample) return {width:10,height:10};
      still.ready=Promise.resolve(sample);
      return {width:99,height:99};
    }};
    await assert.rejects(paintExposure(lens,{},0,{},canvas,()=>valid));
    assert.equal(canvas.width,40);
    assert.equal(canvas.height,30);
  }
});
