// Fixed berth fittings in the service harbour. The deck, lamp positions,
// numbering and occupied berths remain in the harbour's original frame.
import * as THREE from 'three';
import {unitBox, tone} from './target-core.js';
import {draft, P, paint, inset, hash} from './target-works.js';
import {weatheredWorks} from './surface-finish.js';
import {compactKit} from './coastal-batches.js';
import {yardRoads, stockpile, trussStack, delivery, liftTruck} from './harbour-detail.js';

const ochre = paint(0xe4ae41), chalk = paint(0xe6ded1);
const edges = [-1,1];

// Each pier has a different reach. Use one shared cross-section, fitting
// its length from the shore connection to the existing head of each pier.
export function pierHardware(group, fingers, ends, floor, oz) {
  const d = draft(), span = 224;
  d.quay(-8,0,-8,span,{drop:floor,spacing:36});
  d.quay(8,span,8,0,{drop:floor,spacing:36});
  for (let z=7; z<span-4; z+=10) d.plate(0,z,14,.18,P.joint,.046);
  for (const side of edges) {
    d.plate(side * 4.89,span/2,.58,span,P.old,.062);
    for (let z=23; z<span-16; z+=37) {
      // Break the long deck edge with recessed service sockets and
      // narrow cable troughs. Keep the vehicle lane between them clear.
      d.plate(side*4.89,z,.51,2.3,P.dark,.075);
      for (const k of [-.76,0,.76]) d.plate(side*4.89,z+k,.48,.08,P.steel,.088);
    }
    d.plate(side*5.88,span-3,3.32,3.08,P.old,.077);
    for (let k=-1; k<=1; k++) d.plate(side*5.88+k,span-3,.36,2.6,ochre,.093,side*.34);
    d.box(side*5.4,span-.36,4.7,.63,.44,P.kerb);
    d.line(side*7.9,span,side*1.2,span,.31,chalk,.07);
    // Tidal staining below the coping and short gaps in the vertical
    // face where the precast piles meet the head beam.
    d.box(side*7.98,span/2,.21,span,.44,P.joint,-.64);
    d.box(side*8.01,span/2,.1,span,.17,P.kerb,-.14);
  }
  for (const z of [20,68,147,192]) {
    d.box(-5.95,z,1.24,2.7,.19,P.old);
    d.box(-5.95,z,.85,2.14,1.13,P.galv,.19);
    d.box(-5.95,z,1,2.24,.12,P.roofGrey,1.32);
    for (const k of [-.49,.49]) {
      d.box(-5.514,z+k,.035,.89,.88,P.joint,.31);
      d.box(-5.49,z+k,.03,.79,.77,P.wall,.36);
    }
    d.box(-5.47,z,.031,.13,.16,ochre,.66);
  }
  const geometry = compactKit(d.kit.geometry());
  geometry.userData.shared = false;
  const mesh = new THREE.InstancedMesh(geometry,weatheredWorks(),fingers.length);
  mesh.name = 'service pier fittings';
  mesh.castShadow = mesh.receiveShadow = true;
  fingers.forEach((x,i)=>{
    const matrix = new THREE.Matrix4().makeScale(1,1,(ends[i]+135)/span);
    mesh.setMatrixAt(i,matrix.setPosition(x,floor,oz-135));
  });
  group.add(mesh);
}

