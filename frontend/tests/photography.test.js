import {flightRoster} from './fixtures/cameras.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {assignDrone, flightWorld} from '../src/autopilot.js';
import {makeClock,pirsAt} from '../src/timeline.js';
import {cameraName,cameraSources,cameraWorld} from '../src/camera-roster.js';
import {assessmentsAt,displayAssessmentsAt,saveAssessment} from '../src/assessments.js';
import {photoCredit,photoEvidence} from '../src/photo-evidence.js';
import {albumHTML} from '../src/album.js';
import {visibilityAt} from '../src/visibility.js';

// Keep the real replay, visibility, grading and shutter logic, replacing the
// viewfinder DOM, GPU and local photo storage for a headless test.
const hooks=registerHooks({
  load(url,context,next){
    const source={
      'camera-console.js': `export function mountCamera(shell,controls){
        shell.controls=controls;
        return {update(state){shell.state=state;},dispose(){}};
      }`,
      'capture.js': `export function createStudio(){return {
        render:(asset,t,quality,phase,mode,source,weather,crop)=>({quality,crop}),
        subjectBounds:()=>({top:.4,bottom:.6,left:.4,right:.6}),dispose(){}
      }}`,
      'film-roll.js': `export const rollAt=async()=>({rows:[]});
        export const saveShot=(world,canvas,photo)=>({...photo});`
    }[url.split('/').at(-1)];
    return source?{format:'module',shortCircuit:true,source}:next(url,context);
  }
});
const {startCamera,modesFor,cameraRole}=await import('../src/photography.js');
hooks.deregister();

test('playback follows retasks through arrival at the chosen speed and preserves the photo requirement',t=>{
  const storage=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:null});
  t.after(()=>{if(storage)Object.defineProperty(globalThis,'localStorage',storage);else delete globalThis.localStorage;});
  const original=globalThis.document;
  globalThis.document={createElement:()=>({getContext:()=>({drawImage(){}})})};
  t.after(()=>{if(original)globalThis.document=original;else delete globalThis.document;});
  const raw={
    id:'camera-replay',duration:3000,
    assets:[
      {id:'cam',side:'blue',kind:'aircraft',name:'Blue',roster:flightRoster[0],route:[{lat:0,lon:0,t:0}]},
      {id:'scene',side:'red',kind:'ship',route:[{lat:0,lon:12,t:0}]}
    ],
    pirs:['bay','island','dock'].map((id,i)=>({id,issued:0,deadline:3000,lat:0,lon:4*(i+1)})),
    weather:[{lat:0,lon:12,radius_km:120,intensity:.1}]
  };
  for(const [time,pir] of [[0,'bay'],[410,'island'],[925,'dock']]){
    assert.ok(assignDrone(raw,'cam',pir,time));
  }
  const world=flightWorld(raw), clock=makeClock(world.duration), shell={};
  let shot;
  const camera=startCamera(shell,world,clock,world.assets[0],{
    renderEarth:()=>({}),onShutter:result=>{shot=result;}
  });
  t.after(()=>camera.dispose());
  for(let i=0;i<2;i++){
    assert.equal(shell.state.flight.eta,600);
    assert.equal(shell.controls.onAdvance,undefined);
    clock.setRate(1);
    shell.controls.onTime('faster');
    shell.controls.onTime('faster');
    clock.play();
    clock.tick(0);
    for(const [t,pir] of [[405,'bay'],[600,'island'],[1010,'dock'],[1524,'dock'],[1525,'dock']]){
      const now=t*1000/120;
      clock.tick(now);
      camera.update(now,true);
      assert.equal(shell.state.flight.pirId,pir);
      assert.equal(shell.state.inTransit,t<1525);
      assert.equal(clock.rate,120);
    }
    assert.equal(clock.t,1525);
    assert.equal(shell.state.flight.arrived,true);
    const crop={zoom:2,x:0,y:0,aspect:4/3};
    assert.deepEqual(shell.state.frame(crop),{quality:1,crop});
    shell.controls.onShutter({width:800,height:600},crop);
    assert.equal(shot.pirId,'dock');
    assert.equal(shot.saved.pirId,shot.pirId);
    assert.equal(shot.saved.t,1525);
    assert.ok(shot.conditions.detail<1);
    clock.seek(0);
    camera.update(performance.now(),true);
  }
});

