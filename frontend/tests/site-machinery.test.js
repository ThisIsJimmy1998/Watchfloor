import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {world} from './helpers.js';
import {threatPlaces} from '../src/country-places.js';
import {buildSiteScene} from '../src/scenes-sites.js';
import {simulate,siteState} from '../src/game.js';

test('returning to a battery shows continuous vehicle travel followed by stabilisation and lift',()=>{
  const sim=simulate(world), site=world.threats.find(s=>s.id==='HQ9-YL');
  const detected=125.75, start=detected+world.meta.red.alert_after*3600;
  sim.detections.push({sector:site.sector,t:detected});
  const stateAt=t=>siteState(world,sim,site,t);
  assert.equal(stateAt(start-.1).erected,2);
  assert.equal(stateAt(start).raisedAt[2],start);
  const scene=buildSiteScene({...threatPlaces(world).find(p=>p.site===site),stateAt},world);
  try{
    const truck=scene.group.getObjectByName('launcher carrier');
    const pack=truck.getObjectByName('canister pack');
    const legs=truck.getObjectByName('stabilisers');
    const at=s=>{
      scene.animate(start+s,null);
      truck.updateWorldMatrix(true,true);
      return {position:truck.position.clone(),pitch:pack.rotation.z,down:legs.visible};
    };
    const before=at(-20),last=at(-.001),initial=at(0),moving=at(10);
    assert.ok(before.position.distanceTo(last.position)>.5);
    assert.ok(last.position.distanceTo(initial.position)<.005);
    assert.notDeepEqual(moving.position,initial.position);
    assert.equal(moving.down,false);
    assert.equal(moving.pitch,0);
    const ready=at(44),midway=at(68),up=at(89);
    assert.equal(ready.down,true);
    assert.equal(ready.pitch,0);
    assert.equal(midway.pitch,Math.PI/4);
    assert.deepEqual(ready.position,up.position);
    assert.equal(up.pitch,Math.PI/2);
    const by=()=>new THREE.Box3().setFromObject(pack,true);
    const erected=by();
    assert.ok(erected.max.y>10 && erected.min.y>3);
    assert.deepEqual(at(10),moving,'photo replay ignores traversal order');
    assert.ok(by().max.y<7);
    assert.deepEqual(at(89),up);
  }finally{scene.dispose();}
});

test('both optical instruments rotate together and use sensor tones',()=>{
  const place=threatPlaces(world).find(p=>p.threat==='laser');
  const tracking={bearing:58,elevation:61};
  const scene=buildSiteScene({...place,stateAt:()=>({tracking,firing:null})},world);
  try{
    scene.animate(61);
    const scopes=[];
    scene.group.traverse(o=>{if(o.name==='Beam director') scopes.push(o);});
    assert.equal(scopes.length,2);
    for(const telescope of scopes){
      assert.ok(telescope.geometry.attributes.tone);
      assert.ok(telescope.geometry.index.count>500);
      assert.ok(Math.abs(telescope.parent.rotation.y-122*Math.PI/180)<1e-9);
      assert.ok(Math.abs(telescope.rotation.x+61*Math.PI/180)<1e-9);
    }
  }finally{scene.dispose();}
});
