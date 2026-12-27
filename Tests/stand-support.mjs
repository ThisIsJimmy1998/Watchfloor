// node Tests/stand-support.mjs [path/to/Standard42.json]
// Optional second argument: local Watchfloor checkout to compare source castings.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {openGame} from '../Rules/Engine/src/game.js';
import {flightAt} from '../Rules/Engine/src/blue-flight.js';
import {fieldBlue} from '../Rules/Engine/field-blue.js';

const root=new URL('..',import.meta.url);
const world=JSON.parse(readFileSync(process.argv[2]||new URL('Saved/QA/Standard42.json',root)));
const legacy=process.argv[3] && await import(pathToFileURL(resolve(process.argv[3],'frontend/src/blue-aircraft.js')));
const service=['ready','start','parked','turnaround','repair'];
let verified=0;
for(const type of ['MQ9','MQ4','RQ4','RQ170','RQ180'])for(const state of service) {
    const name='blue_'+type.toLowerCase()+'_'+state;
    const data=readFileSync(new URL('Content/Art/Models/'+name+'.wfr',root));
    const n=data.readUInt32LE(4),indices=data.readUInt32LE(8);
    assert.equal(data.toString('ascii',0,4),'WFR1');
    assert.equal(data.length,12+24*n+4*indices);
    const g=legacy?.groundCrew(type,state);
    if(g) {
        assert.equal(g.attributes.position.count,n);
        assert.equal(g.userData.vehicles.length,{ready:1,start:1,parked:1,turnaround:3,repair:6}[state]);
    }
    let low=Infinity,high=-Infinity;
    for(let i=0;i<n;++i) {
        const off=12+24*i;
        const [x,y,z]=[0,4,8].map(j=>data.readFloatLE(off+j));
        low=Math.min(low,y);high=Math.max(high,y);
        assert.ok(Math.abs(x)<20 && Math.abs(z)<22);
        if(state==='ready') {
            // Check every vertex of every assigned bay at each runway
            // end against the level portions of the native apron.
            const bays={MQ9:[0,1],RQ170:[2],MQ4:[0],RQ4:[1],RQ180:[2]};
            const basa=type==='MQ9'||type==='RQ170';
            for(const slot of bays[type])for(const near of [true,false]) {
                const dir=near?1:-1;
                const bx=basa?(near?87:2513)+dir*slot*26:(near?217:3405)+dir*slot*62;
                const by=basa?-123.5:343;
                const yaw=basa?135:(near?225:-45);
                const angle=yaw*Math.PI/180;
                const X=bx+x*Math.cos(angle)-z*Math.sin(angle);
                const Y=by+x*Math.sin(angle)+z*Math.cos(angle);
                const [left,right,back,front]=basa?
                    (near?[59,143,-145.5,-84]:[2458,2543,-145.5,-90]):
                    (near?[70,964,285,398]:[3220,3442,288,395]);
                assert.ok(X>=left && X<=right && Y>=back && Y<=front,name+' truck off apron');
            }
        }
        if(g) {
            const {position,tone,color}=g.attributes;
            assert.ok(position.getX(i)===x && position.getY(i)===y && position.getZ(i)===z,name);
            const rgb=[color.getX(i),color.getY(i),color.getZ(i)];
            for(const [j,c] of [tone.getX(i),...rgb,tone.getY(i)].entries())
                assert.equal(data[off+15+j],Math.round(255*Math.min(1,Math.max(0,c))),name);
        }
    }
    assert.ok(Math.abs(low)<.0001 && high>1.65 && high<3.25,name);
    ++verified;
}
const fixture={};
runInNewContext(readFileSync(new URL('Content/Rules/watch.js',root),'utf8'),fixture);
function ask(op,data={}) {
    const value=JSON.parse(fixture.watchRequest(JSON.stringify({op,...data})));
    assert.ok(value.ok,value.why); return value;
}
ask('open',{world});
const game=openGame(world,null);
for(const [action,...args] of [['order','MQ9-2','PIR-2','close',0],['recall','MQ4C-1',0],['recall','RQ4-1',0]]) {
    game[action](...args);
    ask('action',{action,args});
}
const before=ask('save').save;
const byId=id=>world.assets.find(a=>a.id===id);
const visits=[
    [0,'MQ9-1','MQ9-2','hold','ready'], [0,'MQ9-2','RQ170-1','hold','ready'],
    [70,'MQ9-1','MQ9-2','taxi',''], [109,'MQ9-1','MQ9-2','roll',''],
    [138,'MQ9-1','MQ9-2','climb',''], [12692,'RQ180-1','MQ4C-1','rollout',''],
    [12860,'RQ180-1','MQ4C-1','taxi-in',''], [12960,'RQ180-1','MQ4C-1','shutdown','start'],
    [13020,'RQ180-1','MQ4C-1','parked','turnaround'], [13510,'MQ4C-1','RQ4-1','parked','turnaround'],
    [33860,'RQ180-1','MQ4C-1','start','start'], [33915,'RQ180-1','MQ4C-1','taxi',''],
    [34261,'RQ180-1','MQ4C-1','hold','ready']
];
let checks=0;
for(const [t,asset,id,phase,state] of [...visits,...visits.slice().reverse()]) {
    const view=ask('lens',{asset,t,pir:'PIR-2',width:1600,height:900}).camera;
    assert.equal(view.state,'airfield');
    assert.ok(!view.canCapture);
    assert.deepEqual(view.blue,fieldBlue(world,game.sim,t,byId(asset),view.visitors));
    const row=view.blue.find(r=>r.id===id);
    assert.ok(row,'missing '+id+' at '+t);
    assert.equal(row.phase,phase);
    assert.equal(row.support,state);
    for(const peer of view.blue) {
        const f=flightAt(world,game.sim,byId(peer.id),t);
        assert.notEqual(peer.id,asset);
        assert.equal(peer.support,f.state||'');
        if(peer.support)assert.ok(f.ground && !f.speed && f.gear===1 && service.includes(peer.support));
        ++checks;
    }
}
assert.deepEqual(ask('save').save,before);
console.log('Verified',verified,'stand castings'+(legacy?' against the supplied source':''),'and',checks,
    'bundled camera rows through launch, arrival, turnaround, restart and reverse seek. Decisions unchanged.');
