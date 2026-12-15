import {flightRoster} from './fixtures/cameras.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {withRedPlayer, redRespond, redStatus} from '../src/red-player.js';
import {disruptions, interruptionAt} from '../src/interruptions.js';

function table(id, seed = 7) {
  return {
    id, seed, epoch:'first', duration:86400, meta:{fictional:true},
    assets:[
      {id:'a', name:'Gull', roster:flightRoster[0], route:[{t:0}], side:'blue', kind:'aircraft'},
      {id:'b', name:'Tern', roster:flightRoster[1], route:[{t:0}], side:'blue', kind:'aircraft'},
      {id:'c', name:'Coast', side:'red', kind:'shore'},
    ],
    satellites:[{id:'LEGION-4', name:'Sun', route:[{t:0}], side:'blue', kind:'satellite'}],
  };
}

const saved = new Map();
test.beforeEach(context => {
  saved.clear();
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', {configurable:true, value:{
    getItem:key => saved.get(key) ?? null, setItem:(key, value) => saved.set(key, value),
  }});
  context.after(() => {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous);
    else delete globalThis.localStorage;
  });
});

test('unplayed time, invalid actions and other worlds produce no cards', () => {
  const other = {...table('disabled'), meta:{fictional:false}};
  assert.equal(withRedPlayer(other), other);
  assert.equal(redRespond(other, 'a', 'match', 10), undefined);
  const world = withRedPlayer(table('idle'));
  for (const t of [0, 540, 8100, world.duration, 0]) {
    assert.deepEqual(redStatus(world,t), {capacity:6, points:6, moves:[]});
    assert.equal(interruptionAt(world, 'a', t), undefined);
  }
  for (const args of [
    ['c','photo',0], ['unknown','assign',0], ['a','unknown',0],
    ['a','watch',NaN], ['a','open',-1], ['a','match',world.duration],
  ]) assert.equal(redRespond(world, ...args), undefined);
  assert.equal(saved.size, 0);
  assert.equal(redRespond(world, 'a', 'match', world.duration-1), undefined);
  assert.deepEqual(world.redMoves, []);
  assert.deepEqual(disruptions(world), []);
});

test('the same seed responds to the action and charges at play time before the camera pauses', () => {
  const quiet = withRedPlayer(table('peek'));
  const world = withRedPlayer(table('active'));
  assert.equal(redRespond(quiet, 'a', 'open', 100), undefined);
  assert.deepEqual(disruptions(world), []);
  const card = redRespond(world, 'a', 'assign', 100);
  assert.ok(card && card.start === 100 && card.start < card.t && card.t < card.end);
  assert.equal(card.asset, 'a');
  assert.equal(redStatus(world, 100).points, 6-card.cost);
  assert.equal(interruptionAt(world, 'a', card.t-1), undefined);
  assert.equal(interruptionAt(world, 'a', card.t).art, card.art);
  assert.equal(interruptionAt(world, 'b', card.t), undefined);
  assert.equal(interruptionAt(world, 'a', card.end), undefined);
  assert.deepEqual(redStatus(world, 99), {capacity:6, points:6, moves:[]});
  assert.deepEqual(redStatus(world, 100).moves, [card]);
  assert.equal(redStatus(world, world.duration).points, 6);
  assert.deepEqual(quiet.redMoves, []);
});

test('replaying from zero and repeated clicks cannot add turns, including after reload', async () => {
  const base = table('reload');
  const world = withRedPlayer(base);
  const first = redRespond(world, 'a', 'match', 0);
  assert.ok(first);
  for (const time of [0,0,1,11]) redRespond(world, 'a', 'match', time);
  redRespond(world, 'b', 'photo', 400);
  redRespond(world, 'b', 'watch', 800);
  const history = [...saved.values()][0];
  assert.deepEqual(JSON.parse(history).map(row => row.at), [0,400,800]);
  const replay = await import('../src/red-player.js?reload');
  const restored = replay.withRedPlayer(base);
  assert.deepEqual(restored.redMoves, world.redMoves);
  assert.deepEqual(replay.redStatus(restored, 0).moves, [first]);
  assert.equal(interruptionAt(restored, 'a', 0), undefined);
  for (const args of [['a','match',0], ['b','photo',400], ['b','watch',800]]) {
    assert.equal(replay.redRespond(restored, ...args), undefined);
  }
  assert.equal([...saved.values()][0], history);
  assert.deepEqual(replay.redRespond(restored, 'a', 'match', 5000), redRespond(world, 'a', 'match', 5000));
  assert.deepEqual(restored.redMoves, world.redMoves);
  for (const change of [{id:'other'}, {seed:8}, {epoch:'second'}]) {
    assert.deepEqual(replay.withRedPlayer({...base, ...change}).redMoves, []);
  }
});

