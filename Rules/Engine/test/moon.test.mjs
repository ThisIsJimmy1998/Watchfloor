import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {runInNewContext} from 'node:vm';
import {moonPlace} from '../src/star-catalogue.js';
import {flightAt} from '../src/blue-flight.js';
import {openGame} from '../src/game.js';

test('navigation moonlight matches the original local sky without a logged decision',()=>{
  const world=JSON.parse(execFileSync('git',['show','4242bba:frontend/tests/fixtures/world-42.json'],{maxBuffer:8e6}));
  const runtime={};
  runInNewContext(readFileSync(new URL('../../../Content/Rules/watch.js',import.meta.url),'utf8'),runtime);
  const ask=req=>JSON.parse(runtime.watchRequest(JSON.stringify(req)));
  assert.ok(ask({op:'open',world}).ok);
  const initial=ask({op:'save'}).save;
  const player=world.assets.find(a=>a.id==='MQ9-3'),game=openGame(world,null);
  const states=new Set();
  for(let t=0;t<86400;t+=900) {
    const pos=flightAt(world,game.sim,player,t);
    const camera=ask({op:'lens',asset:player.id,pir:'PIR-2',t}).camera;
    const {altitude,azimuth,lit}=moonPlace(pos.lat,pos.lon,Date.parse(world.epoch)+1000*t);
    assert.deepEqual(camera.moon,{altitude,azimuth,lit});
    assert.equal(camera.ok,false);
    assert.equal(camera.mode,camera.sun > -6?'EO':'IR');
    states.add(altitude>0);
  }
  assert.equal(states.size,2);
  assert.deepEqual(initial,ask({op:'save'}).save);
});
