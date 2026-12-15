import test from 'node:test';
import assert from 'node:assert/strict';
import {paintLens} from '../src/lens.js';

// Record the drawing sequence independently of browser interpolation choices.
function studio(t) {
  const frame = {width:800, height:400};
  const canvases = [];
  function canvas(width, height) {
    const element = {width, height, draws:[], fills:[], effects:[]};
    const stack = [];
    const context = {
      canvas:element,
      save() {
        const {globalAlpha, globalCompositeOperation, fillStyle} = this;
        stack.push({globalAlpha, globalCompositeOperation, fillStyle});
      },
      restore() { Object.assign(this, stack.pop()); },
      resetTransform(){}, clearRect(){}, rotate(){},
      scale(...args){element.transforms??=[];element.transforms.push(args);},
      translate(...args){element.transforms??=[];element.transforms.push(args);},
      createLinearGradient(){return {addColorStop(){}};},
      drawImage(source, ...args) {
        if (source === element) element.effects.push(['strip', this.globalAlpha, ...args]);
        else element.draws.push([source, ...args]);
      },
      createRadialGradient(...args) {
        const stops = [];
        return {args, stops, addColorStop(offset, color) { stops.push([offset, color]); }};
      },
      fillRect(...args) {
        element.fills.push([this.globalAlpha, ...args]);
        if (this.fillStyle?.stops) {
          element.effects.push(['glow', this.globalAlpha, this.globalCompositeOperation,
            this.fillStyle.args, this.fillStyle.stops]);
        }
      },
      createPattern() { return 'grain'; },
      createImageData(w, h) { return {data:new Uint8ClampedArray(w * h * 4)}; },
      getImageData(x, y, w, h) { return this.createImageData(w, h); },
      putImageData(image) { element.pixels = image.data; }
    };
    element.getContext = () => context;
    return element;
  }
  const photo = canvas(80, 40);
  const previous = globalThis.document;
  globalThis.document = {createElement() {
    const layer = canvas();
    canvases.push(layer);
    return layer;
  }};
  t.after(() => {
    if (previous === undefined) delete globalThis.document;
    else globalThis.document = previous;
  });
  function paint(options) {
    photo.fills = [];
    photo.effects = [];
    paintLens(photo.getContext(), frame, options);
    return photo.fills;
  }
  return {frame, photo, canvases, paint};
}

for (const mode of ['EO', 'SAR']) {
  test(mode + ' zoom crops a reduced full frame and reuses the same canvas', t => {
    const {frame, canvases, paint, photo} = studio(t);
    paint({mode, detail:.5, zoom:2, x:.25});
    const [small] = canvases;
    const destination = mode === 'EO' ? photo : canvases[1];
    const {width, height} = small;
    assert.ok(width < frame.width && height < frame.height);
    assert.deepEqual(small.draws[0], [frame, 0, 0, width, height]);
    assert.deepEqual(destination.draws[0], [small, width/8, height/4, width/2, height/2, 0, 0, 80, 40]);
    const count = canvases.length;
    paint({mode, detail:.5, zoom:4});
    assert.equal(canvases.length, count);
    assert.equal(destination.draws[1][3], width/4);
    paint({mode, detail:0});
    assert.ok(small.width < width && small.height < height);
  });

  test(mode + ' static changes with game time and replays exactly after a seek', t => {
    const {paint, canvases} = studio(t);
    const options = {mode, seed:321, interference:1, t:12};
    const first = paint(options);
    assert.ok(first.length > 1);
    const count = canvases.length;
    assert.notDeepEqual(paint({...options, t:13}), first);
    assert.deepEqual(paint(options), first);
    assert.equal(canvases.length, count);
    assert.ok(paint({...options, interference:.2})[0][0] < first[0][0]);
  });

  for (const disruption of ['glare', 'breakup']) {
    test(mode + ' ' + disruption + ' fades with interference and replays after a seek', t => {
      const {paint, photo, canvases} = studio(t);
      const options = {mode, disruption, seed:301, t:75.625, interference:.8};
      const fills = paint(options);
      const first = photo.effects;
      const layers = canvases.length;
      if (disruption === 'glare') {
        assert.equal(first.length, 4);
        for (const [kind, , blend, , stops] of first) {
          assert.equal(kind, 'glow');
          assert.equal(blend, 'screen');
          assert.ok(stops.at(-1)[1].endsWith('00'));
          if (mode === 'SAR') assert.ok(stops.every(([,color]) => color.startsWith('#ffffff')));
        }
      } else {
        assert.equal(first.length, 5);
        for (const [kind, , x, y, w, h, dx, dy, dw, dh] of first) {
          assert.equal(kind, 'strip');
          assert.notEqual(x, dx);
          assert.deepEqual([y, w, h], [dy, dw, dh]);
          assert.ok(dx >= 0 && dx+w <= photo.width && h < photo.height*.05);
        }
      }
      paint({...options, t:83});
      assert.notDeepEqual(photo.effects, first);
      paint({...options, seed:812});
      assert.notDeepEqual(photo.effects, first);
      assert.deepEqual(paint(options), fills);
      assert.deepEqual(photo.effects, first);
      paint({...options, interference:.1});
      assert.equal(photo.effects.length, first.length);
      photo.effects.forEach(([,alpha], i) => assert.ok(alpha > 0 && alpha < first[i][1]));
      assert.equal(canvases.length, layers);
      const clear = paint({...options, interference:0});
      assert.deepEqual(photo.effects, []);
      assert.deepEqual(clear, paint({...options, interference:0, disruption:undefined}));
    });
  }
}