test('only a sole compatible photo filter overrides the default when opening a flight',t=>{
  const storage=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:null});
  t.after(()=>{if(storage)Object.defineProperty(globalThis,'localStorage',storage);else delete globalThis.localStorage;});
  const source={id:'dual',roster:flightRoster[3],kind:'aircraft',side:'blue',sensor:'SAR',route:[{t:0,lat:0,lon:0}]};
  const satellite={...source,id:'CAPELLA-14',kind:'satellite'};
  const raw={
    id:'filter-choice',duration:2400,assets:[source],satellites:[satellite],
    pirs:[{id:'a',issued:0,deadline:2200,lat:5,lon:9,preferred_sensor:'EO',assets:['secret'],
      evidence_requirements:{minimum_confidence:.28,accepted_sensors:['EO']}},
      {id:'b',issued:0,deadline:2200,lat:8,lon:9,preferred_sensor:'SAR'}]
  };
  assert.ok(assignDrone(raw,'dual','a',0));
  assert.ok(assignDrone(raw,'dual','b',900));
  const world=flightWorld(raw);
  function open(time,filter,camera=world.assets[0]){
    const shell={},clock=makeClock(world.duration);
    clock.seek(time);
    const view=startCamera(shell,world,clock,camera,{filter,renderEarth:()=>({})});
    t.after(()=>view.dispose());
    return shell;
  }
  const automatic=open(30);
  assert.equal(automatic.state.mode,'EO');
  assert.deepEqual(automatic.state.rule,{modes:['EO'],minimum:.28});
  automatic.controls.onMode();
  assert.equal(automatic.state.mode,'SAR');
  assert.equal(open(30,'SAR').state.mode,'SAR');
  const multi=open(930);
  assert.equal(multi.state.mode,'SAR');
  assert.deepEqual(multi.state.rule,{modes:['EO','SAR'],minimum:.6});
  const orbit=open(30,undefined,satellite);
  assert.equal(orbit.state.mode,'SAR');
  assert.equal(orbit.state.rule,undefined);
});

test('a passenger aircraft cannot open a viewfinder even via a direct camera request',()=>{
  const plane={id:'passenger',name:'Passenger',side:'blue',kind:'aircraft',route:[{t:0}]};
  assert.throws(()=>startCamera({}, {assets:[plane]}, {}, plane, {}),/rostered drone or satellite/);
});

test('only rostered cameras can enter the game, take photos and earn credit in a restored watch',t=>{
  // No user data, canvas, network, GPU or browser required.
  for(const [key,value] of Object.entries({
    localStorage:null, document:{createElement:()=>({getContext:()=>({drawImage(){}})})}
  })){
    const original=Object.getOwnPropertyDescriptor(globalThis,key);
    Object.defineProperty(globalThis,key,{configurable:true,value});
    t.after(()=>{if(original)Object.defineProperty(globalThis,key,original);else delete globalThis[key];});
  }
  const route=[{lat:0,lon:0,t:0}];
  const camera={side:'blue',kind:'aircraft',route,sensor:'EO'};
  const drones=flightRoster.map((row,i)=>({...camera,id:['B-EO-01','B-EO-02','B-EO-03','B-SAR-01','B-RF-01'][i],
    name:i===0?'Aster':'Blue 0'+(i+1),displayName:'Blue 0'+(i+1),
    roster:{...row,class:i<3?'MALE':'HALE',unmanned:true}}));
  const orbit={...camera,kind:'satellite',id:'LEGION-4',name:'Orbital'};
  const passenger={...camera,id:'old-flight',name:'Passenger'};
  const unknown={...orbit,id:'UNKNOWN',name:'Other orbit'};
  const scene={id:'scene',side:'red',kind:'ship',route};
  const pir={id:'bay',issued:0,deadline:2400,lat:0,lon:0,assets:[scene.id],
    preferred_sensor:'EO',evidence_requirements:{minimum_confidence:.01,accepted_sensors:['EO']}};
  const raw={id:'mixed-camera-save',duration:2400,assets:[passenger,...drones,scene],
    satellites:[unknown,orbit],pirs:[pir]};
  const match={answer:'Container ship',expected:'Container ship',cue:'Cargo',correct:true};
  const time=600;
  for(const stale of [passenger,unknown]){
    assert.deepEqual(modesFor(stale),[]);
    assert.equal(cameraRole(stale),'No camera');
    assert.equal(assignDrone(raw,stale.id,pir.id,0),false);
    assert.equal(visibilityAt(raw,time,stale.id).size,0);
    assert.throws(()=>startCamera({},raw,makeClock(raw.duration),stale,{}),/rostered drone or satellite/);
    const row={...match,alias:'Contact 01',source:stale.name,mode:'EO',quality:1,t:time,pirId:pir.id};
    saveAssessment(raw,row);
    assert.equal(photoCredit(raw,row),null);
  }
  assert.deepEqual(photoEvidence(raw,time),[]);
  assert.match(albumHTML(raw,time),/<summary>.*0 pts/);
  const playable=cameraWorld(raw);
  const sources=[...cameraSources(playable).values()];
  assert.deepEqual(sources.map(cameraName),['Blue 01','Blue 02','Blue 03','Blue 04','Blue 05','Orbital']);
  assert.equal(visibilityAt(flightWorld(playable),0).get(scene.id).collector,orbit.id);
  for(const drone of drones) assert.ok(assignDrone(playable,drone.id,pir.id,0));
  const world=flightWorld(playable);
  for(const source of cameraSources(world).values()){
    const shell={}, clock=makeClock(world.duration);
    clock.seek(time);
    let exposure;
    const view=startCamera(shell,world,clock,source,{onShutter:shot=>{exposure=shot.saved;}});
    t.after(()=>view.dispose());
    assert.equal(shell.controls.source,cameraName(source));
    assert.equal(shell.state.available,1);
    shell.controls.onShutter({width:800,height:600},{zoom:2,x:0,y:0,aspect:4/3});
    assert.equal(exposure.source,source.name);
    saveAssessment(world,{...exposure,...match});
  }
  const jobs=photoEvidence(world,time);
  assert.deepEqual(jobs.map(job=>job.asset).sort(),sources.map(a=>a.id).sort());
  assert.match(jobs.find(job=>job.asset===drones[0].id).result.explanation,/Blue 01/);
  assert.ok(pirsAt({...world,collections:jobs},time)[0].answer_supported);
  assert.deepEqual(displayAssessmentsAt(world,time).map(row=>row.source).sort(),sources.map(cameraName).sort());
  assert.equal(assessmentsAt(world,time).length,8);
  assert.match(albumHTML(world,time),/Container ship/);
  assert.deepEqual(photoEvidence(world,time-1),[]);
});

