// Close-range ambient occlusion under walking figures. The same pose
// that draws a shoe sets the position and softness of its contact.
import * as THREE from 'three';
import {pedestrianPose} from './pedestrians.js';
import {CURVE, CURVE_GLSL} from './earth-curve.js';
import {look} from './target-core.js';

let material;
function contactMaterial() {
  if(!material) {
    material=new THREE.ShaderMaterial({
      vertexShader:CURVE_GLSL + pedestrianPose + /* glsl */ `
        attribute vec2 wfFeet;
        varying vec2 coord;
        varying float opacity;
        void main() {
          float side=position.y;
          coord=position.xz;
          vec2 shadow=vec2(.615,.48)*coord;
          opacity=.195;
          if(side!=0.) {
            vec3 sole=vec3(.043,0.,.108*side);
            vec3 normalUp=vec3(0.,1.,0.);
            posePedestrian(sole,normalUp,3.*side,wfFeet.x,wfFeet.y);
            float rise=smoothstep(.0,.163,sole.y);
            shadow=sole.xz+(vec2(.288,.148)+.15*rise)*coord;
            opacity=.609-.535*rise;
          }
          vec4 ground=modelMatrix*instanceMatrix*vec4(shadow.x,.017,shadow.y,1.);
          gl_Position=projectionMatrix*viewMatrix*wfCurved(ground);
          float halfHeight=gl_Position.w/projectionMatrix[1][1];
          opacity*=1.-smoothstep(23.,66.,halfHeight);
        }
      `,
      fragmentShader:/* glsl */ `
        varying vec2 coord;
        varying float opacity;
        void main() {
          float r=dot(coord,coord);
          gl_FragColor=vec4(0.,0.,0.,opacity*exp(-3.23*r)*(1.-smoothstep(.61,1.,r)));
        }
      `,
      uniforms:{wfCurve:{value:CURVE}},transparent:true,depthWrite:false,
      side:THREE.DoubleSide,forceSinglePass:true,toneMapped:false,
    });
    material.userData.shared=true;
  }
  return material;
}

// Three quads per person, combined across clothing styles. A single
// independently posed walker can reuse its own stride attribute.
export function footContact(capacity,strides) {
  const geometry=new THREE.BufferGeometry();
  const corners=[], indices=[];
  for(const side of [0,-1,1]) {
    const i=corners.length/3;
    corners.push(-1,side,-1,1,side,-1,1,side,1,-1,side,1);
    indices.push(i,i+2,i+1,i,i+3,i+2);
  }
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(corners,3));
  geometry.setAttribute('wfFeet',strides||
    new THREE.InstancedBufferAttribute(new Float32Array(2*capacity),2).setUsage(THREE.DynamicDrawUsage));
  geometry.setIndex(indices);
  const mesh=new THREE.InstancedMesh(geometry,contactMaterial(),capacity);
  mesh.name='shoe contact';
  mesh.renderOrder=5;
  if(!strides) {
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.frustumCulled=false;
  }
  mesh.onBeforeRender=(_renderer,_scene,_camera,g,pass)=>{
    if(pass!==mesh.material || look.sensor.value>.5) g.setDrawRange(0,0);
  };
  mesh.onAfterRender=(_renderer,_scene,_camera,g)=>g.setDrawRange(0,Infinity);
  return mesh;
}