test('fractional recharge between cards restores a full point at exactly 540 seconds', () => {
  const world = {redMoves:[{start:100,cost:2}, {start:306,cost:3}]};
  assert.equal(redStatus(world, 640).points, 2);
  assert.equal(redStatus(world, 639).points, 1);
  assert.equal(redStatus(world, 305).points, 4);
  assert.equal(redStatus(world, 10000).points, 6);
});

test('frequent play stays within the shared budget and never stacks cards on one camera', () => {
  const world = withRedPlayer(table('budget'));
  for (let i=0; i<120; i++) redRespond(world, i%2 ? 'a' : 'b', 'match', 100+i*47);
  assert.ok(world.redMoves.length > 6);
  const available = new Map();
  let spent = 0;
  for (const move of world.redMoves) {
    assert.ok(move.start >= (available.get(move.asset) || 0));
    available.set(move.asset, move.end + 15);
    assert.ok(move.cost > 0);
    spent += move.cost;
    assert.ok(spent <= 6 + Math.floor((move.start-100)/540));
    const {points} = redStatus(world, move.start);
    assert.ok(Number.isInteger(points) && points >= 0 && points <= 6);
  }
  assert.equal(redStatus(world, world.duration).points, 6);
});

test('satellites only receive image effects even after repeated matches', () => {
  const world = withRedPlayer(table('orbital', 0));
  for (let t=100; t<12000; t+=1100) redRespond(world, 'LEGION-4', 'match', t);
  const pauses = disruptions(world).filter(event => event.kind === 'camera_pause');
  assert.ok(pauses.length > 2);
  for (const pause of pauses) {
    assert.equal(pause.asset, 'LEGION-4');
    assert.ok(['glare','breakup'].includes(pause.art));
    assert.ok(['glare','breakup'].includes(pause.setting));
  }
});

test('a full-cost retirement leaves another camera playable and rewinds at the decision', () => {
  const world = withRedPlayer(table('retirement', 0));
  const only = table('single', 0);
  const solo = withRedPlayer({...only, assets:[only.assets[0]], satellites:[]});
  for (const t of [100,1200,2300]) {
    redRespond(world, 'a', 'match', t);
    redRespond(solo, 'a', 'match', t);
  }
  const last = world.redMoves.at(-1);
  assert.equal(last.cost, 6);
  assert.equal(last.end, world.duration);
  assert.equal(redStatus(world, last.start).points, 0);
  assert.equal(redStatus(world, last.start-1).moves.length, 2);
  assert.equal(interruptionAt(world, 'a', world.duration).untilClose, true);
  assert.equal(interruptionAt(world, 'b', world.duration), undefined);
  assert.ok(solo.redMoves.every(move => move.end < solo.duration));
});

test('a regular flyby ends the aircraft for this watch even when replayed from storage',async()=>{
  let base,world,pass;
  for(let i=0;i<100&&!pass;i++){
    base=table('ordinary-'+i,i);
    world=withRedPlayer(base);
    redRespond(world,'a','assign',0);
    for(let at=46;at<1200;at+=45){
      if(!interruptionAt(world,'a',at))redRespond(world,'a','watch',at);
    }
    pass=world.redMoves.find(m=>m.name==='Flyby');
  }
  assert.ok(pass);
  assert.equal(pass.cost,3);
  assert.equal(pass.end,world.duration);
  const restored=(await import('../src/red-player.js?ordinary-pass')).withRedPlayer(base);
  for(const watch of [world,restored]){
    assert.ok(interruptionAt(watch,'a',pass.t).lost);
    assert.equal(interruptionAt(watch,'a',pass.t-1),undefined);
    assert.ok(interruptionAt(watch,'a',watch.duration).lost);
    assert.equal(interruptionAt(watch,'b',pass.t),undefined);
    assert.equal(redRespond(watch,'a','assign',pass.t+1000),undefined);
    assert.equal(disruptions(watch).some(e=>e.kind==='camera_restored'&&e.asset==='a'&&e.t>pass.t),false);
  }
});

test('restored actions ahead of the clock checkpoint protect the replay boundary without moving the cursor',async()=>{
  const raw=table('action-ahead-of-clock');
  Object.assign(raw.meta,{playback_time:60,playback_high_water:60,playback_rate:-30,playback_playing:false});
  const watch=withRedPlayer(raw);
  redRespond(watch,'a','open',400.25);
  const fresh=await import('../src/red-player.js?clock-lag');
  const restored=fresh.withRedPlayer(raw);
  assert.deepEqual(restored.meta,{...raw.meta,playback_high_water:400.25});
  assert.equal(raw.meta.playback_high_water,60);
  assert.deepEqual(restored.redMoves,watch.redMoves);
  const later=fresh.withRedPlayer({...raw,meta:{...raw.meta,playback_high_water:500}});
  assert.equal(later.meta.playback_high_water,500);
});
