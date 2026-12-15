import test from 'node:test';
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {flightRoster} from './fixtures/cameras.js';
import {coastalStories} from '../src/coastal-stories.js';
import {cameraWorld} from '../src/camera-roster.js';
import {assignDrone,flightWorld,stopsFor} from '../src/autopilot.js';
import {DURATION,makeClock,pirsAt} from '../src/timeline.js';
import {aliasFor,visibilityAt} from '../src/visibility.js';
import {photoCredit,photoEvidence} from '../src/photo-evidence.js';
import {saveAssessment} from '../src/assessments.js';
import {canAnalyzeArtwork} from '../src/photo-history.js';
import {rollAt} from '../src/film-roll.js';

// Keep the working camera, studio, shutter, roll, projection and game rules.
// Substitute only GPU submission and the visual controls. Expose the same
// question lookup used by the live and archived review, as in the campaign.
const hooks=registerHooks({
  load(url,context,next){
    if(url.endsWith('/imagery.css'))return {format:'module',source:'',shortCircuit:true};
    if(url.endsWith('/camera-console.js'))return {format:'module',shortCircuit:true,source:
      'export function mountCamera(shell,controls){shell.controls=controls;return {update(s){shell.state=s},dispose(){}}}'};
    const result=next(url,context);
    if(url.endsWith('/imagery.js'))return {...result,source:result.source+'\nexport {questionFor};'};
    if(url.endsWith('/capture.js'))return {...result,source:result.source.toString()
      .replace('new THREE.WebGLRenderer(','new TestRenderer(')+`
        class TestRenderer {
          shadowMap={};
          domElement={};
          setSize(width,height){Object.assign(this.domElement,{width,height});}
          render(scene,camera){
            scene.updateMatrixWorld();
            camera.updateMatrixWorld();
            this.domElement.sites=scene.children.filter(n=>n.visible&&n.name.startsWith('Shore · ')).map(n=>n.name);
          }
          dispose(){}
          forceContextLoss(){}
        }`};
    return result;
  }
});
const {startCamera}=await import('../src/photography.js');
const {questionFor}=await import('../src/imagery.js');
hooks.deregister();

const hour=3600;
const sites=[
  ['Haikou','yard','Shipyard','Gantry and cradle'],
  ['Yangjiang','solar','Solar farm','Rows of blue panels'],
  ['Shantou','wind','Coastal wind farm','Three tall rotors'],
  ['Sanya','sam','HQ-9B surface-to-air missile battery','Canisters on rigid 8×8 trucks'],
  ['Beihai','laser','Laser dazzler site','Dome with an open slit']
];

test.beforeEach(context=>{
  const canvas=()=>({
    getContext:()=>({drawImage(){}}),
    toDataURL:()=>'data:image/jpeg;base64,AA==',
    toBlob:(callback,type)=>callback(new Blob(['test'],{type}))
  });
  for(const [name,value] of Object.entries({localStorage:null,document:{createElement:canvas},indexedDB:undefined})){
    const original=Object.getOwnPropertyDescriptor(globalThis,name);
    Object.defineProperty(globalThis,name,{configurable:true,value});
    context.after(()=>{if(original)Object.defineProperty(globalThis,name,original);else delete globalThis[name];});
  }
});

function fixture(id){
  const route=[{t:0,lat:0,lon:0,alt:1}];
  const fleet=flightRoster.map((roster,i)=>({
    id:'d'+i,name:'Camera '+i,roster,kind:'drone',side:'blue',route
  }));
  const traffic=['R-CARGO-01','R-SURF-02','R-LOG-01'].map(id=>({id,kind:'ship',side:'red',fictional:true}));
  const passenger={...fleet[0],id:'passenger',name:'Passenger',kind:'aircraft',roster:null};
  const base={id,seed:42,epoch:'2026-02-03T00:00:00Z',duration:DURATION,meta:{fictional:true},
    pirs:[],events:[],collections:[],satellites:[],assets:[...fleet,passenger,...traffic]};
  const aliases=traffic.map(a=>aliasFor(base,a.id));
  const world=coastalStories(cameraWorld(base));
  // Put an unrelated vessel in every frame. Selection must work even if
  // the vessel and the requested site start with equal clarity.
  for(const [i,a] of traffic.entries()){
    const {lat,lon}=world.coastStops[i];
    a.route=[{t:0,lat,lon,alt:0}];
    assert.equal(aliasFor(world,a.id),aliases[i]);
    assert.equal(aliases[i],'Contact 0'+(i+1));
  }
  for(const [i,cam] of ['d0','d3','d4','d1'].entries()){
    const pir=world.pirs[i];
    assert.ok(assignDrone(world,cam,pir.id,pir.issued));
  }
  return {world:flightWorld(world),passenger};
}

