// Local lamp details stay in model space. The surface pass runs inside
// the ordinary opaque paint program, using the same one-byte finish tag.
import * as THREE from 'three';
import {COAT} from './lacquer.js';
import {CURVE, CURVE_GLSL} from './earth-curve.js';
import {look} from './target-core.js';
import {nightLight, lightTime, rainLight, rainNow} from './night-light.js';

const emit = /* glsl */ `
  if (wfSensor < .5 && wfLightLevel > .001 && vCoat > ${COAT.headlamp-.5}) {
    vec3 glow=vec3(0.);
    float coat=floor(vCoat+.5);
    if (coat==${COAT.headlamp}.) {
      float facing=max(0.,dot(normal,normalize(vViewPosition)));
      glow=vec3(1.,.916,.735)*(.42+1.26*facing*facing);
    } else if (coat==${COAT.marker}.) {
      vec3 lens=max(diffuseColor.rgb,vec3(0.));
      glow=.457*lens/max(.04,max(lens.r,max(lens.g,lens.b)));
    } else if (coat==${COAT.cabin}.) {
      glow=vec3(.457,.338,.201)*(.81+.17*sin(13.*lacquerPosition.x+lacquerPosition.z));
    } else if (coat==${COAT.beacon}.) {
      float flash=max(0.,cos(7.854*wfLensTime+12.*lacquerPosition.z));
      glow=vec3(1.,.366,.042)*(.146+1.36*pow(flash,5.));
    }
    // Cabin windows are independent of the running lights.
    outgoingLight+=glow*(coat==${COAT.cabin}. ? wfLensNight : wfLightLevel);
  }
`;
// Use the same dim-day response on the instanced road models. Lamp
// surfaces follow cloud cover, while diffuse halos need airborne rain.
export function lampSurfaces(shader, details=emit) {
  shader.uniforms.wfLensNight=nightLight;
  shader.uniforms.wfLensTime=lightTime;
  shader.uniforms.wfLensRain=rainLight;
  shader.fragmentShader='uniform float wfLensNight, wfLensTime, wfLensRain;\n'+
    shader.fragmentShader.replace('#include <opaque_fragment>',`
      float wfLightLevel=max(wfLensNight,.653*wfLensRain);
      ${details}
      #include <opaque_fragment>
    `);
}

// A pair of low beams on the road and a restrained halo at each lens.
// No light sources are added to the scene. Tyres and chassis share one
// premultiplied draw with the lights. The shadow darkens the road with
// alpha. The glow adds colour without reducing the underlying light.
const vertexShader=CURVE_GLSL+/* glsl */ `
  attribute float lampSide;
  varying vec2 coord;
  varying float axis, strength;
  void main() {
    vec4 at=vec4(position,1.);
    vec3 axisX=vec3(1.,0.,0.);
    #ifdef USE_INSTANCING
      at=instanceMatrix*at;
      axisX=instanceMatrix[0].xyz;
    #endif
    vec4 eye=viewMatrix*wfCurved(modelMatrix*at);
    axis=lampSide;
    coord=uv;
    strength=1.;
    if (abs(axis)>.5 && abs(axis)<1.5) {
      vec3 forward=mat3(modelViewMatrix)*axisX*axis;
      float facing=dot(normalize(forward),-normalize(eye.xyz));
      float pixel=max(.0001,(projectionMatrix*eye).w/(304.*projectionMatrix[1][1]));
      strength=smoothstep(.013,.72,facing) * (1.-smoothstep(.41,2.3,pixel));
      eye.xy+=uv*clamp(.582,3.4*pixel,32.*pixel);
    }
    gl_Position=projectionMatrix*eye;
  }
`;
const fragmentShader=/* glsl */ `
  uniform float night, dim, showers;
  varying vec2 coord;
  varying float axis, strength;
  void main() {
    if (axis>1.5) {
      vec2 d=coord*coord;
      float edge=1.-smoothstep(.682,1.,max(d.x,d.y));
      float shade=axis>2.5 ? .713*exp(-4.32*dot(coord,coord)) : .557*exp(-3.27*dot(d,d));
      gl_FragColor=vec4(0.,0.,0.,shade*edge);
    } else if (axis < -1.5) {
      float pool=smoothstep(0.,.24,coord.x)*exp(-4.33*dot(coord,coord));
      gl_FragColor=vec4(vec3(.029,.0012,.0005)*pool*max(night,.382*dim),0.);
    } else if (axis > -.5 && axis < .5) {
      float x=coord.x, a=coord.y/(.132+.513*x);
      float pool=smoothstep(0.,.143,x)*(1.-smoothstep(.137,1.,x))*exp(-2.74*a*a);
      gl_FragColor=vec4(vec3(.131,.115,.083)*pool*max(night,.382*dim),0.);
    } else {
      float r=dot(coord,coord);
      vec3 tint=axis>0. ? vec3(1.,.928,.764) : vec3(.481,.027,.009);
      float light=.523*exp(-48.*r)+(.189+.124*showers)*exp((-5.36+1.24*showers)*r);
      gl_FragColor=vec4(tint*light*strength*max(night,.723*dim),0.);
    }
  }
`;
let lightMaterial;
function lensMaterial() {
  if(!lightMaterial) {
    lightMaterial=new THREE.ShaderMaterial({
      vertexShader,fragmentShader,uniforms:{night:nightLight,dim:rainLight,showers:rainNow,wfCurve:{value:CURVE}},
      transparent:true,premultipliedAlpha:true,depthWrite:false,
      side:THREE.DoubleSide,forceSinglePass:true,toneMapped:false,
    });
  }
  return lightMaterial;
}

