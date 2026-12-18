import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {nativeSections, shadowGroups} from '../src/unreal-sections.js';
import {encodeMesh} from '../src/unreal-camera.js';
import {layIsland, SITES, toIsland} from '../src/scenes-reef.js';

test('native upload removes only replaced faces and is stable when free look reorders the browser mesh', () => {
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position',new THREE.Float32BufferAttribute([
    0,0,0, 1,0,0, 0,0,1, 1,0,1, 0,3,0, 20,0,4, 22,0,4, 20,1,4,
  ],3));
  geom.setAttribute('normal',new THREE.Float32BufferAttribute(Array(8).fill([0,1,0]).flat(),3));
  geom.setAttribute('color',new THREE.Uint8BufferAttribute(Array(8).fill([128,105,64]).flat(),3,true));
  geom.setAttribute('tone',new THREE.Uint8BufferAttribute(Array(8).fill([183,101]).flat(),2,true));
  geom.setIndex([0,2,1, 0,1,4, 1,2,4, 2,3,1, 5,6,7]);
  const sections = nativeSections({geometry:geom,userData:{fallbackFaces:[[1,2],[2,3]],blockMetres:10}});
  assert.equal(sections.length,2);
  const [first,last]=sections;
  // The original buffer is still complete for the globe and the fallback.
  assert.equal(geom.index.count,15);
  const groups=shadowGroups({geometry:geom,userData:{fallbackFaces:[[1,2],[2,3]]}});
  assert.equal(groups.attributes,geom.attributes);
  assert.deepEqual(groups.groups.map(g=>[g.start,g.count,g.materialIndex]),[[0,9,0],[9,6,1]]);
  geom.index.array.fill(0);
  assert.deepEqual(Array.from(groups.index.array),[0,2,1,2,3,1,5,6,7,0,1,4,1,2,4]);
  assert.deepEqual([...first.sourceVertices],[0,2,1,3]);
  assert.deepEqual([...first.index.array],[0,1,2,1,3,2]);
  assert.deepEqual([...last.sourceVertices],[5,6,7]);
  const raw=Buffer.from(encodeMesh(last,{}));
  assert.equal(raw.readUInt32LE(4),3);
  assert.equal(raw.readUInt32LE(8),3);
  assert.equal(raw.readFloatLE(12),20);
  assert.equal(raw.readFloatLE(20),4);
  assert.deepEqual([...raw.subarray(27,32)],[183,128,105,64,101]);
  assert.deepEqual([84,88,92].map(i=>raw.readUInt32LE(i)),[0,1,2]);
});

test('the same island places all 31 permanent fixtures from either PIR and keeps utilities around them', () => {
  for (const site of ['RADARS','FIGHTERS']) {
    const g = new THREE.Group();
    layIsland(g,site);
    const fixtures = {}, fixed = [];
    g.traverse(o=>{
      if (o.userData.fallbackFaces) fixed.push(o);
      if (o.isMesh || !o.userData.unrealAsset) return;
      const [x,z] = toIsland([o.position.x,o.position.z],SITES[site]);
      assert.equal(o.position.y,2.6);
      (fixtures[o.userData.unrealAsset]??=[]).push([Math.round(x),Math.round(z),o.scale.x]);
    });
    assert.deepEqual(fixtures.shelter_open,[[-253,-187,1],[-175,-187,1],[227,-187,1],[987,-87,1]]);
    assert.equal(fixtures.shelter_closed.length,14);
    assert.deepEqual(fixtures.reef_dome,[[690,-118,1],[752,-78,1]]);
    assert.deepEqual(fixtures.tower,[[372,-118,1]]);
    assert.equal(fixtures.farm_tank.filter(([,,scale])=>scale===1).length,6);
    assert.equal(fixtures.farm_tank.filter(([,,scale])=>scale===8/9).length,4);
    assert.equal(fixed.length,1);
    const [mesh]=fixed;
    const ranges = mesh.userData.fallbackFaces;
    assert.equal(ranges.length,34);
    ranges.forEach(([start,end],i)=>{
      assert(start<end && end<=mesh.geometry.index.count/3);
      if (i) assert(ranges[i-1][1]<=start);
    });
    const cells = nativeSections(mesh);
    const removed = ranges.reduce((n,[start,end])=>n+3*(end-start),0);
    assert.equal(cells.reduce((n,cell)=>n+cell.index.count,0)+removed,mesh.geometry.index.count);
    assert(cells.every(c=>c.sourceVertices.length<420000));
  }
});
