// Local water for the sensor scenes. Positions and wavelengths are in metres, +z is south.
// Sample from the watch clock even on rewind: no accumulated phase or per-frame randomness.
import * as THREE from 'three';
import {roll} from './geo.js';
import {isRadar} from './sensors.js';

const TAU = 2 * Math.PI, RAD = Math.PI / 180;

// Fictional mixed tide. The lunar and solar semidiurnal constituents beat against each other
// and the diurnal term makes the two highs unequal. Local zero is the bottom of the shore mesh.
export function tideAt({lat = 0, lon = 0}, seed, t) {
  const phase = TAU * roll(seed, 'tide') + lon * RAD;
  const cycle = hours => TAU * t / (3600 * hours);
  return .5 + .27 * Math.sin(cycle(12.4206) + 2 * phase)
    + .10 * Math.sin(cycle(12) + 2 * lon * RAD) + .08 * Math.sin(cycle(23.934) + phase + lat * RAD);
}

// Directional spectrum in a seamless, mipmapped tile. R,G are derivatives, B is crest height,
// A is spray grain. The same small texture is shared across scenes and sensor modes.
let spectrum;
function windWaves() {
  if (spectrum) return spectrum;
  const size = 256, field = new Float32Array(size * size * 4), bytes = new Uint8Array(field.length);
  const sine = Float32Array.from({length: size}, (_, i) => Math.sin(i * TAU / size));
  for (let i = 0; i < 32; i++) {
    const kx = 7 + Math.floor(14 * roll(i, 'wave')), ky = Math.round(19 * (roll(i, 'spread') - .5));
    const phase = Math.floor(size * roll(i, 'phase'));
    for (let z = 0, p = 0; z < size; z++) for (let x = 0; x < size; x++, p += 4) {
      const a = kx * x + ky * z + phase, cos = sine[(a + 64) & 255];
      field[p] += cos;
      field[p + 1] += cos * ky / kx;
      field[p + 2] += sine[a & 255] * 12 / kx;
    }
  }
  for (let p = 0; p < field.length; p++) {
    bytes[p] = p % 4 === 3 ? 255 * roll(p, 'spray') : THREE.MathUtils.clamp(128 + 11 * field[p], 0, 255);
  }
  spectrum = new THREE.DataTexture(bytes, size, size);
  spectrum.wrapS = spectrum.wrapT = THREE.RepeatWrapping;
  spectrum.minFilter = THREE.LinearMipmapLinearFilter; spectrum.magFilter = THREE.LinearFilter;
  spectrum.generateMipmaps = spectrum.needsUpdate = true;
  return spectrum;
}

const swell = `
uniform vec4 waves[3]; // wave vector, phase, amplitude
varying vec2 seaPoint;
varying vec2 coastUV;
uniform float span;
vec3 longWaves(vec2 p) {
  vec3 result = vec3(0.);
  for(int i=0; i<3; i++){
    vec4 wave = waves[i];
    float a = dot(p, wave.xy) + wave.z;
    result += wave.w * vec3(wave.xy * cos(a), sin(a));
  }
  return result;
}`;

const vertexShader = `
#include <common>
#include <shadowmap_pars_vertex>
${swell}
uniform sampler2D coast;
attribute float heave;
void main(){
  seaPoint = position.xz;
  coastUV = seaPoint / span + .5;
  vec3 transformed = position;
  float deep = 1. - smoothstep(.05,.23,texture2D(coast,coastUV).r);
  transformed.y += heave * deep * longWaves(seaPoint).z;
  vec3 transformedNormal = normalMatrix * normal;
  #include <project_vertex>
  #include <worldpos_vertex>
  #include <shadowmap_vertex>
}`;

