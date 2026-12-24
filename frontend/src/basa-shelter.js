// One cast vault shared by the four alert stands. The model faces local +Z.
import * as THREE from 'three';
import {positions,normals,faces,finishes} from './basa-shelter-mesh.js';
import {toSite} from './blue-bases.js';
import {P} from './target-works.js';
import {paintMaterial} from './target-core.js';
import {COAT,dryFinish} from './lacquer.js';
import {seaTiles} from './target-water.js';
import {addRampRow,rampDetail} from './aircraft-lod.js';

const coatings=[...Array(6).fill(COAT.paint),COAT.enamel,COAT.enamel,COAT.trim,
  COAT.rubber,COAT.trim,COAT.alloy,COAT.enamel,COAT.trim,COAT.enamel];

// The broad washes and contact shadows travel in the native vertex colours.
// Leave the radar and thermal readings of each finish alone.
function shelterColour(kind,x,y,z) {
  const start=kind*5;
  let light=y<.2 ? .42 : y<1 ? .8 : 1;
  let damp=0;
  if (kind<3) {
    // Moisture collects at the two ends of the gutter and on the shaded
    // shoulder. Sample on the existing four-metre pour boundaries.
    const low=1-THREE.MathUtils.smoothstep(y,3.7,6.6);
    const washes=.5+.5*Math.cos(1.31*z+.27*x);
    const outlet=THREE.MathUtils.smoothstep(Math.abs(z),9,13.5);
    damp=low*(.09+.19*washes+.15*outlet);
    light*=1-.36*Math.max(0,1-Math.abs(y-3.7)/.55);
  } else if (kind===4 && z>13 && y>6) {
    light*=.77;
  }
  if (z>11.7 && z<13.3 && Math.abs(x)<8.6) {
    light*=.97-.45*THREE.MathUtils.smoothstep(y,3.6,5.46);
    light*=1-.25*THREE.MathUtils.smoothstep(Math.abs(x),6.7,8.4);
    // Dust and oxidation build up above the lower rail of each shutter.
    if ((kind===6 || kind===7) && y<1) damp=.13+.12*Math.sin(2*x);
  }
  return [finishes[start]*(1-.81*damp),finishes[start+1]*(1-.72*damp),
          finishes[start+2]*(1-damp)].map(c=>c*light/255);
}

