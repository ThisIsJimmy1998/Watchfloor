// Compare the shipped watch request with the original watch's planning UI.
// No browser, disk-backed game or prebuilt seed is needed.
import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {openGame,targetsAt,pirsAt,forgetGames} from '../src/game.js';
import {isAircraft,isSatellite} from '../src/sensors.js';
import {dtg,pct} from '../src/geo.js';

const root=new URL('../../../',import.meta.url);
const old=file=>execFileSync('git',['show','98f2c95:frontend/'+file],{cwd:root,encoding:'utf8',maxBuffer:8e6});
const moduleUrl=src=>'data:text/javascript;base64,'+Buffer.from(src.replaceAll("from './","from '"+new URL('../src/',import.meta.url).href)).toString('base64');
const task=moduleUrl(old('src/tasking-ui.js'));
const {passRows}=await import(task);
const {workflow,availableLook}=await import(moduleUrl(old('src/workflow.js').replace("from './tasking-ui.js'","from '"+task+"'")));
const world=JSON.parse(old('tests/fixtures/world-42.json'));
forgetGames();
const game=openGame(world,null);
const api={};
runInNewContext(readFileSync(new URL('Content/Rules/watch.js',root),'utf8'),api);
const ask=(op,data={})=>{
  const r=JSON.parse(api.watchRequest(JSON.stringify({op,...data})));
  assert.ok(r.ok,r.why); return r;
};
const board=(t,pir,fields={})=>ask('board',{t,pir,dialog:'plan',panel:'collect',read:[],...fields});
const key=(pir,r)=>pir+'/'+r.sat.id+'/'+r.pass.start;
ask('open',{world});

test('four workflow steps, grouped PIRs, deadlines and METOC reflect only information available at the displayed time',()=>{
  const before=ask('save');
  for(const t of [0,2400,10720,14785,26860,49000,71822,86000,0]) {
    const read=t%2===0?[]:['PIR-1','PIR-2','PIR-3'];
    const b=board(t,'PIR-3',{read});
    assert.deepEqual(b.steps,JSON.parse(JSON.stringify(workflow(world,game,t,{read:new Set(read)}))));
    const shown=pirsAt(game.sim,t);
    assert.deepEqual(b.cards.map(c=>c.id).sort(),shown.map(p=>p.id).sort());
    assert.ok(!b.cards.some(c=>c.id==='PIR-2b'));
    assert.equal(b.targets.includes('PIR-2b'),b.targets.includes('PIR-2'));
    const marks=[...world.meta.metoc_hours.filter(h=>h>0).map(h=>[h*3600,'WX']),
      ...shown.filter(p=>p.deadline<=world.duration).map(p=>[p.deadline,p.id])].sort((a,b)=>a[0]-b[0]);
    assert.deepEqual(b.marks.map(m=>[m.t,m.label]),marks);
    assert.ok(b.events.every(e=>e.t<=t));
    assert.equal(b.active,shown.filter(p=>p.deadline>t).length);
    assert.ok(!ask('board',{t}).routes,'idle dock computed a plan');
  }
  const b=board(0,'PIR-2b');
  assert.match(b.subject.estimate.message,/Within [0-9]+ km/);
  assert.equal(b.subject.mate,'PIR-2');
  assert.equal(b.schedule.length,10);
  assert.deepEqual(ask('save'),before);
});

test('ten accesses from four per open target, eight per-PIR comparison rows, correct delivery, forecast and counter-space',()=>{
  const before=ask('save');
  const covered=new Set();
  let total=0;
  for(const t of [0,2400,10720,14785,14884,28859,28860,36000,57190,71822]) {
    const targets=targetsAt(game.sim,t).filter(p=>t<p.deadline).sort((a,b)=>a.deadline-b.deadline||a.priority-b.priority);
    const expected=targets.flatMap(p=>passRows(world,game,p,t,4).filter(r=>!r.late).map(r=>[r.start,key(p.id,r)]))
      .sort((a,b)=>a[0]-b[0]).slice(0,10).map(x=>x[1]);
    for(const p of targets) {
      const b=board(t,p.id);
      assert.deepEqual(b.schedule.map(r=>r.id),expected);
      const visible=[...world.assets.filter(isAircraft),...world.satellites.filter(isSatellite)].filter(a=>availableLook(world,game.sim,a,p,t));
      assert.deepEqual(b.available,visible.map(a=>a.id));
      const rows=passRows(world,game,p,t,8);
      assert.deepEqual(b.passes.map(r=>r.id),rows.map(r=>key(p.id,r)));
      for(const [i,r] of rows.entries()) {
        total++;
        const shown=b.passes[i];
        assert.equal(shown.gsd,r.pass.gsd.toFixed(2)+' m');
        assert.equal(shown.peak,r.pass.tca);
        assert.deepEqual(shown.fit,r.fit);
        assert.equal(shown.delivery,r.status.down?'Unavailable':r.delay?dtg(r.receipt):'Immediate');
        assert.equal(shown.clear,r.pass.dark?'night':r.cloud==null?'n/a':pct(r.cloud));
        assert.equal(shown.risk,r.risk?.p?(r.pass.mode==='EO'?'laser ':'jammer ')+pct(r.risk.p):'—');
        assert.equal(shown.down,r.status.down);
        if(shown.down)covered.add('down');
        for(const k of ['provisional','late','deliveryLate']) {
          assert.equal(shown[k],r[k]);
          if(r[k]) covered.add(k);
        }
      }
    }
  }
  assert.ok(total>150);
  assert.deepEqual([...covered].sort(),['deliveryLate','down','late','provisional']);
  assert.deepEqual(ask('save'),before);
});

test('order and search state survive independent panel reads with no duplicate decisions',()=>{
  const t=239.5;
  const lookup=()=>board(t,'PIR-2').routes[0];
  assert.ok(!lookup().options[0].same);
  ask('action',{action:'order',args:['MQ9-1','PIR-2','close',t,{}]});
  const before=ask('save');
  assert.ok(lookup().options[0].same);
  assert.equal(lookup().task.stage,'pending');
  assert.equal(board(240,'PIR-2').routes[0].task.stage,'queued');
  const picker=board(t,'PIR-2',{dialog:'aircraft',asset:'MQ9-1'});
  assert.ok(picker.routes.every(r=>r.id==='MQ9-1'));
  assert.equal(picker.routes.length,picker.targets.length);
  assert.ok(picker.routes.find(r=>r.pir==='PIR-1').options.some(o=>o.canHold));
  for(const dialog of ['sensors','dispatch','requirement']) {
    const inspect=board(t,'PIR-2',{dialog});
    assert.equal(inspect.planes.length,7);
    assert.equal(inspect.satellites.length,8);
    assert.ok(!inspect.routes&&!inspect.passes);
  }
  assert.deepEqual(ask('save'),before);
});
