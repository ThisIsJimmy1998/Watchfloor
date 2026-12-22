// Airfield surfacing for the scenic districts. Layouts are drawn in local
// metres with the long axis along x. A handful of linked widths holds the
// surfaces, curved aprons, lights and paint together at both scales.
import {tone} from './target-core.js';
import {P, paint, hash} from './target-works.js';
import {weatheredWorks} from './surface-finish.js';

import {runwayLights} from './airfield-lighting.js';
export const stripe = paint(0xe6e1cf);
export const centre = paint(0xe7b951);
const worn = paint(0xc6c3ad), joint = paint(0x6c6963);
const sealed = tone(0x515357, .12, .64), aged = tone(0xa6a49c, .16, .55);
const shoulder = tone(0x757267, .17, .6);
const sides = [-1, 1];

export function apronLighting({d, lights}, count, width, z) {
  for (let i = 0; i < count; i++) {
    const x = ((i + .5) / count - .5) * width;
    d.pole(x, z, .26, 20, P.galv);
    d.cyl(x, z, .53, 1.72, P.concrete);
    d.box(x, z, 4.4, .25, .26, P.steel, 19.7);
    for (const sign of sides) {
      d.box(x + 1.37 * sign, z, 1.55, .54, .75, P.dark, 19.88);
      d.box(x + 1.37 * sign, z + .26, 1.42, .06, .66, P.fresh, 19.92);
      lights.lamp(...d.where(x + 1.37 * sign, z + .44), 'flood', 1.76, 20.13);
    }
    lights.pool(...d.where(x, z + 22), 61);
  }
}

// Width and length are integer numbers of rectangular concrete panels.
// Long cracks, repair slabs and tyre arcs break up the expansion joints.
export function hardstand({d, rnd}, x, z, l, w, surface = P.concrete) {
  d.claim(x, z, l, w);
  d.in(x, z, 0, () => {
    d.plate(0, 0, l + 2, w + 2, P.joint, .098);
    d.plate(0, 0, l, w, surface, .118);
    const nx = Math.round(l / 7), nz = Math.round(w / 5), dx = l / nx, dz = w / nz;
    for (let i = 1; i < nx; i++) d.plate(i * dx - l / 2, 0, .07, w, joint, .131);
    for (let i = 1; i < nz; i++) d.plate(0, i * dz - w / 2, l, .07, joint, .133);
    for (let i = 0; i < nx * nz * .086; i++) {
      const px = (Math.floor(rnd() * nx) + .5) * dx - l / 2;
      const pz = (Math.floor(rnd() * nz) + .5) * dz - w / 2;
      d.plate(px, pz, dx - .1, dz - .1, hash(px, pz) < .62 ? aged : P.old, .127);
    }
    for (let k = 0; k < l * w / 3400; k++) {
      const px = (rnd() - .5) * (l - 16), pz = (rnd() - .5) * (w - 16);
      d.stain('grime', px, pz, 5 + rnd() * 16, .6 + rnd() * 4.2, rnd() * 3, true, .158);
      for (let i = 0; i < 7; i++) {
        const a = hash(px, i) * 6.28, r = hash(i, pz) * 4;
        d.stain('oil', px + r * Math.cos(a), pz + r * Math.sin(a), .33 + rnd() * .73, rnd() * .51 + .15, a, true, .158);
      }
    }
  });
}

function edgeLamps({d, lights}, x, z, colour) {
  d.box(x, z, .88, .84, .12, P.concrete, .115);
  d.pole(x, z, .083, .28, P.plant, .205);
  d.pole(x, z, .118, .15, colour === 'white' ? P.white : P.roofBlue, .47);
  lights.lamp(...d.where(x, z), colour, .84, .66);
}

