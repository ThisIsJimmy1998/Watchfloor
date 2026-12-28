import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {runInNewContext} from 'node:vm';
import {toGeo} from '../src/world-frame.js';

const world=JSON.parse(execFileSync('git',['show','4242bba:frontend/tests/fixtures/world-42.json'],
  {cwd:new URL('../',import.meta.url),maxBuffer:8e6}));
const context={};
runInNewContext(readFileSync(new URL('../../../Content/Rules/watch.js',import.meta.url),'utf8'),context);
const request=(op,data={})=>JSON.parse(context.watchRequest(JSON.stringify({op,...data})));
const action=(action,...args)=>request('action',{action,args});

test('live fix uses the last frame of the same moving cue and its own frozen aim',()=>{
  const asset='LEGION-4',pir='PIR-2b',t=3538,mode='EO';
  const look=when=>request('read',{asset,pir,t:when}).camera;
  assert.equal(request('open',{world,asset,pir,t}).camera.liveFix,null);
  const first=action('capture',asset,pir,mode,t).result;
  const shot=action('capture',asset,pir,mode,t+1,{pan:{x:480,z:-350}}).result;
  const centre=toGeo(shot.ref,shot.aim.x,shot.aim.z);
  const expires=shot.t+30;
  assert.deepEqual(look(shot.t).liveFix,{id:shot.id,until:expires});
  assert.equal(look(expires).liveFix.id,shot.id);
  assert.equal(look(expires+.001).liveFix,null);
  assert.equal(action('liveFix',asset,pir,first.id,t+2,centre).ok,false);
  assert.equal(action('liveFix','LEGION-6',pir,shot.id,t+2,centre).ok,false);
  assert.equal(action('liveFix',asset,'PIR-2',shot.id,t+2,centre).ok,false);
  assert.equal(action('liveFix',asset,pir,shot.id,expires+.001,centre).ok,false);
  const outside=toGeo(centre,shot.extent*.7+1,0);
  assert.equal(action('liveFix',asset,pir,shot.id,t+2,outside).ok,false);
  assert.deepEqual(request('save').save.fixes,[]);
  const inside=toGeo(centre,shot.extent*.7-1,0);
  const reply=action('liveFix',asset,pir,shot.id,expires,inside);
  assert.ok(reply.ok,reply.why);
  assert.equal(reply.fix.shot,shot.id);
  assert.equal(reply.fix.at,shot.t);
  assert.equal(reply.fix.t,expires);
  assert.equal(reply.fix.lat,inside.lat);
  assert.equal(request('fixes',{pir,t:expires}).fixes.length,1);
  assert.ok(action('clearFix',shot.id,expires+2).ok);
  assert.equal(request('fixes',{pir,t:expires+2}).fixes.length,0);
  assert.ok(action('markFix',shot.id,centre,expires+200).ok,'image desk can still mark later');
});

test('live fix rejects a fixed requirement and commercial imagery awaiting delivery',()=>{
  request('open',{world});
  const fixed=action('capture','LEGION-4','PIR-3','EO',3484).result;
  assert.equal(action('liveFix',fixed.asset,fixed.pir,fixed.id,fixed.t,fixed.ref).ok,false);
  const pending=action('capture','ICEYE-X49','PIR-1','SAR',8653).result;
  assert.ok(pending.commercial && !pending.bumped && pending.availableAt>pending.t);
  assert.equal(action('liveFix',pending.asset,pending.pir,pending.id,pending.t,pending.ref).ok,false);
  assert.deepEqual(request('save').save.fixes,[]);
});

test('a live mark on an oblique exposure uses the frozen frame, including the distant edge',()=>{
  const asset='MQ9-3',pir='PIR-1',t=13200,pan={x:320,z:-170};
  request('open',{world});
  action('order',asset,pir,'close',0,{search:true});
  for (const mode of ['EO','IR','SAR']) {
    const shot=action('capture',asset,pir,mode,t,{pan,width:1600,height:900}).result;
    assert.ok(shot.elevation<15);
    const b=(shot.azimuth+180)*Math.PI/180;
    const mark=(right,ahead)=>action('liveFix',asset,pir,shot.id,t+1,toGeo(shot.ref,
      pan.x+shot.extent*(Math.cos(b)*right+Math.sin(b)*ahead),
      pan.z+shot.extent*(Math.sin(b)*right-Math.cos(b)*ahead)));
    assert.equal(mark(.55,0).ok,false,'past the right edge');
    assert.equal(mark(0,-5).ok,false,'behind the camera');
    assert.equal(mark(0,.9).ok,true,'inside the foreshortened far side');
  }
});
