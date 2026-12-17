// Fishing port, coastal highway, side streets and low-rise town.
import * as THREE from 'three';
import {P, hash} from './target-works.js';
import {tone} from './target-core.js';
import {cityWriter, cityMaterial} from './city-build.js';
import {suburbDetail} from './suburb-detail.js';
import {noise} from './island-relief.js';

const roofs = [0xb5987a,0xbd624d,0x938282,0x577780,0x908a85,0x975447,0xc4b9ae,
  0x7b9799,0x966a63,0x9c9ba2,0x798881,0x9a5a52,0xa3a5a3,0xc3bcb8,0xa2b2b1];
const walls = [0xcbbf9f,0xafa498,0xaaa89c,0x849895,0x979b97,0xcac8bd];
const paving = [tone(0x867970),tone(0x908982),tone(0x777570),tone(0x786c5a)];
const verge = tone(0x928677);
const aged = tone(0x65615b);
const angleAt = (shore,z) => Math.atan((shore(z+45)-shore(z-45))/90);
const nearPond = (area,x,z,r) => area.some(([a,b]) => Math.abs(a-x)<r && Math.abs(b-z)<r);

function boardwalk({d,shore,lights,routes,elevation}) {
  const z = -960, x = shore(z), yaw = angleAt(shore,z);
  d.in(x,z,yaw,() => {
    d.claim(-96,0,315,165,5);
    for(const side of [-1,1]) {
      routes.walk([d.where(-269,side*3.05),d.where(-22,side*3.05)],
        {height:elevation+.24,seed:591+side,count:6});
    }
    d.box(11,0,61,176,4.4,P.old,-4.25);
    d.plate(11,0,60,175,P.concrete,.17);
    for (const side of [-1,1]) {
      d.shed(7,45*side,60,21,6.2,{wall:P.wall,roof:P.roofGrey,plant:false,seed:side+13,yaw:Math.PI/2});
      for (let i=0; i<7; i++) {
        const u = 45*side-22+i*7.3;
        d.box(-3.7,u,.21,4.94,3.9,P.door,.25);
        d.box(-5.76,u,4.1,6.8,.16,P.roofBlue,4.47);
      }
    }
    d.box(-145,0,260,11,.77,P.old,-.55);
    d.box(-266,0,22,18,.94,P.old,-.68);
    d.plate(-145,0,258,10.8,P.concrete,.24);
    d.line(-271,0,42,0,.16,P.graded,.27,4,4);
    for (let i=0;i<29;i++) {
      const u = -19-i*9;
      d.line(u,-5.4,u,5.4,.066,P.joint,.25);
      for (const s of [-1,1]) {
        d.cyl(u,s*4.13,.58,5.6,P.old,-6.03);
        d.box(u,s*5.33,8.72,.33,.14,P.kerb,.23);
        if (i%4===1) {
          d.pole(u,s*4.88,.089,6.3,P.steel,.27);
          d.box(u,s*4.69,.33,1.1,.21,P.white,6.4);
          lights.lamp(...d.where(u,s*4.5),'warm',.92,6.31);
        }
      }
    }
    for (const side of [-1,1]) for (let i=0;i<4;i++) {
      d.cyl(-275+i*6,side*7.1,.6,6.6,P.old,-7);
      d.cyl(-275+i*6,side*7.1,.31,.61,P.dark,.26);
    }
    for (let i=0;i<13;i++) {
      const dz = -75+i*12;
      d.box(29,dz,5.2,2.11,1.68,[P.cream,P.tarmac,P.white,P.roofBlue][i%4],.42);
      d.box(28,dz,2,2.163,.55,P.glass,1.34);
      d.box(27.8,dz,2.11,2.17,.12,P.white,1.92);
      for (const side of [-1,1]) d.box(29,dz+side*.91,4.7,.22,.41,P.rubber,.19);
    }
  });
}

