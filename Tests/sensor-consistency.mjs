// node Tests/sensor-consistency.mjs [directory of numbered VariantQA worlds]
// Use the actual order, lens, capture and archive protocol. No image fixture
// or supplied pan is allowed to select the target or force sensor access.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {resolve} from 'node:path';
import {runInThisContext} from 'node:vm';
import {effectsAt,simulate,targetsAt} from '../Rules/Engine/src/game.js';
import {truthAt} from '../Rules/Engine/src/tracks.js';
import {toLocal} from '../Rules/Engine/src/world-frame.js';
import {groundProjector} from '../Rules/Engine/src/evidence.js';
import {layout} from '../Rules/Engine/scenes.js';

const read=p=>readFileSync(p,'utf8'), source='Source/Watchfloor/';
const rows=text=>text.trim().split('\n').map(r=>JSON.parse('['+r.trim().slice(1,-2)+']'));
const cases=rows(read(source+'PairCases.inl'));
const gallery=rows(read(source+'Review.cpp').split('constexpr FReviewLook VariantLooks[]={')[1].split('};')[0]);
// Independent expected clear inventories. A plausible but wrong scenario
// cannot pass merely by giving every sensor the same list of objects.
const roster={
  SORTIE:['lhd*4','lhd*4','lhd*4'],
  RADARS:['radar*2','dome,plant','tel*4'],
  FIGHTERS:['fighter*8','decoy*8','uav*8,van*3'],
  MILITIA:['trawler*40','fishing*45','missileboat*3,trawler*40'],
  SUBS:['ssbn*2,ssn*3,tender','ssbn*4,ssn*3,tender','ssbn*4,tender,tug'],
  COMBATANTS:['destroyer*2','cable,tug','tender,submarine'],
  SAG:['cruiser,frigate*3','bulk*4','replenishment*2,tanker*2,trawler*10'],
  DREDGE:['dredger*3,fill','wreck,cranebarge,survey*2','heavylift,barge*2,platform'],
  AMPHIB:['lhd*4,vehicle,truck','roro*3,hospital,bus','minelayer*2,auxiliary*2,mines*2'],
  BARRIER:['boom,workboat*2,pontoon*5','pen*10,workboat*2','workboat*2'],
};
const variants=['true','benign','different'];
assert.equal(cases.length,30);
assert.deepEqual(new Set(cases.map(r=>r.slice(6).join('/'))),
  new Set(Object.keys(roster).flatMap(k=>variants.map(v=>k+'/'+v))));
const bundle={};
// The compiled player bundle writes its single entry point to globalThis.
// Supply a private binding and avoid a VM proxy on every geometry lookup.
runInThisContext('(globalThis=>{'+read('Content/Rules/watch.js')+'\n})')(bundle);
const scratch=mkdtempSync(resolve(tmpdir(),'watch-sensors-'));
const worlds=new Map();
function fixture(seed) {
  if(!worlds.has(seed)){
    const file=resolve(process.argv[2]||scratch,seed+'.json');
    if(!process.argv[2])execFileSync('Binaries/Generator/WatchWorld',
      ['--seed',String(seed),'--load',seed===42?'standard':'heavy','--output',file]);
    worlds.set(seed,JSON.parse(read(file)));
  }
  return worlds.get(seed);
}
let label='',shots=0,objects=0,orbital=0,contacts=0;
function ask(op,data={}){
  const result=JSON.parse(bundle.watchRequest(JSON.stringify({op,...data})));
  assert.ok(result.ok,label+' '+op+' '+result.why);
  return result;
}
const act=(action,...args)=>ask('action',{action,args}).result;
const lens=req=>ask('lens',{...req,renderScreens:true}).camera;
function fresh(seed,asset,pir,order) {
  const world=fixture(seed);
  ask('open',{world});
  const created=act('order',asset,pir,'close',order);
  assert.ok(created.ok,label);
  const {save}=ask('save');
  assert.equal(save.orders.length,1);
  assert.equal(save.shots.length,0);
  return {world,save,sim:simulate(world,save)};
}
const position=(x,z,a,b,tolerance=1e-5)=>assert.ok(Math.hypot(x-a,z-b)<tolerance,
  label+' expected '+[a,b]+' got '+[x,z]);
