import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {runInNewContext} from 'node:vm';
import {openGame,forgetGames} from '../src/game.js';

const root=new URL('../../../',import.meta.url);
const original=file=>execFileSync('git',['show','4242bba:frontend/'+file],{cwd:root,encoding:'utf8',maxBuffer:8e6});
const world=JSON.parse(original('tests/fixtures/world-42.json'));
const ctx={};
const bundle=readFileSync(new URL('Content/Rules/watch.js',root),'utf8');
runInNewContext(bundle,ctx);
const raw=(op,args={})=>JSON.parse(ctx.watchRequest(JSON.stringify({op,...args})));
const ask=(op,args)=>{
  const reply=raw(op,args);
  assert.ok(reply.ok,reply.why);
  return reply;
};
const decide=(action,...args)=>ask('action',{action,args});
const t=world.duration;
const packed=source=>'data:text/javascript;base64,'+Buffer.from(source).toString('base64');
const resolve=source=>source.replaceAll("from './","from '"+new URL('../src/',import.meta.url).href);
const old=original('src/outbrief.js');
// Return the former download string in memory, omitting its DOM download code.
const reference=await import(packed(resolve((old.slice(0,old.indexOf('  const a = document.'))+'  return html;\n}')
  .replace('./tasking-ui.js',packed(resolve(original('src/tasking-ui.js'))))
  .replace('./outbrief-picture.js',packed(resolve(original('src/outbrief-picture.js')))))));
function compare(saved,html){
  forgetGames();
  const game=openGame(world,{getItem:()=>JSON.stringify(saved),setItem(){}});
  const prior=reference.downloadOutbrief(world,game,t);
  const normalized=html.replace(/<meta http-equiv="Content-Security-Policy"[^>]+>/,'').replace('overflow-wrap:anywhere;','')
    .replace(/<small class="ob-tip">[^<]*<\/small>/g,'').replace(/ <span class="ob-close">[^<]*<\/span>/,'');
  assert.equal(html.match(/class="ob-tip"/g).length,9);
  assert.ok(html.includes(new Date(Date.parse(world.epoch)+1000*t).toISOString().slice(0,10)));
  assert.equal(normalized,prior);
  assert.match(html,/default-src 'none'/);
  assert.doesNotMatch(html,/<(?:script|iframe|object|embed|link|form|img|a)\b|\b(?:src|href|onload|onclick)=|url\s*\(/i);
  assert.ok(html.includes('Where Red expected Blue aircraft'));
  assert.ok(html.includes('WHERE IT REALLY WENT'));
}
test('original self-contained debrief is available only when the watch ends',()=>{
  ask('open',{world});
  const saved=ask('save');
  for(const when of [0,2400,t-.001])assert.equal(raw('outbrief',{t:when}).ok,false);
  const html=ask('outbrief',{t}).html;
  compare(saved.save,html);
  assert.deepEqual(ask('save'),saved);
  assert.equal(ask('outbrief',{t}).html,html);
  assert.doesNotMatch(bundle,/document\.createElement|HTMLCanvasElement|webview|webbrowser|webgl|three\.js/i);
});
test('report, worksheet, fix and answer key survive save and export with escaped analyst text',()=>{
  ask('open',{world});
  const pir='PIR-2b',asset='LEGION-4',at=3538;
  const shot=decide('capture',asset,pir,'EO',at).result;
  decide('markFix',shot.id,shot.ref,at+1);
  const sheet=ask('worksheet',{shot:shot.id,t:at+2});
  const note='<Review title="A & B">O\'Connor</Review>';
  const answers=sheet.observables.map(o=>({id:o.id,prompt:o.prompt,answer:sheet.undetermined}));
  decide('updateShot',shot.id,{finding:{answers,note,t:at+2}});
  const draft={pir,action:'QUALIFY',reading:'CONSISTENT',certainty:'PROBABLE',channel:'PRIMARY',
    cites:[shot.id],limits:['cloud'],limitsText:'A & B',comment:note};
  const report=decide('fileReport',draft,at+3).report;
  const saved=ask('save');
  const html=ask('outbrief',{t}).html;
  compare(saved.save,html);
  assert.ok(html.includes(report.id) && html.includes('Your fix on '+shot.id));
  assert.ok(html.includes('% of worksheet') && html.includes('class="ob-key"'));
  assert.ok(!html.includes(note) && html.includes('&lt;Review title=&quot;A &amp; B&quot;&gt;O&#39;Connor&lt;/Review&gt;'));
  assert.deepEqual(ask('save'),saved);
  ask('open',{world,save:saved.save,t});
  assert.equal(ask('outbrief',{t}).html,html);
});
test('text and quoted attributes both escape imported strings',()=>{
  const copy=structuredClone(world);
  copy.meta.classification='A < B & "C"';
  copy.pirs[0].priority='4" data-note="A&B';
  ask('open',{world:copy});
  const html=ask('outbrief',{t}).html;
  assert.ok(html.includes('A &lt; B &amp; &quot;C&quot;'));
  assert.ok(html.includes('p4&quot; data-note=&quot;A&amp;B'));
  assert.ok(!html.includes('" data-note="A&B'));
});
