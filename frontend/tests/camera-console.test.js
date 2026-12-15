import test from 'node:test';
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';

const hooks = registerHooks({
  load(url, context, nextLoad) {
    if (url.endsWith('/camera-console.css')) return {format:'module', source:'', shortCircuit:true};
    if (url.endsWith('/lens.js')) return {
      format:'module', shortCircuit:true,
      source:'export function paintLens(ctx, frame, {zoom, x, y, optical}) { ctx.crop = {zoom, x, y}; ctx.optical = optical; }'
    };
    return nextLoad(url, context);
  }
});
const {mountCamera} = await import('../src/camera-console.js');
hooks.deregister();

// Record the crop passed to the preview without requiring a real canvas.
function camera(context, initialFraming, options={}) {
  const elements = new Map(), preview = {}, shots = [];
  const get = selector => {
    if (!elements.has(selector)) elements.set(selector, new Element());
    return elements.get(selector);
  };
  class Element {
    dataset = {};
    classList = {toggle() {}};
    style = {setProperty() {}};
    setAttribute() {}
    querySelector(selector) { return get(selector); }
    querySelectorAll() {
      return [...this.innerHTML.matchAll(/data-action="(\w+)"/g)].map(([,action]) => {
        const button = get(action);
        button.tagName = 'BUTTON';
        button.dataset.action = action;
        return button;
      });
    }
    getContext() { return preview; }
    addEventListener(name, fn) { this[name] = fn; }
    removeEventListener(name) { delete this[name]; }
    closest() { return this; }
    contains(node) { return node === this || [...elements.values()].includes(node); }
    getClientRects() { return this.hidden ? [] : [{}]; }
    append() {}
    remove() {}
    focus() {}
  }
  const root = new Element();
  const mocks = {
    document:{createElement:() => root},
    window:Object.assign(new Element(), {matchMedia:() => ({matches:true})}),
    ResizeObserver:class { observe() {} disconnect() {} }
  };
  for (const [key, value] of Object.entries(mocks)) {
    const previous = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, {configurable:true, value});
    context.after(() => {
      if (previous) Object.defineProperty(globalThis, key, previous);
      else delete globalThis[key];
    });
  }
  const ui = mountCamera(new Element(), {
    source:'Studio', mode:'Photo', initialFraming, ...options,
    onShutter:(_, crop) => shots.push(crop)
  });
  ui.update({frame:{}, available:1});
  return {root, preview, shots, get, click:action => root.click({target:get(action)}), ...ui};
}

test('Space activates the focused grid without shooting and still shoots from the viewfinder', context => {
  const crop={zoom:2,x:.1,y:-.12};
  const ui=camera(context,crop,{mode:'EO'});
  function space(target) {
    let prevented=false;
    window.keydown({key:' ',target,stopPropagation(){},preventDefault(){prevented=true;}});
    // Simulate the browser's native button click on keyup.
    if (!prevented && target.tagName==='BUTTON') ui.click(target.dataset.action);
  }
  assert.equal(ui.get('shutter').disabled,false);
  assert.doesNotMatch(ui.root.innerHTML,/data-action="mode"/);
  space(ui.get('grid'));
  assert.equal(ui.get('.cam-grid').hidden,true);
  assert.deepEqual(ui.shots,[]);
  space(ui.root);
  assert.deepEqual(ui.shots,[crop]);
  ui.dispose();
});

test('Retake restores the exact crop on the first preview and shutter, and reset clears it', context => {
  const crop = Object.freeze({zoom:2.357, x:.12, y:-.31});
  const ui = camera(context, crop);
  assert.deepEqual(ui.preview.crop, crop);
  assert.equal(ui.get('input').value, '2.4');
  ui.click('shutter');
  assert.deepEqual(ui.shots, [crop]);
  ui.click('reset');
  assert.deepEqual(ui.preview.crop, {zoom:1, x:0, y:0});
  assert.equal(ui.get('shutter').disabled, true);
  ui.dispose();
});

