import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {portLife, portRoutes, portWalks} from '../src/yulin-life.js';
import {roadTraffic} from '../src/airfield-traffic.js';

const near = (a,b) => assert.ok(Math.abs(a-b)<1e-6, `${a} should be close to ${b}`);
const district = {x:0,z:0,pixel:.31,radius:4900};
const apron = (x,z) => x>-570 && x<390 && z>-492 && z<-252;

function fleet(east,offset=0) {
  const agents = [];
  const draw = roadTraffic(portRoutes(east,offset),(pose,id,kind)=>agents.push({...pose,id,kind}));
  return t => {
    agents.length=0;
    draw(t,district);
    assert.equal(agents.length,draw.count);
    return agents;
  };
}

test('the coastal road and the quayside have the same traffic in both harbour frames',()=>{
  const a=fleet(true), b=fleet(true,-1000);
  const walkers=offset=>portWalks(true,offset).flatMap(w=>w.people);
  const nearSide=walkers(0), farSide=walkers(-1000);
  function compare(l,r) {
    assert.equal(l.length,r.length);
    assert.ok(l.length>200);
    for(let i=0;i<l.length;i++) {
      const u=l[i],v=r[i];
      assert.equal(u.id,v.id);
      assert.equal(u.kind,v.kind);
      near(u.z,v.z+1000);
      for(const key of ['x','y','speed','yaw']) near(u[key],v[key]);
      assert.ok(!apron(u.x,u.z));
    }
  }
  for(const t of [-18531.04,0,16.77,84121.23]) {
    compare(a(t),b(t));
    compare(nearSide.map(p=>p.at(t)),farSide.map(p=>p.at(t)));
  }
});

test('vehicles stay separated through a whole departure interval and pedestrians skirt the open apron',()=>{
  for(const east of [false,true]) {
    const roads=portRoutes(east);
    assert.equal(new Set(roads.map(r=>r.seed)).size,roads.length);
    const period=roads[0].period, at=fleet(east);
    assert.ok(roads.every(r=>r.period===period));
    let gap=Infinity;
    for(let t=0;t<period;t+=.2) {
      const traffic=at(t);
      for(let i=0;i<traffic.length;i++) {
        const {x,y,z}=traffic[i];
        assert.ok(y>=3 && y<=4.21);
        if(east) assert.ok(!apron(x,z));
        for(let j=0;j<i;j++) {
          const b=traffic[j];
          gap=Math.min(gap,(x-b.x)**2+(z-b.z)**2);
        }
      }
    }
    assert.ok(Math.sqrt(gap)>2.55);
    for(const {path,people} of portWalks(east)) {
      const sides=people.map(p=>p.side);
      for(const side of [Math.min(...sides),Math.max(...sides)]) {
        for(let i=0;i<=path.length+1;i++) {
          const {x,y,z}=path.at(i,{},side);
          assert.ok(y>=3 && y<4.33);
          if(east) assert.ok(!apron(x,z));
        }
      }
    }
  }
});

test('harbour activity can rewind with other timed scenery and releases all moving buffers',()=>{
  const group=new THREE.Group(), view={x:220,z:-1590,pixel:.052,radius:250};
  const previous=[];
  group.userData.animate=t=>previous.push(t);
  portLife(group,true,-1000);
  const snapshot=()=>{
    const crew=[];
    group.traverseVisible(o=>{
      if(o.name==='ground crew')
        crew.push([...o.instanceMatrix.array.slice(0,o.count*16)]);
    });
    return crew;
  };
  group.userData.animate(0);
  assert.equal(group.children.length,0);
  group.userData.animate(600,view);
  const a=snapshot();
  assert.ok(a.length && group.getObjectByName('passing traffic')?.visible);
  group.userData.animate(619,view);
  assert.notDeepEqual(snapshot(),a);
  group.userData.animate(800,null);
  assert.deepEqual(snapshot(),[]);
  assert.equal(group.getObjectByName('passing traffic').visible,false);
  group.userData.animate(600,view);
  assert.deepEqual(snapshot(),a);
  assert.deepEqual(previous,[0,600,619,800,600]);

  let expected=0,disposed=0;
  group.traverse(o=>{
    if (!o.isInstancedMesh) return;
    expected++;
    o.addEventListener('dispose',()=>disposed++);
  });
  group.userData.disposeTraffic();
  assert.ok(expected>2);
  assert.equal(disposed,expected);
  assert.equal(group.children.length,0);
});
