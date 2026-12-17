// Northern Quezon City, from the oblique views of the wooded water
// catchment and the overhead view of Manila. The fingers of the lake,
// individual streets and the relief between them are approximations.
import * as THREE from 'three';
import {noise} from './island-relief.js';
import {hash,P} from './target-works.js';
import {paintMaterial} from './target-core.js';
import {seaTiles} from './target-water.js';
import {lightTime,rainNow} from './night-light.js';
import {footpath} from './town-life.js';

export const northCentres=[
  [-7430,-4450,.28,4,438,22],[-4682,-6385,.35,6,622,31],
  [-1871,-9390,-.46,4,512,22],[531,-5260,-.23,8,464,32],
  [4236,-4311,.21,6,508,21],[7566,-6156,-.39,4,533,26],
  [-3865,-12476,.47,4,532,27]
];

// The avenues continue at the same coordinates used for the inner city.
export const northWays=[
  [[-7423,-3072],[-7705,-4931],[-7111,-8318],[-6460,-10367],[-6944,-13011],[-5641,-15357]],
  [[-5795,-3072],[-5840,-4640],[-5280,-7324],[-4819,-8870],[-4890,-11192],[-3463,-12476],[-3201,-15350]],
  [[-4221,-3072],[-3922,-5328],[-3413,-7345],[-3897,-9068],[-2585,-12412],[-1336,-15352]],
  [[-3092,-3072],[-2972,-4471],[-2025,-6317],[-2252,-8343],[-1693,-10809],[-312,-12734],[367,-15354]],
  [[-1109,-3072],[-1051,-4629],[-515,-5591],[85,-6723],[215,-9034],[1079,-10811],[1589,-13039],[2325,-15354]],
  [[-1663,-3072],[-1786,-4466],[-2025,-6317],[-3897,-9068],[-7126,-9374],[-8190,-9273]],
  [[-560,-3072],[-230,-3883],[1153,-4776],[2241,-5408],[4054,-5701],[5374,-6335],[6841,-7499],[7797,-9747],[8378,-11544],[8699,-12612]],
  [[1254,-3072],[1672,-4110],[2241,-5408],[1797,-5835],[85,-6723],[-1920,-7396],[-3413,-7345],[-5280,-7324],[-8190,-6653]],
  [[2451,-3072],[2524,-4393],[2241,-5408]],
  [[3015,-3072],[4104,-4626],[5459,-5211],[6723,-5458],[8700,-5819]],
  [[3724,-3072],[4802,-4195],[5374,-6335],[4543,-6390]],
  [[5324,-3072],[6047,-4180],[6723,-5458],[6841,-7499],[8702,-8290]],
  [[8340,-3072],[7867,-4671],[7723,-6031],[8423,-7012],[8700,-7347]],
  [[-8191,-5050],[-5840,-4640],[-2972,-4471],[-1051,-4629],[1153,-4776],[1672,-4110],[4104,-4626]],
  [[-8190,-12208],[-6490,-12511],[-4890,-11192],[-2254,-11718],[-1693,-10809],[1079,-10811]],
  [[-8190,-14568],[-6980,-14211],[-4556,-14219],[-2071,-13531],[245,-14078],[2069,-14763]]
];

const ease=(a,b,u)=>THREE.MathUtils.smoothstep(u,a,b);
const fingers=[
  [2550,-7800,1060,750],[3000,-8150,1480,410],[3720,-8560,912,476],
  [3170,-8830,450,1090],[2480,-8810,268,840],[3990,-9280,269,921],
  [4570,-9060,520,220],[4520,-8310,630,216],[1940,-8160,430,386],
  [2810,-7490,861,510],[3710,-7850,469,231],[3380,-9565,348,302],
];
const step=32, left=64, top=-15360, cols=252, rows=310;
export const waterLevel=56.4;

