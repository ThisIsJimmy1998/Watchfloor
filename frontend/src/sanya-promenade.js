// Public frontage of the fictional island terminal. The narrow resort
// gardens, pergolas and fountain follow the finishes in the Hainan
// shoreline photographs. Their placement is original to this scene.
import * as THREE from 'three';
import {pools,fountainWater} from './sanya-fountain.js';
import {hash,P,paint} from './target-works.js';
import {ISLAND_RISE,islandHalfWidth} from './sanya-quays.js';
import {footpath} from './town-life.js';

const paving=paint(0xcac1af), kerb=paint(0xc0b29f), brick=paint(0xb18e73);
const mahogany=paint(0x96553c,P.timber), dark=paint(0x54372a,P.timber);
const stone=paint(0x363a39,P.rockDark), rim=paint(0x8c8983,P.rock);
const grass=[paint(0x658053,P.lawn),paint(0x65774a,P.lawn),paint(0x637153,P.lawn)];
const sides=[-1,1];
const ground=3.02+ISLAND_RISE;

function turned(profile) {
  const points=profile.map(([r,h])=>new THREE.Vector2(r,h));
  return new THREE.LatheGeometry(points,14).toNonIndexed();
}
const bowl=turned([[.47,0],[.42,.09],[.29,.13],[.18,.36],
  [.18,.46],[.46,.63],[.69,.8],[.73,.89],[.63,.91],[.53,.78]]);
const trumpet=turned([[.44,0],[.33,.08],[.22,.35],[.15,1.11],
  [.17,1.29],[.23,1.48],[.34,1.71],[.58,1.91],[.58,1.95],[.52,1.96],[.48,1.88]]);

function fountain(d) {
  // Black stone reflecting pools on two levels, each with its own lip.
  for (const [x,w,h] of pools) {
    d.box(x,0,w,13.28,h,stone,.116);
    for (const s of sides) {
      d.box(x+s*(w/2-.08),0,.16,13.23,.081,rim,h+.09);
      d.box(x,s*6.56,w,.16,.081,rim,h+.09);
    }
    for (const s of sides) for (const i of [-1,0,1]) {
      const high=x<0, px=x+s*(high ? 2.01 : 2.35), pz=i*4.16;
      const material=high ? P.steel : brick;
      d.box(px,pz,1.26,1.26,.11,stone,h+.12);
      d.box(px,pz,1.01,1.01,.19,material,h+.22);
      d.put(high ? trumpet : bowl,material,px,h+.4,pz,1,1,1);
      d.pole(px,pz,.114,.196,P.cream,h+(high ? 2.3 : 1.23));
      d.bulb(px,pz,'pool',.69,h+(high ? 2.58 : 1.51));
    }
  }
  for (const z of [-5.2,-1.74,1.74,5.2]) {
    d.bulb(-.54,z,'pool',.68,.64);
  }
}

function bench(d,x,z,yaw) {
  d.in(x,z,yaw,()=>{
    for (const u of sides) {
      d.box(u*.94,0,.17,.61,.38,P.joint,.12);
      d.box(u*.94,-.24,.067,.073,.78,P.dark,.23);
    }
    for (const v of [-.22,0,.22]) d.box(0,v,2.53,.19,.089,P.timber,.48);
    d.box(0,-.28,2.53,.114,.36,mahogany,.71);
  });
}

function laneway(d,x,z,side,height=6.51) {
  d.box(x,z,.41,.46,.54,P.dark,.06);
  d.pole(x,z,.091,height-.48,P.steel,.56);
  d.box(x,z+.62*side,.14,1.49,.13,P.steel,height-.03);
  d.box(x,z+1.53*side,.38,.86,.18,P.dark,height-.08);
  d.box(x,z+1.53*side,.29,.65,.06,P.cream,height-.129);
  d.bulb(x,z+1.53*side,'warm',1.28,height-.154);
}

