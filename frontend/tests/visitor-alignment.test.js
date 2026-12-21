import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {world} from './helpers.js';
import {trafficAt} from '../src/blue-traffic.js';
import {trafficAircraft} from '../src/traffic-aircraft.js';

const transports=['C17','E3','KC130'];

function pose(a,phase,pitch,agl=0,gear=1) {
  a.group.rotation.z=THREE.MathUtils.degToRad(pitch);
  a.update({phase,pitch,agl,gear,ground:agl===0,speed:55},100);
  a.group.updateMatrixWorld(true);
}

// Check the actual tyre vertices separately. Taking the minimum over a
// whole leg can miss a lifted front axle or a recessed centre wheel.
function clearances(a,leg) {
  const part=a.gear.children[leg].children[0], p=part.geometry.attributes.position;
  const vertex=new THREE.Vector3();
  return a.model.gear[leg].tyres.map(([x,z,r])=>{
    let low=Infinity;
    for (let i=0;i<p.count;i++) {
      if (p.getY(i)>r*.3 || Math.abs(p.getZ(i)-z)>r*.4 || Math.abs(p.getX(i)-x)>r) continue;
      vertex.fromBufferAttribute(p,i).applyMatrix4(part.matrixWorld);
      low=Math.min(low,vertex.y);
    }
    return low;
  });
}

for (const type of transports) test(type+' carries both main axles through rotation and touchdown',()=>{
  const a=trafficAircraft(type);
  try {
    for (const [phase,pitch] of [['taxi',0],['roll',5],['roll',8],['rollout',4],['rollout',1],['taxi-in',0]]) {
      pose(a,phase,pitch);
      for (const leg of [1,2]) for (const gap of clearances(a,leg))
        assert.ok(Math.abs(gap)<1e-6,phase+' '+pitch+' degrees, tyre gap '+gap);
      for (const gap of clearances(a,0)) assert.ok(pitch ? gap>.1 : Math.abs(gap)<1e-6);
    }
  } finally { a.dispose(); }
});

test('tandem gear releases continuously in the air and rewinds independently of shared geometry',()=>{
  for (const type of transports) {
    const a=trafficAircraft(type), peer=trafficAircraft(type);
    try {
      const leg=a.gear.children[1].children[0], other=peer.gear.children[1].children[0];
      assert.equal(leg.geometry,other.geometry);
      pose(peer,'parked',0);
      pose(a,'roll',8);
      const loaded=leg.matrixWorld.clone();
      pose(a,'climb',8,.001);
      assert.ok(leg.matrixWorld.elements.every((v,i)=>Math.abs(v-loaded.elements[i])<1e-5));
      pose(a,'climb',8,5);
      const gaps=clearances(a,1);
      assert.ok(gaps.at(-1)-gaps[0]>.18);
      pose(a,'climb',8,25,0);
      pose(a,'final',4,.001);
      assert.ok(clearances(a,1).every(g=>Math.abs(g)<1e-5));
      pose(a,'roll',8);
      assert.deepEqual(leg.matrixWorld,loaded);
      assert.ok(clearances(peer,1).every(g=>Math.abs(g)<1e-6));
    } finally { a.dispose(); peer.dispose(); }
  }
});

test('visitor joints stay seated and replay exactly across scheduled touchdown and liftoff',()=>{
  const material=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
  const ray=new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(0,-1,0));
  try {
    for (const type of transports) {
      const a=trafficAircraft(type), body=a.group.getObjectByName('airframe');
      let down,lift;
      for (let t=0;t<9000 && lift==null;t+=15) {
        const visitor=trafficAt(world,null,t,'BASA').find(v=>v.type===type);
        if (visitor?.movement.down!=null) down=visitor.movement.down;
        if (down!=null && visitor?.movement.lift!=null) lift=visitor.movement.lift;
      }
      assert.ok(lift>down);
      function sample(t) {
        const v=trafficAt(world,null,t,'BASA').find(v=>v.type===type);
        a.group.rotation.z=THREE.MathUtils.degToRad(v.pitch);
        a.update(v,t);
        a.group.updateMatrixWorld(true);
        return a.gear.children.map(joint=>joint.children[0].matrixWorld.clone());
      }
      try {
        for (const t of [down,lift]) {
          const before=sample(t-.0001), after=sample(t+.0001);
          for (const [j,m] of before.entries())
            assert.ok(m.elements.every((v,i)=>Math.abs(v-after[j].elements[i])<1e-6));
          assert.deepEqual(sample(t-.0001),before);
        }
        for (const t of [down,down+5,lift,lift+.35,lift+.75]) {
          const joints=sample(t);
          const shell=new THREE.Mesh(body.geometry,material);
          shell.matrixWorld.copy(body.matrixWorld);
          assert.ok(new THREE.Box3().setFromObject(body,true).min.y>.35,type);
          for (const [i,{geometry,tyres,pivot}] of a.model.gear.entries()) {
            // Probe the aft edge of the door and the top of each strut
            // against the deformed wing and fuselage, on both sides.
            const p=geometry.attributes.position, corner=new THREE.Vector3(Infinity,0,0);
            for (let k=0;k<p.count;k++) {
              if (p.getX(k)<corner.x || (p.getX(k)===corner.x && p.getY(k)>corner.y))
                corner.fromBufferAttribute(p,k);
            }
            const points=[corner];
            for (const x of new Set(tyres.map(tr=>tr[0])))
              points.push(new THREE.Vector3(x+.11,pivot[1],pivot[2]));
            for (const point of points) {
              point.applyMatrix4(joints[i]);
              ray.ray.origin.set(point.x,22,point.z);
              const hits=ray.intersectObject(shell,false);
              assert.ok(hits.length>=2 && hits[0].point.y-point.y>.05 && point.y-hits.at(-1).point.y>.02,
                type+' joint '+i+' at '+t);
            }
          }
          if (a.model.hubs) {
            const rotors=a.group.children.filter(o=>o.geometry===a.model.prop);
            assert.equal(rotors.length,4);
            for (const rotor of rotors) assert.ok(new THREE.Box3().setFromObject(rotor,true).min.y>2.6);
          }
        }
      } finally { a.dispose(); }
    }
  } finally { material.dispose(); }
});