function camera(context,world,id,t,preferred){
  const shell={}, clock=makeClock(DURATION);
  clock.seek(t);
  const source=[...world.assets,...world.satellites].find(a=>a.id===id);
  const camera=startCamera(shell,world,clock,source,{
    preferred,renderEarth:()=>({sites:[]}),onShutter:shot=>{shell.shot=shot;}
  });
  context.after(()=>camera.dispose());
  const frame=()=>typeof shell.state.frame==='function'?shell.state.frame(crop):shell.state.frame;
  const crop={zoom:1.5,x:0,y:0,width:960,height:720};
  return {
    shell,frame,
    at(time){clock.seek(time);camera.update(performance.now(),true);},
    async expose(){
      const canvas=frame();
      shell.controls.onShutter(canvas,crop);
      const shot=shell.shot;
      assert.equal(await shot.saved,'session');
      return shot;
    }
  };
}

function identify(shot){
  const q=questionFor(shot.asset,shot.t);
  const {index,featureIndex=index,options}=q;
  const [answer,,cue]=options[index];
  const observed=options[featureIndex][1];
  return {t:shot.t,pirId:shot.pirId,alias:shot.alias,source:shot.source,sourceId:shot.sourceId,quality:shot.quality,
    mode:shot.mode,answer,expected:answer,observed,cue,correct:true};
}

test('the new city briefs preserve contact numbering and the review feature fallback for each model',()=>{
  const {world}=fixture('city-briefs');
  assert.deepEqual(stopsFor(world,3*hour).map(p=>p.name),['Haikou','Yangjiang','Shantou','Sanya','Haikou']);
  const stops=stopsFor(world,4*hour);
  assert.deepEqual(stops.map(p=>p.name),['Haikou','Yangjiang','Shantou','Sanya','Beihai','Haikou']);
  for(const [i,stop] of stops.entries()){
    const asset=world.assets.find(a=>a.id===stop.subject);
    const site=i%5;
    const [city,theme,subject,feature]=sites[site];
    assert.equal(asset.theme,theme);
    assert.equal(asset.name,city);
    assert.ok(stop.title.includes(city));
    assert.equal(aliasFor(world,asset.id),'Coast 0'+(site+1));
    const brief=world.pirs.find(p=>p.id===stop.id);
    assert.deepEqual(brief.assets,[asset.id]);
    for(const orbital of [false,true]){
      const {index,featureIndex=index,options,category,sketches}=questionFor(asset,13*hour,orbital);
      assert.equal(category,'shore site');
      assert.equal(options[index][0],subject);
      assert.equal(options[featureIndex][1],feature);
      assert.ok(options[index][2] && sketches[index]);
    }
    assert.equal(canAnalyzeArtwork({},asset),theme!=='yard');
  }
  assert.doesNotMatch(JSON.stringify([stops,world.events]),/Hội An|Vũng Tàu|San Fernando|La Union/);
});

test('three simultaneous cameras open distinct scenes and the saved ship frames do not satisfy shore briefs',async context=>{
  const {world,passenger}=fixture('simultaneous');
  const t=4*hour;
  const correct=[];
  assert.equal(visibilityAt(world,t,'d2').size,0);
  assert.throws(()=>startCamera({},world,makeClock(),passenger,{}),/rostered/);
  for(const [i,id] of ['d0','d3','d4'].entries()){
    const {subject}=world.coastStops[i];
    const visible=visibilityAt(world,t,id);
    assert.deepEqual([...visible.keys()].filter(key=>key.startsWith('COAST-')),[subject]);
    // Asking for a different, unavailable site must never switch cameras.
    const view=camera(context,world,id,t,world.coastStops[(i+1)%3].subject);
    assert.deepEqual(view.frame().sites,['Shore · '+sites[i][1]]);
    const shot=await view.expose();
    assert.equal(shot.asset.id,subject);
    assert.equal(shot.pirId,'PIR-'+(15+i));
    assert.equal(shot.mode,['EO','RADAR','SAR'][i]);
    const row=identify(shot);
    assert.equal(row.answer,sites[i][2]);
    assert.equal(row.observed,sites[i][3]);
    assert.ok(photoCredit(world,row).eligible);
    correct.push(row);
    view.shell.controls.onCycle(1);
    assert.deepEqual(view.frame().sites,[]);
    const ship=identify(await view.expose());
    assert.equal(ship.alias,'Contact 0'+(i+1));
    assert.equal(photoCredit(world,ship).eligible,false);
    saveAssessment(world,ship);
  }
  const {rows}=await rollAt(world,t);
  assert.equal(rows.length,6);
  assert.equal(new Set(rows.map(row=>row.shotId)).size,6);
  assert.deepEqual(photoEvidence(world,t),[]);
  for(const [i,row] of correct.entries()){
    const other={...row,pirId:correct[(i+1)%3].pirId};
    assert.equal(photoCredit(world,other).eligible,false);
    saveAssessment(world,other);
  }
  assert.deepEqual(photoEvidence(world,t),[]);
  for(const row of correct)saveAssessment(world,row);
  assert.deepEqual(photoEvidence(world,t).map(j=>[j.pir,j.asset]).sort(),
    [['PIR-15','d0'],['PIR-16','d3'],['PIR-17','d4']]);
});

