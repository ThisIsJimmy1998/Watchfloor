import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {footpath,townLife} from '../src/town-life.js';
import {pedestrianModel,pedestrianPose,strideLength} from '../src/pedestrians.js';
import {actor} from '../src/street-actors.js';
import {COAT} from '../src/aircraft-finish.js';
import {look} from '../src/target-core.js';
import {installSpill,bindSpill} from '../src/airfield-lighting.js';
import {movingCars} from '../src/moving-cars.js';
import {nightLight,lightTime,rainLight,rainNow,surfaceWet,setNightLight} from '../src/night-light.js';

function checkGeometry(g) {
  const {position:p,normal:n,color,tone}=g.attributes;
  assert.equal(color.itemSize,3);
  assert.equal(tone.itemSize,2);
  for(const a of Object.values(g.attributes)) {
    if(!a.isInstancedBufferAttribute) assert.equal(a.count,p.count);
    assert.ok(a.array.every(Number.isFinite));
  }
  const a=new THREE.Vector3(), b=a.clone(), c=a.clone(), q=a.clone();
  const index=g.index.array;
  for(let i=0;i<index.length;i+=3) {
    a.fromBufferAttribute(p,index[i]);
    b.fromBufferAttribute(p,index[i+1]).sub(a);
    c.fromBufferAttribute(p,index[i+2]).sub(a);
    b.cross(c).normalize();
    for(let j=i;j<i+3;j++) assert.ok(b.dot(q.fromBufferAttribute(n,index[j]))>0,'inverted or flat surface');
  }
  g.computeBoundingBox();
  assert.ok(Math.abs(g.boundingBox.min.y)<.0001,'ground contact');
}

test('civilian variants have complete joint and clothing channels',()=>{
  for(let i=0;i<8;i++) {
    const g=pedestrianModel(i);
    assert.equal(g,pedestrianModel(i));
    assert.ok(g.userData.shared);
    assert.ok(g.index.count/3<=1000);
    checkGeometry(g);
    const {wfStep,wfShirt,position}=g.attributes;
    assert.deepEqual(new Set(wfStep.array),new Set([-5,-4,-3,-2,-1,0,1,2,3,4,5]));
    assert.deepEqual(new Set(wfShirt.array),new Set([0,1]));
    const contact=new Set();
    for(let j=0;j<position.count;j++) {
      if(position.getY(j)===0) contact.add(wfStep.getX(j));
      if(wfShirt.getX(j)) assert.ok([0,4].includes(Math.abs(wfStep.getX(j))));
    }
    assert.deepEqual(contact,new Set([-3,3]),'both soles');
    // No triangle bridges two moving parts.
    const index=g.index.array;
    for(let j=0;j<index.length;j+=3) {
      assert.equal(wfStep.getX(index[j]),wfStep.getX(index[j+1]));
      assert.equal(wfStep.getX(index[j]),wfStep.getX(index[j+2]));
    }
  }
});

test('both sides of a trouser knee share one seam and the same normals',()=>{
  for(let variant=0;variant<8;variant++) for(const side of [-1,1]) {
    const {position,normal,color,wfStep}=pedestrianModel(variant).attributes;
    const edge=part=>{
      const ring=[];
      for(let i=0;i<position.count;i++) {
        if(wfStep.getX(i)!==part*side || Math.abs(position.getY(i)-.519)>.0001) continue;
        ring.push([position,normal,color].map(attr=>[attr.getX(i),attr.getY(i),attr.getZ(i)]));
      }
      return ring;
    };
    const seam=edge(1);
    assert.ok(seam.length>=6);
    assert.deepEqual(seam,edge(2));
  }
});

