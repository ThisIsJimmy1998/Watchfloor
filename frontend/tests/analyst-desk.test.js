import assert from 'node:assert/strict';
import test from 'node:test';
import {registerHooks} from 'node:module';
import {flightRoster} from './fixtures/cameras.js';
import {gradeWatch, recordReport, reportsAt} from '../src/analyst-desk.js';
import {saveAssessment} from '../src/assessments.js';

const hooks=registerHooks({
  load(url,context,next){
    if(url.endsWith('/review.css'))return {format:'module',source:'',shortCircuit:true};
    return next(url,context);
  }
});
const {reviewHtml,renderReview}=await import('../src/review.js');
hooks.deregister();

function watch(id){
  const pirs=[
    {id:'a',issued:0,deadline:60,title:'Pier',question:'What arrived?',priority:1},
    {id:'b',issued:30,deadline:90,title:'Second brief',question:'Compare',priority:2,
      evidence_requirements:{minimum_observations:2,windows:[[30,50],[50,90]]}}
  ];
  const assets=[{id:'cam',name:'Blue 01',kind:'drone',side:'blue',sensor:'EO',roster:flightRoster[0],route:[{t:0}]}];
  const satellites=[{id:'CAPELLA-14',name:'Camera B',kind:'satellite',side:'blue',sensor:'SAR',route:[{t:0}]}];
  const collections=[[5,10,'a'],[32,40,'b'],[53,55,'b']].map(([t,completed_at,pir],i)=>({
    t,completed_at,pir,id:'frame-'+i,asset:i===1?'CAPELLA-14':'cam',
    result:{sensor:i===1?'SAR':'EO',confidence:.91,summary:'Result '+i,explanation:'Photo '+i}
  }));
  const world={id,seed:83,epoch:'day-1',duration:100,assets,satellites,pirs,collections,meta:{fictional:true}};
  const requirements=pirs.map((p,i)=>({p,minimum:i+1,good:collections.filter(j=>j.pir===p.id)}));
  return {world,requirements};
}

const input={pir:'a',decision:'Send',text:'Arrival confirmed.',confidence:'High',
  t:15,limits:'Only part of the pier is visible.',sources:['frame-0']};
const points=(grade,label)=>grade.rows.find(r=>r.label===label).points;

let store;
test.beforeEach(context=>{
  const previous=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  store=new Map();
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
    getItem:key=>store.get(key),setItem:(key,value)=>store.set(key,value)
  }});
  context.after(()=>{
    if(previous)Object.defineProperty(globalThis,'localStorage',previous);
    else delete globalThis.localStorage;
  });
});

test('filing rejects blank judgments, unissued briefs and unavailable citations',()=>{
  const {world,requirements}=watch('filing');
  const file=edits=>recordReport(world,{...input,...edits},requirements);
  for(const bad of [{pir:'absent'},{pir:'b',decision:'Withhold'},{text:'  '},{confidence:'Certain'},
    {decision:'Guess'},{t:-1},{t:Infinity},{t:101},{t:9},{sources:[]},{sources:['frame-1'],t:60}]){
    assert.equal(file(bad),null);
  }
  assert.deepEqual(reportsAt(world,100),[]);
  const result=file({t:10,text:'  '+input.text+'  ',sources:['frame-1','frame-0','frame-0',null,'absent']});
  assert.ok(result.persistent);
  assert.deepEqual(result.row.sources,['frame-0']);
  assert.equal(result.row.text,input.text);
  const note=file({pir:'Whole watch',text:'x'.repeat(1250),limits:'y'.repeat(650)});
  assert.equal(note.row.text.length,1200);
  assert.equal(note.row.limits.length,600);
  assert.deepEqual(note.row.sources,[]);
  assert.equal(gradeWatch(world,15,requirements).sections[0].versions,1);
});

test('revisions survive reopening, rewind and blocked storage without sharing runs',async()=>{
  const {world,requirements}=watch('versions.offline.1');
  const file=edits=>recordReport(world,{...input,...edits},requirements);
  file({});
  file({t:22,text:'Revised',decision:'Qualify',confidence:'Moderate'});
  file({t:22,text:'Latest',decision:'Withhold',confidence:'Low',sources:[]});
  const fresh=await import('../src/analyst-desk.js?reload');
  assert.deepEqual(fresh.reportsAt(world,14),[]);
  assert.deepEqual(fresh.reportsAt(world,21).map(r=>r.text),[input.text]);
  const rows=fresh.reportsAt(world,22);
  assert.deepEqual(rows.map(r=>r.text),['Latest','Revised',input.text]);
  rows[2].sources.pop();
  assert.deepEqual(fresh.reportsAt(world,21)[0].sources,['frame-0']);
  for(const change of [{id:'versions.offline.2'},{seed:9},{epoch:'day-2'}]){
    assert.deepEqual(fresh.reportsAt({...world,...change},22),[]);
  }
  Object.defineProperty(globalThis,'localStorage',{configurable:true,get(){throw new Error('blocked');}});
  assert.equal(file({t:35,text:'Local revision'}).persistent,false);
  assert.equal(reportsAt(world,35)[0].text,'Local revision');
});