function compare(actual,expected,dx=0,dz=0){
  assert.equal(actual.length,expected.length,label);
  for(const [i,{x,z,...a}] of actual.entries()){
    const {x:u,z:v,...b}=expected[i];
    assert.deepEqual(a,b,label);
    position(x,z,u+dx,v+dz);
    ++objects;
  }
}
function groundTruth({world,sim},camera,pir,t,mode){
  const p=targetsAt(sim,t).find(r=>r.id===pir);
  assert.ok(p,label);
  const ccd=!!p.deceivable && mode!=='SAR' && effectsAt(sim,t).ccd.has(p.sector);
  assert.deepEqual([camera.scene,camera.variant,camera.pir,camera.mode,camera.ccd],
    [p.key,p.variant,p.id,mode,ccd],label);
  const {x,z}=toLocal(camera.ref,truthAt(world,p,t));
  position(camera.dx,camera.dz,x,z);
  compare(camera.objects,layout(world,p,t,ccd).objects,x,z);
}
function satellite(state,step,pir){
  // The gallery uses aircraft over the two active aprons. The new flight
  // order also draws a real downlink jam at the original seed-12 SAR pass.
  const [,,clock,sensor,,,,kind,index,,,,field]=gallery.find(r=>r[0]===step);
  const alternate={67:['ICEYE-X49',4314],77:['LEGION-4',78206],78:['LEGION-6',16714]};
  const [asset,t]=alternate[step]||[sensor,clock];
  const req={asset,t,pir,field,width:3840,height:2160};
  if(step===77)assert.equal(lens({...req,asset:sensor,t:clock}).reason,'Downlink jammed');
  // An aircraft order can supply a new position estimate or trigger CCD.
  // Aim from this watch's reference, preserving the original contact slot.
  const aim=lens(req).objects[index];
  assert.ok(aim,label);
  const c=lens({...req,pan:{x:aim.x,z:aim.z}});
  assert.ok(c.ok && c.live && c.orbital && c.objects[index]?.kind===(step===55?'tarp':kind),label);
  const mode=state.world.satellites.find(a=>a.id===asset).sensor;
  groundTruth(state,c,pir,t,mode);
  const row=c.objects[index];
  assert.ok(Math.hypot(c.panX-row.x,c.panZ-row.z)<.23*c.field,label);
  ++orbital;
}
function paired([step,seed,order,t,asset,pir,key,variant]){
  label=[step,seed,asset,pir,key,variant].join(' ');
  const g=gallery.find(r=>r[0]===step);
  assert.deepEqual([g[1],g[4],g[5],g[6]],[seed,pir,key,variant],label);
  const state=fresh(seed,asset,pir,order);
  satellite(state,step,pir);
  const width=step%2?1600:3840,height=width*9/16;
  const req={asset,pir,t,width,height};
  const initial=ask('read',{...req,mode:'EO',detectIntercept:true});
  assert.ok(!initial.intercept && initial.camera.ok && initial.camera.live,label);
  const first=initial.camera, list=roster[key][variants.indexOf(variant)].split(',').flatMap(s=>{
    const [name,n='1']=s.split('*'); return Array(Number(n)).fill(name);
  });
  assert.deepEqual(first.objects.map(o=>o.kind).sort(),list.sort(),label);
  const nearest=first.objects.reduce((a,b)=>Math.hypot(a.x,a.z)<=Math.hypot(b.x,b.z)?a:b);
  const aim={width,height,pan:{x:nearest.x,z:nearest.z},field:first.extent};
  const modes=['EO','SAR','IR'],live=[];
  for(const mode of modes){
    const c=lens({...req,...aim,mode});
    assert.ok(c.ok && c.live && !c.orbital && !c.jam && !c.dazzle && !c.ccd,label);
    assert.equal(c.radarTrack,undefined,label);
    if(live.length)for(const k of ['field','azimuth','elevation','slantKm'])
      assert.equal(c[k],live[0][k],label+' '+k);
    assert.ok(c.elevation>4 && c.elevation<85 && c.gsd>0,label);
    groundTruth(state,c,pir,t,mode);
    compare(c.objects,first.objects);
    position(c.panX,c.panZ,nearest.x,nearest.z);
    live.push(c);
  }
  assert.ok(live[0].gsd!==live[2].gsd,label);
  assert.deepEqual(ask('save').save,state.save,label+' viewing changed the watch');
  const recorded=live.map(c=>{
    const shot=act('capture',asset,pir,c.mode,t,aim);
    assert.ok(shot.id && shot.pir===pir && shot.visible>0 && !shot.bumped,label);
    assert.deepEqual([shot.mode,shot.gsd,shot.t,shot.fx.ccd],[c.mode,c.gsd,t,c.ccd],label);
    assert.equal(shot.radarTrack,undefined,label);
    if(c.mode==='SAR')assert.equal(shot.projection,'oblique',label);
    for(const k of ['azimuth','elevation','slantKm'])assert.equal(shot[k],c[k],label+' '+k);
    return shot;
  });
  const after=ask('save',{t,high:t}).save;
  assert.deepEqual(after.orders,state.save.orders,label);
  assert.deepEqual(after.reports,state.save.reports,label);
  assert.equal(after.shots.length,3);
  // Reopen after time has passed. Centimetre aim offsets and six-decimal
  // geographic origins in the decision log permit sub-decimetre rounding.
  const later=Math.min(state.world.duration,t+600);
  ask('open',{world:state.world,save:after,t:later,high:later});
  for(const [i,shot] of recorded.entries()){
    const c=ask('shot',{shot:shot.id,t:later}).camera;
    groundTruth(state,c,pir,t,shot.mode);
    compare(c.objects,live[i].objects,c.dx-live[i].dx,c.dz-live[i].dz);
    position(c.panX-c.dx,c.panZ-c.dz,nearest.x-first.dx,nearest.z-first.dz,.1);
    const row=c.objects[first.objects.indexOf(nearest)];
    const pt=groundProjector(c,c.crop,{x:c.panX,z:c.panZ})(row.x,row.z);
    assert.ok(Math.hypot((pt.x-.5)*c.crop.width,(pt.y-.5)*c.crop.height)<.3,label);
    ++shots;
  }
  assert.deepEqual(ask('save',{t:later,high:later}).save,after,label);
}