function paintEnds({d, lights, rnd}, length, sign, digits, surface) {
  const white = paint(0xe4e4da, surface);
  d.in(-sign * length / 2, 0, sign > 0 ? 0 : Math.PI, () => {
    d.plate(3.4, 0, 1.31, 44, white, .197);
    for (let i = 0; i < 6; i++) {
      const x = -(i * 13 + 5);
      for (const s of sides) d.line(x, 0, x - 9.6, s * 20, .69, centre, .191);
    }
    for (const s of sides) {
      for (let j = 0; j < 6; j++) d.plate(20.5, s * (2.9 + j * 3.34), 27, 1.87, white, .197);
      for (let j = 0; j < 6; j++) {
        const x = 145 + 141 * j;
        if (j === 1) d.plate(x, s * 11.9, 45, 6, white, .197);
        else for (let k = 0; k < 3 - Math.floor(j / 2); k++) d.plate(x, s * (10.3 + k * 2.45), 22, 1.43, white, .197);
      }
      for (let j = 0; j < 58; j++) {
        const x = 115 + rnd() * 360 + rnd() * 94, z = s * (1.2 + rnd() * 4.7);
        d.stain('rubber', x, z, 4 + rnd() * 115, .12 + rnd() * .4, (rnd() - .5) * .04, true, .201);
      }
      for (let j = 0; j < 7; j++) lights.lamp(...d.where(1, s * (1.8 + j * 3.4)), sign > 0 ? 'green' : 'red', 1, .4);
    }
    d.figures(digits, 62, 0, 19, white, .191, -Math.PI / 2);
  });
}

function link({d, lights}, x, shift, side, taxi) {
  const w = shift ? 17 : 21, t = shift / (side * 205);
  const at = z => x + z * t;
  d.run(x, 0, x + shift, side * 205, w + 5, 0, shoulder, .081);
  d.run(x, 0, x + shift, side * 205, w, 0, taxi, .116);
  // Flared margins at the corner of two surfaces. Pave chords of each
  // quarter circle so the curved line is always backed by hard surface.
  if (shift) {
    d.line(at(side * 183), side * 183, x + shift, side * 205, .37, centre, .179);
  } else {
    for (const [v, sign, radius] of [[22, 1, 24], [193, -1, 19]]) {
      for (const s of sides) {
        const ox = x + s * (radius + w / 2), oz = side * (v + sign * radius);
        for (let i = 0; i < 16; i++) {
          const r = radius * (i + .5) / 16;
          const span = radius - Math.sqrt(radius * radius - r * r) + .21;
          d.plate(ox - s * (radius - span / 2 + .11), oz - r * side * sign, span + .47, radius / 16 + .09, taxi, .113);
        }
      }
    }
  }
  for (let i = 0; i < 3; i++) {
    d.line(at(side * 67) - w / 2, side * (67 + i), at(side * 67) + w / 2, side * (67 + i),
      .29, centre, .178, i === 2 ? 1.5 : 0, 1.4);
  }
  d.line(at(side * 30), side * 30, at(side * 183), side * 183, .37, centre, .179);
  for (const s of sides) {
    if (!shift) {
      d.arc(x + 22 * s, side * 183, 22, s > 0 ? Math.PI * side : 0, side * Math.PI / 2, .35, centre, .179, 16);
    }
    for (let i = 0; i < 4; i++) lights.lamp(...d.where(at((45 + i * 40) * side) + s * (w / 2 + 1), (45 + i * 40) * side), 'blue', .68, .47);
  }
}

