import test from 'node:test';
import assert from 'node:assert/strict';
import {world} from './helpers.js';
import {frameFor, toLocal} from '../src/world-frame.js';
import {planSpan, createWorldGround} from '../src/world-ground.js';

test('plan charts include every rotating corner, off-centre crop and coast fade', () => {
  for (const [w,h,offset] of [[200000,116562,0],[100000,100000,12000],[60000,75000,3500],[4200,2450,0]]) {
    const span = planSpan(Math.hypot(w,h), offset);
    for (let i=0; i<360; ++i) {
      const sn=Math.sin(i*Math.PI/180), cs=Math.cos(i*Math.PI/180);
      for (const side of [-1,1]) {
        const x=Math.abs(w*cs-side*h*sn)/2, z=Math.abs(w*sn+side*h*cs)/2;
        assert.ok(Math.max(x,z)+offset+6000 < span*.47);
      }
    }
  }
  assert.equal(planSpan(5000),96000);
});

test('wide Yulin radar covers inland Hainan and reuses the same roads and towns while turning', () => {
  const at = {lat:18.606, lon:109.620}, frame = frameFor(world, at), aim = toLocal(frame, at);
  const ground = createWorldGround(), survey = ground.landMask.uniforms.wfSurvey;
  const picture = {frame, aim, scenes:[], t:9610, footprint:{...aim,size:320000,diagonal:Math.hypot(200000,116562)}};
  try {
    const close = ground.update({...picture, footprint:{...aim,size:10000,diagonal:5000}});
    assert.equal(survey.value, null);
    const far = ground.update({...picture, radar:true});
    assert.ok(far.box[2] > close.box[2]);
    const p=toLocal(frame,{lat:19.35,lon:109.60});
    assert.ok(close.at(p.x,p.z).shore > 0 && far.at(p.x,p.z).shore < 0);
    const texture = survey.value, {data,width} = texture.image;
    const town = toLocal(frame,{lat:18.64,lon:109.7});
    const x = Math.floor((town.x-far.box[0])*width/far.box[2]), z = Math.floor((town.z-far.box[1])*width/far.box[3]);
    assert.ok(data[(z*width+x)*4+1] > 220, 'town centre on the survey');
    assert.ok(data.some((v,i) => i%4===0 && v>180), 'roads on the survey');
    const revision = texture.version;
    assert.equal(ground.update({...picture, t:9750, radar:true}),far);
    assert.equal(survey.value.version,revision);
    ground.update({...picture, radar:true, footprint:{...aim,size:10000,diagonal:5000}});
    assert.equal(survey.value,texture);
    assert.ok(texture.version>revision);
  } finally { ground.dispose(); }
});
