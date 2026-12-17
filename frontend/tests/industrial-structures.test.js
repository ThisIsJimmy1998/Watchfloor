import test from 'node:test';
import assert from 'node:assert/strict';
import {apron, fabricationHall, freightDepot, portCrane, travellingGantry, utilityStation, workshop, yardLamp} from '../src/industrial-structures.js';

// Record what a builder draws through the batch API: each part with its
// colour, the two ends or the centre, and the triangles it would add.
function drawn(build){
  const parts=[], lights=[];
  let triangles=0;
  const box=(color,x,y,z,w,h,d)=>{
    assert.ok(w>0 && h>0 && d>0);
    parts.push({kind:'box',color,at:[x,y,z],size:[w,h,d]});
    triangles+=12;
  };
  const ctx={
    box,
    lamps:{box(...args){lights.push(args);box(...args);}},
    rod(color,a,b,r,top=r,n=8){
      assert.ok(r>0 && top>0 && n>=3);
      parts.push({kind:'rod',color,a,b,r});
      triangles+=4*(n-1);
    },
    face(){triangles+=2;},
    strip(){triangles+=2;},
    shade(){triangles+=20;},
    glow(){triangles+=20;}
  };
  build(ctx);
  return {parts,lights,triangles};
}
const rods=(parts,test)=>parts.filter(part=>part.kind==='rod' && test(part));

test('a fan station carries flow and return headers behind its cabinets, flanged between units',()=>{
  for(const units of [1,3]){
    const {parts}=drawn(ctx=>utilityStation(ctx,2,-3,units));
    const along=rods(parts,({a,b,r})=>a[1]===b[1] && a[2]===b[2] && a[2]<-3.3 && Math.abs(r-.028)<1e-9);
    assert.equal(along.length,2);
    assert.deepEqual(along.map(({a})=>a[1]).sort(),[.47,.58]);
    for(const {a,b} of along){
      // Each header stays over the plinth, which is .48 a unit and a little more.
      assert.ok(Math.abs(a[0]+b[0]-4)<1e-9 && b[0]-a[0]>.4*units && b[0]-a[0]<.48*units+.114);
      assert.ok(a[2]-.028>-3-.374);
    }
    const flanges=rods(parts,({a,b,r})=>a[2]<-3.3 && Math.abs(r-.038)<1e-9 && b[0]-a[0]<.02);
    assert.equal(flanges.length,2*(units+1));
  }
});

test('a workshop has guard posts at its roller door, a condenser on the gable and four rainwater pipes',()=>{
  const {parts,lights}=drawn(ctx=>workshop(ctx,1,-2,1.6,1,.5,0x9e9e8c,0x435357));
  const front=-2+.5, eaves=apron+.5;
  const posts=rods(parts,({a,b,r})=>a[1]===apron && Math.abs(b[1]-apron-.13)<1e-9 && a[2]>front && r===.02);
  assert.equal(posts.length,2);
  // The posts flank the door, which is .53 of the width and off centre.
  assert.ok(posts.every(({a})=>Math.abs(Math.abs(a[0]-(1-1.6*.11))-1.6*.3)<1e-9));
  const pipes=rods(parts,({a,b})=>a[1]===apron && b[1]===eaves && a[0]===b[0] && a[2]===b[2]);
  assert.equal(pipes.length,4);
  assert.equal(new Set(pipes.map(({a})=>Math.sign(a[0]-1)+'/'+Math.sign(a[2]+2))).size,4);
  const condenser=parts.find(({kind,at,size})=>kind==='box' && at[0]>1.8 && size[1]===.18);
  assert.ok(condenser && condenser.at[0]-condenser.size[0]/2<1.8+.02 && condenser.at[1]-.09>apron);
  assert.ok(lights.length>=2);
});

test('a fabrication hall has a side door and a caged ladder to the eaves on its west gable',()=>{
  for(const [w,h,bays] of [[3.997,1.467,3],[1.103,1.046,1]]){
    const {parts,triangles}=drawn(ctx=>fabricationHall(ctx,0,0,w,h,bays));
    const west=-w/2;
    const rungs=parts.filter(({kind,at,size})=>kind==='box' && Math.abs(at[0]-west+.03)<1e-9 && size[2]===.12);
    assert.ok(rungs.length>=10);
    const heights=rungs.map(({at})=>at[1]).sort((a,b)=>a-b);
    assert.ok(heights[0]<apron+.1 && heights.at(-1)>apron+h-.15 && heights.at(-1)<apron+h);
    for(let i=1;i<heights.length;i++)assert.ok(Math.abs(heights[i]-heights[i-1]-.09)<1e-9);
    // The cage starts above head height and stands off the wall.
    const hoops=parts.filter(({kind,at,size})=>kind==='box' && Math.abs(at[0]-west+.1)<1e-9 && size[2]===.158);
    assert.ok(hoops.length>=4 && hoops.every(({at})=>at[1]>=apron+.3-1e-9 && at[1]<apron+h));
    const door=parts.find(({kind,at,size})=>kind==='box' && at[0]<west && size[1]===.4 && size[2]===.2);
    assert.ok(door && Math.abs(door.at[2]+.55)<1e-9 && door.at[2]+.1<-.2-.075);
    const pipes=rods(parts,({a,b,r})=>r===.02 && a[1]===apron && a[0]===b[0] && a[2]===b[2] && Math.abs(a[0])<w/2-.01);
    assert.equal(pipes.length,bays-1);
    assert.ok(triangles<16000);
  }
});

