import {flightRoster} from './fixtures/cameras.js';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
import {assignDrone, cameraFlights, flightStatus, flightWorld, isParked, isReturning, stopsFor} from '../src/autopilot.js';
import {visibilityAt} from '../src/visibility.js';
import {adjustPlayback, makeClock, playbackStatus, positionAt, returnToLatest} from '../src/timeline.js';

function game(id) {
  const route = [0, 1, 2, 3, 4, 5].map(i => ({t: i * 600, lat: i, lon: -i, alt: i + 1}));
  return {
    id, seed: 1, epoch: 'day-one', duration: 3000,
    pirs: [
      {id:'bay', title:'Glass Bay', lat:3, lon:4, issued:0, deadline:2800, priority:2},
      {id:'isle', title:'Green Island', lat:1, lon:2, issued:0, deadline:3000, priority:1},
      {id:'dock', title:'Old Docks', lat:5, lon:6, issued:0, deadline:2400, priority:2},
    ],
    assets: [
      {id: 'a', side: 'blue', kind: 'aircraft', roster:flightRoster[0], route},
      {id: 'b', side: 'blue', kind: 'drone', roster:flightRoster[1], route: [...route].reverse().map((p, i) => ({...p, t: i * 600}))},
      {id: 'c', side: 'blue', kind: 'ship', route},
      {id: 'd', side: 'red', kind: 'aircraft', route}
    ],
    satellites: [{id: 'sky', side: 'blue', kind: 'satellite', route}]
  };
}

function samePoint(a, b) {
  for (const key of ['lat', 'lon', 'alt']) assert.ok(Math.abs(a[key] - b[key]) < 1e-9, key);
}

function story(id) {
  const world=game(id);
  world.meta={fictional:true};
  world.pirs[0].id='PIR-02';
  world.pirs[1].id='PIR-03';
  world.assets[3].route=[{t:0,lat:3,lon:4,alt:0}];
  return world;
}

test('a single pass continues across the stop, returns and parks until another assignment',context=>{
  storage(context,()=>undefined);
  const raw=story('single-pass');
  const pass='PIR-02';
  assert.deepEqual(stopsFor(raw).filter(p=>p.oneWay).map(p=>p.id),[pass]);
  assert.ok(assignDrone(raw,'a',pass,10));
  const world=flightWorld(raw), a=world.assets[0];
  const at=t=>positionAt(a.route,t);
  const status=t=>flightStatus(world,'a',t);
  const {oneWay,eta,passEnd,returnAt}=status(10);
  assert.deepEqual([oneWay,eta,passEnd,returnAt],[true,610,910,1510]);
  samePoint(at(eta),{lat:3,lon:4,alt:1});
  for(const key of ['lat','lon']){
    assert.ok(at(eta-1)[key]<at(eta)[key] && at(eta)[key]<at(eta+120)[key] && at(eta+120)[key]<at(passEnd)[key]);
  }
  for(const t of [610,909,910,1509,1510,3000,610,609]){
    const {arrived,returning,complete}=status(t);
    assert.deepEqual([arrived,returning,complete],[t>=610&&t<910,t>=910&&t<1510,t>=1510]);
    assert.equal(isReturning(a,t),returning);
    assert.equal(isParked(a,t),complete);
    assert.equal(cameraFlights(world,t,pass).find(row=>row.asset.id==='a').assigned,t<910);
    if(complete)samePoint(at(t),{...a.home,alt:0});
    if(arrived)assert.ok(visibilityAt(world,t,'a').has('d'));
    if(returning || complete)assert.equal(visibilityAt(world,t,'a').size,0);
  }
  assert.ok(assignDrone(world,'a',pass,1600));
  const next=flightWorld(world);
  assert.equal(isParked(next.assets[0],1599),true);
  assert.equal(isParked(next.assets[0],1600),false);
  assert.equal(flightStatus(next,'a',2200).arrived,true);
  assert.equal(next.assets[0].route.at(-1).t,3000);
  assert.deepEqual(flightWorld(next),next);
});

