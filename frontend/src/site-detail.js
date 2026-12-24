// Static Blender scenery. Both camera passes use the same indexed corners,
// site transforms and per-material optical, thermal and radar finishes.
import * as THREE from 'three';
import {paintMaterial} from './target-core.js';
import {COAT} from './lacquer.js';
import {addRampRow, rampDetail} from './aircraft-lod.js';
import {nightLight, surfaceWet} from './night-light.js';

const finishes = {concrete:COAT.paint, steel:COAT.trim, alloy:COAT.alloy, paint:COAT.enamel,
  roof:COAT.trim, glass:COAT.glass, rubber:COAT.rubber, wood:COAT.skin, brick:COAT.paint,
  asphalt:COAT.fabric, fabric:COAT.fabric, light:COAT.marker};
const cache = new WeakMap();
const binary = s => new DataView(Uint8Array.from(atob(s), c=>c.charCodeAt(0)).buffer);

function decode(asset) {
  const p=binary(asset.points), f=binary(asset.faces), count=p.byteLength/17;
  const g=new THREE.BufferGeometry(), positions=new Float32Array(3*count), normals=new Int8Array(3*count);
  const colors=new Float32Array(3*count), tones=new Float32Array(2*count), coat=new Uint8Array(count);
  const faces=new Uint16Array(f.byteLength/2);
  for (let i=0; i<count; i++) {
    const start=17*i, m=asset.palette[p.getUint16(start+15,true)];
    for (let k=0;k<3;k++) {
      positions[3*i+k]=p.getInt32(start+4*k,true)/1000;
      normals[3*i+k]=p.getInt8(start+12+k);
      colors[3*i+k]=m[k];
    }
    tones[2*i]=m[3]; tones[2*i+1]=m[4];
    coat[i]=finishes[m[5]];
  }
  for (let i=0;i<faces.length;i++) faces[i]=f.getUint16(2*i,true);
  g.setIndex(new THREE.BufferAttribute(faces,1));
  g.setAttribute('position',new THREE.BufferAttribute(positions,3));
  g.setAttribute('normal',new THREE.BufferAttribute(normals,3,true));
  g.setAttribute('color',new THREE.BufferAttribute(colors,3));
  g.setAttribute('tone',new THREE.BufferAttribute(tones,2));
  g.setAttribute('coat',new THREE.BufferAttribute(coat,1));
  g.userData.shared=true;
  g.userData.siteDetail=true;
  return g;
}

let finish;
function surface() {
  const source=paintMaterial({roughness:.79}), m=source.clone();
  m.userData.siteDetail=true;
  m.customProgramCacheKey=()=>source.customProgramCacheKey()+'-site-detail';
  m.onBeforeCompile=shader=>{
    source.onBeforeCompile(shader);
    shader.uniforms.wfSiteDusk=nightLight;
    shader.uniforms.wfSiteRain=surfaceWet;
    shader.vertexShader='attribute float coat; varying float siteCoat;\n'+
      shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n siteCoat=coat;');
    shader.fragmentShader='varying float siteCoat; uniform float wfSiteDusk, wfSiteRain;\n'+
      shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        if (wfSensor<.5) {
          float finish=floor(siteCoat+.5);
          if(finish==1.) roughnessFactor=.16;
          else if(finish==2.) roughnessFactor=.29;
          else if(finish==6. || finish==7.) roughnessFactor=.46;
          roughnessFactor*=1.-.3*wfSiteRain;
        }`).replace('#include <metalnessmap_fragment>',`
        #include <metalnessmap_fragment>
        if (wfSensor<.5 && abs(siteCoat-2.)<.5) metalnessFactor=.48;`)
      .replace('#include <emissivemap_fragment>',`
        #include <emissivemap_fragment>
        if(wfSensor<.5 && abs(siteCoat-10.)<.5) totalEmissiveRadiance+=wfSiteDusk*diffuseColor.rgb*1.6;`);
  };
  return m;
}

export function siteDetail(group,name,asset,placements,field=null) {
  if (!cache.has(asset)) cache.set(asset,decode(asset));
  const lod=new THREE.LOD();
  if (field) {
    lod.position.y=field.elevation;
    lod.rotation.y=(90-field.bearing)*Math.PI/180;
  }
  const poses=placements.map(([x,y,z,yaw=0,sx=1,sy=1,sz=1])=>
    new THREE.Matrix4().makeRotationY(yaw).scale(new THREE.Vector3(sx,sy,sz)).setPosition(x,y,z));
  const row=addRampRow(lod,cache.get(asset),finish ??= surface(),name,poses,{fixed:true});
  row.mesh.userData.siteDetail=true;
  if (field) row.mesh.userData.apronLighting=true;
  rampDetail(lod,[row]);
  group.add(lod);
  return row.mesh;
}
