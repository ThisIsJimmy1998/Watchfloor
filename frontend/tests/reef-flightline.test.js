import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {draft, P} from '../src/target-works.js';
import {shelterRow, taxiEdges, apronMargins, fireAccess, helipadAccess} from '../src/reef-flightline.js';
import {streetGrid} from '../src/reef-works.js';

test('the helipad meets the service street on the west and has no drive into the blast fence', () => {
  const d = draft();
  helipadAccess(d);
  streetGrid(d);
  const mesh = new THREE.Mesh(d.kit.geometry());
  const down = new THREE.Vector3(0,-1,0);
  const surface = (x,z) => new THREE.Raycaster(new THREE.Vector3(x,3,z),down)
    .intersectObject(mesh)[0]?.point.y;
  for (const z of [-2,0,2]) {
    for (let x=-640; x<=-520; x++) {
      const y = surface(x,z);
      assert.ok(y > .04 && y < .18, `pavement gap or obstacle at ${x},${z}`);
    }
  }
  for (let x=-492; x<-433; x++) assert.equal(surface(x,10),undefined);
  mesh.geometry.dispose();
  mesh.material.dispose();
});

test('the fuel stand meets both drives without a wedge in the lane or over the slab', () => {
  const d = draft();
  streetGrid(d);
  d.plate(448,-262,60,22,P.concrete,.05);
  const mesh = new THREE.Mesh(d.kit.geometry());
  const ray = new THREE.Raycaster();
  ray.ray.direction.set(0,-1,0);
  const tone = mesh.geometry.attributes.tone;
  function probe(x,z,sar,ir) {
    ray.ray.origin.set(x,1,z);
    const [hit] = ray.intersectObject(mesh);
    assert.ok(hit && hit.face.normal.y > .99, 'broken surface at '+[x,z]);
    const i = hit.face.a;
    assert.ok(Math.abs(tone.getX(i)-sar)<1e-5 && Math.abs(tone.getY(i)-ir)<1e-5, 'wrong material at '+[x,z]);
    return hit.point.y;
  }
  // The road at x=418 is square. At x=478 it approaches diagonally,
  // crossing the slab edge at a different distance in each wheel track.
  for (let z=-265; z<=-259; z+=.25) {
    for (const x of [418.02,477.55,477.98])
      assert.ok(Math.abs(probe(x,z,P.concrete.sar,P.concrete.ir)-.05)<1e-5);
    assert.ok(Math.abs(probe(417.98,z,.13,.63)-.11)<1e-5);
    const start = probe(478.02,z,.13,.63), next = probe(478.45,z,.13,.63);
    assert.ok(start>=.05 && start<.051 && next>start && next<.07);
  }
  const slope = 35/108.7;
  for (const sign of [-1,1]) {
    const z = -261 - 3.3*slope + sign*3.8*Math.hypot(1,slope);
    assert.ok(Math.abs(probe(477.98,z,P.concrete.sar,P.concrete.ir)-.05)<1e-5);
    assert.ok(Math.abs(probe(478.02,z,.16,.6)-.05)<.001);
  }
  // The paving shader derives joints and tint from each part's skin.
  // The grade must end at the same texture coordinate the road starts on.
  const skin = mesh.geometry.attributes.skin;
  const dx = 1/Math.hypot(1,slope), dz = slope*dx;
  for (const v of [-3.8,0,3.8]) {
    function seam(u, end) {
      ray.ray.origin.set(481.3+dx*u-dz*v,1,-261+dz*u+dx*v);
      const {a,b,c} = ray.intersectObject(mesh)[0].face;
      return [end(skin.getX(a),skin.getX(b),skin.getX(c)),skin.getZ(a),skin.getW(a)];
    }
    assert.deepEqual(seam(-.02,Math.max),seam(.02,Math.min),'paving restart at '+v);
  }
  mesh.geometry.dispose();
  mesh.material.dispose();
});

test('turnoffs interrupt the edge paint on the corresponding side of the taxiway', () => {
  const d=draft(), links=[-1570,-700,-300,440,900,1370], exits=[-250,250,950,1250];
  taxiEdges(d,-1600,1400,75,links,exits);
  apronMargins(d);
  const mesh = new THREE.Mesh(d.kit.geometry());
  const down = new THREE.Vector3(0,-1,0);
  const hits = (x,z) => new THREE.Raycaster(new THREE.Vector3(x,3,z),down).intersectObject(mesh);
  for (const x of links) {
    assert.equal(hits(x,85.78).length,0);
    assert.ok(hits(x,64.22).length);
  }
  for (const x of exits) {
    assert.equal(hits(x,64.22).length,0);
    assert.equal(hits(x,52).length,0);
    assert.ok(hits(x,85.78).length);
  }
  assert.ok(hits(0,52).length && hits(1110,52).length);
  mesh.geometry.dispose();
  mesh.material.dispose();
});

