import test from 'node:test';
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {articulation,eyePose,mountPortrait} from '../src/portrait.js';

const hooks=registerHooks({
  resolve(specifier,context,next){
    if(specifier==='./voices.js')return {shortCircuit:true,url:'data:text/javascript,export const voiceUrl=i=>"sample-"+i'};
    return next(specifier,context);
  },
  load(url,context,next){
    if(url.endsWith('/cast.css'))return {format:'module',source:'',shortCircuit:true};
    return next(url,context);
  }
});
const {mountBriefing}=await import('../src/cast.js');
hooks.deregister();

function fixture(t,reduced=true){
  const clips=[],frames=new Map(),elements=new Map(),handlers=new Map();
  let id=0;
  const ui=key=>{
    if(!elements.has(key))elements.set(key,new Element());
    return elements.get(key);
  };
  class Element{
    style={setProperty(){},removeProperty(){}};
    dataset={};
    setAttribute(key,value){this[key]=value;}
    querySelector(selector){return ui(selector);}
    querySelectorAll(){return [ui('first'),ui('second'),ui('third')];}
    append(child){this.child=child;}
    getBoundingClientRect(){return this.rect ?? {left:0,top:0,right:window.innerWidth,bottom:window.innerHeight,
      width:window.innerWidth,height:window.innerHeight};}
    focus(options){document.activeElement=this;this.focusOptions=options;}
    remove(){this.removed=true;}
    getContext(){return surface;}
  }
  class Audio{
    constructor(){clips.push(this);}
    play(){this.paused=false;this.onplaying();return Promise.resolve();}
    pause(){this.paused=true;}
    removeAttribute(){}
    load(){}
  }
  class Image{
    set src(url){this.naturalWidth=1024;this.onload();}
  }
  const patches=[];
  const surface={
    drawImage(){},
    createImageData(w,h){return {data:new Uint8ClampedArray(w*h*4)};},
    getImageData(x,y,w,h){const frame=this.createImageData(w,h);frame.data.fill(120);return frame;},
    putImageData(frame,x,y){patches.push({x,y,changed:frame.data.some(v=>v!==120)});}
  };
  const events={
    addEventListener:(key,fn)=>handlers.set(key,fn),
    removeEventListener:key=>handlers.delete(key)
  };
  const media={...events,matches:reduced};
  const mocks={
    window:{...events,Audio,matchMedia:()=>media,innerWidth:1280,innerHeight:720,
      getComputedStyle:el=>({visibility:el.style.visibility || 'visible'})},
    document:{...events,baseURI:'https://example.invalid/',createElement:()=>new Element()},
    Image,
    requestAnimationFrame:fn=>{frames.set(++id,fn);return id;},
    cancelAnimationFrame:key=>frames.delete(key)
  };
  for(const [key,value] of Object.entries(mocks)){
    const original=Object.getOwnPropertyDescriptor(globalThis,key);
    Object.defineProperty(globalThis,key,{configurable:true,value});
    t.after(()=>{if(original)Object.defineProperty(globalThis,key,original);else delete globalThis[key];});
  }
  const tick=offset=>{
    for(const [key,fn] of [...frames]){frames.delete(key);fn(performance.now()+offset);}
  };
  return {ui,clips,frames,handlers,patches,tick,media};
}

test('initial focus stays visible on a phone without starting playback or moving the portrait',t=>{
  const {ui,clips}=fixture(t);
  const next=ui('[data-next]'), voice=ui('[data-voice]'), skip=ui('[data-skip]');
  const rect=top=>({left:10,right:170,width:160,top,bottom:top+38,height:38});
  voice.rect=rect(2);
  skip.rect=rect(40);
  function checkFocus(expected) {
    const dispose=mountBriefing(ui('host'),{onLaunch(){}});
    assert.equal(document.activeElement,expected);
    assert.deepEqual(expected.focusOptions,{preventScroll:true});
    assert.equal(clips.length,0);
    dispose();
  }
  next.rect=rect(640);
  checkFocus(next);
  window.innerWidth=375;
  window.innerHeight=780;
  next.rect=rect(824);
  checkFocus(voice);
  voice.style.visibility='hidden';
  checkFocus(skip);
  voice.style.visibility='visible';
  voice.rect=rect(-24);
  checkFocus(skip);
});

test('voice starts only on request, switches cleanly, stops and replays without launching',t=>{
  const {ui,clips,handlers,frames}=fixture(t);
  let launch=0;
  const dispose=mountBriefing(ui('host'),{onLaunch:()=>launch++});
  const button=ui('[data-voice]');
  assert.equal(button['aria-label'],'Play briefing');
  assert.equal(clips.length,0);
  assert.equal(frames.size,0);
  button.onclick();
  assert.equal(clips[0].src,'sample-0');
  const stale=clips[0].onended;
  ui('[data-next]').onclick();
  assert.ok(clips[0].paused);
  stale();
  assert.equal(clips.length,2);
  assert.equal(clips.at(-1).src,'sample-1');
  ui('[data-back]').onclick();
  assert.equal(clips.at(-1).src,'sample-0');
  button.onclick();
  assert.ok(clips.at(-1).paused);
  button.onclick();
  for(let i=0;i<3;i++){assert.equal(clips.at(-1).src,'sample-'+i);clips.at(-1).onended();}
  assert.equal(button['aria-label'],'Replay briefing');
  assert.equal(launch,0);
  button.onclick();
  assert.equal(clips.at(-1).src,'sample-0');
  ui('[data-skip]').onclick();
  dispose();
  assert.equal(launch,1);
  assert.ok(clips.at(-1).paused);
  assert.equal(handlers.size,0);
});

