import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {SCARBOROUGH, shoal} from '../src/scenes-sea.js';
import {chartOf} from '../src/target-water.js';
import {cayFinish} from '../src/shoal-cay.js';
import {inside, beachDistance} from '../src/land-outlines.js';

test('coral rubble lies on the same dry sand behind the swash in both Scarborough views', () => {
  const samples = key => {
    const group = new THREE.Group(), matrix = new THREE.Matrix4(), point = new THREE.Vector3();
    shoal(group,key,false);
    const {points,top} = SCARBOROUGH.records.lands.find(land=>land.kind==='sand');
    const origin=SCARBOROUGH.sites[key], distance=beachDistance(points,20), samples=[];
    group.updateMatrixWorld();
    group.traverse(mesh=>{
      if (!mesh.isInstancedMesh || mesh.name!=='shore outcrops') return;
      for(let i=0;i<mesh.count;i++) {
        mesh.getMatrixAt(i,matrix);
        point.setFromMatrixPosition(matrix).applyMatrix4(mesh.matrixWorld);
        const x=point.x+origin.x,z=point.z+origin.z;
        if(!inside(points,x,z)) continue;
        assert.ok(distance(x,z)>5*top);
        assert.ok(point.y>top-.15 && point.y<=top);
        samples.push([x,point.y,z]);
      }
    });
    assert.ok(samples.length>100 && samples.length<800);
    return samples;
  };
  assert.deepEqual(samples('MILITIA'),samples('DREDGE'));
});

test('the cay composes the dry sand finish with the moving strand', () => {
  const material = {onBeforeCompile() {},customProgramCacheKey:()=> 'sand'};
  const shader = {fragmentShader:'/*wf-site-finish*/',uniforms:{}};
  cayFinish(material);
  material.onBeforeCompile(shader);
  assert.match(shader.fragmentShader,/float highMark/);
  assert.match(shader.fragmentShader,/wfShoreClock/);
  assert.ok(shader.uniforms.wfShoreClock);
  assert.equal(material.customProgramCacheKey(),'sand-coral-cay-strand');
});

test('the uneven coral shoulders stand clear of the swept lane and working water', () => {
  shoal(new THREE.Group(),'DREDGE',false);
  const {records,sea:{wind,swell},sites:{DREDGE}}=SCARBOROUGH;
  const {at}=chartOf(records,DREDGE.extent,wind,swell);
  // The west lip projects into the lagoon, the east lip towards the sea.
  assert.ok(at(-960,280).depth<1 && at(-774,280).depth>1.3);
  assert.ok(at(-150,460).depth<1 && at(-485,490).depth>1.6);
  for (let z=80;z<=700;z+=10)
    for (let x=-360;x<=-275;x+=5) assert.ok(at(x,z).depth>10);
  for (const [x,z] of [[-560,120],[-330,-20],[-80,-150],[300,150],[170,20],[470,60],[-250,130]])
    assert.ok(at(x,z).depth>6,'shoal beneath vessel at '+[x,z]);
  assert.ok(at(-60,250).depth>3);
});