test('retasking on return cuts only the future and a figure eight crosses the centre again',context=>{
  storage(context,()=>undefined);
  const raw=story('retask-pass');
  assert.ok(assignDrone(raw,'a','PIR-02',0));
  const first=flightWorld(raw);
  assert.ok(isReturning(first.assets[0],960));
  assert.ok(assignDrone(first,'a','PIR-03',960));
  const next=flightWorld(first), a=next.assets[0];
  for(const t of [600,899,900,930,960])samePoint(positionAt(first.assets[0].route,t),positionAt(a.route,t));
  assert.ok(isReturning(a,959));
  assert.ok(!isReturning(a,960));
  assert.ok(!isParked(a,1600));
  const eta=1560;
  samePoint(positionAt(a.route,eta),positionAt(a.route,eta+1080));
  assert.ok(positionAt(a.route,eta+540).lat>1 && positionAt(a.route,eta+1260).lat<1);
  assert.equal(flightStatus(next,'a',3000).arrived,true);
});

test('pauses delay the correct phase of a pass and loss overrides later parking and retasking',context=>{
  storage(context,()=>undefined);
  const raw=story('held-pass');
  raw.redMoves=[540,850,1300].map(t=>({asset:'a',t,end:t+120,art:'hold'}));
  assert.ok(assignDrone(raw,'a','PIR-02',0));
  const world=flightWorld(raw);
  const {eta,passEnd,returnAt}=flightStatus(world,'a',0);
  assert.deepEqual([eta,passEnd,returnAt],[720,1140,1860]);
  const a=world.assets[0];
  for(const {t,end} of raw.redMoves)samePoint(positionAt(a.route,t),positionAt(a.route,end));
  assert.equal(isReturning(a,passEnd),true);
  assert.equal(isParked(a,returnAt-1),false);
  assert.equal(isParked(a,returnAt),true);
  const lost=flightWorld({...world,redMoves:[...raw.redMoves,{asset:'a',t:1550,end:1800,art:'loss',setting:'coast'}]});
  assert.equal(flightStatus(lost,'a',2000),null);
  assert.equal(assignDrone(lost,'a','PIR-02',2000),false);
  assert.equal(flightStatus(lost,'a',1549).returning,true);
});

test('reload restores new passes and keeps legacy loop assignments playable',async context=>{
  const data=new Map();
  storage(context,()=>({getItem:key=>data.get(key),setItem:(key,value)=>data.set(key,value)}));
  const raw=story('saved-pass');
  assert.ok(assignDrone(raw,'a','PIR-02',0));
  const [[key,saved]]=data;
  const fresh=await import('../src/autopilot.js?saved-pass');
  assert.deepEqual(fresh.flightWorld(raw),flightWorld(raw));
  assert.equal(fresh.flightStatus(raw,'a',1700).complete,true);
  const [old]=JSON.parse(saved);
  delete old.pattern;
  data.set(key,JSON.stringify([old]));
  const legacy=await import('../src/autopilot.js?old-loop');
  assert.equal(legacy.flightStatus(raw,'a',1700).arrived,true);
  assert.equal(isParked(legacy.flightWorld(raw).assets[0],1700),false);
});

test('only open PIRs with coordinates appear, in priority then deadline order', context => {
  storage(context, () => undefined);
  const world = game('windows');
  const later = {...world.pirs[0], id:'later', issued:50, deadline:160};
  world.pirs.push(later, {...later, id:'missing', lon:undefined}, {...later, id:'invalid', lat:NaN},
    {...later, id:'outside', lon:181});
  const ids = t => stopsFor(world,t).map(s => s.id);
  assert.deepEqual(ids(49), ['isle','dock','bay']);
  assert.deepEqual(ids(50), ['isle','later','dock','bay']);
  assert.deepEqual(ids(160), ids(49));
  assert.deepEqual(ids(3000), []);
  assert.deepEqual(stopsFor({...world,pirs:[]}), []);
  assert.deepEqual(stopsFor({...world,assets:world.assets.slice(2)}), []);
  for (const [id,t] of [['later',49], ['later',160], ['missing',50], ['invalid',50], ['outside',50], ['photo-0',0]]) {
    assert.equal(assignDrone(world,'a',id,t),false);
  }
  assert.equal(flightStatus(world,'a',200),null);
  assert.ok(assignDrone(world,'a','later',50));
  assert.equal(flightStatus(world,'a',50).pirId,'later');
});

