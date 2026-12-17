import test from 'node:test';
import assert from 'node:assert/strict';
import {gazeObservation,planObservation,inSight,localObservation} from '../src/observed.js';

test('only the cropped ground around a detailed image animates',()=>{
  const spot={x:71000,z:-22000,radius:520};
  assert.equal(planObservation(spot,7),null);
  const view=planObservation(spot,.45);
  const local=localObservation(view,70900,-22030,500);
  assert.equal(local.x,100);
  assert.equal(local.z,30);
  assert.equal(local.eye,null);
  assert.ok(inSight(local,0,0,0,.46));
  assert.ok(!inSight(local,0,0,0,.1));
  assert.ok(!inSight(local,3000,0));
  assert.equal(localObservation(view,0,0,5000),null);
});

test('the cockpit foreground and distant aim have separate work areas',()=>{
  const free={agl:107,alt:272,fov:31,pitch:-1,yaw:90},at={x:-1100,z:800};
  const view=gazeObservation(free,at,{x:4500,z:800},1.84,1700,1680,900);
  const base=localObservation(view,-2000,500,4800);
  assert.equal(base.eye.x,900);
  assert.equal(base.eye.z,300);
  assert.ok(inSight(base,980,301,0,.5));
  assert.ok(!inSight(base,200,300,1));
  assert.ok(!inSight(base,1800,1700,1));
  assert.ok(inSight(base,6500,300));
  assert.ok(!inSight(base,6500,300,0,.5));
  assert.equal(gazeObservation({...free,pitch:40},at,at,1,10,1680,900),null);
});

test('a high vertical look omits streets at the aircraft unless in frame',()=>{
  const free={alt:10200,fov:8,pitch:-60,yaw:90};
  const v=gazeObservation(free,{x:0,z:0},{x:6580,z:0},1,850,1800,1200);
  assert.equal(v.eye,null);
  assert.ok(!inSight(v,0,0));
  assert.ok(inSight(v,6580,0));
  assert.equal(gazeObservation({...free,fov:50},{x:0,z:0},{x:6580,z:0},6,850,1800,1200),null);
});
