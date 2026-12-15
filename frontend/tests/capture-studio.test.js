import test from 'node:test';
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {Box3, Vector3} from 'three';
import {frameEdges, noseInFrame} from '../src/photo-angle.js';

// Keep the real models, ocean, camera and shutter projection. Replace only
// WebGL submission so the suite can run without a graphics context.
const hooks = registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier !== 'three' || !context.parentURL?.endsWith('/src/capture.js'))
      return nextResolve(specifier, context);
    const three = JSON.stringify(nextResolve(specifier, context).url);
    const source = `
      export * from ${three};
      export class WebGLRenderer {
        shadowMap = {};
        domElement = {};
        setSize(width, height) {Object.assign(this.domElement, {width, height});}
        render(scene, camera) {
          scene.updateMatrixWorld();
          camera.updateMatrixWorld();
          // Preserve the actual projection before the studio clears the crop.
          const projection = camera.projectionMatrix.clone().multiply(camera.matrixWorldInverse);
          Object.assign(this.domElement, {scene, camera, projection, view:camera.view && {...camera.view}});
        }
        dispose() {}
        forceContextLoss() {}
      }`;
    return {url:'data:text/javascript,' + encodeURIComponent(source), shortCircuit:true};
  }
});
const {createStudio} = await import('../src/capture.js');
hooks.deregister();

const subject = name => ({id:'R-' + name + '-01', side:'red', kind:name === 'AIR' ? 'aircraft' : 'ship'});
const studioFor = (context, orbital) => {
  const studio = createStudio('2026-01-01', {live:true, orbital});
  context.after(studio.dispose);
  return studio;
};

test('the showcase rotates once in 96 seconds without changing focal length or viewing distance', context => {
  const studio = studioFor(context, false);
  const ship = subject('SURF');
  const position = t => {
    const {camera, width, height} = studio.render(ship,t,1);
    assert.equal(camera.fov,45);
    assert.deepEqual([width,height],[1440,1080]);
    const v = camera.position.clone();
    v.y -= .48;
    assert.ok(Math.abs(v.length()-12.8) < 1e-9);
    v.y = 0;
    return v.normalize();
  };
  const initial = position(0);
  assert.ok(position(1).distanceTo(initial) > .05);
  assert.ok(Math.abs(position(24).dot(initial)) < 1e-9);
  assert.ok(position(48).dot(initial) < -.999);
  assert.ok(position(96).distanceTo(initial) < 1e-9);
  assert.ok(position(95.999).distanceTo(initial) < .001);
});

test('revisiting a paused scene restores the pose, water and shutter bounds', context => {
  const studio = studioFor(context, false);
  const ship = subject('SOUTH');
  const sample = t => {
    const {camera, scene} = studio.render(ship,t,1);
    const water = scene.children.find(o=>o.material?.uniforms?.underway);
    assert.equal(water.quaternion.w,1);
    assert.equal(water.material.uniforms.t.value,t/3.8);
    return {view:camera.matrixWorld.toArray(), bounds:studio.subjectBounds()};
  };
  const first = sample(12.25);
  assert.deepEqual(sample(12.25),first);
  assert.notDeepEqual(sample(44).bounds,first.bounds);
  studio.render(subject('AIR'),451,.2);
  studio.render(null,29,1);
  assert.equal(studio.subjectBounds(),null);
  assert.deepEqual(sample(12.25),first);
});

