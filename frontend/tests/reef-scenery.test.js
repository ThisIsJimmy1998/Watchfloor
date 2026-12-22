import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildReefScene} from '../src/scenes-reefs.js';
import {strandedHull} from '../src/reef-hulks.js';

const far = {key:'REEF_FIERY', reef:'FIERY', extent_m:26000};
const atoll = {key:'REEF_SCARBOROUGH', reef:'SCARBOROUGH', extent_m:22000};
const named = (scene,name) => {
  const matches = [];
  scene.group.traverse(mesh => { if (mesh.name === name) matches.push(mesh); });
  return matches;
};

test('each reef retains its scenery with an empty scenario and leaves the local ground to a host', () => {
  for (const [place,keys] of [[far,['RADARS','FIGHTERS']],[atoll,['DREDGE','MILITIA']]]) {
    const standing = buildReefScene(place,{pirs:[]});
    assert.deepEqual(standing.evidence,[]);
    assert.equal(named(standing,'sea').length,1);
    assert.ok(named(standing,'land').length > 0);
    if (place === atoll) {
      const rocks = named(standing,'shore outcrops');
      assert.ok(rocks.length && rocks.every(mesh => mesh.isInstancedMesh));
      let released = 0;
      for (const mesh of rocks) mesh.addEventListener('dispose',()=>released++);
      standing.dispose();
      assert.equal(released,rocks.length);
    } else {
      const view={x:0,z:0,radius:4550,pixel:.21};
      const craft=standing.group.children.filter(o=>o.userData?.L>0);
      assert.deepEqual(craft.map(o=>o.userData.kind),['tug','barge','workboat']);
      standing.animate(123,view);
      for (const name of ['foot traffic','passing traffic','ground crew'])
        assert.ok(named(standing,name).some(o=>o.visible),name);
      const origins=craft.map(o=>o.position.toArray());
      standing.animate(153);
      for (const name of ['foot traffic','passing traffic'])
        assert.ok(named(standing,name).every(o=>!o.visible));
      for (const [i,o] of craft.entries()) {
        const [x,y,z]=origins[i];
        assert.ok(Math.abs(y)<.03 && o.position.y!==y);
        assert.equal(o.position.x,x);
        assert.equal(o.position.z,z);
        assert.ok(Math.abs(o.rotation.z*o.userData.L)<.035);
        assert.ok(Math.abs(o.rotation.x*o.userData.B)<.047);
      }
      standing.animate(123,view);
      assert.deepEqual(craft.map(o=>o.position.toArray()),origins);
      standing.dispose();
      for (const name of ['foot traffic','passing traffic']) assert.equal(named(standing,name).length,0);
    }
    for (const key of keys) {
      const extra = buildReefScene(place,{pirs:[{key}]});
      assert.equal(named(extra,'sea').length,0);
      assert.equal(named(extra,'land').length,0);
      assert.equal(named(extra,'shore outcrops').length,0);
      assert.equal(named(extra,'stranded hull').length,place===atoll ? 3 : 0);
      // the far reef is a chart of the water that the world's sea reads, not a sheet laid over it
      if (place===far) assert.ok(extra.group.userData.ground.chart.at(7000,-9000).reef!==undefined && extra.group.userData.ground.lands.length===0);
      extra.animate(123,{x:0,z:0,radius:4550,pixel:.21});
      for (const name of ['foot traffic','passing traffic']) assert.equal(named(extra,name).length,0);
      extra.dispose();
    }
  }
});

test('the shallow apron fades into the same blue lagoon in both shore windows and the wide atoll', () => {
  const scene = buildReefScene(atoll,{pirs:[]});
  const {bed,box,inset} = scene.group.userData.ground.chart;
  // Sample the same metres in the wide texture and a window of the
  // two-up inset. The taper must approach both limits without seams.
  function alpha(texture, [left,top,w,h], x, z, slot=0, count=1) {
    const {width,height,data} = texture.image;
    const i = Math.floor(((x-left)/w+slot)*width/count);
    const j = Math.floor((z-top)*height/h);
    return data[(width*j+i)*4+3];
  }
  // (the inner side of the southern rim, clear of the swept cut, and the south-western corner behind MILITIA)
  for (const [slot,x,from,to] of [[0,-1300,-900,250],[1,-9900,-2900,-1500]]) {
    const values = [];
    for (let z = from; z<=to; z+=25) {
      const wide = alpha(bed,box,x,z);
      const close = alpha(inset.bed,inset.boxes[slot],x,z,slot,2);
      // (a cell of the wide chart is thirty metres and more: it must read what the window reads somewhere in that cell)
      const about = [-36,-18,0,18,36].flatMap(a=>[-36,-18,0,18,36].map(b=>alpha(inset.bed,inset.boxes[slot],x+a,z+b,slot,2)));
      assert.ok(wide>=Math.min(...about)-8 && wide<=Math.max(...about)+8,`${wide} and ${close} at ${x}, ${z}`);
      values.push(close);
    }
    if (slot===0) assert.ok(values[0]<20 && values.at(-1)>235);
    for (let i=1;i<values.length;i++) assert.ok(Math.abs(values[i]-values[i-1])<110,'no seam in the bed');
  }
  scene.dispose();
});

test('the far reef is the surveyed one: two shoals awash, coral ground between them and the island, a deep lagoon', () => {
  const scene = buildReefScene(far), {chart} = scene.group.userData.ground;
  const at = (x,z) => chart.at(x-37,z+141);
  // Fiery Cross Reef Center, the small northern patch, and the ground north-east of the island
  for (const [x,z,most] of [[9860,-11340,2],[14360,-12670,6],[4100,-5580,14]]) { const c=at(x,z); assert.ok(c.depth<most && c.reef>.7,`${x}, ${z}: ${c.depth}`); }
  assert.ok(at(8600,-8640).depth>24 && at(-2000,-9000).depth>60,'the lagoon and the open sea');
  scene.dispose();
});

test('the three stranded civilian hulls keep their dimensions and sit partly submerged', () => {
  const p = new THREE.Vector3(), a = p.clone(), b = p.clone(), normal = p.clone();
  for (const [l,w,list] of [[48,9,.18],[72,12,.12],[34,7,.25]]) {
    const mesh = strandedHull(l,w,list), g = mesh.geometry;
    assert.equal(mesh.name,'stranded hull');
    assert.equal(g.userData.shared,false);
    const {position,normal:n,deckLight} = g.attributes;
    assert.equal(deckLight.count,position.count);
    const box = new THREE.Box3().setFromBufferAttribute(position);
    assert.ok(Math.abs(box.min.x+l/2)<.05 && Math.abs(box.max.x-l/2)<.05);
    assert.ok(Math.abs(box.max.z-box.min.z-w)<.31);
    assert.ok(box.min.y<-.65 && box.max.y>8 && box.max.y<10.5);
    const index = g.index.array;
    assert.ok(index.length/3<=9400);
    for (let j=0;j<index.length;j+=3) {
      p.fromBufferAttribute(position,index[j]);
      a.fromBufferAttribute(position,index[j+1]).sub(p);
      b.fromBufferAttribute(position,index[j+2]).sub(p);
      normal.fromBufferAttribute(n,index[j]);
      assert.ok(normal.dot(a.cross(b).normalize())>.5);
    }
    g.dispose();
  }
});