export function repairApron(d) {
  yardRoads(d,[
    [1179,-402,1152,-317,8],[900,-317,1152,-317,8],[1152,-317,1255,-317,8],
    [900,-317,900,-168,8],[900,-168,1255,-168,8],[1255,-317,1255,-168,8],
  ]);
  // Mobile equipment, steel and packing timber are gathered between
  // the workshop doors and the rail apron, outside the loading tracks.
  stockpile(d,986,-230,'plate',3,3,804);
  stockpile(d,1075,-233,'timber',3,4,235);
  stockpile(d,1158,-232,'tarp',4,3,583);
  stockpile(d,1212,-231,'form',3,2,273);
  for (const x of [958,1043,1128]) {
    for (const side of edges) {
      d.line(x+13*side,-253,x+13*side,-218,.34,chalk,.086);
      d.line(x+12*side,-253,x+12*side,-218,.21,ochre,.089);
    }
    d.plate(x,-252,27,2.1,P.kerb,.027);
    for (const k of [-1,1]) d.plate(x+k*6,-240,1.3,21,P.old,.037);
  }
  for (const z of [-199,-207.5]) {
    d.line(916,z,1239,z,.39,ochre,.069);
    d.line(916,z,1239,z,.14,P.steel,.073,1.1,1.6);
  }
  for (const x of [930,978,1068,1138,1193]) {
    d.plate(x,-302,33,6.7,P.old,.027);
    for (let k=0; k<=10; k++) {
      d.plate(x-15+k*3,-302,.16,6.2,chalk,.071);
      if (k<10 && (k+Math.floor(x/10))%3) d.car(x-13.5+k*3,-302,Math.PI/2,k);
    }
  }
  for (const [a,b] of [[883,1124],[1189,1250]]) {
    const centre = (a+b)/2;
    d.plate(centre,-333,b-a,8,P.kerb,.044);
    d.plate(centre,-333,b-a-1.3,6.8,P.lawn,.06);
    for (let x=a+6; x<b-5; x+=9.7)
      d.streetTree(x,-333+Math.sin(x)*.63,3.81+.91*Math.sin(x*.61),false,false);
  }
}

const beam = unitBox.toNonIndexed();

// Rail-mounted travel lift. Split the legs around the load and keep the
// cable drops between the ways so the slip can be seen from either side.
function travelLift(d, trolley) {
  for (const side of edges) {
    const x = side*12;
    d.box(x,0,1.8,9.6,.76,P.craneRed,.69);
    for (const end of edges) {
      d.box(x,end*3.6,1.04,2.85,.59,P.dark,.25);
      d.box(x,end*3.6,1.53,2.86,.23,P.plant,.85);
      d.put(beam,P.craneRed,x,8.6,end*2.13,1.14,15.42,1.03,0,0,-end*.175);
      d.box(x,end*.92,1.5,1.24,.71,P.roofRed,15.75);
    }
    d.box(x,0,.46,4.89,.46,P.craneRed,8.3);
    d.box(x+side*.91,0,.92,4.8,.23,P.steel,8.2);
    for (let j=0;j<4;j++) {
      const u = x + side*1.29;
      d.box(u,j*1.49-2.23,.077,.077,.96,P.plant,8.4);
    }
    d.box(x+side*1.29,0,.09,4.6,.09,P.plant,9.3);
  }
  for (const side of edges) {
    const z = side*.97;
    for (const y of [16,18.1]) d.box(0,z,40,.57,.33,P.craneRed,y);
    for (let k=0;k<16;k++)
      d.put(beam,P.craneRed,(k-7.5)*2.5,17.2,z,3.25,.25,.31,0,k%2 ? .702 : -.702);
    d.box(side*19.57,0,.77,2.71,2.43,P.roofRed,16);
    d.box(side*19.57,0,.9,2.85,.21,P.white,18.43);
    d.box(trolley+side*1.08,0,.07,.07,6,P.cable,10);
  }
  d.box(trolley,0,3.9,3,.38,P.dark,15.61);
  d.box(trolley,0,3.08,2.4,1.3,P.steel,14.31);
  d.box(trolley,0,2.7,.87,.73,P.plant,9.8);
  d.box(-9,1.85,2.55,2.35,2.83,P.cream,13.17);
  d.box(-9,1.87,2.65,2.43,1.39,P.glass,14.19);
  d.box(-9,1.85,2.87,2.7,.31,P.craneRed,15.69);
}

