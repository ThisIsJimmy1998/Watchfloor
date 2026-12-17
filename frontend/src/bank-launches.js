// Two local launches. The first bends gently against her spring lines,
// the second hangs from a single buoy. Positions are measured from the
// actual wharf, so the ropes and the fenders match the new face.
import {unitBox} from './target-core.js';
import {draft,P} from './target-works.js';
import {marketLaunch} from './harbour-craft.js';
import {afloatHull} from './hull-reflection.js';
import {weatheredWorks} from './surface-finish.js';
import {TOWN} from './bank-layout.js';

const rope=unitBox.toNonIndexed();
const [x,z]=TOWN[29], [u,v]=TOWN[30];
const yaw=Math.atan2(z-v,u-x), length=Math.hypot(x-u,z-v);
const dx=(u-x)/length, dz=(v-z)/length;
const offset=4.13, along=length*.5;
const dock=[x+dx*along+dz*offset,z+dz*along-dx*offset,yaw,20.34,5.42,5];
const basin=[-109,-158,-.41,17.18,4.56,8];

function line(d,[x,y,z],[u,h,v]) {
  const len=Math.hypot(u-x,v-z), full=Math.hypot(len,h-y);
  d.put(rope,P.timber,(u+x)*.5,(y+h)*.5,(v+z)*.5,
    full,.071,.065,Math.atan2(z-v,u-x),Math.atan2(h-y,len));
}
function spring(d,a,b,sag) {
  const mid=a.map((v,i)=>(v+b[i])*.5-(i===1 ? sag : 0));
  line(d,a,mid);
  line(d,mid,b);
}

// Called in the village draft at the height of the top of the wall.
export function painters(d) {
  d.in(x,z,yaw,()=>{
    for (const [u,v,post] of [[-.437,.275,2.22],[.379,.193,length-2.22]]) {
      const cleat=[along+dock[3]*u,1.284+(u>0 ? .086 : 0)-2.85,-offset+v*dock[4]];
      spring(d,cleat,[post,.35,.606],.25);
    }
  });
  d.in(basin[0],basin[1],basin[2],()=>{
    d.cyl(14.71,0,.624,.69,P.steel,-.421);
    d.cyl(14.71,0,.51,.349,P.orange,.207);
    d.pole(14.71,0,.129,.487,P.cream,.536);
    d.hoop(14.71,0,.368,P.cream,.569);
    spring(d,[14.7,.624,0],[basin[3]*.379,1.367,-.193*basin[4]],.78);
  },-2.85);
}

// The two small lamps belong to the boat. Work in deck coordinates so
// their light stays attached to the rails while the launch rides a swell.
// This pass uses the existing paint, normal and daylight uniform.
const deckWash = /* glsl */ `
  if (wfSensor<.5 && wfPaneNight>.001) {
    vec3 tint = vec3(1.,.707,.408);
    vec3 wash = vec3(0.);
    float lens = 0.;
    for (int i=0;i<2;i++) {
      vec3 toLamp = wfBoatLamps[i]-wfSitePos;
      float radius = length(toLamp);
      float face = dot(normalize(wfSiteNormal),toLamp/max(radius,.001));
      float aim = smoothstep(-.18,.51,toLamp.y);
      float light = (.12 + .88*max(0.,face))*aim;
      wash += tint*light*(1.-smoothstep(2.1,5.6,radius))/(1.+radius*radius*.47);
      vec3 box = abs(toLamp)/vec3(.126,.048,.254);
      lens += 1.-smoothstep(.996,1.056,max(max(box.x,box.y),box.z));
      tint = vec3(.84,.927,1.);
    }
    totalEmissiveRadiance += wfPaneNight*(diffuseColor.rgb*wash*.62 +
      vec3(1.,.86,.623)*lens*1.62);
  }
`;

function deckFinish(lamps) {
  const base=weatheredWorks(), material=base.clone();
  material.onBeforeCompile=shader=>{
    base.onBeforeCompile(shader);
    shader.uniforms.wfBoatLamps={value:lamps};
    shader.fragmentShader='uniform vec3 wfBoatLamps[2];\n'+shader.fragmentShader.replace(
      '#include <roughnessmap_fragment>',deckWash+'\n#include <roughnessmap_fragment>');
  };
  material.customProgramCacheKey=()=>'wf-market-launch';
  return material;
}

export function launches(group) {
  const boats=[dock,basin].map(([x,z,yaw,l,w,seed])=>{
    const d=draft();
    const lamps=marketLaunch(d,l,w,seed);
    const paint=deckFinish(lamps);
    const boat=d.build(group,0,paint);
    const hull=boat.children[0].geometry;
    hull.addEventListener('dispose',()=>paint.dispose());
    boat.name='market launch';
    afloatHull(boat,hull,l,w);
    boat.position.set(x,0,z);
    boat.rotation.order='YZX';
    boat.rotation.y=yaw;
    return boat;
  });
  return t=>{
    for (let i=0;i<boats.length;i++) {
      const boat=boats[i], scale=i===1 ? 1 : .67;
      const q=.061*t+1.734*i;
      boat.position.y=scale*(.046*Math.sin(q)+.012*Math.sin(2.68*q));
      boat.rotation.x=scale*.014*Math.sin(q*.76);
      boat.rotation.z=scale*.0038*Math.sin(q*1.34);
    }
  };
}