function gazebo(d,x,z) {
  d.in(x,z,0,()=>{
    d.box(0,0,10,6,.19,kerb);
    for(const u of [-4.53,-1.6,1.6,4.53]) for (const v of sides) {
      d.box(u,v*2.65,.21,.21,3.12,mahogany,.19);
      d.box(u,v*2.65,.32,.31,.43,dark,.19);
    }
    for(const v of sides) {
      d.box(0,v*2.65,10.3,.29,.34,mahogany,3.15);
      d.box(0,v*2.4,1.07,.24,.14,P.cream,2.99);
      d.bulb(0,v*2.42,'warm',.9,2.95);
    }
    d.taper(0,0,11.49,7.55,1.69,P.roofGreen,3.38,0,.39,.012);
    d.box(0,0,4.84,.29,.25,P.dark,5.044);
    for(const s of sides) bench(d,s*2.95,-2.14,0);
  });
}

// Vigorous flowering vines spill over a slatted timber walkway.
function trellis(d,flower,x,z) {
  const half=13.6;
  for (const side of sides) {
    const v=z+side*2.46;
    for (let i=-3;i<=3;i++) {
      const u=x+4.35*i;
      d.box(u,v,.37,.37,.52,dark,.11);
      d.box(u,v,.24,.23,3.12,mahogany,.25);
      d.box(u,v,.48,.41,.16,dark,2.97);
      if (i%2) continue;
      d.box(u,v,.62,.63,.54,P.cream,.11);
      d.box(u,v,.66,.67,.074,kerb,.647);
      d.bulb(u,v-side*.23,'warm',.84,2.78);
      flower(u,v,.71,.47,1.39);
    }
    d.box(x,v,2*half,.23,.41,mahogany,3.06);
    for (let i=0;i<12;i++) flower(x-12.17+i*2.21,v,3.34,1.53,.47+.47*hash(i,x));
  }
  for (let i=-14;i<=14;i++) d.box(x+.923*i,z,.16,6.43,.21,
    i%4 ? P.timber : dark,3.36);
}

// The hotel wings have metal balcony rails, white screen walls,
// fascia bands and a set-back group of mechanical rooms on the roof.
export function balconyDetails(d,floors,tall,seed) {
  for (const s of sides) {
    for (let i=1;i<floors;i++) {
      const y=i*3.23+.41;
      d.box(0,s*12.07,59.35,.084,.87,P.glass,y);
      d.box(0,s*12.07,59.47,.135,.091,P.steel,y+.87);
      d.box(0,s*12.07,59.47,.143,.075,P.kerb,y+.04);
      for (const k of [-4,-2,2,4]) {
        const x=5.23*(k+.5);
        d.box(x,s*11.85,4.64,1.47,2.55,P.wall,y);
        d.box(x,s*12.54,4.25,.21,1.37,P.glass,y+.59);
        d.box(x,s*12.64,.09,.086,1.47,P.cream,y+.56);
        d.box(x,s*12.65,4.38,.161,.116,P.white,y+.47);
      }
    }
    d.box(0,s*11.58,61.3,.38,.89,P.cream,tall-.4);
    d.box(0,s*11.58,61.9,.64,.15,P.fresh,tall+.46);
    for (let i=-4;i<=4;i++) {
      const x=6.86*i;
      d.box(x,s*11.78,.42,.62,3.1,P.kerb,.1);
      d.box(x,s*11.65,6.91,.13,.109,P.cream,2.45);
    }
  }
  for (let i=-3;i<=3;i++) {
    const x=i*4.21;
    d.box(x,-6.39,2.63,3.31,1.63,i%3===seed%3 ? P.steel : P.cream,tall+.08);
    d.spot(x,-6.39,1.07,P.dark,tall+1.724);
    d.spot(x,-6.39,.28,P.steel,tall+1.731);
  }
  for (const side of sides) for (let i=0;i<4;i++) {
    const x=side*(9.77+i*4.31);
    d.box(x,12,3.98,1.76,1.17,mahogany,.06);
    d.box(x,12,4.02,1.89,.23,kerb,1.08);
  }
}