test('a delivered answer removes its PIR without changing the flight or earlier replay', context => {
  storage(context, () => undefined);
  const world = game('answered');
  world.collections = [{pir:'isle', t:710, completed_at:720, result:{sensor:'EO',confidence:.9}}];
  assert.ok(assignDrone(world,'a','isle',0));
  assert.deepEqual(stopsFor(world,720).map(s=>s.id), ['dock','bay']);
  assert.equal(assignDrone(world,'b','isle',720),false);
  assert.equal(flightStatus(world,'b',720),null);
  assert.equal(flightStatus(world,'a',720).pirId,'isle');
  assert.equal(stopsFor(world,700)[0].id,'isle');
});

test('only Blue cameras accept orders and the original world remains unchanged', context => {
  storage(context, () => undefined);
  const world = game('choices');
  const before = structuredClone(world);
  const stops = stopsFor(world);
  const {id,title,lat,lon,priority,deadline} = world.pirs[1];
  assert.deepEqual(stops[0], {id,name:title,title,lat,lon,priority,deadline});
  for (const id of ['c', 'd', 'sky', 'unknown']) assert.equal(assignDrone(world, id, stops[0].id, 0), false);
  for (const t of [-1, NaN, world.duration]) assert.equal(assignDrone(world, 'b', stops[0].id, t), false);
  assert.equal(assignDrone(world, 'b', 'invalid', 0), false);
  assert.ok(assignDrone(world, 'b', stops[1].id, 0));
  const view = flightWorld(world);
  assert.notEqual(view.assets[1], world.assets[1]);
  for (const i of [2, 3]) assert.equal(view.assets[i], world.assets[i]);
  assert.equal(view.satellites, world.satellites);
  assert.deepEqual(world, before);
  assert.deepEqual(stopsFor(view), stops);
  assert.deepEqual(flightWorld(view), view);
});

test('unassigned cameras stay at home and see nothing until launch', context => {
  storage(context, () => undefined);
  const world = game('launch');
  const parked = flightWorld(world);
  for (const i of [0,1]) {
    const home = {...world.assets[i].route[0], alt:0};
    const camera = parked.assets[i];
    for (const t of [0,100,1500,3000]) {
      samePoint(positionAt(camera.route,t),home);
      assert.equal(flightStatus(parked,camera.id,t),null);
      assert.equal(visibilityAt(parked,t,camera.id).size,0);
    }
  }
  const stop = stopsFor(parked)[0];
  assert.ok(assignDrone(parked,'a',stop.id,100));
  const view = flightWorld(parked);
  const at = t => positionAt(view.assets[0].route,t);
  samePoint(at(99), {...world.assets[0].route[0],alt:0});
  assert.equal(visibilityAt(view,99,'a').size,0);
  assert.ok(visibilityAt(view,101,'a').has('d'));
  assert.equal(flightStatus(view,'a',100).eta,700);
  samePoint(at(700), {...stop,alt:world.assets[0].route[0].alt});
  samePoint(positionAt(view.assets[1].route,700), {...world.assets[1].route[0],alt:0});
});

test('reassignments preserve the played route before each cut, in transit and while circling', context => {
  storage(context, () => undefined);
  const world = game('rewind');
  const [one, two, three] = stopsFor(world);
  const at = (view, t) => positionAt(view.assets[0].route, t);
  const t = 175.25;
  assert.ok(assignDrone(world, 'a', one.id, t));
  const first = flightWorld(world);
  assert.ok(assignDrone(first, 'a', two.id, 410));
  const second = flightWorld(first);
  const {eta} = flightStatus(second, 'a', 410);
  assert.equal(eta, 1010);
  samePoint(at(second, eta), {...two, alt: world.assets[0].route[0].alt});
  assert.notEqual(at(second, eta + 120).lat, at(second, eta + 300).lat);
  assert.ok(assignDrone(second, 'a', three.id, 1530));
  const third = flightWorld(world);
  for (const time of [0, 100, t]) samePoint(at(third, time), {...world.assets[0].route[0],alt:0});
  for (const time of [200, 409, 410]) samePoint(at(third, time), at(first, time));
  for (const time of [600, eta, 1510, 1530]) samePoint(at(third, time), at(second, time));
  assert.equal(flightStatus(world, 'a', t - 1), null);
  assert.equal(flightStatus(world, 'a', 409).name, one.name);
  assert.deepEqual(flightStatus(world, 'a', eta - 1), {pirId:two.id, name: two.name, arrived: false, eta});
  assert.deepEqual(flightStatus(world, 'a', eta), {pirId:two.id, name: two.name, arrived: true, eta});
  assert.equal(flightStatus(world, 'a', 1530).name, three.name);
});

