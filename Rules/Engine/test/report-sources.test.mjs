// Replay the original source desk against saved exposures and the native bridge.
import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import * as sensors from '../src/sensors.js';
import {dtg} from '../src/geo.js';
import {toGeo} from '../src/world-frame.js';
import {openGame,forgetGames,requirementState} from '../src/game.js';
import {assess} from '../src/scoring.js';

const root=new URL('../../../',import.meta.url);
const old=file=>execFileSync('git',['show','98f2c95:frontend/'+file],{cwd:root,encoding:'utf8',maxBuffer:8e6});
const world=JSON.parse(old('tests/fixtures/world-42.json'));
function reference(file,names) {
  const source=old('src/'+file+'.js');
  return names.map(name=>{
    const start=source.indexOf('function '+name+'(');
    assert.ok(start>=0);
    return source.slice(start,source.indexOf('\n}',start)+2);
  }).join('\n');
}
const original=runInNewContext(reference('report-desk',['sourceGroups','sourceCounts'])+'\n'+
  reference('reporting',['coords','partOfShot','sourceLine','findingLine'])+
  '\n({sourceGroups,sourceCounts,sourceLine,findingLine})',{...sensors,dtg,toGeo});
const native={};
runInNewContext(readFileSync(new URL('Content/Rules/watch.js',root),'utf8'),native);
function ask(op,data={}) {
  const r=JSON.parse(native.watchRequest(JSON.stringify({op,...data})));
  assert.ok(r.ok,r.why); return r;
}
const act=(action,...args)=>ask('action',{action,args}).result;
const save=()=>ask('save').save;
const draft=(pir,cites)=>({pir,cites,action:'QUALIFY',reading:'CONSISTENT',certainty:'POSSIBLE',
  channel:'PRIMARY',limits:['single','radar'],comment:'The first pass does not establish the subject.'});
const view=(t,pir,cites=[])=>ask('draft',{t,sources:true,draft:draft(pir,cites)});
function replay(log) {
  forgetGames();
  return openGame(world,{getItem:()=>JSON.stringify(log),setItem(){}});
}
function compare(pir,target,t,cites=[]) {
  const {held,pending,pir:parent}=requirementState(world,replay(save()),pir,t);
  const actual=view(t,target,cites).sources;
  assert.deepEqual(actual.groups,Array.from(original.sourceGroups(parent),([id,name])=>({
    id,name,count:original.sourceCounts(held,cites,id)
  })));
  assert.deepEqual(actual.due,Object.fromEntries(pending.map(s=>[s.id,dtg(s.availableAt)])));
  assert.deepEqual(Object.keys(actual.rows),held.map(s=>s.id));
  for(const s of held) {
    assert.equal(actual.rows[s.id].source,original.sourceLine(world,s,t));
    assert.equal(actual.rows[s.id].finding,original.findingLine(s));
  }
  return actual;
}

test('orders on both parts, commercial release, worksheet, citations and score survive a save and reopen',()=>{
  const a='PIR-2', b='PIR-2b';
  ask('open',{world});
  const first=act('capture','ICEYE-X49',a,'SAR',8552);
  const second=act('capture','ICEYE-X49',b,'SAR',8563);
  const both=[first.id,second.id];
  act('fileReport',{pir:a,action:'ESCALATE',comment:'Awaiting both radar orders.'},26400);
  const pending=save();
  ask('open',{world,save:pending,t:30000});
  for(const t of [30000,30151.999,30152,30162.999,30163]) compare(a,b,t);
  assert.deepEqual(view(30151.999,b,both).sources.rows,{});
  assert.equal(view(30152,b).sources.groups[0].count,'0 of 1 exploited · 0 cited');
  assert.equal(view(30152,b).sources.groups[1].count,'No imagery held');
  for(const id of both) {
    const sheet=ask('worksheet',{shot:id,t:30170});
    const answers=sheet.observables.map(({id,prompt,options})=>({id,prompt,answer:options[0]}));
    act('updateShot',id,{finding:{t:30170,note:'Checked '+id,answers}});
  }
  const log=save(), at=30200;
  const scores=new Set();
  for(const cites of [[first.id],[second.id],both]) {
    ask('open',{world,save:log,t:at});
    const before=ask('assess',{t:at});
    const restored=compare(a,b,at,cites);
    assert.equal(restored.rows[first.id].note,'Checked '+first.id);
    assert.ok(!JSON.stringify(restored).includes('"visible"'));
    assert.deepEqual(view(30152,b,both).cites,[first.id]);
    const partial=view(30152,b,both).sources;
    assert.deepEqual(partial.due,{[second.id]:dtg(second.availableAt)});
    assert.ok(!JSON.stringify(partial.rows).includes(second.id));
    assert.deepEqual(ask('assess',{t:at}),before);
    assert.deepEqual(save(),log);
    const report=act('fileReport',draft(b,cites),at).report;
    assert.equal(report.pir,a);
    assert.deepEqual(report.cites,cites);
    const filed=save();
    ask('open',{world,save:filed,t:at});
    const final=ask('assess',{t:world.duration});
    assert.equal(final.score,assess(world,replay(filed),world.duration).score);
    scores.add(final.score);
    assert.deepEqual(save(),filed);
  }
  assert.ok(scores.size>1,'the choice of evidence matters to this report');
});
test('source age, raw findings and preemptions match the single-target desk without grading the shot',()=>{
  const pir='PIR-3';
  ask('open',{world});
  const fresh=act('capture','LEGION-4',pir,'EO',3484);
  const missed=act('preempted','PNEO-4',pir,'EO',9833);
  assert.ok(missed.bumped);
  const log=save();
  const s=compare(pir,pir,world.duration);
  assert.equal(s.groups[0].count,'0 of 1 exploited · 0 cited');
  assert.equal(s.rows[fresh.id].finding,'Not yet exploited.');
  assert.deepEqual(Object.keys(s.rows),[fresh.id]);
  assert.ok(!ask('draft',{draft:draft(pir,[]),t:world.duration}).sources);
  const altered=structuredClone(log);
  Object.assign(altered.shots[0],{visible:0,also:.81,fx:{ccd:true,dazzle:.6}});
  ask('open',{world,save:altered,t:world.duration});
  assert.deepEqual(view(world.duration,pir).sources,s);
});
