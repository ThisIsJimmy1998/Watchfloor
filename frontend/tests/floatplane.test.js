import test from 'node:test';
import assert from 'node:assert/strict';
import {Box3,Vector3} from 'three';
import {createShoreScene} from '../src/shore-scene.js';

test('the solar waterfront includes a moored high wing plane clear of the subject',()=>{
  const shore=createShoreScene('solar');
  const {position,shoreKind}=shore.getObjectByName('Waterfront').geometry.attributes;
  const plane=new Box3(), wing=new Box3(), floats=[new Box3(),new Box3()];
  const point=new Vector3();
  for(let i=0;i<position.count;i++){
    // Painted parts only: the bed of the cove lies under the floats.
    if(shoreKind.getX(i))continue;
    point.fromBufferAttribute(position,i);
    const x=point.x+5.53,z=point.z+.66;
    if(Math.abs(x)>1.56 || Math.abs(z)>1.2)continue;
    if(point.y>.3)plane.expandByPoint(point);
    if(point.y>.58 && z>-.17)wing.expandByPoint(point);
    if(point.y<.111 && Math.abs(x)<.438)floats[Number(x>0)].expandByPoint(point);
  }
  assert.ok(plane.max.y>.78 && plane.max.z-plane.min.z>2.08);
  assert.ok(wing.max.x-wing.min.x>3 && wing.max.z-wing.min.z>.45);
  for(const float of floats){
    assert.ok(float.min.y<0 && float.max.y>.1);
    assert.ok(float.max.z-float.min.z>1.5);
    assert.ok(float.max.x-float.min.x<.18);
  }
  // Even from the lowest camera angle, the gap is larger than the
  // horizontal reach of the tallest part of the plane above the ground.
  const subject=shore.userData.photoBounds;
  assert.ok(subject.min.x-plane.max.x > (plane.max.y-subject.min.y)/Math.tan(44*Math.PI/180));
  // A red lamp on the port (+X) tip and a green one to starboard.
  const {color}=shore.getObjectByName('Waterfront').geometry.attributes;
  const lamps={port:false,starboard:false};
  for(let i=0;i<position.count;i++){
    point.fromBufferAttribute(position,i);
    const x=point.x+5.53;
    if(Math.abs(x)<1.52 || Math.abs(x)>1.56 || point.y<.64 || point.y>.68)continue;
    const r=color.getX(i), g=color.getY(i);
    if(x>0 && r>3*g)lamps.port=true;
    if(x<0 && g>3*r)lamps.starboard=true;
  }
  assert.deepEqual(lamps,{port:true,starboard:true});
});
