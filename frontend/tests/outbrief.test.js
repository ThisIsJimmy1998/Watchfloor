import test from 'node:test';
import assert from 'node:assert/strict';
import {downloadOutbrief,outbriefHtml} from '../src/outbrief.js';
import {gradeWatch} from '../src/analyst-desk.js';

function example(count){
  const pirs=Array.from({length:count},(_,i)=>({
    id:'PIR-'+String(i+1).padStart(2,'0'),title:'Assignment '+(i+1),issued:0,
    deadline:3600,priority:i%3+1,assets:['Hidden roster']
  }));
  const world={id:'brief-'+count,seed:42,duration:86400,epoch:'2026-12-15T00:00:00Z',
    assets:[],pirs,events:[{title:'Hidden event'}]};
  const requirements=pirs.map((p,i)=>({p,minimum:1,good:[
    {id:'observation-'+i,t:60,completed_at:75,asset:'Camera '+(i%2),
      result:{sensor:i%2?'EO':'SAR',summary:'Hidden finding'}}
  ]}));
  const notes=pirs.map((p,i)=>({t:120,pir:p.id,decision:'Send',confidence:'High',
    sources:['observation-'+i],limits:'Hidden limits',text:'Hidden free text'}));
  return {world,notes,requirements};
}

test('empty outbrief is standalone and has a print action even with no camera data',()=>{
  const html=outbriefHtml({id:'empty'},0,[]);
  assert.match(html,/^<!doctype html>/);
  assert.match(html,/No requirements issued yet/);
  assert.match(html,/No scored activity yet/);
  assert.match(html,/Through 00:00:00 UTC/);
  assert.match(html,/window\.print\(\)/);
  assert.match(html,/@media print\{\s*nav\{display:none/);
  assert.doesNotMatch(html,/https?:|<script|undefined|NaN|Infinity|<table/);
});

test('all 20 issued requirements fit a compact ledger with the same nine grades as review',()=>{
  const {world,notes,requirements}=example(20);
  requirements[0].p.title='Long assignment title '.repeat(40);
  const grade=gradeWatch(world,86400,requirements,notes);
  const html=outbriefHtml(world,86400,notes,{requirements});
  assert.equal(html.match(/scope="row"/g).length,20);
  assert.equal(html.match(/class="line"/g).length,9);
  assert.match(html,/20 of 20 met · 20 reported/);
  assert.match(html,/End of watch · Through 24:00:00 UTC/);
  assert.match(html,/What went well/);
  assert.match(html,/What to review/);
  assert.ok(html.includes('<b>'+grade.score+'</b> / 100<span>'+grade.band+'</span>'));
  assert.ok(html.includes('Analysis</h2><b>'+grade.analysis+' / 60'));
  assert.ok(html.includes('Collection</h2><b>'+grade.collection+' / 40'));
  for(const row of grade.rows) assert.ok(html.includes('>'+row.label+'</span>'));
  assert.match(html,/@page\{size:auto/);
  assert.match(html,/table-layout:fixed/);
  assert.doesNotMatch(html,/Hidden|observation-|<img|NaN/);
});

test('rewinding hides future reports and deliveries, and preserves newest-first ties',()=>{
  const {world,notes,requirements}=example(3);
  const [first,second,third]=requirements;
  first.good[0].completed_at=1000;
  second.good[0].t=1100;
  third.p.issued=700;
  third.p.title='Future assignment';
  const reports=[
    {...notes[0],t:350,decision:'Withhold',confidence:'Low',sources:[]},
    {...notes[0],t:350,decision:'Qualify'},
    {...notes[0],t:500},
    {...notes[1],t:900},
    {...notes[2],t:1100}
  ];
  const original=structuredClone({reports,requirements});
  const html=outbriefHtml(world,400,reports,{requirements});
  assert.match(html,/0 of 2 met · 1 reported/);
  assert.match(html,/Withhold<\/td><td>Low<\/td>\s*<td>00:05/);
  assert.doesNotMatch(html,/Future assignment|PIR-03|>Send<|>Qualify<|>High<|Hidden/);
  assert.match(outbriefHtml(world,500,reports,{requirements}),/>Send</);
  assert.deepEqual({reports,requirements},original);
});

test('escape all labels and display the difference between enough photos and timely filing',()=>{
  const {world,notes,requirements}=example(1);
  world.id='Watch & <script>alert(1)</script>';
  requirements[0].p.title='"Pier" <img src=x> & quay';
  requirements[0].minimum=2;
  const html=outbriefHtml(world,3600,notes,{requirements});
  assert.match(html,/Watch &amp; &lt;script&gt;/);
  assert.match(html,/&quot;Pier&quot; &lt;img src=x&gt; &amp; quay/);
  assert.match(html,/1\/2<\/td><td class="miss">Expired/);
  assert.match(html,/0 of 1 met · 1 reported/);
  assert.doesNotMatch(html,/<script|<img|Hidden/);
});

test('download writes a self-contained UTF-8 file and releases its object URL',async t=>{
  const {world,notes,requirements}=example(1);
  const link={click:t.mock.fn()};
  const previous=Object.getOwnPropertyDescriptor(globalThis,'document');
  Object.defineProperty(globalThis,'document',{configurable:true,value:{createElement:()=>link}});
  t.after(()=>{
    if(previous)Object.defineProperty(globalThis,'document',previous);
    else delete globalThis.document;
  });
  let file;
  t.mock.method(URL,'createObjectURL',blob=>{file=blob;return 'blob:test-outbrief';});
  const revoke=t.mock.method(URL,'revokeObjectURL',()=>{});
  t.mock.method(globalThis,'setTimeout',callback=>callback());
  downloadOutbrief(world,120,notes,{requirements});
  assert.equal(link.click.mock.callCount(),1);
  assert.equal(link.download,'Watchfloor-outbrief-000200.html');
  assert.equal(link.href,'blob:test-outbrief');
  assert.equal(file.type,'text/html;charset=utf-8');
  assert.equal(await file.text(),outbriefHtml(world,120,notes,{requirements}));
  assert.deepEqual(revoke.mock.calls[0].arguments,[link.href]);
});
