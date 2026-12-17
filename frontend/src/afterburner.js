// Two bounds at most, in one draw. Work in nozzle radii so the same
// flow fits a round outlet and the flattened pair on the F-22.
import * as THREE from 'three';
import {CURVE, CURVE_GLSL} from './earth-curve.js';
import {look} from './target-core.js';
import {rangeFragment} from './sensor-range.js';

const vertex = /* glsl */ `
  ${CURVE_GLSL}
  attribute vec4 flow;
  varying vec3 vFlow, vRay, vEyePoint;
  varying float vSide;
  uniform float flatJet;
  void main() {
    vec4 eye = viewMatrix * wfCurved(modelMatrix * vec4(position,1.));
    vEyePoint = eye.xyz;
    gl_Position = projectionMatrix * eye;
    // The aircraft transform is rigid. Bring the viewing ray back into
    // engine space, then account for the shorter height of a flat nozzle.
    vec3 ray = (projectionMatrix[3][3] == 1.) ? vec3(0.,0.,-1.) : eye.xyz;
    vRay = (ray * mat3(modelViewMatrix)) * vec3(-1.,mix(1.,1./.47,flatJet),1.);
    vFlow = flow.xyz;
    vSide = flow.w;
  }`;

const fragment = /* glsl */ `
  varying vec3 vFlow, vRay, vEyePoint;
  varying float vSide;
  uniform float power, clockPhase, wfSensor, flatJet;
  uniform bool maskPass;
  float radius(vec2 p) {
    return mix(length(p), pow(dot(p*p,p*p),.25), flatJet);
  }
  void main() {
    if (wfSensor>.5 && wfSensor<1.5) discard;
    // March only the portion of this ray crossing hot gas. The forward
    // end is the glowing throat, visible only looking into the engine.
    vec3 ray = normalize(vRay);
    vec3 endFace = mix(vec3(0.,-1.4,-1.4),vec3(8.,1.4,1.4),step(vec3(0.),ray));
    vec3 path = abs(endFace-vFlow)/max(abs(ray),vec3(.00001));
    float span = min(path.x,min(path.y,path.z));
    float time = clockPhase + vSide*2.9;
    float shimmer = sin(4.*time)*.035 + sin(7.*time)*.025;
    float reach = (7.45 + 5.*shimmer)*(.27+.73*power);
    float mouth = 0., core = 0., liner = 0.;
    if(ray.x<0. && span==path.x) {
      vec2 centre = vFlow.yz + ray.yz*span;
      float r = radius(centre);
      float ribs = cos(20.*atan(centre.y,centre.x+.00001));
      mouth = 1.-smoothstep(.74,.84+.016*ribs,r);
      core = (1.-smoothstep(.25,.64,r))*(.83+.17*cos(16.*r));
      liner = (.72+.24*ribs+.04*cos(70.*r))*mouth;
    }
    float hot = 0., halo = 0.;
    float ds = span/12.;
    for (int i=0;i<12;i++) {
      vec3 p = vFlow + ray*((float(i)+.5)*ds);
      float x = p.x, u = x/reach;
      if (u>1.) continue;
      float trail = 1.-smoothstep(.08,1.,u);
      // Advect two different ripples through the slower shock pattern.
      vec2 wave = sin(vec2(3.7,5.9)*x - vec2(5.,8.)*time + 5.*p.zy);
      vec2 offset = (.02+.11*u)*wave;
      float r = radius(p.yz+offset);
      float cell = .5+.5*cos(x*(3.45+.19*x)+.18*sin(time*3.));
      float width = (.61+.24*cell+.05*wave.x)*(1.-.51*u);
      float cone = 1.-smoothstep(width*.47,width+.03,r);
      float shock = 1.-smoothstep(.01,.16,abs(r-.62*width));
      hot += trail*(cone*(.15+.74*cell*cell+.13*wave.y)+.29*shock);
      halo += (1.-smoothstep(.48,1.1,r))*trail*(.59+.26*wave.x);
    }
    hot *= ds*power;
    halo *= ds*power;
    float alpha = max(mouth*power, 1.-exp(-1.05*hot-.24*halo));
    if(alpha<.006) discard;
    // The depth/coverage image needs the same silhouette as the flame.
    // Substituting the standard opaque override would show rectangular boxes.
    if(maskPass) {
      ${rangeFragment}
      return;
    }
    float plume = hot/(1.+.33*hot);
    vec3 light = vec3(1.42,.185,.008)*plume + vec3(.125,.033,.063)*halo;
    light *= 1.-.64*mouth;
    light += power*liner*vec3(1.32,.215,.011) + power*core*vec3(2.4,1.84,.61);
    if(wfSensor>1.5) light = vec3(min(2.,hot+halo*.43+mouth*power));
    gl_FragColor = vec4(light/alpha,alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

export function afterburner(outlets) {
  const bounds = new THREE.BoxGeometry(8,2.8,2.8);
  const positions = [], flow = [];
  for (const [x,y,z,r,flat] of outlets) {
    const p = bounds.attributes.position;
    for (const i of bounds.index.array) {
      const d = p.getX(i)-4, h = p.getY(i), w = p.getZ(i);
      positions.push(x+d*r,y+h*r*(flat ? .47 : 1),z+w*r);
      flow.push(-d,h,w,Math.sign(z));
    }
  }
  bounds.dispose();
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('flow',new THREE.Float32BufferAttribute(flow,4));
  const uniforms = {wfCurve:{value:CURVE},wfSensor:look.sensor,flatJet:{value:outlets[0][4] ? 1 : 0},
    power:{value:0},clockPhase:{value:0},maskPass:{value:false}};
  const material = new THREE.ShaderMaterial({
    uniforms,vertexShader:vertex,fragmentShader:fragment,transparent:true,depthWrite:false
  });
  material.allowOverride = false;
  const mesh = new THREE.Mesh(geometry,material);
  mesh.name = 'afterburner';
  mesh.visible = false;
  mesh.renderOrder = 4;
  mesh.onBeforeRender = (_renderer,scene) => {
    const mask = !!scene.overrideMaterial;
    uniforms.maskPass.value = mask;
    material.blending = mask ? THREE.NoBlending : THREE.NormalBlending;
  };
  function update(a,t) {
    const ease = THREE.MathUtils.smoothstep;
    const power = a.phase === 'roll' ? .22 + .78*ease(a.speed ?? 4,0,4)
      : a.phase === 'climb' ? 1-ease(a.agl ?? 0,145,425) : 0;
    mesh.visible = power > .002;
    uniforms.power.value = power;
    // Driven by watch time, including pause and reverse playback.
    uniforms.clockPhase.value = (t * 9) % (2*Math.PI);
  }
  return {mesh,update,dispose() { geometry.dispose(); material.dispose(); }};
}