test('a report journal discards unknown subjects and versions saved before their brief',async()=>{
  const {world,requirements}=watch('damaged-journal');
  recordReport(world,input,requirements);
  const [key]=store.keys();
  store.set(key,JSON.stringify([
    {...input,pir:'b',text:'Filed before issue'}, {...input,pir:'unknown'},
    {...input,t:-1}, {...input,decision:'invalid'}, null, input
  ]));
  const fresh=await import('../src/analyst-desk.js?damaged');
  assert.deepEqual(fresh.reportsAt(world,100).map(n=>n.text),[input.text]);
});

test('a comparison distinguishes partial citations, confidence, limits and earlier timely versions',()=>{
  const {world,requirements}=watch('comparison');
  const req=[requirements[1]];
  const revise=edits=>{
    const row={...input,pir:'b',t:45,sources:['frame-1','frame-2'],decision:'Qualify',...edits};
    assert.ok(recordReport(world,row,req));
    return gradeWatch(world,row.t,req);
  };
  const partial=revise({limits:input.text});
  assert.equal(points(partial,'Uncertainty'),7.5);
  assert.equal(points(partial,'Sourcing'),5);
  assert.equal(points(partial,'Evidence and limits'),0);
  const qualified=revise({confidence:'Moderate'});
  assert.equal(points(qualified,'Uncertainty'),15);
  assert.equal(points(qualified,'Evidence and limits'),10);
  const full=revise({decision:'Send',t:92});
  assert.equal(points(full,'Sourcing'),10);
  assert.equal(points(full,'Timeliness'),10);
  assert.equal(full.sections[0].versions,3);
  const withheld=revise({decision:'Withhold',t:93,confidence:'Low',sources:[]});
  assert.equal(points(withheld,'Sourcing'),0);
  assert.equal(points(gradeWatch(world,92,req),'Sourcing'),10);
});

test('grades use only issued briefs and delivered evidence, even with the full watch supplied',()=>{
  const {world,requirements}=watch('release');
  const early=gradeWatch(world,9,requirements);
  assert.equal(early.score,0);
  assert.deepEqual(early.sections.map(r=>r.id),['a']);
  const one=gradeWatch(world,25,requirements);
  assert.equal(points(one,'Requirements met'),15);
  assert.equal(points(one,'Collection mix'),5);
  const partial=gradeWatch(world,40,requirements);
  assert.equal(points(partial,'Requirements met'),12.5);
  assert.equal(partial.sections[1].filled,false);
  assert.equal(gradeWatch(world,55,requirements).sections[1].filled,true);
});

test('coverage and report priority weight, losses and correct answers compose the 100-point grade',()=>{
  const {world,requirements}=watch('grade');
  const hit={t:10,alias:'Contact 01',source:'Blue 01',correct:true,
    answer:'Earlier insignia',expected:'Earlier insignia',cue:'Confirmed'};
  saveAssessment(world,hit);
  saveAssessment(world,{...hit,t:85,correct:false,answer:'Miss'});
  world.redMoves=[{asset:'cam',art:'loss',setting:'coast',t:80,start:75,end:100}];
  recordReport(world,input,requirements);
  const first=gradeWatch(world,60,requirements);
  assert.equal(points(first,'Sourcing'),6.7);
  assert.equal(points(first,'Uncertainty'),10);
  recordReport(world,{...input,pir:'b',t:62,sources:['frame-1','frame-2']},requirements);
  const grade=gradeWatch(world,62,requirements);
  assert.equal(grade.score,100);
  assert.equal(grade.analysis,60);
  assert.equal(grade.collection,40);
  assert.equal(gradeWatch(world,80,requirements).score,95);
  assert.equal(points(gradeWatch(world,85,requirements),'Accurate judgments'),7.5);
});

