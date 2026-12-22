// Field weather is sampled at the same place and watch time as the
// view. Cloth, standing water and droplets have no accumulated state.
import * as THREE from 'three';
import {paintMaterial} from './target-core.js';
import {conditions} from './weather-visuals.js';
import {inSight} from './observed.js';
import {skyUniforms, skyMapGLSL} from './sky-model.js';

const tau=Math.PI*2;
const radial=24, stripes=5, divisions=5, rows=divisions*stripes;
const band=(divisions+1)*radial;
const rim=stripes*band, stays=rim+4*radial, mouth=.493;

// The open-ended fabric has distinct inner and outer faces. Duplicate
// the ring at each stripe, while sharing the normals across the seam.
function sleeve() {
  const geometry=new THREE.BufferGeometry(), indices=[];
  const count=stays+32, color=new Float32Array(3*count), tone=new Float32Array(2*count);
  const tint=new THREE.Color();
  for(let i=0;i<stripes;i++) {
    tint.setHex(i%2 ? 0xebe7d8 : 0xe55b22);
    for(let j=0;j<=divisions;j++) for(let k=0;k<radial;k++) {
      const a=i*band+j*radial+k;
      const b=i*band+j*radial+(k+1)%radial;
      if (j<divisions) indices.push(a,b,a+radial,b,b+radial,a+radial);
      const seam=k===0||k===radial/2;
      const brightness=(seam ? .83 : 1)*(!j ? .92 : 1)*(1+.037*Math.sin(k*39+j*4));
      color[3*a]=brightness*tint.r;
      color[3*a+1]=brightness*tint.g;
      color[3*a+2]=brightness*tint.b;
      tone[2*a]=.63;
      tone[2*a+1]=.57;
    }
  }
  // A rigid steel inlet hoop and four thin stays to the swivel.
  const position=new THREE.BufferAttribute(new Float32Array(count*3),3);
  const normal=new THREE.BufferAttribute(new Float32Array(count*3),3);
  color.fill(.19,3*rim);
  tone.fill(.62,2*rim);
  for (let i=0;i<radial;i++) {
    const a=tau*i/radial, u=Math.cos(a), v=Math.sin(a);
    for (let k=0;k<4;k++) {
      const alpha=tau*k/4, nx=Math.cos(alpha), ny=Math.sin(alpha);
      const j=4*i+k, r=mouth+.016*ny;
      position.setXYZ(rim+j,.56+.016*nx,r*u,r*v);
      normal.setXYZ(rim+j,nx,u*ny,v*ny);
      const here=rim+j, next=rim+4*i+(k+1)%4;
      const shift=i<radial-1?4:4-4*radial;
      indices.push(here,next,here+shift,next,next+shift,here+shift);
    }
  }
  for (let i=0;i<4;i++) {
    const a=tau*i/4, u=Math.cos(a), v=Math.sin(a);
    for (let k=0;k<4;k++) {
      const alpha=tau*k/4, p=Math.cos(alpha), q=Math.sin(alpha);
      const nx=-.66*q, ny=.75*q*u-p*v, nz=.75*q*v+p*u;
      const j=stays+8*i+k;
      position.setXYZ(j,nx*.015,ny*.015,nz*.015);
      position.setXYZ(j+4,.56+nx*.015,u*mouth+ny*.015,v*mouth+nz*.015);
      normal.setXYZ(j,nx,ny,nz);
      normal.setXYZ(j+4,nx,ny,nz);
      const next=stays+8*i+(k+1)%4;
      indices.push(j,j+4,next,next,j+4,next+4);
    }
  }
  for(const name of ['position','normal']) {
    const attribute=name==='position'?position:normal;
    geometry.setAttribute(name,attribute.setUsage(THREE.DynamicDrawUsage));
  }
  geometry.setAttribute('color',new THREE.BufferAttribute(color,3));
  geometry.setAttribute('tone',new THREE.BufferAttribute(tone,2));
  geometry.setIndex(indices);
  // A valid still-air pose is available even before the first observation.
  billow(geometry,0,0);
  geometry.boundingSphere=new THREE.Sphere(new THREE.Vector3(1.83,-1.2,0),3.39);
  return geometry;
}

