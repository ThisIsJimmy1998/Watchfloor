import test from 'node:test';
import assert from 'node:assert/strict';
import {advanceWatch} from '../src/watch-intervals.js';
import {nextCameraPause} from '../src/interruptions.js';
import {makeClock} from '../src/timeline.js';

const online = () => null;
const schedule = rows => t => rows.find(row => row.end > t || row.untilClose);

test('accelerated playback emits every complete interval, including the final frame', () => {
  for (const hz of [1, 24, 30, 60, 120, 144]) {
    const clock = makeClock(3600);
    clock.setRate(3600);
    clock.play();
    clock.tick(0);
    let elapsed = 0;
    const calls = [];
    for (let i = 1; i <= hz; i++) {
      const from = clock.t;
      elapsed = advanceWatch(elapsed, from, clock.tick(i * 1000 / hz), from, online, t => calls.push(t));
    }
    assert.equal(clock.playing, false);
    assert.deepEqual(calls, Array.from({length:80}, (_,i) => (i + 1) * 45));
    assert.equal(elapsed, 0);
  }
});

test('rewind, pause and replay preserve the partial interval until playback passes the latest time', () => {
  const calls = [];
  const watch = (elapsed, from, to) => advanceWatch(elapsed, from, to, 110, online, t => calls.push(t));
  assert.equal(watch(20, 110, 12), 20);
  assert.equal(watch(20, 12, 12), 20);
  assert.equal(watch(20, 12, 110), 20);
  assert.equal(watch(20, 50, 189), 9);
  assert.deepEqual(calls, [135, 180]);
});

test('a fractional start does not defer a final tick by a frame', () => {
  const start = 0.496;
  let from = start, elapsed = 0;
  const calls = [];
  for (let i = 1; i <= 120; i++) {
    const to = start + i * .75;
    elapsed = advanceWatch(elapsed, from, to, from, online, t => calls.push(t));
    from = to;
  }
  assert.deepEqual(calls, [start + 45, start + 90]);
  assert.equal(elapsed, 0);
});

test('short, overlapping and adjacent pauses inside a frame are excluded exactly once', () => {
  const pauses = schedule([{t:10,end:14}, {t:13,end:19}, {t:19,end:20}, {t:55.5,end:58.25}]);
  for (const frames of [[150], [11, 14, 19, 20, 53, 55, 56, 58.25, 100, 150]]) {
    let from = 0, elapsed = 0;
    const calls = [];
    for (const to of frames) {
      elapsed = advanceWatch(elapsed, from, to, from, pauses, t => calls.push(t));
      from = to;
    }
    assert.deepEqual(calls, [55, 102.75, 147.75]);
    assert.equal(elapsed, 2.25);
  }
});

test('a boundary tick waits for recovery, including across consecutive pauses', () => {
  const pauses = schedule([{t:45,end:52}, {t:52,end:60}]);
  const calls = [];
  const record = t => calls.push(t);
  const held = advanceWatch(0, 0, 45, 0, pauses, record);
  assert.equal(held, 45);
  assert.equal(advanceWatch(held, 45, 52, 45, pauses, record), held);
  assert.deepEqual(calls, []);
  assert.equal(advanceWatch(held, 52, 60, 52, pauses, record), 0);
  assert.deepEqual(calls, [60]);
  assert.equal(advanceWatch(0, 60, 105, 60, pauses, record), 0);
  assert.deepEqual(calls, [60, 105]);
});

test('a callback can change the schedule within a single frame, including at watch close', () => {
  const rows = [], calls = [];
  const elapsed = advanceWatch(0, 0, 200, 0, schedule(rows), t => {
    calls.push(t);
    if (t === 45) rows.push({t:50,end:55});
    if (t === 95) rows.push({t:140,end:200,untilClose:true});
  });
  assert.deepEqual(calls, [45, 95]);
  assert.equal(elapsed, 45);
});

test('the shared pause lookup includes brief outages of only the selected camera', () => {
  const event = (asset,t,end) => ({kind:'white_inject',t,end,effects:[
    {type:'availability',operation:'set',value:false,target:{asset}}
  ]});
  const world = {meta:{fictional:true},events:[event('B',0,100),event('A',20,23)]};
  const calls = [];
  const elapsed = advanceWatch(0, 0, 100, 0, t => nextCameraPause(world,'A',t), t => calls.push(t));
  assert.deepEqual(calls, [48, 93]);
  assert.equal(elapsed, 7);
});
