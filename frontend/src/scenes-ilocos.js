// One continuous Ilocos landscape, from the mangroves at the coast
// up the broad valley to the narrow mountain river in the southeast.
import {localStreets} from './local-streets.js';
import * as THREE from 'three';
import {streetGlow} from './street-light.js';
import {land, sea, finishGround, channel, shallows, random} from './target-ground.js';
import {valleyTown} from './ilocos-town.js';
import {draft, hash} from './target-works.js';
import {lightsOf, lightMesh, bulk, fast} from './scenes-hainan.js';
import {paintMaterial} from './target-core.js';
import {weatheredWorks} from './surface-finish.js';
import {woodland} from './airfield-foliage.js';
import {fieldLeaves} from './scenes-blue.js';
import {sunElevation} from './geo.js';
import {shoals} from './ilocos-bed.js';
import {markEstuary} from './estuary.js';
import {note} from './target-water.js';
import {plain, bars, chartPoints} from './ilocos-coast.js';
import {mountains, gravel, farmlands} from './ilocos-relief.js';

function coast(group) {
  sea(group,16400,0x144755,{wind:{from:262,speed:4.1},swell:{from:256,length:87,height:.92}});
  land(group,plain,{kind:'scrub',h:3.02,edge:'beach',mainland:true,chartPoints,
    color:0x51623c,spacing:12,finish:farmlands});
  for (const [i,ring] of bars.entries()) {
    const planted=i===0 || i===2 || i===3;
    land(group,ring,{kind:planted?'scrub':'sand',color:planted?0x637347:0xc2ac93,
      h:planted?3.02:.94+.7*hash(i,238),edge:'beach',surf:.17,spacing:8,
      finish:planted?farmlands:gravel});
  }
  // A broad, pale plume of fine sand reaches out to the shelf. The
  // water between the bars is deep blue-green in the faster reaches.
  shallows(group,-2184,204,4312,3014,undefined,undefined,{depth:4.8,reef:false});
  const threads = [
    [[-4895,-192],[-3110,-83],[-2242,-222],[-1340,-472],[-471,-830],[581,-1263],[1587,-1863],[2194,-2088],
      [3172,-2860],[3881,-3101],[4853,-3309],[5550,-3394],[6074,-3336],[6694,-3882],[6901,-4721],
      [7416,-5067],[8279,-4935],[9056,-4646],[9546,-4453],[9448,-3963],[9174,-3298],[9556,-2921]],
    [[-4571,703],[-1635,524],[-816,209],[28,-174],[870,-532],[1541,-694],[2114,-1471],[2364,-2251]],
    [[-2213,1429],[290,1318],[959,1037],[953,707],[1097,272],[1451,-221],[1899,-472],[2390,-859],
      [2851,-1564],[3148,-2258],[3605,-2815],[4335,-3369]],
    [[-3568,-2009],[-2598,-1771],[-1719,-1689],[-1003,-1817],[-482,-1862],[217,-2281],
      [688,-2543],[1432,-2513],[2073,-2741],[2701,-3537],[3768,-3745],[4516,-3595]],
  ];
  for (const [i,path] of threads.entries()) {
    channel(group,path,i?141:243,i?2.9:5.7);
    for(let j=1;j<path.length;j++) {
      const [x,z]=path[j], [a,b]=path[j-1];
      note(group,{type:'plume',x,z,heading:Math.atan2(a-x,z-b)*180/Math.PI,
        width:i?343:577,length:Math.max(980,2.46*Math.hypot(x-a,z-b)),
        strength:x<1000?.65:.77});
    }
  }
  for(const [x,z] of [[9831,-2960],[11063,-2961],[11403,-2282],[10639,-1366],[11307,-728],
    [12169,-179],[12059,668],[11719,1539],[12326,2196],[12682,2973],[12616,3680],[13039,4600],[13494,5524]])
    note(group,{type:'plume',x,z,heading:284,width:1002,length:1884,strength:1.03});
  finishGround(group,16180);
  const ground=group.userData.ground;
  markEstuary(ground,2);
  ground.cutSides=[false,true,true,true];
  ground.coastReach=3270;
}

function copses(ctx) {
  const {group,woods,rnd}=ctx;
  const {chart}=group.userData.ground;
  for (const index of [0,2,3]) {
    const l=group.userData.ground.lands[index+1], [x0,z0,x1,z1]=l.shape.bounds;
    for(let i=0;i<14500;i++) {
      const x=x0+rnd()*(x1-x0), z=z0+rnd()*(z1-z0);
      if (chart.at(x,z).shore>-45 || l.heightAt(x,z)<2.6) continue;
      const f=Math.sin(.018*x+.013*z)+.48*Math.cos(.028*z)-Math.sin(.008*x);
      if (f<(index===0?-.61:.47)) continue;
      const r=4.7+4.8*rnd();
      woods.push([x,3.02-.17*r,z,r]);
    }
  }
}

export function buildValley(place, world) {
  const group=new THREE.Group(), d=draft(), batch=bulk(1<<16), night={value:0};
  group.name=place.key;
  const ctx={routes:localStreets(),group,d,blocks:fast(d,batch),elevation:3.02,lights:lightsOf(),night,
    rnd:random(place.key),woods:[],trees:[]};
  coast(group);
  shoals(group);
  mountains(ctx);
  copses(ctx);
  const town=valleyTown(ctx);
  const finish=weatheredWorks();
  d.build(group,ctx.elevation,finish);
  if (batch.count) {
    const roads=batch.mesh('valley roads');
    roads.material=finish;
    roads.position.y=ctx.elevation;
    group.add(roads);
  }
  const leaves=fieldLeaves(paintMaterial({side:THREE.DoubleSide,roughness:.9}));
  woodland(group,[ctx.woods],leaves,false,true,5770);
  woodland(group,[ctx.trees],leaves,true,true,4180);
  const spill=streetGlow(group,ctx.lights,night,ctx.elevation,{scale:1.27});
  if (ctx.lights.lamps.length) {
    const bulbs=lightMesh(ctx.lights,night);
    bulbs.position.y=ctx.elevation;
    group.add(bulbs);
  }
  const epoch=world?.epoch && Date.parse(world.epoch);
  const activity = ctx.routes.build(group);
  function animate(t,observed) {
    activity.update(t,observed);
    group.userData.animate(t);
    const angle=epoch?sunElevation(place.lat,place.lon,epoch+1000*t):37;
    night.value=1-THREE.MathUtils.smoothstep(angle,-6,3);
    spill.prepare();
  }
  animate(0);
  return {group,extent:place.extent_m,animate,evidence:[],hulls:[],dispose() {
    town.dispose();
    activity.dispose();
    spill.dispose();
    group.traverse(o=>{
      if (o.isInstancedMesh) o.dispose();
      if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose();
      if (o.material?.isShaderMaterial) o.material.dispose();
    });
  }};
}