// Integrate a fixed length along the cloth, from the collar to the
// hem. The tail sags in still air and the travelling fold grows with
// distance from the rigid inlet. The leading hoop keeps its diameter.
function billow(geometry,time,speed) {
  const {position,normal}=geometry.attributes;
  const fill=THREE.MathUtils.smoothstep(speed,.3,10.5);
  const hang=1.47-1.39*fill;
  let x=.56,y=0;
  for(let i=0;i<=rows;i++) {
    const t=i/rows;
    const wave=(.13+.87*fill)*t;
    const ripple=Math.sin(time*6.91-10.3*t);
    const angle=hang*(.44+.61*Math.sqrt(t))*Math.min(1.,8*t)+.121*wave*ripple;
    const c=Math.cos(angle),s=Math.sin(angle);
    if(i>0) {
      x+=c*3.87/rows;
      y-=s*3.87/rows;
    }
    const z=.118*wave*Math.sin(time*5.49-9.3*t);
    const radius=(mouth-.29*t)*(1.+.089*wave*ripple);
    const strain=1.-t*(1.-fill)*.47;
    const slope=.075+.033*wave*Math.cos(time*6.91-10.3*t);
    const base=Math.min(stripes-1,Math.floor(i/divisions))*band;
    const j=i===rows?divisions:i%divisions;
    for(let k=0;k<radial;k++) {
      const a=tau*k/radial;
      const phase=5*a+time*4.32-12*t;
      const fold=.043*t*Math.cos(phase);
      const derivative=-.215*t*Math.sin(phase)/(1+fold);
      const u=Math.cos(a),v=Math.sin(a);
      const r=radius*(1.+fold);
      const py=u*r*strain;
      const at=base+j*radial+k;
      position.setXYZ(at,x+s*py,y+c*py,z+v*r);
      const ny=(u+v*derivative)/strain, nz=v-u*derivative;
      normal.setXYZ(at,s*ny+c*slope,c*ny-s*slope,nz);
      if(!j && i>0) {
        position.copyAt(at-radial,position,at);
        normal.copyAt(at-radial,normal,at);
      }
    }
  }
  position.needsUpdate=normal.needsUpdate=true;
}

function windCloth(group,sites,elevation) {
  const geometry=sleeve();
  const mesh=new THREE.InstancedMesh(geometry,paintMaterial({side:THREE.DoubleSide}),sites.length);
  mesh.name='windsocks';
  mesh.frustumCulled=false;
  mesh.castShadow=mesh.receiveShadow=true;
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.visible=false;
  mesh.count=0;
  group.add(mesh);
  const matrix=new THREE.Matrix4();
  return (t,view,wind) => {
    let n=0;
    for(const [x,z] of sites) {
      if(!inSight(view,x,z,6,1.46)) continue;
      if (!n) {
        matrix.makeRotationY(Math.atan2(-wind.z,wind.x));
        billow(geometry,t,wind.speed??Math.hypot(wind.x,wind.z));
      }
      mesh.setMatrixAt(n++,matrix.setPosition(x,elevation+6.96,z));
    }
    mesh.visible=(mesh.count=n)>0;
    if(n) mesh.instanceMatrix.needsUpdate=true;
  };
}

