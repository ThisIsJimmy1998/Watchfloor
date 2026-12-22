import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {world} from './helpers.js';
import {nightLight} from '../src/night-light.js';
import {worldSea} from '../src/target-water.js';
import {banks} from '../src/bank-places.js';
import {countriesInView} from '../src/country-places.js';
import {buildTargetScene} from '../src/target-scenes.js';
import {CAY,ROCKS,GARDENS,GROVE,SCRUB} from '../src/bank-layout.js';

// The ground paints its textures on a canvas. Nothing here looks at a texture, so a canvas that accepts every call will do.
const anything = () => new Proxy(function () {}, {get: (t, k) => k === Symbol.toPrimitive ? () => 0 : anything(), apply: () => anything(), construct: () => anything(), set: () => true});
const pixels = (w, h) => ({width: w, height: h, data: new Uint8ClampedArray(Math.max(4, w * h * 4))});
globalThis.document ??= {createElement: () => ({width: 0, height: 0, style: {}, addEventListener() {}, toDataURL: () => '',
  getContext: () => new Proxy({createImageData: (w, h) => pixels(w?.width ?? w, w?.height ?? h), getImageData: (x, y, w, h) => pixels(w, h), putImageData() {}},
    {get: (t, k) => k in t ? t[k] : anything(), set: () => true})})};


function scenery(key, run) {
  const place = banks.find(p => p.bank === key);
  assert.ok(place);
  const scene = buildTargetScene(place,false,{world});
  try {
    assert.equal(scene.group.name,place.key);
    assert.deepEqual(scene.evidence,[]);
    assert.deepEqual(scene.hulls,[]);
    run(scene.group.userData.ground,scene,place);
  } finally { scene.dispose(); }
}

test('the two banks stand on their own in any exercise', () => {
  assert.equal(banks.length,2);
  for (const place of banks) {
    for (const w of [world,{...world,pirs:[]}]) {
      assert.ok(countriesInView(w,{at:place,orbital:true,extent:2700}).includes(place));
    }
    assert.ok(!world.pirs.some(p=>p.key===place.key));
  }
});

test('Loaita has its own sandy spit, raised grove, lee-side beach and outer patch reef', () => {
  scenery('LOAITA',({heightAt:h,chart,lands})=>{
    assert.equal(lands.length,1);
    assert.equal(h(3,-112),2.3);
    assert.equal(h(22,90),2.3);
    assert.equal(h(-132,-45),0);
    assert.ok(chart.at(-132,-45).depth < 3);
    assert.ok(chart.at(3500,-2510).depth < 1);
    assert.ok(chart.at(0,0).shore < -40);
    assert.ok(GROVE.at(0,-4).canopy > .63);
    assert.ok(GROVE.at(-89,-116).canopy < .06);
    assert.ok(GROVE.at(58,22).soil > .62);
    assert.equal(GROVE.at(-150,0),null);
  });
});

test('North Danger has a sheltered, open small-boat basin and a second cay across the lagoon', () => {
  scenery('NORTH-DANGER',({heightAt:h,chart,lands})=>{
    assert.equal(lands.length,8);
    // A pair of low sandy pockets runs below the higher seawall.
    for (const [x,z] of [[-156,186],[104,107]]) {
      assert.equal(h(x,z),1.23);
      assert.ok(chart.at(x,z).shore < -4);
    }
    assert.equal(h(54,-40),2.85);
    assert.equal(h(...CAY),2.3);
    assert.equal(h(-128,-125),0);
    for (const [a,b,c,d] of [[-346,-273,-196,-157],[-196,-157,-121,-102]]) {
      for (let t=0;t<=1;t+=.01) {
        const x=a+(c-a)*t, z=b+(d-b)*t;
        assert.equal(h(x,z),0,'open water past the breakwaters');
        const water = chart.at(x,z);
        assert.ok(water.shore > 18,'chart agrees with the harbour mouth');
        assert.ok(water.depth > 3,'no surf stripe across the entrance');
      }
    }
    assert.ok(chart.at(-128,-125).depth > 4);
    assert.ok(chart.at(2400,1520).depth > 20);
    assert.ok(h(ROCKS[0]-25,ROCKS[1]-58)>2);
    assert.ok(h(ROCKS[0]+20,ROCKS[1]+46)>2);
    assert.equal(h(...ROCKS),0,'the crossing stands over water');
    assert.ok(GARDENS.at(15,-36).turf > .51);
    assert.ok(SCRUB.at(80,-92).soil > .7);
    assert.ok(SCRUB.at(-120,33).turf > .5);
  });
});

