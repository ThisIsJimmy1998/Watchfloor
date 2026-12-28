// From Watchfloor Native run node Tests/airframes.mjs ../Watchfloor.
// A temporary rebake catches even a missing stencil triangle or a changed
// lamp, while the independent checks below compare the mounted parts.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {realpathSync,mkdtempSync,copyFileSync,mkdirSync,readFileSync,existsSync,readdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
const legacy=resolve(process.argv[2]||'../Watchfloor');
const out='Content/Art/Models',cpp='Source/Watchfloor/';
const stage=realpathSync(mkdtempSync(join(tmpdir(),'watch-aircraft-')));
const text=file=>readFileSync(file,'utf8');
const mesh=name=>readFileSync(out+'/'+name+'.wfr');
const check=(file,re)=>assert.match(text(cpp+file),re,file);
const eq=(x,y,tolerance=1e-7)=>assert.ok(Math.abs(x-y)<tolerance,`${x} vs ${y}`);
const asNumbers=t=>t.split(',').map(Number);

try {
    const rig=cpp+'World/VisitorRig.inl';
    for (const dir of [out,'Tools/Art',cpp+'World']) mkdirSync(join(stage,dir),{recursive:true});
    const finish='Tools/Art/patrol-finish.mjs';
    copyFileSync(finish,join(stage,finish));
    for (const file of ['blue','visitors','flyby','reef_aircraft','sweeps']) {
        const src='Tools/Art/'+file+'.mjs';
        copyFileSync(src,join(stage,src));
        execFileSync(process.execPath,[join(stage,src),legacy]);
    }
    const files=readdirSync(join(stage,out));
    assert.equal(files.length,63);
    for(const file of files) assert.ok(readFileSync(join(stage,out,file)).equals(readFileSync(join(out,file))),file);
    assert.equal(text(join(stage,rig)),text(rig),'Visitor flap runs, gear, lamps and rotor hubs');
    for(const part of ['','_body','_nose','_port','_starboard','_nose_door','_port_door','_starboard_door']) {
        const name='dragon'+part;
        const baked=execFileSync('git',['show','4242bba:Unreal/Content/Models/'+name+'.wfr'],{maxBuffer:16*1024*1024});
        assert.ok(baked.equals(mesh(name)),name);
    }
    console.log('63 procedural airframe meshes and eight original Dragon files are byte-identical, including markings, lighting, gear, flaps and swept blades.');
} finally {
    rmSync(stage,{recursive:true,force:true});
}