test('editing a replay replaces only the selected drone’s future, even if storage is blocked', context => {
  storage(context, () => { throw new Error('blocked'); });
  const world = game('edit');
  const [one, two] = stopsFor(world);
  assignDrone(world, 'a', one.id, 1000);
  assignDrone(world, 'b', one.id, 2999);
  assignDrone(world, 'a', one.id, 200);
  assignDrone(world, 'a', two.id, 200);
  assert.equal(flightStatus(world, 'a', 2000).name, two.name);
  assert.equal(flightStatus(world, 'b', 3000).name, one.name);
  const view = flightWorld(world);
  for (const {route} of view.assets.slice(0, 2)) {
    assert.ok(route.every((p, i) => !i || route[i - 1].t < p.t));
    assert.equal(route.at(-1).t, 3000);
  }
});

function storage(context, get) {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', {configurable: true, get});
  context.after(() => {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous);
    else delete globalThis.localStorage;
  });
}

test('saves restore by run, seed and epoch and ignore damaged rows', async context => {
  const data = new Map();
  storage(context, () => ({getItem: k => data.get(k), setItem: (k, v) => data.set(k, v)}));
  const world = game('reload');
  const [one, two] = stopsFor(world);
  assignDrone(world, 'a', one.id, 40);
  assignDrone(world, 'a', two.id, 1000);
  const [[key, saved]] = data;
  data.set(key, JSON.stringify([null, {assetId: 'a', pirId: 'bad', t: 0}, ...JSON.parse(saved)]));
  const fresh = await import('../src/autopilot.js?reload');
  assert.equal(fresh.flightStatus(world, 'a', 0), null);
  assert.deepEqual(fresh.flightWorld(world), flightWorld(world));
  for (const difference of [{id: 'other'}, {seed: 2}, {epoch: 'day-two'}]) {
    assert.equal(fresh.flightStatus({...world, ...difference}, 'a', 1100), null);
  }
});

test('bad JSON and a full storage quota still allow play during this session', context => {
  storage(context, () => ({getItem: () => '{', setItem() { throw new Error('quota'); }}));
  const world = game('full');
  const [one] = stopsFor(world);
  assert.equal(flightStatus(world, 'a', 0), null);
  assert.ok(assignDrone(world, 'a', one.id, 0));
  assert.equal(flightStatus(world, 'a', 0).name, one.name);
});

test('a saved order ahead of the clock checkpoint keeps the rewind boundary on reload', async context => {
  const data = new Map();
  storage(context, () => ({getItem: k => data.get(k), setItem: (k,v) => data.set(k,v)}));
  const world = game('clock-lag.offline.2');
  world.meta = {playback_time:31, playback_high_water:100, playback_playing:false, briefed:true};
  assert.ok(assignDrone(world, 'b', 'bay', 150));
  assert.ok(assignDrone(world, 'a', 'dock', 512.25));
  const fresh = await import('../src/autopilot.js?clock-lag');
  const restored = fresh.flightWorld(world);
  assert.deepEqual(restored.meta, {...world.meta, playback_high_water:512.25});
  assert.equal(world.meta.playback_high_water, 100);
  assert.equal(fresh.flightStatus(restored,'a',restored.meta.playback_time),null);
  assert.equal(fresh.flightStatus(restored,'a',512.25).pirId,'dock');
  assert.deepEqual(fresh.flightWorld(restored),restored);
  const later = fresh.flightWorld({...world, meta:{...world.meta, playback_high_water:800}});
  assert.equal(later.meta.playback_high_water,800);
});