// All coordinates passed in are island-local. Only the returned live
// instances and walks use site coordinates, including the raised datum.
export function promenade(d,length,palm,yaw) {
  const parked=[], beds=[], walks=[];
  const flower=(x,z,y,r,h)=>beds.push([...d.where(x,z),ground+y,r,h]);
  function walk(points,count,seed,loop=false,height=.117) {
    walks.push(footpath(points.map(p=>d.where(...p)),{
      height:ground+height,seed,count,loop,radius:2.08,width:1.51,
      variants:[0,1,2,3,4,5],shirts:[0xf4ecdf,0xf6e4b9,0xcbe0e4,0xf4ceb8],
    }));
  }
  function park(x,z,angle,seed,h) {
    const [u,v]=d.where(x,z), [a,b]=d.where(x+1,z);
    parked.push([u,v,Math.atan2(v-b,a-u)+angle+.061*(hash(seed,28)-.5),
      hash(seed,71),hash(seed,53),hash(seed,83),h]);
    d.plate(x,z,4.36,1.72,P.patch,h+.008,angle);
  }
  function planter(x,z,l,w,seed) {
    d.box(x,z,l,w,.39,kerb,.095);
    d.plate(x,z,l-.29,w-.28,P.earth,.491);
    const n=Math.max(1,Math.floor(l/1.58));
    for (let i=0;i<n;i++) flower(x+l*((i+.5)/n-.5),z,.487,.93+.41*hash(i,seed),.54+.61*hash(seed,i));
  }
  function walkLight(x,z) {
    d.box(x,z,.25,.25,.77,P.dark,.079);
    d.box(x,z,.26,.26,.23,P.white,.84);
    d.box(x,z,.31,.31,.073,P.rockDark,1.07);
    d.bulb(x,z,'warm',.77,.95);
  }
  function court(x,z,l,w) {
    d.plate(x,z,l,w,paving,.11);
    for (const s of sides) {
      d.plate(x+s*(l/2-.97),z,.39,w-1.64,brick,.121);
      d.plate(x,z+s*(w/2-.97),l-1.64,.39,brick,.121);
    }
    // Wide tile borders between the warm stone squares.
    for (let u=x-l/2+4;u<x+l/2-2;u+=4)
      d.plate(u,z,.044,w-2.45,kerb,.119);
    for (let v=z-w/2+4;v<z+w/2-2;v+=4)
      d.plate(x,v,l-2.47,.043,kerb,.119);
  }

  // A shaded meeting place beside the turning circle with space
  // between the planted beds and the waterside walk.
  court(36,53,56,38);
  d.in(36,53,0,()=>fountain(d));
  for (const side of sides) {
    for (const x of [16,56]) {
      planter(x,53+side*13.94,9.11,1.87,x+side);
      bench(d,x,53+side*11.82,side<0 ? 0 : Math.PI);
    }
    for (const x of [26.5,45.5]) walkLight(x,53+side*11.82);
    gazebo(d,36,53+side*14.1);
  }
  walk([[18,43.3],[54,43.3],[54,62.7],[18,62.7]],9,279,true);
  for (const x of [13,23,50,60]) for (const v of [36,70]) palm(x,v);
  for (const z of [36,51,67]) {
    d.plate(72,z,11.6,13.95,grass[(z+1)%3],.077);
    for (const u of [69,75]) palm(u,z);
  }

  // The entrance garden sits on the city-facing side. Openings in
  // the hedge give access to the pergola from both square and hotel.
  court(60,-53,93,22);
  for (const x of [34,78]) {
    trellis(d,flower,x,-53);
    planter(x,-43.88,16.5,1.51,x);
    planter(x,-62.05,16.5,1.51,x+19);
    for (const k of [-1,1]) {
      bench(d,x+k*5.23,-59.92,0);
      bench(d,x+k*5.23,-46.15,Math.PI);
      walkLight(x+k*12.11,-44.58);
      walkLight(x+k*12.11,-61.09);
    }
  }
  for (const [x,z,l,w] of [[57,-29,91,21],[88,-83,41,31],[42,-72,36,10]]) {
    d.plate(x,z,l,w,grass[x%3],.084);
    d.plate(x,z,l-1.1,2.71,kerb,.102);
    const n=Math.round(l/8.8);
    for(let i=0;i<n;i++) for (const side of sides) {
      const u=x+l*((i+.5)/n-.5), v=z+side*(.24+.13*hash(i,side))*w;
      palm(u,v);
      flower(u+2.43,v,.088,1.62,1.45);
    }
  }
  walk([[17,-52.98],[104,-52.98]],8,281);
  // Join both court walks to the hotel frontage.
  d.plate(112,-54.62,15,9,paving,.11);

  // The arcade follows the hotel entrances. Raised beds and lamps
  // are paired either side of open bays for passengers and taxis.
  const first=.12*length, gap=.075*length;
  const frontage=first+gap*2.5;
  d.plate(frontage,-57.15,gap*5+64,8.47,paving,.11);
  for (const side of sides) {
    d.plate(frontage,-57.15+side*3.83,gap*5+64,.2,brick,.129);
    d.plate(frontage,-57.15+side*1.73,gap*5+64,.13,kerb,.128);
  }
  for (let u=first-32;u<first+gap*5+32;u+=2.34)
    d.plate(u,-57.15,.027,8.47,kerb,.127);
  for (let i=0;i<6;i++) {
    const x=first+i*gap;
    d.plate(x,-63,58.93,6.08,paving,.108);
    for (const side of sides) {
      d.plate(x+20.4*side,-60.9,16.28,.21,brick,.122);
      planter(x+20.4*side,-54.31,12.29,1.46,i+31*side);
      for (let j=0;j<4;j++) {
        const u=x+side*(9.77+j*4.31);
        for (const k of sides) flower(u+1.04*k,-67,1.29,1.39,.68+.42*hash(j+i,3));
      }
      palm(x+side*29.07,-61.88);
      walkLight(x+11.6*side,-54.12);
    }
    if (i===5) continue;
    const passage=x+gap/2;
    d.plate(passage,-83,gap-63.8,43.7,paving,.087);
    trellis(d,flower,passage,-57.15);
    for (const s of sides) {
      planter(passage,-73.4+s*4.61,11.2,1.91,i+s*15);
      for (const k of sides) palm(passage+10.5*k,-80+s*14.07);
      walkLight(passage+9.32*s,-82.92);
    }
    gazebo(d,passage,-95.9);
  }
  walk([[121,-57],[first+5*gap+24,-57]],29,283);
  for (let u=119;u<first+gap*5+18;u+=39) {
    d.plate(u,-34,36.67,9.55,grass[Math.round(u)%3],.068);
    d.plate(u,-34,36.69,2.12,kerb,.086);
  }
  const hall=.30*length;
  for (let i=-2;i<=2;i++) {
    const centre=hall+78*i;
    d.carPark(centre,-46,12,1,{fill:0});
    for (let j=0;j<12;j++) {
      const seed=i*47+j;
      if (hash(seed,44)<.58) park(centre+(j-5.5)*2.6,-46,
        hash(seed,11)>.33 ? Math.PI/2 : -Math.PI/2,seed,.05);
    }
    if (!i) continue;
    for (let j=-1;j<=1;j++)
      park(hall+i*45+j*7,9,i<0 ? 0 : Math.PI,i*73+j,.02);
  }
  for (let i=0;i<26;i++) {
    const x=(.066+i*.017)*length;
    if (i%3) park(x,-22,i%2 ? 0 : Math.PI,i*31,.018);
  }
  // Drop-off plaza behind the ferry hall. The centre walk aligns
  // with a row of shaded benches beside the planted bays.
  court(577,50,113,83);
  for (const x of [537,565,593,618]) {
    for (const z of [25,74]) {
      d.plate(x,z,21.31,21.82,grass[x%3],.123);
      d.plate(x,z,21.54,3.15,paving,.142);
      for (const s of sides) {
        for (const k of sides) palm(x+6.9*k,z+6.14*s);
        planter(x,z+s*7.38,7.28,1.36,x+s);
      }
    }
    gazebo(d,x,41);
    for (const v of [51.91,56.3]) {
      planter(x,v,12.75,1.34,x+v);
      for (const s of sides) walkLight(x+8.92*s,v);
    }
  }
  walk([[525,47],[627,47]],8,292);
  walk([[526,60],[627,60]],6,293);

  // Warm-cutoff housings along the arrival road and the through lane.
  for (let i=0;i<14;i++) {
    const x=104+i*35.32;
    const z=x<length*.14 ? 8.45-21.45*(x-30)/(.14*length-30) : -13;
    if (Math.abs(x-hall+154)>9 && Math.abs(x-hall-143)>9) laneway(d,x,z+7.21,-1);
  }
  for (const v of [12.2,109.4]) for (let i=-3;i<=3;i++) {
    const x=hall+i*38;
    if (v>19 && i===1) continue;
    laneway(d,x,v,v<19 ? 1 : -1,6.1);
  }
  for (const x of [636,664]) laneway(d,x,103-6.62,1);
  for (let i=0;i<12;i++) laneway(d,714+i*38,40.19,-1);
  edgeWalks(d,length,palm,walk);
  return {parked,beds,walks,water:fountainWater(d.where(36,53),yaw,ground)};
}