test('a lone subject can be framed from transit or Earth, then has no sibling to cycle to', context => {
  const actions=[];
  const ui=camera(context,undefined,{onCycle:dir=>actions.push(dir),onEarth:()=>{}});
  for(const inTransit of [true,false]){
    ui.update({overview:true,earthZoom:1,inTransit,available:1});
    ui.click('next');
    ui.update({overview:false,inTransit:false,available:1});
    ui.click('prev');
    ui.update({overview:true,available:0});
    ui.click('next');
  }
  assert.deepEqual(actions,[1,1]);
  ui.dispose();
});

test('transit follows the flight with no photo credit and restores framing on arrival', context => {
  const crop={zoom:2,x:.14,y:-.1};
  const actions=[];
  const ui=camera(context,crop,{
    onAssign:()=>actions.push('assign'),
    onTime:action=>actions.push(action),
    onEarth:level=>actions.push(level)
  });
  ui.update({frame:{},available:2,overview:true,earthZoom:3,inTransit:true,
    flight:{name:'Haikou',eta:720,arrived:false},t:120});
  assert.equal(ui.get('.cam-flight').textContent,'To Haikou · 00:10:00 left');
  assert.doesNotMatch(ui.root.innerHTML,/data-action="(?:find|advance)"|Jump to arrival|Next scene/i);
  assert.equal(ui.get('shutter').disabled,true);
  assert.deepEqual(ui.preview.crop,{zoom:1,x:0,y:0});
  for (const action of ['shutter','plus','assign','faster','slower','toggle']) ui.click(action);
  assert.deepEqual(ui.shots,[]);
  assert.deepEqual(actions,[4,'assign','faster','slower','toggle']);
  ui.update({overview:false,inTransit:false,flight:{name:'Haikou',arrived:true},t:720});
  assert.equal(ui.get('.cam-flight').textContent,'Circling Haikou');
  assert.equal(ui.get('shutter').disabled,false);
  assert.deepEqual(ui.preview.crop,crop);
  ui.click('shutter');
  assert.deepEqual(ui.shots,[crop]);
  ui.dispose();
});

for (const [name, initial, expected] of [
  ['new photo', undefined, {zoom:1, x:0, y:0}],
  ['invalid zoom', {zoom:NaN, x:.25, y:.1}, {zoom:1, x:0, y:0}],
  ['invalid offsets', {zoom:2, x:Infinity, y:'0.1'}, {zoom:2, x:0, y:0}],
  ['maximum zoom and pan', {zoom:8, x:-1, y:.5}, {zoom:6, x:-.42, y:.42}],
  ['pan near minimum zoom', {zoom:1.5, x:.42, y:-.42}, {zoom:1.5, x:.25, y:-.25}]
]) {
  test('viewfinder framing for ' + name, context => {
    const ui = camera(context, initial);
    assert.deepEqual(ui.preview.crop, expected);
    assert.equal(ui.get('shutter').disabled, expected.zoom < 1.5);
    ui.dispose();
  });
}

test('optical projection and atmospheric layers share the requested framing',context=>{
  const crop={zoom:3,x:-.18,y:.07};
  const ui=camera(context,crop);
  const canvas=ui.get('canvas');
  ui.root.clientWidth=1600;
  ui.root.clientHeight=900;
  let projection;
  ui.update({frame:params=>{projection=params;return {};}});
  assert.deepEqual(projection,{...crop,width:2400,height:1350});
  assert.deepEqual([canvas.width,canvas.height],[2400,1350]);
  assert.equal(ui.preview.optical,true);
  assert.deepEqual(ui.preview.crop,crop);
  ui.update({frame:{}});
  assert.deepEqual([canvas.width,canvas.height],[1600,900]);
  assert.equal(ui.preview.optical,false);
  assert.deepEqual(ui.preview.crop,crop);
  ui.dispose();
});