export function maintenanceYard(d) {
  yardRoads(d,[
    [100,-193,86,-133,7],[86,-133,91,-78,7],[91,-78,91,77,7],
    [-119,77,91,77,7],[-119,77,-119,-78,7],[-119,-78,91,-78,7],
  ]);
  for (const [i,x] of [-72,0,48].entries()) {
    d.shed(x,-46,41,32,7.5,{roof:i?P.roofGrey:P.roofBlue,style:i===1?'vault':'pitch',doors:3,seed:257+i});
  }
  for (const x of [-82,12]) {
    d.plate(x,18,38,84,P.old,.025);
    d.plate(x,18,20,83,P.concrete,.042);
    for (const side of edges) {
      d.box(x+side*12,18,.66,85,.17,P.dark);
      d.box(x+side*12,18,.23,85,.14,P.steel,.17);
      d.plate(x+side*12.85,18,.26,85,ochre,.068);
      // The approaches sit flush at the service road crossing. Only
      // raise the seawards part of each way beyond the edge of the quay.
      const u=x+side*14;
      d.plate(u,77,6,43,P.concrete,.158);
      d.box(u,115.65,6,33.7,3.96,P.concrete,-3.75);
      d.box(u,115.65,6.13,33.7,.39,P.kerb,-.33);
      d.plate(u,96,1.12,73,P.old,.246);
      for (const k of edges) d.plate(u+k*2.52,96,.21,73,ochre,.245);
      for (let z=103; z<133; z+=7) {
        d.box(u+side*3.09,z,.43,.75,2.85,P.rubber,-3);
        d.plate(u,z,5.92,.16,P.joint,.261);
      }
      d.box(u,131,4,.4,.38,P.kerb,.21);
    }
    for (let k=0;k<9;k++) d.box(x,-17+k*8.75,20,.95,.25,P.timber,.065);
    d.in(x,x<0?35:16,0,()=>travelLift(d,x<0?4:-2));
  }
  stockpile(d,-36,-5,'plate',2,4,752);
  stockpile(d,-35,42,'timber',2,3,456);
  stockpile(d,59,-7,'form',5,3,218);
  d.containers(58,30,4,3,2,{seed:991});
  d.quay(135,99,135,-98,{drop:d.level,spacing:45});
  for (const z of [-68,3,54]) {
    d.plate(112,z,21,32,P.old,.042);
    for (const side of edges) d.plate(112+side*10.5,z,.3,32,chalk,.062);
    for (let k=-1;k<=1;k++) d.plate(112,z+k*16,21,.3,chalk,.062);
  }
  stockpile(d,112,-61,'plate',1,3,617);
  stockpile(d,112,46,'timber',1,3,534);
  d.lamps(-111,-61,-111,63,4,8);
  d.lamps(81,-51,81,58,4,8);
  for(const [a,b] of [[-134,-101],[-63,-7],[31,134]]) {
    d.plate((a+b)/2,98,b-a,2,P.kerb,.06);
    d.plate((a+b)/2,96,b-a,.26,ochre,.08);
    for(let x=a+3;x<b-2;x+=10) d.box(x,99,.81,.72,2.87,P.rubber,-3);
  }
}

// The ponds run between the beach and the road. Survey each cross
// section as southing, outer bank, and lane centre in the harbour frame.
const pondSections = [
  [98,1674,1770], [151,1708,1806], [211,1755,1841], [261,1788,1870],
  [319,1817,1904], [378,1842,1937], [441,1876,1964], [498,1888,1981],
  [558,1895,1990], [606,1897,1992], [665,1905,1990], [728,1900,1983],
  [781,1879,1971], [849,1854,1952], [912,1827,1932], [969,1825,1918],
  [1028,1820,1909], [1081,1832,1903],
];
const ponds = [0x354f51,0x36585b,0x465e59,0x345157,0x405b59].map(c=>tone(c,.065,.39));
const bank = tone(0x968766,.38,.5), weeds = tone(0x727456,.42,.5);

// Build adjoining banks as a continuous raised rim. Stacking coplanar
// fills produces triangular soil patches in the ponds at long range.
function pond(d, points, seed) {
  const water = ponds[Math.floor(hash(seed,51)*ponds.length)];
  const rim = inset(points,1.34), toe = inset(points,3.43);
  const pools = new Map();
  function face(skin,a,b,c,e) {
    if (!pools.has(skin)) pools.set(skin,[]);
    pools.get(skin).push(...a,...e,...c,...a,...c,...b);
  }
  const at = ([x,z],height) => [x,height,z];
  for(let j=0;j<4;j++) {
    const k=(j+1)%4;
    face(j%2?weeds:bank, at(points[j],.94),at(points[k],.94),at(rim[k],.94),at(rim[j],.94));
    face(P.spoil,at(rim[j],.94),at(rim[k],.94),at(toe[k],.38),at(toe[j],.38));
    if (j===1 || j===3 || (j===0 && seed===1) || (j===2 && seed===pondSections.length-1))
      face(weeds,at(points[j],-.02),at(points[k],-.02),at(points[k],.94),at(points[j],.94));
  }
  face(water,...toe.map(point=>at(point,.38)));
  for (const [skin,vertices] of pools) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
    geometry.computeVertexNormals();
    d.put(geometry,skin,0,0,0,1,1,1);
  }
}

