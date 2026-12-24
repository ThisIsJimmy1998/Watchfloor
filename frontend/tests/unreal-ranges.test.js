import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildBaseScene} from '../src/scenes-blue.js';
import {sceneryBlocks} from '../src/sensor-blocks.js';
import {prepareTerrain,visibleTerrain} from '../src/unreal-terrain.js';
import {encodeMesh} from '../src/unreal-camera.js';
import {CURVE,setCurve} from '../src/earth-curve.js';

function checkUpload({geometry,pose},source,kind) {
  assert.ok(pose.equals(new THREE.Matrix4()));
  assert.equal(geometry.surfaceKind,kind);
  const {position,normal,color,tone}=geometry.attributes;
  const count=source.attributes.position.count, faces=source.index;
  assert.ok(count>0 && faces.count>0 && faces.count%3===0);
  for (const attr of [position,normal,color,tone]) assert.equal(attr.count,count);
  assert.deepEqual(position.array,source.attributes.position.array);
  assert.deepEqual(normal.array,source.attributes.normal.array);
  assert.deepEqual(geometry.index.array,faces.array);
  const data=new DataView(encodeMesh(geometry,{roughness:.88}));
  assert.equal(data.getUint32(0),0x57465231);
  assert.equal(data.getUint32(4,true),count);
  assert.equal(data.getUint32(8,true),faces.count);
  assert.equal(data.byteLength,12+24*count+4*faces.count);
  const v=new THREE.Vector3();
  const byte=x=>Math.round(255*THREE.MathUtils.clamp(x,0,1));
  for (let i=0;i<count;i++) {
    const j=12+24*i;
    v.fromBufferAttribute(normal,i);
    assert.ok(Math.abs(v.length()-1)<1e-5 && v.y>0,'upward unit normal');
    for (let k=0;k<3;k++) {
      assert.equal(data.getFloat32(j+4*k,true),position.getComponent(i,k));
      assert.equal(data.getInt8(j+12+k),Math.round(127*v.getComponent(k)) || 0);
      assert.equal(data.getUint8(j+16+k),byte(color.getComponent(i,k)));
    }
    assert.equal(data.getUint8(j+15),byte(tone.getX(i)));
    assert.equal(data.getUint8(j+19),byte(tone.getY(i)));
    assert.equal(data.getUint8(j+22),kind);
  }
  const used=new Uint8Array(count);
  for (let i=0;i<faces.count;i++) {
    const index=data.getUint32(12+24*count+4*i,true);
    assert.equal(index,faces.getX(i));
    assert.ok(index<count);
    used[index]=1;
  }
  assert.ok(!used.includes(0),'every ridge vertex belongs to a triangle');
}

function checkPlacement({m,curve,model,geometry,n}) {
  const p=geometry.attributes.position;
  assert.equal(n,p.count);
  const pose=new THREE.Matrix4().fromArray(m);
  const local=new THREE.Vector3(), native=local.clone(), world=local.clone();
  for (let i=0;i<p.count;i++) {
    const {x,z}=local.fromBufferAttribute(p,i);
    world.copy(local).applyMatrix4(model.matrixWorld);
    world.y-=CURVE[2]*((world.x-CURVE[0])**2+(world.z-CURVE[1])**2);
    native.copy(local).applyMatrix4(pose);
    native.y-=curve[0]*x+curve[1]*z+curve[2]*x*x+curve[3]*z*z;
    assert.ok(world.distanceTo(native)<.0001);
  }
}