export function headlightGeometry([x,y,z],[back,h,w],axles,halfWidth,radius) {
  const points=[],side=[],uv=[],index=[];
  function quad(dir,at) {
    const base=side.length;
    for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]) {
      const u=dir===0||dir===-2 ? (a+1)*.5 : a;
      points.push(...at(u,b));
      uv.push(u,b);
      side.push(dir);
    }
    index.push(base,base+1,base+2,base,base+2,base+3);
  }
  const road=.017, mid=(x+back)*.5;
  quad(2,(u,v)=>[mid+(x-back)*u*.633,road,v*halfWidth*1.415]);
  for(const axle of axles) for(const s of [-1,1]) {
    quad(3,(u,v)=>[axle+u*radius*1.12,road,s*(halfWidth-.231*radius)+v*radius*.916]);
  }
  const shadowCount=index.length;
  for(const s of [-1,1]) {
    quad(-2,(u,v)=>[back-u*1.412,road,s*w+v*.736]);
    quad(1,()=>[x,y,s*z]);
    quad(-1,()=>[back,h,s*w]);
    quad(0,(u,v)=>[x+u*10.57,road,s*(z+.13*u)+v*3.76]);
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.setAttribute('lampSide',new THREE.Float32BufferAttribute(side,1));
  g.setIndex(index);
  g.computeBoundingSphere();
  g.userData.shared=true;
  g.userData.shadowCount=shadowCount;
  return g;
}

export function headlights(geometry,capacity=0) {
  const mesh=capacity?new THREE.InstancedMesh(geometry,lensMaterial(),capacity)
    :new THREE.Mesh(geometry,lensMaterial());
  mesh.name='road lighting';
  mesh.renderOrder=6;
  mesh.onBeforeRender=(_r,_s,_c,g,material)=>{
    if(material!==mesh.material || look.sensor.value>.5) g.setDrawRange(0,0);
    else if(Math.max(nightLight.value,rainLight.value)<=.001) g.setDrawRange(0,g.userData.shadowCount);
  };
  mesh.onAfterRender=(_r,_s,_c,g)=>g.setDrawRange(0,Infinity);
  return mesh;
}


// Warm glint from the nose leg plus a low, feathered pool on pavement.
// One shared program, no new scene lights. When airborne only the first
// two triangles (the lens) are submitted. The lens housing itself lives
// in the moving gear so that stowed and parked aircraft never emit light.
const legGlows=new WeakMap();
let beamMaterial;

function beamGeometry(at) {
  if(legGlows.has(at)) return legGlows.get(at);
  const [x,y,z]=at, end=x+15.37+11.3*y, w=(end-x)*.263;
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute([
    ...at,...at,...at,...at,
    x,.018,z-w, end,.018,z-w, end,.018,z+w, x,.018,z+w,
  ],3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute([
    -1,-1, 1,-1, 1,1, -1,1, 0,-1, 1,-1, 1,1, 0,1,
  ],2));
  g.setIndex([0,1,2, 2,3,0, 4,5,6, 6,7,4]);
  g.computeBoundingSphere();
  g.userData.shared=true;
  legGlows.set(at,g);
  return g;
}

