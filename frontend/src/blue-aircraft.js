// Blue's aircraft as they stand in the world, at true size, and the ground equipment about them.
//
// The models are the Hangar's (gallery-aircraft.js), which are the detailed ones: each is turned into one mesh of
// the scenes' own kind (target-core.js kit: every vertex carries its colour, its radar return and its infrared
// brightness, so the three sensors read it as they read everything else) and scaled from the Hangar's arbitrary
// units to the type's real span. Each airframe is made once for each type
// the first time one is in a picture and shared by every copy; a base holds four at most.
//
// Each aircraft uses the Hangar's undercarriage on the ground and low in
// the air. The MQ-9 propeller, navigation lights and red beacon follow the
// engine state. The infrared view also shows heat while the engine runs.
//
// Everything is in metres: x forward along the nose, z to starboard, y up from the pavement the wheels stand on.
import {aircraftKit as kit, aircraftMesh, HALE_GEAR, highAltitudeGear, propellerBlur} from './aircraft-finish.js';
import {supportGeometry} from './airfield-support.js';
import {CURVE, CURVE_GLSL} from './earth-curve.js';
import {airframeGroup, indexAirframe} from './aircraft-lod.js';
import * as THREE from 'three';
import {M, look} from './target-core.js';
import {nightLight, rainLight, rainNow} from './night-light.js';
import {landingLight} from './model-lights.js';
import {blueMiniature} from './blue-art.js';
import {AIRFRAMES} from './blue-bases.js';

const STYLE = {MQ9: 'cloud', MQ4: 'mist', RQ4: 'dusk', RQ170: 'graphite', RQ180: 'pearl'};
// Radar and infrared: a conventional airframe is a strong return; the two low-observable wings are nearly none.
const TONES = {MQ9: [.9, .6], MQ4: [.9, .6], RQ4: [.9, .6], RQ170: [.07, .52], RQ180: [.05, .52]};
// Where the engine's heat shows, in the aircraft's own metres from its tail and its lowest skin: [ahead of the tail,
// above the wheels, length, breadth, how warm an infrared camera finds it]. A turboprop's cowling and exhaust are
// plain to see; a turbofan in a pod on the spine likewise; the two flying wings bury theirs and shield the exhaust.
const HEAT = {MQ9: [1.5, 1.45, 2.6, .9, .97], MQ4: [3.4, 2.75, 4.6, 1.5, .95], RQ4: [3.4, 2.75, 4.6, 1.5, .95], RQ170: [.9, 1.5, 1.4, 1.0, .72], RQ180: [1.6, 2.0, 2.2, 2.4, .7]};