export function strips(ctx) {
  const {north, d, lights} = ctx;
  const side = north ? -1 : 1, length = north ? 2740 : 2640;
  const surface = north ? sealed : tone(0xb3b1a8, .15, .55), taxi = north ? P.concrete : P.old;
  const identifiers = north ? ['07', '25'] : ['15', '33'];
  const stop = length / 2 - 50;
  runwayLights(lights, d.where(-length/2,0), d.where(length/2,0),46,
    {edges:false,ends:false,y:.72,reach:480,phase:north ? .17 : .61});
  d.claim(0, side * 69, length + 172, 370, 8);
  d.plate(0, 0, length + 180, 59, shoulder, .093);
  d.plate(0, 0, length + 162, 46, north ? P.old : P.joint, .139);
  d.plate(0, 0, length, 46, surface, .155);
  d.plate(0, 205 * side, length - 65, 30, shoulder, .088);
  d.plate(0, 205 * side, length - 73, 24, taxi, .143);
  d.line(-stop, 205 * side, stop, 205 * side, .36, centre, .178);
  for (const x of [-stop, -719, north ? 190 : -90, 750, stop]) link(ctx, x, 0, side, taxi);
  if (!north) for (const s of sides) link(ctx, 230 * s, 375 * s, side, taxi);
  for (const s of sides) {
    paintEnds(ctx, length, s, identifiers[s === 1 ? 0 : 1], surface);
    d.plate(0, 21.8 * s, length, .92, paint(0xe4e1d5, surface), .187);
    d.plate(0, 205 * side + 11 * s, length - 90, .22, centre, .175);
    d.line(-stop - 4, 205 * side + 10.5 * s, stop + 4, 205 * side + 10.5 * s, .16, centre, .175, 5, 1.8);
    for (let i = -22; i <= 22; i++) {
      const x = i * length / 45;
      edgeLamps(ctx, x, 24.45 * s, 'white');
      edgeLamps(ctx, x * .967, 205 * side + s * 14.2, 'blue');
    }
    for (let i = 0; i < 14; i++) lights.lamp(...d.where((length / 2 + 9 + i * 7) * s, 0), 'white', .76, .59);
  }
  const n = Math.floor((length - 176) / 60), pitch = (length - 174) / n;
  for (let i = 0; i < n; i++) d.plate(-length / 2 + 87 + pitch * (i + .5), 0, pitch * .53, .81, stripe, .186);
  for (let i = -7; i <= 7; i++) {
    d.plate(i * 159, 205 * side - side * 9, 7, 1, worn, .173);
    lights.lamp(...d.where(i * 159, 205 * side), 'green', .55, .31);
  }
}

