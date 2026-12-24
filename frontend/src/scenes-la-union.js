// A continuous, fictional section of the La Union coast, using the
// visual references for the pier, town, river mouth and pond district.
// Coordinates are local metres. The coast runs from north to south.
import {siteDetail} from './site-detail.js';
import landing from './batanes-works-landing.js';
import {localStreets} from './local-streets.js';
import * as THREE from 'three';
import {streetGlow} from './street-light.js';
import {sea, land, rounded, curved, shallows, finishGround, random} from './target-ground.js';
import {draft, P, hash} from './target-works.js';
import {paintMaterial} from './target-core.js';
import {lightsOf, lightMesh, bulk, fast} from './scenes-hainan.js';
import {fieldLeaves} from './scenes-blue.js';
import {woodland} from './airfield-foliage.js';
import {palmsOf} from './suburb-detail.js';
import {weatheredWorks} from './surface-finish.js';
import {sunElevation} from './geo.js';
import {tidalRiver, markEstuary} from './estuary.js';
import {farmBanks} from './lowland-farms.js';
import {buildTown} from './shore-town.js';
import {islandRelief, noise} from './island-relief.js';

const north = -3350, south = 3910, east = 4580;
const shore = [[1319,north],[1034,-2922],[849,-2560],[569,-2088],[352,-1581],[204,-1280],
  [-96,-885],[-216,-544],[-194,-257],[-128,59],[-269,355],[-404,701],[-453,1010],
  [-418,1252],[-335,1451],[-317,1787],[-414,2242],[-419,2370],[-465,2497]];
const estuary = [[-384,2513],[-326,2434],[-156,2403],[20,2435],[191,2534],[382,2664],
  [604,2771],[835,2809],[1100,2864],[1290,2966],[1509,3088],[1913,3111],[2082,3188],
  [2263,3372],[2462,3403],[2637,3309],[2742,3327],
  [2846,3403],[2932,3518],[3054,3531],[3144,3495],[3225,3482],[3309,3534],[3337,3611],
  [3373,3643],[3435,3655],[3509,3748],[3430,3682],[3368,3675],[3307,3633],[3288,3569],
  [3220,3524],[3153,3537],[3072,3580],[2921,3574],[2877,3548],[2806,3446],[2732,3398],[2671,3403],[2482,3482],
  [2238,3459],[2055,3281],[1887,3202],[1484,3197],[1263,3095],[1047,2991],[836,2940],
  [560,2898],[316,2801],[108,2682],[-51,2630],[-285,2634],[-466,2590]];
const strand = [[-405,2800],[-480,3200],[-532,3580],[-497,south]];
const coast = curved([...shore,...estuary,...strand],17);

// Read the same coastline the beach geometry follows. North of the
// estuary there is a single strand at every distance down the coast.
export function strandAt(z) {
  for (let i=1; i<coast.length; i++) {
    const [a,b]=coast[i-1], [x,y]=coast[i];
    if (z>=b && z<=y) return a+(x-a)*(z-b)/(y-b);
  }
  return z < north ? shore[0][0] : strand.at(-1)[0];
}

function lowlands(material) {
  const base = material.onBeforeCompile;
  material.customProgramCacheKey = () => 'wf-western-plain';
  material.onBeforeCompile = shader => {
    base(shader);
    shader.vertexShader = 'varying vec2 alluvium;\n'+shader.vertexShader.replace('wfCoast = coast;', 'wfCoast = coast; alluvium = position.xz;');
    shader.fragmentShader = 'varying vec2 alluvium;\n'+shader.fragmentShader.replace('/*wf-site-finish*/',`
      // Narrow holdings, broken hedges and bunds between blocks of
      // flooded rice. A whole group changes direction at a time.
      vec2 p = alluvium, tract = (p+34.*n4.gr)/vec2(565.,330.);
      vec4 farm = texture2D(wfGrainMap,(floor(tract)+.5)/256.,-7.);
      float a = .93 * (farm.x - .5) + .14;
      vec2 crop = mat2(cos(a),sin(a),-sin(a),cos(a)) * (p + 25. * n4.br + 3. * n3.ba);
      vec2 size = vec2(51.+67.*farm.y,24.+30.*farm.z);
      vec2 q = crop/size;
      q.x += floor(q.y)*.36;
      vec4 harvest = texture2D(wfGrainMap,(floor(q)+.5)/256.,-7.);
      vec2 rim = (.5-abs(fract(q)-.5))*size;
      float d = min(rim.x,rim.y);
      float edge = 1.-smoothstep(.2,1.3+wfPixel,d);
      vec3 wet = vec3(.066,.106,.093), dry = vec3(.228,.158,.097);
      vec3 parcel = mix(vec3(.037,.091,.031),dry,smoothstep(.31,.82,.29*farm.x+.71*harvest.r));
      parcel = mix(parcel,wet,smoothstep(.77,.92,harvest.b));
      float furrows = sin(crop.y*4.1)*.067*(1.-smoothstep(.2,1.,wfPixel));
      float canopy = smoothstep(.51,.76,.43*n4.g+.28*n3.a+.19*n2.g+.10*n1.r);
      float hedge = (1.-smoothstep(.6,3.5+wfPixel,d))*canopy;
      parcel *= .68 + .18*n2.y + .24*harvest.g + furrows + .07*n1.b + .23*n3.a;
      parcel = mix(parcel, vec3(.019,.055,.017),max(hedge,.37*canopy));
      parcel = mix(parcel,vec3(.077,.075,.041),edge*(1.-smoothstep(2.,17.,wfPixel)));
      float clear = smoothstep(.34,.74,.6*n4.a+.19*farm.g+.21*n3.x);
      float margin = min(4580.-p.x,min(p.y+3350.,3910.-p.y));
      float low = (1.-smoothstep(2160.,3420.,p.x))*smoothstep(16.,296.,margin);
      float inland = smoothstep(-443.,-156.,p.x)*smoothstep(2284.,2428.,p.y);
      float belt = 1.-smoothstep(653.,1263.,p.x);
      float orchard = smoothstep(.42,.71,.52*n4.r+.48*n3.g);
      col = mix(col,parcel,low*clear*(1.-.4*belt*orchard)*(1.-smoothstep(.03,.2,shoreV.x)));
      col *= 1.-.22*belt*orchard*(1.-shoreV.x);
      vec3 bank = mix(vec3(.038,.066,.031),vec3(.169,.114,.071),
        smoothstep(.29,.74,shoreV.x+.22*(n2.b-.5)));
      col = mix(col,bank*(.55+.41*n2.g+.38*n1.b),inland*smoothstep(.01,.17,shoreV.x));
    `);
  };
}

