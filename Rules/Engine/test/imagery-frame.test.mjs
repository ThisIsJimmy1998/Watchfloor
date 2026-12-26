// Exercise the same read, commit and replay operations as the native shutter.
// The unmeasured source session supplies the original watch and decision IDs.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {runInNewContext} from 'node:vm';
import '../bridge.js';

const root=new URL('../../../',import.meta.url);
const world=JSON.parse(execFileSync('git',['show','4242bba:frontend/tests/fixtures/world-42.json'],
  {cwd:root,maxBuffer:8e6}));
const cooked={};
runInNewContext(readFileSync(new URL('Content/Rules/watch.js',root),'utf8'),cooked);
const ask=(op,params={},success=true)=>{
  const result=JSON.parse(cooked.watchRequest(JSON.stringify({op,...params})));
  assert.equal(result.ok,success,result.why || op);
  return result;
};
function both(op,params={}) {
  const result=ask(op,params);
  assert.deepEqual(result,JSON.parse(globalThis.watchRequest(JSON.stringify({op,...params}))),op);
  return result;
}
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' vs '+b);

function expose(asset,pir,mode,t,options,expected) {
  const request={asset,pir,mode,t,...options};
  const lens=both('lens',request).camera;
  const before=both('save',{t});
  // The query may return the width only. It cannot spend a decision ID,
  // advance the watch, or expose visibility, vendor allocation or evidence.
  assert.deepEqual(ask('exposureField',request),{ok:true,field:expected});
  assert.deepEqual(both('save',{t}),before);
  const shot=both('action',{action:'capture',args:[asset,pir,mode,t,options]}).result;
  const {width,height}=options;
  assert.deepEqual(shot.crop,{x:0,y:0,zoom:1,width:1920,height:Math.round(1920*height/width)});
  close(shot.extent*Math.min(1,.75*shot.crop.width/shot.crop.height),expected);
  assert.equal(shot.elevation,lens.elevation);
  assert.equal(shot.gsd,lens.gsd);
  both('save',{t});
  return {shot,lens};
}

test('console zoom, sensor sampling and slew preserve the original exposure field and evidence',()=>{
  both('open',{world});
  const asset='LEGION-4',pir='PIR-3',mode='EO',t=3484;
  for(const [width,height,zoom,x,z,expected] of [
    [1600,900,1,0,0,1400], [1600,900,2.25,0,0,1400], [1440,900,.25,0,0,1400],
    [3840,2160,2.25,0,0,1400], [900,1200,2.25,96,-20,787.5], [1600,900,2.25,7500,0,1400]
  ]){
    const options={width,height,pan:{x,z}};
    if(zoom!==1) options.field=1400/zoom;
    const {shot,lens}=expose(asset,pir,mode,t,options,expected);
    close(lens.field,Math.max(1400/zoom,lens.gsd*width/3));
    assert.equal(shot.frame,'site:PIR-3');
    assert.equal(shot.visible,x===7500?0:1);
    if(x) assert.deepEqual(shot.aim,{x,z});
    else close(shot.elevation,42.2889296351);
    const replay=both('shot',{shot:shot.id,t}).camera;
    close(replay.field,expected);
    close(replay.panX,x);
    close(replay.panZ,z);
  }
  both('assess',{t});
});

test('moving cue, turret and delayed radar records retain their aim and eligibility after reload',()=>{
  both('open',{world});
  both('action',{action:'order',args:['MQ9-1','PIR-1','close',0,{search:true}]});
  const options={width:1600,height:900,field:600};
  const pan={x:480,z:-350};
  const moving=expose('LEGION-4','PIR-2b','EO',3538,{...options,pan},3600).shot;
  assert.deepEqual(moving.aim,pan);
  const before=both('save');
  for(const [asset,pir,mode,t] of [['LEGION-4','PIR-3','EO',0],['MQ9-1','PIR-1','ISAR',7200]]){
    const invalid=ask('exposureField',{asset,pir,mode,t,...options},false);
    assert.ok(!('field' in invalid));
  }
  assert.deepEqual(both('save'),before);
  for(const mode of ['EO','IR','SAR']){
    const {shot}=expose('MQ9-1','PIR-1',mode,7200,options,3600);
    assert.equal(shot.mode,mode);
    assert.equal(shot.orbital,false);
  }
  const radar=expose('ICEYE-X49','PIR-1','SAR',8653,options,3600).shot;
  assert.ok(radar.commercial && !radar.bumped && radar.availableAt===30253);
  const t=radar.availableAt;
  const {save}=both('save',{t});
  both('open',{world,save,t});
  assert.equal(both('save',{t}).save.shots.length,5);
  ask('shot',{shot:radar.id,t:t-.001},false);
  assert.equal(both('shot',{shot:radar.id,t}).camera.field,3600);
  const replay=both('shot',{shot:moving.id,t}).camera;
  close(replay.panX,pan.x);
  close(replay.panZ,pan.z);
  assert.deepEqual(both('save',{t}).save,save);
  both('assess',{t});
});
