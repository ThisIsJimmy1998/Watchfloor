import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {portLife, portRoutes, portWalks} from '../src/yulin-life.js';
import {eastSite,westSite,STANDS} from '../src/yulin-plan.js';
import {roadTraffic} from '../src/airfield-traffic.js';

const near = (a,b) => assert.ok(Math.abs(a-b)<1e-6, `${a} should be close to ${b}`);
const district = {x:0,z:0,pixel:.31,radius:4900};
// The yard's lanes on the real harbour, from the two scenes that draw it; `apron` is its staging ground, in the yard's own metres.
const points={0:STANDS.AMPHIB.point,1:STANDS.SORTIE.point}, sites=[eastSite(points[0]),eastSite(points[1])], west=westSite(STANDS.SUBS.point);
const shift=[points[0][0]-points[1][0],points[0][1]-points[1][1]];
const apron = (x,z) => { const p=sites[0].undo(x,z); return p?.name==='lanes' && p.x>-570 && p.x<390 && p.z>-481 && p.z<-405; };

function fleet(east,site=east?sites[0]:west) {
  const agents = [];
  const draw = roadTraffic(portRoutes(east,site),(pose,id,kind)=>agents.push({...pose,id,kind}));
  return t => {
    agents.length=0;
    draw(t,district);
    assert.equal(agents.length,draw.count);
    return agents;
  };
}

test('the coastal road and the quayside have the same traffic in both harbour frames',()=>{
  const a=fleet(true), b=fleet(true,sites[1]);
  const walkers=i=>portWalks(true,sites[i]).flatMap(w=>w.people);
  const nearSide=walkers(0), farSide=walkers(1);
  function compare(l,r) {
    assert.equal(l.length,r.length);
    assert.ok(l.length>140);
    for(let i=0;i<l.length;i++) {
      const u=l[i],v=r[i];
      assert.equal(u.id,v.id);
      assert.equal(u.kind,v.kind);
      near(u.x+shift[0],v.x);
      near(u.z+shift[1],v.z);
      for(const key of ['y','speed','yaw']) near(u[key],v[key]);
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
    const roads=portRoutes(east,east?sites[0]:west);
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
    for(const {path,people} of portWalks(east,east?sites[0]:west)) {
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
  const group=new THREE.Group(), at=sites[1].point(220,-590), view={x:at[0],z:at[1],pixel:.052,radius:250};
  const previous=[];
  group.userData.animate=t=>previous.push(t);
  portLife(group,true,sites[1]);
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