test('offline print filters journal versions, private and future events, and names the cited frame',()=>{
  const {world,requirements}=watch('print');
  world.events=[
    {t:1,title:'Open ledger',kind:'notice'},
    {t:2,title:'Private record',side:'red'},
    {t:26,title:'Later entry',kind:'notice'}
  ];
  recordReport(world,{...input,text:'Pier <arrival>',limits:'Mist & rain'},requirements);
  recordReport(world,{...input,t:45,text:'Later judgment'},requirements);
  const html=reviewHtml(world,25,reportsAt(world,100));
  assert.doesNotMatch(html,/Later judgment|Later entry|Private record|Second brief|Result 1|<button|<textarea/);
  assert.match(html,/Pier &lt;arrival&gt;/);
  assert.match(html,/Mist &amp; rain/);
  assert.match(html,/High confidence/);
  assert.match(html,/Open ledger/);
  assert.match(html,/@media print/);
  assert.match(html,/<details[^>]*open[^>]*class="ar-case"/);
  const journal=html.split('<h2>Analyst assessments</h2>')[1].split('<h2>Evidence and gaps</h2>')[0];
  assert.match(journal,/00:00:05Z.*(?:Blue 01|cam).*EO/);
});

test('a clearer retake keeps the earlier report credit and original exposure on reopening',async()=>{
  const {world,requirements}=watch('retake');
  const req=[requirements[1]];
  const result=recordReport(world,{...input,t:57,pir:'b',sources:['frame-1','frame-2']},req);
  assert.deepEqual(result.row.citations.map(c=>c.t),[32,53]);
  // Comparison jobs retain one ID per window, even if a later photo replaces
  // the original exposure in the evidence ledger.
  const fresh=await import('../src/analyst-desk.js?retake');
  Object.assign(world.collections[2],{t:62,completed_at:62});
  const g=fresh.gradeWatch(world,65,req);
  assert.equal(points(g,'Sourcing'),10);
  assert.equal(points(g,'Uncertainty'),15);
  const [{citations}]=fresh.reportsAt(world,65);
  assert.equal(citations[1].t,53);
  citations[1].t=67;
  assert.equal(fresh.reportsAt(world,65)[0].citations[1].t,53);
});

// Exercise the form callbacks with only the controls they consume. The
// clock changes while the player types, without reopening the dialog.
test('an open report form blocks filing in replay and reopens its live revision',()=>{
  const {world}=watch('live');
  const tabs=Array.from({length:3},()=>({click(){this.onclick();},setAttribute(){}}));
  const pages=[{},{},{}], selectors=[{},{},{},{}];
  const [subject,decision,confidence]=selectors;
  const box={value:'frame-0',checked:false};
  const sources={
    querySelectorAll(selector){
      if(!this.innerHTML.includes('frame-0'))return [];
      return selector==='input'||box.checked?[box]:[];
    }
  };
  const field={focus(){}}, save={}, limits={}, feedback={};
  const controls={textarea:field,'[data-save]':save,'[data-limits]':limits,
    '[data-feedback]':feedback,'[data-sources]':sources};
  const root={
    querySelectorAll(selector){
      return {section:pages,'[data-page]':tabs,select:selectors}[selector];
    },
    querySelector(selector){return controls[selector]??={};},
    addEventListener(){}
  };
  let t=15, replaying=true, filed=0;
  renderReview({firstElementChild:root},world,t,{
    reportPir:'a',live:()=>({world,t,replaying}),onFiled:()=>filed++
  });
  assert.equal(pages[1].hidden,false);
  assert.equal(subject.value,'a');
  assert.equal(decision.value,'Send');
  field.value='Revised judgment';
  limits.value='Only one angle';
  confidence.value='High';
  field.oninput();
  assert.ok(save.disabled);
  box.checked=true;
  sources.onchange();
  assert.ok(!save.disabled);
  save.onclick();
  assert.equal(filed,0);
  assert.match(feedback.textContent,/present/);
  replaying=false;
  t=22;
  save.onclick();
  assert.equal(filed,1);
  assert.ok(save.disabled);
  assert.deepEqual(reportsAt(world,21),[]);
  assert.equal(reportsAt(world,22)[0].t,22);
  subject.value='Whole watch';
  subject.onchange();
  assert.equal(field.value,'');
  box.checked=false;
  subject.value='a';
  subject.onchange();
  assert.equal(field.value,'Revised judgment');
  assert.equal(limits.value,'Only one angle');
  assert.equal(confidence.value,'High');
  assert.equal(box.checked,true);
});