function basin(x,z) {
  const drift=noise(x,z,614),tree=noise(z,x,167),grit=noise(x,z,76);
  const u=x+206*drift+70*tree+21*grit, v=z+144*noise(z,x,471)+58*grit;
  const grove=1-Math.hypot((u-3650+(v+9450)*.27)/2580,(v+10140)/4140);
  const upper=1-Math.hypot((u-5700)/1900,(v+13080)/2870);
  const irregular=.065*tree+.07*drift;
  const band=Math.max(grove,upper)+irregular;
  const fade=ease(-.05,.15,band)*ease(-15360,-14520,z);
  if (fade<=0) return [0,0];
  let rim=10000;
  for(const [a,b,w,h] of fingers) {
    const r=Math.sqrt(((u-a)/w)**2+((v-b)/h)**2);
    rim=Math.min(rim,(r-1)*Math.min(w,h));
  }
  // The south side is an engineered bank rather than a natural inlet.
  const wall=z+7215+(x-2520)*.105;
  rim=Math.max(wall,rim);
  const wet=1-ease(-12,5,rim);
  const hills=ease(100,1450,rim)*(1-ease(-220,0,wall-rim));
  const ridges=83+88*noise(x,z,2070)+65*drift+35*tree+15*grit;
  const lift=ease(10,490,rim)*(24+25*tree+9*grit)+hills*(29+ridges*.9);
  const edge=Math.max(fade,1-ease(18,232,rim));
  return [edge*(waterLevel+lift),wet];
}

// A single indexed surface under trees and lake, with the same triangle
// split for the height lookup. Trees are planted off the wet triangles.
export function basinSurface(plan,elevation) {
  const count=cols*rows,position=new Float32Array(count*3),color=new Float32Array(count*3);
  const tone=new Float32Array(count*2),water=new Float32Array(count),index=[];
  const west=left, north=top;
  const pigment=new THREE.Color(),dark=new THREE.Color(0x1c3427),pale=new THREE.Color(0x526939);
  for (let j=0,k=0;j<rows;j++) for (let i=0;i<cols;i++,k++) {
    const x=west+step*i,z=north+step*j;
    const [lift,wet]=basin(x,z);
    position[3*k]=x;
    position[3*k+1]=elevation+(lift>0?lift:-.98);
    position[3*k+2]=z;
    water[k]=wet;
    tone[k*2]=.39-.34*wet;
    tone[k*2+1]=.44-.048*wet;
    const patch=.37+.73*noise(x,z,516)+.44*noise(z,x,224)+.36*noise(x,z,80);
    pigment.lerpColors(dark,pale,Math.min(1,Math.max(0,patch)));
    pigment.multiplyScalar(.84+.37*hash(k,4142));
    pigment.toArray(color,3*k);
    if (lift>0) plan.stamp(x,z,step*2.74,step*2.74,0,wet>.4?0x193137:0x304c32,0,6);
    if (i && j && (lift>0 || position[(k-cols)*3+1]>elevation ||
      position[(k-1)*3+1]>elevation || position[(k-cols-1)*3+1]>elevation)) {
      index.push(k-cols-1,k-1,k-cols,k-cols,k-1,k);
    }
  }
  function sample(x,z) {
    const u=(x-west)/step,v=(z-north)/step;
    if(u<0 || v<0 || u>=cols-1 || v>=rows-1) return {height:elevation,wet:0};
    const ix=Math.floor(u),iz=Math.floor(v),a=u-ix,b=v-iz,k=iz*cols+ix;
    function blend(arr,stride,off) {
      const t=d=>arr[stride*(k+d)+off];
      return a+b<=1?t(0)*(1-a-b)+t(1)*a+t(cols)*b:
        t(cols+1)*(a+b-1)+t(1)*(1-b)+t(cols)*(1-a);
    }
    return {height:Math.max(elevation,blend(position,3,1)),wet:blend(water,1,0)};
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(position,3));
  g.setAttribute('color',new THREE.BufferAttribute(color,3));
  g.setAttribute('tone',new THREE.BufferAttribute(tone,2));
  g.setAttribute('water',new THREE.BufferAttribute(water,1));
  g.setIndex(index);
  g.computeVertexNormals();
  return {geometry:g,sample};
}

