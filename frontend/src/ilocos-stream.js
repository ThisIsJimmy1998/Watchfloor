// A tributary draining the north-facing gorge. The incision, the bed
// and the switchback road all share one surveyed line and a steadily
// rising datum. Direction is upstream, from the gravel fan into forest.
import * as THREE from 'three';
import {curved} from './target-ground.js';
import {noise} from './island-relief.js';
import {hash} from './target-works.js';
import {paintMaterial} from './target-core.js';
import {seaTiles} from './target-water.js';
import {lightTime,rainNow,surfaceWet} from './night-light.js';

const path=[[10340,-2933],[10273,-3171],[10236,-3426],[10330,-3634],[10635,-3711],
  [10968,-3658],[11239,-3746],[11327,-4018],[11214,-4285],[10808,-4577],[10720,-4813],
  [10932,-5169],[11296,-5117],[11695,-4788],[12187,-4767],[12369,-4982],[12323,-5278],
  [12087,-5535],[12022,-5897],[12265,-6163],[12587,-6101],[12917,-5670],[13303,-5598],
  [13622,-5934],[13535,-6413],[13249,-6643]];
const line=curved(path,12);
const smooth=THREE.MathUtils.smoothstep;
const route=line.map(([x,z],i)=>{
  const [a,b]=line[Math.max(0,i-1)],[u,v]=line[Math.min(i+1,line.length-1)];
  const span=Math.hypot(u-a,v-b), f=i/(line.length-1);
  const r=Math.min(1,smooth(f,0,.09))*Math.min(1,smooth(1-f,0,.074));
  const width=(.41+.59*r)*(25-14*f+16*noise(x,z,217)+6*noise(z,x,43));
  const bend=6*noise(z,x,84);
  return {x,z,nx:(b-v)/span,nz:(u-a)/span,f,width,bend,
    y:3.24+54*f+58*f*f+58*f*f*f};
});

// Cut into the actual relief surface. The terrain slopes into the
// shoulder and remains under the entire width of the stream bed.
export function ravine(geometry) {
  const p=geometry.attributes.position;
  const distances=new Float32Array(p.count).fill(Infinity);
  const sectors=new Map();
  const key=(x,z)=>100*Math.floor(z/550)+Math.floor(x/550);
  for(const pt of route) for(let i=-1;i<=1;i++) for (let j=-1;j<=1;j++) {
    const k=key(pt.x+i*550,pt.z+j*550);
    if(!sectors.has(k)) sectors.set(k,[]);
    sectors.get(k).push(pt);
  }
  for(let i=0;i<p.count;i++) {
    const x=p.getX(i),z=p.getZ(i);
    if(x<9650 || z> -2935 || x>14240) continue;
    const list=sectors.get(key(x,z));
    if(!list) continue;
    let best=Infinity,here;
    for (const pt of list) {
      const d=(x-pt.x)**2+(z-pt.z)**2;
      if (d<best) { best=d; here=pt; }
    }
    const r=Math.sqrt(best);
    if (r>480) continue;
    distances[i]=r;
    const bank=here.width+87+16*noise(x,z,138);
    const lift=THREE.MathUtils.lerp(here.y-4.3,here.y+48,smooth(r,bank-39,bank+145));
    const rise=Math.max(p.getY(i),lift);
    const width=423+104*noise(x,z,177);
    const y=THREE.MathUtils.lerp(here.y-4.3,rise,smooth(r,bank-11,width));
    const close=smooth(r,bank+99,482);
    const cap=smooth(here.f,.938,.993);
    p.setY(i,THREE.MathUtils.lerp(y,p.getY(i),Math.max(close,cap)));
  }
  geometry.computeVertexNormals();
  return distances;
}

