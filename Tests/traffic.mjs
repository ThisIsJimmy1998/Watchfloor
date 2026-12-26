// node Tests/traffic.mjs [--bundle]    Test the free camera and ground traffic.
// --generated repeats with the local seed 42 watch.
// This tests the actual watch / camera boundary and the projection of each
// aircraft centre. Occlusion, cloud, materials and pixels require the player.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {openGame} from '../Rules/Engine/src/game.js';
import {fieldOf,fieldPoint} from '../Rules/Engine/src/blue-bases.js';
import {trafficAt} from '../Rules/Engine/src/blue-traffic.js';
import {nearbyRed} from '../Rules/Engine/src/red-patrols.js';
import {flybyPair} from '../Rules/Engine/src/intercept.js';
import {sightOf} from '../Rules/Engine/src/sensor-aim.js';
import {toLocal} from '../Rules/Engine/src/world-frame.js';
import {drop,horizonDip} from '../Rules/Engine/src/sensor-horizon.js';
import {visitors} from '../Rules/Engine/visitors.js';

const base=new URL('../',import.meta.url);
const file=name=>readFileSync(new URL(name,base),'utf8');
const legacy=name=>execFileSync('git',['show','4242bba:frontend/'+name],
  {cwd:base,encoding:'utf8',maxBuffer:8e6});
const flags=new Set(process.argv.slice(2));
const context={};
if(flags.has('--bundle')) {
  runInNewContext(file('Content/Rules/watch.js'),context);
} else {
  await import(new URL('Rules/Engine/bridge.js',base));
  context.watchRequest=globalThis.watchRequest;
}
const request=(op,data={})=>JSON.parse(context.watchRequest(JSON.stringify({op,...data})));
function ask(op,data) {
  const reply=request(op,data);
  assert.ok(reply.ok,reply.why);
  return reply;
}
const action=(action,...args)=>ask('action',{action,args}).result;
for(const key of ['blue-traffic','blue-bases','blue-flight','red-sky','red-patrols','intercept','world-frame']) {
  const path='src/'+key+'.js';
  assert.equal(file('Rules/Engine/'+path),legacy(path),path);
}
const aiming=file('Rules/Engine/src/sensor-aim.js');
assert.ok(legacy('src/sensor-aim.js').includes(aiming.slice(aiming.indexOf('export function sightOf('),
  aiming.indexOf('// The frame an exposure records'))));
const world=JSON.parse(flags.has('--generated')?file('Saved/QA/Standard42.json'):legacy('tests/fixtures/world-42.json'));
const game=openGame(world,null);
const near=(a,b,epsilon=1e-6)=>assert.ok(Math.abs(a-b)<epsilon, a+' vs '+b);
const rad=Math.PI/180;
const size={width:1600,height:900};
const types=new Set(),phases=new Set();
let checked=0,taxi=0;
for(const base of ['BASA','BAUTISTA','ANDERSEN']) {
  const field=fieldOf(base),rw=field.runways[0];
  let previous=new Map();
  for(let t=0;t<13000;t+=.5) {
    const expected=trafficAt(world,game.sim,t,base);
    const actual=visitors(world,game.sim,t,base);
    assert.equal(actual.length,expected.length);
    for(const [index,row] of actual.entries()) {
      const ref=expected[index];
      checked++;
      types.add(row.type);
      phases.add(row.phase);
      for(const key of ['id','type','phase','pitch','bank','gear','agl','speed']) assert.equal(row[key],ref[key]);
      if(!['taxi','taxi-in','parked'].includes(row.phase)) {
        near(row.x,ref.u-rw.a);
        near(row.y,ref.v-rw.v);
        near(row.yaw,ref.heading-field.bearing);
      } else {
        // The surveyed taxiways have different lengths. Check continuous
        // travel along the nose direction while preserving the timetable.
        const q=previous.get(row.id);
        if(!q)continue;
        const dx=row.x-q.x,dy=row.y-q.y,d=Math.hypot(dx,dy);
        assert.ok(d<11,base+' jumped at '+t);
        if(row.phase===q.phase && d>1) {
          const angle=row.yaw*rad;
          assert.ok((dx*Math.cos(angle)+dy*Math.sin(angle))/d>.95,base+' reversed at '+t);
          taxi++;
        }
      }
    }
    previous=new Map(actual.map(row=>[row.id,row]));
  }
}
assert.equal(types.size,6);
assert.equal(phases.size,8);
assert.ok(taxi>1000);
console.log('Matched '+checked+' visitor poses and checked '+taxi+' taxi movements.');

