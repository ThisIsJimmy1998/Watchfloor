import {test} from 'node:test';
import assert from 'node:assert/strict';
import {world} from './helpers.js';
import {simulate} from '../src/game.js';
import {landAt} from '../src/region.js';
import {km,bearing,destination} from '../src/geo.js';
import {patrolsFor,patrolAt,deployPicket,reviewPatrols,positioned,nearbyRed} from '../src/red-patrols.js';
import {createRedWatch} from '../src/red-watch.js';
import {candidates} from '../src/red-commander.js';
import {viewOfShot} from '../src/sensor-aim.js';
import {withBases} from '../src/blue-sight.js';

const sim=simulate(world,{orders:[{id:'ORD-900',t:0,asset:'RQ180-1',pir:'PIR-2',profile:'close'}]});
const fleet=sim.redWatch.fleet;

test('patrol ships continue sailing between observations, on water, including at route changes',()=>{
  assert.ok(fleet.length>=4);
  let changed=0;
  for (const ship of fleet) {
    for (let t=0;t<world.duration;t+=300) {
      const a=patrolAt(ship,t),b=patrolAt(ship,t+15);
      assert.ok(!landAt(a.lat,a.lon));
      assert.ok(km(a,b)>.06 && km(a,b)<.2);
      assert.ok(a.kn>=10 && a.kn<=23 && a.course>=0 && a.course<360);
      assert.deepEqual(a,patrolAt(ship,t));
    }
    for (const c of ship.changes.slice(1)) {
      changed++;
      assert.ok(c.reason!=='investigate' || c.basis.length);
      for (const t of [c.t,c.t+c.duration]) {
        const p=patrolAt(ship,t-.01),q=patrolAt(ship,t+.01);
        assert.ok(km(p,q)<.0003);
        assert.ok(Math.abs(Math.sin((p.course-q.course)*Math.PI/180))<.001);
      }
    }
  }
  assert.ok(changed>0);
});

test('course changes need a report and cannot alter the wake in a previous picture',()=>{
  const boats=patrolsFor(world);
  const vessel=boats.find(v=>!v.reserve && v.sector==='C');
  const before=patrolAt(vessel,3599);
  const without=patrolAt(vessel,7200);
  assert.deepEqual(reviewPatrols(boats,3600,[]),[]);
  assert.deepEqual(reviewPatrols(boats,3600,[{sector:'C',confidence:.24,reports:['R1']}]),[]);
  assert.equal(reviewPatrols(boats,3600,[{sector:'C',confidence:.85,reports:['R2']}]).length,1);
  assert.deepEqual(patrolAt(vessel,3599),before);
  assert.ok(km(patrolAt(vessel,7200),without)>5);
  assert.equal(reviewPatrols(boats,8100,[]).length,1);
  const id=deployPicket(boats,'A',9000,21000,41000,'O');
  const sent=boats.find(v=>v.id===id);
  assert.ok(sent.reserve);
  assert.equal(patrolAt(sent,8999).assignment,'patrol');
  assert.equal(patrolAt(sent,21000).assignment,'picket');
  assert.equal(patrolAt(sent,41000).assignment,'return');
  assert.deepEqual(positioned({redWatch:{fleet:boats}},{patrol:id},21000),{
    patrol:id,lat:patrolAt(sent,21000).lat,lon:patrolAt(sent,21000).lon});
});

test('the new patrol vessel shares its position in a live picture, a reopened photo and the order',()=>{
  const system=sim.effects.find(e=>e.system?.patrol)?.system;
  assert.ok(system);
  const t=system.from+2;
  const p=positioned(sim,system,t);
  const view={at:p,mode:'EO',orbital:true,scenes:[],extent:3000};
  const live=withBases(world,sim,t,{ok:true,view}).view;
  const shot={pir:'PIR-2',ref:p,mode:'EO',orbital:true,t,azimuth:80,elevation:65,gsd:.25,extent:view.extent,
    crop:{width:1280,height:720,zoom:1}};
  const photo=viewOfShot(world,sim,shot);
  assert.ok(live.redShips.some(v=>v.id===system.patrol && km(p,v)<.0001));
  assert.deepEqual(photo.redShips,live.redShips);
  assert.ok(!live.redAir);
  assert.ok(!live.redShips.some(v=>v.changes || v.forecast));
  assert.deepEqual(nearbyRed(sim,{...view,at:{lat:0,lon:0}},t),{});
});

