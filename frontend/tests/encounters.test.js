import {flightRoster} from './fixtures/cameras.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {assignDrone,flightWorld,stopsFor,flightStatus} from '../src/autopilot.js';
import {disruptions,interruptionAt,interruptionsAtTime,gameEvents} from '../src/interruptions.js';
import {visibilityAt} from '../src/visibility.js';
import {createSkyPair} from '../src/flyby.js';
import {offshoreLoss,redActions} from './fixtures/red-actions.js';
import * as THREE from 'three';

function watch(id) {
  const route=Array.from({length:8},(_,i)=>({t:i*1500,lat:0,lon:i/100,alt:1}));
  const camera={id:'1',side:'blue',kind:'aircraft',name:'Aster',roster:flightRoster[0],route};
  const pirs=['Bay','Beach','Pier'].map((title,i)=>({
    id:'PIR-'+i,title,lat:0,lon:(i+1)/100,issued:0,priority:1,deadline:10400-i
  }));
  return {id,duration:10400,pirs,meta:{fictional:true},assets:[camera,{...camera,id:'2',name:'Cirrus',roster:flightRoster[1]},
    {id:'r',name:'Hidden',side:'red',kind:'ship',route}],satellites:[]};
}
test('Red actions change camera availability and replay on seek',()=>{
  const world=watch('red-actions');
  world.redMoves=redActions('1','2');
  const events=gameEvents(world,[]);
  const pauses=events.filter(e=>e.kind==='camera_pause');
  assert.deepEqual(pauses.map(e=>e.setting),['coast','glare','offshore']);
  for(const pause of pauses){
    const {asset,t,end}=pause;
    const interval=events.filter(e=>e.t>=t&&e.t<=end);
    const expected=[['camera_pause',asset,t]];
    if(pause.setting==='offshore'){
      assert.ok(pause.lost);
      assert.equal(end,world.duration);
    }else expected.push(['camera_restored',asset,end]);
    assert.deepEqual(interval.map(e=>[e.kind,e.asset,e.t]),expected);
    for(const time of [t-1,t,end,end-1,t-1,t]){
      const interrupted=time>=t&&(time<end||pause.lost);
      assert.equal(interruptionAt(world,asset,time),interrupted?pause:undefined);
      assert.deepEqual([...interruptionsAtTime(world,time)],interrupted?[asset]:[]);
    }
  }
  assert.deepEqual(gameEvents(world,[]),events);
});
test('assignments create no automatic cut and changing destination preserves independent Red actions',()=>{
  const world=watch('album-arrival');
  const departing=world.assets[1];
  assert.ok(assignDrone(world,'1',stopsFor(world)[0].id,0));
  assert.ok(assignDrone(world,departing.id,stopsFor(world)[1].id,0));
  const assigned=flightWorld(world);
  const eta=flightStatus(assigned,departing.id,10).eta;
  assert.equal(flightStatus(assigned,departing.id,eta).arrived,true);
  assert.deepEqual(disruptions(assigned),[]);
  assert.equal(visibilityAt(assigned,eta+18,departing.id).size,1);

  const move=offshoreLoss(departing.id);
  const scene=flightWorld({...assigned,redMoves:[move]});
  const events=disruptions(scene);
  assert.deepEqual(events.map(e=>[e.kind,e.asset,e.t]),[
    ['camera_pause',departing.id,move.t],
  ]);
  assert.ok(assignDrone(scene,departing.id,stopsFor(scene)[2].id,120));
  const changed=flightWorld(scene);
  assert.notEqual(flightStatus(changed,departing.id,120).eta,eta);
  assert.deepEqual(changed.redMoves,[move]);
  for (const view of [scene,changed,flightWorld(changed)]) {
    assert.deepEqual(disruptions(view),events);
    assert.equal(gameEvents(view,[]).filter(e=>e.id===events[0].id).length,1);
    assert.equal(visibilityAt(view,move.t-1,departing.id).size,1);
    assert.equal(visibilityAt(view,move.t,departing.id).size,0);
    assert.equal(visibilityAt(view,move.end-1,'1').size,1);
    assert.equal(visibilityAt(view,move.end,departing.id).size,0);
    assert.equal(visibilityAt(view,view.duration,departing.id).size,0);
    assert.equal(flightStatus(view,departing.id,move.t),null);
    assert.equal(assignDrone(view,departing.id,'PIR-0',move.end),false);
    assert.ok(flightStatus(view,departing.id,move.t-1));
    assert.equal(visibilityAt(view,move.t,departing.id).size,0);
  }
});
test('live sky art gives each jet its own design and finish without a camera or overlay',()=>{
  const pair=createSkyPair();
  assert.equal(pair.children.length,2);
  const [a,b]=pair.children;
  assert.ok(a.isMesh&&b.isMesh);
  // The two designs no longer share one skin, only the builder and shader.
  assert.notEqual(a.geometry,b.geometry);
  assert.notDeepEqual(a.geometry.attributes.position.array,b.geometry.attributes.position.array);
  assert.notEqual(a.material,b.material);
  for(const {geometry} of [a,b]){
    const {attributes,index}=geometry;
    assert.ok(index.count>0&&index.array.every(i=>i<attributes.position.count));
    for(const key of ['position','normal','color','glazed','lamp']){
      assert.equal(attributes[key].count,attributes.position.count);
      assert.ok(attributes[key].array.every(Number.isFinite));
    }
    assert.deepEqual(new Set(attributes.glazed.array),new Set([0,1]));
  }
  const shader={...THREE.ShaderLib.standard,uniforms:{}};
  a.material.onBeforeCompile(shader);
  assert.match(shader.vertexShader,/vGlazed = glazed/);
  assert.match(shader.fragmentShader,/if \(vGlazed/);
});
