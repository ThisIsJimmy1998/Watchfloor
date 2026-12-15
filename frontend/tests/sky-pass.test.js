import test from 'node:test';
import assert from 'node:assert/strict';
import {Matrix4, PerspectiveCamera, Scene, Vector3} from 'three';
import {disruptions} from '../src/interruptions.js';
import {createTransitLight, createSkyStage, createMapPass, passWindow, skyPassAt} from '../src/sky-pass.js';
import {frameCameraEarth} from '../src/world.js';
import {coastHold,redActions} from './fixtures/red-actions.js';

function fixture() {
  const assets = ['Cloud', 'Mist'].map(id => ({id, name:id, side:'blue', kind:'aircraft'}));
  const redMoves=redActions('Cloud','Mist');
  redMoves[0].art='loss';
  redMoves[2].asset='Mist';
  return {meta:{fictional:true}, assets, duration:9000, redMoves};
}

test('coast and offshore passes follow the selected camera and rewind with the clock', () => {
  const world = fixture();
  for (const setting of ['coast', 'offshore']) {
    const {asset, t} = disruptions(world).find(e => e.kind === 'camera_pause' && e.setting === setting);
    const other = world.assets.find(a => a.id !== asset);
    const phase = time => skyPassAt(world, asset, time);
    assert.equal(passWindow(world,asset,t-30.01),null);
    assert.equal(passWindow(world,asset,t-30).secondsLeft,30);
    assert.equal(passWindow(world,asset,t-20).secondsLeft,20);
    assert.equal(passWindow(world,other.id,t-20),null);
    assert.equal(passWindow(world,null,t-20).event.asset,asset);
    assert.equal(phase(t-.32),null);
    assert.equal(phase(t-.3125),0);
    const middle=phase(t-.15625);
    assert.ok(Math.abs(middle-.5)<1e-10);
    assert.ok(phase(t-.005)>.98);
    assert.equal(phase(t+.01),null);
    assert.equal(phase(t),null);
    assert.equal(passWindow(world,asset,t),null);
    assert.equal(phase(t-.15625),middle);
    assert.equal(skyPassAt(world, other.id, t), null);
  }
});

test('glare, restoration and non-fictional timelines never start a pass', () => {
  const world = fixture();
  const events = disruptions(world);
  const glare = events.find(e => e.setting === 'glare');
  const restored = events.find(e => e.kind === 'camera_restored');
  const coast = events.find(e => e.setting === 'coast');
  for (const event of [glare, restored]) {
    assert.equal(skyPassAt(world, event.asset, event.t-.15625), null);
    assert.equal(skyPassAt(world, event.asset, event.t), null);
  }
  assert.equal(passWindow({...world,redMoves:[coastHold('Cloud')]},'Cloud',539.85),null);
  const nonfiction = {...world, meta:{fictional:false}};
  assert.equal(skyPassAt(nonfiction, coast.asset, coast.t-.15625), null);
  assert.equal(skyPassAt(nonfiction, coast.asset, coast.t), null);
});

test('the stage reuses a shaded pair, restores both poses on rewind and leaves the camera alone', () => {
  const scene = new Scene();
  const camera = new PerspectiveCamera(50, 16/9, .1, 500);
  camera.position.set(4, 7, 12);
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld();
  const view = camera.matrixWorld.clone();
  const projection = camera.projectionMatrix.clone();
  const draw = createSkyStage(scene);
  draw(camera, 0, 50);
  const [pair] = scene.children;
  assert.ok(pair.isGroup && pair.visible);
  assert.equal(pair.children.length, 2);
  const [a, b] = pair.children;
  assert.notEqual(a.material.color.getHex(), b.material.color.getHex());

  function poses(phase) {
    draw(camera, phase, 50);
    scene.updateMatrixWorld(true);
    camera.updateMatrixWorld();
    assert.ok(camera.matrixWorld.equals(view));
    assert.ok(camera.projectionMatrix.equals(projection));
    assert.ok(pair.visible);
    return pair.children.map(child => {
      const pose = child.matrixWorld.toArray();
      assert.ok(pose.every(Number.isFinite));
      return pose;
    });
  }
  const first = poses(.25);
  assert.notDeepEqual(first[0], first[1]);
  const later = poses(.75);
  for (let i = 0; i < 2; i++) assert.notDeepEqual(first[i], later[i]);
  draw(camera, null, 50);
  assert.equal(pair.visible, false);
  assert.deepEqual(poses(.25), first);
  assert.equal(scene.children.length, 1);
  assert.equal(scene.children[0], pair);
});

test('wide view closes the visual gap and leaves the timeline and the source unchanged',()=>{
  const scene=new Scene(), draw=createMapPass(scene);
  const world=fixture(), origin=new Vector3(100,0,0);
  const at=t=>draw(origin,passWindow(world,null,t),42)?.clone();
  assert.equal(at(415),undefined);
  const early=at(520);
  assert.equal(scene.children[0].children.length,2);
  assert.ok(early.distanceTo(origin)>at(539).distanceTo(origin));
  assert.equal(at(540),undefined);
  assert.equal(scene.children[0].visible,false);
  assert.ok(early.equals(at(520)));
  assert.ok(origin.equals(new Vector3(100,0,0)));
  assert.equal(draw(origin,passWindow(world,null,520),.6),null);
  assert.equal(scene.children[0].visible,false);
});