// Keep a public waterside path behind the hotel frontage. The gallery
// and ferry gates interrupt the rail. Each path ends on hard ground,
// before the marina steps or the freight handling space on the quay.
function edgeWalks(d,length,palm,walk) {
  function segment(path,seed) {
    for (let i=1;i<path.length;i++) {
      const [x,z,a,b]=path[i-1], [u,v,c,e]=path[i];
      const span=Math.hypot(c-a,e-b);
      const n=Math.ceil(span/3.64);
      d.run(x,z,u,v,4.62,0,kerb,.145);
      d.run(a,b,c,e,.43,.37,P.rock,.031);
      d.run(a,b,c,e,.09,.071,P.steel,.74);
      d.run(a,b,c,e,.17,.114,mahogany,1.11);
      for (let k=0;k<n;k++) {
        const px=a+(c-a)*k/n,pz=b+(e-b)*k/n;
        if (k%9!==0) d.box(px,pz,.116,.116,.74,P.steel,.38);
        else {
          d.box(px,pz,.47,.47,.97,P.rockLight,.36);
          d.box(px,pz,.42,.42,.32,P.cream,1.33);
          d.box(px,pz,.49,.49,.09,P.dark,1.65);
          d.bulb(px,pz,'warm',1.08,1.73);
        }
      }
      d.spot(x,z,2.28,kerb,.144);
    }
    const [, ,u,v]=path.at(-1);
    d.box(u,v,.44,.44,1.2,P.rockLight);
    walk(path.map(([x,z])=>[x,z]),Math.ceil((path.length-1)*2.8),seed,false,.145);
  }
  function line(s,start,end,seed) {
    const at=u=>{
      const i=Math.min(15,Math.floor(16*u/length)), q=u*16/length-i;
      const w=(1-q)*islandHalfWidth(i/16)+q*islandHalfWidth((i+1)/16);
      return [u,s*(w-5.32),u,s*(w-2.66)];
    };
    const points=[at(start)];
    for (let i=1;i<16;i++) {
      const x=i*length/16;
      if (x>start+6 && x<end-6) points.push(at(x));
    }
    points.push(at(end));
    segment(points,seed);
    return points;
  }
  line(1,8,356,320);
  line(-1,8,465,324);
  const outer=line(1,691,length-7,322);
  const inner=line(-1,755,length-7,323);
  const tip=length-6.9;
  segment([[tip,inner.at(-1)[1],tip+2.77,inner.at(-1)[3]],
    [tip,outer.at(-1)[1],tip+2.77,outer.at(-1)[3]]],321);

  // Pause at the point overlooking the bay. A shallow terrace
  // steps back from the path and the turning head at the end.
  d.plate(1199,-36,49,28,kerb,.094);
  d.plate(1199,-36,47,26,paving,.11);
  gazebo(d,1184,-38);
  gazebo(d,1214,-38);
  for(const x of [1178,1189,1209,1220]) for (const z of [-47,-26]) palm(x,z);
  for (const u of [1182,1192,1203,1213]) {
    bench(d,u,-45.64,Math.PI);
    bench(d,u,-28.53,0);
  }
  d.plate(1199,-18,5.31,13.14,kerb,.106);
  d.plate(1199,-17,39,3.14,kerb,.099);
  d.plate(1199,46,46.25,12.71,grass[2],.083);
  d.plate(1199,46,46.64,2.25,kerb,.108);
  for (let i=0;i<6;i++) {
    palm(1179.6+7.76*i,49.4);
    palm(1179.6+7.76*i,42.6);
  }
  for (const x of [1171,1225]) laneway(d,x,17,-1);
  for (const x of [1089,1128]) {
    d.plate(x,58,33.2,23.28,grass[x%3],.085);
    d.plate(x,58,3.09,24.31,kerb,.109);
    d.plate(x,58,33.66,3.11,paving,.111);
    for (const i of sides) for (const k of sides) palm(x+i*10.65,58+k*6.73);
  }
}
