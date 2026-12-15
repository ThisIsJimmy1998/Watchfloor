import test from 'node:test';
import assert from 'node:assert/strict';
import {flightRoster} from './fixtures/cameras.js';
import {cameraName,cameraViewLabel,cameraWorld,droneClass,isCamera,isDrone} from '../src/camera-roster.js';
import {assignDrone,flightWorld,isParked} from '../src/autopilot.js';

const route=[{t:0,lat:0,lon:0}];
const fleet=flightRoster.map((roster,i)=>({id:'slot'+i,kind:'aircraft',side:'blue',route,roster}));

test('the original five remain assignable and start parked',()=>{
  const world=flightWorld(cameraWorld({id:'original-roster',assets:fleet}));
  assert.deepEqual(world.assets.map(droneClass),['MALE','MALE','MALE','HALE','HALE']);
  assert.ok(world.assets.every(a=>isDrone(a) && isParked(a,0)));
});

test('migrated names and padded slot IDs preserve the original archive keys',()=>{
  const saved={...fleet[3],name:'Old camera',displayName:'Blue 02',
    roster:{...flightRoster[3],id:'MQ4C-01',class:'HALE',unmanned:true}};
  assert.equal(isDrone(saved),true);
  assert.equal(cameraName(saved),'Blue 02');
  assert.equal(cameraViewLabel(saved),'View via Blue 02');
  const satellite={id:'CAPELLA-14',name:'CAPELLA-14 (ACADIA-4)',side:'blue',kind:'satellite',route};
  assert.equal(cameraViewLabel(satellite),'View via CAPELLA-14');
  assert.equal(cameraName(satellite),'CAPELLA-14 (ACADIA-4)');
  assert.equal(saved.name,'Old camera');
  assert.equal(saved.roster.id,'MQ4C-01');
});

test('aircraft kind alone, conflicting metadata and unknown types cannot open cameras or be assigned',()=>{
  const roster=flightRoster[0];
  for(const override of [
    {roster:null},{kind:'drone',roster:null},{side:'red'},{kind:'ship'},{route:[]},
    {roster:{...roster,type:'Passenger'}},{roster:{...roster,id:'unknown'}},
    {roster:{...roster,class:'HALE'}},{roster:{...roster,unmanned:false}}
  ]){
    const asset={...fleet[0],...override};
    assert.equal(isCamera(asset),false);
    const world={assets:[asset],pirs:[{id:'p',lat:0,lon:0,issued:0,deadline:100}]};
    assert.equal(assignDrone(world,asset.id,'p',0),false);
  }
});

test('only original cameras and their reports survive projection, with passenger subjects unchanged',()=>{
  const satellites=['LEGION-4','LEGION-6','CAPELLA-14','CAPELLA-13','PNEO-4','SKYSAT-C3','ICEYE-X49','UMBRA-07']
    .map(id=>({id,kind:'satellite',side:'blue',route}));
  const subject={id:'civil',side:'red',kind:'aircraft',route};
  const generic={id:'unknown',kind:'aircraft',side:'blue',route};
  const raw={assets:[generic,subject,...fleet],satellites:[...satellites,{...satellites[0],id:'other'}],
    collections:['civil','unknown','other','slot0','LEGION-6'].map(asset=>({asset}))};
  const before=structuredClone(raw);
  const world=cameraWorld(raw);
  assert.deepEqual(world.assets,[subject,...fleet.map((a,i)=>({...a,sensor:['EO','EO','EO','RADAR','SAR'][i]}))]);
  assert.deepEqual(world.satellites,satellites.map((a,i)=>({...a,sensor:['EO','EO','SAR','SAR'][i%4]})));
  assert.deepEqual(world.collections.map(job=>job.asset),['slot0','LEGION-6']);
  assert.deepEqual(raw,before);
});

test('restoring a watch corrects stale filter hints without changing saved photos or IDs',()=>{
  const triton={...fleet[3],id:'B-SAR-01',sensor:'SAR',name:'Cirrus 01',displayName:'Blue 02',
    roster:{...fleet[3].roster,id:'MQ4C-01'}};
  const hawk={...fleet[4],id:'B-RF-01',sensor:'RF',name:'Prism 01',displayName:'Blue 03'};
  const orbit={id:'LEGION-4',route,side:'blue',kind:'satellite',sensor:'SAR'};
  const shot={asset:triton.id,result:{sensor:'EO'}};
  const raw={assets:[triton,hawk],satellites:[orbit],collections:[shot]};
  const before=structuredClone(raw);
  const world=cameraWorld(raw);
  assert.deepEqual(world.assets,[{...triton,sensor:'RADAR'},{...hawk,sensor:'SAR'}]);
  assert.deepEqual(world.satellites,[{...orbit,sensor:'EO'}]);
  assert.deepEqual(world.collections,[shot]);
  assert.deepEqual(cameraWorld(world),world);
  assert.deepEqual(raw,before);
});

test('White Cell names the current camera in each outage and recovery, preserving saved records',()=>{
  const assets=[{...fleet[0],id:'B-EO-01',name:'Blue 01'},{...fleet[4],id:'B-RF-01',name:'Blue 05'}];
  const events=['WHITE-02','WHITE-10'].flatMap((id,i)=>{
    const asset=assets[i].id;
    return [
      {id,asset,kind:'white_inject',t:100,end:200,title:'Former name',detail:'Old description',
        effects:[{type:'availability',target:{asset},operation:'set',value:false,reason:'Old description'}]},
      {id:id+'-RECOVERY',recovers:id,t:200,kind:'white_recovery',title:'Former name',detail:'Old description'}
    ];
  });
  const other={id:'WHITE-03',kind:'white_inject',title:'Weather'};
  const world={assets,events:[...events,other]};
  const before=structuredClone(world);
  const view=cameraWorld(world);
  for(const [i,asset] of assets.entries()){
    const notice=view.events[i*2], restored=view.events[i*2+1];
    assert.equal(notice.title,asset.name+' camera temporarily unavailable');
    assert.equal(restored.title,asset.name+' camera restored');
    assert.equal(notice.recovery,restored.detail);
    assert.deepEqual(notice.effects,[{...events[i*2].effects[0],reason:notice.detail}]);
    assert.deepEqual([notice.t,notice.end,restored.t],[100,200,200]);
  }
  assert.deepEqual(view.events.at(-1),other);
  assert.deepEqual(world,before);
  const migrated={...assets[1],name:'Prism 01',displayName:'Blue 03'};
  const legacy=cameraWorld({...world,assets:[assets[0],migrated]});
  assert.match(legacy.events[2].title,/Blue 03/);
  assert.match(legacy.events[3].detail,/Blue 03/);
  assert.doesNotMatch(JSON.stringify(legacy.events),/Prism|Former name|Old description|Blue 05/);
});
