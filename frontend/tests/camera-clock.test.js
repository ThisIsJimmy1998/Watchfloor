import test from 'node:test';
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {makeClock} from '../src/timeline.js';

// Drive the real map/camera/review transitions and the animation loop. Only
// substitute drawing, storage and the end-of-watch dialog in this fixture.
const hooks=registerHooks({
  load(url,context,next){
    if(url.endsWith('.css'))return {format:'module',source:'',shortCircuit:true};
    const source={
      'photography.js':`export function startCamera(shell,world,clock,source,inputs){
        shell.controls=inputs;
        return {dispose(){},update(){}};
      }
      export function modesFor(){return ['EO']}
      export function cameraRole(){return 'Automatic orbit'}`,
      'film-roll.js':'export async function rollAt(){return {rows:[]}}',
      'imagery.js':'export function mountImagery(shell,photo){shell.review=photo;return ()=>{}}'
    }[url.split('/').at(-1)];
    if(source)return {format:'module',source,shortCircuit:true};
    const result=next(url,context);
    if(url.endsWith('/src/main.js'))result.source=String(result.source)+
      '\nexport {openCamera,frame}; export function install(s){S=s;review=()=>s.summaries++;}';
    return result;
  }
});
globalThis.window={};
const {install,openCamera,frame}=await import('../src/main.js');
hooks.deregister();
delete globalThis.window;

function setup(t,time,rate,playing=true){
  const node=()=>({
    append(){},remove(){},focus(){},setAttribute(){},addEventListener(){},
    querySelectorAll(){return [];},querySelector(){return {};},
    firstElementChild:{append(){}},classList:{add(){},remove(){}}
  });
  globalThis.document={createElement:node};
  globalThis.requestAnimationFrame=()=>1;
  t.after(()=>{install(null);delete globalThis.document;delete globalThis.requestAnimationFrame;});
  const clock=makeClock();
  clock.seek(time);clock.setRate(rate);
  if(playing)clock.play();
  clock.tick(0);
  const source={id:'LEGION-4',name:'Test',kind:'satellite',side:'blue',sensor:'EO',route:[{t:0,lat:0,lon:0,alt:500}]};
  const run={clock,api:{setValue(){}},summaries:0,highWater:time,contactCount:{},next:{},
    payload:{assets:[],satellites:[source],duration:86400,events:[]},options:{},shell:node(),
    sound:{shutter(){}},space:node(),panel:node(),toast:node(),airNotice:node(),selection:node()};
  install(run);
  openCamera(source.id);
  assert.equal(clock.rate,rate);
  assert.equal(clock.playing,playing);
  assert.ok(run.camera);
  run.shoot=saved=>run.shell.controls.onShutter({t:clock.t,source:source.name,asset:{id:'scene'},saved});
  return run;
}

test('time continues through shutter, async save, review, retake and closing the camera',async t=>{
  const run=setup(t,500,600);
  const {clock,shell}=run;
  let finish;
  run.shoot(new Promise(resolve=>{finish=resolve;}));
  assert.equal(clock.playing,true);
  frame(500);
  assert.equal(clock.t,800);
  finish();
  await new Promise(setImmediate);
  assert.equal(shell.review.t,500);
  assert.equal(shell.review.clock,clock);
  frame(1000);
  assert.equal(clock.t,1100);
  clock.setRate(-30);
  frame(1000);frame(2000);
  assert.equal(clock.t,1070);
  shell.review.onRetake();
  assert.ok(run.camera);
  assert.equal(clock.rate,-30);
  shell.controls.onExit();
  assert.equal(clock.rate,-30);
  assert.equal(clock.playing,true);
});

test('a paused watch stays paused through review, and a manual change persists after closing',async t=>{
  const run=setup(t,700,-120,false);
  run.shoot();
  await new Promise(setImmediate);
  frame(1000);
  assert.equal(run.clock.t,700);
  assert.equal(run.clock.playing,false);
  run.clock.setRate(30);run.clock.play();
  run.shell.review.onClose();
  frame(1000);frame(2000);
  assert.equal(run.clock.t,730);
  assert.equal(run.clock.playing,true);
});

test('the end of the watch waits for the current image review to finish',async t=>{
  const run=setup(t,86398,30);
  run.shoot();
  frame(200);
  await new Promise(setImmediate);
  assert.equal(run.clock.t,86400);
  assert.equal(run.clock.playing,false);
  assert.equal(run.summaries,0);
  assert.equal(run.shell.review.t,86398);
  run.shell.review.onClose();
  frame(400);frame(600);
  assert.equal(run.summaries,1);
});