test('coastal textures, moving deck lights and foliage release with the scenery', () => {
  const disposals = new Set();
  let maps=0, instances=0, deckPaints=0;
  scenery('NORTH-DANGER',({lands},scene)=>{
    for (const {mesh} of lands) {
      if (!mesh.material.customProgramCacheKey().startsWith('wf-island-cover')) continue;
      const {vertexShader,fragmentShader} = THREE.ShaderLib.standard;
      const shader={uniforms:{},vertexShader,fragmentShader};
      mesh.material.onBeforeCompile(shader);
      const texture=shader.uniforms.wfAtoll.value;
      assert.equal(texture.image.width,256);
      assert.equal(texture.image.height,256);
      texture.addEventListener('dispose',()=>disposals.add(texture));
      maps++;
    }
    for (const boat of scene.group.children.filter(o=>o.name==='market launch')) {
      const paint=boat.children[0].material;
      const {vertexShader,fragmentShader}=THREE.ShaderLib.standard;
      const shader={uniforms:{},vertexShader,fragmentShader};
      paint.onBeforeCompile(shader);
      const [aft,forward]=shader.uniforms.wfBoatLamps.value;
      assert.equal(shader.uniforms.wfPaneNight,nightLight);
      assert.ok(aft.x<0 && forward.x>0 && aft.y>2 && forward.y>2);
      paint.addEventListener('dispose',()=>disposals.add(paint));
      deckPaints++;
    }
    scene.group.traverse(o=>{
      if (!o.isInstancedMesh) return;
      o.addEventListener('dispose',()=>disposals.add(o));
      instances++;
    });
  });
  assert.equal(maps,2);
  assert.ok(instances>=6);
  assert.equal(deckPaints,2);
  assert.equal(disposals.size,instances+maps+deckPaints);
});

test('walkers stay on the sandy tracks, pause at the end and return on rewind', () => {
  for (const [key,[x,z]] of [['LOAITA',[0,0]], ['NORTH-DANGER',CAY]]) {
    const released=[];
    scenery(key,({heightAt},scene)=>{
      const get=()=>scene.group.getObjectByName('street activity');
      const far={x,z,radius:430,pixel:4};
      const near={...far,pixel:.08};
      scene.animate(14400,far);
      assert.equal(get(),undefined);
      function frame(t) {
        scene.animate(t,near);
        const list=get().children.filter(o=>o.visible);
        assert.equal(list.length,3);
        return list.map(({position:p})=>{
          assert.equal(heightAt(p.x,p.z),2.3);
          assert.ok(Math.abs(p.y-2.328)<.005);
          assert.ok(Math.abs(p.x-x)<165 && Math.abs(p.z-z)<175);
          return p.toArray();
        });
      }
      const a=frame(14400);
      assert.notDeepEqual(frame(14412),a);
      for (let j=0;j<360;j+=4) frame(14400+j);
      assert.deepEqual(frame(14400),a);
      for (const mesh of get().children) mesh.addEventListener('dispose',()=>released.push(mesh));
      scene.animate(14424,null);
      assert.equal(get().visible,false);
      assert.equal(scene.evidence.length,0);
    });
    assert.equal(released.length,3);
  }
});

test('the tracks, cottages and terraces have fixed lanterns at their local elevations', () => {
  for (const [key,[x,z]] of [['LOAITA',[0,0]], ['NORTH-DANGER',CAY]]) {
    scenery(key,({heightAt},scene)=>{
      const lamps=scene.group.getObjectByName('harbour lamps').geometry.attributes;
      const p=lamps.position;
      let houses=0,edges=0;
      for (let i=0;i<p.count;i++) {
        const u=p.getX(i),v=p.getZ(i);
        if (Math.hypot(u-x,v-z)>315) continue;
        assert.equal(heightAt(u,v),2.3);
        const h=p.getY(i)-2.3;
        assert.ok(h>.2);
        if (h>2) houses++;
        if (h<.5) edges++;
        assert.ok(lamps.wfPulse.getY(i)>.5);
      }
      assert.ok(houses>=10);
      assert.equal(edges,4);
    });
  }
});