test('the straps on packs and work vests keep their own colours as shirts change',()=>{
  for(let variant=0;variant<8;variant++) {
    const {position:p,color:c,wfStep:limb,wfShirt:tint}=pedestrianModel(variant).attributes;
    let pack=false;
    const bands=new Set();
    for(let i=0;i<p.count;i++) {
      if(limb.getX(i)!==0) continue;
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      if(x<-.2&&y>1&&y<1.396) {
        assert.equal(tint.getX(i),0);
        pack=true;
      }
      if(y>1.195&&y<1.44&&Math.abs(z)>.05&&Math.abs(z)<.122&&
        (variant<6 ? c.getX(i)<.12 : c.getZ(i)>.46)&&tint.getX(i)===0)
        bands.add(Math.sign(x)+'/'+Math.sign(z));
    }
    assert.equal(pack,variant===1||variant===2);
    if(pack||variant>=6) {
      assert.ok(bands.has('1/1')&&bands.has('1/-1'));
      if(variant>=6) assert.ok(bands.has('-1/-1')&&bands.has('-1/1'));
    }
  }
});

test('walkers loop on distance and keep independent poses, materials and disposal',()=>{
  const a=actor('pedestrian',{variant:6}), b=actor('pedestrian',{variant:6});
  assert.equal(a.object.material,b.object.material);
  assert.equal(a.object.customDepthMaterial,b.object.customDepthMaterial);
  const ga=a.object.geometry, gb=b.object.geometry;
  assert.notEqual(ga,gb);
  const stride=ga.attributes.wfStride;
  assert.equal(stride.count,1);
  assert.equal(stride.itemSize,2);
  assert.ok(stride.isInstancedBufferAttribute);
  assert.ok(!pedestrianModel(6).attributes.wfStride);
  a.pose({distance:strideLength*.25,speed:1.2});
  const phase=stride.getX(0);
  assert.ok(Math.abs(phase-Math.PI/2)<1e-6);
  assert.equal(stride.getY(0),1);
  assert.equal(gb.attributes.wfStride.getY(0),0);
  a.pose({distance:strideLength*11.25,speed:0});
  assert.equal(stride.getX(0),phase);
  assert.equal(stride.getY(0),0);
  let freed=0;
  const checked=[a.object,ga,gb,a.object.material,pedestrianModel(6)];
  const onDispose=()=>freed++;
  for(const g of checked) g.addEventListener('dispose',onDispose);
  a.dispose();
  assert.equal(freed,2);
  b.pose({distance:1,speed:1});
  assert.equal(gb.attributes.wfStride.getY(0),1);
  b.dispose();
  for(const g of checked) g.removeEventListener('dispose',onDispose);
});

test('contact follows each walker in the optical pass only',()=>{
  const person=actor('pedestrian',{variant:3});
  const contact=person.object.getObjectByName('shoe contact');
  const {material,geometry}=contact;
  assert.equal(geometry.attributes.wfFeet,person.object.geometry.attributes.wfStride);
  assert.ok(material.vertexShader.includes(pedestrianPose));
  assert.equal(geometry.index.count,18);
  assert.ok(!material.depthWrite && !contact.castShadow);
  const saved=look.sensor.value;
  try {
    for(const [sensor,pass,visible] of [[0,material,true],[0,{},false],[1,material,false],[2,material,false]]) {
      look.sensor.value=sensor;
      contact.onBeforeRender(null,null,null,geometry,pass);
      assert.equal(geometry.drawRange.count>0,visible);
      contact.onAfterRender(null,null,null,geometry);
      assert.equal(geometry.drawRange.count,Infinity);
    }
  } finally {
    look.sensor.value=saved;
    person.dispose();
  }
});

