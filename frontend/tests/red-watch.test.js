import {test} from 'node:test';
import assert from 'node:assert/strict';
import {world, memoryStorage, newGame} from './helpers.js';
import {simulate} from '../src/game.js';
import {flightAt} from '../src/blue-flight.js';
import {skyWindows,scoutAt,scoutPosition} from '../src/red-sky.js';
import {assessPicture,createRedWatch,stationsOf} from '../src/red-watch.js';
import {km} from '../src/geo.js';

const day=world.duration;
const scenario={...world,weather:null};
const empty=simulate(world);
const order=(asset,pir,t=600)=>({id:'ORD-001',asset,pir,t,profile:'close',runway:true});

test('Red satellite coverage is intermittent, seeded and smaller than Blue coverage',()=>{
  const w=empty.redWatch;
  assert.ok(w.blueLooks>w.windows.length && w.windows.length>=8);
  const ids=new Set(w.windows.map(q=>q.sat));
  assert.ok(ids.size>=2 && ids.size<world.satellites.length);
  assert.deepEqual(new Set(w.windows.map(q=>q.sector)),new Set(Object.keys(world.sectors)));
  assert.deepEqual(w.windows,simulate(world).redWatch.windows);
  assert.ok(w.windows.every(q=>q.from%60===0 && q.until<=day && q.until>q.from));
  assert.deepEqual(skyWindows(33,day,['A','C'],1,1),[]);
  assert.deepEqual(skyWindows(33,day,[],15,1000),[]);
});

test('the fog-of-war boundary accepts physical sightings only, including overflights',()=>{
  const watch=createRedWatch(scenario),site=stationsOf(world).find(s=>s.sector==='A');
  const contact=new Proxy({lat:site.lat,lon:site.lon,airborne:true},{
    get(row,key) {
      assert.ok(['lat','lon','airborne'].includes(key),'read '+key);
      return row[key];
    }
  });
  const [r]=watch.scan(0,[contact]);
  assert.equal(r.source,'radar');
  assert.equal(r.sector,'A');
  assert.equal(r.count,1);
  assert.deepEqual(assessPicture(watch.state.reports,r.noticed-1).forecast,[]);
  assert.equal(assessPicture(watch.state.reports,r.noticed).forecast[0].sector,'A');
  const f=watch.state.flights[0];
  const reports=()=>watch.state.reports.filter(q=>q.base===f.base);
  assert.equal(reports()[0].count,0);
  watch.scan(600,[{...world.bases[f.base],airborne:false,order:'hidden',readyAt:Infinity}]);
  assert.equal(reports().at(-1).count,1);
  assert.ok(!JSON.stringify(watch.state.reports).includes('hidden'));
  assert.ok(!JSON.stringify(watch.state.reports).includes('readyAt'));
  const outside=createRedWatch(scenario);
  outside.scan(0,[{lat:0,lon:0,airborne:true}]);
  assert.ok(!outside.state.reports.some(o=>o.count));
});

test('a satellite sees a crossing only during its own game window',()=>{
  const watch=createRedWatch({...scenario,threats:[]});
  const pass=watch.state.windows[0], s=world.sectors[pass.sector];
  const contact={lat:s.lat,lon:s.lon,airborne:true};
  watch.scan(pass.from-60,[contact]);
  assert.ok(!watch.state.reports.some(q=>q.source==='satellite'));
  watch.scan(pass.from,[contact]);
  const report=watch.state.reports.find(r=>r.source==='satellite');
  assert.equal(report.count,1);
  assert.equal(report.sector,pass.sector);
  assert.equal(assessPicture([report],report.noticed-1).forecast.length,0);
  assert.equal(assessPicture([report],report.noticed).forecast.length,1);
});

test('reports have latency and expire, a second independent look changes confidence',()=>{
  const r={id:'r',t:0,noticed:240,sector:'A',count:1,source:'radar'};
  const e={...r,id:'e',t:300,noticed:420,source:'satellite'};
  const confidence=(a,t)=>assessPicture(a,t).forecast[0]?.confidence || 0;
  assert.equal(confidence([r,e],230),0);
  assert.equal(confidence([r,e],419),confidence([r],419));
  assert.ok(confidence([r,e],420)>confidence([r],420));
  assert.ok(confidence([r,e],5000)<confidence([r,e],420));
  assert.equal(confidence([r,e],16000),0);
  const lost={...r,id:'gone',t:300,noticed:420,count:0};
  assert.ok(confidence([r,lost],450)<confidence([r],450));
  const one={id:'one',t:600,noticed:780,base:'BASA',count:2,source:'MALE',reach:['A','B']};
  const two={...one,id:'two',t:1200,noticed:1380,count:1};
  assert.deepEqual(assessPicture([one,two],1379).forecast,[]);
  const guess=assessPicture([one,two],1380);
  assert.deepEqual(guess.forecast.map(q=>q.sector),['A','B']);
  assert.ok(guess.forecast.every(q=>q.confidence<.3));
});

