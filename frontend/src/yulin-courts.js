// Small apartment courts interspersed with shops along the coast road.
// The daylight facade, individual night windows and clean main driveway
// use the same dimensions in both views of the bay.
import * as THREE from 'three';
import {addBlocks} from './airfield-blocks.js';
import {draft, hash, P} from './target-works.js';
import {tone, paintMaterial} from './target-core.js';
import {cityFinish} from './city-finish.js';
import {compactKit} from './coastal-batches.js';

const finishes=[0xd6cdb4,0xc7b49e,0xb3b5b1,0xc2b295,0xc4b9a8,0xc1c1ae].map(c=>tone(c,.71,.56));
const accent=[P.brick,P.render,P.wall,P.roofGrey,P.cream];
const both=[-1,1];
export const courts={
  east:[[-2234,1],[-2012,1],[-1696,1],[-1557,-1],[-1496,1],[1000,1],[1615,1],[1760,-1],[1970,-1]],
  west:[[-1748,1],[-1826,-1],[-1626,-1],[-1430,-1],[-1152,1],[931,1],[1662,-1],[1876,-1]],
};

// Shared balcony frame and white rail. One transform per floor
// preserves the occlusion and the actual shadows of the projections.
function balconies(group,list) {
  const d=draft();
  d.box(0,0,7.68,2.66,.25,P.kerb,-.19);
  d.box(0,1.23,7.68,.19,.72,P.kerb,.06);
  for(const side of both) {
    d.box(side*3.7,0,.18,2.6,.78,P.kerb,.06);
    d.box(side*3.7,1.23,.13,.14,1.012,P.steel);
  }
  d.box(0,1.23,.13,.14,1.012,P.steel);
  d.box(0,1.23,7.68,.14,.098,P.galv,1);
  const mesh=new THREE.InstancedMesh(d.kit.geometry(),paintMaterial(),list.length);
  mesh.name='balconies';
  mesh.userData.apronLighting=true;
  mesh.castShadow=mesh.receiveShadow=true;
  const m=new THREE.Matrix4();
  list.forEach(([x,y,z,yaw],i)=>mesh.setMatrixAt(i,m.makeRotationY(yaw).setPosition(x,y,z)));
  addBlocks(group,mesh,189,58,13300);
}

function apartment(d,walls,rails,x,z,yaw,seed,storeys) {
  const w=17+3*hash(seed,17), l=22+8*hash(seed,41);
  const steps=3.06, h=steps*storeys, s=hash(seed,4)>.5?1:-1;
  const plaster=finishes[Math.floor(hash(seed,38)*finishes.length)];
  const frame=accent[Math.floor(hash(seed,25)*accent.length)];
  const [a,b]=d.where(x,z);
  walls.in(a,b,yaw,()=>{
    walls.box(0,0,l,w,h,plaster);
    walls.box(s*1.46,-w/2,6.78,4.8,h+2.4,frame);
    walls.box(-s*l*.285,w/2,6.75,2.84,h+.36,plaster);
    walls.box(s*l*.296,w/2,5.31,1.89,h-.04,frame);
    walls.box(0,0,l+.94,w+.97,.48,P.concrete,h-.13);
    walls.plate(0,0,l-.58,w-.61,P.roofFlat,h+.39);
    walls.box(1.46*s,-w/2,7.24,5.47,.32,P.concrete,h+2.41);
    for (const k of both) {
      const u=k*l*.296;
      for (let j=0;j<2;j++) {
        walls.box(u,j*2-2,3.51,1.72,1.37,P.galv,h+.36);
        walls.plate(u,j*2-2,3.22,1.39,P.steel,h+1.77);
      }
      // Recessed balconies on both street corners with raised rails.
      for(let i=1;i<storeys;i++) {
        const [dx,dz]=walls.where(u,w/2+1.45);
        rails.push([dx,3.06+i*steps,dz,yaw]);
      }
    }
  });
  // The driveway and porte-cochere are on the same side of every
  // building as the garden, independent of the road's orientation.
  d.in(x,z,yaw,()=>{
    d.plate(0,0,l+4.28,w+6.33,P.concrete,.092);
    d.box(0,w/2+2.25,7.52,5.24,.38,P.roofDark,3.12);
    d.box(0,w/2+.18,3.62,.45,2.88,P.glass);
    d.box(0,w/2+.412,.112,.13,2.88,P.cream);
    d.box(0,w/2+1.95,7.77,4.72,.18,P.fresh);
    for(const k of both) {
      d.box(3.29*k,w/2+4,.39,.42,3.16,P.cream);
      d.bulb(k*2.38,w/2+3.36,'warm',1.06,3.04);
    }
  });
}

export function courtyardBlocks(d,group,east,dz) {
  const fronts=draft(), rails=[], street=east?-555:-440;
  for(const [x,side] of east?courts.east:courts.west) {
    const seed=x+side*35, z=street+side*84+dz;
    const storeys=5+Math.floor(hash(seed,7)*7);
    d.in(x,z,0,()=>{
      d.claim(0,0,169,137,2);
      d.plate(0,0,168,136,P.lawn,.038);
      d.plate(0,0,151,24,P.concrete,.072);
      d.plate(0,side*3.5,7.7,151,P.kerb,.074);
      d.plate(0,-side*41,6.4,77,P.tarmac,.118);
      d.plate(0,0,156,7,P.tarmac,.122);
      for(const s of both) {
        d.plate(s*72,0,1.6,121,P.kerb,.071);
        d.plate(0,s*58,149,2.6,P.kerb,.071);
        for(const row of both) for(const c of [0,1]) {
          const u=s*(24+37*c), v=row*(31+hash(seed+s,c)*5);
          const k=seed+row*13+s*2+c;
          const n=storeys+Math.floor(hash(k,32)*3);
          apartment(d,fronts,rails,u,v,row>0?Math.PI:0,k,n);
          d.plate(u,row*16,3.84,13,P.fresh,.07);
          d.plate(u,row*51,3.06,13,P.gravel,.069);
          for(const off of [-14,13])
            d.streetTree(u+off,row*17,3.22,hash(k,off)<.21,true);
          for(const a of both) {
            const px=u+8*a;
            d.plate(px,row*7.54,7.41,6.32,P.old,.075);
            if(hash(k,a)>.22) d.car(px,row*7.52,Math.PI/2,k);
          }
        }
        d.lamps(-59,s*11,59,s*11,4,8);
        for(let i=-6;i<=6;i++) if(Math.abs(i)>0)
          d.streetTree(i*11+2.4*hash(seed,i),s*(66+hash(seed,i)*.94),2.72+.64*hash(i,seed),false,false);
      }
    },3);
  }
  const [mesh]=fronts.build(null,0,cityFinish()).children;
  mesh.name='apartments';
  mesh.position.y=3.06;
  mesh.userData.apronLighting=true;
  mesh.geometry=compactKit(mesh.geometry);
  group.add(mesh);
  balconies(group,rails);
}