// Keep the joints fixed in field metres in oblique views and in the
// overhead image. Use the pixel footprint for both line width and coverage
// so the fine grooves average out in the distance without flicker.
const coating = /* glsl */ `
  if (wfSensor < .5 && wfSitePos.y > .09 && wfSitePos.y < .22 && wfSiteNormal.y > .94) {
    vec2 p = wfSitePos.xz;
    vec2 q = vec2(dot(p, wfAirAxis.xy), dot(p, vec2(-wfAirAxis.y,wfAirAxis.x)));
    vec2 f = max(fwidth(q), vec2(.001));
    float s = length(f);
    vec4 cracked = texture2D(wfMasonry, q/145.);
    vec4 grain = texture2D(wfMasonry, q/8.);
    vec4 wet = texture2D(wfMasonry, vec2(q.x, q.y*7.)/1339.);
    float straight = 1. - smoothstep(22.9,23.,abs(q.y));
    float apron = (1. - straight) * step(.48,diffuseColor.r + diffuseColor.g);
    vec2 panel = mix(vec2(34.,5.75), vec2(5.5,4.6), wfAirAxis.z);
    vec2 slab = (q + vec2(1.37,0.))/panel;
    vec2 joint = abs(fract(slab+.5)-.5)*panel;
    vec2 seal = (1.-smoothstep(.024-f*.35,.04+f*.48,joint))*min(vec2(1.),.075/f);
    float filled = max(seal.x, seal.y) * (1. - smoothstep(.7,4.,s));
    float patina = texture2D(wfMasonry, (floor(slab)+.5)/57.,0.).a;
    float slabVariation = (patina - .5) * (1. - smoothstep(.76,4.1,s));
    float centreLine = exp(-.025*q.y*q.y) * straight;
    float end = 1.-smoothstep(210., 620., abs(abs(q.x)-1010.));
    float tracks = smoothstep(.22,.93,wet.b*.62 + wet.g*.38);
    float flint = (grain.g-.5) * (1.-smoothstep(.02,.58,s));
    float rough = (cracked.g-.5)*(.11 + .05*apron) + flint * .32;
    float rubber = centreLine * (.09 + .45*end*tracks);
    float colour = 1. + rough - rubber - filled * .59 * straight;
    float laidSlab = 1.-smoothstep(.122,.151,wfSitePos.y);
    // Hardstands already have physical joints and individual patch
    // panels. Keep the stains there without a second, skewed slab grid.
    float grid = step(.0006,min(abs(wfSitePos.y-.118),abs(wfSitePos.y-.127)));
    colour -= .48*laidSlab*filled*grid*(1.-straight);
    colour += laidSlab*(.3*grid*slabVariation+.19*(wet.a-.5))*(1.-straight);
    colour += straight * (slabVariation*(.14+.18*wfAirAxis.z) + .28*(wet.r-.5));
    colour -= .14*smoothstep(.68,.99, cracked.b*.72+grain.r*.28);
    // The uppermost layer represents the chipped paint on the road.
    float worn = smoothstep(.175,.19,wfSitePos.y);
    float chip = smoothstep(.55,.74,cracked.g*.44+grain.a*.56);
    colour -= worn * chip * .6 * (1.-smoothstep(.12,.55,s));
    diffuseColor.rgb *= max(.24, colour);
  }
`;
// Mix sun control blinds and warm or cool interiors behind the glass.
// This material owns a single animation clock per visible district.
const glazing = /* glsl */ `
  // A grey shutter can share the tint of a window. Limit the
  // interiors to the glass finish used by the scenery kit.
  if (wfSensor < .5 && abs(wfSiteNormal.y)<.18 && wfSitePos.y > 1. &&
      vTone.x >= .38 && vTone.x <= .59 && vTone.y < .52) {
    vec3 tint = diffuseColor.rgb;
    float glass = smoothstep(.012,.052, tint.b - tint.r) * (1.-smoothstep(.18,.34,tint.g));
    vec2 face = vec2(dot(wfSitePos.xz, vec2(wfSiteNormal.z,-wfSiteNormal.x)),wfSitePos.y);
    vec2 footprint = fwidth(face);
    vec2 room = (face-vec2(.43,1.84))/vec2(3.85,4.68);
    vec4 office = texture2D(wfMasonry,(floor(room)+.5)/256.);
    vec2 pane = fract(room);
    float baffle = smoothstep(.23,.84,office.g)*.82;
    float shade = smoothstep(1.-baffle,1.04-baffle,pane.y);
    float rail = smoothstep(.05,.08,min(pane.x,1.-pane.x));
    float visibility = 1.-smoothstep(1.8,6.5,length(footprint));
    diffuseColor.rgb *= 1.+glass*visibility*(.31*(office.r-.5)-.21*shade);
    vec3 warmLight = mix(vec3(1.,.63,.34), vec3(.61,.83,1.), office.r);
    float interior = (.045+.28*step(.43,office.b))*rail*(1.-shade*.76);
    totalEmissiveRadiance += glass * wfInterior * warmLight * mix(.046,interior,visibility);
  }
`;
export function airportFinish(yaw, concrete, night) {
  const src = weatheredWorks(), m = src.clone();
  m.defines.WF_OWN_GLAZING = 1;
  m.defines.WF_OWN_PAVING = 1;          // the joints are drawn below, from the runway's own axis
  m.onBeforeCompile = shader => {
    src.onBeforeCompile(shader);
    shader.uniforms.wfAirAxis = {value: [Math.cos(yaw), -Math.sin(yaw), concrete ? 1 : 0]};
    shader.uniforms.wfInterior = night;
    shader.fragmentShader = 'uniform vec3 wfAirAxis; uniform float wfInterior;\n' + shader.fragmentShader
      .replace('#include <roughnessmap_fragment>', coating + '\n#include <roughnessmap_fragment>')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + glazing);
  };
  m.customProgramCacheKey = () => 'wf-field-paving';
  return m;
}