const made = new Map();
// The geometry of one type: the airframe, and its undercarriage where that is separate. `nose` is how far ahead of
// the model's middle its foremost point is, `sits` how high its lowest skin is above the pavement.
export function blueModel(type) {
  if (made.has(type)) return made.get(type);
  // The two high-altitude models build their own metre-based legs below.
  const source = blueMiniature(STYLE[type] || 'cloud', HALE_GEAR[type] ? 'world' : 'studio'), spec = AIRFRAMES[type] || AIRFRAMES.MQ9, [sar, ir] = TONES[type] || TONES.MQ9;
  source.updateMatrixWorld(true);
  const box = new THREE.Box3(), frame = new THREE.Box3(), parts = [], legs = [], blades = [];
  source.traverse(o => {
    if (!o.isMesh) return;
    if (o.name === 'spinning-art') { blades.push(o); return; }
    if (o.material.transparent) return;
    if (o.name === 'display-wheels') legs.push(o); else { parts.push(o); frame.union(new THREE.Box3().setFromObject(o)); }
    box.union(new THREE.Box3().setFromObject(o));
  });
  const scale = spec.span / (frame.max.x - frame.min.x), leg = HALE_GEAR[type]?.leg || 0, mid = (frame.max.z + frame.min.z) / 2;
  // the Hangar's axes (nose along +z, port on +x) to the world's (nose along +x, starboard on +z), on its wheels
  const turn = new THREE.Matrix4().set(0, 0, scale, -mid * scale, 0, scale, 0, -box.min.y * scale + leg, -scale, 0, 0, 0, 0, 0, 0, 1);
  const v = new THREE.Vector3(), n = new THREE.Vector3(), nm = new THREE.Matrix3();
  // some of the Hangar's meshes as one geometry of the scenes' kind, in the world's axes; `about` is taken off every point
  const gather = (meshes, about = null) => {
    // Fill the triangle stream directly from the studio meshes, including
    // their indices. No interim expanded geometry or growing number arrays.
    const count=meshes.reduce((n,{geometry:g})=>n+(g.index||g.attributes.position).count,0);
    const position=new Float32Array(3*count), normal=new Float32Array(3*count);
    const color=new Float32Array(3*count), tones=new Float32Array(2*count), coats=new Uint8Array(count);
    const m=new THREE.Matrix4();
    let cursor=0;
    for (const mesh of meshes) {
      const g=mesh.geometry, paint=mesh.material.color;
      m.multiplyMatrices(turn,mesh.matrixWorld);
      nm.getNormalMatrix(m);
      const {position:p,normal:q,color:c}=g.attributes, indices=g.index?.array;
      const length=indices ? indices.length : p.count;
      for (let j=0;j<length;j++,cursor++) {
        const i=indices ? indices[j] : j, target=3*cursor;
        v.fromBufferAttribute(p,i).applyMatrix4(m);
        if (about) v.sub(about);
        v.toArray(position,target);
        n.fromBufferAttribute(q,i).applyMatrix3(nm).normalize().toArray(normal,target);
        // Preserve the studio's cool wing tint, including on the dark
        // airframe. The exercise sensor channels remain per-type values.
        color[target]=c ? c.getX(i)*paint.r : .7;
        color[target+1]=c ? c.getY(i)*paint.g : .7;
        color[target+2]=c ? c.getZ(i)*paint.b : .7;
        tones[2*cursor]=sar;
        tones[2*cursor+1]=ir;
        coats[cursor]=g.attributes.coat.getX(i);
      }
    }
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.BufferAttribute(position, 3));
    out.setAttribute('normal', new THREE.BufferAttribute(normal, 3));
    out.setAttribute('color', new THREE.BufferAttribute(color, 3));
    out.setAttribute('tone', new THREE.BufferAttribute(tones, 2));
    out.setAttribute('coat', new THREE.BufferAttribute(coats, 1));
    out.computeBoundingSphere(); out.computeBoundingBox(); out.userData.shared = true;
    return out;
  };
  const body = indexAirframe(gather(parts));
  // the propeller, about its own hub: it is turned about the aircraft's long axis
  let prop = null, hub = null;
  if (blades.length) { hub = new THREE.Vector3().setFromMatrixPosition(blades[0].matrixWorld).applyMatrix4(turn); prop = indexAirframe(gather(blades, hub)); }
  let gear = legs.length ? gather(legs) : null;
  const hinges = (legs[0]?.geometry.userData.hinges || []).map(({start,at,lamp}) =>
    ({start,pivot:new THREE.Vector3(...at).applyMatrix4(turn),
      lamp:lamp && new THREE.Vector3(...lamp).applyMatrix4(turn).toArray()}));
  source.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose?.(); } });
  if (HALE_GEAR[type]) {
    const k=kit();
    hinges.push(...highAltitudeGear(k,type));
    gear=k.geometry();
  }
  // Retain the kit's linear triangle order just while sampling the tread.
  // All pivots then share one set of index and attribute buffers.
  const p=gear.attributes.position;
  indexAirframe(gear);
  const legsAt = hinges.map(({start,pivot},i) => {
    const part = new THREE.BufferGeometry();
    for (const [name,attribute] of Object.entries(gear.attributes)) part.setAttribute(name,attribute);
    part.setIndex(gear.index);
    part.setDrawRange(start,(hinges[i+1]?.start ?? gear.index.count)-start);
    part.userData.shared = true;
    return {part,pivot};
  });
  // Only the low tread of one main wheel can touch while the nose rises.
  // Sample it once at construction, retaining one height per longitudinal
  // coordinate instead of checking every strut and tyre each frame.
  const tread=new Map();
  const {start,count}=legsAt[1].part.drawRange;
  for(let i=start;i<start+count;i++) if(p.getY(i)<.096) {
    const x=p.getX(i);
    tread.set(x,Math.min(p.getY(i),tread.get(x)??Infinity));
  }
  // Recover the contact patch, width and rolling radius from each casting.
  // This also fits a single wide pair of chocks across the twin nose wheels.
  const contacts=legsAt.map(({part})=>{
    const {start,count}=part.drawRange;
    let lo=Infinity, hi=-Infinity, x=0, r=0;
    for(let i=start;i<start+count;i++) if (p.getY(i)<.096) {
      lo=Math.min(lo,p.getZ(i));
      hi=Math.max(hi,p.getZ(i));
      if (p.getY(i)<.001) x=p.getX(i);
    }
    for(let i=start;i<start+count;i++) {
      const h=p.getY(i);
      // A chord of half-width dx, at h from the bottom, gives 2rh = dx²+h².
      if (h>.012 && h<.096) r=Math.max(r,((p.getX(i)-x)**2+h*h)/(2*h));
    }
    return {x,z:(lo+hi)*.5,width:hi-lo+.128,r};
  });
  const [wingLight,tailLight,beacon]=['wingLight','tailLight','beacon']
    .map(key=>new THREE.Vector3(...source.userData[key]).applyMatrix4(turn).toArray());
  const out = {body, gear, legsAt, contacts, landingLight:hinges[0].lamp, wingLight, tailLight, beacon, tread:[...tread], prop, hub, span: spec.span, length: (frame.max.z - frame.min.z) * scale, nose: (frame.max.z - mid) * scale, sits: leg, triangles: body.index.count / 3};
  made.set(type, out);
  return out;
}