test('the third bank is charted in an overview without displacing close detail or adding a sampler', () => {
  const sea=worldSea({}), u=sea.uniforms;
  const second={x:37300,z:26700}, outer={x:26240,z:-54500};
  try {
    scenery('LOAITA',({chart:c})=>scenery('NORTH-DANGER',ground=>{
      const neighbour={...outer,ground}, q=ground.chart;
      u.wfChartB.value=c.chart;
      u.wfBedB.value=c.bed;
      u.wfUseB.value=1;
      u.wfChartBoxB.value.set(c.box[0]+second.x,c.box[1]+second.z,c.box[2],c.box[3]);
      function render(scene,aim,size) {
        sea.outerChart(scene,aim,size);
        sea.mesh.onBeforeRender();
      }
      const middle={x:17100,z:-9020};
      render(neighbour,middle,195000);
      assert.deepEqual(u.wfChartBoxC.value.toArray(),[q.box[0]+outer.x,q.box[1]+outer.z,q.box[2],q.box[3]]);
      assert.equal(u.wfInsetB.value,q.chart);
      assert.equal(u.wfInsetBedB.value,q.bed);
      assert.ok(u.wfInsetBoxB.value.every(b=>!b.z));
      assert.equal(u.wfChartB.value,c.chart);
      assert.equal(u.wfBedB.value,c.bed);
      assert.equal(u.wfChartC,undefined);
      for (const [aim,size] of [[middle,7600],[second,195000]]) {
        render(neighbour,aim,size);
        assert.equal(u.wfChartBoxC.value.z,0);
        assert.equal(u.wfInsetB.value,c.inset.chart);
        assert.equal(u.wfInsetBedB.value,c.inset.bed);
        assert.ok(u.wfInsetBoxB.value.every(b=>b.z>0));
      }
      // Leave two detailed charts directly for open water. The uniforms must
      // release both texture pairs before the old scenery can be disposed.
      u.wfChart.value=q.chart;
      u.wfBed.value=q.bed;
      u.wfChartBox.value.set(...q.box);
      render(undefined,middle,7600);
      assert.equal(u.wfInset.value,q.inset.chart);
      assert.equal(u.wfInsetBed.value,q.inset.bed);
      assert.equal(u.wfInsetB.value,c.inset.chart);
      u.wfChart.value=sea.open.chart;
      u.wfBed.value=sea.open.bed;
      u.wfChartB.value=sea.open.chart;
      u.wfBedB.value=sea.open.bed;
      u.wfUseB.value=0;
      render(undefined,middle,7600);
      for (const slot of ['', 'B']) {
        assert.ok(u['wfInsetBox'+slot].value.every(b=>!b.z));
        assert.ok(u['wfInset'+slot].value===sea.open.chart, 'stale shoreline '+slot);
        assert.ok(u['wfInsetBed'+slot].value===sea.open.bed, 'stale seabed '+slot);
      }
      u.wfChartB.value=c.chart;
      u.wfBedB.value=c.bed;
      u.wfUseB.value=1;
      render(neighbour,middle,195000);
      u.wfChartB.value=sea.open.chart;
      u.wfBedB.value=sea.open.bed;
      u.wfUseB.value=0;
      render(undefined,middle,195000);
      assert.equal(u.wfChartBoxC.value.z,0);
      assert.equal(u.wfInsetB.value,sea.open.chart);
      assert.equal(u.wfInsetBedB.value,sea.open.bed);
    }));
  } finally {
    sea.mesh.material.dispose();
    sea.mesh.geometry.dispose();
  }
});

test('the boardwalk ties the two rocky platforms together above the water', () => {
  scenery('NORTH-DANGER',({heightAt,chart},scene)=>{
    const [x,z]=ROCKS;
    const sight={x,z,radius:151,pixel:.07};
    const g=scene.group;
    scene.animate(14000,sight);
    g.updateMatrixWorld(true);
    const ray=new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(0,-1,0));
    const surfaces=g.children.filter(o=>o.name==='works').map(o=>o.children[0]);
    let land=false,water=false;
    for (let i=0;i<180;i+=3) {
      scene.animate(14000+i,sight);
      const who=g.getObjectByName('street activity').children.filter(o=>o.visible);
      assert.equal(who.length,1);
      const p=who[0].position;
      ray.ray.origin.set(p.x,12,p.z);
      const [hit]=ray.intersectObjects(surfaces,false);
      assert.ok(hit && Math.abs(hit.point.y-p.y)<.06,'feet stay on the planking');
      if (heightAt(p.x,p.z)>2) land=true;
      if (heightAt(p.x,p.z)===0) water=true;
    }
    assert.ok(land && water);
    const lights=g.getObjectByName('harbour lamps').geometry.attributes;
    assert.ok(Array.from({length:lights.position.count},(_,i)=>i).some(i=>
      Math.hypot(lights.position.getX(i)-x,lights.position.getZ(i)-z)<101 &&
      lights.position.getY(i)>15 && lights.wfPulse.getY(i)===2));
    // the real reefs: South Reef's flat round the platforms and North Reef's, and the deep lagoon between
    assert.ok(chart.at(-3000,4000).depth<3);
    assert.ok(chart.at(1000,4000).depth>20);
    assert.ok(chart.at(6445,-3514).depth<4);
  });
});