function waters(group) {
  sea(group,7200,0x103c53,{wind:{from:285,speed:5.6},swell:{from:294,height:.86,length:76}});
  const outline = [...coast,[east,south],[east,north]];
  // The three cut faces are inland. Extend their chart well beyond
  // the edge of the visible mesh. The river mouth stays open to sea.
  const chartPoints = [[1920,north-2600],...coast,[-1130,south+3200],
    [east+4700,south+3200],[east+4700,north-2600]];
  land(group,outline,{finish:lowlands,kind:'scrub',color:0x52673b,h:3.02,edge:'beach',
    mainland:true,chartPoints,spacing:8});
  land(group,rounded([[-355,2481],[-225,2440],[-91,2468],[-184,2510],[-325,2522]],7),
    {h:1.42,kind:'sand',color:0xcabc98,edge:'beach'});
  shallows(group,-492,2541,471,322,undefined,undefined,{depth:4.2,reef:false});
  shallows(group,141,2555,628,244,undefined,undefined,{depth:3.8,reef:false});
  tidalRiver(group,[[-823,2471],[-399,2556],[-239,2585],[-20,2539],[152,2592],[388,2746],
    [622,2848],[905,2874],[1129,2948],[1495,3143],[1866,3153],[2066,3239],[2253,3426],
    [2467,3446],[2683,3349],[2818,3425],[2926,3544],[3076,3552],[3213,3503],[3287,3541],
    [3356,3649],[3433,3666],[3504,3749]],106,4.7);
  finishGround(group,7410);
  markEstuary(group.userData.ground);
  group.userData.ground.cutSides = [false,true,true,true];
  group.userData.ground.coastReach = 1870;
  return outline;
}

// The foothills are close to the sea here. The broad east ridge is
// broken by a smaller line of wooded knolls and the valley between.
function hills(ctx) {
  const rims = [
    [[2525,-2887],[3046,-3257],[3919,-3281],[4284,-3006],[4508,-2237],[4265,-1673],
      [4457,-1298],[4376,-927],[4537,272],[4212,687],[4361,1218],[4528,1548],[4322,2129],
      [4503,2701],[4277,3290],[3897,3581],[3531,3319],[3344,3147],[3108,2717],[2771,2317],[2988,1528],[2771,1142],
      [2586,835],[2639,306],[2520,-32],[2914,-702],[2756,-1184],[2486,-1837],[2656,-2339]],
    [[1734,2211],[1409,2021],[1564,1523],[1403,1146],[1525,901],[1741,788],[1861,1263],
      [2086,1681],[2072,2261],[1863,2648],[1736,2468]],
  ];
  for (const [i,ring] of rims.entries()) {
    const terrain = islandRelief(rounded(ring,9),{step:i?11:16,base:3.1,scale:.58,clear:[],
      height(x,z,a,b) {
        const spine = i ? 1740 - Math.cos(z/508)*119 : 3440 - 218*Math.sin(z/931) + 145*Math.sin(z/321);
        const along = z + .39*Math.abs(x-spine) + 81*b;
        const shoulder = .67+.28*Math.cos(along/315)+.13*Math.sin(along/123);
        const d = (x-spine) / (i?391:1012);
        const ramp = THREE.MathUtils.smoothstep(east-x,20,1260);
        return ramp*Math.max(0,(i?125:382)*Math.exp(-d*d)*(.83*shoulder+.24+.45*a+.19*b)+16+7*b);
      }});
    ctx.group.add(terrain);
    const {index,attributes:{position,normal}} = terrain.geometry;
    for (let j=0; j<index.count; j+=3) {
      const v = index.getX(j);
      if (normal.getY(v)<.76 || position.getY(v)<5 || hash(j,i)>.49) continue;
      const x = position.getX(v), z = position.getZ(v);
      const f = noise(x,z,134)+.48*noise(z,x,53);
      if (f < -.32) continue;
      const u = index.getX(j+1), w = index.getX(j+2);
      const b = .67*hash(v,73), c = (1-b)*hash(v,74);
      const sample = getter => position[getter](v)*(1-b-c)+position[getter](u)*b+position[getter](w)*c;
      const r = 5.8+4.1*hash(j,231);
      ctx.upland.push([sample('getX'),sample('getY')-.16*r,sample('getZ'),r]);
    }
  }
}