export function pondRoad(d) {
  const [,offset]=d.where(0,0);
  const lane = [[1652,-142],[1700,4],...pondSections.map(([z,,x])=>[x,z]),[1900,1140]];
  const pavement=tone(0x606366,.14,.62);
  for (let i=1;i<lane.length;i++) {
    const [x,z]=lane[i-1], [u,v]=lane[i];
    const length=Math.hypot(u-x,v-z), yaw=Math.atan2(z-v,u-x);
    d.claim((x+u)/2,(z+v)/2,length,30,2,yaw);
    d.in(x,z,yaw,()=>{
      d.plate(length/2,0,length+2,16,P.kerb,.046);
      d.plate(length/2,0,length+2,11,pavement,.086);
      d.line(0,0,length,0,.24,ochre,.147,4,6);
      for (const side of edges) {
        d.plate(length/2,side*5,length+.55,.22,chalk,.137);
        d.plate(length/2,side*6,length+1,.44,P.old,.122);
      }
      for (let k=5;k<length-4;k+=12) {
        const [,south]=d.where(k,11);
        if (hash(i,k)<.16 || Math.abs(south-offset-731)<29) continue;
        d.streetTree(k,11+hash(k,i),3+hash(i+4,k)*1.85,i%4===0,false);
      }
    });
  }
  for (let i=1;i<pondSections.length;i++) {
    const [a,x,r]=pondSections[i-1], [b,u,s]=pondSections[i];
    const points=[[x,a],[r-13,a],[s-13,b],[u,b]];
    const l=Math.min(x,u), h=Math.max(r,s)-13;
    d.claim((l+h)/2,(a+b)/2,h-l,b-a,2);
    pond(d,points,i);
    if (i%3) d.streetTree(x,a,2.4+hash(i,21)*2.2,false,false);
  }
  // A turnout and pump house on the inland side of the avenue.
  d.claim(2018,731,74,46);
  d.plate(2018,731,60,45,P.concrete,.11);
  d.shed(2026,725,28,15,5,{roof:P.roofBlue,doors:2,seed:829});
  d.plate(2005,744,34,7,P.old,.147);
  d.line(1991,744,2019,744,.23,chalk,.175,2,3);
}

// Long transverse joints and a recessed service channel on the point.
// The existing brows, lamps and centre strip retain their original runs.
export function southPier(d,z,length) {
  d.in(-540,z,0,()=>{
    for (let x=5;x<length-3;x+=8) {
      d.plate(x,0,.16,11,P.joint,.045);
      d.plate(x,0,7.62,1.12,P.steel,.092);
      d.plate(x,-2.23,4,.19,chalk,.094);
      if (x%24===5) {
        d.plate(x,0,2.3,1.13,P.dark,.103);
        for(let i=-3;i<=3;i++) d.plate(x+i*.3,0,.14,1,P.galv,.115);
      }
    }
    for(const side of edges) {
      d.box(length/2,side*(length>200?8:7),length,.21,.43,P.joint,-.57);
      d.plate(length-7,side*3,6.4,3.65,P.old,.076);
      for(let i=-2;i<=2;i++) d.plate(length-7+i*1.16,side*3,.34,3.23,ochre,.089,.39*side);
    }
    d.box(length-.34,0,.44,12,.21,P.kerb);
    d.box(length,0,.3,12,.54,P.joint,-.78);
  });
}

