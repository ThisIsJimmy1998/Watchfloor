// One cast vault shared by the four alert stands. The model faces local +Z.
import * as THREE from 'three';
import {positions,normals,faces,finishes} from './basa-shelter-mesh.js';
import {toSite} from './blue-bases.js';
import {P} from './target-works.js';
import {paintMaterial} from './target-core.js';
import {COAT} from './lacquer.js';
import {seaTiles} from './target-water.js';
import {addRampRow,rampDetail} from './aircraft-lod.js';

const coatings=[...Array(6).fill(COAT.paint),COAT.enamel,COAT.enamel,COAT.trim,
  COAT.rubber,COAT.trim,COAT.alloy,COAT.enamel,COAT.trim,COAT.enamel];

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
        // Occlusion under the lintel and at the feet travels with the
        // mesh in both renderers, independent of the sensor channels.
        let shade=y<.2 ? .48 : y<1 ? .78 : 1;
        if (z>11.7 && z<13.3 && Math.abs(x)<8.6)
          shade*=.94-.44*Math.max(0,Math.min(1,(y-3.6)/1.85));
        if (kind===4 && z>13 && y>6) shade*=.77;
        rgb.push(...finishes.slice(start,start+3).map(c=>c*shade/255));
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
    float nearDetail=1.-smoothstep(.032,.23,pixel);
    vec2 uv=k<2.5 ? vec2(p.z,p.x+sign(p.x)*(8.35-p.y)) : p.xy;
    vec4 patchNoise=texture2D(wfVaultGrain,uv/470.+wfOffset);
    vec4 runoff=texture2D(wfVaultGrain,uv*vec2(.017,.0012)+wfOffset+.003*patchNoise.gr);
    if (k<5.5) {
      float seam=abs(mod(uv.x,4.)-2.);
      float joint=(1.-smoothstep(.015,.045+pixel,seam))*.08/(.08+pixel);
      float grime=smoothstep(.48,.87,runoff.g)*(.13+.27*patchNoise.r);
      float moss=1.-smoothstep(.1,.7+patchNoise.b,p.y);
      diffuseColor.rgb*=1.+.26*(patchNoise.a-.5)-.53*joint-vec3(.79,.87,1.)*(grime+.37*moss);
    } else if (k<8.5) {
      float rib=cos(p.x*29.499);
      float rust=smoothstep(.62,.94,runoff.a)*(.13+.32*(1.-smoothstep(.5,2.,p.y)));
      diffuseColor.rgb*=1.+.15*nearDetail*rib-vec3(.26,.82,1.)*rust;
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
      shader.fragmentShader.replace('#include <color_fragment>',weather);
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
