import test from 'node:test';
import assert from 'node:assert/strict';
import {axle, localFrame, yardVehicle} from '../src/yard-vehicles.js';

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

// The long-wheelbase vehicles have six dressed wheels and a detailed
// loading body. Keep the two compact yard vehicles below 3,000 each.
const budgets={van:3000,truck:4400,tanker:4900,forklift:3000,handler:3600};
for(const kind of Object.keys(budgets)){
  test(kind+' rotates as one model, including glazing, wheel contact, lamps and shadows',()=>{
    const original=model(kind,0), turn=model(kind,Math.PI/2);
    const {points,wheels,shadows,lights,triangles}=original;
    assert.equal(wheels.length,kind==='truck'||kind==='tanker'?6:4);
    assert.equal(shadows.length,wheels.length+1);
    assert.ok(lights.length>=2);
    assert.ok(triangles<budgets[kind], kind+' uses '+triangles+' triangles');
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

// Every rod a vehicle draws, in its own frame: nose along +Z, tyres on Y=0.
function rods(kind){
  const found=[];
  const none=()=>{};
  yardVehicle({box:none,lamps:{box:none},face:none,shade:none,
    rod(color,a,b,r,top,n){found.push({color,a:[a[0],a[1]-.24,a[2]],b:[b[0],b[1]-.24,b[2]],r,top,n});}},kind,0,0,0);
  return found;
}

test('localFrame turns a part by its tilt, the heading and its roll',()=>{
  const calls=[];
  const frame=localFrame({box:(...args)=>calls.push(args),lamps:{box(){}}},2,-3,Math.PI/2);
  frame.box(0x123456,.1,.2,.3,.4,.5,.6,.25,.125);
  frame.box(0x123456,0,0,0,1,1,1);
  const [color,x,y,z,...rest]=calls[0];
  assert.equal(color,0x123456);
  assert.ok(Math.abs(x-2.3)<1e-9 && Math.abs(y-.44)<1e-9 && Math.abs(z+3.1)<1e-9);
  assert.deepEqual(rest,[.4,.5,.6,.25,Math.PI/2,.125]);
  assert.deepEqual(calls[1].slice(7),[0,Math.PI/2,0]);
  const [u,h,v]=frame.point([0,.1,1]);
  assert.ok(Math.abs(u-3)<1e-9 && Math.abs(h-.34)<1e-9 && Math.abs(v+3)<1e-9);
});

test('a wheel has one tread of full radius and a rim in the paint it is given',()=>{
  for(const paint of [undefined,0x4a5639]){
    const found=[];
    let shadows=0;
    axle({rod:(color,a,b,r,top,n)=>found.push({color,a,b,r,top,n}),shade(){shadows++;}},.3,.2,.1,.07,paint);
    assert.equal(found.length,8);
    assert.equal(shadows,2);
    assert.equal(found.filter(({r,top})=>r===.1 && top===.1).length,2);
    assert.ok(found.every(({a,b,r,top})=>a[1]===.1 && b[1]===.1 && a[2]===.3 && r<=.1 && top<=r));
    const rims=found.filter(({color})=>color===(paint ?? 0x9aa29d));
    assert.equal(rims.length,2);
    // Nothing stands outside the tyre by more than the hub's depth.
    assert.ok(found.every(({a,b})=>Math.max(Math.abs(a[0]),Math.abs(b[0]))<=.2+.012+1e-9));
  }
});

for(const kind of ['truck','tanker']){
  test(kind+' carries an upright exhaust behind the cab and a round fuel tank under the deck',()=>{
    const found=rods(kind), nose=kind==='tanker' ? .82 : .695;
    const upright=found.filter(({a,b})=>a[0]===b[0] && a[2]===b[2] && b[1]>.55 && a[0]>.1);
    assert.equal(upright.length,1);
    assert.ok(upright[0].b[1]<.68 && Math.abs(upright[0].a[2]-(nose-.4))<1e-9);
    // The stack stands in the gap between the cab's back wall and the load.
    assert.ok(upright[0].a[2]<nose-.379 && upright[0].a[2]>(kind==='tanker' ? .375 : .275));
    const tank=found.filter(({a,b,r})=>a[0]===b[0] && a[1]===b[1] && r===.046);
    assert.equal(tank.length,1);
    assert.ok(tank[0].a[1]+.046<.19 && tank[0].a[1]-.046>.05 && Math.abs(tank[0].a[0])+.046<.22);
    // It hangs between the front wheel and the rear pair.
    assert.ok(tank[0].b[2]<nose-.19-.092 && tank[0].a[2]>-nose+.381+.092);
  });
}

test('the lifts have a ram between the uprights, and the handler an exhaust stack',()=>{
  for(const kind of ['forklift','handler']){
    const found=rods(kind), mast=kind==='handler' ? .44 : .167;
    const ram=found.filter(({a,b})=>a[0]===0 && b[0]===0 && a[2]===b[2] && Math.abs(a[2]-mast+.004)<1e-9);
    assert.equal(ram.length,2);
    assert.ok(Math.max(...ram.map(({b})=>b[1]))<(kind==='handler' ? .633 : .462));
    const stack=found.filter(({a,b})=>a[0]===b[0] && a[2]===b[2] && a[0]>.1 && b[1]>.55);
    assert.equal(stack.length,kind==='handler' ? 1 : 0);
  }
});


test('tanker shoulders join a continuous smooth shell when the vehicle turns',()=>{
  for(const yaw of [0,.71]){
    const faces=[],none=()=>{};
    yardVehicle({box:none,lamps:{box:none},face:none,shade:none,rod:none,
      smoothFace(color,...corners){faces.push(corners);}},'tanker',2,-3,yaw);
    const rows=faces.slice(0,9*24);
    assert.equal(rows.length,9*24);
    for(let i=0;i<rows.length;i++) {
      const [a,b,c,d]=rows[i];
      const next=rows[i%24===23?i-23:i+1];
      assert.equal(b,next[0]);
      assert.equal(c,next[3]);
      if(i+24<rows.length)assert.equal(d,rows[i+24][0]);
      const [x,y,z]=a;
      const radial=(x-2)*Math.cos(yaw)-(z+3)*Math.sin(yaw);
      const radius=Math.hypot(radial,y-.24-.353);
      assert.ok(radius>.078 && radius<.178);
    }
  }
});