// A civic block sits above the landing, with a pair of market courts,
// a school, a shaded queue of stalls and the covered bus lay-by.
function civic(ctx) {
  const {d,trees,lights,elevation,blocks:b} = ctx;
  d.in(241,-1062,-.27,() => {
    d.claim(0,0,201,183,2);
    d.plate(0,0,203,184,verge,.069);
    for (const u of [-95,6,95]) d.road([[u,-94],[u,94]],u===6?10:6,aged,.093);
    for (const v of [-87,2,87]) d.road([[-104,v],[104,v]],7,aged,.106);
    for (const x of [-64,-29]) {
      d.shed(x,-41,61,24,8.1,{style:'pitch',roof:x===-64?P.cream:P.roofGrey,
        wall:P.wall,yaw:Math.PI/2,doors:4,plant:false,seed:x+81});
      for (const side of [-1,1]) {
        for (let i=0;i<7;i++) {
          const z=-68+i*9;
          b.box(x+side*12.1,z,.21,6.8,4.6,P.door,.39);
          b.box(x+side*13.41,z,3.1,8.64,.28,i%3===1?P.roofGreen:P.cream,4.91);
          b.box(x+side*14.73,z+4.07,.18,.18,4.9,P.steel,.11);
        }
      }
    }
    for (const u of [25,74]) {
      d.shed(u,-41,65,16.5,9.2,{style:'flat',roof:P.roofFlat,seed:u,wall:P.render,yaw:Math.PI/2});
      d.shed(u,40,63,15.2,6.8,{style:'hip',roof:P.roofRed,seed:u+102,wall:P.cream,yaw:Math.PI/2});
      for (let i=0;i<9;i++) for (const y of [1.9,5.5]) {
        const side = u===25?1:-1;
        b.box(u+8.38*side,-69+7*i,.21,4.74,1.61,P.glass,y);
        b.box(u+8.66*side,-69+7*i,.88,5.1,.23,P.cream,y+1.57);
      }
    }
    d.plate(49,39,22,37,P.court,.12);
    for(const side of [-1,1]) {
      d.line(49+side*8,24,49+side*8,54,.16,P.white,.14);
      d.line(41,39+15*side,57,39+15*side,.16,P.white,.14);
      d.pole(49,39+15.6*side,.09,3.2,P.steel,.12);
      b.box(49,39+15.2*side,1.9,.11,1.12,P.white,3);
    }
    d.line(41,39,57,39,.16,P.white,.14);
    d.arc(49,39,2.3,0,Math.PI*2,.15,P.white,.14,28);
    d.shed(-50,18,65,13,5.4,{style:'pitch',roof:P.roofBlue,wall:P.cream,plant:false,seed:15});
    for (let i=0; i<12; i++) {
      const x = -82+i*6.1;
      for (const z of [35,59]) {
        const fabric = [P.roofRed,P.cream,P.roofBlue,P.roofGreen,P.brick,P.crane][(i+z)%6];
        b.box(x,z,5.91,5,.18,fabric,3.63);
        b.box(x,z,5.64,1.54,1.24,P.timber,.12);
        for (const dx of [-2.38,2.38]) for (const dz of [-1.86,1.86])
          b.box(x+dx,z+dz,.1,.1,3.51,P.dark,.12);
        for (let j=0;j<6;j++) b.box(x-1.95+j*.78,z,.67,1.22,.25,
          [P.render,P.orange,P.green,P.timber][(i+z+j)%4],1.37);
      }
      if (hash(i,17)>.13) d.car(x,74,-.31,i);
    }
    for (let i=0;i<7;i++) {
      d.lorry(-84,-68+i*9,Math.PI/2,[0x656b74,0x968756,0x93635b,0x9caaac][i%4],i%2===1);
      if (i%2!==0) continue;
      const z = -73+i*24;
      for(const x of [-89,13,88]) {
        d.pole(x,z,.13,7.03,P.steel,.11);
        d.box(x,z,.63,.84,.29,P.white,7.15);
        lights.lamp(...d.where(x,z),'warm',.76,7.06);
      }
    }
    for (let i=0;i<9;i++) for (const x of [39,61]) {
      const [a,c] = d.where(x,-72+i*7.9);
      trees.push([a,elevation,c,3.54+1.8*hash(i,x)]);
    }
  });
}
function square(x,z) {
  const a = x-241, b = z+1062, c = Math.cos(.27), s = Math.sin(.27);
  return Math.abs(c*a+s*b) < 101 && Math.abs(-s*a+c*b) < 92;
}

