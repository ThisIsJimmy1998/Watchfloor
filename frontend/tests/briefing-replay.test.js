import test from 'node:test';
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {makeClock} from '../src/timeline.js';

// Expose the internal event handlers only to this fixture. Keep the actual
// playback clock, keyboard routing, briefing lifecycle and save commands.
const hooks=registerHooks({
  load(url,context,next){
    if(url.endsWith('.css'))return {format:'module',source:'',shortCircuit:true};
    if(url.endsWith('/src/cast.js'))return {format:'module',shortCircuit:true,
      source:'export function mountBriefing(shell,options){shell.actions=options;return ()=>{};}'};
    const result=next(url,context);
    if(url.endsWith('/src/main.js'))result.source=String(result.source)+
      '\nexport {showBriefing,keyboard}; export function install(state){S=state;}';
    return result;
  }
});
globalThis.window={};
const {install,showBriefing,keyboard}=await import('../src/main.js');
hooks.deregister();
delete globalThis.window;

function watch(t){
  const saves=[], frames=new Set(), clock=makeClock();
  globalThis.cancelAnimationFrame=frame=>frames.delete(frame);
  globalThis.requestAnimationFrame=frame=>{frames.add(frame);return frame;};
  t.after(()=>{
    install(null);
    delete globalThis.requestAnimationFrame;
    delete globalThis.cancelAnimationFrame;
  });
  const state={clock,highWater:43200,view:'surface',viewButtons:{},shell:{},
    space:{classList:{remove(){}}},panel:{},api:{setValue:message=>saves.push(message)}};
  install(state);
  const space=(tagName='BODY',repeat=false)=>{
    let prevented=false;
    keyboard({code:'Space',key:' ',target:{tagName},repeat,preventDefault(){prevented=true;}});
    return prevented;
  };
  return {clock,state,saves,frames,space};
}

test('first briefing still starts a fresh watch exactly once', t=>{
  const {clock,state,saves,frames}=watch(t);
  clock.setRate(30);
  showBriefing(true);
  assert.equal(clock.playing,false);
  assert.deepEqual(saves,[]);
  state.shell.actions.onSkip();
  state.shell.actions.onLaunch();
  assert.equal(clock.playing,true);
  assert.equal(clock.rate,30);
  assert.equal(frames.size,1);
  assert.deepEqual(saves.map(s=>s.type),['continuous_briefed']);
});

test('reopening the briefing leaves the existing frame loop and playback state alone', t=>{
  const {clock,state,saves,frames,space}=watch(t);
  state.raf=requestAnimationFrame(()=>{});
  clock.seek(23456);
  clock.setRate(-120);
  for(const playing of [false,true]){
    if(playing)clock.play();
    for(const action of ['onSkip','onLaunch']){
      showBriefing();
      space();
      assert.equal(clock.playing,playing);
      assert.equal(frames.size,1);
      assert.ok(frames.has(state.raf));
      state.shell.actions[action]();
      assert.equal(clock.playing,playing);
      assert.equal(clock.t,23456);
      assert.equal(clock.rate,-120);
      assert.equal(state.view,'surface');
      assert.equal(frames.size,1);
    }
  }
  assert.deepEqual(saves.map(s=>[s.type,s.playing]),[['checkpoint',false],['checkpoint',true]]);
});

test('closing the tab during a reopened briefing keeps the last keyboard seek and pre-briefing playback', t=>{
  const {clock,saves}=watch(t);
  clock.seek(43200);
  clock.setRate(-120);
  clock.play();
  keyboard({key:'ArrowLeft',target:{tagName:'BODY'}});
  showBriefing();
  assert.equal(clock.playing,true);
  assert.equal(saves.length,1);
  const {type,t:time,rate,playing,high_water}=saves[0];
  assert.deepEqual({type,time,rate,playing,high_water},
    {type:'checkpoint',time:42900,rate:-120,playing:true,high_water:43200});
});

test('Space saves once per press and leaves native button activation alone', t=>{
  const {clock,saves,space}=watch(t);
  clock.seek(12345);
  clock.setRate(-30);
  clock.play();
  assert.equal(space('BUTTON'),false);
  assert.equal(space('INPUT'),false);
  assert.equal(clock.playing,true);
  assert.deepEqual(saves,[]);
  assert.equal(space(),true);
  assert.equal(space('BODY',true),true);
  assert.equal(clock.playing,false);
  assert.equal(saves.length,1);
  assert.equal(space(),true);
  assert.equal(clock.playing,true);
  assert.deepEqual(saves.map(({type,t,rate,playing,high_water})=>[type,t,rate,playing,high_water]),[
    ['checkpoint',12345,-30,false,43200],['checkpoint',12345,-30,true,43200]
  ]);
});
