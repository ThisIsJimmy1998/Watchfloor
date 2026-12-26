// No output device. Samples the real cooked watch and original flight physics.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {runInNewContext} from 'node:vm';
import {km,bearing} from '../src/geo.js';
import {openGame} from '../src/game.js';
import {atField} from '../airfield-radio.js';
import {conditions} from '../src/weather-visuals.js';

const old=file=>execFileSync('git',['show','4242bba:frontend/'+file],
  {encoding:'utf8',cwd:new URL('../',import.meta.url),maxBuffer:8e6});
const world=JSON.parse(old('tests/fixtures/world-42.json'));
const player={};
runInNewContext(readFileSync(new URL('../../../Content/Rules/watch.js',import.meta.url),'utf8'),player);
function ask(op,data={}) {
  const reply=JSON.parse(player.watchRequest(JSON.stringify({op,...data})));
  assert.ok(reply.ok,reply.why);
  return reply;
}
test('jet levels, stereo pan, Doppler and cutoff follow the original local departures',()=>{
  const code=old('src/jet-sound.js');
  const departure=runInNewContext(code.slice(code.indexOf('const fighterPitch'),code.indexOf('// Overlap short'))
    .replace('export function','function')+'\ndepartureSound',{km,bearing});
  const source=world.assets.find(a=>a.id==='MQ9-1');
  const game=openGame(world,null);
  ask('open',{world});
  const before=ask('save');
  const emitting=new Set(), quiet=new Set();
  for (const [type,roll] of [['F35',23],['F22',4573],['F16',9246],['C17',7343],['E3',8327],['KC130',12115]]) {
    for(let t=roll-15;t<=roll+75;t+=.5) {
      const expected=departure(atField(world,game.sim,source,t));
      const {pass}=ask('fieldSound',{asset:source.id,t,field:true,jets:true});
      if(!expected) { assert.equal(pass,null); quiet.add(type); }
      else {
        for(const k of ['level','pan','pitch','cutoff']) assert.ok(Math.abs(pass[k]-expected[k])<1e-10,k);
        assert.ok(pass.level>0 && Math.abs(pass.pan)<=.66);
        emitting.add(type);
      }
    }
  }
  assert.deepEqual([...emitting],['F35','F22','F16']);
  assert.equal(quiet.size,6);
  for(const config of [{jets:false,field:true},{jets:true,field:false}]) {
    assert.equal(ask('fieldSound',{asset:source.id,t:23,...config}).pass,null);
  }
  assert.deepEqual(ask('save'),before);
});

test('ambient weather comes only from an observed optical aircraft feed and leaves the watch intact',()=>{
  ask('open',{world});
  const game=openGame(world,null);
  const before=ask('save');
  const probe={asset:'MQ9-1',t:23,weather:true,mode:'EO',field:true};
  for(const other of [{mode:'SAR'},{mode:'ISAR'},{asset:'LEGION-6'},{weather:false}])
    assert.equal(ask('fieldSound',{...probe,...other}).wind,undefined);
  for(const t of [0,21,4573,9246,12115,14400]) {
    const aim=atField(world,game.sim,world.assets.find(a=>a.id===probe.asset),t).flight;
    const wx=conditions(world,aim,t);
    const result=ask('fieldSound',{...probe,t});
    assert.deepEqual([result.wind,result.rain,result.thunder],[wx.wind.speed,wx.rain,wx.thunder]);
  }
  assert.equal(ask('fieldSound',{...probe,field:false}).wind,undefined);
  assert.deepEqual(ask('save'),before);
  const asset='MQ9-3',pir='PIR-2',t=15210;
  ask('action',{action:'order',args:[asset,pir,'close',0]});
  const {camera}=ask('read',{asset,pir,t});
  const saved=ask('save',{t});
  const wx=conditions(world,camera,t,camera.cloud);
  const result=ask('fieldSound',{asset,t,weather:true,mode:'EO',field:false,lat:camera.lat,lon:camera.lon,cover:camera.cloud});
  assert.deepEqual([result.wind,result.rain,result.thunder],[wx.wind.speed,wx.rain,wx.thunder]);
  assert.equal(ask('read',{asset,pir,t}).intercept,null);
  assert.deepEqual(ask('save',{t}),saved);
});