test('small fishing boats ride their moorings and repeat the same pose in a replay', () => {
  for (const [key,n] of [['LOAITA',1],['NORTH-DANGER',4]]) {
    scenery(key,({heightAt,chart},scene)=>{
      const boats=scene.group.children.filter(o=>o.name==='banca');
      assert.ok(boats.length>=n);
      function frame(t) {
        scene.animate(t,null);
        return boats.map(o=>{
          const p=o.position;
          assert.equal(heightAt(p.x,p.z),0);
          assert.ok(chart.at(p.x,p.z).depth>1);
          assert.ok(Math.abs(p.y)<.09);
          return [p.y,o.rotation.x,o.rotation.z];
        });
      }
      const start=frame(12777);
      assert.notDeepEqual(frame(12788),start);
      assert.deepEqual(frame(12777),start);
    });
  }
});

test('launch hulls clear the landing and the village replays along its roads and breakwater',()=>{
  const released=new Set();
  let buffers=0;
  scenery('NORTH-DANGER',({heightAt,chart},scene)=>{
    const g=scene.group;
    const boats=g.children.filter(o=>o.name==='market launch');
    assert.equal(boats.length,2);
    const waterline=g.getObjectByName('hull reflections');
    const strip=waterline.geometry.attributes.position;
    assert.equal(strip.count,boats.length*4);
    const lamps=g.getObjectByName('harbour lamps').geometry.attributes;
    const pulses=[];
    for (let i=0;i<lamps.position.count;i++) {
      const x=lamps.position.getX(i), z=lamps.position.getZ(i);
      if (x< -240 && x> -361 && z< -180 && lamps.wfPulse.getY(i)===2) {
        assert.ok(lamps.position.getY(i)>5);
        pulses.push(lamps.wfPulse.getX(i));
      }
    }
    assert.equal(pulses.length,2,'a flashing lantern at the head of each arm');
    assert.notEqual(...pulses);
    const near={x:0,z:0,radius:500,pixel:.09};
    const at=t=>{
      scene.animate(t,near);
      return [g.getObjectByName('van'),...boats].map(o=>[...o.position.toArray(),...o.rotation.toArray()]);
    };
    scene.animate(0,{...near,pixel:9});
    assert.equal(g.getObjectByName('street activity'),undefined);
    const first=at(14400);
    const reflection=strip.array.slice();
    const van=g.getObjectByName('van'), people=g.getObjectByName('street activity');
    assert.equal(people.children.filter(o=>o.visible&&o.name==='pedestrian').length,14);
    const ray=new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(0,-1,0));
    const surfaces=g.children.filter(o=>o.name==='works').map(o=>o.children[0]);
    const q=new THREE.Vector3();
    let armSeen=false;
    g.updateMatrixWorld(true);
    for (let i=0;i<12;i++) {
      at(14400+i*17);
      const {x,y,z}=van.position;
      assert.equal(heightAt(x,z),2.85);
      assert.ok(Math.abs(y-2.89)<.002);
      for (const boat of boats) {
        const mesh=boat.children[0],p=mesh.geometry.attributes.position;
        boat.updateMatrixWorld(true);
        assert.ok(chart.at(boat.position.x,boat.position.z).depth>3.2);
        for (let j=0;j<p.count;j+=19) {
          q.fromBufferAttribute(p,j).applyMatrix4(mesh.matrixWorld);
          if (q.y<1.5) assert.equal(heightAt(q.x,q.z),0,'the hull stays in the water');
        }
      }
      const walker=people.children.find(o=>o.name==='pedestrian'&&o.position.z< -218&&o.position.x< -195);
      if (walker) {
        const {x,z,y}=walker.position;
        ray.ray.origin.set(x,6,z);
        const [hit]=ray.intersectObjects(surfaces,false);
        assert.ok(hit && Math.abs(hit.point.y-y)<.04,'the seaward walk follows the crest');
        armSeen=true;
      }
    }
    assert.ok(armSeen);
    const later=at(14449);
    assert.notDeepEqual(strip.array,reflection);
    for (const [i,pose] of first.entries()) assert.notDeepEqual(pose,later[i]);
    scene.animate(14400);
    assert.equal(people.visible,false);
    assert.deepEqual(at(14400),first);
    assert.deepEqual(strip.array,reflection);
    people.traverse(o=>{
      if (!o.isInstancedMesh) return;
      buffers++;
      o.addEventListener('dispose',()=>released.add(o));
    });
  });
  assert.ok(buffers>0);
  assert.equal(released.size,buffers);
});