// Use a field's own grain sampler so the wet finish does not take
// another texture unit. Broad depressions retain water after a shower.
// Droplet rings are short-lived and disappear when too small to resolve.
const liquid = /* glsl */ `
  float wfFilm=0., wfPuddle=0.;
  vec2 wfRipple=vec2(0.);
  float wfCrest=0.;
  // Millimetre-scale aggregate breaks up the soft concrete mottling
  // only when a low lens can resolve individual chips and pits.
  if (wfSensor < .5 && wfPaved.w > .93 && WF_PAVED) {
    vec2 fine = mat2(.86,.51,-.51,.86)*wfPaved.xz;
    vec2 sampleWidth = fwidth(fine);
    float nearby = 1.-smoothstep(.004,.039,max(sampleWidth.x,sampleWidth.y));
    if (nearby > .001) {
      vec4 chips = texture2D(WF_ROUGH,fine/3.18);
      vec4 grit = texture2D(WF_ROUGH,wfPaved.xz/1.23);
      float pin = smoothstep(.69,.88,.61*chips.b+.39*grit.a);
      float stone = smoothstep(.66,.96,.69*chips.r+.31*grit.g);
      float silt = .23*(chips.g-.5) + .43*(grit.b-.5) + .22*stone - .41*pin;
      diffuseColor.rgb *= 1.+nearby*silt;
      roughnessFactor = clamp(roughnessFactor + nearby*(.13*pin-.09*stone),.15,1.);
    }
  }
  if (wfSensor < .5 && wfAirRain.x > .001 && wfPaved.w > .93 && WF_PAVED) {
    vec2 metre = wfPaved.xz;
    vec2 width = fwidth(metre);
    float pixel = max(width.x,width.y);
    float closeUp = 1.-smoothstep(.004,.043,pixel);
    vec4 course = texture2D(WF_ROUGH,metre/1680.);
    vec4 grain = texture2D(WF_ROUGH,metre/167.);
    vec4 grit = texture2D(WF_ROUGH,metre/32.);
    float basin = .46*course.b + .24*course.r + .23*grain.a + .07*grit.g;
    float pits = smoothstep(.42,.88,.71*grit.b+.29*grain.r);
    wfPuddle = smoothstep(.66,.82,basin+.238*wfAirRain.x) * wfAirRain.x;
    wfFilm = min(1.,wfAirRain.x*(.63+.4*grain.r+.21*course.g)+.31*wfPuddle);
    if (wfAirRain.y > .005 && closeUp > .001) {
      vec2 cell = mat2(.91,.414,-.414,.91)*metre*3.05;
      vec4 drop = texture2D(WF_ROUGH,(floor(cell)+.5)/256.);
      vec2 delta = fract(cell)-.5+(drop.rg-.5)*.47;
      float age = fract(wfAirRain.z*1.75+drop.a);
      float radius = length(delta);
      float front = radius-.235*age;
      float crest = exp(-74.*abs(front));
      float ring = (smoothstep(-.012,.012,front)-.5)*exp(-47.*abs(front));
      float strength = closeUp * (1.-age) * wfAirRain.y * (.29+.71*wfPuddle);
      wfRipple = delta/max(.028,radius)*ring*strength;
      wfCrest = .12*strength*(crest+.25*exp(-92.*abs(front+.051)));
    }
    diffuseColor.rgb *= mix(vec3(1.), vec3(.54,.58,.64),wfFilm);
    diffuseColor.rgb *= 1.-.29*wfPuddle;
    roughnessFactor = mix(roughnessFactor,.39+.19*pits,wfFilm);
    roughnessFactor = mix(roughnessFactor,.18+.08*wfAirRain.y,wfPuddle);
  }
`;

const glaze = /* glsl */ `
  if (wfFilm > .001) {
    // The broad, hazy sky reflects most clearly at grazing angles.
    // Keep both that reflection and the sun glint subdued after dusk.
    float cosView = abs(dot(normalize(vViewPosition),normal));
    float grazing = pow(1.-clamp(cosView,0.,1.),4.);
    float reflection = wfFilm*(.018+.112*grazing) + wfPuddle*(.066+.42*grazing);
    reflection = reflection*(1.+.52*wfRipple.x) + wfCrest;
    vec3 sky = mix(vec3(.008,.013,.026),vec3(.242,.298,.368),wfAirRain.w);
    // (the picture's own sky, sharp in a pool and spread by the wet grain between pools)
    if (wfSkyDrawn()) sky = wfSkyBlur(inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix), mix(.45,.12,wfPuddle));
    totalEmissiveRadiance += reflection*sky;
  }
`;


// Stretch the field's two lamp colours toward the eye on wet pavement.
// Three offset taps give a soft trail rather than a hard copy of an
// entire lamp pool. Use only the field's existing light map at night.
const nightGlaze = /* glsl */ `
  if (wfFilm > .001 && wfDusk > .001) {
    vec3 viewRay = normalize(vViewPosition);
    float aim = clamp(abs(dot(viewRay,normal)),0.,1.);
    float reach = 9.5*sqrt(max(0.,1.-aim*aim))/max(.08,aim);
    vec2 uvLamp = wfLitAt.xz*wfLampUV.xy+wfLampUV.zw;
    vec2 direction = wfOutRay/max(.0001,length(wfOutRay));
    vec2 span = (direction+.05*wfRipple)*reach*wfLampUV.xy;
    vec2 foot = texture2D(wfApronMap,uvLamp+.22*span).rg;
    vec2 body = texture2D(wfApronMap,uvLamp+.57*span).rg;
    vec2 tip = texture2D(wfApronMap,uvLamp+span).rg;
    vec2 power = .45*foot*foot+.34*body*body+.21*tip*tip;
    vec2 rim = abs(uvLamp-.5);
    power *= 1.-smoothstep(.475,.499,max(rim.x,rim.y));
    vec3 tint = power.x*vec3(.87,.94,1.)+power.y*vec3(1.,.62,.27);
    float shine = (.24*wfFilm + .76*wfPuddle)*(.24+.76*pow(1.-aim,2.));
    totalEmissiveRadiance += .29*wfDusk*shine*tint*(1.+.65*wfRipple.x+wfCrest);
  }
`;

