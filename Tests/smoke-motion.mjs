// node Tests/smoke-motion.mjs [Git checkout containing 98f2c95]
// Run the original smoke helpers without a browser or a graphics device.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir,endianness} from 'node:os';
import {resolve} from 'node:path';
import {runInNewContext} from 'node:vm';
const source=execFileSync('git',['show','98f2c95:frontend/src/target-vehicles.js'],
    {encoding:'utf8',cwd:process.argv[2]||'.'});
const between=(a,b)=>{
    const lo=source.indexOf(a),hi=source.indexOf(b,lo+1);
    assert.ok(lo>=0&&hi>lo,a);
    return source.slice(lo,hi);
};
class DataTexture {constructor(data){this.data=data;}}
class BufferGeometry {
    userData={};
    setIndex(){}
    setAttribute(k,t){this[k]=t;}
}
class Float32BufferAttribute {constructor(values){this.array=new Float32Array(values);}}
const legacy=runInNewContext([
    between('const lerp =','const mix ='),
    between('function hash(','// ------------------------------------------------------------------ skin:'),
    between('const smoothstep =','// Camouflage netting:'),
    between('let puffMap;','function smokeMaterial('),
    between('const screens = new Map();','// ------------------------------------------------------------------ what the scenes call'),
    '({tile:puff().data,smokeGeometry,WIND})'
].join('\n'),{THREE:{DataTexture,BufferGeometry,Float32BufferAttribute}});
for(const token of ['.85 : .24','age = fract(puff.x + wfClock * puff.w)',
    '(.62 + .6 * age)','pow(sin(3.14159 * age), .7)','fract(puff.x * 7.31)'])
    assert.ok(source.includes(token),token);
const work=mkdtempSync(resolve(tmpdir(),'watch-smoke-core-'));
let data;
try {
    const bin=resolve(work,'puffs');
    execFileSync(process.env.CXX||'c++',['-std=c++17','-O2','-ffp-contract=off',
        '-Wall','-Wextra','-Wpedantic','-Werror','Tests/SmokeMotion.cpp','-o',bin]);
    data=execFileSync(bin,[],{stdio:['ignore','pipe','inherit'],maxBuffer:4<<20});
} finally {rmSync(work,{recursive:true,force:true});}
let pos=0;
for(let i=0;i<4096;++i)assert.equal(data[pos++],legacy.tile[i*4],i);
const number=()=>{pos+=4;return endianness()==='LE'?data.readFloatLE(pos-4):data.readFloatBE(pos-4);};
const F=Math.fround;
const frac=x=>x-Math.floor(x);
let count=0,maxError=0,maxAlpha=0;
const times=[0,3660,10815,11923.5,23770,23778,62153.75,86399.875,23770];
for(const [r,n] of [[300,14],[220,9],[520,16],[420,12],[190,8],[560,24],[380,14],[420,14]]) {
    const geometry=legacy.smokeGeometry(r,n);
    for(let i=0;i<13*n;++i){
        const p=Array.from(geometry.position.array.slice(i*12,i*12+3));
        const q=Array.from(geometry.puff.array.slice(i*16,i*16+4));
        const [x,h,z]=p,[phase,radius,span,rate]=q;
        assert.deepEqual(Array.from({length:7},number),[x,z,h,...q]);
        const repeat=[];
        for(const t of times)for(const ir of [false,true]){
            const age=frac(F(phase+F(F(t)*rate)));
            const travel=F((age-.5)*span);
            const y=F(h+F(age*radius)*.5);
            const expected=[F(x+F(F(legacy.WIND[0])*travel)),F(z+F(F(legacy.WIND[1])*travel)),y,
                F(radius*F(F(.62)+F(F(.6)*age))),F(ir?.24:.85)*Math.pow(Math.sin(F(F(3.14159)*age)),F(.7)),
                Math.min(1.12,.8+.3*frac(F(phase*F(7.31)))+.12*y/(radius+1))];
            const actual=Array.from({length:6},number);
            actual.forEach((v,k)=>{
                const error=Math.abs(v-expected[k]);
                if(k<4)maxError=Math.max(maxError,error);
                else maxAlpha=Math.max(maxAlpha,error);
                assert.ok(error<(k<4?.0001:.000001),[t,ir,i,k,v,expected[k]]);
            });
            if(t===23770)repeat.push(actual);
            ++count;
        }
        assert.deepEqual(repeat.slice(0,2),repeat.slice(2));
    }
}
assert.equal(pos,data.length);
console.log('4096 texture samples and 1443 seeds exact. '+count+' EO/IR poses. Maximum deviations in metres and opacity/tint',maxError,maxAlpha);