// The inner banks are shadowed by intermittent gallery forest. The
// outside of a bend is steeper. Clumps follow the actual waterline,
// stop at the bridge and thin out at the sandy mouth.
function riverWoods({d,trees,group,rnd}) {
  const {heightAt,chart} = group.userData.ground;
  const bank = curved(estuary,5.4);
  for (let i=1;i<bank.length;i++) {
    const [a,b]=bank[i-1], [x,z]=bank[i];
    if (x< -289 || (x<370 && z<2578)) continue;
    const run = Math.hypot(x-a,z-b), nx=(z-b)/run, nz=(a-x)/run;
    const tone = noise(x,z,146) + .6*noise(z,x,67);
    const breadth = (x>2400?43:22)+tone*25;
    for (let j=0; j<6; j++) {
      if (rnd()<.22-.37*tone || j*7>breadth) continue;
      const dist = 6.2+j*6.7+5.8*rnd(), along=run*rnd();
      const px=x+dist*nx+along*nz, pz=z+dist*nz-along*nx;
      if (d.taken(px,pz,4) || chart.at(px,pz).shore> -1.) continue;
      const y=heightAt(px,pz);
      if (y<.5) continue;
      const r=3.3+4.2*rnd()+.4*j;
      trees.push([px,y-.14*r,pz,r]);
    }
  }
}

export function buildCoastTown(place, world) {
  const group = new THREE.Group(), d = draft(), batch = bulk(1 << 17), night = {value:0};
  group.name = place.key;
  waters(group);
  const ctx = {routes:localStreets(),group,d,blocks:fast(d,batch),elevation:3.02,night,lights:lightsOf(),rnd:random(place.key),
    trees:[],upland:[],palms:[],shore:strandAt};
  ctx.ponds = farmBanks(ctx);
  hills(ctx);
  const city = buildTown(ctx);
  // Follow the two rows of seven canopies constructed by shore-town's boardwalk.
  const z = -960, yaw = Math.atan((strandAt(z+45)-strandAt(z-45))/90);
  const bays = [];
  for (const side of [-1,1]) for (let i=0;i<7;i++) {
    const u = 45*side-22+i*7.3;
    bays.push([strandAt(z)+u*Math.sin(yaw),ctx.elevation,z+u*Math.cos(yaw),yaw]);
  }
  siteDetail(group,'Fish landing stalls',landing,bays);
  riverWoods(ctx);
  const kit = weatheredWorks();
  d.build(group,ctx.elevation,kit);
  if (batch.count) {
    const layer = batch.mesh('coastal streets');
    layer.position.y = ctx.elevation;
    layer.material = kit;
    group.add(layer);
  }
  const leaves = fieldLeaves(paintMaterial({roughness:.9,side:THREE.DoubleSide}));
  woodland(group,[ctx.trees],leaves,true,true,3450);
  woodland(group,[ctx.upland],leaves,false,true,4250);
  palmsOf(group,ctx.palms,leaves);
  const spill = streetGlow(group,ctx.lights,night,ctx.elevation,{scale:1.23});
  const lighting = lightMesh(ctx.lights,night);
  lighting.position.y = ctx.elevation;
  group.add(lighting);
  const epoch = world?.epoch && Date.parse(world.epoch);
  const activity = ctx.routes.build(group);
  function animate(t,observed) {
    activity.update(t,observed);
    group.userData.animate(t);
    const angle = epoch ? sunElevation(place.lat, place.lon, epoch+t*1000) : 38;
    night.value = 1-THREE.MathUtils.smoothstep(angle,-6,3);
    spill.prepare();
  }
  animate(0);
  return {group,extent:place.extent_m,evidence:[],hulls:[],animate,dispose() {
    city.dispose();
    activity.dispose();
    spill.dispose();
    group.traverse(o => {
      if (o.isInstancedMesh) o.dispose();
      if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose();
      if (o.material?.isShaderMaterial) o.material.dispose();
    });
  }};
}
