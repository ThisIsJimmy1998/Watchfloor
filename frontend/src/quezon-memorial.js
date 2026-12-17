// The open lantern of the Quezon memorial. Three marble shafts leave
// daylight between them. The upper gallery bridges them just below the
// gilded wings. Ground distances and sculptural detail are approximate.
import * as THREE from 'three';
import {P, hash} from './target-works.js';
import {tone} from './target-core.js';
import {footpath} from './town-life.js';

const tau=Math.PI*2;
const marble=tone(0xe2e0d6,.78,.54), shade=tone(0xb9b8af,.77,.56);
const bronze=tone(0x585148,.85,.53), gold=tone(0xaa8958,.9,.61);
const lawn=tone(0x496334,.16,.5), hedge=tone(0x284723,.21,.54);
const pavers=tone(0x996d59,.24,.64), tiles=tone(0xc7a188,.27,.61);
const drum=new THREE.CylinderGeometry(1,1,1,100).toNonIndexed();
const disc=new THREE.CircleGeometry(1,144).rotateX(-Math.PI/2).toNonIndexed();
const sphere=new THREE.SphereGeometry(1,16,12).toNonIndexed();
const round=(d,r,y,h,mat)=>d.put(drum,mat,0,y+h*.5,0,r,h,r);

function polygon(vertices,depth=0) {
  const shape=new THREE.Shape(vertices.map(([x,z])=>new THREE.Vector2(x,-z)));
  const g=depth ? new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:false}) :
    new THREE.ShapeGeometry(shape).toNonIndexed();
  return g.rotateX(-Math.PI/2);
}
const prism=polygon([[-.5,-.39],[-.39,-.5],[.39,-.5],[.5,-.39],
  [.5,.39],[.39,.5],[-.39,.5],[-.5,.39]],1);
const mound=polygon([[40,-3.2],[48,-13],[55,-14.4],[55,14.4],[48,13],[40,3.2]]);
const marblePale=[marble,shade,tone(0xcdcac5,.78,.53),tone(0xdad8d3,.75,.56)];

function guardian(d) {
  const robe=tone(0xb0aca1,.8,.56), edge=tone(0xc5a773,.92,.58);
  d.put(prism,marble,0,57.12,0,3.9,1.12,3.64);
  // Folded drapery, head, swept feathers and a wreath. A shallow taper
  // on individual feathers keeps the wings fine in the silhouette.
  d.taper(0,0,2.32,2.62,4.35,robe,58.24,0,.67,.61,.12,0);
  for(let j=0;j<12;j++) d.in(0,0,j*tau/12,()=>{
    d.taper(1.1,0,.24,.46,3.95,j%3?robe:shade,58.34,0,.6,.25,-1.32,0);
  });
  d.put(sphere,shade,.13,62.66,0,1.02,1.34,1.04);
  d.put(sphere,edge,.18,64.11,0,.69,.86,.67);
  d.put(sphere,marble,.36,64,0,.57,.67,.55);
  for (const s of [-1,1]) {
    d.put(sphere,marble,.71,62.29,s*.87,.46,.38,1.08,.49*s);
    for(let j=0;j<9;j++) {
      const span=4.91+j*.311;
      d.taper(-.6+j*.112,s*(.49+j*.067),.36,.255,span,
        j%3?gold:edge,62.31-.08*j,0,.17,.3,-3.1-.72*j,s*(3.3+.46*j));
    }
  }
  d.put(new THREE.TorusGeometry(.84,.123,8,32).rotateY(Math.PI/2).toNonIndexed(),
    bronze,1.39,62.45,0,1,1,1);
}

function gallery(d,y,l,h) {
  for(let i=0;i<3;i++) d.in(0,0,.21+tau*(i+.5)/3,()=>{
    d.box(4.1,0,l,14.37,h,marble,y);
    d.box(4.1+l*.5+.03,0,.11,12.14,.27,shade,y+.42);
    d.box(4.1,0,l+.42,14.5,.21,marble,y+h);
    d.box(4.1,0,l+.46,13.45,.127,bronze,y-.126);
  });
}