function lakeMaterial() {
  const base=paintMaterial({roughness:.93});
  const m=base.clone();
  m.customProgramCacheKey=()=>'wf-mesa';
  m.onBeforeCompile=shader=>{
    base.onBeforeCompile(shader);
    shader.uniforms.wfMesaGrain={value:seaTiles().grain};
    shader.uniforms.wfMesaTime=lightTime;
    shader.uniforms.wfDrops=rainNow;
    const common='varying vec2 grove; varying float lake;\n';
    shader.vertexShader=common+'attribute float water;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\ngrove=position.xz; lake=water;');
    shader.fragmentShader=common+'uniform sampler2D wfMesaGrain; uniform float wfMesaTime,wfDrops;\n'+
      shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
        vec2 turn = vec2(.8*grove.x-.6*grove.y,.6*grove.x+.8*grove.y);
        vec3 rough = texture2D(wfMesaGrain,grove/1930.).rgb;
        vec3 tree = texture2D(wfMesaGrain,turn/1291.).gba;
        float mottled = .88 + .85*(rough.b-.5) + .61*(tree.g-.5) + .32*(tree.b-.5);
        float wet = smoothstep(.25,.65,lake + .26*(rough.b-.44)+.11*(tree.b-.5));
        if (wfSensor<.5) {
          vec3 bank = mix(diffuseColor.rgb,vec3(.097,.088,.05),
            smoothstep(.12,.44,lake)*(1.-smoothstep(.47,.65,lake)));
          float ripples = texture2D(wfMesaGrain,turn/vec2(340.,153.)+vec2(.0021*wfMesaTime,.0008*wfMesaTime)).g;
          float winds = texture2D(wfMesaGrain,turn/vec2(5850.,3430.)+.00012*wfMesaTime).a;
          float sky = pow(1.-clamp(dot(normalize(vViewPosition),normalize(vNormal)),0.,1.),3.);
          vec3 still = mix(vec3(.009,.026,.026),vec3(.043,.081,.081),winds);
          still += vec3(.086,.106,.131)*sky;
          still *= .81+.36*ripples+wfDrops*.18;
          diffuseColor.rgb = mix(bank*mottled,still,wet);
        } else {
          diffuseColor.rgb *= mix(.79+.21*mottled,1.,wet);
        }
        #include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor,.36+.22*wfDrops,wet);
      `);
  };
  return m;
}

// The dam crest doubles as a walking route. Keep it above the wet
// triangles even at the outer ends where the embankment takes over.
function crest({b,d,elevation,walks,lights,trees},sample) {
  const angle=Math.atan(.105),h=waterLevel;
  d.in(2686,-7232.43,angle,()=>{
    b.box(0,0,1360,16,11.4,P.wall,h-7.2);
    b.box(0,0,1361,15.7,.28,P.old,h+4.2);
    for(const side of [-1,1]) {
      b.box(0,7.59*side,1362,.49,1.14,P.kerb,h+4.47);
      for(let j=-653;j<670;j+=35) b.box(j,7.87*side,.56,.32,9.44,P.old,h-4.75);
    }
    for(let j=-630;j<=630;j+=90) {
      b.box(j,5.2,.22,.22,6.9,P.galv,h+4.48);
      b.box(j,4.7,.69,1.54,.22,P.white,h+11.18);
      lights.lamp(...d.where(j,4.7),'warm',.79,h+11.02);
    }
    walks.push(footpath([d.where(-565,-3.9),d.where(560,-3.9)],
      {height:elevation+h+4.49,count:18,seed:753,width:2.4}));
    b.box(-79,-88,4.73,163,1.61,P.old,h+2.8);
    for(let k=25;k<154;k+=25) b.box(-79,-k,2.75,2.75,13.3,P.old,h-10.5);
    d.cyl(-79,-166,9,22,P.wall,h-15);
    d.cyl(-79,-166,10.3,1.24,P.kerb,h+6.91);
    b.box(-79,-166,10,9,5.77,P.cream,h+8.15);
    b.box(-79,-166,11.4,10.1,.81,P.steel,h+13.88);
    for (let k=0;k<5;k++) b.box(-82.69+1.84*k,-161.45,1.38,.08,1.73,P.glass,h+10.44);
    lights.lamp(...d.where(-79,-162),'cool',.67,h+10.91);
  });
  for(let i=0;i<60200;i++) {
    const x=left+step*(cols-1)*hash(i,7521),z=top+step*(rows-1)*hash(i,1144);
    const {height,wet}=sample(x,z);
    if (height<elevation+1.25 || wet>.02 || Math.abs(z+7215+(x-2520)*.105)<17) continue;
    const r=3.16+9.33*hash(i,2222);
    trees.push([x,height-.45,z,r]);
    if(hash(i,103)>.61) {
      const p=sample(x+6,z-7);
      if(p.wet<.01) trees.push([x+6,p.height-.36,z-7,r*.94]);
    }
  }
}

export function watershed(ctx) {
  const {geometry,sample}=basinSurface(ctx.plan,ctx.elevation);
  const surface=lakeMaterial();
  const m=new THREE.Mesh(geometry,surface);
  m.name='La Mesa forest and reservoir';
  m.receiveShadow=m.castShadow=true;
  ctx.group.add(m);
  const ground=ctx.group.userData.ground, previousHeight=ground.heightAt;
  ground.heightAt=(x,z)=>x>=left && x<=left+step*(cols-1) && z>=top && z<=top+step*(rows-1) ?
    sample(x,z).height : previousHeight(x,z);
  crest(ctx,sample);
  return {dispose(){surface.dispose();}};
}
