import test from 'node:test';
import assert from 'node:assert/strict';
import {photoSubjects} from '../src/photo-subjects.js';

const ids=['R-CARGO-04','R-SURF-01','R-SURF-02','R-SURF-03','R-SURF-04','R-LOG-02'];
const world={assets:ids.map(id=>({id,side:'red',kind:'ship'})),
  pirs:[{id:'a',assets:['R-SURF-05','R-SURF-04','R-CARGO-04']},{id:'b',assets:['R-LOG-02']}]};
const frames=new Map(ids.map((id,i)=>[id,{alias:'Contact '+i,quality:1-i/10}]));
const order=flight=>[...photoSubjects(world,frames,flight).keys()];

test('arrivals favour visible PIR subjects and keep all other choices and quality unchanged',()=>{
  const sorted=photoSubjects(world,frames,{pirId:'a',arrived:true});
  assert.deepEqual([...sorted.keys()],['R-SURF-04','R-CARGO-04','R-SURF-01','R-SURF-02','R-SURF-03','R-LOG-02']);
  for(const [id,frame] of frames)assert.equal(sorted.get(id),frame);
  assert.deepEqual([...frames.keys()],ids);
  assert.equal(order({pirId:'b',arrived:true})[0],'R-LOG-02');
});

test('unrelated commercial traffic is last and a missing subject cannot appear by assignment',()=>{
  assert.deepEqual(order({pirId:'c',arrived:true,subject:'off-screen'}),
    ['R-SURF-01','R-SURF-02','R-SURF-03','R-SURF-04','R-CARGO-04','R-LOG-02']);
  assert.equal(order({pirId:'b',arrived:true,subject:'R-SURF-02'})[0],'R-SURF-02');
  assert.deepEqual(order(null),ids);
  assert.deepEqual(order({pirId:'a',arrived:false}),ids);
});
