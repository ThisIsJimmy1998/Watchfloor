import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {runInNewContext} from 'node:vm';
import {betweenFixes} from '../fix-readout.js';
import * as tracks from '../src/tracks.js';

const root=new URL('../../../',import.meta.url);
const old=file=>execFileSync('git',['show','4242bba:frontend/'+file],{cwd:root,encoding:'utf8',maxBuffer:8e6});
const world=JSON.parse(old('tests/fixtures/world-42.json'));
const runtime={};
runInNewContext(readFileSync(new URL('Content/Rules/watch.js',root),'utf8'),runtime);
const ask=(op,args={})=>{
  const r=JSON.parse(runtime.watchRequest(JSON.stringify({op,...args})));
  assert.ok(r.ok,r.why);
  return r;
};
const action=(action,...args)=>ask('action',{action,args});

// Use the original comparison wording as a numeric oracle without a DOM.
const prior=old('src/exploit.js');
const code=prior.slice(prior.indexOf('  const wayText ='),prior.indexOf('  function track()'));
// Use the original arithmetic independently of the new course changes.
const baseline=old('src/tracks.js').replace(/from '\.\/(geo|timeline)\.js'/g,(_,name)=>
  "from '"+new URL('../src/'+name+'.js',import.meta.url).href+"'");
const originalTracks=await import('data:text/javascript;base64,'+Buffer.from(baseline).toString('base64'));
const between=runInNewContext(code+'\nbetween',{...originalTracks});
test('readout uses the legacy exposure baseline, nearest valid fix and explicit reference',()=>{
  for (const key of ['MIN_BASELINE','MAX_BASELINE','STOPPED_KN'])
    assert.equal(tracks[key],originalTracks[key]);
  for (const p of world.pirs.filter(p=>p.track?.length>1)) {
    for (let t=0;t<=world.duration;t+=60)
      assert.deepEqual(tracks.trackState(p.track,t),originalTracks.trackState(p.track,t));
  }
  const row=(shot,at,lon)=>({shot,at,lat:20,lon});
  const a=row('A',0,120),b=row('B',1199,120.2),c=row('C',1200,120.3);
  const d=row('D',10800,120.4),e=row('E',10801,120.5);
  const fixes=[a,b,c,d,e];
  const auto=betweenFixes(fixes,'A');
  assert.equal(auto,betweenFixes(fixes,'A','C'));
  assert.equal(auto,betweenFixes(fixes,'C','A'));
  assert.ok(auto.includes('20 min') && betweenFixes(fixes,'A','D').includes('180 min'));
  assert.match(betweenFixes(fixes,'A','B'),/Too close/);
  assert.match(betweenFixes(fixes,'A','E'),/Too far/);
  assert.match(betweenFixes([a,b,e],'A'),/No other fix/);
  assert.match(betweenFixes([a],'A'),/One fix/);
  assert.match(betweenFixes([a,c],'A','B'),/Mark a fix on B/);
  assert.match(betweenFixes([a,row('B',1200,120)],'A'),/0.0 kt .*stopped or drifting/);
  for(const other of [c,d]){
    const original=between(other,a);
    assert.ok(original.includes(betweenFixes(fixes,'A',other.shot).split('    ')[1]));
  }
});

test('real captures round-trip two fixes and support historical comparisons without revealing future marks',()=>{
  const pir='PIR-1',asset='MQ9-1',mode='EO';
  ask('open',{world});
  action('order',asset,pir,'close',0,{search:true});
  const shot=t=>action('capture',asset,pir,mode,t,{width:1600,height:900}).result;
  const first=shot(7200),next=shot(10800),third=shot(10810);
  const a=action('markFix',first.id,first.ref,10900).fix;
  const b=action('markFix',next.id,next.ref,11000).fix;
  const saved=ask('save').save;
  const view=(t,comparison,shot=first.id)=>ask('fixes',{pir,t,shot,comparison});
  const report=view(11000);
  assert.match(report.readout,/205° at 14.0 kt .*60 min/);
  assert.ok(between(a,b).includes('205° at 14.0 kt over 60 min'));
  assert.equal(report.readout,view(11000,first.id,next.id).readout);
  assert.match(view(11000,third.id).readout,/Mark a fix on/);
  assert.match(view(10999).readout,/One fix/);
  assert.equal(view(10799,next.id).comparison,'');
  assert.equal(view(10799,first.id,next.id).readout,undefined);
  assert.deepEqual(ask('fixes',{pir,t:11000}).fixes,[a,b]);
  assert.deepEqual(ask('save').save,saved);
  ask('open',{world,save:saved,t:11000});
  assert.deepEqual(view(11000),report);
  action('markFix',next.id,first.ref,11001);
  assert.match(view(11001).readout,/stopped or drifting/);
  action('clearFix',next.id,11002);
  assert.match(view(11002).readout,/One fix/);
  assert.equal(view(11000).readout,report.readout);
});

test('a split requirement never combines marks on the fixed and moving subjects',()=>{
  ask('open',{world});
  const pir='PIR-2b', t=3538, asset='LEGION-4';
  const fixed=action('capture',asset,'PIR-2','EO',t).result;
  const shot=action('capture',asset,pir,'EO',t).result;
  assert.match(ask('fixes',{pir,t,shot:shot.id,comparison:fixed.id}).readout,/two exposures of PIR-2b/);
});
