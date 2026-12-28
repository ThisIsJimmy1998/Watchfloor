// node Tests/peer-taxi.mjs [path/to/Standard42.json]
// Sweep the exterior models independently of the player camera. Include
// repeat departures, aborted takeoffs and unserviceable returns to stand.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {AIRFRAMES,AIM_POINT,fieldOf,bayOf,wayToPad,wayOn,wayFromPad,wayIn} from '../Rules/Engine/src/blue-bases.js';
import {pathOf,FLIGHT} from '../Rules/Engine/src/blue-flight.js';
import {peerGroundPose,taxiInView} from '../Rules/Engine/field-blue.js';
import '../Rules/Engine/bridge.js';

const root=new URL('..',import.meta.url);
const read=name=>readFileSync(new URL(name,root));
const cpp=read('Source/Watchfloor/World/FlightWorld.cpp').toString();
const parts=cpp.slice(cpp.indexOf('// Basa: the eastern parallel'));
assert.ok(parts.includes('Andersen: outer loops') && cpp.includes('Strip(0.,Width+4.'));

// Reconstruct the native paved strips from the renderer's vertices and
// widths, including the two-metre shoulders and mitred intersections.
function survey(source,pads) {
  const tiles=[];
  const unit=([x,y],[u,v])=>{
    const d=Math.hypot(u-x,v-y)||1;
    return [(u-x)/d,(v-y)/d];
  };
  for(const lane of source.matchAll(/Lane\(\{(\{[^;]+?\})\},([\d.]+)(?:,false,[\d.]+f)?\)/gs)) {
    const path=Array.from(lane[1].matchAll(/\{(-?[\d.]+),(-?[\d.]+)\}/g),m=>[+m[1],+m[2]]);
    let left,right;
    for(const [i,p] of path.entries()) {
      const a=unit(path[i-1]||p,p),b=unit(p,path[i+1]||p);
      const [u,v]=unit([0,0],[a[0]+b[0],a[1]+b[1]]),[s,t]=i?a:b;
      const w=(+lane[2]/2+2)/Math.max(.68,u*s+v*t);
      const l=[p[0]-w*v,p[1]+w*u],r=[p[0]+w*v,p[1]-w*u];
      if(i) {
        const vertices=[left,right,r,l],xs=vertices.map(q=>q[0]),ys=vertices.map(q=>q[1]);
        tiles.push([Math.min(...xs),Math.max(...xs),Math.min(...ys),Math.max(...ys),vertices]);
      }
      left=l;right=r;
    }
  }
  for(const m of source.matchAll(/Apron\(([\d.-]+),([\d.-]+),([\d.-]+),([\d.-]+),/g))
    pads.push(m.slice(1).map(Number));
  assert.ok(tiles.length>20);
  return (x,y)=>{
    for(const [a,c,b,d] of pads)if(x>=a && x<=c && y>=b && y<=d)return true;
    for(const [a,c,b,d,q] of tiles) {
      if(x<a || x>c || y<b || y>d)continue;
      if(q.every(([u,v],i)=>{
        const [s,t]=q[(i+1)%4];
        return (s-u)*(y-v)-(t-v)*(x-u)>=-1e-7;
      }))return true;
    }
    return false;
  };
}
// Runway, concrete slabs and the two beveled corners in ThresholdPaving.inl.
const basa=survey(parts.split('// Puerto Princesa: only')[0],
  [[-151,2751,-24,24],[40,149,-214,-81],[53,149,-81,-77],[2452,2562,-217,-83]]);
const paved={
  BASA:(x,y)=>basa(x,y) || (y>=-82 && y<=-72 && x>=40 && x<=53-.7*(y+82))
    || (y>=-84 && y<=-72 && x>=2537+19*(y+84)/12 && x<=2562),
  ANDERSEN:survey(parts.split('// Andersen: outer loops')[1],[[-150,3560,-32,32]]),
  BAUTISTA:survey(parts.split('// Puerto Princesa: only')[1].split('// Andersen: outer loops')[0],
    [[-18,2590,-22.5,22.5]])
};
assert.ok(!paved.BASA(141,-270) && !paved.BASA(192,-264) && !paved.ANDERSEN(3448,305));

// The shipped gear meshes are in metres, Y up. Probe all tire contact
// vertices after rotating them about the aircraft's native yaw axis.
const tires={};
for(const k of Object.keys(AIRFRAMES)) {
  const raw=read('Content/Art/Models/blue_'+k.toLowerCase()+'_gear.wfr'),points=[];
  assert.equal(raw.toString('ascii',0,4),'WFR1');
  for(let i=0;i<raw.readUInt32LE(4);i++)points.push([0,4,8].map(j=>raw.readFloatLE(12+24*i+j)));
  const low=Math.min(...points.map(row=>row[1]));
  tires[k]=points.filter(row=>row[1]<low+.003).map(([x,,z])=>[x,z]);
  assert.ok(tires[k].some(([x])=>x>1) && tires[k].some(([,z])=>z<-1)
    && tires[k].some(([,z])=>z>1),k+' missing gear contacts');
}
function checkContact(id,type,p,tag) {
  const yaw=p.yaw*Math.PI/180,c=Math.cos(yaw),s=Math.sin(yaw);
  for(const [x,z] of tires[type]) {
    const X=p.x+x*c-z*s,Y=p.y+x*s+z*c;
    if(!paved[id](X,Y))assert.fail(tag+' tire off pavement at '+X+', '+Y);
  }
}

const world=JSON.parse(readFileSync(process.argv[2]||new URL('Saved/QA/Standard42.json',root)));
const delta=(a,b)=>Math.abs((a-b+540)%360-180);
let count=0,ownCount=0;
const samples=2400;
for(const [id,types] of [['BASA',['MQ9','MQ9','RQ170']],['ANDERSEN',['MQ4','RQ4','RQ180']],['BAUTISTA',['MQ9']]])
for(const dir of [1,-1]) {
  const field=fieldOf(id),rw=field.runways[0],runway=dir===1?rw.low:rw.high;
  for(const [index,type] of types.entries()) {
    const air=AIRFRAMES[type],bay=bayOf(field,dir,index);
    const [u,v]=field.stands[index],stand={index,u,v};
    const asset=world.assets.filter(a=>a.home?.id===id)[index];
    const way=wayOn(field,bay,dir);
    const paths=[['rearm',wayToPad(field,stand,bay,dir).points],['launch',way.points,{roll:123}],
      ['return',wayFromPad(field,stand,bay,dir).points]];
    for(const abort of [false,true]) {
      const touch=abort?way.start:(dir===1?rw.a:rw.b)+dir*AIM_POINT;
      const stop=abort?field.links[dir===1?1:field.links.length-2]-dir*65:
        touch+dir*(air.over**2-FLIGHT.taxi**2)/(2*air.brake);
      const points=wayIn(field,stand,dir,touch,stop).points;
      points[0]=[stop,rw.v];
      paths.push([abort?'abort':'land',points,{down:170,approach:abort?null:140}]);
    }
    for(const [name,points,movement] of paths) {
      const phase=['launch','rearm'].includes(name)?'taxi':'taxi-in';
      if(phase!=='taxi-in' && id==='BAUTISTA')continue;
      const path=pathOf(points),tag=[id,runway,index,type,name].join(' ');
      let previous,prior;
      for(let i=0;i<=samples;i++) {
        const [u,v]=path.at(path.length*i/samples);
        const flight={phase,movement,u,v,type,runway};
        const view=taxiInView(world,asset,flight);
        if(phase==='taxi-in') {
          checkContact(id,type,view,'observer '+tag);
          if(!i && name==='abort') {
            const start={BASA:56.84,BAUTISTA:35,ANDERSEN:218}[id];
            assert.ok(Math.hypot(view.x-start-dir*(u-way.start),view.y)<1e-5,tag+' brake release');
            assert.equal(view.yaw,0);
            assert.deepEqual(view,taxiInView(world,asset,{...flight,phase:'rollout'}));
          } else if(!i && movement) {
            assert.ok(Math.hypot(view.x-(u-rw.a),view.y)<1e-5,tag+' mismatch at brake release');
            assert.ok(delta(view.yaw,dir===1?0:180)<.01,tag+' runway yaw');
          }
          if(prior) {
            assert.ok(delta(view.yaw,prior.yaw)<23,tag+' observer heading jump');
            assert.ok(Math.hypot(view.x-prior.x,view.y-prior.y)<3,tag+' observer position jump');
          }
          prior=view;
        } else assert.equal(view,undefined);
        if(id==='BAUTISTA')continue;
        const p=peerGroundPose(flight,field,stand);
        if(view && movement && name!=='abort')assert.deepEqual(view,p);
        checkContact(id,type,p,tag);
        if(previous)assert.ok(Math.abs((p.yaw-previous.yaw+540)%360-180)<23,tag+' heading jump');
        previous=p;
      }
      if(prior)++ownCount;
      if(id==='BAUTISTA')continue;
      const end=name==='launch'?{x:way.start-rw.a,y:0}:
        peerGroundPose({phase:name==='rearm'?'hold':'parked',type,runway},field,stand);
      assert.ok(Math.hypot(previous.x-end.x,previous.y-end.y)<1e-5,tag+' missed endpoint');
      ++count;
    }
  }
}

// Exercise the actual lens, including visitor suppression and reverse seeks,
// through a second departure at Basa. Bautista has one resident, no peer.
function ask(op,args={}) {
  const r=JSON.parse(globalThis.watchRequest(JSON.stringify({op,...args})));
  assert.ok(r.ok,r.why);
  return r;
}
const lens=(asset,t)=>ask('lens',{asset,t,pir:'PIR-2',width:1600,height:900}).camera;
for(const [peer,t] of [['MQ9-1',11390],['RQ170-1',43810]]) {
  ask('open',{world});
  assert.deepEqual(lens('MQ9-3',0).blue,[]);
  ask('action',{action:'order',args:[peer,'PIR-2','close',0]});
  ask('action',{action:'recall',args:[peer,180]});
  const before=ask('save').save;
  const seen=new Map();
  for(const time of [t-20,t,t+20,t,t-20]) {
    const row=lens('MQ9-2',time).blue.find(r=>r.id===peer);
    assert.equal(row?.phase,'taxi',peer+' at '+time);
    checkContact('BASA',row.type,row,peer);
    if(seen.has(time))assert.deepEqual(row,seen.get(time));
    seen.set(time,row);
  }
  assert.deepEqual(ask('save').save,before);
}
// The regular read has a summarized flight row. The two lens paths
// must agree with it even after a reverse seek and a save/reload.
for(const [asset,t,rolling] of [['MQ9-1',770,690],['MQ9-3',770,690],['RQ170-1',770,690],
  ['MQ4C-1',12850,12690],['RQ4-1',12770,12690],['RQ180-1',850,690]]) {
  ask('open',{world});
  const own=world.assets.find(a=>a.id===asset);
  if(!own.holding)ask('action',{action:'order',args:[asset,'PIR-2','close',0]});
  ask('action',{action:'recall',args:[asset,own.holding?0:180]});
  const save=ask('save').save,request={asset,t,pir:'PIR-2',width:1600,height:900};
  const read=ask('read',request),flight=read.aircraft.find(a=>a.id===asset).flight;
  assert.equal(flight.phase,'taxi-in');
  const view=read.camera.taxiView;
  checkContact(own.home.id,flight.type,view,asset);
  assert.deepEqual(ask('lens',{...request,fieldMotion:true}).camera.taxiView,view);
  assert.equal(lens(asset,rolling).taxiView,undefined);
  assert.deepEqual(lens(asset,t).taxiView,view);
  assert.deepEqual(ask('save').save,save);
  ask('open',{world,save});
  assert.deepEqual(lens(asset,t).taxiView,view);
}
console.log('Verified',count,'exterior taxi legs and',ownCount,'observer returns,',(count+ownCount)*(samples+1),
  'poses, both runway directions, and seed 42 rearm/replay.');