// Small wooded hills and private gardens break up the streets. Keep a
// clear strip along the main avenues and the inner edges of the pools.
function gardens({d,trees,palms,elevation,rnd,shore,ponds}) {
  for (const [a,b,rx,rz,tilt] of [[541,-1531,161,281,-.24],[792,-1818,122,277,.24],
    [1164,-1315,110,352,.65],[389,-721,119,116,0],[226,-240,113,167,-.5],
    [91,234,147,231,.61],[723,1103,163,235,-.13],[1814,366,144,242,.1],
    [1481,1395,130,106,.1],[1248,1802,234,113,.22],[-108,1942,153,129,-.32],
    [-51,3030,148,221,.29],[1045,3319,327,89,.22]]) {
    const c=Math.cos(tilt),s=Math.sin(tilt);
    for (let i=0; i<rx*rz/27; i++) {
      const u = 2*rnd()-1, v = 2*rnd()-1;
      const x = a+u*rx*c+v*rz*s, z=b-u*rx*s+v*rz*c;
      if (u*u+v*v>1+noise(x,z,81)*.76 || x<shore(z)+71 || nearPond(ponds,x,z,73)) continue;
      if (d.taken(x,z,3.4)) continue;
      const w=3.9+5.47*rnd();
      trees.push([x,elevation-.16*w,z,w]);
      if (rnd()<.056) palms.push([x+3,elevation,z,6+5*rnd()]);
    }
  }
}

function riverBridge({d,lights,routes,elevation}) {
  const ends = [[-223,3264],[-138,2970],[49,2716],[201,2495],[396,2206],[626,1988]];
  d.road(ends,10.8);
  // Continue through the bridge approaches, matching the deck and
  // the lower, narrow shoulders on both sides of the river.
  const raised=elevation+.19;
  const across=[...ends.slice(0,2),[17,2759,raised],[...ends[2],raised],
    [...ends[3],raised],[228,2455,raised],...ends.slice(4)];
  routes.road(across,{height:elevation+.05,width:10.8,period:18,seed:234,speed:11.4});
  lights.row(ends,51,'street',.85,6.4);
  const yaw = Math.atan2(152,221);
  d.in(125,2605.5,-yaw,() => {
    d.claim(0,0,16,448,2);
    d.box(0,0,13.1,356,1.18,P.old,-1.01);
    d.plate(0,0,12.94,356,P.tarmac,.19);
    d.line(0,-178,0,178,.15,P.graded,.21,4.1,4.8);
    for (const x of [-5.48,5.48]) {
      d.line(x,-178,x,178,.13,P.white,.21);
      d.box(x*1.13,0,.5,356,.69,P.concrete,.17);
      d.box(x*1.13,0,.22,356,.15,P.steel,1.13);
      for (let z=-176;z<178;z+=4.1) d.box(x*1.13,z,.12,.15,.44,P.steel,.79);
    }
    for (let i=-6;i<=6;i++) {
      const z = i*26;
      d.box(0,z,12.94,1.65,.91,P.wall,-1.82);
      for (const x of [-4.18,4.18]) d.cyl(x,z,.87,6.8,P.concrete,-8.58);
    }
  });
}