// Glass remains part of the opaque airframe. Add the luminous core and a
// restrained halo in screen space, even at a distance where the lens itself
// covers less than a pixel. Keep the core resolved under a change of zoom.
const lightVertex=CURVE_GLSL+/* glsl */ `
attribute vec3 color;
attribute float size;
uniform float uNight, uDim, uRain, wfPixels, wfScale;
varying vec3 vColor;
varying float vSize, vFlash;
void main() {
  vec4 eye=viewMatrix*wfCurved(modelMatrix*vec4(position,1.));
  // Resolve the front of the lens instead of clipping the luminous disc
  // against its own mounting. The airframe still occludes the far side.
  eye.xyz*=1.-.131*wfScale/max(1.,length(eye.xyz));
  gl_Position=projectionMatrix*eye;
  float depth=max(1.,gl_Position.w);
  vSize=size*wfScale*projectionMatrix[1][1]*.5*wfPixels/depth;
  vColor=color;
  vFlash=step(1.4,size);
  float halo=min(4.61+vSize*.539,10.42+.0052*wfPixels)+2.41*vFlash;
  gl_PointSize=mix(clamp(vSize*.39,1.65,6.),halo*(1.+.167*uRain),max(uNight,.654*uDim));
}`;
const lightFragment=/* glsl */ `
uniform float uNight, uDim, uRain, wfSensor;
varying vec3 vColor;
varying float vSize, vFlash;
void main() {
  if(vSize<=0. || (wfSensor>.5 && wfSensor<1.5)) discard;
  vec2 p=2.*gl_PointCoord-1.;
  float r2=dot(p,p);
  if(r2>=1.) discard;
  float small=1.-smoothstep(1.,11.,vSize);
  float core=exp(-mix(25.,4.8,small)*r2);
  float halo=(.28+.103*vFlash+.113*uRain)*exp((-4.34+.763*uRain)*r2)*(1.-r2);
  float power=wfSensor>1.5 ? .25 : mix(.32,1.,max(uNight,.729*uDim));
  vec3 dye=mix(vColor,vColor*vColor,.744*uNight);
  vec3 light=mix(dye,vec3(1.),core*mix(.26,.084,uNight));
  float range=clamp(vSize*.538,.38+.322*max(uNight,.438*uDim),1.);
  float alpha=min(1.,1.15*core+halo)*power*range;
  gl_FragColor=vec4(wfSensor>1.5 ? vec3(.8) : light*(1.+1.65*vFlash*core),alpha);
}`;
// Whether an aircraft's engine is running in the state it is drawn in: not while it stands on its parking place.
const running = a => !a.ground || !(a.phase === 'parked' || a.phase === 'shutdown' || a.phase === 'lost');

