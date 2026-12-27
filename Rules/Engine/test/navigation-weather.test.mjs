import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {runInNewContext} from 'node:vm';
import {cloudFraction} from '../src/weather-field.js';

test('free look uses overhead light while preserving the independent optical path',()=>{
  const world=JSON.parse(execFileSync('git',['show','4242bba:frontend/tests/fixtures/world-42.json'],{maxBuffer:8e6}));
  const api={};
  runInNewContext(readFileSync(new URL('../../../Content/Rules/watch.js',import.meta.url),'utf8'),api);
  const ask=(op,parameters={})=>JSON.parse(api.watchRequest(JSON.stringify({op,...parameters})));
  const asset='MQ9-3',pir='PIR-2';
  assert.ok(ask('open',{world}).ok);
  const lens=(t,gaze,mode='EO')=>ask('lens',{asset,pir,t,width:1600,height:900,mode,gaze}).camera;
  assert.ok(Number.isFinite(lens(0).fieldWeather));
  assert.ok(ask('action',{action:'order',args:[asset,pir,'close',0]}).ok);
  const initial=ask('save').save;
  const ahead={yaw:0,pitch:0,fov:26,locked:true};
  for(const mode of ['EO','IR']){
    let prior;
    for(const t of [15210,15260,15210]){
      const locked=lens(t,ahead,mode);
      assert.ok(locked.free && locked.live);
      assert.equal(locked.mode,mode);
      const {lat,lon}=locked.free;
      const cloud=cloudFraction(world.weather,lat,lon,t/3600);
      const rays=[];
      for(let yaw=0;yaw<360;yaw+=30)for(const pitch of [-80,-16,0,10]){
        const view=lens(t,{yaw,pitch,fov:26},mode);
        assert.equal(view.navigationCloud,cloud);
        assert.deepEqual(view.deck,locked.deck);
        assert.deepEqual(view.solar,locked.solar);
        assert.deepEqual(view.moon,locked.moon);
        rays.push(view.cloud);
      }
      assert.ok(Math.max(...rays)-Math.min(...rays)>.05);
      assert.equal(lens(t,undefined,mode).navigationCloud,undefined);
      if(t===15210 && prior) assert.deepEqual(locked,prior);
      if(!prior) prior=locked;
    }
  }
  assert.equal(ask('action',{action:'capture',args:[asset,pir,'EO',15210,{gaze:ahead}]}).ok,false);
  assert.deepEqual(ask('save').save,initial);
});
