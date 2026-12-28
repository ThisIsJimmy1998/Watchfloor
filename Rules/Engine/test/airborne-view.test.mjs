import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {groundProjector} from '../src/evidence.js';
import {isRadar} from '../src/sensors.js';
import '../bridge.js';

const root=new URL('../../../',import.meta.url);
const world=JSON.parse(execFileSync('git',['show','4242bba:frontend/tests/fixtures/world-42.json'],
  {cwd:root,maxBuffer:8e6}));
const bundle={};
runInNewContext(readFileSync(new URL('Content/Rules/watch.js',root),'utf8'),bundle);
function ask(op,params={}) {
  const request=JSON.stringify({op,...params});
  const result=JSON.parse(bundle.watchRequest(request));
  assert.deepEqual(result,JSON.parse(globalThis.watchRequest(request)),op);
  assert.ok(result.ok,result.why);
  return result;
}
const act=(action,...args)=>ask('action',{action,args}).result;
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b);
const pir='PIR-1';
function start(asset) {
  ask('open',{world});
  act('order',asset,pir,asset==='RQ4-1'?'standoff':'close',0,{search:true});
}

test('each MALE and HALE airframe keeps its steered sight at full magnification in every fitted band',()=>{
  const times={'MQ9-1':7200,'MQ9-2':7200,'MQ9-3':13200,'MQ4C-1':4400,'RQ4-1':5000,'RQ170-1':3600,'RQ180-1':12600};
  const opts={width:1600,height:900,pan:{x:320,z:-170},field:1};
  for(const {id:asset,sensors} of world.assets.filter(a=>a.profiles)) {
    const t=times[asset];
    assert.ok(t,asset);
    start(asset);
    const lenses=sensors.map(({mode})=>ask('lens',{asset,pir,t,mode,...opts}).camera);
    const narrowest=Math.min(...lenses.map(c=>c.gsd))*opts.width/3;
    const exposures=[];
    for(const [i,c] of lenses.entries()) {
      assert.ok(c.ok && c.live && !c.orbital,asset);
      assert.equal(c.mode,sensors[i].mode);
      assert.equal(c.radarTrack,undefined);
      assert.deepEqual(c.pan,opts.pan);
      close(c.field,narrowest);
      close(c.narrowest,narrowest);
      for(const key of ['lat','lon','azimuth','elevation','slantKm','panX','panZ'])
        assert.equal(c[key],lenses[0][key],asset+' '+key);
      assert.equal(c.deck===null,isRadar(c.mode));
      const shot=act('capture',asset,pir,c.mode,t,opts);
      assert.equal(shot.gsd,c.gsd);
      assert.equal(shot.radarTrack,undefined);
      assert.deepEqual(shot.aim,opts.pan);
      if(isRadar(c.mode)) assert.equal(shot.projection,'oblique');
      exposures.push(shot);
    }
    const {save}=ask('save');
    ask('open',{world,save,t:t+240});
    for(const shot of exposures) {
      const replay=ask('shot',{shot:shot.id,t:t+240}).camera;
      for(const key of ['mode','projection','radarTrack','azimuth','elevation','slantKm','visible','gsd'])
        assert.equal(replay[key],shot[key],asset+' '+key);
      close(replay.panX,shot.aim.x);
      close(replay.panZ,shot.aim.z);
    }
    assert.deepEqual(ask('save').save,save);
  }
});

test('free optical and infrared keep their FOV and actual detector size',()=>{
  const asset='RQ170-1',t=3600;
  start(asset);
  const gaze={yaw:203,pitch:-12,fov:.0001};
  const [eo,ir]=['EO','IR'].map(mode=>ask('lens',{asset,pir,t,mode,gaze}).camera.free);
  for(const key of ['yaw','pitch','fov']) assert.equal(eo[key],ir[key]);
  assert.ok(ir.ifov>eo.ifov);
});

test('MQ-4C standoff allows manual ISAR even when the automatic band over land is SAR',()=>{
  const asset='MQ4C-1',pir='PIR-3',t=7800;
  ask('open',{world});
  act('order',asset,pir,'standoff',0,{search:true});
  const opts={asset,pir,t,field:10240,pan:{x:100,z:-110}};
  const auto=ask('lens',opts).camera;
  assert.equal(auto.mode,'SAR');
  const select=(camera,mode)=>{
    const button=camera.sensors.find(o=>o.mode===mode);
    assert.ok(button.ok);
    return ask('lens',{...opts,mode:button.usual ? undefined : mode}).camera;
  };
  const manual=select(auto,'ISAR');
  assert.equal(manual.mode,'ISAR');
  assert.ok(manual.gsd>auto.gsd);
  for(const key of ['azimuth','elevation','field','narrowest','lat','lon']) assert.equal(manual[key],auto[key]);
  assert.deepEqual(select(manual,'SAR'),auto);
});

test('airborne ground projection inverts the native steering ray including both range stops',()=>{
  const crop={zoom:1,width:1600,height:900}, aim={x:450,z:-390}, rad=Math.PI/180;
  for(const [extent,range,el,dip] of [[150,550,1.3,2],[3600,4104,39.4,39.4],[25000,15000,90,89.9]]) {
    const azimuth=241, b=(azimuth+180)*rad, u=.27,v=.08;
    const depth=Math.sin(dip*rad)+v*extent*Math.cos(dip*rad)/range;
    const across=u*extent*Math.sin(dip*rad)/depth, ahead=-v*extent/depth;
    const x=aim.x+Math.cos(b)*across+Math.sin(b)*ahead;
    const z=aim.z+Math.sin(b)*across-Math.cos(b)*ahead;
    for(const mode of ['EO','IR','SAR','ISAR']) {
      const screen=groundProjector({extent,mode,azimuth,elevation:el,orbital:false},crop,aim);
      const p=screen(x,z);
      close(p.x,.5+u);
      close(p.y,.5+v*crop.width/crop.height);
    }
  }
});

test('orbital north-up and legacy track-up still differ from the oblique lens',()=>{
  const view={mode:'SAR',extent:1600,azimuth:180,elevation:20};
  const east=attrs=>groundProjector({...view,...attrs},{width:1600,height:900,zoom:1},{x:0,z:0})(160,0);
  const orbital=east({orbital:true,radarTrack:90});
  close(orbital.x,.6);
  close(orbital.y,.5);
  const old=east({orbital:false,radarTrack:90});
  close(old.x,.5);
  close(old.y,.5-160/900);
  const screen=groundProjector(view,{width:1600,height:900,zoom:1},{x:0,z:0});
  assert.ok(!Number.isFinite(screen(0,100000).x),'point behind eye');
});