test('Red aerial views keep a continuous distant sea and cloud layer through a flyby', context=>{
  const studio=studioFor(context,false);
  const flight=subject('AIR');
  const other={...flight,id:'R-PATROL-01'};
  function sample(asset,time,phase=null) {
    const {scene}=studio.render(asset,time,1,phase,'EO',undefined,.45);
    const {highBackdrop,drift,weather}=scene.children.find(o=>o.material?.defines?.PHOTO_SEA).material.uniforms;
    assert.equal(weather.value,.45);
    return highBackdrop.value ? drift.value.toArray() : null;
  }
  const first=sample(flight,50);
  const next=sample(other,51);
  assert.ok(next[0]>first[0] && next[1]-first[1]>next[0]-first[0]);
  for (const phase of [0,.5,.99,null]) assert.deepEqual(sample(flight,51,phase),next);
  assert.equal(sample(subject('SURF'),51),null);
  assert.equal(sample({...flight,side:'blue',id:'B-AIR-01',roster:{id:'MQ9-1'}},51),null);
  assert.equal(sample(null,51),null);
  assert.deepEqual(sample(flight,50),first);
  assert.ok(sample(other,86399).every(x=>x>=0&&x<256));
});

test('passing cloud softens the sunlight and the shadow follows the same waves', context=>{
  const studio=studioFor(context,false);
  const boat=subject('LOG');
  const {scene}=studio.render(boat,120,1);
  const water=scene.children.find(o=>o.material?.defines?.PHOTO_SEA);
  const shade=scene.children.find(o=>o.material?.isShadowMaterial);
  const shader={uniforms:{},vertexShader:'#include <begin_vertex>'};
  shade.material.onBeforeCompile(shader);
  assert.equal(shader.uniforms.t,water.material.uniforms.t);
  assert.equal(shader.uniforms.weather,water.material.uniforms.weather);
  assert.match(shader.vertexShader,/oceanSwell\(position.xz\)/);
  const clear=shade.material.opacity;
  studio.render(boat,120,.4,null,'EO',undefined,.85);
  assert.equal(shader.uniforms.weather.value,.85);
  assert.ok(shade.material.opacity < clear*.4);
  studio.render(boat,120,1);
  assert.equal(shade.material.opacity,clear);
});

test('clear magnification fills the viewport and restores uncropped scoring bounds', context=>{
  const studio=studioFor(context,true);
  const boat=subject('LOG');
  studio.render(boat,120,1);
  const whole=studio.subjectBounds();
  for(const [width,height] of [[2400,1350],[1200,1600],[1440,1080]]){
    for(const zoom of [1,3,6]){
      const x=zoom>1?.12:0, y=zoom>1?-.1:0;
      const render=studio.render(boat,120,1,null,'EO',undefined,0,{zoom,x,y,width,height});
      const {camera,view}=render;
      assert.deepEqual([render.width,render.height],[width,height]);
      assert.equal(view.enabled,true);
      assert.ok(Math.abs(view.width/view.height-width/height)<1e-9);
      assert.equal(Math.max(view.width/view.fullWidth,view.height/view.fullHeight),1/zoom);
      assert.ok(Math.abs((view.fullWidth/2-view.offsetX)/view.width-(.5+x))<1e-9);
      assert.ok(Math.abs((view.fullHeight/2-view.offsetY)/view.height-(.5+y))<1e-9);
      assert.equal(camera.view.enabled,false);
      assert.deepEqual(studio.subjectBounds(),whole);
    }
  }
  const softened=studio.render(boat,120,.38,null,'EO',undefined,.9);
  assert.deepEqual([softened.width,softened.height],[1440,1080]);
  assert.equal(softened.view.enabled,false);
});

