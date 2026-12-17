// Furniture for the small passenger terminals. Shared chassis parts,
// stair treads, container shells and cones are instanced across the apron.
import * as THREE from 'three';
import {draft, P, paint, hash} from './target-works.js';
import {tone, paintMaterial} from './target-core.js';
import {addBlocks} from './airfield-blocks.js';

const sides = [-1, 1], half = Math.PI / 2;
const aluminium = tone(0xcacac4, .94, .52), pot = tone(0x84796d), hedge = tone(0x5a7043);
const tint = tone(0x335e69, .53, .42), azure = tone(0x37658a, .87, .52);
const halo = paint(0xefe2bd), umber = paint(0xb0803b), stripe = paint(0xdd9c46);
const cone = new THREE.CylinderGeometry(.19,1,1,16).toNonIndexed();
const rim = new THREE.CylinderGeometry(1,1,1,16).rotateX(half).toNonIndexed();
const tyred = new THREE.LatheGeometry([[.25,-.36],[.87,-.35],[1,-.23],[1,.23],[.87,.35],[.25,.36]]
  .map(([r,y]) => new THREE.Vector2(r,y)), 18).rotateX(half).toNonIndexed();
const horizontal = new THREE.BoxGeometry().toNonIndexed();
const parts = new Map();

function wheel(d, x, z, r) {
  d.put(tyred,P.rubber,x,r,z,r,r,r);
  d.put(rim,P.steel,x,r,z,r*.58,r*.58,r*.74);
  d.put(rim,P.dark,x,r,z,r*.27,r*.27,r*.79);
}

function stairs(d) {
  const step = .187, depth = .324, steps = 15;
  const l = steps * depth, h = step * steps, y = .33, slope = Math.atan2(step, depth);
  d.box(0,0,5.74,1.91,.32,P.dark,.32);
  d.box(-.44,0,3.92,1.71,.52,P.white,.64);
  d.box(l / 2 + .67,0,1.7,1.82,.29,P.steel,y+h-.29);
  for (let i = 0; i < steps; i++) {
    const x = (i - (steps-1)/2) * depth;
    d.box(x,0,depth,1.74,step,P.galv,y+i*step);
    d.box(x-.127,0,.066,1.73,.015,P.plant,y+(i+1)*step);
  }
  for (const s of sides) {
    wheel(d,1.94,s*.95,.318);
    wheel(d,-1.94,s*.95,.318);
    for (const x of [1.87, 2.68]) d.box(x,s*.77,.12,.12,h-.37,P.steel,.48);
    d.put(horizontal,P.steel,2.11,1.73,s*.63,3.63,.14,.12,0,.9);
    d.put(horizontal,P.white,0,y+h/2,s*.887,Math.hypot(l,h)+.21,.49,.072,0,slope);
    d.put(horizontal,azure,0,y+h/2-.052,s*.929,Math.hypot(l,h)+.17,.11,.019,0,slope);
    for (let i = 0; i <= steps; i+=3) d.box((i-steps/2)*depth,s*.856,.056,.056,1.02,P.galv,y+i*step);
    for (const dy of [.57,1.02]) {
      d.put(horizontal,aluminium,0,y+h/2+dy,s*.856,Math.hypot(l,h)+.066,.061,.061,0,slope);
      d.box(l/2+.71,.856*s,1.49,.062,.061,P.galv,y+h+dy-.03);
    }
    d.box(l/2+1.46,.856*s,.066,.066,1.07,P.galv,y+h);
  }
  d.box(l/2+1.51,0,.18,1.92,.22,P.rubber,y+h-.21);
}
function shuttle(d) {
  d.box(0,0,11.5,2.5,.4,P.black,.36);
  d.box(0,0,11.92,2.69,.82,P.white,.69);
  d.taper(0,0,11.96,2.71,1.36,P.glass,1.51,0,.983,.98);
  d.taper(-.04,0,11.93,2.73,.23,P.white,2.87,0,.98,.95);
  d.box(-.9,0,5.2,2.03,.32,P.roofGrey,3.1);
  for (let j=0; j<3; j++) d.pole(-2.45+1.45*j,0,.52,.091,P.dark,3.42);
  for (const s of sides) {
    d.box(0,s*1.35,11.91,.043,.27,azure,.874);
    d.box(0,s*1.35,11.88,.043,.066,P.plant,1.19);
    for (const x of [-3.81,3.94]) wheel(d,x,1.249*s,.525);
    for (let i=-4; i<=4; i++) d.box(i*1.25,1.34*s,.08,.049,1.37,P.dark,1.51);
    for (const x of [-1.25,1.25,5.31]) {
      d.box(x,s*1.366,1.09,.056,2.14,P.dark,.68);
      for (const u of [-.25,.25]) d.box(x+u,s*1.411,.42,.021,1.75,tint,.84);
    }
    d.box(s*5.97,0,.07,2.62,.31,P.steel,.58);
    for (const t of sides) {
      d.box(s*5.976,t*1.09,.11,.32,.17,s>0?P.white:P.red,.98);
      d.box(s*5.937,t*1.194,.068,.16,1.42,P.white,1.5);
    }
    d.box(5.81,1.48*s,.11,.39,.068,P.dark,2.76);
    d.box(5.77,1.66*s,.22,.15,.44,P.dark,2.35);
  }
  d.box(5.91,0,.12,1.69,.29,P.black,2.63);
  for (let i=-3;i<=3;i++) d.box(5.977, i*.17,.024,.11,.15,P.plant,2.7);
}
function dolly(d) {
  d.box(0,0,2.33,1.81,.211,P.dark,.37);
  d.box(0,0,2.41,1.92,.09,P.plant,.57);
  d.taper(.054,0,1.54,1.56,.61,P.steel,.66,0,1.5,1,.25);
  d.box(.44,0,2.31,1.56,1.09,aluminium,1.27);
  d.box(.44,0,2.34,1.64,.083,P.galv,2.34);
  for (const s of sides) {
    d.box(.04,s*.795,1.31,.053,1.5,s<0?P.roofDark:aluminium,.787);
    for (let i=0; i<3; i++) d.box(.66+i*.35,s*.79,.035,.04,1.02,P.steel,1.3);
    for (const x of [-.77,.77]) wheel(d,x,.82*s,.23);
    for (let i=0; i<11; i++) d.box(-.6+.12*i,s*.823,.057,.02,.28,P.dark,1.79);
  }
}
function marker(d) {
  d.box(0,0,.41,.41,.062,P.rubber);
  d.put(cone,P.orange,0,.36,0,.164,.62,.164);
  d.cyl(0,0,.109,.103,P.white,.334);
  d.cyl(0,0,.074,.045,P.white,.51);
}
function pack(type) {
  if (!parts.has(type)) {
    const d = draft();
    type(d);
    parts.set(type,d.kit.geometry());
  }
  return parts.get(type);
}
const names = new Map([[shuttle,'passenger shuttles'],[stairs,'boarding stairs'],
  [dolly,'baggage containers'],[marker,'traffic cones']]);

