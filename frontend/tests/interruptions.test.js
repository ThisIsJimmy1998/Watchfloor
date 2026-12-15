import {flightRoster} from './fixtures/cameras.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {disruptions,gameEvents,interruptionLog,interruptionAt,nextCameraPause,interruptionsAtTime} from '../src/interruptions.js';
import {assignDrone,flightWorld,flightStatus,stopsFor} from '../src/autopilot.js';
import {positionAt} from '../src/timeline.js';
import {visibilityAt} from '../src/visibility.js';
import {coastHold,offshoreLoss} from './fixtures/red-actions.js';

function fixture(id){
  const route=[0,1,2,3,4,5].map(i=>({t:i*600,lon:i/10,lat:0,alt:1}));
  const drone={id:'d',name:'Cloud',roster:flightRoster[0],side:'blue',kind:'aircraft',route};
  const subject={id:'r',side:'red',kind:'ship',route:[route[0]]};
  const pirs=[{id:'bay',title:'Glass Bay',priority:1,lat:0,lon:.4,issued:0,deadline:3000}];
  return {id,duration:3000,pirs,meta:{fictional:true},assets:[drone,subject],satellites:[]};
}
function launched(world){
  for(const asset of world.assets.filter(a=>a.side==='blue')){
    assert.ok(assignDrone(world,asset.id,'bay',0));
  }
  return flightWorld(world);
}

test('Red hold interrupts only the assigned flight, delays arrival, and rewinds',()=>{
  const world=fixture('test-hold');
  world.redMoves=[coastHold('d')];
  assert.equal(assignDrone(world,'d',stopsFor(world)[0].id,0),true);
  const view=flightWorld(world), route=view.assets[0].route;
  assert.equal(flightStatus(view,'d',600).eta,720);
  assert.equal(flightStatus(view,'d',719).arrived,false);
  assert.equal(flightStatus(view,'d',720).arrived,true);
  assert.ok(Math.abs(positionAt(route,540).lon-positionAt(route,640).lon)<1e-9);
  assert.ok(route.every((p,i)=>!i||p.t>route[i-1].t));
  assert.equal(visibilityAt(view,539).size,1);
  assert.equal(interruptionAt(view,'d',540).art,'hold');
  assert.equal(visibilityAt(view,540).size,0);
  assert.equal(visibilityAt(view,659).size,0);
  assert.equal(visibilityAt(view,660).size,1);
  assert.equal(visibilityAt(view,539).size,1);
  assert.deepEqual(flightWorld(view).assets[0].route,route);
});
test('the selected camera cannot borrow another camera’s subjects',()=>{
  let world=fixture('separate');
  const other={...world.assets[0],id:'other',route:[{t:0,lat:0,lon:12}]};
  world.assets.push(other);
  world=launched(world);
  assert.ok(visibilityAt(world,1,'d').has('r'));
  assert.equal(visibilityAt(world,1,'other').size,0);
});

test('final camera outage persists through the handover and rewinds independently',()=>{
  let world=fixture('handover');
  world.duration=86400;
  world.assets.push({...world.assets[0],id:'b'});
  const at=22*3600+15*60;
  world.redMoves=[offshoreLoss('b',at,world.duration)];
  world=launched(world);
  const late=interruptionAt(world,'b',at);
  assert.equal(late.untilClose,true);
  assert.equal(late.end,world.duration);
  assert.equal(disruptions(world).some(event=>event.kind==='camera_restored'),false);
  for(const time of [at,at+400,world.duration]){
    assert.equal(interruptionAt(world,'b',time),late);
    assert.equal(visibilityAt(world,time,'b').size,0);
    assert.ok(visibilityAt(world,time,'d').has('r'));
  }
  assert.equal(interruptionAt(world,'b',at-1),undefined);
  assert.ok(visibilityAt(world,at-1,'b').has('r'));
});