test('the gantry carries travel motors on all four trucks, a cable reel and a wind gauge',()=>{
  const {parts}=drawn(ctx=>travellingGantry(ctx,-2.04));
  const motors=parts.filter(({kind,size})=>kind==='box' && size[0]===.16 && size[1]===.11 && size[2]===.09);
  assert.equal(motors.length,4);
  assert.equal(new Set(motors.map(({at})=>Math.sign(at[0]+2.04)+'/'+Math.sign(at[2]))).size,4);
  // Each motor sits outboard of its rail, clear of the slip between the legs.
  assert.ok(motors.every(({at})=>Math.abs(at[2])>1.465+.1));
  const reel=rods(parts,({a,b,r})=>r===.13 && a[0]===b[0] && a[1]===b[1]);
  assert.equal(reel.length,1);
  assert.ok(reel[0].a[1]-.13>.415+.133/2, 'clear of the truck beam');
  const gauge=rods(parts,({a,b})=>a[0]===b[0] && a[2]===b[2] && b[1]>3.5);
  assert.equal(gauge.length,1);
});

test('a yard lamp has a base plate, a control box and a brace under its arm, on either hand',()=>{
  for(const direction of [-1,1]){
    const {parts,lights}=drawn(ctx=>yardLamp(ctx,1,2,direction));
    assert.equal(lights.length,1);
    const head=lights[0];
    assert.ok(Math.sign(head[3]-2)===direction);
    const brace=rods(parts,({a,b,r})=>r===.009)[0];
    assert.ok(brace && brace.a[1]<brace.b[1] && Math.sign(brace.b[2]-2)===direction && brace.b[1]<1.994);
    const box=parts.find(({kind,size})=>kind==='box' && size[1]===.13);
    assert.ok(box && Math.sign(box.at[2]-2)===-direction, 'away from the lit side');
  }
});

test('the portal crane has four bearing plates, two cable falls and an open curved hook below the block',()=>{
  const {parts,lights,triangles}=drawn(ctx=>portCrane(ctx,2,-3));
  const feet=parts.filter(({kind,at,size})=>kind==='box' && size[0]>.3 && at[1]<.28);
  assert.equal(new Set(feet.map(({at})=>Math.sign(at[0]-2)+'/'+Math.sign(at[2]+3))).size,4);
  const falls=rods(parts,({a,b})=>a[1]>3.8 && b[1]<1.6 && a[2]>-.2 && b[2]>-.2);
  assert.equal(falls.length,2);
  for(const {a,b} of falls) assert.ok(Math.abs(b[0]-2)<Math.abs(a[0]-2));
  const hook=rods(parts,({a,b})=>a[1]<1.31 && b[1]<1.31 && a[2]>-.3 && b[2]>-.3);
  assert.ok(hook.length>10 && hook.some(({a,b})=>b[1]>a[1]) && hook.some(({a,b})=>b[1]<a[1]));
  assert.ok(lights.some(([,x,y,z])=>x>2.2 && y>2 && z>-2.5));
  assert.ok(triangles<6400);
});

test('freight sheds repeat a lit canopy, landing plate and two bumpers across each frontage',()=>{
  for(const [w,h] of [[5.7,1.77],[9.93,1.22],[12.67,1.36]]){
    const {parts,lights,triangles}=drawn(ctx=>freightDepot(ctx,0,0,w,3.5,h));
    const bays=Math.round(w/1.51), front=1.75;
    assert.equal(lights.length,bays);
    for(const [,u,y,z] of lights){
      assert.ok(y>1 && y<h+.23 && z>front);
      const own=parts.filter(({kind,at})=>kind==='box' && Math.abs(at[0]-u)<w/(2*bays) && at[2]>front);
      assert.ok(own.some(({at,size})=>at[1]<.27 && size[0]>.6));
      const bumpers=own.filter(({at,size})=>at[1]<.4 && size[1]===.16);
      assert.equal(bumpers.length,2);
      assert.ok(bumpers[0].at[0]<u && bumpers[1].at[0]>u);
    }
    assert.ok(triangles<850*bays+650);
  }
});
