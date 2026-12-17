import test from 'node:test';
import assert from 'node:assert/strict';
import {seaMotion,setSeaWeather,worldSea} from '../src/target-water.js';
import {conditions} from '../src/weather-visuals.js';
import {world} from './helpers.js';

test('surface spindrift follows the air above the bank without turning its sheltered swell',()=>{
  const {uniforms:u,mesh}=worldSea({});
  try {
    const water=seaMotion({from:46,speed:5.8},{from:58,height:.97,length:99});
    water.set(u);
    water.animate(u,320);
    const swell=u.wfSwellFrom.value.clone();
    const charted=u.wfWind.value.clone();
    for (const [x,z] of [[3,4],[-4,3],[-3,-4],[4,-3]]) {
      const at={lat:11.41,lon:114.33};
      const {wind,rain}=conditions(world,at,320,1,true);
      setSeaWeather({wind:{...wind,x,z},rain,tide:-.13,gust:wind.gust});
      assert.deepEqual(u.wfAir.value.toArray(),[x/5,z/5,wind.speed]);
      assert.ok(u.wfWeather.value.y>.7);
      assert.equal(u.wfWeather.value.z,-.13);
      assert.deepEqual(u.wfSwellFrom.value,swell);
      assert.deepEqual(u.wfWind.value,charted);
    }
    setSeaWeather({wind:{x:0,z:0,speed:0},rain:0});
    assert.deepEqual(u.wfAir.value.toArray(),[0,0,0]);
    assert.equal(u.wfWeather.value.y,0);
  } finally {
    setSeaWeather();
    mesh.geometry.dispose();
    mesh.material.dispose();
  }
});

test('short-lived rain rings keep subsecond motion and repeat at the end of a long replay',()=>{
  const {uniforms:u,mesh}=worldSea({});
  try {
    const surface=seaMotion({from:22,speed:8},{from:26,height:1.27,length:113});
    surface.set(u);
    function phase(t) {
      surface.animate(u,t);
      return u.wfImpact.value.toArray();
    }
    const late=phase(86399.77), next=phase(86399.8);
    assert.ok(late.every(p=>p>=0 && p<256));
    assert.ok(next.every((p,i)=>Math.abs(p-late[i])>.01));
    assert.deepEqual(phase(0),[0,0]);
    assert.deepEqual(phase(86399.77),late);
  } finally {
    mesh.geometry.dispose();
    mesh.material.dispose();
  }
});