function townRows(ctx, house) {
  const {blocks:b,d,shore,rnd,lights,trees,palms,elevation,ponds} = ctx;
  const along = (z,u) => {
    const wave = Math.min(1,(u-49)/266);
    return [shore(z)+u+wave*(18*Math.sin(z/97+u/138)+15*Math.sin(z/220)+28*Math.sin(u/177+z/165)),z];
  };
  const end = 2250;
  const limit = z => 245+355*Math.exp(-(((z+1010)/737)**2))+68*Math.sin(z/400)+45*Math.sin(z/179);
  for (let row=0;row<34;row++) {
    const u = 49 + 19*row + 1.1*Math.sin(1.46*row);
    const avenue = row===0 || row===6 || row===17;
    const street = row%4===2 || avenue;
    // Break a line at ponds and squares. Driving the full polyline
    // through those missing blocks would put cars in the water.
    let line=[];
    function flush() {
      if(line.length>4) ctx.routes.road(line,{height:elevation+.063,width:9.1,
        seed:row*6311+line[0][1]+3000,period:19,speed:8.8,spacing:67});
      line=[];
    }
    for (let z=-2886;z<=end;z+=19) {
      const [x] = along(z,u);
      if (square(x,z) || u>limit(z) || nearPond(ponds,x,z,94)) {
        if(line.length) flush();
        continue;
      }
      const a = Math.atan((along(z+14,u)[0]-along(z-14,u)[0])/28), seed = row*15191+z, k = hash(seed,23);
      if (street) {
        const next = along(z+19.36,u);
        if(avenue) {
          if(!line.length) line.push([x,z]);
          line.push(along(z+19,u));
        }
        const w = avenue ? 9.1 : 4.18;
        b.run(x,z,...next,w+1.84,0,verge,.053);
        b.run(x,z,...next,w,0,avenue ? aged : P.old,.063);
        if (avenue && z%3===0) lights.lamp(x+w*.5,z,'street',.69,6.7);
        if (avenue && k<.72) palms.push([x+w*.5+1.8,elevation,z,4.9+2*rnd()]);
        continue;
      }
      if ((z+2886)%152===0 && (row<9 || hash(Math.floor(row/5),z)>.24)) {
        if (u+16<limit(z)) b.run(x-21,z,x+21,z,5,0,P.old,.055);
        continue;
      }
      if (d.taken(x,z,11)) continue;
      const gap = noise(x,z,270) + .5*noise(x,z,127);
      const scarce = u>limit(z)*.71 || z< -2270 || (u>227 && gap>.16);
      if (k<.107 || gap > (scarce ? .08 : .38) || (scarce && k<.32)) {
        if (rnd()<.84) {
          trees.push([x,elevation,z,4.6+rnd()*5]);
          if (rnd()<.51) trees.push([x+3,elevation,z+6,3.6+rnd()*4.5]);
          if (rnd()<.19) palms.push([x-4,elevation,z-2,5.2]);
        }
        continue;
      }
      const yaw = a+(rnd()-.5)*.36;
      const l = Math.min(15,9+7*rnd())*Math.cos(.64*a), w = 8+5.1*rnd();
      const h = k>.87 ? 8.8+4.8*rnd() : 3.24+3.12*Math.floor(1.64*rnd());
      house(x+(rnd()-.5)*3,z+(rnd()-.5)*3.1,l,w,h,yaw,seed);
      d.claim(x,z,l,w,0,yaw);
      b.plate(x,z,17*Math.cos(.62*a),16.3,paving[(seed>>>0)%4],.039,yaw);
      if (k<.42) trees.push([x+6.8,elevation,z+5.9,2.3+2.68*rnd()]);
    }
    flush();
  }
}