for (const base of ['BASA','BAUTISTA']) test(base+' retains complete ridge meshes across clipping, fade and rewind',t=>{
  const scene=buildBaseScene({base,lat:12,lon:120,extent_m:7000});
  t.after(()=>{ setCurve(); scene.dispose(); });
  const root=scene.group, ridge=root.getObjectByName('far relief');
  const expected=[[ridge,16]];
  if (base==='BAUTISTA') expected.push([root.getObjectByName('western watershed'),17]);
  const originals=expected.map(([model])=>model.geometry.clone());
  root.position.set(11200,0,-3400);
  root.rotation.y=.38;
  root.updateMatrixWorld(true);

  // Prepare during a clipped browser draw. Its scratch indices must never
  // become the permanent face list for subsequent native frames.
  const clip=sceneryBlocks(ridge);
  const away=new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().makeTranslation(0,-100000,0));
  const point=new THREE.Vector3().fromBufferAttribute(originals[0].attributes.position,
    originals[0].index.getX(originals[0].index.count-1)).applyMatrix4(ridge.matrixWorld);
  clip(new THREE.Frustum().setFromProjectionMatrix(
    new THREE.Matrix4().makeTranslation(-point.x,-point.y,-point.z)));
  const drawn=ridge.geometry.drawRange.count;
  assert.ok(drawn>0 && drawn<originals[0].index.count);
  assert.ok(!ridge.geometry.index.array.every((v,i)=>v===originals[0].index.array[i]));
  const parts=prepareTerrain(root);
  assert.equal(prepareTerrain(root),parts);
  if (base==='BASA') {
    // The shared horizon and infield finishes remain visible under the
    // native skyline and paving, even on a fully settled frame.
    const turf=root.getObjectByName('Basa infield');
    assert.ok(turf && !parts.some(part=>part.model===turf));
    const shader={...THREE.ShaderLib.standard,uniforms:{}};
    turf.material.onBeforeCompile(shader);
    assert.ok(shader.uniforms.wfBasaAxis && shader.uniforms.wfGrainMap);
    assert.ok(!/NaN|Infinity|\$\{/.test(shader.fragmentShader));
  }
  const ranges=items=>items.filter(p=>[16,17].includes(p.geometry.surfaceKind));
  assert.equal(ranges(parts).length,expected.length);
  for (const [i,[model,kind]] of expected.entries()) {
    const matches=parts.filter(p=>p.model===model);
    assert.equal(matches.length,1);
    checkUpload(matches[0],originals[i],kind);
  }
  clip(null);
  const camera=new THREE.OrthographicCamera(-60000,60000,60000,-60000,1,100000);
  const reach=ridge.parent.levels[1].distance;
  function draw(distance) {
    camera.position.copy(root.position);
    camera.position.y=distance;
    camera.lookAt(root.position);
    camera.updateMatrixWorld(true);
    const lens=new THREE.Frustum().setFromProjectionMatrix(
      new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    return ranges(visibleTerrain(root,lens,camera));
  }
  setCurve(320,-117,1/12742000);
  const near=draw(.4*reach);
  assert.equal(near.length,expected.length);
  assert.equal(ridge.scale.y,1);
  near.forEach(checkPlacement);
  const poses=near.map(p=>p.m.slice());
  assert.deepEqual(draw(.4*reach).map(p=>p.m),poses);
  assert.equal(ranges(visibleTerrain(root,away,camera)).length,0);
  const faded=draw(.8*reach);
  assert.equal(faded.length,expected.length);
  assert.ok(ridge.scale.y>0 && ridge.scale.y<1);
  faded.forEach(checkPlacement);
  assert.deepEqual(draw(1.1*reach).map(p=>p.geometry.surfaceKind),base==='BAUTISTA' ? [17] : []);
  assert.equal(ridge.visible,false);
  ridge.parent.visible=false;
  assert.ok(!draw(.4*reach).some(p=>p.model===ridge));
  assert.equal(ridge.visible,false, 'a hidden LOD was updated');
  ridge.parent.visible=true;
  assert.deepEqual(draw(.4*reach).map(p=>p.m),poses);
  assert.ok(ridge.visible && ridge.scale.y===1);
  for (const [i,[model]] of expected.entries()) {
    assert.deepEqual(model.geometry.attributes.position.array,originals[i].attributes.position.array);
    assert.deepEqual(model.geometry.index.array,originals[i].index.array);
  }
});
