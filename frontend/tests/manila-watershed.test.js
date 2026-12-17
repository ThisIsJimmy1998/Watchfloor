import test from 'node:test';
import assert from 'node:assert/strict';
import {mesa,quezon,countriesInView} from '../src/country-places.js';
import {northWays,basinSurface,waterLevel} from '../src/manila-watershed.js';
import {streetPlan} from '../src/quezon-plan.js';
import {toGeo} from '../src/world-frame.js';
import {world} from './helpers.js';

const elevation=3.02;
const plan=streetPlan(mesa.box,8);
const {geometry,sample}=basinSurface(plan,elevation);

test('the reservoir is level, bounded by rising forest and excluded from housing',()=>{
  let wet=0,high=0;
  const {position,normal,water}=geometry.attributes;
  for(let i=0;i<position.count;i++) {
    const x=position.getX(i),z=position.getZ(i),y=position.getY(i);
    if (water.getX(i)>.01) {
      wet++;
      assert.ok(Math.abs(y-waterLevel-elevation)<.001);
      assert.equal(plan.read(x,z),6);
      assert.ok(Math.abs(sample(x,z).height-y)<.001);
    }
    if(y>145) high++;
    assert.ok(normal.getY(i)>=0);
  }
  assert.ok(wet>2500 && high>1000);
  assert.ok(geometry.index.count/3>70000);
  assert.ok(sample(2570,-7770).wet>.99);
  assert.equal(sample(2570,-6650).wet,0);
});

test('the northern avenues meet the city and avoid the steep woodland',()=>{
  assert.equal(mesa.box[3],quezon.box[1]);
  const at=toGeo(mesa,3075,-9205);
  const district=countriesInView(world,{at,free:at});
  assert.ok(district.includes(mesa) && district.includes(quezon));
  for(const way of northWays) for(let i=1;i<way.length;i++) {
    const [x,z]=way[i-1],[u,v]=way[i];
    const d=Math.hypot(u-x,v-z);
    for(let j=0;j<d;j+=10) for(const edge of [-16,0,16]) {
      const px=x+((u-x)*j+(v-z)*edge)/d;
      const pz=z+((v-z)*j-(u-x)*edge)/d;
      assert.equal(sample(px,pz).height,elevation);
    }
  }
});