test('neither aircraft lingers in a standard photo frame',()=>{
  const scene=new Scene(), camera=new PerspectiveCamera(45,4/3,.1,64);
  const world=fixture(), draw=createSkyStage(scene);
  let visible=0;
  for(let i=0;i<180;i++){
    draw(camera,skyPassAt(world,'Cloud',537+i/60),4);
    scene.updateMatrixWorld(true);
    const pair=scene.children[0];
    if(pair?.visible&&pair.children.some(mesh=>{
      const p=mesh.getWorldPosition(new Vector3()).project(camera);
      return Math.abs(p.x)<=1 && Math.abs(p.y)<=1;
    }))visible++;
  }
  assert.ok(visible>=6&&visible<=12,'at 60 fps there should be only a brief crossing, saw '+visible+' frames');
});

test('chart marks have fixed world geometry and shrink on screen with distance',()=>{
  const scene=new Scene(), draw=createMapPass(scene);
  const cue=passWindow(fixture(),null,520), anchor=new Vector3(100,0,0);
  const camera=new PerspectiveCamera(42,16/9,.1,1000);
  let original;
  const projectedSpan=range=>{
    draw(anchor,cue,range);
    scene.updateMatrixWorld(true);
    const poses=scene.children[0].children.map(m=>m.matrixWorld.toArray());
    if(original)assert.deepEqual(poses,original);
    else original=poses;
    const mark=scene.children[0].children[0];
    const vertices=mark.geometry.attributes.position;
    assert.ok(mark.material.isMeshBasicMaterial && mark.material.color.r > mark.material.color.g);
    assert.ok(vertices.count>4 && mark.geometry.index.count===3*(vertices.count-2));
    mark.geometry.computeBoundingBox();
    const bounds=mark.geometry.boundingBox;
    assert.ok(bounds.min.distanceTo(new Vector3(-.5,0,-.43))<1e-6);
    assert.ok(bounds.max.distanceTo(new Vector3(.64,0,.43))<1e-6);
    camera.position.copy(mark.position).setLength(mark.position.length()+range);
    camera.lookAt(mark.position);
    camera.updateMatrixWorld();
    const points=[0,vertices.count/2].map(i=>new Vector3().fromBufferAttribute(vertices,i)
      .applyMatrix4(mark.matrixWorld).project(camera));
    return points[0].distanceTo(points[1]);
  };
  const near=projectedSpan(8), middle=projectedSpan(42), far=projectedSpan(300);
  assert.ok(near > 4*middle && middle > 6*far);
});

test('both unmarked silhouettes fit together across the transit zoom range', () => {
  const camera=new PerspectiveCamera(43,16/9,.1,500), scene=new Scene();
  const draw=createSkyStage(scene), project=new Matrix4(), sample=new Vector3();
  const widths=[];
  for(let zoom=1;zoom<=16;zoom++){
    frameCameraEarth(camera,{lat:17,lon:117},zoom,true);
    camera.updateMatrixWorld();
    const projection=camera.projectionMatrix.clone();
    let left=1,right=-1;
    for(const phase of [.48,.5,.52]){
      draw(camera,phase,1.4);
      scene.updateMatrixWorld(true);
      for(const mesh of scene.children[0].children){
        project.multiplyMatrices(projection,camera.matrixWorldInverse).multiply(mesh.matrixWorld);
        const points=mesh.geometry.attributes.position;
        for(let i=0;i<points.count;i++){
          sample.fromBufferAttribute(points,i).applyMatrix4(project);
          if(Math.abs(sample.x)>1 || Math.abs(sample.y)>1 || Math.abs(sample.z)>1)
            assert.fail('clipped foreground at zoom '+zoom+' and phase '+phase);
          if(phase===.5 && mesh===scene.children[0].children[0]){
            left=Math.min(sample.x,left);
            right=Math.max(sample.x,right);
          }
        }
      }
    }
    assert.ok(camera.projectionMatrix.equals(projection));
    widths.push(right-left);
  }
  assert.ok(widths.every((width,i)=>width>0 && (!i || width>widths[i-1])));
});

test('transit light follows local vertical and replays dusk without a fixed night key', () => {
  const camera=new PerspectiveCamera(), scene=new Scene(), light=createTransitLight(scene);
  const [key,fill]=scene.children;
  const sky=()=>{
    const up=camera.position.clone().normalize();
    const read=elevation=>{
      const sun=new Vector3().crossVectors(up,camera.up).normalize();
      sun.multiplyScalar(Math.sqrt(1-elevation**2)).addScaledVector(up,elevation);
      light(camera,sun);
      assert.ok(fill.position.distanceTo(up)<1e-10);
      assert.ok(key.position.distanceTo(sun)<1e-10);
      return [key.intensity,fill.intensity,key.color.getHex(),fill.color.getHex()];
    };
    const day=read(1), dusk=read(.06), night=read(-1);
    assert.equal(night[0],0);
    for(const j of [0,1])assert.ok(day[j]>dusk[j] && dusk[j]>night[j]);
    assert.notEqual(day[2],dusk[2]);
    assert.deepEqual(read(.06),dusk);
    assert.deepEqual(read(1),day);
    return day;
  };
  frameCameraEarth(camera,{lat:15,lon:115},1,true);
  const north=sky();
  frameCameraEarth(camera,{lat:-46,lon:-157},1,true);
  assert.deepEqual(sky(),north);
});