test('scheduled camera pause clears only the affected view and replays on rewind',()=>{
  let world=fixture('scheduled');
  world.assets.push({...world.assets[0],id:'other'});
  const notice={id:'WHITE-02',kind:'white_inject',side:'white',t:80,end:250,
    title:'Calibration',detail:'The camera is offline.',effects:[
      {type:'availability',operation:'set',value:false,target:{asset:'d'},start:100,end:200},
      {type:'availability',operation:'set',value:true,target:{asset:'other'},start:100,end:200},
      {type:'availability',operation:'set',value:false,target:{},start:100,end:200}
    ]};
  world.events=[notice,{id:'recovery',kind:'white_recovery',t:250,recovers:notice.id}];
  world=launched(world);
  for(const t of [99,100,199.9,200,150,90]){
    const offline=t>=100&&t<200;
    const pause=interruptionAt(world,'d',t);
    assert.equal(pause?.id,offline?notice.id:undefined);
    assert.deepEqual(interruptionsAtTime(world,t),new Set(offline?['d']:[]));
    assert.equal(visibilityAt(world,t,'d').has('r'),!offline);
    assert.ok(visibilityAt(world,t,'other').has('r'));
    assert.equal(interruptionAt(world,'other',t),undefined);
  }
  assert.equal(interruptionAt(world,'d',100).end,200);
  assert.equal(interruptionAt(world,'d',100).title,notice.title);
  assert.deepEqual(gameEvents(world,world.events).filter(e=>e.t<500),world.events);
  assert.deepEqual(disruptions(world),disruptions({...world,events:[]}));
});

test('a scheduled pause overlapping a hold keeps the camera offline until both end',()=>{
  let world=fixture('overlap');
  world.redMoves=[coastHold('d')];
  world.events=[{id:'pause',kind:'white_inject',side:'white',t:600,end:800,effects:[
    {type:'availability',operation:'set',value:false,target:{asset:'d'},start:600,end:800}
  ]}];
  world=launched(world);
  assert.equal(interruptionAt(world,'d',600).art,'hold');
  assert.equal(interruptionAt(world,'d',660).id,'pause');
  assert.equal(visibilityAt(world,799,'d').size,0);
  assert.ok(visibilityAt(world,800,'d').has('r'));
  assert.equal(interruptionAt(world,'d',539),undefined);
});

test('the Red activity log preserves long outages without disclosing future decisions',()=>{
  const world=fixture('log');
  world.satellites.push({id:'feed', name:'Second feed'});
  world.redMoves=[offshoreLoss('d',90,world.duration), ...Array.from({length:5},(_,i)=>({
    asset:'feed',start:400+i*200,t:500+i*200,end:570+i*200,art:'glare',setting:'glare'
  }))];
  const at=t=>{
    const {open,recent}=interruptionLog(world,t);
    return [open.map(row=>row.t),recent.map(row=>row.t)];
  };
  assert.deepEqual(at(89),[[],[]]);
  assert.deepEqual(at(480),[[90],[]]);
  assert.deepEqual(at(500),[[500,90],[]]);
  assert.deepEqual(at(570),[[90],[500]]);
  assert.deepEqual(at(world.duration),[[90],[1300,1100,900,700]]);
  assert.deepEqual(at(450),[[90],[]]);
});

test('an accelerated frame can find successive pauses without publishing events early',()=>{
  const w=fixture('long-frame');
  w.redMoves=[{asset:'d',art:'breakup',start:90,t:150,end:210},
    {asset:'d',art:'breakup',start:250,t:290,end:315}];
  assert.equal(nextCameraPause(w,'d',10).t,150);
  assert.equal(nextCameraPause(w,'d',165).t,150);
  assert.equal(nextCameraPause(w,'d',210).t,290);
  assert.equal(nextCameraPause(w,'d',315),undefined);
  assert.equal(nextCameraPause(w,'other',100),undefined);
  assert.deepEqual(interruptionLog(w,10),{open:[],recent:[]});
  assert.equal(interruptionLog(w,210).recent.length,1);
});
