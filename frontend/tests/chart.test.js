import {aircraftIcon, aircraftPinSize, aircraftRotation, chartPolygons} from '../src/tracking-art.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {PerspectiveCamera} from 'three';
import {createStopLayer, copyCameraEarth, frameCameraEarth, geodeticPosition, interpolateRoute} from '../src/world.js';

test('chart aircraft share the hangar palettes and distinct silhouettes', () => {
  const glyphs = ['MQ9-01','MQ9-02','MQ9-03','MQ4C-01','RQ4-01']
    .map(id => aircraftIcon({roster:{id}},28));
  assert.equal(glyphs[0],glyphs[1]);
  assert.equal(glyphs[0],glyphs[2]);
  assert.equal(new Set(glyphs.map(svg=>svg.match(/<path d="([^"]+)"/)[1])).size,3);
  assert.match(glyphs[0],/width="28" height="28"/);
  assert.equal(aircraftIcon({},28),glyphs[0]);
});

test('chart silhouettes keep the long span of each named aircraft', () => {
  const ratio=id=>{
    const outline=aircraftIcon({roster:{id}},28).match(/<path d="([^"]+)"/)[1];
    const values=outline.match(/-?(?:\d*\.)?\d+/g).map(Number);
    const xs=values.filter((_,i)=>i%2===0), ys=values.filter((_,i)=>i%2===1);
    return (Math.max(...xs)-Math.min(...xs))/(Math.max(...ys)-Math.min(...ys));
  };
  // Reaper 20 m by 11 m; Triton and Global Hawk 39.9 m by 14.5 m, a little
  // stubbier on the chart so the tail still reads.
  assert.ok(Math.abs(ratio('MQ9-01')-20/11)<.1);
  for(const id of ['MQ4C-01','RQ4-01'])assert.ok(ratio(id)>2.3 && ratio(id)<2.75);
  // RQ-170: 11.6 m by 4.5 m, the span measured in imagery. RQ-180: the
  // representative 40 m planform, its outer wing drawn a little broad.
  assert.ok(Math.abs(ratio('RQ170-1')-11.58/4.5)<.08);
  assert.ok(ratio('RQ180-1')>2.7 && ratio('RQ180-1')<2.9);
});

test('the two flying wings have their own silhouettes on the chart', () => {
  const glyphs = ['MQ9-1','MQ4C-1','RQ4-1','RQ170-1','RQ180-1'].map(id => aircraftIcon({roster:{id}},28));
  assert.equal(new Set(glyphs.map(svg=>svg.match(/<path d="([^"]+)"/)[1])).size,5);
  for(const [id,type,art] of [['RQ170-1','RQ-170 Sentinel','graphite'],['RQ180-1','RQ-180','pearl']]){
    const svg=aircraftIcon({roster:{id}},'100%');
    assert.ok(svg.includes('data-art="'+art+'"'));
    assert.equal(svg.slice(svg.indexOf('<path')),aircraftIcon({roster:{type}},32).slice(aircraftIcon({roster:{type}},32).indexOf('<path')));
    assert.equal(svg.includes('wf-rear-prop'),false);
    const outline=svg.match(/<path d="([^"]+)"/)[1];
    assert.doesNotMatch(outline,/[a-z]/);
    // symmetric about the centreline, nose up, and inside the view box with room for the rim
    const values=outline.match(/-?(?:\d*\.)?\d+/g).map(Number);
    const xs=values.filter((_,i)=>i%2===0), ys=values.filter((_,i)=>i%2===1);
    assert.ok(Math.abs(Math.max(...xs)+Math.min(...xs))<.01);
    assert.ok(Math.max(...xs)<=22 && Math.max(...ys)<=12 && Math.min(...ys)>=-12);
    assert.ok(xs[ys.indexOf(Math.min(...ys))]===0,'the nose is on the centreline');
  }
});

test('chart artwork keeps a constant dark rim and room for it at minimum zoom', () => {
  for (const id of ['MQ9-01','MQ4C-01','RQ4-01']) {
    const asset={roster:{id}};
    const svg=aircraftIcon(asset,'100%');
    assert.match(svg,/vector-effect="non-scaling-stroke"/);
    assert.match(svg,/paint-order="stroke"/);
    const units=Number(svg.match(/viewBox="[^"]+ (\d+)"/)[1]);
    const stroke=Number(svg.match(/stroke-width="([\d.]+)"/)[1]);
    const outline=svg.match(/<path d="([^"]+)"/)[1];
    // Control points bound every absolute curve, including rounded wingtips.
    assert.doesNotMatch(outline,/[a-z]/);
    const xs=outline.match(/-?(?:\d*\.)?\d+/g).map(Number).filter((_,i)=>i%2===0);
    const halfSpan=Math.max(...xs);
    assert.equal(halfSpan,-Math.min(...xs));
    const pixels=aircraftPinSize(900);
    assert.ok(halfSpan/units*pixels+stroke/2 <= pixels/2);
  }
});

test('chart silhouettes turn clockwise from screen up and shrink toward globe view', () => {
  const from={x:5,y:5};
  for (const [x,y,angle] of [[5,4,0],[6,5,90],[5,6,180],[4,5,-90],[5,5,-35]]) {
    assert.equal(aircraftRotation(from,{x,y}),angle);
  }
  const sizes=[7,9,42,95,382,900].map(aircraftPinSize);
  assert.ok(sizes.every((s,i)=>s>=18 && s<=38 && (!i || s<=sizes[i-1])));
  assert.ok(sizes[2] > sizes[4]);
});

test('camera zoom stays north-up at the source, including across the antimeridian', () => {
  const camera = new PerspectiveCamera(43, 16/9, .1, 500);
  for (const lon of [115, -179.99, 179.99]) {
    for (const zoom of [0, 1, 8, 16, 99]) {
      frameCameraEarth(camera, {lat:13, lon}, zoom);
      camera.updateMatrixWorld();
      const center = geodeticPosition(13, lon).project(camera);
      assert.ok(Math.hypot(center.x, center.y) < 1e-10);
      assert.ok(geodeticPosition(13.1, lon).project(camera).y > 0);
      assert.ok(geodeticPosition(13, lon + .1).project(camera).x > 0);
      assert.equal(camera.zoom, Math.max(1, Math.min(16, zoom)));
    }
  }
});

test('the overview frames both limbs at 1× and crops to geography at 4× and 16×', () => {
  const camera = new PerspectiveCamera(43, 16/9, .1, 500);
  const center = {lat:0,lon:0};
  frameCameraEarth(camera, center, 1);
  camera.updateMatrixWorld();
  const tangent = Math.acos(100/camera.position.length())*180/Math.PI;
  const radius = geodeticPosition(tangent,0).project(camera).y;
  assert.ok(radius > .8 && radius < .94);
  for (const [zoom, near, far] of [[4,3,5],[16,.33,.5]]) {
    frameCameraEarth(camera, center, zoom);
    camera.updateMatrixWorld();
    assert.ok(geodeticPosition(near,0).project(camera).y < 1);
    assert.ok(geodeticPosition(far,0).project(camera).y > 1);
  }
});

test('transit follows the route, with land scrolling beneath the source and no accumulated drift', () => {
  const camera = new PerspectiveCamera(43,16/9,.1,500);
  const route = [{t:0,lat:10,lon:112},{t:120,lat:10,lon:114}];
  function projected(t) {
    const point = interpolateRoute(route,t);
    frameCameraEarth(camera, point, 1, true);
    camera.updateMatrixWorld();
    assert.ok(Math.abs(geodeticPosition(point.lat,point.lon).project(camera).x) < 1e-8);
    return geodeticPosition(10,113).project(camera).x;
  }
  const start = projected(0);
  assert.ok(start > .6 && start < 1);
  assert.ok(Math.abs(projected(60)) < 1e-8);
  assert.ok(projected(120) < -.6);
  assert.equal(projected(0),start);
});

for (const crop of [false,true]) for (const fail of [false,true]) test((crop?'viewport':'temporary buffer') + ' restores the map after ' + (fail ? 'a failed photo copy' : 'a successful photo copy'), () => {
  const calls = [];
  const renderer = {
    domElement:{height:1036},
    getPixelRatio:()=>1.8,
    getSize:size=>size.set(crop?864:240,576),
    getContext:()=>({isContextLost:()=>false}),
    setViewport:(...args)=>calls.push(['viewport',...args]),
    setDrawingBufferSize:(...args)=>calls.push(args),
    render:(...args)=>calls.push(args)
  };
  const ctx = {
    canvas:{width:1440,height:810},
    drawImage(...args) {
      calls.push(args);
      if (fail) throw new Error('copy failed');
    }
  };
  const copy = ()=>copyCameraEarth(renderer,ctx,'photo','lens','chart','orbit');
  if (fail) assert.throws(copy, /copy failed/);
  else assert.equal(copy(), ctx.canvas);
  assert.deepEqual(calls, crop ? [
    ['viewport',0,0,800,450], ['photo','lens'], [renderer.domElement,0,226,1440,810,0,0,1440,810],
    ['viewport',0,0,864,576], ['chart','orbit']
  ] : [
    [1440,810,1], ['photo','lens'], [renderer.domElement,0,0],
    [240,576,1.8], ['chart','orbit']
  ]);
});


test('chart joins reversed coastline fragments and caps Antarctica without changing the source', () => {
  const coast = [
    [[1,0],[1,1]], [[0,1],[1,1]], [[0,1],[0,0]], [[0,0],[1,0]],
    [[-180,-80],[0,-70],[180,-80]]
  ];
  const snapshot = JSON.stringify(coast);
  const [antarctica, island] = chartPolygons(coast);
  assert.equal(JSON.stringify(coast),snapshot);
  assert.deepEqual(antarctica.slice(-2), [[180,-90],[-180,-90]]);
  assert.equal(island.length,5);
  assert.deepEqual(island[0],island.at(-1));
});

test('scenic picks only dispatch IDs of visible, active presets and clear on exit', () => {
  const children = new Set(), picks = [];
  const layer = {
    ownerDocument:{createElement:()=>({style:{},remove(){children.delete(this);}})},
    appendChild:button=>children.add(button)
  };
  const update = createStopLayer(layer, () => ({x:22,y:34,z:.9}), p=>p.x>0, id=>picks.push(id));
  const stops = [
    {id:'a',name:'Harbour',lat:0,lon:0},
    {id:'b',name:'Bay',lat:0,lon:180}
  ];
  assert.equal(update(stops,100,100),true);
  const [a,b] = children;
  assert.equal(a.textContent,'Harbour');
  assert.equal(a.style.left,'22px');
  assert.equal(a.style.top,'34px');
  assert.equal(b.style.visibility,'hidden');
  a.onclick();
  b.onclick();
  update(stops,10,10);
  a.onclick();
  assert.equal(update(undefined,100,100),false);
  a.onclick();
  assert.equal(children.size,0);
  assert.deepEqual(picks,['a']);
});

test('all six stops remain distinct and clickable when their anchors coincide behind the footer', () => {
  const buttons=[], picked=[];
  const layer={
    ownerDocument:{createElement:()=>({style:{}})},
    appendChild:button=>buttons.push(button)
  };
  const update=createStopLayer(layer,()=>({x:310,y:470,z:.8}),()=>true,id=>picked.push(id));
  const stops=Array.from({length:6},(_,id)=>({id,name:'Stop '+id,lat:0,lon:0}));
  update(stops,640,500,320);
  const positions=[];
  for(const button of buttons){
    const y=parseInt(button.style.top,10);
    assert.equal(button.disabled,false);
    assert.ok(y>17 && y+17<320);
    assert.ok(positions.every(other=>Math.abs(y-other)>=34));
    positions.push(y);
    button.onclick();
  }
  assert.deepEqual(picked,[0,1,2,3,4,5]);
  update(stops,640,500,95);
  for(const button of buttons){
    if(!button.disabled)continue;
    assert.equal(button.style.visibility,'hidden');
    button.onclick();
  }
  assert.equal(picked.length,6);
});

test('map, roster and hangar glyphs carry the same art through zoom changes', () => {
  const sizes=[aircraftPinSize(900),aircraftPinSize(65),aircraftPinSize(7),32,48,'100%'];
  for(const [type,art] of [['MQ-9A','cloud'],['MQ-4C','mist'],['RQ-4B','dusk']]){
    const glyphs=sizes.map(size=>aircraftIcon({roster:{type}},size));
    for(const glyph of glyphs){
      assert.ok(glyph.includes('data-art="'+art+'"'));
      assert.equal(glyph.includes('wf-rear-prop'),art==='cloud');
      assert.equal(glyph.slice(glyph.indexOf('<path')),glyphs[0].slice(glyphs[0].indexOf('<path')));
    }
  }
});