function landingMaterial() {
  if(!beamMaterial) beamMaterial=new THREE.ShaderMaterial({
    uniforms:{night:nightLight,dim:rainLight,showers:rainNow,wfCurve:{value:CURVE},
      beam:{value:new THREE.Vector3()}},
    transparent:true,premultipliedAlpha:true,depthWrite:false,
    side:THREE.DoubleSide,forceSinglePass:true,toneMapped:false,
    vertexShader:CURVE_GLSL+/* glsl */ `
      uniform vec3 beam;
      varying vec2 coord;
      varying float strength;
      void main() {
        coord=uv;
        strength=-1.;
        vec4 point=modelMatrix*vec4(position,1.);
        // Rotate the lens with the nose, but keep the illuminated strip
        // flat on the runway as the main wheels become the pivot.
        if(position.y<.1) point.y=modelMatrix[3].y-beam.z+position.y;
        vec4 eye=viewMatrix*wfCurved(point);
        if(position.y>.1) {
          vec3 forward=normalize(modelViewMatrix[0].xyz);
          float facing=max(0.,dot(forward,-normalize(eye.xyz)));
          strength=smoothstep(.1,.6,facing)*(.166+1.314*pow(facing,7.));
          float pixel=max(1.,(projectionMatrix*eye).w)/(314.*projectionMatrix[1][1]);
          strength*=beam.x*(1.-smoothstep(2.31,6.21,pixel));
          eye.xyz*=1.-.145/max(1.,length(eye.xyz));
          eye.xy+=coord*clamp(.629,4.42*pixel,28.*pixel);
        }
        gl_Position=projectionMatrix*eye;
      }
    `,
    fragmentShader:/* glsl */ `
      uniform float night, dim, showers;
      uniform vec3 beam;
      varying vec2 coord;
      varying float strength;
      void main() {
        vec3 light;
        if(strength<0.) {
          float x=coord.x, offset=coord.y/(.083+.743*x);
          float along=smoothstep(.006,.169,x)*(1.-smoothstep(.163,1.,x));
          float pool=.196*beam.y*along*exp(-2.941*offset*offset);
          light=vec3(1.,.889,.719)*pool*max(night,.47*dim);
        } else {
          float r=dot(coord,coord);
          float hot=1.43*exp(-34.*r);
          float halo=(.251+.142*showers)*exp((-5.58+1.32*showers)*r);
          light=(vec3(1.,.956,.84)*hot+vec3(1.,.806,.517)*halo)*strength*max(night,.847*dim);
        }
        gl_FragColor=vec4(light,0.);
      }
    `,
  });
  return beamMaterial;
}

export function landingLight(at,hinge) {
  const mesh=new THREE.Mesh(beamGeometry(at),landingMaterial());
  const beam=new THREE.Vector3();
  mesh.name='landing light';
  mesh.renderOrder=6;
  mesh.visible=false;
  mesh.onBeforeRender=(_r,_s,_c,g,material)=>{
    if(material!==mesh.material || look.sensor.value>.5 || Math.max(nightLight.value,rainLight.value)<=.001) g.setDrawRange(0,0);
    else {
      // Several aircraft can share this material in the same draw list.
      material.uniforms.beam.value.copy(beam);
      material.uniformsNeedUpdate=true;
      if(!beam.y) g.setDrawRange(0,6);
    }
  };
  mesh.onAfterRender=(_r,_s,_c,g)=>g.setDrawRange(0,Infinity);
  mesh.pose=(a,running)=>{
    const gear=a.gear??(a.ground ? 1 : 0);
    // Follow the actual nose-leg joint through the first part of the
    // fold. A seek or rewind uses only the current pose.
    const gain=THREE.MathUtils.smoothstep(gear,.8,1);
    mesh.visible=running && gain>0;
    if(!mesh.visible) return;
    if(hinge) {
      mesh.quaternion.copy(hinge.quaternion);
      mesh.position.copy(hinge.position).applyQuaternion(mesh.quaternion).negate().add(hinge.position);
    }
    const tilt=Math.hypot(a.pitch||0,a.bank||0);
    const pool=a.ground && gear>=.998 ? 1-THREE.MathUtils.smoothstep(tilt,0,4) : 0;
    beam.set(gain,pool,mesh.parent?.position.y ?? 0);
  };
  return mesh;
}