test('nearby walkers of every clothing style share one contact draw and replay the same poses',()=>{
  const group=new THREE.Group();
  const walks=[0,3,6].map((variant,i)=>footpath([[-28,i],[28,i]],{count:4,variants:[variant]}));
  const town=townLife(group,{walks});
  const view={x:0,z:0,radius:40,pixel:.05};
  const contact=()=>group.getObjectByName('shoe contact');
  town.update(3,{...view,pixel:.24});
  assert.equal(town.walkers,12);
  assert.equal(contact(),undefined);
  town.update(3,view);
  const feet=contact(), stride=feet.geometry.attributes.wfFeet;
  assert.equal(feet.count,12);
  const layers=feet.parent.children.filter(o=>o!==feet);
  assert.equal(layers.length,3);
  const state=()=>[...feet.instanceMatrix.array,...stride.array];
  const initial=state();
  layers.forEach((layer,i)=>{
    const gait=layer.geometry.attributes.wfStride;
    for(let k=0;k<4;k++) {
      const j=i*4+k;
      assert.deepEqual(feet.instanceMatrix.array.slice(j*16,j*16+16),layer.instanceMatrix.array.slice(k*16,k*16+16));
      assert.equal(stride.getX(j),gait.getX(k));
      assert.equal(stride.getY(j),gait.getY(k));
    }
  });
  town.update(3.318,view);
  assert.notDeepEqual(state(),initial);
  town.update(76,{...view,pixel:.27});
  assert.equal(contact(),undefined);
  town.update(3,view);
  assert.equal(contact(),feet);
  assert.deepEqual(state(),initial);
  const cone={x:-39,z:0,alt:2,dx:1,dz:0,slope:1,pad:0,sample:.001};
  town.update(3,{...view,pixel:.27,cone});
  assert.equal(contact().count,town.walkers);
  town.update(3,{...view,pixel:.27,cone:{...cone,x:-231}});
  assert.equal(town.walkers,12);
  assert.equal(contact(),undefined);
  let freed=0;
  for(const o of [feet,feet.geometry]) o.addEventListener('dispose',()=>freed++);
  town.dispose();
  assert.equal(freed,2);
});

test('civilian vehicles have four grounded tyres, separate finishes and a single opaque draw',()=>{
  for(const kind of ['car','van','truck']) {
    const colors=new Set();
    for(let variant=0;variant<8;variant++) {
      const {object,dispose}=actor(kind,{variant});
      const g=object.geometry, {position:p,color,coat}=g.attributes;
      checkGeometry(g);
      assert.equal(object.name,kind);
      assert.ok(object.castShadow&&object.receiveShadow);
      assert.ok(object.isMesh&&object.children.filter(o=>!o.material.transparent).length===0);
      assert.equal(g.groups.length,0);
      assert.ok(g.index.count/3<=3000);
      const contact=new Set();
      for(let i=0;i<p.count;i++) if(Math.abs(p.getY(i))<.0001) {
        assert.equal(coat.getX(i),COAT.rubber);
        contact.add([Math.sign(p.getX(i)),Math.sign(p.getZ(i))].join('/'));
      }
      assert.equal(contact.size,4);
      assert.deepEqual(new Set(coat.array),new Set([COAT.glass,COAT.equipment,COAT.alloy,COAT.rubber,COAT.headlamp,COAT.marker,COAT.trim]));
      colors.add(color.array.slice(0,3).join('/'));
      dispose();
    }
    assert.equal(colors.size,8);
  }
});

test('a roof carrier changes the silhouette without moving the wheelbase or lamps',()=>{
  for(const kind of ['car','van']) {
    const plain=actor(kind), loaded=actor(kind,{variant:7});
    const bounds=({object})=>{
      object.geometry.computeBoundingBox();
      return object.geometry.boundingBox;
    };
    const a=bounds(plain), b=bounds(loaded);
    assert.ok(b.max.y>a.max.y+.2);
    assert.deepEqual(a.min,b.min);
    assert.equal(a.max.x,b.max.x);
    assert.equal(a.max.z,b.max.z);
    const emitters=v=>v.object.getObjectByName('road lighting').geometry.attributes.position.array;
    assert.deepEqual(emitters(plain),emitters(loaded));
    plain.dispose();
    loaded.dispose();
  }
});