function inland(ctx, house) {
  const {d,blocks:b,lights,ponds,rnd,trees,elevation} = ctx;
  // Roads through the old inland parts of town. Use the actual curve
  // and its tangent for the front garden of each house.
  const paths = [
    [[1581,-3245],[1468,-2480],[1226,-1671],[1178,-867],[1448,73],[1691,632],[2066,1172],[2224,2138],[2460,2788]],
    [[1412,-2321],[1122,-2201],[988,-2107],[874,-1810],[678,-1483],[578,-1238]],
    [[1210,-1022],[875,-1088],[645,-840],[455,-604],[326,-273],[119,-108],[-114,-125]],
    [[1272,-577],[1068,-495],[813,-293],[726,-87],[541,-36],[164,-123]],
    [[1452,124],[1719,14],[1988,240],[2119,630],[2066,1172]],
    [[645,1981],[980,2010],[1272,2247],[1486,2641],[1845,2852]],
    [[-119,1416],[136,1668],[214,1887],[378,2158],[673,2102],[1012,2015]],
    [[-141,2282],[29,2202],[180,2138],[370,2155]],
    [[-436,3825],[-297,3443],[-222,3264],[155,3151],[585,3304],[1202,3476],[1580,3395],[2064,3667]],
  ];
  for (const [i,road] of paths.entries()) {
    d.road(road,i ? 5.4 : 9.7);
    ctx.routes.road(road,{height:elevation+.05,width:i ? 5.4 : 9.7,
      seed:515+i,period:i ? 37 : 18,speed:i ? 7.7 : 11});
    lights.row(road,i?119:75,'street',.73,6.2);
  }
  for (const [id,road] of paths.entries()) for (let j=1; j<road.length; j++) {
    const [ax,az] = road[j-1], [bx,bz] = road[j], length = Math.hypot(ax-bx,az-bz);
    const yaw = Math.atan2(az-bz,bx-ax), c = Math.cos(yaw), s = Math.sin(yaw);
    for (const side of [-1,1]) for (let i=13; i<length-10; i+=21) {
      const gap = noise(ax+c*i,az-s*i,352);
      if (gap<-.24 || rnd()<.12) continue;
      for (let row=0; row<3; row++) {
        const depth = (18+27*row)*side;
        const x = ax+c*i+s*depth, z = az-s*i+c*depth;
        if (d.taken(x,z,10) || nearPond(ponds,x,z,94)) continue;
        if ((gap<.15 && row) || rnd()<.28) {
          trees.push([x,elevation,z,3+5*rnd()]);
          continue;
        }
        const seed = id*34311+Math.round(i)+11*row;
        house(x,z,9+7*rnd(),9+6*rnd(),rnd()<.21?6.48:3.18,yaw,seed);
        d.claim(x,z,15,15,0,yaw);
        b.plate(x,z,17,18,paving[seed%4],.03,yaw);
        if (row===0) b.run(x,z,x-s*depth,z-c*depth,2.6,0,verge,.032);
      }
    }
  }
}

export function buildTown(ctx) {
  const {group,elevation,night} = ctx;
  const material = cityMaterial(night), fittings = suburbDetail(), neighbourhoods = new Map();
  function house(x,z,l,w,h,yaw,seed) {
    const key = Math.floor(x/1340)*100 + Math.floor(z/1340);
    if (!neighbourhoods.has(key)) neighbourhoods.set(key,cityWriter());
    const id = (seed>>>0)%977;
    const c = Math.cos(yaw), s = Math.sin(yaw);
    neighbourhoods.get(key).box(x,z,l,w,h,walls[id%walls.length],roofs[id%roofs.length],0,c,s,id);
    fittings.house(x,z,l,w,h,c,s,id);
  }
  boardwalk(ctx);
  civic(ctx);
  riverBridge(ctx);
  inland(ctx,house);
  townRows(ctx,house);
  gardens(ctx);
  fittings.finish(group,elevation);
  for (const writer of neighbourhoods.values()) {
    const mesh = new THREE.Mesh(writer.geometry(),material);
    mesh.position.y = elevation;
    mesh.name = 'coastal neighbourhood';
    mesh.receiveShadow = mesh.castShadow = true;
    group.add(mesh);
  }
  return material;
}