test('restoration keeps only the latest valid simultaneous choice per camera', async context => {
  const data = new Map();
  storage(context, () => ({getItem:k => data.get(k), setItem:(k,v) => data.set(k,v)}));
  const world = game('repaired-history');
  assert.ok(assignDrone(world,'a','isle',45));
  const [key] = data.keys();
  data.set(key,JSON.stringify([
    {assetId:'a',pirId:'dock',t:45},
    {assetId:'b',pirId:'bay',t:45},
    {assetId:'a',pirId:'isle',t:45,extra:'obsolete'},
    {assetId:'a',pirId:'missing',t:45},
    {assetId:'a',pirId:'dock',t:2400}
  ]));
  const saved = await import('../src/autopilot.js?repaired-history');
  const view = saved.flightWorld(world);
  assert.equal(view.meta.playback_high_water,45);
  assert.equal(saved.flightStatus(view,'a',45).pirId,'isle');
  assert.equal(saved.flightStatus(view,'b',45).pirId,'bay');
  assert.ok(saved.assignDrone(view,'a','bay',800));
  assert.deepEqual(JSON.parse(data.get(key)), [
    {assetId:'a',pirId:'isle',t:45},
    {assetId:'b',pirId:'bay',t:45},
    {assetId:'a',pirId:'bay',t:800}
  ]);
});

test('new offline watches start parked in memory and after a full reload', async context => {
  const data = new Map();
  storage(context, () => ({getItem:k => data.get(k), setItem:(k,v) => data.set(k,v)}));
  const old = game('same-day.offline.0'), next = game('same-day.offline.1');
  assert.ok(assignDrone(old,'b','dock',60));
  assert.equal(flightStatus(next,'b',200),null);
  const fresh = await import('../src/autopilot.js?new-watch');
  assert.equal(fresh.flightWorld(next).assets[1].launchAt,null);
  assert.equal(fresh.flightStatus(next,'b',200),null);
  assert.equal(fresh.flightStatus(old,'b',200).pirId,'dock');
});

test('the assignment list labels only issued story topics, independent of unseen traffic',()=>{
  const world=game('public-topics');
  world.meta={fictional:true};
  const pair=['PIR-01','PIR-05','PIR-07','PIR-14','PIR-15','PIR-18','custom'];
  world.pirs=pair.map((id,i)=>({...world.pirs[0],id,issued:i*10,assets:['hidden']}));
  world.coastStops=[{id:'waterfront',name:'Haikou',subject:'site'}];
  for(const pir of world.pirs.slice(4,6))pir.stopId='waterfront';
  const labels=t=>stopsFor(world,t).map(stop=>stop.topic);
  assert.deepEqual(labels(9),['Red vessels']);
  const topics=['Red vessels','Two shifts','Commercial','Red air or sea','Shore close-up','Shore close-up',undefined];
  assert.deepEqual(labels(60),topics);
  world.assets.push({id:'hidden',name:'Unseen',side:'red',kind:'aircraft'});
  assert.deepEqual(labels(60),topics);
  world.assets.at(-1).kind='ship';
  assert.deepEqual(labels(60),topics);
  world.meta.fictional=false;
  assert.deepEqual(labels(0),[undefined]);
});


test('reopening a requirement leads with its flight across launch, retask and rewind',context=>{
  storage(context,()=>undefined);
  const raw=game('camera-list');
  assert.ok(assignDrone(raw,'b','isle',100));
  assert.ok(assignDrone(raw,'a','bay',150));
  assert.ok(assignDrone(raw,'b','bay',750));
  const world=flightWorld(raw);
  const before=structuredClone(world.assets);
  const choices=(t,id)=>cameraFlights(world,t,id).map(({asset,status,assigned})=>
    [asset.id,status?.pirId,assigned]);
  assert.deepEqual(choices(120),[['b','isle',false],['a',undefined,false]]);
  assert.deepEqual(choices(700,'isle'),[['b','isle',true],['a','bay',false]]);
  assert.deepEqual(choices(750,'bay'),[['a','bay',true],['b','bay',true]]);
  assert.ok(cameraFlights(world,750,'isle').every(row=>!row.assigned));
  assert.deepEqual(choices(0,'bay'),[['a',undefined,false],['b',undefined,false]]);
  assert.deepEqual(world.assets,before);
});

test('old adjacent and overlapping holds freeze once and keep retasks on the same position',context=>{
  storage(context,()=>undefined);
  const raw=story('merged-holds');
  raw.redMoves=[[100,250],[140,200],[200,330],[330,400]].map(([t,end])=>({asset:'a',t,end,art:'hold'}));
  assert.ok(assignDrone(raw,'a','PIR-02',0));
  const first=flightWorld(raw);
  assert.equal(flightStatus(first,'a',0).eta,900);
  assert.ok(assignDrone(first,'a','PIR-03',175));
  const view=flightWorld(first);
  assert.equal(flightStatus(view,'a',175).eta,1000);
  const route=view.assets[0].route;
  assert.ok(route.every((p,i)=>!i || p.t>route[i-1].t));
  for(const t of [100,174,175,210,330,400]){
    samePoint(positionAt(route,t),positionAt(first.assets[0].route,100));
  }
  samePoint(positionAt(route,1000),{lat:1,lon:2,alt:1});
  assert.deepEqual(flightWorld(view),view);
});