const fragmentShader = `
#include <common>
#include <bsdfs>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
${swell}
uniform sampler2D ripples, coast;
uniform vec3 deep, sun, eye, sediment;
uniform vec4 plume;
uniform vec2 heading;
uniform vec4 travel, shelves[3], shelfTint[3];
uniform float windSea, rain, daylight, cloud, flash, level;
uniform int band;

void main(){
  // Four scales moving at different phase velocities. Hardware mip levels integrate the
  // unresolved slopes as the field of view or ground sample distance increases.
  vec2 p = vec2(dot(seaPoint, heading), dot(seaPoint, vec2(-heading.y,heading.x)));
  vec3 swell = longWaves(seaPoint);
  vec4 a = texture2D(ripples, p / 1129. - vec2(travel.x, .27)) * 2. - 1.;
  vec4 b = texture2D(ripples, p / 369. - vec2(travel.y, .65) + .018 * a.yz) * 2. - 1.;
  vec4 c = texture2D(ripples, p / 117. - vec2(travel.z, .14) + .018 * b.yz) * 2. - 1.;
  vec4 d = texture2D(ripples, p / 32. - vec2(travel.w, .52) + .016 * c.yz) * 2. - 1.;
  vec2 uv = abs(coastUV-.5);
  float shore = texture2D(coast, coastUV).r * (1.-smoothstep(.48,.5,max(uv.x,uv.y)));
  float rough = .12 + .88 * windSea;
  vec2 chop = (.10*a.xy + .16*b.xy + .19*c.xy + .16*d.xy) * rough;
  vec2 slope = swell.xy + mat2(heading, vec2(-heading.y,heading.x)) * chop;
  vec3 n = normalize(vec3(-slope.x, 1., -slope.y));
  float crest = .24*swell.z + .55*a.z + .68*b.z + .52*c.z + .35*d.z;
  float foam = smoothstep(1.10 - .58*windSea, 1.63 - .58*windSea, crest + .21*c.w + .21*d.z);
  foam *= windSea * (.68 + .27*d.w + .18*b.w);
  float wash = smoothstep(.27, .91, shore + .18*crest + .10*b.w + .16*(.5-level));
  foam = max(foam, wash * (.25 + .60*rough) * (.77 + .23*c.z));
  // The silt plume shares the wave field and never clips through the undulating surface.
  float silt = 0.;
  if(sediment.z > 0.){
    vec2 offset = mat2(sediment.x, sediment.y, -sediment.y, sediment.x) * (seaPoint - plume.xy);
    float r = length(offset * plume.zw) + .21*a.z + .10*b.y + .05*c.z;
    silt = sediment.z * (1.-smoothstep(.53,1.08,r)) * (.91 + .21*b.z);
  }
  float shadow = getShadowMask();
  vec3 color;
  if(band == 2){
    // Rougher seas break up the dark radar background. Never add optical reflections.
    float clutter = clamp(.45 + .24*crest + 1.8*dot(eye.xz, slope), .0, 1.);
    color = vec3((.0018 + .018 * rough * clutter + .033*foam + .005*silt) * shadow);
  }else if(band == 1){
    color = vec3(.107 + .011*crest + .022*foam - .008*rain + .055*silt);
  }else{
    vec3 body = deep;
    for(int i=0; i<3; i++){
      vec4 shelf = shelves[i];
      float r = length((seaPoint - shelf.xy) * shelf.zw);
      float depth = r + .08*a.z + .035*b.z + .018*c.z + .09*(level-.5);
      body = mix(body, shelfTint[i].rgb, shelfTint[i].a * (1.-smoothstep(.62,1.09,depth)));
    }
    body = mix(body, vec3(.39,.47,.34), silt);
    float direct = shadow * (1.-.82*cloud) * smoothstep(.0,.16,sun.y);
    float low = 1.-smoothstep(.02,.47,sun.y);
    vec3 warmth = mix(vec3(1.,.97,.87), vec3(1.,.44,.16), low);
    float grazing = 1. - clamp(dot(eye,n), 0., 1.);
    float fresnel = .021 + .979 * pow(grazing,5.);
    vec3 sky = mix(vec3(.13,.32,.58), vec3(.45,.52,.58), cloud);
    sky = mix(sky, warmth, .75*low*direct*grazing);
    // Wind-roughened sun glitter. Broaden the lobe where the pixel covers many facets.
    float footprint = length(fwidth(seaPoint));
    float width = .0007 + .0016*rough + .0038*smoothstep(.7,8.,footprint) + .003*rain;
    float mismatch = 1. - clamp(dot(reflect(-sun,n), eye), 0., 1.);
    float glitter = .0011/width * exp(-mismatch/width);
    float wet = rain * (.012 + .016*c.w + .012*b.w);
    vec3 lit = body * (.53 + .26*crest + .64*direct*max(0.,dot(n,sun)));
    lit += sky * (fresnel + wet) + warmth*glitter*direct;
    lit = mix(lit, vec3(.65,.76,.79) * (.42 + .50*direct), foam);
    color = lit * (.06 + .94*daylight) + flash * (lit + vec3(.05,.07,.09));
  }
  gl_FragColor = vec4(color,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

// Break up the existing wake decals without changing their length, beam or sensor tones.
// Disturbance travels down the trail while the local sea roughens its edges.
function breakingWake(base, {ripples, travel, windSea}) {
  const m = base.clone();
  m.color = base.color;  // setMode updates this colour in place
  m.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, {ripples, travel, windSea});
    shader.vertexShader = 'varying vec2 waterXZ;\n' + shader.vertexShader.replace('#include <worldpos_vertex>', `
      #include <worldpos_vertex>
      waterXZ = (modelMatrix * vec4(transformed, 1.)).xz;`);
    shader.fragmentShader = `
      varying vec2 waterXZ;
      uniform sampler2D ripples;
      uniform vec4 travel;
      uniform float windSea;
    ` + shader.fragmentShader.replace('#include <map_fragment>', `
      vec4 chop = texture2D(ripples, waterXZ / 73. - vec2(travel.z,0.)) * 2. - 1.;
      vec4 froth = texture2D(ripples, vMapUv * vec2(2.2,.8) - vec2(travel.w,0.) + .04*chop.xy) * 2. - 1.;
      vec2 trail = vMapUv + (.016 + .035*windSea) * (chop.xy + froth.yz);
      vec4 spray = texture2D(map, trail);
      spray.a *= clamp(.85 + .65*chop.z + .82*froth.x + .26*froth.w, .07, 1.5);
      diffuseColor *= spray;`);
  };
  return m;
}

// Concentrate triangles near the subject, extending the rim beyond even the lowest oblique
// field of view. Fade vertex displacement before the spacing exceeds the swell's resolution.
function seaGrid() {
  const grid = new THREE.PlaneGeometry(2, 2, 160, 160).rotateX(-Math.PI / 2);
  const p = grid.attributes.position, heave = new THREE.BufferAttribute(new Float32Array(p.count), 1);
  const reach = x => x * 1750 + 56000 * x ** 17;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    heave.setX(i, 1 - THREE.MathUtils.smoothstep(Math.max(Math.abs(x), Math.abs(z)), .53, .72));
    p.setXYZ(i, reach(x), 0, reach(z));
  }
  grid.setAttribute('heave', heave);
  return grid;
}

export function sea(group, extent, color = 0x143a55) {
  const span = extent * 1.75;
  const u = THREE.UniformsUtils.clone(THREE.UniformsLib.lights);
  const triples = () => Array.from({length: 3}, () => new THREE.Vector4(0, 0, 0, 0));
  const settings = {span, deep: new THREE.Color(color), ripples: windWaves(), coast: null,
    waves: triples(), shelves: triples(), shelfTint: triples(),
    plume: new THREE.Vector4(), sediment: new THREE.Vector3(), heading: new THREE.Vector2(),
    sun: new THREE.Vector3(), eye: new THREE.Vector3(), travel: new THREE.Vector4(),
    windSea: 0, rain: 0, daylight: 1, cloud: 0, flash: 0, level: 0, band: 0};
  for (const [key, value] of Object.entries(settings)) u[key] = {value};
  const surface = new THREE.Mesh(seaGrid(), new THREE.ShaderMaterial({lights: true, uniforms: u, vertexShader, fragmentShader}));
  surface.name = 'sea'; surface.receiveShadow = true;
  group.add(surface);

  // Rasterise the existing coastline once, in metres. No separate copy of any scene layout.
  let ctx, wake, count = 0;
  surface.shore = points => {
    if (!ctx) {
      const c = document.createElement('canvas'); c.width = c.height = 768;
      ctx = c.getContext('2d', {alpha: false}); ctx.translate(384, 384); ctx.scale(768 / span, 768 / span);
      ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(255,255,255,.2)';
      u.coast.value = new THREE.CanvasTexture(c); u.coast.value.flipY = false;
    }
    ctx.beginPath();
    for (const [x, z] of points) ctx.lineTo(x, z);
    ctx.closePath();
    for (const w of [76, 41, 24, 15, 9, 6, 3]) { ctx.lineWidth = w; ctx.stroke(); }
  };
  surface.shallows = (x, z, rx, rz, tint, strength) => {
    const c = new THREE.Color(tint);
    settings.shelves[count].set(x, z, 1 / rx, 1 / rz);
    settings.shelfTint[count++].set(c.r, c.g, c.b, strength);
  };
  surface.silt = (x, z, rx, rz, opacity, angle = 0) => {
    settings.plume.set(x, z, 1 / rx, 1 / rz);
    settings.sediment.set(Math.cos(angle), Math.sin(angle), opacity);
  };
  // The models end at the waterline. Keep the surface in contact under hulls, wake decals
  // and low floats. All share the tide, but never move a dock or a beached/dry-docked hull.
  surface.moor = () => {
    for (const o of [...group.children]) if (o.userData.L && o.position.y === 0) surface.add(o);
    const {position, heave} = surface.geometry.attributes;
    for (const o of surface.children) {
      for (const child of o.children) if (child.userData.wake) {
        wake ??= breakingWake(child.material, u);
        child.material = wake;
      }
      const {min, max} = new THREE.Box3().setFromObject(o);
      for (let i = 0; i < position.count; i++) {
        const x = position.getX(i), z = position.getZ(i);
        const d = Math.max(min.x - x, x - max.x, min.z - z, z - max.z);
        if (d < 120) heave.setX(i, Math.min(heave.getX(i), THREE.MathUtils.smoothstep(d, 72, 120)));
      }
    }
  };
  surface.updateSea = (pir, t, weather, look) => {
    const {seed, wind, sun, rain, cover, daylight, flash} = weather;
    surface.position.y = u.level.value = tideAt(pir, seed, t);
    u.band.value = isRadar(look.mode) ? 2 : look.mode === 'IR' ? 1 : 0;
    const a = look.azimuth * RAD, e = look.elevation * RAD;
    settings.eye.set(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e));
    settings.sun.copy(sun);
    u.rain.value = rain; u.cloud.value = cover; u.daylight.value = daylight; u.flash.value = flash;
    u.windSea.value = THREE.MathUtils.smoothstep(wind.speed, 1, 17);
    const direction = Math.atan2(wind.z, wind.x);
    settings.heading.set(Math.cos(direction), Math.sin(direction));
    // Deep-water dispersion, omega^2 = g*k. Use steady flow for long swell energy;
    // gusts roughen only the short waves. Wrap phases on the CPU to retain precision.
    const energy = .1 + .9 * THREE.MathUtils.smoothstep(wind.baseSpeed ?? wind.speed, 1, 16);
    for (let i = 0; i < 3; i++) {
      const k = TAU / [207, 143, 109][i], angle = direction + .95 * (roll(seed, 'swell' + i) - .5);
      const phase = TAU * roll(seed, 'sea' + i) - t * Math.sqrt(9.81 * k);
      settings.waves[i].set(k * Math.cos(angle), k * Math.sin(angle), phase % TAU, [.58, .35, .23][i] * energy);
    }
    for (let i = 0; i < 4; i++) {
      const length = [1129, 369, 117, 32][i], speed = Math.sqrt(9.81 * length / (13 * TAU));
      settings.travel.setComponent(i, (roll(seed, 'chop' + i) + t * speed / length) % 1);
    }
  };
  surface.disposeSea = () => { u.coast.value?.dispose(); wake?.dispose(); surface.material.dispose(); };
  return surface;
}