export function terminalFleet() {
  const entries = new Map();
  function put(d,type,x,z,yaw=0) {
    const [a,b] = d.where(x,z), [u,v] = d.where(x+1,z);
    if (!entries.has(type)) entries.set(type,[]);
    entries.get(type).push([a,b,Math.atan2(b-v,u-a)+yaw]);
  }
  function detail(d,width,step,kinds) {
    for (const s of sides) {
      put(d,shuttle, s*39,-36.84,s>0?0:Math.PI);
      for (const u of [57, 68]) {
        for (const v of [-1,1]) put(d,marker,s*u,-29+v*.6);
      }
    }
    kinds.forEach((kind,i) => {
      const u = (i - (kinds.length - 1) / 2) * step;
      d.in(u,0,0,() => {
        for (const s of sides) {
          const x = 22.1*s;
          put(d,marker,x,-4.7);
          put(d,marker,x,32);
          d.plate(0,35.1+s*.66,4,.21,halo,.18);
          for (let j=-1; j<=1; j++) {
            const u = x + s * (j+1)*1.38;
            d.plate(u,-14,.154,8.86,halo,.172,.36*s);
          }
        }
        if (kind && i%2===0) put(d,stairs,-14,-12,-.13);
        if (!kind || i%2) {
          for (let j=-1; j<=1; j++) put(d,dolly,-18.2+j*3.52,-12,hash(i,j)*.113);
        }
        if (kind) {
          for (let k=0; k<7; k++) d.stain('oil', (hash(i,k)-.5)*5,7+hash(i,70+k)*6,
            .31+hash(k,i)*2,.18+hash(i,k)*1.12,hash(i,k)*5,true,.175);
        }
        // Stair parking space and faded walking route clear of the service lane.
        d.plate(-14,-15.3,9.1,.136,stripe,.173);
        d.plate(-14,-8.7,9.1,.136,stripe,.173);
        d.line(-17.1,-26,-17.1,-15.3,.21,halo,.17,1.4,.93);
        d.line(-15.1,-26,-15.1,-15.3,.21,halo,.17,1.4,.93);
      });
    });
    for (let x=-width/2+12; x<width/2-12; x+=26) {
      d.plate(x,-21.1,.68,2.4,P.joint,.168);
      for (let j=-4; j<=4; j++) d.plate(x,-21.1+.22*j,.52,.076,P.dark,.181);
      d.plate(x,-32.25,5.9,.113,umber,.177);
    }
  }
  function finish(group, elevation) {
    const mat = new THREE.Matrix4();
    for (const [type,list] of entries) {
      const mesh = new THREE.InstancedMesh(pack(type),paintMaterial(),list.length);
      mesh.name = names.get(type);
      mesh.userData.apronLighting = true;
      mesh.position.y = elevation + .138;
      mesh.castShadow = mesh.receiveShadow = true;
      list.forEach(([x,z,heading],i)=>mesh.setMatrixAt(i,mat.makeRotationY(heading).setPosition(x,0,z)));
      addBlocks(group,mesh,50,38,type===marker ? 1070 : 4200);
    }
    entries.clear();
  }
  return {detail,finish};
}

// Projecting bays read against the glass and cast shadows over the drop-off.
// Signage uses coloured panels and bay numbers on the pavement.
export function entrance(d, span) {
  for (const s of sides) for (let i = -2; i <= 2; i++) {
    const x = i * span * .164;
    d.box(x,s*24.91,5.32,.14,.84,azure,4.81);
    for (let j = -1; j <= 1; j++) {
      d.box(x+j*1.15,s*25.01,.66,.045,.13,P.cream,5.24);
      d.box(x+j*1.15,s*25.013,.45,.045,.064,P.white,5.06);
    }
    d.box(x+5.2,s*22.28,3.4,1,.93,pot,.61);
    d.box(x+5.2,s*22.28,3.7,1.16,.22,P.kerb,1.42);
    for (let k = -4; k<=4; k++) {
      d.taper(x+5.2+k*.36,s*22.28,.61,.83,.4+hash(i,k)*.52,hedge,1.58,0,.71,.82);
    }
    for (let j = -2; j <= 2; j++) {
      d.cyl(x+j*1.66,s*24.39,.13,1.18,P.steel,.64);
      d.cyl(x+j*1.66,s*24.39,.137,.14,P.plant,1.5);
    }
  }
}