const local=file=>import(pathToFileURL(resolve(file)));
const {src}=await local('Tools/Art/visitors.mjs'),THREE=createRequire(src)('three');
const {blueAircraft}=await import(src+'blue-aircraft.js');
const {redAircraft}=await import(src+'red-aircraft.js');
const {lightOffset}=await local('Rules/Engine/visitors.js');
const {vehicles}=await import(src+'target-vehicles.js');
const {sortieRig}=await import(src+'sortie-rig.js');
const {apronAt,STANDS}=await import(src+'sorties.js');
const {layout}=await local('Rules/Engine/scenes.js');
const smooth=THREE.MathUtils.smoothstep,rad=Math.PI/180;
function model(name) {
    const b=mesh(name),n=b.readUInt32LE(4);
    return {n,vertex:i=>[0,1,2].map(j=>b.readFloatLE(12+24*i+4*j)),rough:i=>b[32+24*i],
        faces:new Uint32Array(b.buffer,b.byteOffset+12+24*n,b.readUInt32LE(8))};
}
let pulses=0,lamps=0;
function clock(type,air) {
    const id=type+'-1',lights=air.group.getObjectByName('aircraft lights');
    const off=lightOffset(id);
    for(const beat of [.001,.119,.121,.549,.551,.619,.621,.699,.701,.769,.771,1.197,.03]) {
        const t=beat+3.6-off;
        air.update({id,type,phase:'roll',ground:true,speed:21,gear:1},t,{});
        const values=lights.geometry.attributes.size;
        assert.equal(values.getX(3)>0,beat<.12);
        assert.equal(values.getX(4)>0,(beat>.55&&beat<.62)||(beat>.7&&beat<.77));
        if(type==='MQ9') eq(air.group.getObjectByName('propeller exposure').rotation.x,t*41);
        if(air.model.rotor)eq(air.group.getObjectByName(air.model.hub?'pusher':'duct fan').rotation.x,t*41.23);
        pulses++;
    }
    air.update({id,type,phase:'parked',ground:true,gear:1},0,{});
    assert.ok(!lights.visible);
}
const blue=[...text(cpp+'HangarArt.inl').matchAll(/\{(\d+),(\d+),\s*(\d+),\s*\{([^}]+)\},\s*\{([^}]+)\}\}/g)];
assert.equal(blue.length,5);
for(const [index,type] of ['MQ9','MQ4','RQ4','RQ170','RQ180'].entries()) {
    const air=blueAircraft(type),key='blue_'+type.toLowerCase();
    const wheels=model(key+'_gear'),body=model(key);
    const [_,a,b,total,nose,main]=blue[index],cuts=[0,+a,+b,+total];
    assert.equal(wheels.n,+total);
    const base=-Math.min(...Array.from({length:wheels.n},(_,i)=>wheels.vertex(i)[1]));
    for(let j=0;j<3;j++) {
        const xyz=asNumbers(j?main:nose);
        if(j===2) xyz[1]*=-1;
        const p=air.gear.children[j].position;
        [p.x,p.z,p.y-base].forEach((v,k)=>eq(v,xyz[k],2e-6));
    }
    for(let i=0;i<wheels.faces.length;i+=3) {
        const [a,b,c]=wheels.faces.slice(i,i+3);
        const leg=v=>cuts.findIndex(z=>v<z);
        assert.ok(leg(a)===leg(b)&&leg(b)===leg(c),type+' split a wheel triangle');
    }
    const m=air.model,seen=[0,0,0,0,0];
    for(const part of [body,wheels])for(let i=0;i<part.faces.length;i+=3) {
        if(!part.faces.slice(i,i+3).every(v=>part.rough(v)===40))continue;
        const [x,y,z]=part.vertex(part.faces[i]);
        const j=part===wheels?4:Math.abs(z)>1?(z<0?0:1):y<0?-1:x<0?2:3;
        if(j<0)continue; // dark optical glass
        const [u,h,v]=[m.wingLight,m.wingLight,m.tailLight,m.beacon,m.landingLight][j];
        assert.ok(Math.hypot(x-u,y+base-h,Math.abs(z)-v)<.38,[type,j,x,y,z]);
        seen[j]++;
    }
    assert.ok(seen.every(n=>n>0),type);
    lamps+=seen.length;
    clock(type,air);
    for(const gear of [0,.15,.45,.6,.97,1,.45]) {
        air.update({id:type+'-1',type,gear,ground:false,phase:'climb'},37,{});
        const down=smooth(gear,0,1),[front,...mains]=air.gear.children;
        eq(front.rotation.z,(down-1)*(index?Math.PI/2:1.941));
        for(const leg of mains) {
            const s=Math.sign(leg.position.z);
            if(index)eq(leg.rotation.x,s*(1-down)*1.51);
            else {eq(leg.rotation.z,(down-1)*1.616);eq(leg.rotation.y,s*(down-1)*.65);}
        }
    }
    air.dispose();
}
const flyby=text(cpp+'Localities/Flyby.inl');
for(const type of ['PATROL','MALE','HALE']) {
    const air=redAircraft(type),m=air.model;
    const anchors=[m.hub||m.fan||[0,0,0],...m.lamps];
    const data=flyby.split('TEXT("flyby_'+type.toLowerCase()+'")')[1].split('}}}')[0];
    const values=[...data.matchAll(/-?(?:\d+\.?\d*|\.\d+)/g)].map(m=>Number(m[0]));
    anchors.flatMap(([x,y,z])=>[x,z,y]).forEach((v,i)=>eq(v,values[i],1e-6));
    clock(type,air);
    air.dispose();
}
check('HangarArt.inl',/Reaper\?1\.941:UE_PI\*\.5/);
check('World/FieldBlue.inl',/Running\?Time\*41\.:\.5/);
check('World/Visitors.inl',/38\.\+\.021\*I/);
check('Localities/Flyby.inl',/Time\*41\.23/);
// Red and Blue rotors complete half a million turns over a full watch.
// A float divisor drifts by over five degrees in the final minute.
for(const file of ['HangarArt.inl','World/Visitors.inl','Localities/Flyby.inl'])
    check(file,/Fmod\((?:Angle|Time\*41\.23),2\.\*UE_DOUBLE_PI\)/);
for(const t of [0,43200,86399.75,86400]) for(const rate of [41,41.23,38,38.063,-.59]){
    const phase=t*rate%(2*Math.PI);
    eq(Math.sin(phase),Math.sin(t*rate),2e-10);
    eq(Math.cos(phase),Math.cos(t*rate),2e-10);
}
console.log(`${lamps} mounted Blue lamp groups, three flyby rigs and ${pulses} wing and beacon samples verified.`);

