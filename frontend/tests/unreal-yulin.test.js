import test from 'node:test';
import assert from 'node:assert/strict';
import {buildTargetScene} from '../src/target-scenes.js';
import {nativeHull} from '../src/target-ships.js';
import {nativeSections} from '../src/unreal-sections.js';

function harbour(key, variant) {
  const scene=buildTargetScene({key,variant,id:'PIR-'+key,extent_m:2000});
  const anchors={}, fixed=[], hulls=[];
  try {
    scene.group.traverse(o=>{
      if (o.userData.fallbackFaces) fixed.push(o);
      const id=o.userData.unrealAsset;
      if (id==='ssbn_dock') hulls.push(o.parent.position.toArray().map(n=>+n.toFixed(3)));
      if (id && !o.isMesh) (anchors[id]??=[]).push([...o.position.toArray(),o.rotation.y]);
    });
    assert.equal(fixed.length,1);
    const [mesh]=fixed, ranges=mesh.userData.fallbackFaces;
    assert.equal(ranges.length,key==='SUBS'?8:6);
    let excluded=0;
    ranges.forEach(([a,b],i)=>{
      assert(a<b && b<=mesh.geometry.index.count/3);
      if (i) assert(ranges[i-1][1]<=a);
      excluded+=3*(b-a);
    });
    const cells=nativeSections(mesh);
    assert(cells.length>1);
    assert.equal(cells.reduce((sum,c)=>sum+c.index.count,excluded),mesh.geometry.index.count);
    return {anchors,hulls,evidence:scene.evidence};
  } finally { scene.dispose(); }
}

test('Yulin dry dock equipment follows the existing hull, staging and gate state',()=>{
  const wet=harbour('SUBS','true'), dry=harbour('SUBS','benign');
  assert.deepEqual(wet.evidence,dry.evidence);
  assert.deepEqual(wet.hulls,[]);
  assert.deepEqual(dry.hulls,[[-330,10.8,-250],[-130,10.8,-250]]);
  assert.equal(nativeHull('ssbn',{dock:true,awning:true}),null);
  assert.equal(nativeHull('ssn',{dock:true}),null);
  assert.deepEqual(wet.anchors.caisson,[[-285,0,-145.8,0],[-85,0,-145.8,0]]);
  assert.deepEqual(dry.anchors.caisson,[[-330,0,-153.5,0],[-130,0,-153.5,0]]);
  const pi=Math.PI;
  for (const {anchors:a} of [wet,dry]) {
    assert.deepEqual(a.ship_hall,[[330,4,-300,0]]);
    assert.deepEqual(a.portal_upper_grey,[[-552,3.6,436,1.5*pi]]);
    assert.deepEqual(a.portal_base,[[-361,4,-300,pi/2],[-299,4,-205,pi/2],[-161,4,-205,pi/2],[-99,4,-300,pi/2]]);
    assert.deepEqual(a.portal_upper.map(p=>p.slice(0,3)),a.portal_base.map(p=>p.slice(0,3)));
  }
  assert.deepEqual(wet.anchors.portal_upper.map(p=>p[3]),[1.5*pi,pi/2,1.5*pi,pi/2]);
  assert.deepEqual(dry.anchors.portal_upper.map(p=>p[3]),[pi,0,pi,0]);
});

test('east quay is identical from both exercise origins, including crane headings',()=>{
  for(const [key,dz] of [['AMPHIB',0],['SORTIE',-1000]]) {
    const {anchors:a}=harbour(key,'true');
    assert.deepEqual(a.portal_upper,[[-270,4.2,dz-205,0],[270,4.2,dz-205,0]]);
    assert.deepEqual(a.portal_base,a.portal_upper);
    assert.deepEqual(a.portal_base_grey,[[0,4.2,dz-205,0]]);
    assert.deepEqual(a.portal_upper_grey,[[0,4.2,dz-205,Math.PI]]);
    assert.deepEqual(a.stores,[-430,-230,240].map(x=>[x,3.15,dz-640,0]));
  }
});