test('MALE and HALE routes are continuous and reversible across entry and exit',()=>{
  const flights=empty.redWatch.flights;
  assert.deepEqual(new Set(flights.map(f=>f.type)),new Set(['MALE','HALE']));
  assert.deepEqual(new Set(flights.map(f=>f.base)),new Set(Object.keys(world.bases)));
  for (const f of flights) {
    assert.equal(scoutAt(f,f.start-1),null);
    assert.equal(scoutAt(f,f.end),null);
    assert.equal(scoutPosition(f,f.start-1),null);
    assert.equal(scoutPosition(f,f.end),null);
    for (const t of [f.from-10,f.from,f.from+30,f.until-10,f.until,f.until+12]) {
      const a=scoutAt(f,t),b=scoutAt(f,t+.5);
      assert.ok(km(a,b)>.02 && km(a,b)<.09);
      assert.ok(a.heading>=0 && a.heading<360 && a.alt>0);
      assert.deepEqual(a,scoutAt(f,t));
      assert.deepEqual(scoutPosition(f,t),{lat:a.lat,lon:a.lon,alt:a.alt});
    }
  }
});

test('unseen orders do not change the opponent and later orders cannot rewrite previous sightings',()=>{
  const sealed={...world,threats:[],satellites:[],weather:null,bases:{}};
  // Remove observers in this isolated picture; even if the game has
  // aircraft in the air the observer is given no new information.
  const watch=createRedWatch(sealed);
  for (let t=0;t<5400;t+=60) watch.scan(t,[{...world.sectors.A,airborne:true}]);
  assert.deepEqual(watch.state.reports,[]);
  const t=27000;
  const changed=simulate(world,{orders:[order('MQ9-1','PIR-2',t)]});
  const prior=a=>a.filter(q=>q.t<t);
  assert.deepEqual(prior(empty.red),prior(changed.red));
  assert.deepEqual(prior(empty.redWatch.reports),prior(changed.redWatch.reports));
  assert.deepEqual(prior(empty.redWatch.reviews),prior(changed.redWatch.reviews));
  assert.deepEqual(prior(empty.events),prior(changed.events));
  assert.notDeepEqual(changed.redWatch.reports,empty.redWatch.reports);
});

test('a loaded original watch keeps its rule set, restarting opts into the new one',()=>{
  const storage=memoryStorage(),game=newGame(storage);
  assert.ok(game.sim.redWatch);
  const old={...game.log,orders:[order('MQ9-1','PIR-1')]};
  delete old.redWatch;
  game.log=old;
  game.save();
  const loaded=newGame(storage);
  assert.equal(loaded.sim.redWatch,undefined);
  assert.deepEqual(loaded.sim.red,simulate(world,old).red);
  loaded.reset();
  assert.ok(loaded.sim.redWatch);
});


test('a single clear satellite pass can see a late crossing without counting the same sighting twice',()=>{
  const watch=createRedWatch({...scenario,threats:[]});
  const pass=watch.state.windows[0], s=world.sectors[pass.sector];
  const contact={lat:s.lat,lon:s.lon,airborne:true};
  watch.scan(pass.from,[]);
  for(let t=pass.from+60;t<=pass.until;t+=60) watch.scan(t,[contact]);
  const hits=watch.state.reports.filter(r=>r.source==='satellite');
  assert.equal(hits.length,1);
  assert.equal(hits[0].t,pass.from+60);
  assert.equal(hits[0].count,1);
});

test('airfield reconnaissance counts taxi and roll as present, and sees a departure only after lift',()=>{
  const source=world.assets.find(a=>a.id==='RQ180-1');
  for (const [issued,phase,count] of [[600,'taxi',1],[540,'roll',1],[480,'climb',0]]) {
    const orders=[order(source.id,'PIR-1',issued)];
    const sim=simulate(world,{orders});
    assert.equal(flightAt(world,sim,source,600).phase,phase);
    const report=s=>s.redWatch.reports.find(r=>r.t===600 && r.base===source.home.id);
    assert.equal(report(sim).count,count);
    assert.equal(report(sim).noticed,1080);
    assert.deepEqual(sim.red.filter(e=>e.t<1080),empty.red.filter(e=>e.t<1080));
    if(phase==='roll')assert.equal(report(simulate(world,{v:1,redWatch:1,orders})).count,0);
  }
});
