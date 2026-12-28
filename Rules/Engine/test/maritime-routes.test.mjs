import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import test from 'node:test';
import {simulate} from '../src/game.js';
import {km, destination} from '../src/geo.js';
import {routeOptions, reroute} from '../src/maritime-routes.js';
import {aimer, headingAt, locatedShots, motionOf, trackReview, trackState, withParts} from '../src/tracks.js';
import {replayShot} from '../camera.js';
import {debriefReplay} from '../debrief-replay.js';
import {toLocal} from '../src/world-frame.js';

const seed = JSON.parse(execFileSync('git',['show','98f2c95:frontend/tests/fixtures/world-42.json'],
  {cwd:new URL('../',import.meta.url), maxBuffer:8e6}));
function freeze(o) {
  if (o && typeof o === 'object') { Object.values(o).forEach(freeze); Object.freeze(o); }
  return o;
}
freeze(seed.pirs);
function local(world) {
  const pirs = withParts(world,world.pirs.map(p=>({...p})));
  for (const p of pirs) if (p.moving) p.aim = aimer(p,[]);
  return {pirs};
}

test('command orders change sensor truth and scoring, preserve prior photos, and replay without mutating the seed', () => {
  const original=simulate(seed), first=simulate(seed,{command:1}).red[0].t;
  assert.ok(!original.red.some(r=>r.moves.some(m=>m.type==='REROUTE')));
  const orders=routeOptions(seed,original,first).filter(m=>m.target==='GROUP-TERN');
  assert.equal(orders.length,2);
  assert.doesNotMatch(JSON.stringify(orders),/PIR-|"variant"|"track"|"lat"|"lon"/);
  const apply=m=>simulate(seed,{command:1,agents:[{role:'red',source:'model',plan:'maneuver',t:first,orders:[m]}]});
  const a=apply(orders[0]), b=apply(orders[1]);
  assert.equal(a.red[0].moves[0].provenance,orders[0].provenance);
  assert.equal(b.red[0].moves[0].provenance,orders[1].provenance);
  const {from,until}=a.red[0].moves[0], t=(from+until)/2;
  const p=a.pirs[0], old=original.pirs[0], other=b.pirs[0];
  const replay=debriefReplay(seed,{sim:a,log:{orders:[],reports:[],shots:[]}},seed.duration);
  const event=replay.events.find(e=>e.t===first && e.place===orders[0].target);
  assert.equal(km(event,trackState(p.track,first)),0);
  assert.match(event.detail,/rejoined/);
  assert.deepEqual(p.track,apply(orders[0]).pirs[0].track);
  assert.deepEqual(old.track,seed.pirs[0].track);
  for (const at of [first-30,first,until]) {
    assert.deepEqual(trackState(p.track,at),trackState(old.track,at));
    if (at<=first) assert.equal(headingAt(p.track,at),headingAt(old.track,at));
  }
  const {lat,lon}=trackState(p.track,t);
  assert.ok(km({lat,lon},trackState(other.track,t))>6);
  for (let at=from;at<=until;at+=10) {
    const now=trackState(p.track,at);
    assert.ok(km(now,trackState(old.track,at))<6.001);
    assert.ok(now.kn<=p.motion.top_kn);
    assert.ok(km(now,trackState(p.track,at-.1))<.002);
  }
  const fixes=[{id:'mark',shot:'photo',pir:p.id,at:t,t:t+60,lat,lon}];
  assert.ok(locatedShots(seed,fixes,a.pirs).has('photo'));
  assert.ok(!locatedShots(seed,fixes,b.pirs).has('photo'));
  const shot={pir:p.id,t,mode:'SAR',orbital:true,ref:{lat,lon},elevation:60,azimuth:40,
    slantKm:600,extent:p.extent_m,crop:{zoom:1,width:1920,height:1080}};
  const review=trackReview(seed,fixes,[shot],p);
  assert.ok(review.fixes[0].sound);
  assert.equal(review.shots[0].course,motionOf(seed,fixes,p,shot,{level:'identify'}).course);
  const camera=(sim,s)=>replayShot({world:seed,sim},s);
  assert.deepEqual(camera(a,{...shot,t:first}),camera(original,{...shot,t:first}));
  assert.ok(Math.abs(camera(a,shot).dx)<.01 && Math.abs(camera(a,shot).dz)<.01);
  const expected=toLocal(shot.ref,trackState(other.track,t));
  assert.equal(camera(b,shot).dx,expected.x);
  assert.equal(camera(b,shot).dz,expected.z);
});

test('only new observations of a diverted leg move the estimate, and only at delivery', () => {
  const p=seed.pirs[0];
  const extra={...p.reports[1],id:'later',t:4200,received:9400,
    ...destination(trackState(p.track,4200),25,4)};
  const world={...seed,pirs:freeze([{...p,reports:[p.reports[0],{...p.reports[1],received:9200},extra]}])};
  const sim=local(world), target=sim.pirs[0];
  const before=target.aim(9399), after=target.aim(9400);
  const order=routeOptions(world,sim,1200)[0];
  assert.equal(reroute(world,sim,1200,{...order,provenance:'unknown'}),null);
  const {from,until}=reroute(world,sim,1200,order);
  assert.ok(from<extra.t && extra.t<until);
  assert.equal(reroute(world,sim,1200,order),null);
  assert.deepEqual(target.aim(9399),before);
  assert.ok(km(target.aim(9400),after)>3);
  assert.ok(Math.abs(km(target.reports[2],trackState(target.track,4200))-4)<.01);
  assert.notDeepEqual(target.reports[2],extra);
});

test('the harbour copy grades its own revised sailing and cannot divert a vessel still in port', () => {
  const sim=local(seed), p=sim.pirs.find(r=>r.of==='PIR-2'), parent=sim.pirs.find(r=>r.id===p.of);
  const move=routeOptions(seed,sim,0).find(m=>m.target==='GROUP-PETREL');
  const {from,until}=reroute(seed,sim,0,move);
  assert.notEqual(p.track,seed.pirs[1].parts.moving.track);
  assert.equal(p.track,parent.parts.moving.track);
  assert.deepEqual(p.reports,seed.pirs[1].parts.moving.reports);
  const shot={t:(from+until)/2};
  assert.equal(motionOf(seed,[],{...parent},shot,{level:'identify'}).course,trackState(p.track,shot.t).course);
  const port=local(seed);
  port.pirs.find(q=>q.of===p.of).leaves=3000;
  assert.equal(reroute(seed,port,0,move),null);
  for (const patch of [{variant:'benign'}, {deadline:0}, {issued:600}, {moving:false}]) {
    const world={...seed,pirs:[{...seed.pirs[0],...patch}]};
    assert.deepEqual(routeOptions(world,local(world),0),[]);
  }
});