// Real holding-pad eyes in the native launch camera are at (35, -68, 1.35).
// Check aircraft within manual tilt range at both fields. Local runway axes
// in the native visitor layer are along/right. Flyby axes are right/aft.
ask('open',{world});
const start=ask('save').save;
for(const [asset,type] of [['MQ9-1','HALE'],['MQ9-3','MALE']]) {
  const source=world.assets.find(a=>a.id===asset),t=14400;
  const field=fieldOf(source.home),rw=field.runways[0];
  const reply=ask('read',{t,asset,...size}),c=reply.camera;
  assert.equal(c.state,'airfield');
  assert.equal(reply.aircraft.find(a=>a.id===asset).flight.phase,'hold');
  assert.deepEqual(c.visitors,visitors(world,game.sim,t,field.id));
  const air=c.redAir.find(p=>p.type===type);
  const eye=source.home;
  const ref=nearbyRed(game.sim,{free:eye,at:eye},t).redAir.find(p=>p.id===air.id);
  const [u,v]=fieldPoint(field,source.home,ref);
  near(-air.z,u-rw.a);
  near(air.x,v-rw.v);
  near(air.height,1000*ref.alt-drop(Math.hypot(u,v))-field.surface);
  near(air.heading,ref.heading-field.bearing);
  near(air.bank,ref.bank);
  for(const a of [c.visitors[0],{x:-air.z,y:air.x,agl:air.height}]) {
    const pitch=Math.atan2(a.agl-1.35,Math.hypot(a.x-35,a.y+68))/rad;
    assert.ok(pitch>=-89 && pitch<=36);
  }
}
assert.deepEqual(ask('save').save,start);
console.log('Visitors, MALE and HALE are within the native ground controls’ tilt range.');
{
  for(const [asset,t,type] of [['MQ9-1',12108,'KC130'],['MQ9-3',14400,'F35']]) {
    const c=ask('read',{asset,t}).camera;
    const row=c.visitors.find(a=>a.type===type);
    near(c.trafficFollow.pan,Math.atan2(row.y+68,row.x-35)/rad-90);
    assert.ok(c.trafficFollow.fov>=4 && c.trafficFollow.fov<=42);
    const later=ask('lens',{asset,t:t+7.5}).camera;
    assert.notDeepEqual(later.visitors,c.visitors);
    assert.deepEqual(ask('lens',{asset,t}).camera,c);
  }
  assert.equal(ask('lens',{asset:'MQ9-1',t:14400}).camera.trafficFollow,undefined);
  assert.deepEqual(ask('save').save,start);
  console.log('Tracked a taxiing F35 and a KC130 on the runway. Ignored the distant F16.');
}