// Keep animation frames under test control to count full-resolution renders
// without measuring wall time or depending on a graphics driver.
function opticalCamera(context,zoom=2){
  const ui=camera(context,{zoom,x:0,y:0},{mode:'SAR'});
  const frames=new Map(),renders=[];
  let id=0;
  window.requestAnimationFrame=fn=>{frames.set(++id,fn);return id;};
  window.cancelAnimationFrame=key=>frames.delete(key);
  window.devicePixelRatio=2;
  Object.assign(ui.root,{clientWidth:1600,clientHeight:900});
  const canvas=ui.get('canvas');
  canvas.getBoundingClientRect=()=>({left:0,top:0,width:1600,height:900});
  canvas.setPointerCapture=()=>{};
  ui.update({frame:crop=>{renders.push(crop);return {};}});
  assert.deepEqual(renders.pop(),{zoom,x:0,y:0,width:2494,height:1403});
  function flush(){
    for(const [key,fn] of frames){frames.delete(key);fn();}
  }
  function wheel(deltaY){
    canvas.wheel({deltaY,clientX:1320,clientY:358,preventDefault(){}});
  }
  return {...ui,canvas,renders,flush,wheel};
}

test('a burst of camera gestures paints just the last optical crop before display',context=>{
  const ui=opticalCamera(context);
  const point=x=>({pointerId:1,button:0,clientX:x,clientY:450});
  ui.canvas.pointerdown(point(800));
  for(let x=810;x<=960;x+=10)ui.canvas.pointermove(point(x));
  ui.canvas.pointerup(point(960));
  ui.flush();
  assert.equal(ui.renders.length,1);
  assert.ok(Math.abs(ui.renders[0].x-.1)<1e-8);
  ui.dispose();
});

test('continuing to scroll at maximum optical zoom never re-renders the same frame',context=>{
  const ui=opticalCamera(context,6);
  for(let i=0;i<6;i++){ui.wheel(-50);ui.flush();}
  assert.equal(ui.renders.length,0);
  ui.dispose();
});

test('shutter immediately after zoom uses the final crop and leaves no delayed repaint',context=>{
  const ui=opticalCamera(context);
  ui.wheel(-5);
  ui.wheel(-10);
  ui.click('shutter');
  assert.ok(ui.shots[0].zoom>2);
  assert.deepEqual(ui.preview.crop,ui.shots[0]);
  assert.equal(ui.renders.length,1);
  ui.flush();
  assert.equal(ui.renders.length,1);
  ui.dispose();
});

test('a new camera frame and disposal both supersede pending gesture paints',context=>{
  const ui=opticalCamera(context);
  ui.wheel(-5);
  const displayed=[];
  ui.update({frame:crop=>{displayed.push(crop);return {};}});
  ui.flush();
  assert.ok(displayed[0].zoom>2);
  assert.equal(displayed.length,1);
  assert.equal(ui.renders.length,0);
  ui.wheel(-5);
  ui.dispose();
  ui.flush();
  assert.equal(displayed.length,1);
});

test('flight hints show accepted photo filters and quality without blocking the shutter',context=>{
  const ui=camera(context,{zoom:2,x:0,y:0},{mode:'RADAR'});
  const hint=ui.get('.cam-requirement');
  const flight={name:'Harbor',pirId:'PIR-18',arrived:true};
  assert.equal(ui.get('.cam-assignment').hidden,true);
  ui.update({flight,rule:{modes:['EO'],minimum:.28}});
  assert.match(ui.get('.cam-flight').textContent,/PIR-18/);
  assert.equal(hint.textContent,'Choose a camera with EO (color) · Min. 28% quality');
  assert.equal(ui.get('[data-action=source] b').title,'RADAR (monochrome)');
  assert.equal(ui.get('shutter').disabled,false);
  ui.update({rule:{modes:['EO','RADAR'],minimum:.45}});
  assert.equal(hint.textContent,'EO (color) or RADAR (monochrome) · Min. 45% quality');
  assert.equal(hint.dataset.mismatch,'false');
  ui.update({flight:null});
  assert.equal(hint.hidden,true);
  ui.dispose();
});

test('single-filter cameras point to another camera when needed',context=>{
  const ui=camera(context,undefined,{mode:'EO'});
  ui.update({flight:{name:'Dock',arrived:true},rule:{modes:['SAR'],minimum:.6}});
  assert.equal(ui.get('.cam-requirement').textContent,'Choose a camera with SAR (monochrome) · Min. 60% quality');
  ui.update({rule:{modes:[],minimum:.6}});
  assert.match(ui.get('.cam-requirement').textContent,/does not accept photos/);
  ui.dispose();
});

