import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {FIELDS} from '../src/blue-bases.js';
import {draft,paint} from '../src/target-works.js';
import {fieldStripes} from '../src/runway-paint.js';
import {weatherWorks} from '../src/airfield-detail.js';
import {followCurve} from '../src/earth-curve.js';
import {compactKit} from '../src/coastal-batches.js';
import {nativeSections} from '../src/unreal-sections.js';
import {phoenixAirport} from '../src/sanya-airport.js';

const canvas=new Proxy(()=>canvas,{get:()=>canvas});
globalThis.document ??= {createElement:()=>({getContext:()=>canvas})};

function checkStripes(p,first,end,{a,b,v,width}) {
  const edges=[[],[]];
  for (let i=first;i<end;i+=6) {
    const x=p.getX(i),z=p.getZ(i);
    const length=Math.abs(x-p.getX(i+2));
    const span=Math.abs(z-p.getZ(i+1));
    if (length<100) continue;
    assert.ok(Math.abs(span-.9)<.001);
    assert.ok(length*length/(8*6371000)<.00057,'edge stripe chord sag exceeds 0.57 mm');
    const centre=(z+p.getZ(i+1))/2;
    assert.ok(Math.abs(Math.abs(centre-v)-(width/2-1.5))<.001);
    edges[Number(centre>v)].push([x,p.getX(i+2)]);
  }
  for (const edge of edges) {
    assert.ok(edge.length>1);
    assert.equal(edge[0][0],a+2);
    assert.equal(edge.at(-1)[1],b-2);
    for (let i=1;i<edge.length;i++) assert.equal(edge[i][0],edge[i-1][1]);
  }
}

for (const {id,runways} of Object.values(FIELDS)) test(id+' runway markings stay continuous through curvature and sensor changes',()=>{
  const d=draft();
  d.in(0,0,0,()=>{
    for (const r of runways) d.runway(r.a,r.b,r.v,r.width,{numbers:[r.low,r.high]});
    d.line(-1500,540,1500,540,.3,paint(0xd8a820));
  },.3);
  const group=d.flush(null), mesh=group.children[0];
  const {geometry}=mesh, {position,tone}=geometry.attributes;
  const original=tone.array.slice();
  const ranges=geometry.userData.runwayPaint;
  assert.equal(ranges.length,runways.length);
  weatherWorks(group);
  const {wfMark}=geometry.attributes;
  for (const [i,[first,end]] of ranges.entries()) {
    checkStripes(position,first,end,runways[i]);
    for (let j=first;j<end;j+=6) {
      assert.deepEqual([...wfMark.array.slice(j,j+6)],[1,3,2,3,4,2]);
      assert.ok(Math.abs(position.getY(j)-.36)<.00001);
    }
  }
  for (let i=ranges.at(-1)[1];i<position.count;i+=6) {
    assert.equal(wfMark.getX(i),0);
    assert.ok(position.getX(i+2)-position.getX(i)<=170);
  }
  assert.equal(followCurve(mesh,420),0);
  const shader={...THREE.ShaderLib.standard,uniforms:{}};
  mesh.material.onBeforeCompile(shader);
  assert.match(shader.fragmentShader,/fwidth\(wfMarkUV\)/);
  assert.match(shader.fragmentShader,/wfSensor<\.5 && wfMarkUV/);
  assert.doesNotMatch(shader.fragmentShader,/gl_FragDepth/);
  assert.deepEqual(tone.array,original);
  d.plate(0,0,1,1,paint(0xffffff));
  assert.equal(d.build(null).children[0].geometry.userData.runwayPaint,undefined);
});

test('Fiery Cross native sections retain both runway edges before browser subdivision',()=>{
  const d=draft();
  d.runway(-1500,1500,165,60,{numbers:['02','20']});
  const mesh=d.build(null).children[0], g=mesh.geometry;
  checkStripes(g.attributes.position,0,g.attributes.position.count,{a:-1500,b:1500,v:165,width:60});
  mesh.geometry=compactKit(g,{adjacent:true});
  mesh.userData.fallbackFaces=[];
  const sections=nativeSections(mesh);
  assert.equal(sections.reduce((sum,p)=>sum+p.index.count,0),g.attributes.position.count);
  for (const {bounds} of sections) assert.ok(bounds.max.x-bounds.min.x<520);
});