// The ground pass creates its own materials. Light-map binding creates
// the private materials of the markings and the built apron. Extend
// those bindings only, never the works shared between different sites.
function wetFinish(material,uniform,kind) {
  const base=material.onBeforeCompile, key=material.customProgramCacheKey();
  const ground=kind==='ground';
  const sampler=ground?'wfGrainMap':kind==='paint'?'wfDirt':kind==='street'?'wfLaneNoise':'wfMasonry';
  const paved=ground ? 'true' : kind==='street' ? 'wfCourse.y >= -.5' :
    'wfPaved.y > .014 && wfPaved.y < .55';
  const both='varying vec4 wfPaved;\n';
  material.customProgramCacheKey=()=>key+'-rain-'+kind;
  material.onBeforeCompile=shader=>{
    base.call(material,shader);
    shader.uniforms.wfAirRain=uniform;
    for (const k of ['wfSkyMap','wfSunWay','wfSunLight','wfSkyLight','wfGroundLight']) shader.uniforms[k]=skyUniforms[k];
    if (shader.uniforms.wfApronMap) {
      // All these surfaces are rigid and unscaled. Transform the eye
      // ray into the same rotated field frame used to bake the pools.
      const ray='varying vec2 wfOutRay;\n';
      shader.vertexShader=ray+shader.vertexShader.replace('#include <project_vertex>',`
        #include <project_vertex>
        vec3 rayToGround = isOrthographic ? vec3(0.,0.,-1.) : mvPosition.xyz;
        wfOutRay = (mat3(wfLocal)*(rayToGround*mat3(modelViewMatrix))).xz;`);
      shader.fragmentShader=ray+shader.fragmentShader.replace('#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\n'+nightGlaze);
    }
    shader.vertexShader=both+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nwfPaved=vec4(position,normal.y);');
    shader.fragmentShader=both+skyMapGLSL+'uniform vec4 wfAirRain;\n'+shader.fragmentShader
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n'+
        liquid.replaceAll('WF_ROUGH',sampler).replaceAll('WF_PAVED',paved) +
        (kind === 'street' ? `
          if (wfSensor < .5 && wfCourse.y < -.5)
            diffuseColor.rgb *= 1.-wfAirRain.x*(wfCourse.y < -1.5 ? .15 : .29);
        ` : ''))
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
        if (wfFilm > .001) normal=normalize(normal+
          (viewMatrix*vec4(wfRipple.x,0.,wfRipple.y,0.)).xyz);`)
      .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n'+glaze);
  };
}

const breeze={x:.88,z:-.54,speed:5.4};
// A settlement can be built before the field's light maps and
// weather bindings. Its roofs share the same replayable rain sample.
export function fieldRain(group) {
  return group.userData.airRain ??= {value:new THREE.Vector4(0,0,0,1)};
}

export function fieldWeather(group,place,world,sites,elevation) {
  const uniform=fieldRain(group);
  const cloth=windCloth(group,sites,elevation);
  const coatings=new Map();
  for(const surface of group.userData.ground.lands) {
    if(surface.kind==='concrete' || surface.kind==='tarmac')
      coatings.set(surface.mesh.material,'ground');
  }
  group.traverse(o=>{
    if(!o.isMesh || !o.material?.isMeshStandardMaterial) return;
    const key=o.material.customProgramCacheKey();
    if(key==='wf-airfield-weathering-lightmap') coatings.set(o.material,'paint');
    else if(key==='wf-local-road-lightmap') coatings.set(o.material,'street');
    else if(place.subi && (key==='wf-field-paving-lightmap' ||
      key==='wf-weathered-works-lightmap' || key==='wf-island-lots-lightmap'))
      coatings.set(o.material,'apron');
  });
  for (const [material,kind] of coatings) wetFinish(material,uniform,kind);
  return (t,view,weather)=>{
    const state=weather ?? (world?.weather?.flow && Number.isFinite(place.lat) ?
      conditions(world,place,t) : null);
    const rain=state?.rain??0;
    uniform.value.set(Math.max(rain,state?.wetness??0),rain,t%3600,state?.daylight??1);
    cloth(t,view,state?.wind??breeze);
  };
}