function terrace({d,b,lights,walks,elevation}) {
  d.put(disc,pavers,0,.138,0,73,1,73);
  for (const r of [41.04,46.6,57,59.2,63.5,71.7]) {
    d.arc(0,0,r,0,tau,r===57?.42:.17,tiles,.154,141);
  }
  for(let i=0;i<9;i++) {
    d.in(0,0,.21+i*tau/9,()=>{
      // The grass beds are inset from the walk, edged by a low hedge.
      d.put(mound,hedge,0,.161,0,1,1,1);
      d.put(mound,lawn,2.42,.166,0,.95,1,.88);
      for(const s of [-1,1]) {
        d.run(40,s*3.2,48,s*13,.37,.17,hedge,.169);
        d.run(48,s*13,55,s*14.4,.37,.17,hedge,.169);
      }
      b.box(55,0,.5,29,.15,hedge,.161);
      if (i%3) return;
      for (const side of [-1,1]) {
        b.box(42,side*5.87,1.27,.83,.43,P.steel,.138,.06);
        lights.lamp(...d.where(42,side*5.87),'warm',.8,.63);
      }
    });
  }
  const ring=Array.from({length:124},(_,i)=>[59.4*Math.cos(tau*i/124),59.4*Math.sin(tau*i/124)]);
  walks.push(footpath(ring,{loop:true,count:27,width:1.94,height:elevation+.154,seed:3196}));
}

export function memorial(ctx) {
  const {d,b,lights}=ctx;
  terrace(ctx);
  for(let i=0;i<11;i++) round(d,38.92-i*.82,.166+i*.189,.19,i===10?P.fresh:marble);
  round(d,28.23,2.24,.43,shade);
  round(d,27.66,2.66,5.08,marble);
  round(d,27.73,3.31,3.76,P.glass);
  round(d,28.29,7.72,.38,shade);
  round(d,28.55,8.07,.38,marble);
  round(d,27.42,8.45,.17,P.fresh);
  round(d,13.26,8.61,.54,shade);
  round(d,12.72,9.15,.49,marble);
  round(d,11.9,9.64,.47,P.old);
  round(d,7.84,10.11,1.1,P.glass);
  for (let j=0;j<72;j++) d.in(0,0,j*tau/72,()=>{
    b.box(27.81,0,.74,.48,5.22,marble,2.65);
    b.box(27.74,1.19,.111,.07,3.76,bronze,3.31);
    b.box(27.79,1.17,.14,2.3,.078,bronze,6.19);
    b.box(27.79,1.17,.23,2.3,.19,shade,3.44);
    if(j%4===0) lights.lamp(...d.where(27.82,1.1),'warm',.6,4.3);
  });
  gallery(d,10.23,4.2,2.15);
  gallery(d,50.85,3.23,1.31);
  gallery(d,55.02,3.42,1.73);
  for(let i=0;i<3;i++) d.in(0,0,.21+i*tau/3,()=>{
    for (const s of [-1,1]) {
      b.box(8.21,s*2.32,1.74,.21,43.51,shade,11.43);
      b.box(8.21,s*2.45,1.43,.14,43.73,marble,11.38);
    }
    d.put(prism,shade,8.21,8.59,0,5.17,48.61,4.61);
    // Small seams in stonework remain real relief in a close inspection.
    for(let j=0;j<26;j++) {
      const r=hash(i,j),y=8.87+1.856*j;
      const ink=marblePale[r<.55?0:r<.62?1:r<.77?2:3];
      d.put(prism,ink,8.21,y,0,5.28,1.826,4.71);
      for (const s of [-1,1]) b.box(10.87,s*1.82,.19,.21,1.87,marble,y-.014);
    }
    d.put(prism,marble,8.21,56.56,0,5.46,.69,5.04);
    d.in(8.21,0,0,()=>guardian(d));
    for (const z of [-1.7,0,1.7]) {
      b.box(12.11,z,.57,.56,.61,bronze,9.21);
      lights.lamp(...d.where(12.11,z),'warm',.8,9.96);
    }
    lights.lamp(...d.where(8.22,0),'warm',.91,66.21);
  });
  // Visitors can look up the centre through the two open galleries.
  round(d,2.91,11.18,.26,marble);
  round(d,2.46,11.44,.32,bronze);
  round(d,2.16,11.76,.23,gold);
}