// Strobes sharing a watch clock need not blink together. Derive an
// offset from the flight's stable identity, including on a reused model.
function lightOffset(id) {
  if(!id) return 0;
  let value=0;
  for(let i=0;i<id.length;i++) value=Math.imul(value^id.charCodeAt(i),16777619);
  return ((value>>>0)%1200)/1000;
}

export function aircraftLights([x, y, z], tail, beacon) {
  const at = new Float32Array([x, y, -z, x, y, z, ...tail, ...beacon, x, y + .05, -z, x, y + .05, z]);
  const colour = new Float32Array([1, .12, .1, .15, 1, .4, 1, 1, .95, 1, .1, .08, 1, 1, 1, 1, 1, 1]);
  const size = new Float32Array([1.1, 1.1, 1, 1.8, 1.7, 1.7]);
  const lg = new THREE.BufferGeometry();
  lg.setAttribute('position', new THREE.BufferAttribute(at, 3)); lg.setAttribute('color', new THREE.BufferAttribute(colour, 3)); lg.setAttribute('size', new THREE.BufferAttribute(size, 1));
  const viewport=new THREE.Vector4(), pixels={value:720};
  const uniforms={uNight:nightLight,uDim:rainLight,uRain:rainNow,wfSensor:look.sensor,wfPixels:pixels,
    wfCurve:{value:CURVE},wfScale:{value:THREE.MathUtils.clamp(.783+.018*z,.89,1.214)}};
  const lights=new THREE.Points(lg,new THREE.ShaderMaterial({
    uniforms,vertexShader:lightVertex,fragmentShader:lightFragment,transparent:true,depthWrite:false,
  }));
  lights.frustumCulled=false;
  lights.renderOrder=6;
  lights.name='aircraft lights';
  // The range and shadow passes contain the glass, not the halo.
  lights.onBeforeRender=(renderer,scene,camera,geometry,material)=>{
    if(material!==lights.material) geometry.setDrawRange(0,0);
    else pixels.value=renderer.getCurrentViewport(viewport).w;
  };
  lights.onAfterRender=(_r,_s,_c,geometry)=>geometry.setDrawRange(0,Infinity);
  let lastId,offset=0;
  function update(a,t) {
    lights.visible=running(a);
    if(!lights.visible) return;
    const id=a.id||a.callsign;
    if(id!==lastId) {
      lastId=id;
      offset=lightOffset(id);
    }
    const beat=(t+offset)%1.2;
    const red=beat<.12, white=beat>.55&&beat<.62 || beat>.7&&beat<.77;
    if(red!==(size[3]>0) || white!==(size[4]>0)) {
      size[3]=red ? 1.8 : 0;
      size[4]=size[5]=white ? 1.7 : 0;
      lg.attributes.size.needsUpdate=true;
    }
  }
  return {lights, update, dispose() { lg.dispose(); lights.material.dispose(); }};
}

