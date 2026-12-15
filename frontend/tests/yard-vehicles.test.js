import test from 'node:test';
import assert from 'node:assert/strict';
import {yardVehicle} from '../src/yard-vehicles.js';

// Record the existing batch API, including the triangles it would add.
function model(kind,yaw){
  const points=[],shadows=[],lights=[],wheels=[];
  let triangles=0;
  function box(color,x,y,z,w,h,d,rx,ry){
    assert.ok(w>0 && h>0 && d>0 && ry===yaw);
    points.push([x,y,z]);
    triangles+=12;
  }
  const batch={
    box,
    lamps:{box(...args){lights.push(args[0]);box(...args);}},
    rod(color,a,b,r,top,n){
      points.push(a,b);
      assert.ok(r>0 && top>0 && n>=3);
      if(Math.abs(a[1]-r-.24)<1e-8 && r===top)wheels.push(a);
      triangles+=4*(n-1);
    },
    face(color,...corners){points.push(...corners);triangles+=2;},
    shade(x,z,w,d,alpha){
      assert.ok(w>0 && d>0 && alpha>0 && alpha<=1);
      shadows.push([w,d]);
      points.push([x,.244,z]);
      triangles+=20;
    }
  };
  yardVehicle(batch,kind,2,-3,yaw);
  return {points,shadows,lights,wheels,triangles};
}

for(const kind of ['van','truck','tanker','forklift','handler']){
  test(kind+' rotates as one model, including glazing, wheel contact, lamps and shadows',()=>{
    const original=model(kind,0), turn=model(kind,Math.PI/2);
    const {points,wheels,shadows,lights,triangles}=original;
    assert.equal(wheels.length,kind==='truck'||kind==='tanker'?6:4);
    assert.equal(shadows.length,wheels.length+1);
    assert.ok(lights.length>=2);
    assert.ok(triangles<3000);
    assert.deepEqual(turn.shadows,shadows.map(([w,d])=>[d,w]));
    assert.equal(points.length,turn.points.length);
    for(const [i,[x,y,z]] of points.entries()){
      const [u,v,w]=turn.points[i];
      assert.ok(y>=.24 && y<.92 && v===y);
      assert.ok(Math.abs(x-2)<.31 && Math.abs(z+3)<.84);
      assert.ok(Math.abs(u-2-(z+3))<1e-8 && Math.abs(w+3+(x-2))<1e-8);
    }
  });
}
