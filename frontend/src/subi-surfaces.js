// Paved courtyards, worn coral at the public works sites and orchard
// rows share one draw. Map the long dimension of each parcel in metres,
// so seams and drains run along the local streets at every magnification.
import * as THREE from 'three';
import {weatheredWorks} from './surface-finish.js';
import {ground} from './subi-coast.js';

const texture = /* glsl */ `
  if (wfSensor < .5) {
    vec2 p = wfLot.xy, parcel = p + 100.*wfLot.ww;
    float wear = wfLot.z;
    vec4 mottling = texture2D(wfMasonry, parcel/67.);
    vec4 gravel = texture2D(wfMasonry, parcel/212.);
    vec4 stain = texture2D(wfMasonry, parcel/1600.);
    vec4 growth = texture2D(wfMasonry, parcel/4900.);
    float detail = max(fwidth(p).x, fwidth(p).y);
    float fade = 1.-smoothstep(.26,1.72,detail);
    float green = smoothstep(.32,.76, .24*growth.b+.39*stain.r+.24*gravel.g+.13*mottling.a);
    float dust = .36*mottling.r+.41*gravel.b+.23*stain.a;
    vec3 soil = mix(vec3(.079,.065,.05),vec3(.242,.205,.152),dust);
    if (wear > 1.5) {
      // Dark green market gardens. The raised beds fade before the
      // orchard becomes small enough to alias into bands of pixels.
      float line = .5 + .5*cos(2.15*p.x+.42*gravel.a+.32*mottling.r);
      float row = smoothstep(.57,.92,line)*fade;
      float brown = smoothstep(.36,.76,.44*growth.a+.28*gravel.g+.28*stain.b);
      vec3 herb = diffuseColor.rgb * vec3(.69,.82,.84);
      herb *= (.55+.47*green+.23*mottling.a+.17*gravel.g)*(1.-.22*row);
      diffuseColor.rgb = mix(herb,soil,.48*brown*brown);
    } else {
      // Old poured slabs showing through the gravel, with a few scored
      // joints, pale lime deposits, drains and dark worn panels.
      vec2 cell = p/vec2(4.8,5.72);
      vec4 panel = texture2D(wfMasonry,(floor(cell)+.5)/256.);
      vec2 delta=abs(fract(cell+.5)-.5)*vec2(4.8,5.72);
      float edge=min(delta.x,delta.y);
      float seam=1.-smoothstep(.015,.061+detail*.56,edge);
      float cracks=1.-smoothstep(.012,.037+detail*.73,
        abs(p.x-3.91-.227*p.y-1.1*stain.b-.47*gravel.b-.17*mottling.g));
      float chipped = smoothstep(.45,.71,.58*stain.r+.27*panel.g+.15*gravel.b);
      vec3 slab = diffuseColor.rgb*vec3(.82,.81,.81);
      slab *= (.77+.18*panel.r+.31*dust)*(.93+.14*stain.b);
      slab *= 1.-fade*(seam*.41+cracks*.48)*(.5+.5*gravel.r);
      vec3 lime = mix(soil,vec3(.292,.275,.234),smoothstep(.38,.77,dust));
      float broken = smoothstep(.37,.72,.28*growth.r+.34*stain.a+.38*gravel.b);
      vec3 rubble = mix(lime,slab,broken*(.45+.55*chipped));
      vec3 scrub = mix(vec3(.037,.065,.04),vec3(.123,.127,.063),gravel.r);
      rubble = mix(rubble,scrub,green*(.55+.34*growth.g));
      rubble *= .61+.57*mottling.g+.24*gravel.b;
      diffuseColor.rgb = mix(slab,rubble,wear);
    }
  }
`;

let lotFinish;
function material() {
  if (lotFinish) return lotFinish;
  const shared = weatheredWorks(), finish = shared.clone();
  finish.customProgramCacheKey = () => 'wf-island-lots';
  finish.onBeforeCompile = shader => {
    shared.onBeforeCompile(shader);
    const both = 'varying vec4 wfLot;\n';
    shader.vertexShader = both + 'attribute vec4 parcelUV;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\nwfLot=parcelUV;');
    shader.fragmentShader = both + shader.fragmentShader.replace(
      '#include <roughnessmap_fragment>', texture+'\n#include <roughnessmap_fragment>');
  };
  return lotFinish = finish;
}

export function parcels(group,d) {
  const position=[], normal=[], tone=[], colors=[], lot=[];
  const tint=new THREE.Color();
  function pave(x,z,length,width,surface,y,wear) {
    const key=position.length/18;
    tint.setHex(surface.color);
    for(const [i,j] of [[-1,-1],[1,1],[1,-1],[-1,-1],[-1,1],[1,1]]) {
      const [u,v]=d.where(x+length*i*.5,z+width*j*.5);
      position.push(u,y,v);
      normal.push(0,1,0);
      colors.push(tint.r,tint.g,tint.b);
      tone.push(surface.sar,surface.ir);
      lot.push((i+1)*length*.5,(j+1)*width*.5,wear,key);
    }
  }
  function build() {
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(position,3));
    geo.setAttribute('normal',new THREE.Float32BufferAttribute(normal,3));
    geo.setAttribute('tone',new THREE.Float32BufferAttribute(tone,2));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    geo.setAttribute('parcelUV',new THREE.Float32BufferAttribute(lot,4));
    const mesh=new THREE.Mesh(geo,material());
    mesh.name='island yards';
    mesh.receiveShadow=true;
    mesh.position.y=ground;
    group.add(mesh);
  }
  return {pave,build};
}
