// The small water feature is one mesh in the same local frame as the
// two catch basins, not a screen-space effect or a second sea plane.
import * as THREE from 'three';
import {paintMaterial,tone} from './target-core.js';
import {draft} from './target-works.js';
import {nightLight,lightTime,rainNow} from './night-light.js';

const water=tone(0x334c48,.11,.39), glint=tone(0x94afa9,.12,.4);
export const pools=[[-4.83,8.19,1.04],[4.32,10.08,.46]];
let flow;

function fountainFinish() {
  if (flow) return flow;
  const shared=paintMaterial({roughness:.92,side:THREE.DoubleSide});
  flow=shared.clone();
  flow.customProgramCacheKey=()=>'wf-public-fountain';
  flow.onBeforeCompile=shader=>{
    shared.onBeforeCompile(shader);
    Object.assign(shader.uniforms,{wfSpoutTime:lightTime,wfSpoutNight:nightLight,wfSpoutRain:rainNow});
    const varyings='varying vec3 wfBasin;\n';
    shader.vertexShader=varyings+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      wfBasin=position;`);
    shader.fragmentShader=varyings+'uniform float wfSpoutTime,wfSpoutNight,wfSpoutRain;\n'+
      shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        if (wfSensor<.5) {
          roughnessFactor=.42;
          vec3 p=wfBasin;
          float time=wfSpoutTime*6.2831853;
          float fine=1.-smoothstep(.012,.21,length(fwidth(p)));
          float basin=step(-.725,p.x);
          float u=mix(4.83,-4.32,basin);
          vec2 f=vec2(abs(p.x+u)-mix(2.01,2.35,basin),mod(p.z+2.08,4.16)-2.08);
          float r=length(f);
          float wave=sin(dot(p.xz,vec2(19.,8.))+time*.25);
          float rings=sin(r*26.-time+.44*wave);
          float spray=smoothstep(.17,.26,diffuseColor.g);
          float ripple=.5+.33*rings+.17*wave;
          float fall=sin(41.*p.z+time*.25)+sin(78.*p.z-time*.5);
          float splash=sin(38.*p.y+time*3.+3.*wave+fall*1.94);
          float froth=mix(smoothstep(.91,1.,ripple),smoothstep(.24,.82,splash),spray);
          float veil=smoothstep(.12,.22,1.-abs(normalize(vNormal).y));
          froth=mix(froth,.07+.53*smoothstep(.3,1.8,fall+.59*splash),veil*spray);
          float view=1.-abs(dot(normalize(vNormal),normalize(vViewPosition)));
          diffuseColor.rgb*=mix(.88,1.24,ripple)*(.8+.29*view);
          diffuseColor.rgb+=fine*(.047+.16*spray+.04*wfSpoutRain)*froth;
          diffuseColor.rgb*=1.-.42*spray*veil;
          float lamp=.055+.15*spray+.21/(1.+3.*r*r);
          totalEmissiveRadiance+=wfSpoutNight*vec3(.19,.82,1.)*lamp*(.88+.39*froth*fine);
          totalEmissiveRadiance+=(1.-wfSpoutNight)*vec3(.08,.13,.17)*(.08+view*view);
        }`);
  };
  return flow;
}

function spout(d,x,z,y,theta,reach,rise) {
  const points=[];
  for (let j=0;j<=6;j++) {
    const t=j/6;
    const off=t*reach;
    points.push(new THREE.Vector3(x+off*Math.cos(theta),
      y+4*rise*t*(1-t)-.19*t,z+off*Math.sin(theta)));
  }
  const path=new THREE.CatmullRomCurve3(points);
  const stream=new THREE.TubeGeometry(path,7,.023,4,false);
  d.kit.part(stream,glint);
  stream.dispose();
}

export function fountainWater(origin,yaw,ground) {
  const d=draft();
  for (const [x,w,h] of pools) {
    d.plate(x,0,w-.29,12.97,water,h+.129);
    const high=x<0;
    for (const s of [-1,1]) for (const i of [-1,0,1]) {
      const px=x+s*(high ? 2.01 : 2.35), pz=i*4.16;
      const y=h+(high ? 2.33 : 1.28);
      d.spot(px,pz,high ? .51 : .62,water,y);
      for (let j=0;j<5;j++)
        spout(d,px,pz,y+.16,1.257*j+i*.6,high ? .41 : .52,high ? .39 : .31);
    }
  }
  for (const z of [-5.2,-1.74,1.74,5.2]) d.box(-.70,z,.18,2.28,.65,glint,.58);
  const mesh=new THREE.Mesh(d.kit.geometry(),fountainFinish());
  mesh.name='public fountain';
  mesh.receiveShadow=true;
  mesh.position.set(origin[0],ground,origin[1]);
  mesh.rotation.y=yaw;
  return mesh;
}