function shelterGeometry() {
  const unique=new Map(), indices=[], xyz=[], normal=[], rgb=[], tone=[], finish=[], coat=[];
  for (let i=0;i<faces.length;i+=4) {
    const kind=faces[i+3], start=kind*5;
    for (let j=0;j<3;j++) {
      const corner=faces[i+j], key=corner*16+kind;
      if (!unique.has(key)) {
        unique.set(key,unique.size);
        const p=(corner%4096)*3, n=(corner>>12)*3;
        const x=positions[p]/1000, y=positions[p+1]/1000, z=positions[p+2]/1000;
        xyz.push(x,y,z);
        normal.push(normals[n]/10000,normals[n+1]/10000,normals[n+2]/10000);
        rgb.push(...shelterColour(kind,x,y,z));
        tone.push(finishes[start+3]/255,finishes[start+4]/255);
        finish.push(kind);
        coat.push(coatings[kind]);
      }
      indices.push(unique.get(key));
    }
  }
  const g=new THREE.BufferGeometry();
  g.setIndex(indices);
  g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
  g.setAttribute('normal',new THREE.Float32BufferAttribute(normal,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
  g.setAttribute('tone',new THREE.Float32BufferAttribute(tone,2));
  g.setAttribute('coat',new THREE.Uint8BufferAttribute(coat,1));
  g.setAttribute('shelterFinish',new THREE.Uint8BufferAttribute(finish,1));
  g.userData.shared=true;
  g.userData.siteDetail=true;
  return g;
}

// Follow water down the barrel from the ridge. Mipmaps and a footprint
// fade keep formwork joints and narrow shutter ribs quiet at a distance.
const weather=/* glsl */`
  #include <color_fragment>
  if (wfSensor<.5) {
    vec3 p=wfVault.xyz;
    float k=wfVault.w;
    float pixel=max(.001,max(length(dFdx(p)),length(dFdy(p))));
    float across=fwidth(p.x);
    bool barrel=k<2.5;
    vec2 uv=barrel ? vec2(p.z,p.x+sign(p.x)*(8.35-p.y)) : p.xy;
    vec4 patchNoise=texture2D(wfVaultGrain,uv/470.+wfOffset);
    vec4 runoff=texture2D(wfVaultGrain,uv*vec2(.017,.0012)+wfOffset+.003*patchNoise.gr);
    if (k<5.5) {
      // Runoff follows each actual pour joint. Keep the end wall, door
      // signs and lintel free of the transverse grooves on the barrel.
      float seam=abs(mod(uv.x,4.)-2.);
      float joint=barrel ? (1.-smoothstep(.015,.045+pixel,seam))*.08/(.08+pixel) : 0.;
      float gutter=barrel ? 1.-smoothstep(.1,1.7,abs(p.y-3.58)) : 0.;
      float streak=smoothstep(.46,.85,runoff.g);
      float grime=streak*(.13+.26*patchNoise.r+.28*gutter);
      float moss=1.-smoothstep(.1,.7+patchNoise.b,p.y);
      vec3 stain=vec3(.83,.74,1.)*(grime+.37*moss);
      diffuseColor.rgb*=max(vec3(.22),1.+.26*(patchNoise.a-.5)-.5*joint-stain);
    } else if (k<8.5 && p.z>12.2 && p.z<12.9 && abs(p.x)<8.55) {
      // Ten pressed ribs per leaf. Fade before the projected pitch
      // drops below two pixels, including at a grazing angle.
      float rib=cos(p.x*29.499)*(1.-smoothstep(.036,.105,across));
      float brush=1.-smoothstep(.77,1.22+.6*patchNoise.g,p.y);
      float rust=smoothstep(.56,.9,runoff.a)*(.1+.43*brush);
      diffuseColor.rgb*=1.+.16*rib-vec3(.26,.82,1.)*rust;
    }
  }
`;

function shelterMaterial() {
  const base=paintMaterial({roughness:.8}), material=base.clone();
  material.customProgramCacheKey=()=>base.customProgramCacheKey()+'-basa-vault';
  material.onBeforeCompile=shader=>{
    base.onBeforeCompile(shader);
    shader.uniforms.wfVaultGrain={value:seaTiles().grain};
    const vars='varying vec4 wfVault; varying vec2 wfOffset;\n';
    shader.vertexShader=vars+'attribute float shelterFinish;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>',`#include <begin_vertex>
      wfVault=vec4(position,shelterFinish);
      wfOffset=vec2(0.);
      #ifdef USE_INSTANCING
        wfOffset=instanceMatrix[3].xz*.007;
      #endif
      `);
    shader.fragmentShader=vars+'uniform sampler2D wfVaultGrain;\n'+
      shader.fragmentShader.replace('#include <color_fragment>',weather)
      .replace('#include <metalnessmap_fragment>',`
        #include <metalnessmap_fragment>
        if (wfSensor<.5 && abs(wfVault.w-11.)<.5) metalnessFactor=${dryFinish[COAT.alloy].metalness};`);
  };
  return material;
}

let geometry,paint;
export function basaShelters(group,F,d) {
  const frames=[], lod=new THREE.LOD();
  lod.position.y=F.surface;
  for (let i=0;i<4;i++) {
    const u=-960+86*i, v=-312, [x,z]=toSite(F,[u,v]);
    d.in(u,v,0,()=>{
      d.plate(0,23,22,18,P.concrete,.05);
      d.claim(0,0,24,32);
    });
    frames.push(new THREE.Matrix4().makeRotationY((90-F.bearing)*Math.PI/180).setPosition(x,0,z));
  }
  geometry ??= shelterGeometry();
  paint ??= shelterMaterial();
  const row=addRampRow(lod,geometry,paint,'Basa alert shelters',frames,{fixed:true});
  row.mesh.userData.apronLighting=true;
  row.mesh.userData.siteDetail=true;
  rampDetail(lod,[row]);
  group.add(lod);
}