test('two fighters hold formation, arrive on time and are only shown near a live observer',()=>{
  const sim=simulate(world), flight=sim.redWatch.fighters[0], point=flight.centre;
  const live={at:point,free:point};
  const pair=t=>nearbyRed(sim,live,t).redAir.filter(a=>a.role==='patrol');
  const [lead,wing]=pair(1100);
  assert.ok(lead && wing && lead.id!==wing.id);
  assert.equal(lead.side,'red');
  assert.equal(lead.type,'PATROL');
  assert.ok(km(lead,wing)>.15 && km(lead,wing)<.65);
  assert.ok(km(lead,pair(1102)[0])>.27);
  assert.deepEqual(pair(1100),[lead,wing]);
  assert.equal(nearbyRed(sim,{at:point,orbital:true},1100).redAir,undefined);
  assert.equal(nearbyRed(sim,{at:{lat:15,lon:135},free:{lat:15,lon:135}},1100).redAir,undefined);
  const contact=positioned(sim,{sortie:flight.id},1100);
  assert.ok(km(lead,contact)<.001);
});

test('a crew encounter is a last sighting without a route, and a quiet watch has none',()=>{
  const orders=[{asset:'MQ9-1',t:46560,pir:'PIR-3',id:'ORD-1',profile:'close',runway:true}];
  const contacts=s=>s.events.filter(e=>e.kind==='air_contact');
  const sim=simulate(world,{orders}), [e]=contacts(sim);
  assert.equal(e.asset,'MQ9-1');
  assert.ok(e.t>orders[0].t && e.end===e.t+300);
  assert.ok(Number.isFinite(e.lat+e.lon));
  assert.ok(!('route' in e || 'flight' in e || 'heading' in e || 'base' in e));
  assert.deepEqual(contacts(simulate(world)),[]);
  assert.deepEqual(contacts(simulate(world,{orders})),contacts(sim));
  assert.equal(contacts(simulate(world,{v:1,orders})).length,0);
});

test('a destroyer can turn back mid-return without changing speed or heading instantaneously',()=>{
  const boats=patrolsFor(world), ship=boats.find(v=>v.reserve && v.sector==='A');
  assert.equal(deployPicket(boats,'A',0,60,3600,'rush'),null);
  assert.equal(ship.changes.length,1);
  assert.equal(deployPicket(boats,'A',0,9000,33000,'first'),ship.id);
  assert.equal(deployPicket(boats,'A',3000,19000,30000,'busy'),null);
  const t=37200, before=patrolAt(ship,t-1), turn=patrolAt(ship,t);
  assert.equal(deployPicket(boats,'A',t,t+9000,t+32000,'again'),ship.id);
  assert.deepEqual(patrolAt(ship,t-1),before);
  assert.ok(Math.abs(turn.course-patrolAt(ship,t).course)<1e-6);
  assert.ok(Math.abs(turn.kn-patrolAt(ship,t).kn)<1e-6);
  assert.ok(Math.abs(km(patrolAt(ship,t+9000),ship.anchor)-23)<1e-6);
  for (let s=t-100;s<t+10000;s+=2) {
    const a=patrolAt(ship,s),b=patrolAt(ship,s+.1);
    assert.ok(a.kn>12 && a.kn<23);
    assert.ok(Math.abs(km(a,b)*36000/1.852-a.kn)<.01);
    assert.ok(Math.abs((bearing(a,b)-a.course+540)%360-180)<.08);
  }
});

test('the commander requires a free reserve with enough time to reach its circuit',()=>{
  const watch=createRedWatch(world), observations=[];
  watch.observe(0,(kind,row)=>observations.push({kind,...row}));
  observations.push({kind:'own_activity',sector:'D',active:true,obs_id:'own'});
  const snap={t:0,stage:'shape',tempo:world.meta.red,observations};
  const offered=()=>candidates(world.doctrine,snap).some(c=>c.type==='SURFACE_PICKET' && c.target==='D');
  const hull=observations.find(o=>o.kind==='own_picket' && o.sector==='D');
  assert.ok(hull.transit>3600 && offered());
  hull.transit=20000;
  assert.ok(!offered());
  hull.transit=null;
  assert.ok(!offered());
});

test('the frigate observes from the same moving hull as its displayed ship and threat',()=>{
  const threat=world.threats.find(s=>s.kind==='ship_sam');
  const watch=createRedWatch({...world,threats:[threat]});
  const station=watch.state.stations[0], t=3600;
  const ship=positioned({redWatch:watch.state},threat,t);
  const contact={...destination(ship,bearing(station,ship),station.extent-5),airborne:true};
  assert.ok(km(contact,station)>station.extent);
  assert.equal(watch.scan(t,[contact])[0].observer,threat.id);
  const other={...destination(station,bearing(ship,station),station.extent-5),airborne:true};
  assert.ok(km(other,ship)>station.extent);
  watch.scan(t+300,[other]);
  assert.equal(watch.state.reports.filter(r=>r.source==='radar').at(-1).count,0);
});
