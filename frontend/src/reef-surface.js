// Light reflected by the distant reef flat. Paint it in local metres,
// across the windward and lee shelves as one continuous surface. The
// original strip mesh carries the outlines and patch positions. It
// used to stretch the fleck on a single edge vertex across the lagoon.
import * as THREE from 'three';
import {CURVE, CURVE_GLSL, CURVE_EYE} from './earth-curve.js';
import {look} from './target-core.js';
import {seaTiles} from './target-water.js';
import {wakeClock} from './water-foam.js';

const vertex = /* glsl */ `${CURVE_GLSL}
  attribute vec4 tint;
  attribute vec2 tones;
  attribute float layer;
  varying vec4 vTint;
  varying vec2 vTones;
  varying vec3 vBank;
  uniform vec2 wfAxis;
  void main() {
    vTint = tint;
    vTones = tones;
    vec2 p = position.xz + vec2(0.,40.);
    vBank = vec3(dot(wfAxis,p),dot(vec2(-wfAxis.y,wfAxis.x),p),layer);
    gl_Position = projectionMatrix * ${CURVE_EYE};
  }
`;

const fragment = /* glsl */ `
  uniform float wfSensor, wfClock;
  uniform sampler2D wfGrain;
  varying vec4 vTint;
  varying vec2 vTones;
  varying vec3 vBank;
  #if NUM_DIR_LIGHTS > 0
  struct BankSun { vec3 direction; vec3 color; };
  uniform BankSun directionalLights[NUM_DIR_LIGHTS];
  #endif
  #if NUM_HEMI_LIGHTS > 0
  struct BankSky { vec3 skyColor; };
  uniform BankSky hemisphereLights[NUM_HEMI_LIGHTS];
  #endif

  vec4 grain(vec2 uv) {
    vec2 f = fract(uv);
    return texture2D(wfGrain,(floor(uv) + f*f*(3.-2.*f) + .5)/256.);
  }

  vec3 overcast() {
    vec3 light = vec3(.01);
    #if NUM_HEMI_LIGHTS > 0
      light += hemisphereLights[0].skyColor;
    #endif
    #if NUM_DIR_LIGHTS > 0
      vec3 up = (viewMatrix * vec4(0.,1.,0.,0.)).xyz;
      light += max(.0,dot(directionalLights[0].direction,up))*directionalLights[0].color;
    #endif
    return light*.294;
  }

  vec4 surface() {
    vec2 p = vBank.xy;
    float s = p.x, side = p.y < 0. ? -1. : 1.;
    float pix = max(length(dFdx(p)),length(dFdy(p)));
    vec4 bank = grain(p/584.);
    vec4 tongue = grain((p+379.*(bank.rg-.5))/158.);
    vec2 bend = p + 54.*(tongue.ba-.5);
    vec4 coral = grain(bend/28.);
    vec4 knoll = grain((bend+11.*coral.rb)/7.);
    vec4 comb = grain((p.yx + 23.*coral.gr)/vec2(62.,14.));
    float head = smoothstep(.37,.73,.42*tongue.r+.25*knoll.a+.33*coral.g);
    float bed = .39*coral.b+.31*tongue.a+.18*bank.g+.12*knoll.a;
    float bright = smoothstep(.23,.77,bed);
    float pools = smoothstep(.28,.78,.48*bank.a+.31*tongue.a+.21*comb.g);
    float rock = smoothstep(.39,.78,.57*head+.16*coral.a+.27*comb.r);
    float sand = smoothstep(.39,.76,.49*comb.g+.32*coral.g+.19*tongue.r);
    vec3 jade = mix(vec3(.004,.12,.152),vec3(.034,.386,.343),bright);
    vec3 reef = mix(vec3(.042,.16,.145),vec3(.205,.283,.216),sand);
    vec3 floorTint = mix(jade,reef,.67*rock);
    vec3 green = mix(vec3(.009,.183,.233),vec3(.052,.405,.379),sand);
    float veil = 1. - smoothstep(12.,47.,pix);

    if (vBank.z > 1.5) {
      // Detached white caps and broken ledges just behind the breaker.
      vec3 cap = mix(vTint.rgb,floorTint,vTint.r > .5 ? .19 : .41);
      return vec4(cap,vTint.a*(.32+.65*bright+.32*coral.a)*veil);
    }
    if (vBank.z > .5) {
      // A knot of coral on the lagoon floor. The outer ring is pale
      // where sand gathered against the sides. Hollows remain blue.
      float relief = vTint.a*1.82 + (bed-.5)*.41 + .14*(comb.b-.5);
      float holes = smoothstep(.41,.77,.39*knoll.g+.33*coral.g+.28*comb.r);
      float rim = 1. - smoothstep(.05,.22,abs(relief-.43));
      vec3 tint = mix(green,floorTint,smoothstep(.32,.73,relief));
      tint += vec3(.067,.078,.052)*rim;
      float coverage = smoothstep(.06,.55,relief) * smoothstep(.01,.09,vTint.a);
      return vec4(tint,coverage*(.43+.27*bright-.23*holes)*(.69+.31*veil));
    }

    // Same axis and undulating half-width as the outline. Evaluate the
    // different bands from a single cross-shore distance. Their borders
    // follow the bed under them instead of coinciding with triangle edges.
    float spread = 2900.*pow(max(.0,sin(3.14159*(s+1500.)/26800.)),.7)
      *(1.+.12*sin(s/2300.+1.3));
    float wiggle = 120.*sin(s/700.+side+3.)+60.*sin(s/260.+2.*(side+3.));
    float opening = clamp((s-3200.)/1500.,0.,1.);
    float shore = (spread+wiggle)*(.35+.65*opening)-abs(p.y);
    float d = shore + 43.*(tongue.g-.5)+21.*(coral.a-.5)+7.*(knoll.a-.5);
    float exposed = side < 0. ? 1. : .54;
    float slope = smoothstep(-253.,7.,d + (bank.b-.5)*90.);
    float rise = 1.-smoothstep(211.,1101.,d + 270.*(bank.a-.5)+186.*(tongue.a-.5));
    float ridge = 1.-smoothstep(94.,407.,abs(d-121.)+53.*(comb.g-.5));
    float inner = smoothstep(1.,220.,d);
    float raised = rise*slope;
    vec3 deep = mix(vec3(.002,.042,.086),vec3(.008,.107,.166),pools);
    vec3 shelf = mix(green,jade,inner*bright);
    vec3 tint = mix(deep,shelf,raised);
    tint = mix(tint,reef,ridge*raised*(.35+.55*rock));
    float cover = slope*mix(.28+.18*pools,.53+.28*bright,raised);

    // Torn foam crossing the rim. Keep the narrowest gaps in view at
    // low altitude. Blend to a softer band when the whole reef fits.
    float shift = wfClock*6.2831853;
    vec4 cap = grain(p/3.6 + vec2(.25*sin(shift),.25*cos(shift)));
    float foam = mix(.53,smoothstep(.26,.73,.37*knoll.a+.36*cap.b+.27*coral.g),veil);
    float width = 11.+41.*exposed*(.24+.97*tongue.r);
    float f = d-8.-11.*sin(.5*shift+6.1*coral.b);
    float band = 1.-smoothstep(1.,width+pix*.93,abs(f));
    float lace = 1.-smoothstep(1.,width*.57+pix*.41,abs(f-39.-17.*sand));
    float white = clamp(band*(.26+.83*foam)+lace*(.12+.47*foam),0.,.9);
    float surge = smoothstep(.23,.68,.49*bank.b+.34*tongue.g+.17*cap.r);
    // Most of this reef lies too deep to break the swell. The satellite reference shows surf on a few high stretches
    // of the windward side alone, and the rest of the rim as a dim teal shelf under the water.
    float high = smoothstep(.5,.68,.6*grain(vec2(s/3100.,side*2.7)).r+.4*grain(vec2(s/900.,side*5.1)).g);
    white *= (.16+.83*surge)*exposed*exposed*(.07+.93*veil)*high;
    tint = mix(tint,vec3(.82,.85,.82),white);
    cover = mix(cover,.97,white);
    // A few dark passes through the rim interrupt the long outline.
    float passes = smoothstep(.64,.85,.63*bank.r+.37*tongue.b);
    cover *= (1.-.52*passes) * (.57+.43*veil);
    cover *= mix(.42,1.,max(high,white));
    float ends = smoothstep(3200.,4260.,s) * (1.-smoothstep(23840.,25000.,s));
    return vec4(tint,cover*ends);
  }

  void main() {
    if (wfSensor < .5) {
      vec4 bank = surface();
      gl_FragColor = vec4(bank.rgb*overcast(),bank.a);
    } else if (wfSensor < 1.5) gl_FragColor = vec4(vec3(pow(vTones.x,1.6)),vTint.a*.9);
    else gl_FragColor = vec4(vec3(.08+.8*vTones.y),vTint.a*.6);
  }
`;

