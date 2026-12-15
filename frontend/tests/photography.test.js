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
    assert.equal(clock.rate,120);
    assert.equal(clock.playing,true);
    clock.tick(1525*1000/120+1000);
    assert.equal(clock.t,1645);
    assert.equal(shot.saved.t,1525);
    assert.ok(shot.conditions.detail<1);
    clock.seek(0);
    camera.update(performance.now(),true);
  }
});

test('the game roster fixes each camera mode even if an assignment asks for another',t=>{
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
  assert.equal(automatic.state.mode,'RADAR');
  assert.deepEqual(automatic.state.rule,{modes:['EO'],minimum:.28});
  assert.equal(automatic.controls.onMode,undefined);
  assert.equal(open(30,'EO').state.mode,'RADAR');
  const multi=open(930);
  assert.equal(multi.state.mode,'RADAR');
  assert.deepEqual(multi.state.rule,{modes:['EO','RADAR'],minimum:.6});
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
    preferred_sensor:'EO',evidence_requirements:{minimum_confidence:.01,accepted_sensors:['EO','SAR']}};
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
    assert.equal(exposure.sourceId,source.id);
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

test('orbital photos keep the projected pixels and shutter-time grade through a change in weather',t=>{
  const original=globalThis.document;
  globalThis.document={createElement:()=>({
    getContext(){return {drawImage:image=>{this.image=image;}};}
  })};
  t.after(()=>{if(original)globalThis.document=original;else delete globalThis.document;});
  const route=[{lat:0,lon:0,t:0}];
  for(const [id,mode] of [['LEGION-4','EO'],['CAPELLA-14','SAR']]){
    const satellite={id,kind:'satellite',name:'Orbit',side:'blue',route};
    const world={id:'clear-picture-'+id,duration:7200,satellites:[satellite],
      assets:[{id:'scene',kind:'ship',side:'red',route}],
      weather:[{lat:0,lon:-2,radius_km:100,velocity_lon:2,intensity:.9}]};
    const clock=makeClock(world.duration),shell={};
    let shot;
    const camera=startCamera(shell,world,clock,satellite,{onShutter:result=>{shot=result;}});
    t.after(()=>camera.dispose());
    const crop={zoom:6,x:.15,y:-.05,width:2400,height:1350};
    assert.equal(shell.state.mode,mode);
    assert.deepEqual(shell.state.frame(crop),{quality:1,crop});
    assert.equal(shot,undefined);
    const preview={width:2400,height:1350};
    shell.controls.onShutter(preview,crop);
    assert.equal(shot.frame.image,preview);
    assert.deepEqual([shot.frame.width,shot.frame.height],[2400,1350]);
    assert.equal(shot.saved.conditions.detail,shell.state.conditions.detail);
    assert.equal(shot.saved.quality,shot.saved.conditions.detail*shot.saved.conditions.framing);
    clock.seek(3600);
    camera.update(1,true);
    assert.equal(shell.state.frame.crop,undefined);
    assert.ok(shell.state.frame.quality<shot.saved.conditions.detail);
    assert.equal(shot.saved.t,0);
  }
});

test('an open single-pass camera returns to Earth, excludes subjects and restores them on rewind',t=>{
  const route=[{lat:0,lon:0,t:0}];
  const source={id:'pass-camera',kind:'aircraft',name:'Flight',side:'blue',roster:flightRoster[0],route};
  const raw={id:'pass-photo',duration:3600,meta:{fictional:true},
    assets:[source,{id:'scene',kind:'ship',side:'red',route}],
    pirs:[{id:'PIR-02',issued:0,deadline:3600,lat:0,lon:0}]};
  assert.ok(assignDrone(raw,source.id,'PIR-02',0));
  const world=flightWorld(raw),clock=makeClock(world.duration),shell={};
  clock.seek(600);
  const camera=startCamera(shell,world,clock,world.assets[0],{
    renderEarth:()=>({earth:true}),onShutter:()=>assert.fail('return cannot take a photo')
  });
  t.after(()=>camera.dispose());
  const flight=shell.state.flight;
  assert.ok(flight.oneWay && flight.arrived);
  assert.equal(shell.state.available,1);
  shell.controls.onEarth();
  for(const at of [flight.passEnd,flight.returnAt]){
    clock.seek(at);
    camera.update(1,true);
    assert.ok(shell.state.inTransit && shell.state.frame.earth);
    assert.equal(shell.state.available,0);
    shell.controls.onShutter({},{});
  }
  clock.seek(600);
  camera.update(1,true);
  assert.equal(shell.state.available,1);
});

test('a live flyby crosses the picture once and never becomes a persistent drone photo',t=>{
  const route=[{t:0,lat:0,lon:0}];
  const source={id:'cam',name:'Cloud',roster:flightRoster[0],kind:'aircraft',side:'blue',route};
  const world={id:'instant-pass',meta:{fictional:true},duration:2400,assets:[source,
    ...['R-AIR-01','R-PATROL-02'].map(id=>({id,kind:'aircraft',side:'red',route})),
    {id:'r',side:'red',kind:'ship',route}],
    satellites:[{id:'LEGION-4',kind:'satellite',side:'blue',route}],
    redMoves:[{asset:'cam',start:20,t:100,end:160,art:'loss',setting:'offshore'}]};
  const shell={},clock=makeClock(world.duration);
  const camera=startCamera(shell,world,clock,source,{preferred:'R-AIR-01',onShutter:()=>assert.fail('flyby became a photo')});
  t.after(()=>camera.dispose());
  function at(time){
    clock.seek(time);camera.update(performance.now(),true);return shell.state;
  }
  assert.deepEqual([...visibilityAt(world,80,source.id).keys()],['r']);
  assert.ok(visibilityAt(world,80,'LEGION-4').has('R-AIR-01'));
  assert.equal(at(99).available,1);
  assert.equal(at(99).flyby,false);
  assert.equal(at(99.85).flyby,true);
  shell.controls.onShutter({}, {});
  for(const time of [100,160,2400]){
    const view=at(time);
    assert.equal(view.available,0);
    assert.equal(view.frame,null);
    assert.ok(view.interruption.lost);
    assert.match(view.interruption.title,/Aircraft lost/);
  }
  assert.equal(at(99.85).flyby,true);
  assert.equal(at(99).available,1);
  assert.equal(at(100).available,0);
});