let surface;
function material() {
  if (surface) return surface;
  const base=paintMaterial({roughness:.85});
  surface=base.clone();
  surface.customProgramCacheKey=()=>'wf-canyon-water';
  surface.onBeforeCompile=shader=>{
    base.onBeforeCompile(shader);
    shader.uniforms.wfCurrent={value:seaTiles().grain};
    shader.uniforms.wfRiverClock=lightTime;
    shader.uniforms.wfRiverRain=rainNow;
    shader.uniforms.wfRiverWet=surfaceWet;
    const both='varying vec2 streamUV; varying float bedType;\n';
    shader.vertexShader=both+'attribute vec3 section;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\nstreamUV=section.xy; bedType=section.z;');
    shader.fragmentShader=both+'uniform sampler2D wfCurrent; uniform float wfRiverClock,wfRiverRain,wfRiverWet;\n'+shader.fragmentShader.replace(
      '#include <roughnessmap_fragment>',`
        vec4 rough = texture2D(wfCurrent,streamUV/vec2(169.,27.));
        vec4 current = texture2D(wfCurrent,streamUV/vec2(1780.,236.));
        vec4 gravel = texture2D(wfCurrent,streamUV/vec2(49.,32.));
        if (wfSensor<.5) {
          float water = 1.-smoothstep(.06,.45,bedType);
          float grit = dot(vec3(.31,.34,.35),vec3(rough.r,current.b,gravel.b));
          float white = smoothstep(.61,.93,grit+.19*current.g);
          vec4 pebble = texture2D(wfCurrent,streamUV/vec2(459.,321.));
          vec4 grove = texture2D(wfCurrent,streamUV/vec2(4284.,1634.));
          float broken = .39*pebble.b+.29*gravel.g+.18*current.b+.14*grove.a;
          float verge = smoothstep(.36,.61,broken);
          diffuseColor.rgb *= .63+.46*grove.a+.33*verge;
          float bank = smoothstep(.45,.93,bedType)*(1.-smoothstep(1.12,1.96,bedType));
          diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.047,.084,.034),
            bank*smoothstep(.4,.68,.48*grove.r+.35*pebble.g+.17*rough.r));
          diffuseColor.rgb *= .52+.69*grit+.17*gravel.r;
          // Fine ripples and broken foam travel downstream. Large
          // standing waves remain tied to the rocks in the bed. Both
          // layers wrap by whole texture cycles at the hour boundary.
          float hour=wfRiverClock/3600.;
          vec2 flow=streamUV/vec2(163.2,9.4)+vec2(hour*30.,(current.g-.5)*.32);
          vec4 fast=texture2D(wfCurrent,flow);
          vec4 wake=texture2D(wfCurrent,streamUV/vec2(42.,4.8)+vec2(hour*91.,.17*fast.a));
          float rapids=smoothstep(.35,.77,.5*pebble.r+.34*current.b+.16*gravel.a);
          float whiteWater=white*.41+smoothstep(.51,.87,.44*fast.r+.32*wake.b+.24*rough.g)*
            (.14+.68*rapids+.34*wfRiverRain);
          diffuseColor.rgb*=1.-.19*wfRiverWet*(1.-water);
          diffuseColor.rgb+=water*vec3(.17,.21,.19)*whiteWater;
          diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.42,1.08,.77),
            water*wfRiverWet*.83);
          float runoff=1.-smoothstep(.21,1.01,abs(bedType-.85));
          diffuseColor.rgb*=1.-.23*runoff*wfRiverWet;
        }
        #include <roughnessmap_fragment>
      `);
  };
  return surface;
}