test('wheel motion follows distance and updates only a short range on the actor being driven',()=>{
  for(const [kind,radius] of [['car',.324],['van',.368],['truck',.484]]) {
    const a=actor(kind), b=actor(kind);
    const g=a.object.geometry, peer=b.object.geometry, p=g.attributes.position;
    assert.notEqual(g,peer);
    assert.ok(!g.userData.shared);
    assert.equal(a.object.material,b.object.material);
    const stationary=peer.attributes.position;
    const before=stationary.array.slice();
    assert.deepEqual(p.array,before);
    const distance=Math.PI*radius/2;
    a.pose({distance});
    assert.equal(p.updateRanges.length,1);
    const [{start,count}]=p.updateRanges;
    assert.equal(start+count,p.array.length);
    assert.ok(count<p.array.length*.14&&count>0);
    assert.deepEqual(p.array.subarray(0,start),before.subarray(0,start));
    const corners=new Set();
    for(let i=start/3;i<p.count;i++) {
      // A quarter turn takes the top of each wheel to its forward edge.
      const x=stationary.getX(i), y=stationary.getY(i), z=stationary.getZ(i);
      const axle=p.getX(i)-(y-radius);
      assert.ok(Math.abs(p.getY(i)-(radius+axle-x))<.00001);
      assert.equal(p.getZ(i),z);
      corners.add([Math.sign(x),Math.sign(z)].join('/'));
    }
    assert.equal(corners.size,4);
    checkGeometry(g);
    const version=p.version;
    a.pose({distance});
    assert.equal(p.version,version);
    a.pose({distance:0});
    assert.deepEqual(p.array,before);
    a.pose({distance:-distance});
    assert.deepEqual(stationary.array,before);
    let released=0;
    const onDispose=()=>released++;
    g.addEventListener('dispose',onDispose);
    a.dispose();
    assert.equal(released,1);
    b.pose({distance});
    checkGeometry(peer);
    b.dispose();
  }
});