// The airfield grass and the market gardens sit on a single land surface.
// Use local metres for pigments so a change of the camera's tangent frame
// neither slides the crops sideways nor moves the stains off the runway.
const infield = /* glsl */ `
  vec2 fLoc = wfAirLocal;
  vec2 u = wfAirAxis.xy;
  vec2 arp = vec2(dot(fLoc,u),dot(fLoc,vec2(-u.y,u.x)));
  float tropical = wfAirAxis.z;
  vec2 field = vec2(arp.x, arp.y*mix(-1.,1.,tropical));
  vec4 dirt = wfGrain(fLoc/1.5);
  vec4 sun = wfGrain(fLoc/26.);
  vec4 drainage = wfGrain(vec2(field.x/153.,field.y/38.));
  vec4 district = wfGrain(fLoc/193.);
  vec4 broad = wfGrain(fLoc/851.);
  float edge = (.61*sun.g+.39*dirt.r-.5)*13.;
  float b = max(abs(field.x)-mix(1510.,1450.,tropical), abs(field.y-105.)-239.);
  float grass = 1.-smoothstep(-23.,24.,b+edge);
  float a = max(abs(field.x+134.)-1270.,abs(field.y-372.)-92.);
  grass = max(grass,1.-smoothstep(-12.,32.,a+edge));
  // The oblique grass apron and its stands predate the surrounding
  // allotments. Cultivation ends at their irregular grass banks.
  vec2 yard = fLoc - vec2(dot(vec2(-386., -559.), vec2(u.x,-u.y)),dot(vec2(-386., -559.), u.yx));
  float precinct = max(abs(yard.x)-329.,abs(yard.y)-151.);
  grass = max(grass,(1.-tropical)*(1.-smoothstep(-18.,22.,precinct+edge)));
  // Different neighbourhood grids on the two sides of the runway. Keep
  // most of the variation at the scale of a single family holding.
  vec2 across = mix(vec2(.24,.971),vec2(.91,-.414),tropical);
  if(field.y < -193.) across=mix(vec2(.92,-.392),vec2(.48,.877),tropical);
  vec2 uv = vec2(dot(fLoc,across),dot(fLoc,vec2(-across.y,across.x)));
  uv += mix(7.,29.,tropical)*(broad.rg-.5) + .9*(sun.zy-.5);
  vec2 row = uv / mix(vec2(115.,32.),vec2(176.,61.),tropical);
  row.x += floor(row.y/4.)*.21;
  vec4 lot = texture2D(wfGrainMap,(floor(row)+.5)/256.);
  vec4 crops = texture2D(wfGrainMap,(floor(row/vec2(2.,4.))+.5)/256.);
  vec2 ridge = abs(fract(row+.5)-.5)*vec2(115.,32.);
  float dyke = 1.-smoothstep(.4,1.3+.6*wfPixel,min(ridge.x,ridge.y));
  vec3 bed = mix(vec3(.048,.073,.033), vec3(.157,.169,.083), lot.g);
  bed = mix(bed,vec3(.23,.19,.125),smoothstep(.68,.96,lot.a));
  bed = mix(bed,vec3(.068,.117,.052),tropical*crops.a*.81);
  bed = mix(bed, vec3(.043,.078,.081)*(.7+.5*lot.b), smoothstep(.75,.87,crops.b-.18*lot.r));
  // Fine strips of covered nursery beds and vegetables, with headlands
  // between runs. At a distance carry their mean colour through the mip
  // levels rather than showing whole strips blinking into existence.
  vec2 bedUV = uv / mix(vec2(8.2,56.),vec2(19.,108.),tropical);
  vec4 film = textureLod(wfGrainMap,(floor(bedUV)+.5)/256.,0.);
  vec2 gap = abs(fract(bedUV+.5)-.5) * vec2(8.2,56.);
  float width = min(gap.x,gap.y*.44);
  float beds = smoothstep(.21,1.06 + wfPixel*.4,width);
  float resolve = 1. - smoothstep(1.8,10.,wfPixel);
  float harvest = .48*lot.a+.27*film.b+.25*crops.b;
  vec3 crop = mix(vec3(.047,.063,.042),vec3(.151,.173,.104),film.r);
  crop = mix(crop,vec3(.158,.116,.081),smoothstep(.55,.85,harvest));
  crop = mix(crop,vec3(.035,.047,.054),step(.71,film.g));
  crop = mix(crop,vec3(.26,.263,.23),step(.95,film.g));
  float low = .28+.63*smoothstep(.18,.65,lot.r);
  bed = mix(bed,mix(vec3(.087,.073,.053),crop,beds),resolve*low*(1.-.54*tropical));
  float furrow = wfGrain(uv/vec2(23.,1.25)).g;
  float cover = 1.-smoothstep(.36,.69,.51*broad.g+.36*district.g+.13*sun.b);
  bed *= .58+.42*sun.b+.35*lot.r+.09*district.a+.14*(furrow-.5);
  bed *= 1.-.33*dyke*(1.-smoothstep(.3,5.,wfPixel));
  col = mix(col,bed,clamp(cover*1.2, .05,.98));
  vec3 fresh = mix(vec3(.066,.078,.055),vec3(.035,.059,.037),tropical);
  vec3 dry = mix(vec3(.144,.122,.093),vec3(.149,.139,.076),tropical);
  float mower = wfGrain(field/vec2(230.,4.5)).a;
  float runOff = smoothstep(.36,.74,.41*district.b+.26*sun.r+.33*drainage.g);
  float cut = .74 + .2*(mower-.5) + .25*sun.b + .31*dirt.b;
  vec3 turf = cut * mix(fresh,dry,runOff);
  // Drainage, long faded mowing passes, and exposed dirt windrows are
  // visible in oblique light. Keep the two fields' vegetation distinct.
  vec2 swath = vec2(field.x, field.y + (broad.g-.5)*3. + (sun.b-.5)*.33);
  vec4 bruise = wfGrain(swath/vec2(92.,7.));
  vec4 fieldPatch = wfGrain(swath/vec2(480.,21.));
  float hollow = smoothstep(.38,.77,.4*fieldPatch.r+.3*sun.b+.3*drainage.a);
  float rotary = .5+.5*cos(swath.y*1.58);
  float green = smoothstep(.47,.84,.38*bruise.r+.23*dirt.b+.39*drainage.a);
  vec3 dark = mix(vec3(.029,.021,.029),vec3(.032,.052,.037),green);
  turf = mix(turf,dark,(.18+.49*hollow)*(1.-tropical*.59));
  turf += vec3(.023,.033,.008) * max(0.,fieldPatch.g-.34) * green;
  turf *= .86 + .29*bruise.g + (rotary-.5)*.063*(1.-smoothstep(.4,3.,wfPixel));
  float track = abs(fract((swath.y+7.)/31.)-.5)*31.;
  float wheel = 1.-smoothstep(.23,.72+.61*wfPixel,abs(track-.87));
  turf = mix(turf,vec3(.11,.079,.062),.45*wheel*(1.-smoothstep(.75,4.,wfPixel))*fieldPatch.r);
  vec2 verge = abs(vec2(field.y, field.y - 205.)) - vec2(29.,15.);
  float swept = min(abs(verge.x),abs(verge.y));
  if (abs(field.x)<1390.) turf = mix(turf,vec3(.169,.142,.101), (1.-smoothstep(1.,6.,swept+edge*.43))*.77);
  col = mix(col,turf,grass);
  lumpy = mix(lumpy,.13,grass);
  heat += .08*grass*(runOff-.4);
  radar *= 1.-.31*grass;
`;

export function airportGround(material, yaw, tropical) {
  const original = material.onBeforeCompile;
  material.onBeforeCompile = shader => {
    original(shader);
    shader.uniforms.wfAirAxis = {value: [Math.cos(yaw), -Math.sin(yaw), tropical ? 1 : 0]};
    const varying = 'varying vec2 wfAirLocal;\n';
    shader.vertexShader = varying + shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nwfAirLocal=position.xz;');
    shader.fragmentShader = varying + 'uniform vec3 wfAirAxis;\n' +
      shader.fragmentShader.replace('/*wf-site-finish*/', infield);
  };
  material.customProgramCacheKey = () => 'wf-scenic-airport-land';
}