// A V-shaped channel with a graded service road on the right bank.
// Work outward from the channel in stations, one ribbon per material.
export function channelSurface({group,woods,routes}) {
  const pos=[], color=[], tone=[], profile=[], index=[];
  const start=[.038,.112,.097], shoal=[.072,.172,.143], gravel=[.35,.291,.199],
    dark=[.085,.069,.046], fern=[.036,.083,.026], earth=[.176,.124,.072],
    track=[.14,.124,.1], paving=[.085,.09,.086], marker=[.59,.54,.405];
  const lane=[];
  let n=0;
  for(let i=0;i<route.length;i++) {
    const {x,z,nx,nz,width:w,bend,f,y}=route[i];
    const u=23*noise(x,z,177)+9*noise(z,x,67);
    const reach=29+u;
    const channel=13*noise(z,x,146)+3.8*noise(x,z,51);
    const uneven=6*noise(x,z,28)+12*noise(z,x,72);
    const grove=11*noise(x,z,97)+13*noise(z,x,213);
    const road=w+61+u*.61;
    const section=[
      [-w-126,-6,fern,2],[-w-113,5+grove*.48,fern,2],[-w-80,7+u*.35+grove*.41,fern,2],
      [-w-reach*1.36,4+u*.19,fern,1.76],[-w-reach*.67,1.88,gravel,1],[-w-3,.23,dark,1],
      [-w,0,shoal,0],[-w*.75,0,start,0],[0,0,start,0],[w*.72,0,shoal,0],[w,0,shoal,0],
      [w+2.4,.19,dark,1],[w+reach*.57,1.3+u*.07,gravel,1],[w+reach,3,fern,1.75],
      [road-9,5.65,fern,2],[road-5.1,6.66,track,2],[road-3.65,6.7,paving,2],
      [road-.116,6.73,paving,2],[road-.085,6.74,i%2?marker:paving,2],
      [road+.085,6.74,i%2?marker:paving,2],[road+.116,6.73,paving,2],
      [road+3.65,6.7,paving,2],[road+5.1,6.66,track,2],[road+15,6.81,fern,2],
      [w+114,5+u*.47,fern,2],[w+124,-6,fern,2]
    ];
    n=section.length;
    const cap=smooth(f,0,.008)*smooth(1-f,.009,.055);
    for (let j=0;j<n;j++) {
      const [offset,h,base,type]=section[j];
      const at=pos.length/3;
      const stream=1.-smooth(Math.abs(offset)-w,1,44);
      const left=THREE.MathUtils.clamp(-offset/w,-1,1);
      const shift=stream*(channel+THREE.MathUtils.clamp(.61*uneven,-.31*w,.31*w)*left);
      const distance=offset+bend+shift;
      const k=(type===0?.9:.79)+(type===0?.24:.37)*hash(i,j);
      const centre=1.-smooth(Math.abs(offset)-w,-1,4);
      const capHeight=f<.5?-1:2.62;
      // The water reaches the main river. Its banks and the road
      // emerge more gradually from the existing gravel on both sides.
      const fade=smooth(f,.014,.058);
      const join=THREE.MathUtils.lerp(fade,1,smooth(1.-Math.abs(offset)/(w+19),-.15,.37));
      const py=THREE.MathUtils.lerp(capHeight,y+h,cap*join);
      const px=x+nx*distance,pz=z+nz*distance;
      pos.push(px,py,pz);
      // Both painted edges follow the same bend. Use their midpoint
      // and the local crown height for the vehicles on the mountain road.
      if(j===18 && f>.065 && f<.919)
        lane.push([px+nx*.085,pz+nz*.085,py-.019]);
      profile.push(i*12,distance,type);
      color.push(k*base[0],k*base[1],k*base[2]);
      tone.push(.32-.25*centre,.59-.093*centre);
      if (j>0 && i>0) index.push(at-n-1,at,at-1,at-n-1,at-n,at);
      if (cap*join===1 && [1,2,3,13,14,23,24].includes(j) && hash(i,j+144)>.34-.52*noise(px,pz,190) && group.userData.ground.chart.at(px,pz).shore< -24) {
        const r=4.2+6*hash(i,j+81);
        woods.push([px,py-.27*r,pz,r]);
        if ([1,2,3,24].includes(j) && hash(i+j,161)>.17) {
          woods.push([px+3.5,py-.31*r,pz-5.5,r*1.24]);
          woods.push([px-5,py-.4*r,pz+5,r*.93]);
        }
      }
    }
  }
  routes.road(lane,{seed:2259,width:7.3,speed:8.75,period:58,spacing:0});
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(color,3));
  g.setAttribute('tone',new THREE.Float32BufferAttribute(tone,2));
  g.setAttribute('section',new THREE.Float32BufferAttribute(profile,3));
  g.setIndex(index);
  g.computeVertexNormals();
  const stream=new THREE.Mesh(g,material());
  stream.name='headwaters';
  stream.receiveShadow=true;
  group.add(stream);
}