test('each wiper and its shadow pivot along the pane without cutting through the glass',()=>{
  for(const kind of ['car','van','truck']) {
    const a=actor(kind,{variant:2}), m=a.object;
    const g=m.geometry, {position:p,wfBlade:b,coat}=g.attributes;
    for(const [material,base] of [[m.material,THREE.ShaderLib.standard],[m.customDepthMaterial,THREE.ShaderLib.depth]]) {
      const shader={...base,uniforms:{}};
      material.onBeforeCompile(shader);
      assert.equal(shader.uniforms.wfRainNow,rainNow);
      assert.equal(shader.uniforms.wfWaterTime,lightTime);
      assert.match(shader.vertexShader,/wfSweep\(/);
    }
    const pane=[], pivots=new Set();
    for(let j=0;j<g.index.count;j+=3) {
      const [i,k,l]=g.index.array.subarray(j,j+3);
      if(b.getW(i)>=0)continue;
      assert.equal(coat.getX(i),COAT.glass);
      assert.ok(b.getW(k)<0&&b.getW(l)<0);
      pane.push(new THREE.Triangle().setFromAttributeAndIndices(p,i,k,l));
    }
    const v=new THREE.Vector3(), pin=v.clone(), axis=v.clone(), hit=v.clone(), ray=new THREE.Ray();
    for(let i=0;i<p.count;i++) if(b.getW(i)>0) {
      const tilt=8*b.getW(i)-4;
      pin.fromBufferAttribute(b,i).multiplyScalar(8);
      pivots.add(pin.z);
      if(pin.distanceTo(v.fromBufferAttribute(p,i))<.07) continue;
      axis.set(Math.cos(tilt),Math.sin(tilt),0);
      const camber=.036+.067*tilt;
      for(const angle of [0,.422,.823,1.256]) {
        v.fromBufferAttribute(p,i);
        v.x+=camber*(v.z*v.z-pin.z*pin.z);
        v.sub(pin).applyAxisAngle(axis,angle).add(pin);
        v.x-=camber*(v.z*v.z-pin.z*pin.z);
        ray.origin.copy(v);
        ray.direction.copy(axis).negate();
        assert.ok(pane.some(tri=>ray.intersectTriangle(tri.a,tri.b,tri.c,false,hit)
          && hit.distanceTo(v)<.05),kind+' detached blade');
      }
    }
    assert.equal(pivots.size,2);
    a.dispose();
  }
});

test('road shadows and optical lamps share a pass outside the depth image',()=>{
  const a=actor('van'), b=actor('van');
  const {object:o}=a, light=o.getObjectByName('road lighting');
  const body={
    vertexShader:THREE.ShaderLib.standard.vertexShader,
    fragmentShader:THREE.ShaderLib.standard.fragmentShader,
    uniforms:{},
  };
  o.material.onBeforeCompile(body);
  assert.equal(body.uniforms.wfLensNight,nightLight);
  assert.equal(body.uniforms.wfLensTime,lightTime);
  assert.equal(light.material.uniforms.night,nightLight);
  assert.equal(light.geometry,b.object.getObjectByName('road lighting').geometry);
  assert.ok(light.geometry.userData.shared);
  assert.ok(!light.material.depthWrite&&!light.castShadow);
  const g=light.geometry, wasNight=nightLight.value, sensor=look.sensor.value;
  function draws(material) {
    light.onBeforeRender(null,null,null,g,material);
    const on=g.drawRange.count;
    light.onAfterRender(null,null,null,g);
    assert.equal(g.drawRange.count,Infinity);
    return on;
  }
  try {
    nightLight.value=0;
    look.sensor.value=0;
    const contact=draws(light.material);
    assert.ok(contact>0&&contact<g.index.count);
    nightLight.value=1;
    assert.equal(draws(light.material),Infinity);
    assert.equal(draws(o.material),0);
    for(const mode of [1,2]) {
      look.sensor.value=mode;
      assert.equal(draws(light.material),0);
    }
  } finally {
    nightLight.value=wasNight;
    look.sensor.value=sensor;
    a.dispose();
    b.dispose();
  }
});

test('low visibility lights both road models and leaves a clearing road dark',()=>{
  const scene=new THREE.Group(), batch=movingCars(scene,{capacity:1,highDetail:0});
  const near=actor('car');
  const saved=[nightLight,rainLight,rainNow,surfaceWet,lightTime,look.sensor].map(u=>[u,u.value]);
  try {
    batch.begin({x:0,z:0,radius:300,pixel:.32});
    for(const kind of ['car','van','truck']) batch.emit({x:10,y:0,z:0,yaw:.5},1,kind);
    batch.finish();
    scene.add(near.object);
    const lenses=[];
    scene.traverse(o=>{
      if(!o.isMesh)return;
      if(o.name==='road lighting') {
        assert.equal(o.material.uniforms.dim,rainLight);
        assert.equal(o.material.uniforms.showers,rainNow);
        lenses.push(o);
      } else if(o.isInstancedMesh || o===near.object) {
        const shader={...THREE.ShaderLib.standard,uniforms:{}};
        o.material.onBeforeCompile(shader);
        assert.equal(shader.uniforms.wfLensNight,nightLight);
        assert.equal(shader.uniforms.wfLensRain,rainLight);
        assert.match(shader.fragmentShader,/wfLightLevel/);
      }
    });
    assert.equal(lenses.length,4);
    for(const [mode,cover,rain,wetness,expect] of [
      ['EO',.91,0,0,'on'], ['EO',.93,.47,.32,'on'],
      ['IR',.99,1,1,'skip'], ['SAR',.99,1,1,'skip'],
      ['EO',.26,0,.45,'shadow'],
    ]) {
      look.sensor.value={EO:0,SAR:1,IR:2}[mode];
      setNightLight(mode,.62,113,{cover,rain,wetness});
      assert.equal(nightLight.value,0);
      for(const m of lenses) {
        const g=m.geometry;
        m.onBeforeRender(null,null,null,g,m.material);
        assert.equal(g.drawRange.count,{skip:0,on:Infinity,shadow:g.userData.shadowCount}[expect]);
        m.onAfterRender(null,null,null,g);
        assert.equal(g.drawRange.count,Infinity);
      }
    }
  } finally {
    for(const [u,value] of saved) u.value=value;
    batch.dispose();
    near.dispose();
  }
});

test('repainting a vehicle keeps fixed trim, sensors and lamp geometry intact',()=>{
  const a=actor('truck',{variant:0}), b=actor('truck',{variant:3});
  const pa=a.object.geometry.attributes, pb=b.object.geometry.attributes;
  for(const name of ['position','normal','tone','coat']) assert.deepEqual(pa[name].array,pb[name].array);
  assert.equal(a.object.getObjectByName('road lighting').geometry,b.object.getObjectByName('road lighting').geometry);
  let painted=0;
  for(let i=0;i<pa.color.count;i++) {
    if(pa.coat.getX(i)===COAT.trim) {
      assert.notEqual(pa.color.getX(i),pb.color.getX(i));
      painted++;
    } else {
      for(let channel=0;channel<3;channel++) assert.equal(pa.color.getComponent(i,channel),pb.color.getComponent(i,channel));
    }
  }
  assert.ok(painted>0&&painted<pa.color.count);
  a.dispose();
  b.dispose();
});

test('late walkers and passing cars use the same street lamps after a world rebase',()=>{
  const group=new THREE.Group(), parent=new THREE.Group(), layer=new THREE.Group();
  group.position.set(210,0,50);
  parent.add(group);
  group.add(layer);
  const night={value:0},lights={lamps:[],pools:[[0,0,12]],night,spills:[[12,8,13,17,0,.63,.8]]};
  const spill=installSpill(group,lights,{elevation:3,relative:true});
  const walks=[footpath([[-5,0],[5,0]],{height:3,count:5,variants:[1]})];
  const town=townLife(layer,{walks}), cars=movingCars(layer,{highDetail:1});
  const view={x:0,z:0,radius:100,pixel:.04};
  town.update(303,view);
  cars.begin(view);
  for (const x of [2,7]) cars.emit({x,y:3,z:2,yaw:0},19);
  cars.finish();

  const meshes=[];
  group.traverse(o=>{if(o.isMesh && o.material.isMeshStandardMaterial) meshes.push(o);});
  assert.equal(meshes.length,3);
  const walker=meshes.find(m=>m.geometry.attributes.wfStride);
  const visitor=actor('pedestrian',{variant:3}), cloth=visitor.object.material;
  assert.notEqual(walker.material,cloth);
  layer.add(visitor.object);
  bindSpill(visitor.object);
  bindSpill(visitor.object);
  assert.equal(visitor.object.material,walker.material,'one fabric per site');
  assert.ok(!cloth.customProgramCacheKey().includes('lightmap'));
  const clones=new Set(), sources=[];
  let released=0;
  for(const mesh of meshes) {
    const mat=mesh.material;
    assert.ok(mat.customProgramCacheKey().endsWith('-moving-lightmap'));
    clones.add(mat);
    mat.addEventListener('dispose',()=>released++);
    const {vertexShader,fragmentShader}=THREE.ShaderLib.standard;
    const s={uniforms:{},vertexShader,fragmentShader};
    mat.onBeforeCompile(s);
    sources.push(s);
    assert.equal(s.uniforms.wfSensor,look.sensor);
    assert.equal(s.uniforms.wfDusk,night);
    assert.equal(s.uniforms.wfApronMap,sources[0].uniforms.wfApronMap);
    assert.match(s.vertexShader,/wfLocal [*] modelMatrix [*] lampPoint/);
    assert.match(s.vertexShader,/lampPoint = instanceMatrix/);
    assert.match(s.fragmentShader,/wfSensor < .5 && wfDusk/);
    if(mesh===walker) assert.match(s.vertexShader,/transformed = walked.*vec4 lampPoint/s);
    if(!mesh.isInstancedMesh) assert.match(s.vertexShader,/transformed=swept.*vec4 lampPoint/s);
  }
  const map=sources[0].uniforms.wfApronMap;
  spill.prepare();
  assert.equal(map.value,null);
  night.value=1;
  spill.prepare();
  assert.ok(map.value.image.data.some(x=>x>0));

  for(const scale of [1,-1]) {
    parent.position.set(36000*scale,71*scale,-17143*scale);
    group.rotation.y=.27*scale;
    layer.position.x=scale*13;
    parent.updateMatrixWorld(true);
    meshes.forEach((mesh,i)=>{
      mesh.material.onBeforeRender();
      const p=new THREE.Vector3(), inst=new THREE.Matrix4();
      if(mesh.isInstancedMesh) mesh.getMatrixAt(0,inst);
      p.applyMatrix4(inst);
      const expected=p.clone().applyMatrix4(mesh.matrix).applyMatrix4(layer.matrix);
      expected.y-=3;
      p.applyMatrix4(mesh.matrixWorld).applyMatrix4(sources[i].uniforms.wfLocal.value);
      assert.ok(p.distanceTo(expected)<1e-8);
    });
  }
  cars.dispose();
  town.dispose();
  spill.dispose();
  assert.equal(released,clones.size);
  assert.equal(map.value,null);
  visitor.object.material=cloth;
  bindSpill(visitor.object);
  assert.equal(visitor.object.material,cloth,'old binding removed with its map');
  visitor.dispose();
});
