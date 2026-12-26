// node Tests/cue-projection.mjs [--generated]
// Compare the native estimate and both geodesic rings with the original
// watch and the actual camera calibration used by the measurement tool.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync,rmSync,mkdirSync,mkdtempSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {fileURLToPath} from 'node:url';
import {toLocal} from '../Rules/Engine/src/world-frame.js';
import {destination} from '../Rules/Engine/src/geo.js';

const root=new URL('../',import.meta.url), text=p=>readFileSync(new URL(p,root),'utf8');
const legacy=p=>execFileSync('git',['show','4242bba:frontend/'+p],{cwd:root,encoding:'utf8',maxBuffer:8e6});
const generated=process.argv.includes('--generated');
const world=JSON.parse(generated?text('Saved/QA/Standard42.json'):legacy('tests/fixtures/world-42.json'));
assert.equal(world.seed,42);
const prior=legacy('src/camera-session.js');
assert.ok(prior.includes('circle(est, est.radiusKm, 72)') && prior.includes('circle(est.datum, est.farthestKm, 96)'));
const runtime={};
runInNewContext(text('Content/Rules/watch.js'),runtime);
const ask=(op,data={})=>{
  const reply=JSON.parse(runtime.watchRequest(JSON.stringify({op,...data})));
  assert.ok(reply.ok,reply.why);
  return reply;
};
const run=(action,...args)=>ask('action',{action,args}).result;
const r=Math.PI/180;
const lines=[],expected=[],sources=new Set();
function sample(asset,pir,t,pan={x:0,z:0}){
  const before=ask('save');
  const row=ask('read',{asset,pir,t,pan,width:1600,height:900});
  const cam=row.camera,est=row.pirs.find(p=>p.id===cam.pir)?.estimate;
  assert.ok(cam.ok && cam.moving && est?.datum);
  sources.add(est.datum.kind);
  const plan=cam.orbital || ['SAR','ISAR'].includes(cam.mode);
  const span=cam.field,range=Math.max(550,Math.min(15000,span*(plan?2.2:1.14)));
  const pitch=plan?-89.99:-Math.max(2,Math.min(89.9,cam.elevation));
  const yaw=plan?0:cam.azimuth+180;
  const fov=2*Math.atan(span/(2*range))/r;
  for(const [centre,km,n] of [[est,0,1],[est.datum,0,1],[est,est.radiusKm,72],[est.datum,est.farthestKm,96]]){
    for(let i=0;i<=n;i++){
      const angle=i*360/n;
      const p=destination(centre,angle,km);
      const {x,z}=toLocal(cam.ref,p);
      const E=x-cam.panX,S=z-cam.panZ;
      // Independent camera-space dot products. Forward points along the
      // lens, right increases screen X, and up decreases screen Y.
      const yawRad=yaw*r,tilt=pitch*r;
      const right=E*Math.cos(yawRad)+S*Math.sin(yawRad);
      const north=E*Math.sin(yawRad)-S*Math.cos(yawRad);
      const up=-north*Math.sin(tilt),depth=range+north*Math.cos(tilt);
      const focal=1600*range/span;
      lines.push([cam.ref.lat,cam.ref.lon,cam.panX,cam.panZ,range,yaw,pitch,fov,1600,900,
        centre.lat,centre.lon,angle,km].join(' '));
      expected.push([p.lat,p.lon,depth>.01,800+focal*right/depth,450-focal*up/depth]);
    }
  }
  assert.deepEqual(ask('save'),before);
}
ask('open',{world});
sample(generated?'LEGION-6':'LEGION-4','PIR-2b',generated?14832:3538);
ask('open',{world});
run('order','MQ9-1','PIR-1','close',0,{search:true});
sample('MQ9-1','PIR-1',7200);
const shot=run('capture','MQ9-1','PIR-1','EO',7200);
run('markFix',shot.id,shot.ref,7201);
sample('MQ9-1','PIR-1',7250,{x:800,z:-350});
sample('MQ9-1','PIR-1',10800);
assert.ok(sources.has('fix') && sources.has('report'));
const qa=fileURLToPath(new URL('Saved/QA/',root));
mkdirSync(qa,{recursive:true});
const tmp=mkdtempSync(qa+'Cue-');
try {
  const exe=tmp+'/project';
  execFileSync(process.env.CXX || 'clang++',['-std=c++20','-Werror','-Wall','-Wextra','-Wshadow','Tests/CueProjection.cpp','-o',exe],{cwd:root});
  const rows=execFileSync(exe,[],{input:lines.join('\n')+'\n',encoding:'utf8'}).trim().split('\n');
  assert.equal(rows.length,expected.length);
  let seen=0,behind=0;
  rows.forEach((line,i)=>{
    const [lat,lon,ahead,x,y]=line.split(' ').map(Number);
    const [a,b,visible,u,v]=expected[i];
    assert.ok(Math.abs(lat-a)<1e-9 && Math.abs(lon-b)<1e-9,i);
    assert.equal(!!ahead,visible);
    if(!visible){behind++;return;}
    seen++;
    assert.ok(Math.abs(x-u)<.01 && Math.abs(y-v)<.01,i+' optical projection');
  });
  assert.ok(seen>0 && behind>0);
  console.log('Verified',rows.length,'cue samples including',behind,'behind the sensor.');
} finally {rmSync(tmp,{recursive:true});}