// A legal order, flight and player-initiated warning. Sampling a view or
// revisiting an earlier time must not cause another intercept or exposure.
const asset='MQ9-3',pir='PIR-2',t0=15210;
const source=world.assets.find(a=>a.id===asset);
const read=(t,extra={})=>ask('read',{t,asset,pir,...size,...extra});
const lock={yaw:0,pitch:0,fov:26,locked:true};
action('order',asset,pir,'close',0);
game.order(asset,pir,'close',0);
const lift=read(120).aircraft.find(a=>a.id===asset).flight.lift;
assert.ok(lift>0);
assert.equal(read(lift+59.999,{gaze:lock}).camera.state,'airfield');
assert.equal(read(lift+60,{gaze:lock}).camera.state,'transit');
assert.equal(read(7200,{gaze:lock}).camera.live,false);
assert.equal(read(t0,{gaze:lock}).intercept,null);
{
  const before=ask('save').save;
  for(const t of [t0,t0+.1,t0+.2,t0+.1]) {
    const view=ask('lens',{asset,pir,t,gaze:lock,detectIntercept:true,...size}).camera;
    assert.deepEqual(view,read(t,{gaze:lock}).camera);
  }
  assert.deepEqual(ask('save').save,before);
}
const warning=read(t0,{detectIntercept:true});
assert.equal(warning.intercept.patrol,'QRA-LS');
assert.deepEqual(warning.camera.redAir,[]);
const call=game.intercept(asset,t0);
assert.equal(call.patrol,warning.intercept.patrol);
const locked=read(t0,{gaze:lock}).camera;
{
  assert.ok(locked.ok && locked.free && locked.redAir?.length===2,'Locked intercept missing');
  assert.ok(warning.camera.canLookAhead);
  const before=ask('save',{t:t0}).save;
  assert.equal(request('action',{action:'capture',args:[asset,pir,'EO',t0,{gaze:lock}]}).ok,false);
  let visible=0;
  for(const dt of [0,1,3,5,6,9,17,54,65,66,69,70]) {
    const t=t0+dt;
    const gaze=dt===9 ? {yaw:40,pitch:-8,fov:15}:lock;
    const c=read(t,{gaze}).camera;
    const s=sightOf(world,game.sim,source,t,{selected:pir,feed:'range',gaze,size,mode:'EO'});
    assert.equal(c.state,'range');
    assert.equal(c.mode,'EO');
    assert.ok(c.live && c.ok && c.free && !c.liveFix);
    for(const k of ['yaw','pitch','fov','alt','lat','lon'])near(c.free[k],s.free[k]);
    const {x,z}=toLocal(c.ref,s.free);
    near(c.eye.x,x); near(c.eye.z,z);
    near(c.eye.height,s.free.alt-drop(Math.hypot(x,z)));
    const pair=dt<70 ? flybyPair(call,s.free,s.horizon.heading,t) :
      nearbyRed(game.sim,s.view,t).redAir||[];
    assert.deepEqual(c.redAir.map(o=>o.id),pair.map(a=>a.id));
    for(const [i,p] of pair.entries()) {
      const pose=c.redAir[i],at=toLocal(c.ref,p);
      near(pose.x,at.x);near(pose.z,at.z);
      near(pose.height,p.alt*1000-drop(Math.hypot(at.x,at.z)));
      near(pose.bank,p.bank||0);near(pose.pitch,p.pitch||0);near(pose.heading,p.heading);
      const dx=pose.x-x,dz=pose.z-z,dh=pose.height-c.eye.height;
      const yaw=c.free.yaw*rad,pitch=c.free.pitch*rad;
      const forward=dx*Math.sin(yaw)-dz*Math.cos(yaw);
      const right=dx*Math.cos(yaw)+dz*Math.sin(yaw);
      const depth=forward*Math.cos(pitch)+dh*Math.sin(pitch);
      const up=dh*Math.cos(pitch)-forward*Math.sin(pitch);
      const half=depth*Math.tan(c.free.fov*rad/2);
      if(Math.abs(right)<half && Math.abs(up)<half*size.height/size.width)visible++;
    }
  }
  assert.ok(visible>=3,'No crossing through the locked lens');
  const ahead=read(t0,{gaze:{ahead:true}}).camera;
  near(ahead.free.yaw,locked.free.yaw);
  near(ahead.free.pitch,-horizonDip(locked.free.alt)-26*size.height/size.width/4);
  const clamped=read(t0,{gaze:{yaw:725,pitch:50,fov:100}}).camera;
  near(clamped.free.yaw,5);near(clamped.free.pitch,14);near(clamped.free.fov,42);
  assert.deepEqual(read(t0,{gaze:lock}).camera,locked);
  assert.deepEqual(read(t0).camera,warning.camera);
  assert.deepEqual(ask('save',{t:t0}).save,before);
  ask('open',{world,save:before,t:t0});
  assert.deepEqual(read(t0,{gaze:lock}).camera,locked);
  console.log('Matched real QRA-LS flyby geometry, '+visible+' in-frame aircraft centres, steering, rewind and reload.');
}
