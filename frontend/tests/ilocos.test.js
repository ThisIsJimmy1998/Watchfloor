import {after,test} from 'node:test';
import assert from 'node:assert/strict';
import {ilocos,withCountries} from '../src/country-places.js';
import {buildTargetScene} from '../src/target-scenes.js';
import {plain,bars} from '../src/ilocos-coast.js';
import {lanes,lower,upper} from '../src/ilocos-town.js';
import {inside} from '../src/land-outlines.js';
import {mainlandOf} from '../src/world-ground.js';
import {toGeo} from '../src/world-frame.js';
import {world} from './helpers.js';

const scene=buildTargetScene(ilocos,false,{world});
const group=scene.group, ground=group.userData.ground;
after(()=>scene.dispose());

test('the shore, floodplain, towns and canyon form one continuous scenic district',()=>{
  for (const [x,z] of [[-4217,-850],[4702,3320],[13048,4334]]) {
    const at=toGeo(ilocos,x,z);
    assert.ok(withCountries(world,{at,free:at,extent:3200}).scenes.some(s=>s.pir===ilocos));
  }
  assert.deepEqual(scene.evidence,[]);
  assert.deepEqual(scene.hulls,[]);
  assert.ok(!world.pirs.some(p=>p.id===ilocos.id));
  assert.deepEqual(mainlandOf(ground).cut,[false,true,true,true]);
  assert.ok(group.getObjectByName('country lights').geometry.attributes.position.count>500);
  assert.equal(ground.sea[0].wfEstuary.value,2);
});

test('bars never join the mainland or cross an adjoining channel',()=>{
  assert.ok(bars.length>=30);
  for (const [i,bar] of bars.entries()) for (const [x,z] of bar) {
    assert.ok(!inside(plain,x,z),'land at '+x+','+z);
    for(let j=0;j<bars.length;j++) if (j!==i)
      assert.ok(!inside(bars[j],x,z),'bars '+i+' and '+j+' at '+x+','+z);
  }
});

test('the bridge crosses the main gravel channel and every other road stays on dry land',()=>{
  const [a,b]=upper.at(-1),[u,v]=lower[0];
  // Both ends are dry. The crossing passes two long gravel bars,
  // separating the main flow into three distinct channels.
  const profile=Array.from({length:101},(_,i)=>{
    const point=ground.chart.at(a+(u-a)*i/100,b+(v-b)*i/100);
    return point.shore>0 && point.depth>.1 ? 'w':'d';
  }).join('');
  assert.match(profile,/^d+w+d+w+d+w+d+$/);
  for(const path of [upper,lower,...lanes]) for(let j=1;j<path.length;j++) {
    const [x,z]=path[j-1],[p,q]=path[j], run=Math.hypot(p-x,q-z);
    const n=Math.ceil(run/8);
    for (let i=0;i<=n;i++) assert.ok(inside(plain,x+(p-x)*i/n,z+(q-z)*i/n));
  }
});

test('no submerged houses or waterfront trees along the valley',()=>{
  let n=0;
  group.traverse(mesh=>{
    if (!mesh.isMesh || !['valley village','woodland'].includes(mesh.name)) return;
    const p=mesh.geometry.attributes.position, m=mesh.instanceMatrix?.array;
    const count=m?mesh.count:p.count;
    for (let i=0;i<count;i++) {
      const x=m?m[16*i+12]:p.getX(i), z=m?m[16*i+14]:p.getZ(i);
      if(ground.chart.at(x,z).shore>0) assert.fail(mesh.name+' at '+x+','+z);
    }
    n+=count;
  });
  assert.ok(n>350000);
});

test('contoured gravel and the ridgeline span water level to the high slopes',()=>{
  for (const name of ['outwash','Ilocos folds']) {
    const g=group.getObjectByName(name).geometry;
    assert.ok(g.attributes.position.array.every(Number.isFinite));
    assert.ok(g.attributes.normal.array.every(Number.isFinite));
    g.computeBoundingBox();
    assert.ok(g.index.count>=800000);
    assert.ok(g.boundingBox.min.y<3);
    assert.ok(g.boundingBox.max.y>(name==='outwash'?.61:555));
  }
});


test('the mountain tributary, rolling banks and road form a continuous surface without inverted faces',()=>{
  const g=group.getObjectByName('headwaters').geometry;
  const {position:p,section}=g.attributes, index=g.index.array;
  assert.ok(index.length>95000 && section.count===p.count);
  let water=0, road=0;
  for(let i=0;i<p.count;i++) {
    if(section.getZ(i)===0) water++;
    if(section.getZ(i)===2) road++;
  }
  assert.ok(water>3000 && road>5000);
  for(let i=0;i<index.length;i+=3) {
    const a=index[i],b=index[i+1],c=index[i+2];
    const up=(p.getZ(b)-p.getZ(a))*(p.getX(c)-p.getX(a))-
      (p.getX(b)-p.getX(a))*(p.getZ(c)-p.getZ(a));
    assert.ok(up>1e-6,'inverted triangle at '+a);
  }
});

test('cars on the mountain road follow the switchbacks and climb the actual deck',()=>{
  const p=group.getObjectByName('headwaters').geometry.attributes.position;
  const road=[];
  for(let k=18;k<p.count;k+=26) road.push([p.getX(k),p.getZ(k),p.getY(k)]);
  let count=0;
  const check=(x,y,z)=>{
    let best=Infinity,level;
    for(let i=1;i<road.length;i++){
      const [a,b,h]=road[i-1], [u,v,k]=road[i];
      const dx=u-a,dz=v-b;
      const t=Math.min(1,Math.max(0,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
      const d=(x-a-t*dx)**2+(z-b-t*dz)**2;
      if(d<best){best=d;level=h+(k-h)*t;}
    }
    assert.ok(best<3.5**2,'vehicle on the pavement at '+x+', '+z);
    assert.ok(Math.abs(level-y)<.36,'vehicle level at '+x+', '+z);
    count++;
  };
  for(const t of [307,1188,11317]){
    scene.animate(t,{x:11870,z:-4920,radius:2780,pixel:.38});
    group.getObjectByName('passing traffic')?.traverseVisible(o=>{
      if(!o.isInstancedMesh || !/^passing (cars|vans|trucks)$/.test(o.name)) return;
      for(let i=0;i<o.count;i++){
        const a=o.instanceMatrix.array,k=16*i+12;
        check(a[k],a[k+1],a[k+2]);
      }
    });
  }
  scene.animate(0,null);
  assert.ok(count>32,'sample vehicles across multiple terrain heights');
});