test('flight, temporary feed loss and return all follow the same clock',t=>{
  const source={id:'cam',roster:flightRoster[0],kind:'aircraft',side:'blue',sensor:'EO',route:[{t:0,lat:0,lon:0}]};
  const raw={id:'interrupted-arrival',meta:{fictional:true},duration:2400,assets:[source],
    pirs:[{id:'bay',issued:0,deadline:2400,lat:0,lon:4}],
    redMoves:[{asset:'cam',t:120,end:240,art:'breakup'},{asset:'cam',t:900,end:2400,art:'loss'}]};
  assert.ok(assignDrone(raw,'cam','bay',0));
  const world=flightWorld(raw),clock=makeClock(world.duration),shell={};
  const camera=startCamera(shell,world,clock,world.assets[0],{renderEarth:()=>({})});
  t.after(()=>camera.dispose());
  assert.equal(shell.controls.onAdvance,undefined);
  clock.setRate(30);
  clock.play();
  function tick(now){
    clock.tick(now);
    camera.update(now,true);
    assert.equal(shell.state.t,clock.t);
    assert.equal(clock.rate,30);
  }
  tick(0);
  assert.ok(shell.state.inTransit);
  tick(4000);
  assert.equal(clock.t,120);
  assert.equal(shell.state.frame,null);
  assert.equal(shell.state.interruption.end,240);
  shell.controls.onTime('toggle');
  tick(12000);
  assert.equal(clock.t,120);
  assert.equal(clock.playing,false);
  shell.controls.onTime('toggle');
  tick(12000);
  tick(16000);
  assert.equal(clock.t,240);
  assert.equal(shell.state.interruption,undefined);
  assert.ok(shell.state.frame);
  tick(28000);
  assert.equal(clock.t,600);
  assert.equal(shell.state.flight.arrived,true);
  tick(38000);
  assert.equal(clock.t,900);
  assert.equal(shell.state.interruption.untilClose,true);
  assert.equal(shell.state.frame,null);
});

test('an empty orbital view stays on the clock through a brief interruption',t=>{
  const source={id:'LEGION-4',kind:'satellite',side:'blue',sensor:'EO',route:[{t:0,lat:0,lon:0}]};
  const world={id:'interrupted-scene',meta:{fictional:true},duration:1200,assets:[],satellites:[source],
    events:[{kind:'white_inject',id:'pause',t:23,end:28,effects:[
      {type:'availability',operation:'set',target:{asset:source.id},value:false}
    ]}]};
  const clock=makeClock(world.duration),shell={};
  const camera=startCamera(shell,world,clock,source,{renderEarth:()=>({})});
  t.after(()=>camera.dispose());
  assert.equal(shell.controls.onAdvance,undefined);
  clock.setRate(1);
  clock.play();
  clock.tick(0);
  for(let time=22;time<=28;time++){
    clock.tick(time*1000);
    camera.update(time*1000);
    assert.equal(shell.state.t,time);
    const offline=time>=23 && time<28;
    assert.equal(shell.state.interruption?.id,offline?'pause':undefined);
    assert.equal(!!shell.state.frame,!offline);
  }
});
