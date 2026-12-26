// Compare the visitor nozzle bounds and replay curve with 4242bba.
// Run from Watchfloor Native with node Tests/afterburners.mjs ../Watchfloor.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const {src}=await import(pathToFileURL(resolve('Tools/Art/visitors.mjs')));
const {trafficAircraft}=await import(src+'traffic-aircraft.js');
const native=readFileSync(new URL('../Source/Watchfloor/World/Afterburner.inl',import.meta.url),'utf8');
const stations=[...native.matchAll(/\{TEXT\("(F\d+)"\),([0-9.,-]+)\}/g)];
assert.equal(stations.length,3);
const near=(a,b)=>assert.ok(Math.abs(a-b)<2e-6,a+' vs '+b);
const smooth=x=>{const u=Math.max(0,Math.min(1,x));return u*u*(3-2*u);};
const samples=[
    ['parked',0,0,0],['lineup',0,0,22],['roll',0,0,22.5],['roll',2,0,23],['roll',4,0,23.2],
    ['roll',14,0,4573],['climb',80,144.9,4600],['climb',83,285,4610],['climb',83,425,4620],
    ['final',75,12,8000],['taxi-in',11,0,14081],['roll',14,0,4573],['roll',14,0,4573]
];
let checked=0;
for(const [,type,params] of stations) {
    const [x,h,gap,r]=params.split(',').map(Number);
    const aircraft=trafficAircraft(type);
    const jet=aircraft.group.getObjectByName('afterburner');
    const {position,flow}=jet.geometry.attributes;
    assert.equal(position.count,gap?72:36);
    const corners=new Set();
    for(let i=0;i<position.count;i++) {
        const dx=flow.getX(i),dy=flow.getY(i),dz=flow.getZ(i),side=flow.getW(i);
        near(position.getX(i),x-dx*r);
        near(position.getY(i),h+dy*r*(gap?.47:1));
        near(position.getZ(i),gap*side+dz*r);
        assert.ok(dx===0 || dx===8);
        near(Math.abs(dy),1.4); near(Math.abs(dz),1.4);
        corners.add([dx,dy,dz,side].join('/'));
    }
    assert.equal(corners.size,gap?16:8);
    // Check registration at the rear lip of each actual metallic WFR nozzle.
    const mesh=readFileSync('Content/Art/Models/visit_'+type.toLowerCase()+'.wfr');
    for(const sign of gap?[-1,1]:[0]) {
        const rim=new Set();
        for(let i=0;i<mesh.readUInt32LE(4);i++) {
            const k=12+i*24;
            if(Math.abs(mesh.readFloatLE(k)-x)>.002)continue;
            const y=(mesh.readFloatLE(k+4)-h)/r/(gap?.47:1),z=(mesh.readFloatLE(k+8)-gap*sign)/r;
            if(Math.max(Math.abs(y),Math.abs(z))>.9 || Math.hypot(y,z)<.75) continue;
            rim.add([Math.round(100*y),Math.round(100*z)].join(','));
        }
        assert.ok(rim.size>=8,type+' disconnected nozzle '+sign);
    }
    for(const [phase,speed,agl,t] of samples) {
        aircraft.update({type,id:'VISIT-BASA',ground:agl===0,phase,speed,agl},t,{});
        const power=phase==='roll'?.22+.78*smooth(speed/4):phase==='climb'?1-smooth((agl-145)/280):0;
        near(jet.material.uniforms.power.value,power);
        near(jet.material.uniforms.clockPhase.value,(t*9)%(2*Math.PI));
        assert.equal(jet.visible,power>.002);
        checked++;
    }
    aircraft.dispose();
}
for(const type of ['C17','KC130','E3']) {
    const plane=trafficAircraft(type);
    assert.ok(!plane.group.getObjectByName('afterburner'));
    plane.dispose();
}
console.log('Four source nozzle volumes registered on baked rims and '+checked+' timing samples verified, including rewind.');
