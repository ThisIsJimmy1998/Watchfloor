import test from 'node:test';
import assert from 'node:assert/strict';
import {clearOptics, compositionScore, describeFrame, frameConditions, weatherAt} from '../src/frame-conditions.js';
import {coastHold} from './fixtures/red-actions.js';

const camera = {id:'a', side:'blue', kind:'aircraft', sensor:'SAR', route:[{t:0, lat:0, lon:0}]};
const other = {...camera, id:'b'};

test('light and print detail replay at the same game time', () => {
  const world = {epoch:'2026-03-20T00:00:00Z'};
  const at = (t, base) => frameConditions(world, camera, null, 'EO', t, base);
  const night = at(0), noon = at(43200);
  assert.ok(night.darkness > noon.darkness && night.detail < noon.detail);
  assert.ok(at(43200, .25).detail < noon.detail);
  assert.match(describeFrame(night, 'EO'), /Night/);
  assert.match(describeFrame(noon, 'EO'), /Daylight/);
  assert.deepEqual(at(0), night);
});

test('a moving storm crosses the subject while the wide view stays clear', () => {
  const world = {weather:[{lat:0, lon:2, velocity_lon:2, radius_km:80, intensity:.9}]};
  const subject = {route:[{t:0, lat:0, lon:4}]};
  const at = (t, mode='EO') => frameConditions(world, camera, subject, mode, t);
  const peak = at(3600);
  assert.equal(peak.weather, weatherAt(world, subject, 3600));
  assert.ok(peak.weather > .8 && peak.detail < at(0).detail && peak.detail < at(7200).detail);
  assert.ok(frameConditions(world, camera, null, 'EO', 3600).weather < .01);
  assert.ok(at(3600, 'SAR').detail > peak.detail);
  assert.deepEqual(at(3600), peak);
});

test('static builds before a Red hold and fades after recovery', () => {
  const world = {meta:{fictional:true}, assets:[camera, other], duration:3000, redMoves:[coastHold(camera.id)]};
  const noise = (t, source=camera) => frameConditions(world, source, null, 'EO', t).interference;
  assert.ok(noise(539) > noise(535) && noise(535) > noise(530));
  assert.equal(noise(539, other), 0);
  assert.ok(noise(660) > noise(665) && noise(665) > noise(670));
  assert.equal(noise(670), 0);
});

test('White Cell static follows the selected camera, mode, region and effect interval', () => {
  const effect = {type:'sensor_quality', operation:'multiply', value:.25, start:100, end:200,
    target:{asset:'a', sensor:'EO', region:{lat:0, lon:0, radius_km:80}}};
  const world = {events:[{kind:'white_inject', t:90, end:210, effects:[effect]}]};
  const at = (t, source=camera, mode='EO', subject=null) => frameConditions(world, source, subject, mode, t);
  const clear = at(99), noisy = at(100);
  assert.equal(noisy.interference, .75);
  assert.ok(noisy.detail < clear.detail);
  assert.equal(at(199, other).interference, 0);
  assert.equal(at(199, camera, 'SAR').interference, 0);
  assert.equal(at(199, camera, 'EO', {route:[{t:0, lat:5, lon:0}]}).interference, 0);
  assert.deepEqual(at(200), clear);
  assert.deepEqual(at(199), noisy);
});

test('framing rewards size until cropping loses visible subject area', () => {
  const bounds = {left:.375, right:.625, top:.375, bottom:.625};
  const score = (zoom, x=0, aspect=4/3) => compositionScore(bounds, {zoom, x, y:0}, aspect);
  assert.ok(score(1) < score(2));
  assert.equal(score(2), 1);
  assert.equal(score(2, .375), .75);
  assert.ok(score(6) < score(2));
  assert.ok(score(2, 0, .5) < score(2));
  assert.equal(compositionScore(null, {zoom:2, x:0, y:0}, 4/3), 0);
});

test('clear color optics follow the displayed daylight and weather limits',()=>{
  for(const amount of [.009,.01,.011,.12]){
    const conditions={weather:amount,darkness:.16,interference:0,detail:.84};
    assert.match(describeFrame(conditions,'EO'),/Daylight · Clear/);
    assert.equal(clearOptics(conditions,'EO'),true);
    assert.equal(clearOptics(conditions,'SAR'),false);
    for(const patch of [{weather:.121},{darkness:.161},{detail:.5},{interference:.01},{disruption:'glare'}]){
      assert.equal(clearOptics({...conditions,...patch},'EO'),false);
    }
  }
});

test('clear monochrome zoom keeps the original grade, with weather and static still softening the image',()=>{
  for(const mode of ['SAR','RADAR']){
    const at=amount=>frameConditions({epoch:'2026-03-20T00:00:00Z',
      weather:[{lat:0,lon:0,radius_km:100,intensity:amount}]},camera,null,mode,0,.5);
    const clear=at(.1);
    assert.ok(clear.darkness>.9);
    assert.match(describeFrame(clear,mode),/Monochrome · Clear/);
    assert.ok(clear.detail<1);
    assert.equal(clearOptics(clear,mode),true);
    for(const state of [at(.121),at(.8),{...clear,interference:.01},{...clear,disruption:'breakup'},{...clear,detail:.45}]){
      assert.equal(clearOptics(state,mode),false);
    }
  }
});