test('the review direction matches the projected jet in full and cropped photographs', context=>{
  const crop = {zoom:1.25, x:.04, y:-.03, width:1920, height:1080};
  for (const orbital of [false,true]) {
    const studio = studioFor(context,orbital);
    for (const id of ['R-AIR-01','R-PATROL-01']) {
      const asset = {...subject('AIR'),id};
      // The first view changes its closest edge with camera elevation.
      for (const t of [.25,11.75,33.5,57.25,80.5]) {
        for (const framing of [null,crop]) {
          const {scene,projection,width,height} = studio.render(asset,t,1,null,'EO',undefined,0,framing);
          const mesh = scene.getObjectsByProperty('isMesh',true).find(o=>o.userData.assetId===id);
          const points = mesh.geometry.attributes.position;
          // Use the midpoint of the two aft tips, not just one side.
          const {min,max} = new Box3().setFromBufferAttribute(points);
          const projectEnd = x => {
            const end = new Box3(), point = new Vector3();
            for (let i=0;i<points.count;i++) {
              if (points.getX(i)===x) end.expandByPoint(point.fromBufferAttribute(points,i));
            }
            return end.getCenter(point).applyMatrix4(mesh.matrixWorld).applyMatrix4(projection);
          };
          const delta = projectEnd(max.x).sub(projectEnd(min.x));
          const x = delta.x*width, y = delta.y*height;
          const edge = Math.abs(x)>Math.abs(y) ? (x>0?'Right':'Left') : (y>0?'Top':'Bottom');
          assert.equal(frameEdges[noseInFrame(t,orbital).featureIndex],edge,
            `${id} at ${t}, orbital=${orbital}, zoom=${framing?.zoom ?? 1}`);
        }
      }
    }
  }
});

test('shore framing excludes the ground and switches cleanly back to a moving subject', context=>{
  const studio=studioFor(context,false);
  for(const theme of ['solar','wind','yard','sam','laser']){
    const site={id:theme,kind:'shore',theme};
    for(const t of [0,24,48,72]){
      const {scene}=studio.render(site,t,1);
      const {left,top,right,bottom}=studio.subjectBounds();
      assert.ok(left>=0 && top>=0 && right<=1 && bottom<=1 && right-left>.13);
      assert.equal(scene.children.find(o=>o.material?.uniforms?.underway).material.uniforms.underway.value,0);
    }
  }
  const {scene}=studio.render(subject('LOG'),0,1);
  assert.equal(scene.children.find(o=>o.material?.uniforms?.underway).material.uniforms.underway.value,1);
});

test('all five silhouettes stay inside the uncropped photograph, with a steeper satellite view', context => {
  for (const orbital of [false,true]) {
    const studio = studioFor(context,orbital);
    for (const name of ['AIR','SURF','SOUTH','LOG','CARGO']) {
      for (let t=0;t<96;t+=6) {
        const {camera} = studio.render(subject(name),t,1);
        const {left,right,top,bottom} = studio.subjectBounds();
        assert.ok(left>0 && right<1 && top>0 && bottom<1, name + ' at ' + t);
        assert.ok(Math.max(right-left,bottom-top)>.24,name+' '+t+' '+[right-left,bottom-top]);
        assert.equal(camera.position.y>12,orbital);
      }
    }
  }
});

test('each hull has its own repeatable bearing and the harbour pass only runs at shore sites', context=>{
  const studio=studioFor(context,false);
  const get=asset=>{
    const {scene,camera}=studio.render(asset,987,1);
    const uniforms=scene.children.find(o=>o.material?.defines?.PHOTO_SEA).material.uniforms;
    return {matrix:camera.matrixWorld.toArray(),charted:uniforms.shoreline.value,variant:uniforms.variation.value,
      chart:()=>uniforms.coastMap.value,model:scene.children.find(o=>o.visible && o.userData.shoreline)};
  };
  const same=(a,b)=>assert.deepEqual([a.matrix,a.charted,a.variant],[b.matrix,b.charted,b.variant]);
  const one={...subject('SURF'),id:'R-SURF-03'}, two={...one,id:'R-SURF-06'};
  const first=get(one), second=get(two);
  assert.notDeepEqual(first.matrix,second.matrix);
  assert.notEqual(first.variant,second.variant);
  assert.equal(first.charted,0);
  // Each shore scene hands the water the chart of its own coast.
  for(const theme of ['yard','sam']){
    const site=get({kind:'shore',theme,id:'site-'+theme});
    assert.equal(site.charted,1);
    assert.equal(site.chart(),site.model.userData.shoreline.map);
    assert.equal(site.model.name,'Shore · '+theme);
  }
  same(get(one),first);
});