test('Sanya paint and touchdown rubber clear the raised runway slab',()=>{
  const d=draft(), lights={lamps:[],lamp(){},bulb(){},pool(){}};
  phoenixAirport(d,lights,lights,(x,z)=>[x,z],[]);
  const group=d.build(null),g=group.children[0].geometry;
  const [[first,end]]=g.userData.runwayPaint;
  const p=g.attributes.position;
  checkStripes(p,first,end,{a:-1700,b:1700,v:0,width:45});
  const slab=p.getY(first-1);
  assert.ok(Math.abs(slab-.06)<.00001);
  const rubber=group.getObjectByName('stain/rubber').geometry.attributes.position;
  assert.ok(rubber.getY(0)>slab);
  for (let j=first;j<end;j++) assert.ok(p.getY(j)>rubber.getY(0));
});


test('filtered Basa runway retains two solid edges and the authored centreline gaps',()=>{
  const d=draft(), {stripe,mesh}=fieldStripes(d);
  const {a,b,v,width}=FIELDS.BASA.runways[0];
  d.runway(a,b,v,width,{stripe});
  const marks=mesh(), {position:p,wfStripe:band}=marks.geometry.attributes;
  const edges=[[],[]], centre=[];
  for (let i=0;i<p.count;i+=6) {
    const z=.5*(p.getZ(i)+p.getZ(i+1));
    const range=[p.getX(i),p.getX(i+2)];
    assert.ok(Math.abs(Math.abs(band.getZ(i))-.45)<1e-5);
    assert.equal(band.getY(i),-band.getY(i+1));
    if (z===v) centre.push(range);
    else {
      assert.ok(Math.abs(Math.abs(z-v)-(width/2-1.5))<1e-5);
      edges[Number(z>v)].push(range);
    }
  }
  for (const row of edges) {
    assert.equal(row[0][0],a+2);
    assert.equal(row.at(-1)[1],b-2);
    for (let j=1;j<row.length;j++) assert.equal(row[j][0],row[j-1][1]);
  }
  const expected=[];
  for (let x=a+70;x+30<=b-70;x+=50) expected.push([x,x+30]);
  assert.deepEqual(centre,expected);
  assert.equal(followCurve(marks,420),0);
});

test('one depth-tested strip covers the bay guide and backing without changing sensor tones',()=>{
  const d=draft(), {stripe,mesh}=fieldStripes(d), yellow=paint(0xd8a820);
  d.in(5,8,Math.PI/2,()=>stripe(0,0,12,0,.30,yellow,.01,0,0,.43),.3);
  const m=mesh(), {position:p,wfStripe:band,tone}=m.geometry.attributes;
  assert.equal(p.count,6);
  assert.equal(m.material.transparent,true);
  assert.equal(m.material.depthTest,true);
  assert.equal(m.material.depthWrite,false);
  assert.equal(m.castShadow,false);
  assert.equal(m.receiveShadow,true);
  for (let i=0;i<6;i++) {
    assert.ok(Math.abs(p.getY(i)-.31)<1e-6);
    assert.ok(Math.abs(p.getX(i)-5-band.getZ(i))<1e-6);
    assert.ok(Math.abs(Math.abs(band.getZ(i))-.15)<1e-6);
    assert.ok(Math.abs(band.getW(i)-.215)<1e-6);
    assert.equal(tone.getX(i),Math.fround(yellow.sar));
    assert.equal(tone.getY(i),Math.fround(yellow.ir));
  }
  const shader={...THREE.ShaderLib.standard,uniforms:{}};
  m.material.onBeforeCompile(shader);
  assert.ok(shader.uniforms.wfSensor);
  assert.equal(shader.uniforms.wfBacking.value.getHex(),0x4c4b45);
  assert.match(shader.vertexShader,/transformed.xz\+=margin\*wfStripe.xy/);
  assert.match(shader.fragmentShader,/fwidth\(wfBand.x\)/);
  assert.match(shader.fragmentShader,/if \(wfSensor<\.5\) diffuseColor.rgb=mix\(wfBacking/);
  assert.doesNotMatch(shader.fragmentShader,/gl_FragDepth/);
});
