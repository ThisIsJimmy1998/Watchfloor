// Small civilian craft for town harbours. These are part of the scenery,
// with the water level expressed in the current local draft frame.
import * as THREE from 'three';
import {tone} from './target-core.js';
import {P, hash} from './target-works.js';

const sides = [-1, 1];
const white = P.white, blue = tone(0x255877,.9,.5), glazing = P.glass;
const face = new THREE.PlaneGeometry(1,1).toNonIndexed();
const bar = new THREE.BoxGeometry(1,1,1).toNonIndexed();
const post = new THREE.CylinderGeometry(1,1,1,4,1,true).toNonIndexed();
const hole = new THREE.CircleGeometry(1,10).toNonIndexed();
const lifering = new THREE.RingGeometry(.55,1,14).toNonIndexed();

// Stations meet at the stem. Reuse the same section interpolation for
// the belt of paint and rub strip, so both follow the flare into the bow.
const stations = [[-.5,.377],[-.486,.454],[-.43,.5],[.191,.5],[.267,.478],
  [.3,.464],[.331,.441],[.39,.353],[.442,.231],[.48,.107],[.5,0]];
function sheer(x) { return Math.max(0,x-.3)*.69; }
function section(x,z,t) {
  return [x * (.87 + .13*t), t*(1+sheer(x)), z*(.71+.29*t)];
}
function marketHull(bottom, top, cap = false) {
  const plan = [...stations.map(([x,z]) => [x,-z]), ...stations.slice(0,-1).reverse()];
  const pos = [], lo = plan.map(([x,z]) => section(x,z,bottom));
  const hi = plan.map(([x,z]) => section(x,z,top));
  for (let i = 0; i < plan.length; i++) {
    const j = (i + 1) % plan.length;
    if (cap) {
      pos.push(...lo[i], ...hi[i], ...hi[j], ...lo[i], ...hi[j], ...lo[j]);
    } else {
      // Clip both triangles of the flared side at each height. A
      // straight quad across the diagonal cuts into the bow.
      const base = section(...plan[i],0), deck = section(...plan[j],1);
      const diagonal = t => base.map((v,k) => v + (deck[k]-v)*t);
      const a = diagonal(bottom), b = diagonal(top);
      pos.push(...lo[i],...hi[i],...b, ...lo[i],...b,...a);
      pos.push(...a,...b,...hi[j], ...a,...hi[j],...lo[j]);
    }
  }
  if (cap) {
    for (let i = 0; i < stations.length-1; i++) {
      const j = hi.length-1-i;
      pos.push(...hi[i], ...hi[j], ...hi[i+1]);
      if (j-1 > i+1) pos.push(...hi[i+1], ...hi[j], ...hi[j-1]);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

export const launchHull = marketHull(0,1,true);
export const waterlineBand = marketHull(.24,.44);
const rim = marketHull(.871,.932);
const paints = [0x275480, 0xbccccd, 0x863d31, 0x367261, 0x855f34, 0x30658a].map(c => tone(c, .88, .57));

// Faces are centred vertically. Place individual panes, steps and door
// panels just outside the wall, leaving white steel between the panes.
function pane(d,x,z,w,h,y,turn,colour = glazing) {
  d.put(face,colour,x,y,z,w,h,1,turn);
}
function windows(d,x,length,width,y,h,sideCount,endCount,doors = []) {
  const pitch = length/sideCount, endPitch = width/endCount;
  for (const s of sides) {
    const side = s < 0 ? Math.PI : 0;
    for (let i = 0; i < sideCount; i++) {
      const u = x + (i+.5-sideCount/2)*pitch;
      if (doors.some(door => Math.abs(door-u) < 1.03 + .42*pitch)) continue;
      pane(d,u,s*(width*.5+.026),.835*pitch,h,y,side);
    }
    for (let i = 0; i < endCount; i++) {
      const z = (i+.5-endCount/2)*endPitch;
      if (doors.length && Math.abs(z) < endPitch) continue;
      pane(d,x+s*(length*.5+.026),z,.824*endPitch,h,y,s*Math.PI/2);
    }
  }
}

export function launch(d, x, z, yaw, l, w, seed, water = -2.85) {
  d.in(x, z, yaw, () => {
    const hullColour = paints[Math.floor(hash(seed, 8) * paints.length)];
    d.put(launchHull, hullColour, 0, -.46, 0, l, 1.54, w);
    d.plate(-.078 * l, 0, .73 * l, w * .82, P.old, 1.09);
    d.box(-.156 * l, 0, l * .269, w * .72, 1.96, P.cream, 1.09);
    windows(d,-.156*l,l*.269,w*.72,2.58,.69,4,3);
    d.box(-.156 * l, 0, l * .285, w * .809, .21, white, 3.05);
    d.box(.161 * l, 0, l * .253, w * .62, .31, hash(seed, 16) < .37 ? P.roofBlue : P.steel, 1.09);
    d.box(.075 * l, -.28 * w, .145, .145, 4.65, white, 1.08);
    d.box(.075 * l, 0, .14, .69 * w, .14, white, 4.48);
    for (const s of sides) {
      d.box(-.079*l,s*w*.471,l*.621,.117,.128,white,1.065);
      pane(d,-.238*l,s*(w*.36+.028),.71,.87,1.65,s < 0 ? Math.PI : 0,hullColour);
    }
    if (hash(seed, 17) < .55) {
      d.box(-.362 * l, 0, l * .135, w * .72, 1.57, hullColour, 1.09);
      d.plate(-.362 * l, 0, l * .157, w * .81, P.roofBlue, 2.68);
    }
  }, water);
}

function handrail(d,a,b,includeStart = true) {
  const top = .98;
  const [x,y,z] = a, dx = b[0]-x, dy = b[1]-y, dz = b[2]-z;
  const length = Math.hypot(dx,dz), n = Math.max(1,Math.ceil(length/3.5));
  for (const h of [top*.46,top]) {
    d.put(bar,white,x+dx*.5,y+h+dy*.5,z+dz*.5,Math.hypot(length,dy),.084,.084,
      Math.atan2(-dz,dx),Math.atan2(dy,length));
  }
  for (let i = includeStart ? 0 : 1; i < n; i++)
    d.put(post,white,x+dx*i/n,y+dy*i/n+top*.5,z+dz*i/n,.064,top,.064);
}

function passengerDeck(d,l,w) {
  // Cabins and promenade. The entry amidships faces the pier brow.
  const length = .65*l, width = .81*w;
  d.box(-l*.04,0,length,width,6,white,3.6);
  const doors = [-.222*l,.175*l];
  for (const level of [4.55,7.36]) {
    windows(d,-l*.04,length,width,level+.672,1.341,22,8,level === 4.55 ? doors : []);
    d.box(-l*.04,0,l*.68,w*.944,.34,P.cream,level+1.81);
    for (const s of sides) {
      d.box(-l*.04,s*w*.473,l*.68,.113,.176,blue,level+1.883);
      d.box(l*(s*.34-.04),0,.145,w*.944,.176,blue,level+1.883);
    }
  }
  for (const s of sides) {
    const z = s*w*.41;
    for (let i = -4; i <= 4; i++) {
      const sill = i === 3 ? 6.11 : 3.89;
      d.box(l*(.072*i-.04),z,.251,.52,9.71-sill,white,sill);
    }
    for (const x of doors) {
      d.box(x,z,2.05,.322,2.48,P.door,3.79);
      d.box(x,z+s*.161,1.78,.094,2.317,blue,3.79);
      d.box(x,z+s*.226,1.336,.087,.651,glazing,4.97);
      d.box(x,z+s*.272,.111,.06,2.313,P.galv,3.79);
      d.box(x,z+s*.128,2.44,.756,.147,white,6.11);
    }
    for (const x of [-.297*l,.242*l]) {
      d.put(lifering,P.orange,x,7.26,s*(w*.451+.063),.529,.529,1,s < 0 ? Math.PI : 0);
      for (const u of [-1,1]) d.box(x+u*.402,s*(w*.451+.066),.234,.051,.134,white,7.18);
    }
  }
  for (const y of [6.7,9.51]) {
    const x0 = -.374*l, x1 = .293*l, z = .451*w;
    const rail = [[x0,y,-z],[x1,y,-z],[x1,y,z],[x0,y,z]];
    for (let i = 0; i < 4; i++) handrail(d,rail[i],rail[(i+1)%4]);
  }
  // Flush access panels fore and aft, break the blank end walls.
  for (const s of sides) {
    const x = l*(s*.325-.04) + s*.092;
    d.box(x,0,.19,1.86,2.34,P.door,3.77);
    d.box(x+.111*s,0,.083,1.63,2.16,blue,3.8);
    d.box(x+.167*s,0,.082,1.16,.62,glazing,4.96);
    d.box(x+.171*s,0,.101,.078,2.15,P.galv,3.8);
    for (const u of sides) {
      d.box(x+.021*s,u*1.21,.268,.241,.284,P.steel,5.57);
      d.box(x+.173*s,u*1.21,.071,.18,.21,P.cream,5.605);
    }
  }
}

function ferryRoof(d,l,w) {
  // Lifeboat covers, air intakes and two ventilated housings.
  for (const s of sides) {
    const z = s*w*.32;
    for (let i = 0; i < 3; i++) {
      const x = l*(.082*i-.248);
      d.box(x,z,3.84,1.42,.39,P.steel,9.52);
      d.taper(x,z,4.24,1.71,.85,P.orange,9.89,0,.83,.87);
      d.box(x,z,2.41,.91,.38,white,10.74);
      d.plate(x,z,2.12,.69,P.orange,11.14);
    }
    d.box(.06*l,z*.667,4.15,2.26,.91,P.galv,9.55);
    d.plate(.06*l,z*.667,3.98,2.02,P.dark,10.48);
    for (let i = -6; i <= 6; i++) d.plate(.06*l+i*.306,z*.667,.135,2.03,P.steel,10.499);
  }
  const funnel = -.155*l;
  d.taper(funnel,0,6.13,4.14,5.67,P.roofBlue,9.53,0,.79,.82,-.091);
  for (const s of sides) {
    d.pole(funnel-.609,s*.858,.725,.715,P.dark,14.98);
    d.spot(funnel-.609,s*.858,.594,P.black,15.712);
  }
  d.box(funnel-.56,0,5,3.61,.37,blue,14.936);
  d.box(funnel-.55,0,5.13,3.726,.19,P.cream,14.711);
  // Wheelhouse with a pronounced sun brow and a glazed watch deck.
  const x = .208*l;
  d.box(x,0,7.95,w*.739,2.82,white,9.53);
  d.box(x+.264,0,8.58,w*.776,1.63,white,10.891);
  windows(d,x+.264,8.58,w*.776,11.705,1.266,5,9);
  d.box(x+.264,0,9.55,w*.826,.273,white,12.51);
  d.box(x+.264,0,9.26,w*.819,.13,blue,12.4);
  d.plate(x+.264,0,8.63,w*.784,P.roofGrey,12.803);
  d.box(x-1.791,0,2.57,1.86,.65,P.galv,12.783);
  d.plate(x-1.791,0,2.21,1.52,P.old,13.452);
  d.pole(x+.803,0,.176,2.866,white,12.783);
  d.box(x+.803,0,.113,3.19,.121,P.pipe,14.894);
}

function openDeck(d,l,w) {
  for (const s of sides) {
    let prior = [.277*l,3.785,s*.434*w];
    for (const [x,b] of stations.slice(5)) {
      const next = [x*l*(x === .5 ? .994 : 1),3.77 + 5*sheer(x),s*b*w*.971];
      handrail(d,prior,next);
      prior = next;
    }
    handrail(d,[-.489*l,3.77,s*.35*w],[-.431*l,3.77,s*.477*w]);
    handrail(d,[-.431*l,3.77,s*.477*w],[-.372*l,3.77,s*.477*w]);
    for (const [x,z] of [[.362,.219],[-.433,.364]]) {
      const y = 3.77 + 5*sheer(x);
      d.box(x*l,s*w*z,1.4,.86,.18,P.steel,y-.034);
      d.pole(x*l,s*w*z,.247,.736,P.dark,y+.102);
      d.pole(x*l,s*w*z,.311,.097,P.steel,y+.835);
    }
  }
  d.box(.497*l,0,.138,.138,1.04,white,4.414);
  handrail(d,[-.489*l,3.77,-.35*w],[-.489*l,3.77,.35*w],false);
  d.taper(.369*l,0,3.63,2.17,.66,P.galv,3.902,0,.78,.84);
  d.plate(.369*l,0,2.66,1.57,P.old,4.59);
  for (const s of sides) d.hoop(-.422*l,s*.173*w,1.215,P.timber,3.839);
}

export function ferry(d,x,z,length,yaw,water = -3.02,beam = length*.207) {
  d.in(x,z,yaw,() => {
    d.put(launchHull,white,0,-1.23,0,length,5,beam);
    d.put(waterlineBand,blue,0,-1.23,0,length*1.002,5,beam*1.012);
    d.put(rim,P.roofBlue,0,-1.23,0,length*1.004,5,beam*1.009);
    for (const s of sides) {
      const roll = Math.atan(.145*beam/5), z = s*(beam*(.71+.29*.687)*.5+.039);
      for (let i = -8; i <= 3; i++)
        d.put(hole,P.glass,i*.049*length,2.205,z,.237,.237,1,s < 0 ? Math.PI : 0,0,roll);
    }
    d.plate(-length*.07,0,length*.71,beam*.85,P.old,3.82);
    passengerDeck(d,length,beam);
    ferryRoof(d,length,beam);
    openDeck(d,length,beam);
  },water);
}

// A closed locker with two round lights on the red boat. The other
// launch has an open stern and the back of the wheelhouse in view.
const tyre = new THREE.TorusGeometry(.298,.083,6,14).toNonIndexed();
const ropeLoop = new THREE.TorusGeometry(1,.064,4,16).rotateX(-Math.PI/2).toNonIndexed();
function afterdeck(d,l,w,open) {
  const s = open ? -.2905*l : -.4295*l;
  const end = -Math.PI/2;
  if (open) {
    pane(d,s-.034,0,.852,1.745,2.076,end,P.dark);
    pane(d,s-.048,0,.781,1.688,2.076,end,P.roofGrey);
    pane(d,s-.062,0,.589,.558,2.56,end,glazing);
    for (const h of [1.32,2.04,2.753])
      d.box(s-.085,.39,.073,.117,.081,P.steel,h);
    d.box(s-.12,-.312,.079,.201,.061,P.dark,1.887);
    d.box(s-.224,0,.395,.96,.092,P.steel,1.12);
    for (const side of sides) {
      const z=.213*w*side;
      pane(d,s-.036,z,.601,.392,1.747,end,P.steel);
      for (let k=0;k<4;k++) d.box(s-.071,z,.117,.575,.036,P.galv,1.593+k*.084);
      d.box(s-.05,z+.438*side,.054,.061,1.841,P.galv,1.16);
      for (let k=0;k<3;k++)
        d.put(ropeLoop,P.timber,-.376*l,1.137,-.017*k+side*.191*w,
          .496-.071*k,.514,.461-.067*k,side*.146);
      d.box(-.477*l,.271*w*side,.078,.091,.98,white,1.088);
    }
    d.box(-.477*l,0,.132,.78*w,.341,white,1.072);
    d.box(-.477*l,0,.081,.553*w,.087,white,2.071);
    d.box(-.477*l,0,.069,.549*w,.062,P.galv,1.577);
  } else {
    d.box(-.362*l,0,.152*l,w*.787,.114,P.roofBlue,2.573);
    for (let j=-4;j<=4;j++)
      d.box(-.362*l,.083*w*j,.154*l,.051,.039,P.galv,2.684);
    for (const side of sides) {
      const z=side*(.36*w+.021), spin=side<0 ? Math.PI : 0;
      const x=-.369*l;
      d.put(hole,P.galv,x,1.989,z,.368,.368,1,spin);
      d.put(hole,P.dark,x,1.989,z+.021*side,.321,.321,1,spin);
      d.put(hole,glazing,x,1.989,z+.037*side,.269,.269,1,spin);
      pane(d,s-.03,.16*w*side,.78,.91,1.935,end,P.kerb);
      pane(d,s-.046,.16*w*side,.684,.797,1.935,end,P.steel);
      d.box(s-.094,.16*w*side,.121,.226,.061,P.dark,1.804);
      d.box(-.362*l,z,.116*l,.065,.056,P.galv,1.318);
      for (const u of [-.422,-.302])
        d.box(u*l,z,.051,.064,1.384,P.kerb,1.161);
    }
  }
  for (const side of sides) {
    const z=.454*w*side;
    handrail(d,[-.382*l,1.089,z],[-.468*l,1.089,.37*w*side]);

    handrail(d,[-.468*l,1.089,.37*w*side],[-.477*l,1.089,.275*w*side]);
  }
  if (!open) {
    handrail(d,[-.477*l,1.089,-.275*w],[-.477*l,1.089,.275*w]);
    d.box(-.477*l,.275*w,.081,.073,.983,white,1.089);
  }
}

// Window seals, splash sills and little drip edges pick up the sun
// differently from the wheelhouse, especially when viewed end on.
function wheelhouse(d,l,w) {
  const x=-.156*l, length=.269*l;
  for (const side of sides) {
    const u=x+side*length*.5;
    const z=side*w*.36;
    for (let i=-1;i<=1;i++) {
      const p=i*w*.24;
      pane(d,u+.014*side,p,w*.202+.042,.748,2.58,side*Math.PI/2,P.dark);
      if (side>0) {
        d.put(bar,P.rubber,u+.056,2.57,p,.034,.042,.615,0,0,.921);
        d.put(bar,P.dark,u+.075,2.39,p+.082,.038,.035,.481,0,0,1.162);
      }
    }
    d.box(u+.051*side,0,.108,.714*w,.046,P.galv,2.184);
    d.box(u+.17*side,0,.095,.764*w,.064,P.galv,3.023);
    for (let i=0;i<4;i++) {
      const p=x+length*(i-1.5)/4;
      pane(d,p,z+.012*side,.209*length+.053,.748,2.58,side<0?Math.PI:0,P.dark);
    }
    d.box(x,z+.048*side,length,.079,.046,P.galv,2.184);
    d.box(x,z+.14*side,length+.236,.111,.071,P.galv,3.044);
  }
}
// Near moorings can afford ropes, a short rail around the foredeck,
// two-ring fenders and the little fish boxes under a canvas shelter.
// Keep the town harbours' distant copies at the plain launch cost.
export function marketLaunch(d,l,w,seed) {
  launch(d,0,0,0,l,w,seed,0);
  canvasRoof(d,l,w,seed%2 ? blue : P.roofGreen);
  return launchFittings(d,l,w,hash(seed,17)>=.55);
}

// Keep the sun shade in the silhouette even when the deck boxes
// below it are too small to draw.
export function canvasRoof(d,l,w,canvas) {
  for (const side of sides) for (const u of [.093,.276])
    d.box(u*l,side*.321*w,.094,.091,1.91,white,1.092);
  d.taper(.184*l,0,.216*l,w*.672,.269,canvas,2.94,0,.989,.026);
  d.box(.293*l,0,.105,w*.669,.117,P.cream,2.913);
}

export function launchFittings(d,l,w,open) {
  d.put(waterlineBand,P.rockDark,0,-.46,0,l*1.003,1.54,w*1.021);
  d.put(rim,creamPaint,0,-.46,0,l*1.004,1.54,w*1.018);
  const board = (x,z,width,tall,yaw=0)=>d.put(bar,P.timber,x,1.073+tall*.5,z,width,tall,.122,yaw);
  for (const side of sides) {
    const spin=side < 0 ? Math.PI : 0;
    const railZ=.454*w*side;
    d.box(-.077*l,railZ,.61*l,.092,.081,white,2.021);
    d.box(-.077*l,railZ,.61*l,.063,.064,P.galv,1.501);
    for (let i=-3;i<4;i++) d.box(l*(.076*i-.077),railZ,.067,.074,.963,white,1.102);
    const front=[.226*l,1.084,railZ];
    let last=front;
    for (const [x,b] of stations.slice(6)) {
      const end=[x*l*.982,1.08+1.54*sheer(x),side*b*w*.945];
      handrail(d,last,end);
      last=end;
    }
    // Round black fenders just above the water. Their centres stay
    // open, revealing the paint band on the flared hull behind them.
    for (let i=0;i<4;i++) {
      const px=(i*.19-.347)*l, pz=side*.511*w;
      d.put(tyre,P.rubber,px,.607,pz+.019*side,1,1,1.16,spin);
      d.box(px,pz,.048,.093,.386,P.cable,.911);
      d.box(px,pz-side*.026,.083,.287,.091,P.steel,1.222);
    }
    // Door, sill and grab rail alongside the wheelhouse.
    const glassZ=side*(w*.36+.05);
    d.box(-.237*l,glassZ,.57,.08,.197,glazing,1.77);
    d.box(-.213*l,glassZ,.06,.086,.429,P.galv,1.34);
    d.box(-.211*l,glassZ-.009*side,.529,.137,.093,P.kerb,1.156);
    d.put(lifering,P.orange,-.078*l,1.721,glassZ+.034*side,.369,.369,1,spin);
    for (const r of sides) d.box(-.078*l+.292*r,glassZ+.046*side,.132,.054,.092,white,1.678);
    d.box(-.159*l,.376*w*side,l*.217,.18,.196,white,3.23);
    for (const u of [-.24,-.09]) d.box(l*u,.376*w*side,.091,.137,.331,P.galv,3.25);
    d.box(-.159*l,.376*w*side,l*.198,.08,.073,white,3.574);
    for (const [u,v] of [[.379,.193],[-.437,.275]]) {
      const y=1.087+sheer(u)*1.54;
      d.box(l*u,side*w*v,.62,.317,.12,P.steel,y-.054);
      d.pole(l*u,side*w*v,.104,.26,P.dark,y+.06);
      d.box(l*u,side*w*v,.453,.109,.072,P.steel,y+.27);
    }
  }
  d.box(.491*l,0,.079,.085,.982,white,1.08+1.54*sheer(.5));
  d.box(-.154*l,0,l*.143,w*.35,.176,P.render,3.243);
  d.plate(-.154*l,0,l*.14,w*.308,P.roofDark,3.43);
  for (const side of sides) d.plate(-.154*l,side*w*.064,l*.14,.054,P.galv,3.445);
  d.box(-.252*l,.227*w,.082,.076,1.97,white,3.236);
  d.box(-.252*l,.227*w,.153,.147,.226,P.orange,5.113);
  d.box(.075*l,-.28*w,.273,.255,.186,P.cream,5.681);
  d.box(.075*l,.184*w,.091,.08,1.42,P.galv,4.505);
  // Deck boxes and a narrow awning with a rolled leading edge.
  for (let i=0;i<3;i++) {
    const x=(.084+i*.074)*l;
    for (const s of sides) {
      d.box(x,s*.138*w,.069*l,.238*w,.327,P.timber,1.367);
      d.box(x,s*.138*w,.065*l,.224*w,.087,s>0?P.roofBlue:P.render,1.681);
      board(x,s*.261*w,.063*l,.653);
    }
  }
  afterdeck(d,l,w,open);
  wheelhouse(d,l,w);
  // One shielded lens over the stern, one above the fish boxes.
  const lamps=[new THREE.Vector3(open ? -.2905*l-.13 : -.4295*l-.125,open ? 2.943 : 2.465,0),
    new THREE.Vector3(.185*l,2.864,0)];
  for (const {x,y,z} of lamps) {
    d.box(x,z,.324,.597,.076,P.dark,y+.042);
    d.box(x,z,.242,.49,.092,white,y-.046);
  }
  return lamps;
}
const creamPaint=tone(0xdcd1a4,.84,.57);