test('open shelter doors have depth while closed doors remain at the apron edge', () => {
  const d=draft();
  shelterRow(d,0,-17,[1,4]);
  const mesh=new THREE.Mesh(d.kit.geometry());
  for(let i=0;i<6;i++) {
    const start=new THREE.Vector3((i-2.5)*26+.37,3,20);
    const [hit]=new THREE.Raycaster(start,new THREE.Vector3(0,0,-1)).intersectObject(mesh);
    assert.ok(i===1 || i===4 ? hit.point.z < -10 : Math.abs(hit.point.z)<.6);
  }
  mesh.geometry.dispose();
  mesh.material.dispose();
});

test('the grass shoulders flank both sides of the link without covering the paving', async () => {
  const {verges}=await import('../src/reef-works.js');
  const d=draft();
  verges(d,[-700,-300,440]);
  const mesh = new THREE.Mesh(d.kit.geometry());
  const down = new THREE.Vector3(0,-1,0);
  const onGrass = (x,z) => new THREE.Raycaster(new THREE.Vector3(x,1,z),down).intersectObject(mesh).length>0;
  for(const s of [-1,1]) {
    assert.ok(onGrass(-300+s*16,108));
    assert.ok(!onGrass(-300+s*13,108));
    for(let z=90;z<127;z++) {
      const halfWidth=11.5+Math.max(0,102.5-z,z-119);
      assert.ok(!onGrass(-300+s*(halfWidth-.25),z));
    }
  }
  mesh.geometry.dispose();
  mesh.material.dispose();
});

test('the fire station drive reaches the raised taxiway without a lip or a gap', () => {
  const d=draft();
  fireAccess(d,388,63.5,.3);
  const mesh=new THREE.Mesh(d.kit.geometry());
  for(const side of [-1,1]) {
    let last=.11;
    for(let z=16;z<63.5;z+=.19) {
      const origin=new THREE.Vector3(388+side*2,2,z);
      // Sample the pavement below raised paint and the stop bars.
      const hit=new THREE.Raycaster(origin,new THREE.Vector3(0,-1,0)).intersectObject(mesh).at(-1);
      assert.ok(hit && Math.abs(hit.point.y-last)<.016);
      last=hit.point.y;
    }
    assert.ok(Math.abs(last-.3)<.003);
  }
  mesh.geometry.dispose();
  mesh.material.dispose();
});

test('the dock drives slope down to the road and the waterfront stays clear of fixed loads', async () => {
  const {berthAccess}=await import('../src/reef-works.js');
  const d=draft();
  d.streetTree=()=>{};
  berthAccess(d,.4);
  const mesh = new THREE.Mesh(d.kit.geometry());
  const height = (x,z) => new THREE.Raycaster(
    new THREE.Vector3(x,20,z),new THREE.Vector3(0,-1,0)
  ).intersectObject(mesh)[0]?.point.y;
  for(const x of [820,1126]) {
    assert.ok(Math.abs(height(x+1,-237.9)-.48)<.01);
    assert.ok(Math.abs(height(x+1,-230.1)-.08)<.01);
  }
  for(let x=844;x<=1158;x+=2) {
    assert.equal(height(x,-262.7),undefined);
    for(const side of [-1,1]) assert.ok(height(x,-251+side*5.25)<.6);
  }
  mesh.geometry.dispose();
  mesh.material.dispose();
});

test('the two armoured mole heads leave the navigation channel open', async () => {
  const {moleHeads}=await import('../src/reef-works.js');
  const d=draft();
  moleHeads(d);
  const geometry=d.kit.geometry(), positions=geometry.attributes.position;
  let wet=0,crest=0;
  for(let i=0;i<positions.count;i++) {
    const x=positions.getX(i), z=positions.getZ(i), y=positions.getY(i);
    assert.ok(x<927 || x>1075);
    assert.ok(z<-369 && z>-403);
    if(y<-2.6) wet++;
    if(y>.85) crest++;
  }
  assert.ok(wet>150 && crest>100);
  geometry.dispose();
});

test('truck lanes carry through the gate onto the higher work site with no step', async () => {
  const {siteGate,haulAccess,serviceBends}=await import('../src/reef-spit.js');
  const d=draft();
  serviceBends(d,[[-40,119],[-40,101]],8,.116);
  d.in(0,0,0,()=>{haulAccess(d);siteGate(d);},.2);
  const mesh=new THREE.Mesh(d.kit.geometry());
  const down=new THREE.Vector3(0,-1,0);
  for (const x of [-43,-41,-39,-37]) {
    for (let i=0;i<=140;i++) {
      const z=95+i*.05;
      const [hit]=new THREE.Raycaster(new THREE.Vector3(x,5,z),down).intersectObject(mesh);
      assert.ok(hit,'gap at '+[x,z]);
      const y=.215-.099*Math.min(1,Math.max(0,(z-96)/5));
      assert.ok(Math.abs(hit.point.y-y)<.002,'step at '+[x,z,hit.point.y]);
    }
  }
  mesh.geometry.dispose();
  mesh.material.dispose();
});
