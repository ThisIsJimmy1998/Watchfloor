// Run with node --test test/radio.test.mjs. All sound nodes are inert stubs.
// Compare the original browser scheduler against the actual cooked script.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {runInNewContext} from 'node:vm';
import {drawnBase} from '../src/field-anchors.js';
import {km} from '../src/geo.js';
import {openGame} from '../src/game.js';
import {atField,transmissions} from '../airfield-radio.js';
import {lines} from '../radio-lines.js';

const file=name=>readFileSync(new URL(name,import.meta.url));
const legacy=name=>execFileSync('git',['show','4242bba:frontend/'+name],
  {cwd:new URL('../',import.meta.url),maxBuffer:8e6});
const bank=file('../../../Content/Rules/radio-bank.mp3');
const original=legacy('src/airfield-radio.js').toString();
const world=JSON.parse(process.env.WATCH_RADIO_WORLD ? readFileSync(process.env.WATCH_RADIO_WORLD) :
  legacy('tests/fixtures/world-42.json'));
const cooked={};
runInNewContext(file('../../../Content/Rules/watch.js').toString(),cooked);
function ask(op,data={}) {
  const result=JSON.parse(cooked.watchRequest(JSON.stringify({op,...data})));
  assert.equal(result.ok,true,result.why);
  return result;
}
const order=(asset='MQ9-1')=>ask('action',{action:'order',args:[asset,'PIR-2','close',0]});
const radio=(t,wall,extra={})=>ask('radio',{asset:'MQ9-1',field:true,t,wall,rate:1,...extra});

test('original speech bank, cue ranges and physical channel rules are intact',()=>{
  assert.ok(bank.equals(legacy('src/radio-bank.mp3')));
  assert.ok(file('../radio-lines.js').equals(legacy('src/radio-lines.js')));
  const channel=original.slice(original.indexOf('function onChannel'),original.indexOf('// The bank contains'));
  assert.ok(file('../airfield-radio.js').toString().includes(channel));
  let end=0;
  for (const [offset,bytes,caption] of Object.values(lines)) {
    assert.equal(offset,end);
    assert.equal(bytes%144,0);
    assert.ok(caption.trim().length && bytes>0);
    for (let pos=offset;pos<offset+bytes;pos+=144) assert.equal(bank.readUInt16BE(pos)&0xffe0,0xffe0);
    end+=bytes;
  }
  assert.equal(end,bank.length);
});

// Substitute Web Audio's clock, sink and MP3 duration. The original code
// schedules clips and captions, but no audio is actually played.
class AudioSink {
  sampleRate=4;
  state='running';
  currentTime=0;
  createGain() { return {gain:{},connect(){}}; }
  createBufferSource() { return {connect(){},start(){},stop(){},disconnect(){}}; }
  createBiquadFilter() { return {connect(){},frequency:{},Q:{}}; }
  createBuffer(ch,n) { return {getChannelData:()=>new Float32Array(n)}; }
  async decodeAudioData(bytes) { return {duration:bytes.byteLength/4000}; }
  async close() {}
}
function oracle() {
  const script=original.slice(original.indexOf('const KEY ='),original.indexOf('function onChannel'))+
    original.slice(original.indexOf('function onChannel'),original.indexOf('export function atField'))+
    original.slice(original.indexOf('export function createRadio'));
  return runInNewContext(script.replaceAll('export function','function')+'\ncreateRadio',
    {AudioContext:AudioSink,atob,document:{hidden:false},transmissions,lines,km,drawnBase});
}

