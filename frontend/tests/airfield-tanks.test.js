import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {draft} from '../src/target-works.js';
import {waterTower} from '../src/airfield-detail.js';
import {encodeMesh} from '../src/unreal-camera.js';
import {faces,points,finishes} from '../src/tower-hardware-mesh.js';

for (const h of [20, 22, 24, 26]) test(`the ${h} m tower has one closed tank and a raised vent`, t => {
  const tower = waterTower(new THREE.Group(), draft(), 0, 0, 0, h);
  t.after(() => tower.geometry.dispose());
  const p = tower.geometry.attributes.position;
  const {tankSkinVertices,steelworkStart}=tower.geometry.userData;
  assert.ok(tankSkinVertices/3<=2040,'keep the original shell budget');
  assert.equal((p.count-steelworkStart)/3,faces.length/4);
  assert.ok(p.count/3<=6500,'shell, sockets and full service assembly in a single draw');
  assert.ok(tower.castShadow && tower.receiveShadow);
  const edges = new Set(), heights = new Set();
  // The floor disc and revolved shell use different angular origins.
  // Weld to a tenth of a millimetre before comparing directed edges.
  const key = i => [p.getX(i),p.getY(i),p.getZ(i)].map(x => Math.round(x * 1e4)).join(',');
  for (let i = 0; i < tankSkinVertices; i += 3) {
    if (Math.min(p.getY(i),p.getY(i+1),p.getY(i+2)) < h) continue;
    for (let j = 0; j < 3; j++) {
      const from = key(i+j), to = key(i+(j+1)%3);
      assert.notEqual(from, to, 'collapsed edge');
      const edge = from + '/' + to;
      assert.ok(!edges.has(edge), 'duplicate face or folded seam');
      edges.add(edge);
      heights.add(p.getY(i+j));
    }
  }
  assert.equal(Math.max(...heights), h+10);
  assert.ok([...heights].some(y => y > h+9.5 && y < h+10));
  for (const edge of edges) {
    const [a,b] = edge.split('/');
    assert.ok(edges.has(b + '/' + a), 'open seam at ' + edge);
  }
});

for (const [u,v,h] of [[1010,560,20],[1150,-700,22],[1150,1950,24],[-1820,2500,26]]) {
  test('the '+h+' m reservoir keeps one service ladder through camera and range passes',t=>{
    const group=new THREE.Group();
    const tower=waterTower(group,draft(),3,u,v,h),g=tower.geometry;
    t.after(()=>g.dispose());
    assert.equal(group.children.length,1);
    assert.equal(tower.children.length,0);
    assert.ok(tower.userData.waterTower && tower.userData.apronLighting);
    assert.equal(g.index,null);
    const {position:p,normal:n,color,tone,tankHeight}=g.attributes;
    const {tankSkinVertices:skin,steelworkStart:start}=g.userData;
    const data=Buffer.from(encodeMesh(g,tower.material));
    assert.equal(data.readUInt32LE(4),p.count);
    assert.equal(data.length,12+24*p.count);
    const a=new THREE.Vector3(),b=a.clone(),c=a.clone(),up=a.clone();
    const edges=new Map(), inventory=new Set();
    let min=Infinity,max=-Infinity;
    for (let i=0;i<p.count;i+=3) {
      a.fromBufferAttribute(p,i);
      b.fromBufferAttribute(p,i+1);
      c.fromBufferAttribute(p,i+2);
      const normal=b.sub(a).cross(c.sub(a));
      assert.ok(normal.length()>1e-7,'no collapsed triangles at '+i);
      for (let j=0;j<3;j++) {
        const k=i+j,offset=12+k*24;
        assert.equal(tankHeight.getX(k),i<skin?h:0);
        assert.ok(normal.dot(up.fromBufferAttribute(n,k))>0,'front-face winding at '+i);
        assert.equal(data.readFloatLE(offset+4),p.getY(k));
        assert.equal(data[offset+15],Math.round(tone.getX(k)*255));
        assert.equal(data[offset+19],Math.round(tone.getY(k)*255));
        assert.equal(data.readUInt16LE(offset+22),0,'no terrain or emitter flags');
        if (i<start) continue;
        const f=(i-start)/3*4,mat=faces[f+3],id=faces[f+j];
        const next=faces[f+(j+1)%3];
        const key=id+'/'+next;
        assert.ok(!edges.has(key),'non-manifold or repeated steelwork');
        edges.set(key,next+'/'+id);
        inventory.add(mat);
        assert.equal(Math.round(color.getX(k)*255),finishes[5*mat]);
        assert.equal(data[offset+15],finishes[5*mat+3]);
        assert.equal(data[offset+19],finishes[5*mat+4]);
        const y=p.getY(k),r=Math.hypot(p.getX(k),p.getZ(k));
        assert.ok(r<11.55,'hardware stays within the 26 m site');
        assert.ok(Math.abs(r-Math.hypot(points[3*id],points[3*id+2])*.001)<.00001);
        min=Math.min(min,y);
        max=Math.max(max,y);
        if (points[id*3+1]>=19100)
          assert.ok(Math.abs(y-h-(points[id*3+1]-20000)/1000)<.00001,'no stretch in gallery');
      }
    }
    for (const reverse of edges.values()) assert.ok(edges.has(reverse),'open steel section');
    assert.equal(inventory.size,finishes.length/5);
    assert.ok(min<3 && min>2.97 && max>h+9.46 && max<h+9.5);
  });
}
