import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const runtime = readFileSync(new URL('../offline.js', import.meta.url), 'utf8');
const key = 'watchfloor.offline.v1.example';
const exercise = {id:'example', duration:600, meta:{committed_time:0}};

function boot({saved=null, images={}, storage, legacy=false, scenario=exercise, exerciseBank} = {}) {
  const renders = [], styles = new Map(), blobs = [];
  const window = {
    CA_EMBEDDED:images,
    CA:{views:{continuous:{render(root, world, api) {
      assert.equal(root, 'root');
      assert.equal(api.local, true);
      renders.push({world:structuredClone(world), send:api.setValue});
    }}}},
  };
  const document = {
    getElementById:id => id,
    querySelectorAll:() => [{textContent:'.cast{background:var(--file-cast-png),var(--file-sky-day-jpg)}'}],
    documentElement:{style:{setProperty:(key, value) => styles.set(key, value)}},
  };
  const localStorage = storage ?? {
    getItem(name) { assert.equal(name, key); return saved; },
    setItem(name, value) { assert.equal(name, key); saved = value; },
  };
  // The runtime is a classic inline script sharing the page with other scripts.
  const prefix = 'const root=1, key=2, state=3, start=4, persist=5;';
  runInNewContext(prefix + (legacy ? 'Uint8Array.fromBase64=undefined;' : '') + runtime, {
    exercise:scenario, exerciseBank, window, document, localStorage, atob, Blob,
    URL:{createObjectURL(blob) { blobs.push(blob); return 'blob:test/' + blobs.length; }},
  });
  return {renders, styles, blobs, read:() => JSON.parse(saved)};
}

test('large background images keep their bytes and short CSS URLs across resets', async () => {
  const png = Buffer.alloc(1024 * 1024, 253);
  const images = Object.freeze({
    'cast.png':'data:image/png;base64,' + png.toString('base64'),
    'sky.day.jpg':'data:image/jpeg;base64,/9j/2Q==',
    'earth.jpg':'data:image/jpeg;base64,AA==',
  });
  for (const legacy of [false, true]) {
    const {renders, styles, blobs} = boot({images, legacy});
    renders[0].send({type:'reset'});
    assert.equal(blobs.length, 2);
    assert.equal(styles.get('--file-cast-png'), 'url("blob:test/1")');
    assert.equal(styles.get('--file-sky-day-jpg'), 'url("blob:test/2")');
    assert.equal(blobs[0].type, 'image/png');
    assert.deepEqual(Buffer.from(await blobs[0].arrayBuffer()), png);
    assert.equal(blobs[1].type, 'image/jpeg');
    assert.deepEqual([...new Uint8Array(await blobs[1].arrayBuffer())], [255,216,255,217]);
  }
});

test('malformed saves and invalid run IDs start cleanly', () => {
  for (const saved of ['{', 'null', 'false', '[]', '"bad"', ...[-1,1.5,'2',2**53,null].map(
    run => JSON.stringify({run, briefed:true, playback_time:10}))]) {
    const {world} = boot({saved}).renders[0];
    assert.equal(world.id, 'example.offline.0');
    assert.deepEqual(world.meta, {committed_time:0, run:0});
  }
});

test('only valid local playback fields can change exercise metadata', () => {
  const saved = JSON.stringify({run:7, committed_time:99, command_message:'invalid',
    briefed:'false', playback_time:601, playback_high_water:-1, playback_rate:3601, playback_playing:1});
  const {renders, read} = boot({saved});
  const {world, send} = renders[0];
  assert.deepEqual(world.meta, {committed_time:0, run:7});
  send({type:'continuous_briefed'});
  send({type:'checkpoint', t:450.5, high_water:120, rate:-100, playing:false});
  send({type:'checkpoint', t:15, high_water:10, rate:0, playing:'true'});
  send({type:'checkpoint', t:Infinity, high_water:NaN, rate:'30', playing:null});
  assert.deepEqual(read(), {run:7, briefed:true, playback_time:15, playback_high_water:450.5,
    playback_rate:-100, playback_playing:false});
  const resumed = boot({saved:JSON.stringify(read())}).renders[0].world;
  assert.equal(resumed.id, 'example.offline.7');
  assert.deepEqual(resumed.meta, {...exercise.meta, ...read()});
});

test('one reset starts one new watch and ignores stale callbacks', () => {
  const {renders, read} = boot({saved:'{"run":3,"briefed":true,"playback_time":5}'});
  const old = renders[0];
  old.send({type:'reset'});
  old.send({type:'reset'});
  old.send({type:'continuous_briefed'});
  old.send({type:'checkpoint', t:600});
  assert.deepEqual(read(), {run:4});
  assert.equal(renders.length, 2);
  assert.equal(renders[1].world.id, 'example.offline.4');
  assert.equal(boot({saved:JSON.stringify(read())}).renders[0].world.id, 'example.offline.4');
  assert.equal(exercise.id, 'example');
});