// The small timber floats have their own elevation below the main spine.
export function floatDock(d) {
  for(let z=-145;z<111;z+=9) d.plate(435,z,10,.18,P.joint,.043);
  for (const side of edges) {
    const x=435+5*side;
    d.box(x,-19,.34,262,.52,P.kerb,-.63);
    d.plate(x-side,-19,.28,262,ochre,.069);
    for (let i=0;i<5;i++) {
      const z=-96+i*44, u=x+11.5*side;
      d.plate(x-side*2,z,3.1,5,P.old,.073);
      d.box(x-side*2,z+1.65,.87,.98,1.11,P.cream);
      d.box(x-side*2,z+1.65,.95,1.05,.15,P.roofGrey,1.11);
      for (const k of edges) {
        d.box(u,z+2.96*k,23,.27,.48,P.kerb,-2.97);
        for(let j=-8;j<=8;j+=4) {
          d.box(u+j,z+k*3.14,.71,.31,.71,P.rubber,-3.14);
          d.box(u+j,z+k*2.53,.59,.16,.21,P.steel,-2.52);
        }
      }
      for(let j=-10;j<=10;j++) d.plate(u+j,z,.066,5.83,P.spoil,-2.48);
      // Galvanised stairs descend from the side of the pier.
      for(let j=0;j<12;j++) {
        const step=j*.32;
        d.box(x+side*(.16+step),z,.36,1.44,.24,P.steel,-.22*(j+1));
        d.box(x+side*(.3+step),z,.08,1.44,.04,P.plant,-.22*j);
      }
      for (const k of edges) {
        for(let j=0;j<4;j++) d.box(x+side*(.18+j*1.12),z+.73*k,.081,.081,1.04,P.galv,-j*.77);
        d.put(beam,P.galv,x+side*1.89,-.14,z+.73*k,4.52,.083,.083,0,-side*.602);
      }
    }
  }
}

// A small civil works yard between the apartment courts and the wharf.
// A half-roofed bay, stock and sand heaps echo the shoreline earthworks.
export function shoreWorks(d) {
  d.claim(768,-336,139,137,4);
  d.claim(789,-418,13,34);
  d.claim(766,-257,78,43);
  yardRoads(d,[[789,-432,789,-303,8],[720,-351,789,-351,7],[789,-351,819,-351,7]]);
  d.box(789,-418.5,10,35,.25,P.concrete,-.22);
  d.fence([[704,-281],[704,-398],[782,-398]],2.3);
  d.fence([[796,-398],[828,-398],[832,-291],[818,-275],[805,-275]],2.3);
  d.fence([[706,-282],[725,-281]],2.3);
  // Precast staging and an open approach for trucks from the yard.
  d.plate(769,-252,55,32,P.old,.025);
  d.tracks([[788,-307],[788,-288],[781,-271],[781,-245]]);
  d.tracks([[791,-308],[791,-286],[784,-270],[784,-247]]);
  for (const x of [747,757]) d.line(x,-266,x,-238,.61,P.steel,.068);
  d.portalCrane(752,-251,{slew:-1.21,paintOf:ochre,jib:35});
  d.quay(742,-236,796,-236,{drop:3.2,spacing:18,dressed:true});
  d.quay(700,-230,722,-230,{drop:3.2,spacing:18,fenders:false});
  d.quay(722,-230,742,-236,{drop:3.2,spacing:18,fenders:false});
  // Staged runs of precast beams and timber sleepers awaiting the crane.
  for (const x of [711,725]) {
    for (const side of edges) d.box(x+side*4,-252,1,19,.39,P.timber);
    for (let i=0;i<8;i++) {
      const z=-260+i*2.2;
      d.box(x,z,12,1.86,1.36,P.fresh,.39);
      d.box(x,z,12,1.45,.13,P.kerb,1.75);
    }
  }
  for (let j=0;j<3;j++) {
    const z=-248-j*5.7;
    for (let i=0;i<4;i++) d.box(789+i*1.72,z,1.54,4.95,.49,P.fresh,.05);
  }
  d.shed(810,-378,26,19,5.8,{roof:P.roofBlue,doors:2,seed:759,apron:8});
  d.plate(743,-379,68,34,P.concrete,.06);
  for (let i=0;i<9;i++) {
    const x=715+7*i;
    for(const s of edges) {
      const z=-379+12*s;
      d.box(x,z,1.7,1.7,.49,P.kerb);
      d.box(x,z,.47,.47,8.3,P.steel,.42);
      d.put(beam,P.galv,x,9.7,-379+6*s,.39,.46,12.35,0,0,.17*s);
      if (i<8) d.box(x+3.5,z,7,.31,.47,P.steel,8.43);
    }
    d.box(x,-379,.28,24,.28,P.steel,8.37);
    d.box(x,-379,.24,.24,2.24,P.steel,8.5);
  }
  for (const s of edges) {
    for(let j=0;j<=4;j++)
      d.box(743,-379+j*3*s,56,.2,.16,P.galv,10.86-j*.51);
    d.put(beam,P.roofBlue,731,10,-379+s*6,34,.24,13,0,0,s*.17);
  }
  trussStack(d,762,-326,4,772);
  stockpile(d,811,-331,'timber',2,4,767);
  stockpile(d,811,-305,'form',4,3,878);
  const heap=new THREE.CylinderGeometry(.18,1,1,11).toNonIndexed();
  const material=[tone(0xb7a585,.39,.55),tone(0xc3b59c,.37,.54),P.gravel];
  for (let i=0;i<18;i++) {
    const x=716+hash(i,74)*14,z=-333+hash(i,76)*39;
    const h=1.2+hash(i,80)*3.2;
    d.put(heap,material[i%3],x,h/2-.02,z,5+hash(i,78)*5,h,4+hash(i,79)*3,hash(i,77));
  }
  d.tracks([[724,-351],[733,-344],[738,-327],[738,-309],[745,-303],[762,-304],[782,-305]]);
  d.tracks([[747,-351],[737,-338],[735,-326],[741,-310],[757,-301],[776,-299]]);
  // Keep the beach windbreak on either side of the working frontage.
  d.in(0,0,0,()=>{
    for (let i=0;i<3;i++) {
      const x=813+i*6.1;
      d.streetTree(x,-269+(x-707)*.078+hash(i,65)*2,2.67+1.81*hash(i,77),i%7===0,false);
    }
    for (let i=0;i<14;i++)
      d.streetTree(836+hash(i,35)*4,-398+i*7,2.88+hash(i,57)*1.24,i%4===1,false);
  },-.2);
  delivery(d,754,-305,.18,723);
  liftTruck(d,769,-340,.23);
  d.lamps(781,-384,781,-289,4,9);
  for (let i=0;i<20;i++)
    d.stain('grime',715+104*hash(i,28),-343+49*hash(i,29),6+hash(i,3)*15,4+hash(i,8)*6,.2,false,.02);
}