test('normal playback matches 4242bba for three towers, takeoff, handoff and visitors',async()=>{
  const createRadio=oracle();
  const game=openGame(world,null);
  assert.ok(game.order('MQ9-1','PIR-2','close',0).ok);
  ask('open',{world});
  order();
  const before=ask('save');
  let wall=0;
  const towers=new Set(),events=new Set();
  for(const source of world.assets.filter(a=>a.home && a.route[0].alt===0)) {
    const messages=[];
    const old=createRadio(bank.toString('base64'),{getItem:()=>JSON.stringify({jets:0})},{},()=>wall*1000);
    old.attach({set textContent(text){messages.push(text);}});
    // Start an independent watch to compare each radio from its first call.
    ask('open',{world,save:before.save});
    const unique=new Set();
    for(let t=0;t<740;t+=.5) {
      const sight=atField(world,game.sim,source,t);
      const width=messages.length;
      old.update(sight,world.bases,{playing:true,t,rate:1});
      await new Promise(resolve=>setImmediate(resolve));
      const {call}=radio(t,wall,{asset:source.id});
      assert.equal(call?.caption,messages[width],source.id+' t='+t+'s');
      if(call) {
        assert.ok(!unique.has(call.key));
        unique.add(call.key);
        events.add(call.key.split('/').at(-1));
        towers.add(call.key.split('/')[0]);
        assert.equal(call.duration,.15+call.parts.reduce((sum,[,bytes])=>sum+bytes/4000,0));
        assert.ok(call.parts.every(([at,size])=>at>=0 && size>0 && at+size<=bank.length));
      }
      wall+=.5;
    }
    assert.deepEqual(ask('save'),before);
    assert.ok(messages.length>4);
    old.destroy();
  }
  assert.equal(towers.size,3);
  for (const event of ['hold','holding','line','go','contact','land','vacate','clear','taxi'])
    assert.ok(events.has(event),event);
});

test('pause, retuning, fast-forward and seeking do not repeat or queue calls',()=>{
  ask('open',{world});
  order();
  const before=ask('save');
  const first=radio(0,0).call;
  assert.match(first.caption,/Reaper 01, Hold short/);
  assert.ok(radio(0,1,{rate:0}).stop);
  assert.ok(radio(0,2,{stop:true}).stop);
  const later=[];
  for(const [t,wall,extra] of [[5,7],[6,13,{asset:'MQ9-2'}],[16,19,{asset:'MQ9-2'}],
    [18,25],[21,31],[51,37,{rate:1000}],[1510,43,{rate:1000}],[17,49]]) {
    const {call}=radio(t,wall,extra);
    if (call) later.push(call);
    if((extra?.rate||1)>1 || t===17) assert.equal(call,undefined);
  }
  assert.ok(later.length);
  assert.equal(new Set([first,...later].map(c=>c.key)).size,later.length+1);
  assert.deepEqual(ask('save'),before);
  ask('open',{world,save:before.save});
  assert.deepEqual(radio(0,60).call,first);
  ask('open',{world});
  for(const t of [31,70,160,220]) assert.equal(radio(t,t).call,undefined);
  assert.match(radio(270,270).call.caption,/cleared to land/);
});

test('warning only follows an existing live decision and cannot change a save or score',()=>{
  const asset='MQ9-3',pir='PIR-2',t=15210;
  ask('open',{world});
  order(asset);
  const pre=ask('save',{t});
  const options={asset,field:false};
  assert.equal(radio(t,4,options).call,undefined);
  assert.equal(ask('read',{t,asset,pir}).intercept,null);
  assert.deepEqual(ask('save',{t}),pre);
  const {intercept}=ask('read',{t,asset,pir,detectIntercept:true});
  assert.equal(intercept.patrol,'QRA-LS');
  const before=ask('save',{t}), score=ask('assess',{t});
  const {call}=radio(t,5,options);
  assert.deepEqual(call.parts,[lines['J20.warning'].slice(0,2)]);
  assert.equal(radio(t,6,options).call,undefined);
  assert.ok(radio(t,7,{...options,rate:0}).stop);
  assert.equal(radio(t,9,options).call,undefined);
  assert.deepEqual(ask('save',{t}),before);
  assert.deepEqual(ask('assess',{t}),score);
  ask('action',{action:'respond',args:[asset,'proceed',t]});
  const after=ask('save',{t});
  assert.equal(radio(t+4,17,options).call,undefined);
  assert.deepEqual(ask('save',{t}),after);
  assert.equal(ask('read',{t:15420,pir,asset}).camera.state,'lost');
});