test('clear EO draws directly, and night adds only faint grain', t => {
  const {paint, photo, frame, canvases} = studio(t);
  assert.deepEqual(paint(), []);
  assert.equal(photo.draws[0][0], frame);
  assert.equal(canvases.length, 0);
  const night = paint({darkness:1});
  assert.equal(night.length, 1);
  assert.ok(night[0][0] > 0 && night[0][0] < .1);
});

test('monochrome film keeps its grain without EO clouds or night overlays', t => {
  const {paint, canvases} = studio(t);
  paint({mode:'SAR'});
  const reference = canvases[0].pixels;
  assert.ok(new Set(reference.filter((_, i) => i % 4 === 0)).size > 1);
  assert.deepEqual(paint({mode:'SAR', weather:1, darkness:1}), []);
  assert.deepEqual(canvases[0].pixels, reference);
  assert.equal(canvases.length, 1);
});

test('optical frames fit once and retain the same cloud position and grain as digital crops',t=>{
  const {paint,photo,frame,canvases}=studio(t);
  const options={zoom:3,x:.15,y:-.25,t:49,seed:902,weather:.1,darkness:.12,detail:.87};
  const optical=paint({...options,optical:true});
  assert.deepEqual(photo.draws[0],[frame,0,0,800,400,0,0,80,40]);
  const sky=canvases[0], initial=sky.transforms;
  const grain=photo.transforms.at(-1);
  sky.transforms=[];
  // The degraded path starts with an uncropped 4:3 negative.
  Object.assign(frame,{width:1024,height:768});
  assert.deepEqual(paint(options),optical);
  assert.deepEqual(sky.transforms,initial);
  assert.deepEqual(photo.transforms.at(-1),grain);
  assert.notEqual(photo.draws[2][0],frame);
  assert.ok(photo.draws[2][0].width<frame.width);
  paint({...options,t:172});
  sky.transforms=[];
  Object.assign(frame,{width:800,height:400});
  assert.deepEqual(paint({...options,optical:true}),optical);
  assert.deepEqual(sky.transforms,initial);
  assert.deepEqual(photo.transforms.at(-1),grain);
});

test('clear monochrome prints keep the whole projected image at native size',t=>{
  const {paint,photo,frame,canvases}=studio(t);
  for (const image of [frame,photo]) Object.assign(image,{width:1480,height:1060});
  const options={mode:'SAR',zoom:6,x:.3,detail:.93,optical:true};
  paint(options);
  const [film]=canvases;
  assert.deepEqual(film.draws[0],[frame,0,0,1480,1060,0,0,1480,1060]);
  assert.deepEqual(photo.draws[0],[film,0,0,1480,1060]);
  const print=film.pixels;
  paint({...options,mode:'RADAR'});
  assert.deepEqual(film.pixels,print);
  paint({...options,optical:false,weather:.8,detail:.82});
  assert.ok(photo.draws.at(-1)[0].width<1480);
});