test('a legacy order after permanent loss cannot move the restored replay boundary',context=>{
  const saved=[{assetId:'a',pirId:'PIR-02',t:30},{assetId:'a',pirId:'PIR-03',t:1800}];
  storage(context,()=>({getItem:()=>JSON.stringify(saved)}));
  const raw=story('restored-loss');
  raw.meta.playback_high_water=1450;
  raw.redMoves=[{asset:'a',t:1000,end:1120,art:'loss',setting:'coast'}];
  const view=flightWorld(raw);
  assert.equal(view.meta.playback_high_water,1450);
  assert.equal(flightStatus(view,'a',999).pirId,'PIR-02');
  assert.equal(flightStatus(view,'a',1800),null);
  assert.equal(assignDrone(view,'a','PIR-03',1800),false);
});

test('accelerate, retask on return, then cold-reload mid-rewind with the same flight and precise present',async context=>{
  const data=new Map();
  const localStorage={getItem:key=>data.get(key),setItem:(key,value)=>data.set(key,value)};
  storage(context,()=>localStorage);
  const exercise=story('offline-playback');
  const runtime=readFileSync(new URL('../offline.js',import.meta.url),'utf8');
  function boot(){
    let session;
    const render=(_,world,api)=>{session={world:structuredClone(world),send:api.setValue};};
    const window={CA_EMBEDDED:{},CA:{views:{continuous:{render}}}};
    const document={getElementById:()=>({}),querySelectorAll:()=>[]};
    runInNewContext(runtime,{exercise,localStorage,window,document});
    return session;
  }
  const {world,send}=boot();
  send({type:'continuous_briefed'});
  const clock=makeClock(world.duration);
  clock.seek(25.25);
  assert.ok(assignDrone(world,'a','PIR-02',clock.t));
  clock.setRate(30);
  clock.play();
  clock.tick(0);
  clock.tick(8000);
  adjustPlayback(clock,'faster');
  clock.tick(8000);
  assert.equal(clock.tick(11000),625.25);
  assert.ok(flightStatus(world,'a',clock.t).arrived);
  clock.tick(14000);
  assert.ok(flightStatus(world,'a',clock.t).returning);
  assert.ok(assignDrone(world,'a','PIR-03',clock.t));
  const live=flightWorld(world);
  adjustPlayback(clock,'faster');
  clock.tick(14000);
  const latest=clock.tick(15000);
  assert.equal(latest,1585.25);
  assert.ok(flightStatus(live,'a',latest).arrived);
  clock.setRate(-clock.rate);
  clock.tick(15000);
  clock.tick(16200);
  send({type:'checkpoint',t:clock.t,high_water:latest,rate:clock.rate,playing:clock.playing});

  const fresh=await import('../src/autopilot.js?return-replay');
  const restored=fresh.flightWorld(boot().world);
  const {playback_time,playback_high_water,playback_rate,playback_playing}=restored.meta;
  const resumed=makeClock(restored.duration);
  resumed.seek(playback_time);
  resumed.setRate(playback_rate);
  if(playback_playing)resumed.play();
  assert.equal(playbackStatus(resumed,playback_high_water),'REWINDING');
  assert.equal(resumed.t,865.25);
  assert.equal(fresh.flightStatus(restored,'a',resumed.t).pirId,'PIR-02');
  assert.deepEqual(restored.assets[0].route,live.assets[0].route);
  resumed.tick(0);
  assert.equal(resumed.tick(500),565.25);
  assert.equal(fresh.flightStatus(restored,'a',resumed.t).arrived,false);
  returnToLatest(resumed,playback_high_water);
  assert.deepEqual([resumed.t,resumed.rate,resumed.playing],[latest,600,false]);
  assert.equal(fresh.flightStatus(restored,'a',resumed.t).pirId,'PIR-03');
  samePoint(positionAt(restored.assets[0].route,resumed.t),{lat:1,lon:2,alt:1});
});