// A pinned work platform off the reclamation yard, built into the
// waterfront batch. It is scenery with no ship track, wake or evidence.
export function workPontoon(d) {
  const primer = paint(0x9c7765), worn = paint(0xaf9281);
  d.box(0,0,41,17,2.25,P.dark,-1.2);
  d.box(0,0,40.86,16.86,.24,primer,1.05);
  for (let i=-4;i<=4;i++) for (let j=-1;j<=1;j++)
    d.plate(i*4.48,j*5.43,4.4,5.35,hash(i,j)>.65 ? worn : primer,1.31);
  for (const s of edges) {
    for (let x=-16;x<=16;x+=8) d.lie(x,s*8.5,.35,3.3,P.rubber,.61);
    for (const x of [-18,18]) {
      d.cyl(x,s*6.7,.64,.67,P.steel,1.31);
      d.cyl(x,s*6.7,.39,6.5,P.joint,-2);
      d.cyl(x,s*6.7,.41,.35,ochre,4.5);
    }
    d.box(0,s*7.98,31,.26,.2,P.old,1.31);
    d.box(-5+s*4,4,.47,5,.29,P.timber,1.31);
  }
  for(let i=0;i<5;i++) d.lie(-5,2.31+i*.83,.39,12,P.pipe,1.99);
  d.box(-15,-2,5.6,3.6,2.8,P.cream,1.31);
  d.box(-15,-2,5.75,3.77,.21,P.roofGrey,4.11);
  d.box(-12.17,-2,.1,2.81,1.15,P.glass,2.66);
  d.cyl(10,0,3.1,.64,P.steel,1.31);
  d.box(9,0,5.58,4.8,2.56,ochre,1.95);
  d.box(11,1.6,2.5,2.1,1.37,P.glass,3.55);
  // Short lattice jib with a suspended hook at the shoreward end.
  const incline=.55, length=19, tip=11+length*Math.cos(incline), top=3.2+length*Math.sin(incline);
  for (const s of edges) {
    d.put(beam,ochre,(11+tip)/2,(3.2+top)/2+.64*s,0,length,.26,.43,0,incline);
    d.pole(tip,s*.135,.056,top-5,P.cable,5);
  }
  for(let i=0;i<12;i++){
    const t=(i+.5)/12;
    d.put(beam,ochre,11+(tip-11)*t,3.2+(top-3.2)*t,0,i%2 ? 2.54 : 1.42,.17,.22,0,i%2 ? 1.005 : -.32);
  }
  d.box(tip,0,.8,.81,1.24,P.dark,4.57);
}