test('a single pass counts down before the return and stays assignable after landing', context=>{
  let assignments=0;
  const ui=camera(context,{zoom:2,x:0,y:0},{mode:'EO',onAssign:()=>assignments++,onEarth(){}});
  const trip={name:'Bay',oneWay:true,pirId:'PIR-13',eta:600,passEnd:720,returnAt:1320};
  const caption=ui.get('.cam-flight');
  ui.update({flight:{...trip,arrived:true},t:601.2,rule:{modes:['EO'],minimum:.5}});
  assert.equal(caption.textContent,'PIR-13 · Single pass · Bay · 00:01:59 left');
  assert.equal(ui.get('shutter').disabled,false);
  ui.update({flight:{...trip,returning:true},overview:true,inTransit:true,earthZoom:1,t:720,available:0});
  assert.equal(caption.textContent,'Returning to base · 00:10:00 left');
  assert.equal(ui.get('.cam-requirement').hidden,true);
  assert.equal(ui.get('earth').hidden,true);
  assert.equal(ui.get('shutter').disabled,true);
  ui.click('assign');
  ui.update({flight:{...trip,complete:true},t:1320});
  assert.equal(caption.textContent,'At base · Ready to assign');
  ui.click('assign');
  assert.equal(assignments,2);
  ui.dispose();
});

test('on-station and missing-subject messages clear the previous identity and preserve pause state',context=>{
  const ui=camera(context);
  ui.update({alias:'Contact 01',available:1,playing:true});
  assert.equal(ui.get('.cam-subject strong').textContent,'Contact 01');
  ui.update({alias:undefined,available:1,playing:false});
  assert.equal(ui.get('.cam-subject strong').textContent,'Unidentified subject');
  assert.equal(ui.get('.cam-clock small').textContent,'Paused');
  ui.update({overview:true,earthZoom:1,inTransit:true,available:0,flight:{arrived:true,name:'Bay'}});
  assert.equal(ui.get('.cam-subject small').textContent,'On station');
  assert.equal(ui.get('.cam-subject strong').textContent,'0 subjects');
  assert.match(ui.get('.cam-hint').textContent,/No subjects/);
  assert.equal(ui.get('shutter').disabled,true);
  ui.update({frame:null,t:14400,overview:false,inTransit:false,
    interruption:{title:'Blue 01 camera temporarily unavailable',detail:'Wait.',end:20700}});
  assert.match(ui.get('.cam-empty p').textContent,/01:45:00 left/);
  assert.equal(ui.get('.cam-subject strong').textContent,'No subject');
  ui.dispose();
});

test('empty and interrupted feeds offer camera switching without any time jumps',context=>{
  const actions=[];
  const ui=camera(context,undefined,{onSource:()=>actions.push('switch')});
  assert.doesNotMatch(ui.root.innerHTML,/data-action="(?:find|advance)"|Skip interruption|Jump to arrival|Next scene/i);
  ui.update({frame:null,available:0});
  assert.equal(ui.get('switch').hidden,false);
  assert.match(ui.get('.cam-empty p').textContent,/time controls/);
  ui.click('switch');
  for(const untilClose of [false,true]){
    ui.update({frame:null,t:100,interruption:{title:'Offline',detail:'No feed.',end:160,untilClose}});
    assert.equal(ui.get('switch').hidden,false);
    const detail=ui.get('.cam-empty p').textContent;
    assert.doesNotMatch(detail,/skip|jump/i);
    if(untilClose)assert.doesNotMatch(detail,/Returns/);
    else assert.match(detail,/01:00 left/);
    ui.click('switch');
  }
  assert.deepEqual(actions,['switch','switch','switch']);
  ui.update({frame:{},overview:true,earthZoom:1,interruption:undefined});
  assert.equal(ui.get('switch').hidden,true);
  ui.dispose();
});