test('backgrounding preserves the recording and caption until an explicit resume',t=>{
  const {ui,clips,handlers,tick,patches}=fixture(t,false);
  const dispose=mountBriefing(ui('host'),{onLaunch(){}});
  const button=ui('[data-voice]');
  button.onclick();
  const clip=clips[0], caption=ui('p').textContent;
  clip.currentTime=3.75;
  tick(50);
  assert.ok(patches.at(-1).changed);
  document.hidden=true;
  handlers.get('visibilitychange')();
  assert.ok(clip.paused);
  // Playback events queued before the suspension cannot animate or advance.
  clip.play();
  assert.ok(clip.paused);
  clip.onended();
  tick(160);
  assert.equal(patches.at(-1).changed,false);
  document.hidden=false;
  handlers.get('visibilitychange')();
  assert.equal(button['aria-label'],'Resume briefing');
  assert.equal(ui('p').textContent,caption);
  button.onclick();
  assert.equal(clip.paused,false);
  assert.equal(clip.currentTime,3.75);
  assert.equal(clips.length,1);
  // A natural end also emits pause before ended.
  clip.ended=true;
  clip.pause();
  clip.onpause();
  clip.onended();
  assert.equal(ui('h2').textContent,'Eli Brooks');
  assert.equal(clips[1].src,'sample-1');
  clips[1].pause();
  clips[1].onpause();
  assert.equal(button['aria-label'],'Resume briefing');
  ui('[data-next]').onclick();
  assert.equal(button['aria-label'],'Play briefing');
  assert.equal(clips.length,2);
  button.onclick();
  assert.equal(clips[2].src,'sample-2');
  dispose();
  assert.equal(handlers.size,0);
});

test('a delayed play rejection after interruption cannot cancel resumed audio',async t=>{
  const {ui,clips,handlers}=fixture(t);
  let reject;
  window.Audio=class extends window.Audio {
    play(){
      super.play();
      if (!reject) return new Promise((_,fail)=>{reject=fail;});
      return Promise.resolve();
    }
  };
  const dispose=mountBriefing(ui('host'),{onLaunch(){}});
  const button=ui('[data-voice]');
  button.onclick();
  document.hidden=true;
  handlers.get('visibilitychange')();
  document.hidden=false;
  handlers.get('visibilitychange')();
  button.onclick();
  reject(new Error('play interrupted by pause'));
  await Promise.resolve();
  assert.equal(button['aria-label'],'Stop briefing');
  assert.equal(clips[0].paused,false);
  dispose();
});

test('failed local clip uses browser speech and cancels it on skip',t=>{
  const {ui,clips}=fixture(t);
  let spoken,cancelled=0;
  window.SpeechSynthesisUtterance=class {constructor(text){this.text=text;}};
  window.speechSynthesis={speak(line){spoken=line;},cancel(){cancelled++;}};
  mountBriefing(ui('host'),{onLaunch(){}});
  ui('[data-voice]').onclick();
  clips[0].onerror();
  assert.ok(spoken.text.includes('Haikou'));
  ui('[data-skip]').onclick();
  spoken.onend();
  assert.equal(cancelled,1);
  assert.equal(clips.length,1);
});

test('mouth responds to voicing and stays closed in silence',()=>{
  const signal=f=>Float32Array.from({length:1024},(_,i)=>.12*Math.sin(i*f));
  assert.deepEqual(articulation(signal(0)),{open:0,spread:0,level:0});
  assert.ok(articulation(signal(.04)).open>articulation(signal(1.5)).open);
  assert.equal(eyePose(1.46,0).blink,1);
  assert.equal(eyePose(1.7,0).blink,0);
  assert.notEqual(eyePose(1.46,0).blink,eyePose(1.46,1).blink);
});

test('each portrait restores the original mouth and cancels frames on reduced motion',t=>{
  const {ui,patches,tick,media,handlers,frames}=fixture(t,false);
  const face=mountPortrait(ui('host'),ui('meter'));
  for(let i=0;i<3;i++){
    face.show(i);
    face.listen(()=>({open:.8,spread:.36,level:.6}));
    tick(55);
    assert.ok(patches.at(-1).changed);
    face.listen(null);
    tick(150);
    assert.equal(patches.at(-1).changed,false);
    assert.equal(frames.size,1);
  }
  media.matches=true;
  handlers.get('change')();
  assert.equal(frames.size,0);
  assert.ok(ui('host').child.hidden);
  face.dispose();
  assert.equal(handlers.size,0);
});
