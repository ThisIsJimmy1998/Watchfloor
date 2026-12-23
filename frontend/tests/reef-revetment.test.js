import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {P, works} from '../src/target-works.js';

const group = new THREE.Group();
const west = works.pad(group,-150,-120,62,true);
const east = works.pad(group,130,-110,62,true);
const plain = works.pad(group,0,0,62,false);
const dome = works.dome(group,0,0);
group.updateMatrixWorld(true);

const ray = new THREE.Raycaster();
const near = (a,b) => assert.ok(Math.abs(a-b) < 1e-4, a + ' differs from ' + b);
function down(mesh,x,z) {
  ray.ray.origin.set(x,22,z);
  ray.ray.direction.set(0,-1,0);
  return ray.intersectObject(mesh);
}
function tone(mesh, hit, paint) {
  const t = mesh.geometry.attributes.tone;
  for (const i of [hit.face.a,hit.face.b,hit.face.c]) {
    near(t.getX(i),paint.sar);
    near(t.getY(i),paint.ir);
  }
}

test('The two revetted pads have one shared profile and four continuously descending toes', () => {
  assert.equal(west.geometry,east.geometry);
  assert.notEqual(west.geometry,plain.geometry);
  for (const pad of [west,east]) for (const side of [-38,38]) {
    for (const offset of [-3,-1,0,1,3]) {
      let previous = Infinity;
      for (let z=26; z<=38; z+=.25) {
        const x = pad.position.x+side+offset;
        const hits = down(pad,x,pad.position.z+z);
        const height = hits[0]?.point.y ?? 0;
        // A ray on a triangle edge may hit both incident faces at the
        // same elevation. A separate mound would give a second height.
        for (const hit of hits) near(hit.point.y,height);
        if (z <= 33) assert.ok(height>0);
        if (z === 26 && !offset) assert.ok(height>4);
        if (z === 38) near(height,0);
        assert.ok(height <= previous+1e-4, 'rising toe at '+[x,z,height,previous]);
        assert.ok(previous===Infinity || previous-height<.26, 'drop at '+[x,z]);
        if (hits.length) tone(pad,hits[0],P.earth);
        previous=height;
      }
    }
    assert.equal(down(plain,side,31).length,0);
    assert.equal(down(pad,pad.position.x+Math.sign(side)*26,pad.position.z+34).length,0);
  }
});

test('No open or doubled edges from the shoulders through the rounded ends', () => {
  const {position:p,normal} = west.geometry.attributes;
  const edges = new Map();
  for (let i=0; i<p.count; i+=3) {
    const tri = [i,i+1,i+2].map(j=>new THREE.Vector3().fromBufferAttribute(p,j));
    if (!tri.every(v=>Math.abs(v.x)>=32.49 && v.z>0)) continue;
    const face = new THREE.Triangle(...tri);
    assert.ok(face.getArea()>1e-5);
    for (let k=0; k<3; k++) {
      const a=tri[k], b=tri[(k+1)%3];
      if (Math.min(a.z,b.z)<25) continue;
      const n = new THREE.Vector3().fromBufferAttribute(normal,i+k);
      near(n.length(),1);
      assert.ok(face.getNormal(new THREE.Vector3()).dot(n)>0);
      const u=a.toArray().join(), v=b.toArray().join();
      const key=[u,v].sort().join('/');
      const signs=edges.get(key) ?? [];
      signs.push(u<v?1:-1);
      edges.set(key,signs);
    }
  }
  assert.ok(edges.size>50);
  for (const [edge,signs] of edges) {
    assert.equal(signs.length,2,edge);
    assert.equal(signs[0],-signs[1],edge);
  }
});

test('Weather cabin has a seated sill, south door and thin roof with the original sensor response', () => {
  for (const [x,z,y] of [[5.45,3,.68],[10.55,3,.68],[7.52,5.14,.7]]) {
    const plinth = down(dome,x,z).find(hit => hit.point.y < 1); // beneath the eaves
    near(plinth.point.y,y);
    const [floor] = down(plain,x,z);
    ray.ray.origin.set(x,0,z);
    ray.ray.direction.set(0,1,0);
    const [under] = ray.intersectObject(dome);
    assert.ok(under.point.y <= floor.point.y && floor.point.y < y);
  }
  const [roof] = down(dome,8,3);
  near(roof.point.y,3.32);
  tone(dome,roof,P.roofGrey);
  function front(x,y) {
    ray.ray.origin.set(x,y,7);
    ray.ray.direction.set(0,0,-1);
    return ray.intersectObject(dome)[0];
  }
  const wall=front(9.2,1.8),frame=front(6.86,1.8),leaf=front(7.52,1.8);
  near(wall.point.z,4.7);
  tone(dome,wall,P.white);
  tone(dome,leaf,P.white);
  assert.ok(frame.point.z>wall.point.z && leaf.point.z>frame.point.z);
  assert.ok(front(7.97,1.8).point.z>leaf.point.z);
  assert.ok(front(7.52,2.88).point.z>leaf.point.z);
  tone(dome,down(dome,4.55,2.4)[0],P.cable);
  near(down(dome,8,.4)[0].point.y,1.6);
});

test('Optical wear follows the berm over the crest without seams or a thermal stripe', () => {
  const {position:p,color,tone:t} = west.geometry.attributes;
  for (const side of [-1,1]) {
    const samples = new Map(), crest = new Set(), toe = new Set();
    for (let i=0; i<p.count; i++) {
      const v = new THREE.Vector3().fromBufferAttribute(p,i);
      if (v.x*side <= 32.5 || v.z < 27) continue;
      const key = v.toArray().join(), rgb = new THREE.Vector3().fromBufferAttribute(color,i);
      if (samples.has(key)) assert.deepEqual(rgb,samples.get(key));
      samples.set(key,rgb);
      near(t.getX(i),P.earth.sar);
      near(t.getY(i),P.earth.ir);
      (v.y===0 ? toe : crest).add(rgb.x);
    }
    assert.ok(toe.size>10 && crest.size>10);
    assert.ok(Math.max(...toe)<Math.min(...crest));
  }
});