// Compare actual original hinge matrices to the native pivots, including
// the Dragon's port-side Blender hatch. Redisplay an earlier frame last.
const dragon={};
for(const [,part,pivot,shift,rot] of text(cpp+'Localities/DragonArt.inl').matchAll(
    /TEXT\("dragon_(\w+)"\),\s*\{([^}]+)\},\s*\{([^}]+)\},\s*\{([^}]+)\}/g))
    dragon[part]=[pivot,shift,rot].map(asNumbers);
assert.equal(Object.keys(dragon).length,6);
const drone={nose:[[3.55,0,1.3],[0,0,.33],[-89,0,0]]};
for(const s of [-1,1]) drone[s<0?'port':'starboard']=[[-.6,s*.45,1.4],[0,-s*.24,.27],[-88,0,s*42.65]];
const vector=([x,y,z])=>new THREE.Vector3(x,z,y);
let poses=0,hinges=0,props=0;
for(const [seed,kind,rig] of [[12,'fighter',dragon],[61,'uav',drone]]) {
    const file=resolve(process.argv[3]||'Saved/QA/VariantQA',seed+'.json');
    const world=JSON.parse(existsSync(file)?text(file):execFileSync(process.env.PYTHON||'python3',
        ['-B','-c','import json,sys; from watchfloor.continuous import build_world; print(json.dumps(build_world(seed=int(sys.argv[1]),load="heavy")))',String(seed)],
        {cwd:'Rules/Generator',maxBuffer:16*1024*1024}));
    const p=world.pirs.find(o=>o.key==='FIGHTERS'),jet=kind==='fighter',states=new Set();
    for(const s of p.sorties) {
        const i=s.slots[0],spot=STANDS[i],plane=vehicles[kind](new THREE.Group(),0,0,0);
        const pose=sortieRig(plane,new THREE.Mesh(),kind,0);
        const times=[s.taxi,s.taxi+.35,s.taxi+1.199,s.taxi+1.201,s.taxi+2,s.off,s.off+4,
            ...Array.from({length:81},(_,j)=>s.off+40+j),(s.off+s.on)/2,
            ...Array.from({length:61},(_,j)=>s.on-124+2*j),s.on,s.on+3,s.in-1.201,s.in-1.199,s.in-1,s.in,s.off+45,s.taxi+2];
        for(const t of times) {
            const o=layout(world,p,t,false).objects[i],a=apronAt(p.sorties,t,STANDS)[i];
            pose(a,spot,a.phase==='parked'?null:s,t,0,new THREE.Vector3(0,1,0));
            eq(o.pitch,plane.rotation.z); eq(o.bank,plane.rotation.x);
            const lift=(jet?.9:.7)*Math.sin(o.pitch)+(jet?.52:.26)*(1-Math.cos(o.pitch));
            eq(o.alt+o.gear*lift,plane.position.y);
            poses++;states.add(o.gear===1?'down':o.gear===0?'up':'folding');
            if(a.phase==='parked'||jet&&!['air','roll','landing'].includes(a.phase))continue;
            if(!jet) {
                const blade=plane.getObjectByName('prop'),blur=plane.getObjectByName('propeller exposure');
                assert.equal(o.swept,blur.visible);
                assert.equal(o.swept,!blade.visible);
                if(blur.visible)eq(o.prop,blur.rotation.x-.5);
                else {eq(Math.cos(o.prop),blade.matrix.elements[5]);eq(Math.sin(o.prop),blade.matrix.elements[6]);}
                props++;
            }
            for(const [name,[pivot,shift,[pitch,yaw,roll]]] of Object.entries(rig)) {
                const part=plane.getObjectByName(name);
                assert.equal(part.visible,o.gear>0);
                if(!part.visible)continue;
                const amount=name.endsWith('_door')?smooth(1-o.gear,.60,1):smooth(1-o.gear,0,.86);
                const q=rad*amount,turn=new THREE.Euler(roll*q,-yaw*q,pitch*q,'YZX');
                const matrix=new THREE.Matrix4().makeRotationFromEuler(turn);
                matrix.setPosition(vector(pivot).sub(vector(pivot).applyMatrix4(matrix)).addScaledVector(vector(shift),smooth(amount,0,.92)));
                const source=part.userData.nativePose||part.matrix;
                matrix.elements.forEach((v,i)=>eq(v,source.elements[i]));
                hinges++;
            }
        }
    }
    assert.deepEqual(states,new Set(['down','up','folding']));
}
assert.ok(poses&&hinges&&props);
console.log(`${poses} apron poses, ${hinges} visible landing gear and door matrices and ${props} pusher phases matched 4242bba.`);