export function reefSurface(x,z) {
  return new THREE.ShaderMaterial({
    uniforms: {...THREE.UniformsUtils.clone(THREE.UniformsLib.lights),
      wfAxis:{value:new THREE.Vector2(x,z)},wfSensor:look.sensor,
      wfGrain:{value:seaTiles().grain},wfClock:wakeClock,wfCurve:{value:CURVE}},
    lights:true, vertexShader:vertex, fragmentShader:fragment,
    transparent:true, depthWrite:false, side:THREE.DoubleSide,
  });
}

// These isolated rocks are honeycombed coral limestone. Replace the
// square stone blocks used on man-made shores with pools and fissures.
const limestone = /* glsl */ `
  if (wfSensor < .5) {
    vec2 q = wp + .48*(n1.rg-.5);
    vec4 salt = texture2D(wfGrainMap,q/36.);
    vec4 hole = texture2D(wfGrainMap,q.yx/13.);
    vec4 seam = wfGrain(q/vec2(.73,1.16));
    float water = 1.-smoothstep(.35,1.21,height+.25*(n1.b-.5));
    float lichen = smoothstep(.34,.71,.63*seam.b+.37*n1.a);
    float ledge = .51*seam.r+.26*salt.b+.23*hole.g;
    float pool = smoothstep(.64,.89,ledge);
    float rift = abs(seam.b + .11*salt.r - .5);
    vec3 ivory = mix(vec3(.23,.181,.127),vec3(.473,.409,.327),n1.b);
    col = mix(ivory,vec3(.099,.092,.068),lichen*.61);
    col = mix(col,vec3(.056,.069,.047),water*.77);
    col *= .68+.33*salt.g+.27*hole.r+.09*seam.a;
    col *= 1.-.32*(1.-smoothstep(.005,.054+wfPixel*.4,rift));
    col = mix(col,vec3(.038,.049,.039),pool*.82);
    float foam = (1.-smoothstep(.01,.28,height+.14*(seam.r-.5))) * smoothstep(.23,.72,salt.b);
    col = mix(col,vec3(.66,.69,.68),foam*.69);
    lumpy = .29+.27*lichen;
    lumpSize = 4.1;
  }
`;

export function reefStone(material) {
  const before = material.onBeforeCompile;
  material.onBeforeCompile = shader => {
    before(shader);
    shader.fragmentShader = shader.fragmentShader.replace('/*wf-site-finish*/',limestone);
  };
  material.customProgramCacheKey = () => 'wf-reef-limestone';
}
