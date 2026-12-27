import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {briefHour,metocBrief} from '../src/weather-field.js';
import {positionAt} from '../src/timeline.js';
import {reachOf} from '../src/sensors.js';
import {sunLocal} from '../src/geo.js';
import {drawnRoute} from '../src/blue-flight.js';
import {simulate,aircraftAt,openGame,siteState,targetsAt,taskingOptions} from '../src/game.js';

const fixture='4242bba:frontend/tests/fixtures/world-42.json';
const w=JSON.parse(execFileSync('git',['show',fixture],{cwd:new URL('../',import.meta.url),maxBuffer:8e6}));
const context={};
runInNewContext(readFileSync(new URL('../../../Content/Rules/watch.js',import.meta.url),'utf8'),context);
function query(op, fields) {
  const data=JSON.parse(context.watchRequest(JSON.stringify({op,...fields})));
  assert.equal(data.ok,true,data.why);
  return data;
}
const game=openGame(w,null);
query('open',{world:w});

test('map reads the current propagated orbit and only the forecast issued by watch time',()=>{
  for(const t of [0,11936,21599.99,21600,47400,86399.99,86400]){
    const chart=query('picture',{t,details:true});
    const hour=briefHour(w,t);
    assert.equal(chart.hour,hour);
    const expected=metocBrief(w,hour);
    assert.deepEqual(chart.weather.hours,expected.hours);
    assert.deepEqual(chart.weather.rows.map(r=>r.clear),expected.rows.map(r=>r.clear));
    assert.equal(chart.paths.length,8);
    for (const a of w.assets.filter(a=>a.profiles)) {
      for (const [id,profile] of Object.entries(a.profiles))
        assert.equal(chart.reach[a.id][id],reachOf(profile));
    }
    for(const path of chart.paths) {
      const s=w.satellites.find(sat=>sat.id===path.id);
      assert.ok(path.tail.length>0 && path.radius>0);
      const el=(w.meta.rules.satellite_min_elevation?.[s.sensor]??25)*Math.PI/180;
      const radius=6371.0088*(Math.acos(6371.0088/(6371.0088+(s.route[0].alt||550))*Math.cos(el))-el);
      assert.ok(Math.abs(path.radius-radius)<1.e-8);
      for(const node of path.tail) {
        assert.ok(node.t>=0 && node.t<=86400);
        const position=positionAt(s.route,node.t);
        assert.equal(node.alt,position.alt);
        assert.equal(node.lat,position.lat);
        assert.equal(node.lon,position.lon);
      }
    }
    const issued=targetsAt(game.sim,t).filter(p=>p.deadline>t);
    assert.deepEqual(chart.risks.map(r=>r.id),issued.map(p=>p.id));
    for(const row of chart.risks) for(const level of row.levels) {
      const asset=w.assets.find(a=>a.name===level.name);
      const p=issued.find(p=>p.id===row.id);
      const choice=taskingOptions(w,game.sim,asset,p,t).find(o=>o.profile===level.profile);
      assert.equal(level.p,choice?.risk?.p);
    }
  }
});

test('observation exhibits use the original exercise status and local sunlight',()=>{
  for(const t of [0,14852,52472]){
    const chart=query('picture',{t,details:true});
    for(const s of [...w.asat,...w.threats].filter(s=>s.kind==='asat_laser'||s.kind==='sam')){
      const shown=chart.sites.find(view=>view.id===s.id);
      assert.deepEqual(shown.status,JSON.parse(JSON.stringify(siteState(w,game.sim,s,t))));
      assert.deepEqual(shown.sun,sunLocal(s.lat,s.lon,Date.parse(w.epoch)+t*1000));
    }
  }
});

test('aircraft trails show the flown hour, include both holding orbits and rewind without writing',()=>{
  const clean=query('save').save;
  const save={...clean,orders:[{id:'ORD-001',t:0,asset:'MQ9-3',pir:'PIR-2',profile:'close',runway:true}],seq:1};
  const sim=simulate(w,save);
  query('open',{world:w,save});
  const opened=query('save').save;
  const fleet=w.assets.filter(a=>a.side==='blue' && a.kind==='aircraft' && a.profiles);
  const plans=new Map(fleet.map(a=>[a.id,drawnRoute(w,sim,a).map(({lat,lon,alt,t})=>({lat,lon,alt,t}))]));
  for(const t of [0,1,37.5,1800,14630,14644.99,14645,15210,43200,86400,15210,0]){
    const {airTrails}=query('picture',{t});
    const visible=fleet.filter(a=>aircraftAt(sim,a.id,t).airborne);
    assert.deepEqual(Object.keys(airTrails).sort(),visible.map(a=>a.id).sort());
    if(t===14630) for(const id of ['MQ9-3','MQ4C-1','RQ4-1']) assert.equal(airTrails[id].length,96);
    for(const a of visible){
      const expected=[];
      for(let i=0;i<96;i++){
        const when=Math.max(0,t-3600*(96-i)/96);
        if(when===0 && t<=3600*(95-i)/96) continue;
        const p=positionAt(plans.get(a.id),when);
        expected.push([p.lat,p.lon,Math.max(1.5,p.alt||0)]);
      }
      assert.equal(airTrails[a.id].length,expected.length);
      for(const [i,point] of expected.entries())
        assert.ok(point.every((v,j)=>Math.abs(airTrails[a.id][i][j]-v)<1.e-8),[a.id,t,i]);
    }
  }
  assert.deepEqual(query('save').save,opened);
  query('open',{world:w,save:clean});
  assert.ok(!query('picture',{t:14630}).airTrails['MQ9-3']);
});
