import test from 'node:test';
import assert from 'node:assert/strict';
import {webcrypto} from 'node:crypto';
import {world} from './helpers.js';
import {CURVE,setCurve} from '../src/earth-curve.js';
import {surveyMeshes} from '../src/unreal-land.js';
import {encodeMesh} from '../src/unreal-camera.js';
import {createSensorView} from '../src/sensor-view.js';

test('the full survey fits half-precision native material coordinates without changing its relief or coverage', t=>{
  const chart={land:true,box:[-96000,-96000,192000,192000],at:()=>({shore:-1,wild:.5}),
    relief:{heightAt:()=>123}};
  setCurve(8100,-9400,1/12742000);
  t.after(()=>setCurve());
  for (const [radius,steps] of [[2000,[128,512,2048,8192]],[65000,[4096]]]) {
    const spot={x:8100,z:-9400,radius};
    const parts=surveyMeshes(chart,spot);
    assert.equal(parts.length,steps.length);
    for (const [i,{geometry,material,m,curve,n}] of parts.entries()) {
      const data=new DataView(encodeMesh(geometry,material));
      assert.equal(n,73*73);
      assert.equal(m[0],m[5]);
      assert.equal(m[0],m[10]);
      // CameraGameMode clamps the two linear and two quadratic terms.
      assert(curve.slice(0,2).every(v=>Math.abs(v)<=.1));
      assert(curve.slice(2).every(v=>v>=0 && v<=1e-5));
      for (let j=0; j<n; j++) {
        const k=12+24*j;
        const x=data.getFloat32(k,true), y=data.getFloat32(k+4,true), z=data.getFloat32(k+8,true);
        assert(Math.max(Math.abs(x),Math.abs(y),Math.abs(z))<=65504);
        assert.equal(x*m[0],(j%73-36)*steps[i]);
        assert.equal(z*m[10],(Math.floor(j/73)-36)*steps[i]);
        const X=x*m[0]+m[12], Z=z*m[10]+m[14];
        const expected=123+3.02-.08-CURVE[2]*((X-CURVE[0])**2+(Z-CURVE[1])**2);
        const yWorld=y*m[5]+m[13]-(x*curve[0]+z*curve[1]+x*x*curve[2]+z*z*curve[3]);
        assert(Math.abs(yWorld-expected)<.001);
      }
    }
  }
});

test('a wide inland free look sends terrain to Unreal without a named site', async t=>{
  const oldWindow=globalThis.window;
  globalThis.window={};
  t.after(()=>{if (oldWindow===undefined) delete globalThis.window; else globalThis.window=oldWindow;});
  if (!globalThis.crypto?.subtle) {
    Object.defineProperty(globalThis,'crypto',{configurable:true,value:webcrypto});
    t.after(()=>delete globalThis.crypto);
  }
  const terrain=new Set();
  let frame;
  t.mock.method(globalThis,'fetch',async (url,{body})=>{
    if (url.startsWith('/api/unreal/mesh/')) {
      const data=new DataView(body instanceof Blob ? await body.arrayBuffer() : body);
      if (data.getUint8(12+22)===17) terrain.add(url.split('/').at(-1));
      return {ok:true};
    }
    assert.equal(url,'/api/unreal/frame');
    frame=JSON.parse(body);
    const raw=new ArrayBuffer(4+8*frame.width*frame.height);
    new DataView(raw).setUint32(0,frame.seq,true);
    return {ok:true,arrayBuffer:()=>raw};
  });
  const sensor=createSensorView(world);
  t.after(()=>sensor.dispose());
  const at={lat:16.5,lon:121};
  const view={at,free:{...at,alt:15000,pitch:-90,yaw:0,fov:60,ifov:.00005},
    mode:'EO',cover:0,scenes:[],azimuth:0,elevation:90,slantKm:15,extent:18000,gsd:12};
  const still={};
  sensor.frame(view,10800,{width:320,height:240},{still});
  const shot=await still.ready;
  assert.ifError(still.error);
  assert.equal(frame.seq,shot.seq);
  assert.deepEqual(frame.sites,[]);
  assert(frame.objects.some(part=>terrain.has(part.id) && part.curve[2]>0));
});
