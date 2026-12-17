// Close-range details share the house frame. The kit is drawn in metres
// for a 16 by 12 m plot and scaled with the actual dwelling. Porch and
// awning depth are fractions of the lot so they fit between the rows.
import * as THREE from 'three';
import {draft,P} from './target-works.js';
import {tone,paintMaterial} from './target-core.js';
import {addBlocks} from './airfield-blocks.js';

const sheet=tone(0x8b9390,.88,.66), concrete=tone(0xb6aca3,.73,.55);
const gutter=tone(0x777c7c,.87,.62), trim=tone(0x6a5344,.91,.6);
const tiles=tone(0xa16e60,.82,.64), shade=tone(0x454748,.43,.39);
const details={
  lane(d) {
    d.plate(0,0,1,1,tone(0x6c6a68,.13,.62),.028);
    for (const s of [-1,1]) {
      d.plate(0,s*.479,1,.09,tone(0x847e78,.17,.48),.033);
      d.plate(0,s*.427,1,.022,tone(0x454443,.23,.52),.038);
      d.plate(0,s*.238,1,.09,tone(0x696766,.14,.58),.032);
    }
  },
  canopy(d) {
    for (const s of [-1,1]) {
      d.box(s*2.53,6.93,.13,.13,2.42,trim);
      d.box(s*2.53,6.01,.14,.19,2.66,trim);
    }
    d.box(0,6.74,5.75,.14,.24,trim,2.38);
    d.box(0,6.61,5.95,1.44,.15,tiles,2.54);
    d.box(0,6.95,6.44,.16,.16,gutter,2.44);
    d.box(-2.93,6.1,.19,.26,2.58,shade);
    d.box(3.58,6.41,.94,1.08,.31,concrete);
    d.plate(0,6.6,5.68,1.32,concrete,.053);
  },
  shop(d) {
    d.box(-2.84,6.32,8.58,.7,2.69,shade);
    d.box(-2.84,6.7,8.58,.12,.78,P.cream);
    d.box(-2.84,6.64,8.58,.35,.33,gutter,2.39);
    d.box(-2.84,6.39,8.9,.92,.86,P.roofBlue,2.7);
    d.box(-2.84,6.98,9.07,2.06,.12,gutter,2.6);
    for (let i=0;i<7;i++) {
      d.box(-6.53+i*1.21,7, .592,2.13,.076,P.cream,2.74);
      d.box(-6.16+i*1.21,6.8,.082,.131,1.77,P.steel,.71);
    }
    for(const s of [-1,1]) d.box(-2.84+4.3*s,7.72,.098,.114,2.7,concrete);
    d.box(4.58,6.38,3.75,.92,1.22,P.door);
    d.box(4.58,6.38,3.96,1.08,.11,sheet,1.22);
  },
  ridge(d) {
    // The underlying section uses the same 6.35 m eaves and 1.68 m rise.
    d.box(0,0,16.35,.24,.17,sheet,7.96);
    for (const s of [-1,1]) {
      d.box(0,s*6,16.57,.38,.16,gutter,6.22);
      d.box(0,s*6,16.6,.48,.088,sheet,6.36);
      d.box(s*7.59,s*6.17,.12,.1,6.27,gutter);
    }
  },
  wing(d) {
    d.box(4.12,6.98,5.13,2.05,3.11,concrete);
    d.box(4.12,8.02,3.43,.12,1.66,P.glass,.91);
    d.box(4.12,8.13,3.74,.38,.17,P.white,.8);
    d.taper(4.12,6.98,5.41,2.36,.73,sheet,3.11,0,.76,0);
    d.box(4.12,8.22,5.3,.17,.18,gutter,3.04);
    d.box(-4.44,6.13,3.27,.4,2.31,P.door);
    d.box(-4.44,6.28,4.43,.98,.24,P.roofRed,2.37);
  },
};
const catalogue=new Map();
function kit(name) {
  if (!catalogue.has(name)) {
    const d=draft();
    details[name](d);
    catalogue.set(name,d.kit.geometry());
  }
  return catalogue.get(name);
}
export function shopfronts(ctx) {
  const items=new Map();
  function add(name,x,z,l,w,h,yaw) {
    if (!items.has(name)) items.set(name,[]);
    items.get(name).push(x,z,l/16,w/12,h,yaw);
  }
  function place(x,z,l,w,h,yaw,id,pitched,side,room) {
    const angle=yaw+(side<0?Math.PI:0);
    if (pitched && id%4!==0) add('ridge',x,z,l,w,h/6.35,angle);
    if (id%5===0 || room<2) return;
    const type = id%7===0?'shop':id%3===0?'wing':'canopy';
    if (w>(type==='canopy'?6.4:5.1)*room) return;
    add(type,x,z,l,w,1,angle);
  }
  function lane(x,z,length,width,t) {
    if (length<2) return;
    add('lane',x,z,length*16,width*12,1,t);
  }
  function finish() {
    const m=new THREE.Matrix4(),scale=new THREE.Vector3(),colour=new THREE.Color();
    for (const [name,parts] of items) {
      const mesh=new THREE.InstancedMesh(kit(name),paintMaterial(),parts.length/6);
      mesh.name='residential '+name;
      mesh.position.y=ctx.elevation;
      for(let i=0;i<mesh.count;i++) {
        const j=i*6;
        m.makeRotationY(parts[j+5]);
        m.scale(scale.set(parts[j+2],parts[j+4],parts[j+3]));
        mesh.setMatrixAt(i,m.setPosition(parts[j],0,parts[j+1]));
        const v=name==='lane'?.88+.13*Math.sin(parts[j+1]*.13):.55+.47*Math.abs(Math.sin(parts[j+1]*.32));
        mesh.setColorAt(i,colour.setRGB(v,.11+v*.89,.26+v*.74));
      }
      mesh.receiveShadow=true;
      mesh.castShadow=name!=='lane';
      addBlocks(ctx.group,mesh,124,24,name==='lane'?2180:name==='shop'?663:854);
    }
    items.clear();
  }
  return {place,lane,finish};
}