test('read-only and blocked storage still allow new watches in memory', () => {
  for (const blocked of [true, false]) {
    let writes = 0;
    const storage = {
      getItem() { if (blocked) throw Error('blocked'); return '{"run":5}'; },
      setItem() { writes++; throw Error('read only'); },
    };
    const {renders} = boot({storage});
    renders[0].send({type:'continuous_briefed'});
    renders[0].send({type:'reset'});
    renders[1].send({type:'reset'});
    assert.equal(renders[2].world.id, blocked ? 'example.offline.2' : 'example.offline.7');
    assert.equal(writes, 1);
  }
});

test('legacy play checkpoints keep the committed floor and reverse speed on reload', () => {
  const scenario = {...exercise, meta:{committed_time:225}};
  const saved = JSON.stringify({run:2, briefed:true, playback_time:150});
  const {renders, read} = boot({scenario, saved});
  const {world, send} = renders[0];
  assert.equal(world.meta.playback_high_water, 225);
  send({type:'checkpoint', t:30, high_water:125, rate:-3600, play:false});
  send({type:'checkpoint', t:15, high_water:15, rate:-.5});
  // a speed an earlier build kept is brought to the nearest the transport now offers
  assert.deepEqual(read(), {run:2, briefed:true, playback_time:15, playback_high_water:225,
    playback_rate:-1000, playback_playing:false});
  const resumed = boot({scenario, saved:JSON.stringify(read())}).renders[0].world;
  assert.deepEqual(resumed.meta, {...scenario.meta, ...read()});
});

test('a stale tab cannot revive the previous watch after another tab resets', () => {
  let record = JSON.stringify({run:4, briefed:true, playback_time:450});
  const storage = {getItem:() => record, setItem:(_,value) => { record=value; }};
  const older = boot({storage}).renders;
  const current = boot({storage}).renders;
  current[0].send({type:'reset'});
  current[1].send({type:'checkpoint',t:30,rate:1,playing:false});
  const saved = record;
  older[0].send({type:'checkpoint',t:500,playing:true});
  older[0].send({type:'continuous_briefed'});
  assert.equal(record,saved);
  older[0].send({type:'reset'});
  assert.equal(record,saved);
  assert.equal(older[1].world.id, current[1].world.id);
  const reloaded = boot({storage}).renders[0].world;
  assert.equal(reloaded.id,'example.offline.5');
  assert.equal(reloaded.meta.playback_time,30);
  assert.equal(reloaded.meta.playback_playing,false);
});

test('New Game selects different weather and PIRs, resumes the right watch and can load the original seed', () => {
  const seed = (id,pattern,keys) => ({
    id:id===42 ? exercise.id : 'other'+id, seed:id,
    weather:{pattern,noise_seed:id}, pirs:keys.map((key,i)=>({key,issued:i*30})),
  });
  const scenario={...exercise,...seed(42,'typhoon',['A','B']),satellites:['a']};
  const exerciseBank={routes:[['b']],games:[
    {route:0,changes:seed(1,'typhoon',['C','D'])},
    {route:0,changes:seed(2,'fair',['A','C'])},
    {route:0,changes:seed(3,'rain',['B','A'])},
    {route:1,changes:seed(4,'fair',['C','A'])},
  ]};
  const {renders,read}=boot({scenario,exerciseBank});
  renders[0].send({type:'checkpoint',t:200,high_water:230,rate:100});
  renders[0].send({type:'reset',new_game:true});
  assert.equal(renders[1].world.seed,4);
  assert.deepEqual(renders[1].world.satellites,['b']);
  assert.equal(renders[1].world.meta.playback_time,undefined);
  renders[1].send({type:'checkpoint',t:90});
  renders[0].send({type:'checkpoint',t:550});
  const session=boot({scenario,exerciseBank,saved:JSON.stringify(read())});
  assert.equal(session.renders[0].world.seed,4);
  assert.equal(session.renders[0].world.meta.playback_time,90);
  session.renders[0].send({type:'reset',seed:42,load:'standard'});
  assert.deepEqual(session.renders[1].world.satellites,['a']);
  assert.deepEqual(session.renders[1].world.pirs,scenario.pirs);
  assert.equal(session.renders[1].world.seed,42);
  assert.equal(session.renders[1].world.meta.playback_time,undefined);
});