const basins=[];
function nativeSurvey(){
  const cpp=read(source+'Sites.cpp'),hud=read(source+'Sensor.cpp');
  const start=cpp.indexOf('static wf::J OtherBasin(');
  const end=cpp.indexOf('\nnamespace',start);
  assert.ok(start>0 && end>start);
  assert.match(cpp,/const auto Fixed=FixedScene\(C\);\s*FieldsOfView\(W,C,Dice,Fixed\);\s*FixedDetails\(W,C,Fixed,Dice\);/);
  assert.ok(cpp.includes('Delta=BasinOrigin(Fixed);') && cpp.includes('Survey.OtherBasinAt({Origin.X,Origin.Y});'));
  assert.ok(cpp.includes('Outlet=Loc(*Fill,C.site)+FVector(-127.,1.,0.)') &&
    cpp.includes('Lerp(P.X,Outlet.X,Alpha)') && cpp.includes('Lerp(P.Y,Outlet.Y,Alpha)'));
  assert.ok(hud.includes('CoralSites::FixedScene(C)["scene"].str()') &&
    hud.includes('ReefPads!=NextPads') && hud.includes('ReefPads==ReefPadLayout(C)'));
  const world=fixture(42);
  const {x,z}=toLocal(world.pirs.find(p=>p.key==='SUBS'),world.pirs.find(p=>p.key==='SORTIE'));
  basins.push(['SUBS','SORTIE',x,z].join(' '));
  writeFileSync(resolve(scratch,'FixedScene.inl'),cpp.slice(start,end));
  const bin=resolve(scratch,'survey');
  execFileSync(process.env.CXX||'c++',['-std=c++20','-Wall','-Wextra','-Werror','-I',scratch,
    'Tests/SurveyFocus.cpp','-o',bin]);
  execFileSync(bin,[],{input:basins.join('\n')+'\n'});
}
function crossing(seed,asset,pir,other,t,modes) {
  label='cross-cue '+[seed,pir,other].join(' ');
  const world=fixture(seed);
  const from=world.pirs.find(p=>p.id===pir),to=world.pirs.find(p=>p.id===other);
  const state=fresh(seed,asset,pir,from.issued);
  const pan=toLocal(from,to);
  basins.push([from.key,to.key,pan.x,pan.z].join(' '));
  const common={asset,pir,t,width:1600,height:900};
  for(const mode of modes){
    const req={...common,mode,field:2400};
    const direct=lens({...req,pir:other}),steered=lens({...req,pan});
    assert.ok(direct.ok && steered.ok && steered.pir===pir && steered.mode===mode,label);
    groundTruth(state,direct,other,t,mode);
    const nearby=steered.neighbors.find(s=>s.pir===other);
    position(steered.panX,steered.panZ,nearby.dx,nearby.dz);
    compare(nearby.objects,direct.objects,nearby.dx,nearby.dz);
    if(seed===218){
      assert.equal(nearby.objects.filter(o=>o.kind==='fill').length,1);
      assert.equal(nearby.objects.filter(o=>o.kind==='trawler').length,mode==='SAR'?0:11);
    }
    const shot=act('capture',asset,pir,mode,t,{...req,pan});
    assert.equal(shot.pir,other,label);
    // The oblique seed-15 view now covers all seven Yulin contacts.
    assert.equal(shot.visible,1,label);
    const stored=ask('shot',{shot:shot.id,t}).camera;
    compare(stored.objects,direct.objects);
    ++contacts;
  }
  // Both groups fit the radar swath at the survey handoff. The survey
  // selection must not change either group's geographic registration.
  for(const f of [.495,.5,.505]){
    const c=lens({...common,mode:'SAR',field:100000,pan:{x:f*pan.x,z:f*pan.z}});
    assert.equal(c.field,asset==='MQ4C-1'?100000:25000,label);
    const near=c.neighbors.find(r=>r.pir===other);
    const screen=groundProjector({...c,extent:c.field},{width:1600,height:900,zoom:1},
      {x:c.panX,z:c.panZ});
    for(const o of [...c.objects,...near.objects]){
      const r=screen(o.x,o.z);
      assert.ok(r.x>0 && r.x<1 && r.y>0 && r.y<1,label);
    }
    position(near.dx,near.dz,pan.x,pan.z);
  }
}

try{
  for(const pair of cases)paired(pair);
  crossing(218,'MQ9-3','PIR-6','PIR-5',30180,['EO','SAR','IR']);
  crossing(15,'MQ9-3','PIR-1','PIR-6',30660,['SAR']);
  crossing(15,'MQ4C-1','PIR-6','PIR-1',38850,['SAR']);
  nativeSurvey();
  console.log(worlds.size,'watches,',cases.length,'variants,',objects,'pose comparisons,',
    orbital,'satellite views,',shots,'reopened airborne shots,',contacts,'steered exposures');
}finally{rmSync(scratch,{recursive:true,force:true});}