// One aircraft: its airframe, and what moves or changes on it, as a group to be placed, turned and banked.
// `update(a, t, world)` sets them for the aircraft as it is drawn at time t (blue-flight.js flightAt).
export function blueAircraft(type) {
  const model = blueModel(type), body = aircraftMesh(model.body), spec = AIRFRAMES[type] || AIRFRAMES.MQ9;
  const group = airframeGroup(body);
  body.name = 'airframe';
  group.add(body);
  let gear = null, prop = null, disc = null;
  if (model.gear) {
    gear = new THREE.Group();
    for (const {part,pivot} of model.legsAt) {
      const hinge = new THREE.Group(), leg = aircraftMesh(part);
      hinge.position.copy(pivot);
      leg.position.copy(pivot).negate();
      hinge.add(leg);
      gear.add(hinge);
    }
    group.add(gear);
  }
  if (model.prop) {
    prop = aircraftMesh(model.prop); prop.position.copy(model.hub); group.add(prop);
    disc = propellerBlur(3,model.prop.boundingSphere.radius);
    disc.visible = false;
    disc.position.copy(model.hub); disc.castShadow = false; group.add(disc);
  }
  const tail = model.nose - model.length, [hx, hy, hl, hw, warm] = HEAT[type] || HEAT.MQ9;
  // the engine's heat: seen by an infrared camera alone
  const heat = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 6).scale(hl / 2, hw / 2, hw / 2), M(0x808080, .5, warm, {hide: {EO: true, SAR: true}}));
  heat.position.set(tail + hx, model.sits + hy, 0); heat.castShadow = false; group.add(heat);
  const plume = new THREE.Mesh(new THREE.ConeGeometry(hw * .32, hl * 1.4, 8).rotateZ(-Math.PI / 2), M(0x808080, .5, warm * .92, {hide: {EO: true, SAR: true}, transparent: true, opacity: .55, depthWrite: false}));
  plume.position.set(tail + hx - hl * 1.1, model.sits + hy, 0); plume.castShadow = false; group.add(plume);
  const lamps = aircraftLights(model.wingLight,model.tailLight,model.beacon);
  const noseLamp=landingLight(model.landingLight,gear?.children[0]);
  group.add(lamps.lights,noseLamp);
  group.userData.blue = type;
  function update(a, t, world) {
    const on = running(a);
    if (gear) {
      const down = THREE.MathUtils.smoothstep(a.gear ?? (a.ground ? 1 : 0),0,1);
      // The landing run and liftoff pivot on the tyre contact patch.
      const pitch=(a.pitch||0)*Math.PI/180,s=Math.sin(pitch),c=Math.cos(pitch);
      let low=Infinity;
      for (const [x,y] of model.tread) low=Math.min(low,x*s+y*c);
      group.position.y=-low*down;
      gear.visible = down > .001;
      gear.children[0].rotation.z = (down-1)*(type==='MQ9' ? 1.941 : Math.PI/2);
      for (let i=1; i<3; i++) {
        const leg = gear.children[i];
        // The Reaper legs are already splayed. Fold these aft along the
        // belly and draw the other models' paired wheels inboard.
        const side=Math.sign(leg.position.z);
        if (type === 'MQ9') {
          leg.rotation.z=(down-1)*1.616;
          leg.rotation.y=side*(down-1)*.65;
        } else leg.rotation.x=side*(1-down)*1.51;
      }
    }
    if (prop) { disc.rotation.x = prop.rotation.x = on ? t * 41 : .5; prop.visible = !on; disc.visible = on; }
    // (warm for as long as the engine runs, and cooling on the stand for some minutes after it stops)
    heat.visible = plume.visible = on; plume.visible = on && !(a.ground && a.speed < 1 && a.phase === 'start');
    lamps.update(a, t, world);
    noseLamp.pose(a,on);
  }
  function dispose() {
    lamps.dispose();
    heat.geometry.dispose();
    plume.geometry.dispose();
  }
  return {group, gear, model, update, spec, dispose};
}

export function groundCrew(type,state) {
  return supportGeometry(type,state,blueModel(type));
}

export function crewMesh(type,state) {
  const mesh=aircraftMesh(groundCrew(type,state));
  const stand=airframeGroup(mesh);
  // The nearest vehicles still shade the ground at all detail levels.
  stand.userData.vehicles=mesh.geometry.userData.vehicles;
  stand.add(mesh);
  return stand;
}