test('the second Haikou assignment needs its own color shots on both sides of the break',async context=>{
  const {world}=fixture('evening-return');
  const t=4*hour;
  const early=camera(context,world,'d0',t);
  const follow=camera(context,world,'d1',t);
  const earlier=identify(await early.expose());
  const first=identify(await follow.expose());
  assert.equal(earlier.alias,first.alias);
  assert.deepEqual([earlier.pirId,first.pirId],['PIR-15','PIR-18']);
  saveAssessment(world,earlier);
  assert.deepEqual(photoEvidence(world,t).map(j=>j.pir),['PIR-15']);
  saveAssessment(world,first);
  const status=t=>pirsAt({...world,collections:photoEvidence(world,t)},t).find(p=>p.id==='PIR-18');
  assert.equal(status(t).status,'partial');
  follow.at(10*hour);
  const gap=identify(await follow.expose());
  assert.equal(photoCredit(world,gap).eligible,false);
  saveAssessment(world,gap);
  follow.at(13*hour);
  assert.deepEqual(follow.frame().sites,['Shore · yard']);
  const evening=identify(await follow.expose());
  assert.equal(evening.mode,'EO');
  assert.equal(evening.answer,first.answer);
  assert.ok(photoCredit(world,evening).eligible);
  saveAssessment(world,evening);
  assert.equal(status(13*hour).status,'answered');
  assert.equal(status(13*hour-1).status,'partial');
  follow.at(t);
  assert.equal(follow.shell.state.alias,first.alias);
  assert.equal((await rollAt(world,t)).rows.length,2);
});

test('an automatic camera spanning two towns shows one model at a time and credits the actual subject',async context=>{
  const {world}=fixture('orbital-sites');
  const {lat,lon}=world.coastStops[0];
  const source={id:'LEGION-4',name:'Overhead',kind:'satellite',side:'blue',route:[{t:0,lat,lon,alt:1}]};
  world.satellites.push(source);
  const t=2*hour;
  const view=camera(context,world,source.id,t,'COAST-1');
  assert.deepEqual(view.frame().sites,['Shore · yard']);
  for(let i=0;i<view.shell.state.available && view.shell.state.alias!=='Coast 02';i++){
    view.shell.controls.onCycle(1);
  }
  assert.equal(view.shell.state.alias,'Coast 02');
  assert.deepEqual(view.frame().sites,['Shore · solar']);
  const shot=identify(await view.expose());
  assert.equal(shot.pirId,undefined);
  assert.equal(shot.answer,'Solar farm');
  saveAssessment(world,shot);
  assert.deepEqual(photoEvidence(world,t).map(j=>[j.asset,j.pir]),[[source.id,'PIR-16']]);
});

test('a saved frame cannot borrow another active camera name, while old frames retain credit',async context=>{
  const {world}=fixture('mixed-camera');
  const t=4*hour;
  const view=camera(context,world,'d0',t);
  const shot=await view.expose();
  const {rows:[saved]}=await rollAt(world,t);
  assert.equal(shot.sourceId,'d0');
  assert.equal(saved.sourceId,'d0');
  const row=identify({...saved,asset:shot.asset});
  assert.equal(visibilityAt(world,t,'d3').has(shot.asset.id),false);
  const mixed={...row,source:'Camera 3'};
  assert.equal(photoCredit(world,mixed).eligible,false);
  saveAssessment(world,mixed);
  assert.deepEqual(photoEvidence(world,t),[]);
  const legacy={...row};
  delete legacy.sourceId;
  assert.equal(photoCredit(world,legacy).eligible,true);
  saveAssessment(world,legacy);
  assert.deepEqual(photoEvidence(world,t).map(j=>[j.pir,j.asset]),[['PIR-15','d0']]);
});
