import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {draft} from '../src/target-works.js';
import {berthYacht, excursionHall} from '../src/sanya-marina.js';
import {marketBoats, marketActivity, marketFittings} from '../src/sanya-market.js';
import {roadTraffic} from '../src/airfield-traffic.js';

test('the riverbanks mix end-on and side-on groups with room against the quay',()=>{
  const bank=[[0,0],[1000,0]];
  for(const side of [-1,1]) {
    let along=0,end=0,rafts=0;
    marketBoats(bank,side,(x,z,yaw,l,w,seed,point)=>{
      const depth=-z*side, projection=.5*(l*Math.abs(Math.sin(yaw))+w*Math.abs(Math.cos(yaw)));
      assert.ok(depth-projection>6);
      assert.ok(depth+projection<39);
      if(point.endOn) {
        end++;
        assert.ok(Math.abs(Math.sin(yaw))>.97);
      } else {
        along++;
        assert.ok(Math.abs(Math.cos(yaw))>.97);
      }
      if(point.prior)rafts++;
      else assert.ok(Math.abs(point.post[1]*side+2.874)<.01);
    });
    assert.ok(along>25 && end>25 && rafts>20);
  }
});

test('deck fittings need at most two instanced draws and follow a zoom and rewind',()=>{
  const root=new THREE.Group(),fleet=[];
  for(let i=0;i<100;i++)
    fleet.push({at:[(i-50)*6,0],open:i%2===0,l:13.45,w:4.13,yaw:Math.PI/2});
  marketFittings(root,fleet);
  root.updateMatrixWorld(true);
  assert.equal(root.children.length,2);
  function view(height,over) {
    const camera=new THREE.OrthographicCamera(-height,height,height/2,-height/2,1,10000);
    camera.position.set(over,320,0);
    camera.up.set(0,0,-1);
    camera.lookAt(over,0,0);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    const visible=[];
    for(const lod of root.children) {
      assert.ok(lod.isLOD);
      lod.update(camera);
      const [mesh]=lod.children;
      assert.ok(mesh.isInstancedMesh && mesh.geometry.index);
      assert.ok(mesh.geometry.index.count<3*4800);
      assert.ok(mesh.geometry.attributes.tone);
      for(let k=0;k<mesh.count;k++)visible.push(mesh.instanceMatrix.array[k*16+12]);
    }
    return visible.sort((a,b)=>a-b);
  }
  const first=view(62,0);
  assert.ok(first.length>=20 && first.length<28);
  assert.deepEqual(view(540,0),[]);
  assert.ok(view(62,210).every(x=>x>130));
  assert.deepEqual(view(62,0),first);
  root.traverse(m=>{if(m.isInstancedMesh){m.geometry.dispose();m.dispose();}});
});

test('street activity keeps to the painted service lanes and both sides of the stands',()=>{
  const market={roads:[],walks:[]};
  marketActivity(draft(),[[0,0],[510,0]],1,market);
  const read=[];
  const traffic=roadTraffic(market.roads,(pose,seed,kind)=>read.push([pose.x,pose.z,pose.y,seed,kind]));
  const observation={x:266,z:22,radius:700,pixel:.1};
  function at(t) {
    read.length=0;
    traffic(t,observation);
    return read.slice();
  }
  const start=at(1200);
  assert.ok(start.length>5 && start.some(p=>p.at(-1)==='van'));
  assert.notDeepEqual(at(1201),start);
  assert.deepEqual(at(1200),start);
  for(let time=0;time<=21;time+=.3) {
    for(const [x,z,y] of at(time)) {
      assert.ok(x>8 && x<502);
      assert.ok(z>23 && z<29);
      assert.ok(Math.abs(y-3.219)<.01);
    }
    for(const {people} of market.walks)for(const person of people) {
      const {x,z,y}=person.at(time);
      assert.ok(x>5 && x<504);
      assert.ok((z>1 && z<2)||(z>17 && z<20));
      assert.ok(Math.abs(y-3.19)<.01);
    }
  }
});

test('small craft, folded canvas and rigging stay in the allotted finger berth',()=>{
  let sailing=false,power=false;
  for(const side of [-1,1]) for(let seed=-7;seed<10;seed++) {
    const d=draft();
    berthYacht(d,0,0,side,seed);
    const geometry=d.kit.geometry();
    const p=geometry.attributes.position;
    assert.ok(p.count/3<1000);
    let height=0;
    for(let i=0;i<p.count;i++) {
      const u=side*p.getX(i),v=p.getZ(i),h=p.getY(i);
      assert.ok(u>.68 && u<16.3 && Math.abs(v)<3.3);
      assert.ok(h>-.5 && h<16);
      height=Math.max(height,h);
    }
    if(height>9)sailing=true;
    if(height<4)power=true;
    geometry.dispose();
  }
  assert.ok(sailing && power);
});

test('the passenger galleries clear the ticket kiosks, benches and canopy braces',()=>{
  const d=draft();
  excursionHall(d);
  const hall=new THREE.Mesh(d.kit.geometry(),new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));
  const ray=new THREE.Raycaster();
  ray.ray.direction.set(0,-1,0);
  const height=(x,z,y)=>{
    ray.ray.origin.set(x,y,z);
    return ray.intersectObject(hall)[0]?.point.y;
  };
  for (const [from,to,z] of [[-57,35,-162.63],[-55,36,-163.649],[-49,29,-149.712]]) {
    for(let x=from;x<=to;x+=.86) {
      for(const offset of [-.294,0,.294]) {
        const deck=height(x,z+offset,2.41);
        assert.ok(Math.abs(deck-.303)<.035,`passenger deck ${x},${z+offset} at ${deck}`);
      }
    }
  }
  for(let i=-4;i<=4;i++) {
    const crown=height(-10+i*9.6,-156.24,12);
    assert.ok(i%2===0 ? crown>8.22 && crown<8.96 : crown>6 && crown<6.56);
  }
  hall.geometry.dispose();
  hall.material.dispose();
});
