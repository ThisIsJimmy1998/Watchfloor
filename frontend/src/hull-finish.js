// Optical surface of a vessel. The metre-scale pattern is attached to the
// local hull, so paint, sea marks and scuffs travel with it in a moving view.
import * as THREE from 'three';
import {paintMaterial} from './target-core.js';
import {surfaceWet,rainNow,lightTime,nightLight} from './night-light.js';
import {Coat} from './target-shipyard.js';
import {seaTiles} from './target-water.js';
import {surfaceTile} from './surface-material.js';

// Estimate how much of the sky is open over a point on deck. The small height
// field only exists during construction, and one byte of ambient light per
// vertex is shared by all copies. Thin wires leave very little shade.
export function deckLight(geometry, length, beam) {
  const step = Math.max(.21, length / 246), pad = 10;
  const nx = Math.ceil(length / step) + 2 * pad, nz = Math.ceil(beam / step) + 2 * pad;
  const field = new Float32Array(nx * nz);
  const p = geometry.attributes.position, n = geometry.attributes.normal;
  const ox = nx / 2, oz = nz / 2, scale = 1 / step;
  for (let i = 0; i < p.count; i += 3) {
    if (n.getY(i) < .12) continue;
    const x = p.getX(i) * scale + ox, z = p.getZ(i) * scale + oz, y = p.getY(i);
    const ax = p.getX(i + 1) * scale + ox - x, az = p.getZ(i + 1) * scale + oz - z;
    const bx = p.getX(i + 2) * scale + ox - x, bz = p.getZ(i + 2) * scale + oz - z;
    const det = ax * bz - az * bx;
    if (Math.abs(det) < .29) continue;
    const ay = p.getY(i + 1) - y, by = p.getY(i + 2) - y;
    const x0 = Math.max(0, Math.ceil(x + Math.min(0, ax, bx))), x1 = Math.min(nx - 1, Math.floor(x + Math.max(0, ax, bx)));
    const z0 = Math.max(0, Math.ceil(z + Math.min(0, az, bz))), z1 = Math.min(nz - 1, Math.floor(z + Math.max(0, az, bz)));
    for (let v = z0; v <= z1; v++) for (let u = x0; u <= x1; u++) {
      const a = ((u - x) * bz - (v - z) * bx) / det;
      if (a < 0 || a > 1) continue;
      const b = ((v - z) * ax - (u - x) * az) / det;
      if (b < 0 || a + b > 1) continue;
      const j = v * nx + u;
      field[j] = Math.max(field[j], y + a * ay + b * by);
    }
  }
  const light = new Uint8Array(p.count);
  for (let i = 0; i < p.count; i++) {
    const ix = Math.round(p.getX(i) * scale + ox), iz = Math.round(p.getZ(i) * scale + oz);
    if (ix < 5 || iz < 5 || ix >= nx - 5 || iz >= nz - 5) { light[i] = 255; continue; }
    const j = ix + iz * nx, y = Math.max(0, p.getY(i)) + .12;
    const ax = n.getX(i), az = n.getZ(i), up = Math.max(0, n.getY(i));
    let shade = 0;
    // Compare two distances in each direction. A cabin behind a face
    // doesn't darken that face. The deck sees all of the surrounding rails.
    for (let k = 0; k < 8; k++) {
      const [dx, dz] = directions[k], weight = Math.min(1, up + dx * ax + dz * az);
      if (weight <= 0) continue;
      const q = dx + dz * nx;
      const a = (field[j + 2 * q] - y) * scale * .5;
      const b = (field[j + 5 * q] - y) * scale * .2;
      const rise = Math.max(0, a, b);
      shade += weight * rise / (1. + rise);
    }
    light[i] = Math.round(255 * Math.max(.55, 1 - .087 * shade));
  }
  geometry.setAttribute('deckLight', new THREE.Uint8BufferAttribute(light, 1, true));
  return geometry;
}

const directions = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];

// Pack one lighting value per pane. Yard faces fan out from a common
// first corner, so the two halves of a window get the same room colour.
// Never assign a light to a sloping skylight, painted trim or a shutter.
export function cabinPanes(geometry) {
  const {coating, position, normal} = geometry.attributes;
  if (!coating) return;
  const ix = geometry.index.array;
  let windows;
  for (let i = 0; i < ix.length; i += 3) {
    const a = ix[i];
    if (coating.getX(a) !== Coat.glass || Math.abs(normal.getY(a)) > .48) continue;
    const x = Math.round(position.getX(a) * 61), y = Math.round(position.getY(a) * 61);
    const z = Math.round(position.getZ(a) * 61);
    // Adjacent cabins are occupied independently. Stable in local metres
    // under hull movement and independent of the camera and frame order.
    const h = Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791);
    const room = Math.imul(h ^ (h >>> 16), 0x45d9f3b) >>> 24;
    if (room < 98) continue;
    // Upper four bits choose a room. The low bits interpolate from
    // sill to lintel, with a small margin from the next room's code.
    const level = 1 + Math.floor((room - 98) * 15 / 158);
    // An opening can have clipped corners. Fit the gradient to the
    // entire fan so adjoining triangles agree at the bevels.
    let end = i + 3;
    while (end < ix.length && ix[end] === a) end += 3;
    let low = position.getY(a), high = low;
    for (let k = i; k < end; k++) {
      const elevation = position.getY(ix[k]);
      low = Math.min(low, elevation);
      high = Math.max(high, elevation);
    }
    windows ??= new Uint8Array(position.count);
    const scale = 12 / Math.max(.001, high - low);
    for (let k = i; k < end; k++) {
      const vertex = ix[k];
      windows[vertex] = level * 16 + Math.round((position.getY(vertex) - low) * scale);
    }
    i = end - 3;
  }
  if (windows) geometry.setAttribute('cabinLight', new THREE.BufferAttribute(windows, 1, true));
}

function cabinFinish(shader) {
  shader.uniforms.wfCabinNight = nightLight;
  shader.vertexShader = 'attribute float cabinLight; varying float wfCabinPane;\n' + shader.vertexShader.replace(
    '#include <begin_vertex>', '#include <begin_vertex>\nwfCabinPane = cabinLight;');
  shader.fragmentShader = 'uniform float wfCabinNight; varying float wfCabinPane;\n' + shader.fragmentShader.replace(
    '#include <emissivemap_fragment>', /* glsl */ `
    #include <emissivemap_fragment>
    if (wfSensor < .5 && wfCabinNight > .001 && wfCabinPane > .001) {
      // A lower sill cuts the light and the raised shade masks its top.
      float code = wfCabinPane * 255. + .25;
      float room = floor(code / 16.);
      float height = (code - room * 16.) / 12.;
      float shade = .49 + .66 * smoothstep(.01, .54, height) - .3 * smoothstep(.81, 1., height);
      float cool = smoothstep(.61, .86, fract(.373 * room + .27));
      vec3 hue = mix(vec3(1., .626, .343), vec3(.594, .781, 1.), cool);
      totalEmissiveRadiance += hue * wfCabinNight * (.019 + .0127 * room) * shade;
    }`);
}

// A shore fleet packs unrelated boats into one mesh. Its windows use
// the same warm/cool mix without applying a ship-local finish to shore.
let shoreFleet;
export function fleetFinish() {
  if (shoreFleet) return shoreFleet;
  const base = paintMaterial();
  shoreFleet = base.clone();
  shoreFleet.onBeforeCompile = shader => { base.onBeforeCompile(shader); cabinFinish(shader); };
  shoreFleet.customProgramCacheKey = () => 'wf-shore-fleet';
  return shoreFleet;
}

const finish = /* glsl */ `
  if (wfSensor < .5) {
    vec3 axis = abs(normalize(wfShipNormal));
    float upright = 1. - smoothstep(.35, .77, axis.y);
    // Select the dominant projection. Interpolating the coordinates
    // themselves stretches a short bow plate over the whole hull.
    vec2 side = vec2(axis.x > axis.z ? wfShip.z : wfShip.x, wfShip.y);
    vec2 uv = axis.y > .63 ? wfShip.xz : side;
    float pixel = max(length(dFdx(uv)), length(dFdy(uv)));
    float close = 1. - smoothstep(.14, 1.3, pixel);
    vec4 paintFlake = texture2D(wfSalt, uv / 36.);
    vec4 coat = texture2D(wfSalt, uv.yx / 184.);
    vec4 broad = texture2D(wfSalt, uv / 1220.);
    vec4 rain = texture2D(wfSalt, side / vec2(76., 817.));
    float tide = 1. - smoothstep(.17, 1.24, wfShip.y + .24 * (rain.r - .5) + .12 * paintFlake.g);
    float salt = max(0., 1. - abs(wfShip.y - .67 - .16 * coat.r) * 3.1);
    float rust = smoothstep(.58, .89, rain.b * .69 + coat.r * .31);
    float verticalWear = smoothstep(.57, .94, .71 * rain.g + .29 * broad.g);
    vec3 paint = diffuseColor.rgb;
    float grey = dot(paint, vec3(.2126, .7152, .0722));
    float blueGlass = 1. - step(.5,abs(wfCoat-${Coat.glass}.));
    float plated = 1. - step(.5,abs(wfCoat-${Coat.steel}.));
    float look = abs(dot(normalize(vViewPosition), normalize(vNormal)));
    float edgeLight = pow(clamp(1. - look, 0., 1.), 2.);
    float wear = (.39 * (coat.g - .5) + .32 * (paintFlake.g - .5)
      + .25 * (broad.b - .5)) * (.32 + .68 * close);
    // Staggered seams, with the occasional fresher plate. Average
    // each dark joint across a pixel and fade when the run is small.
    vec2 sheet = mix(vec2(5.86, 2.31), vec2(7.28, 1.82), upright);
    vec2 tile = uv / sheet + vec2(.16, .37);
    tile.x += .43 * floor(tile.y);
    vec2 dist = abs(fract(tile + .5) - .5) * sheet;
    vec4 dye = texture2D(wfSalt, (floor(tile) + .5) / 256., -4.);
    float edge = min(dist.x, dist.y);
    float weld = (1. - smoothstep(.014, .052 + .87 * pixel, edge))
      * min(1., .075 / max(pixel, .001));
    float bead = (1. - smoothstep(.01,.038+pixel,abs(edge-.071)))
      * min(1.,.043/max(pixel,.001));
    float newPaint = .13 * (dye.a-.5) + .11 * smoothstep(.76, .96, dye.b);
    float scuff = smoothstep(.54, .89, .44*paintFlake.r+.29*broad.a+.27*coat.r);
    float rub = scuff * (.18+.38*dye.g) * (1.-upright);
    paint *= wfOpenSky * max(.29, .96 + wear +
      close * (plated*(newPaint-.34*weld+.17*bead)-.31*rub));
    paint += vec3(.086,.064,.039) * rub * close;
    // Salt bloom on the waterline, streaks from scuppers and a wet belt
    // under them. Keep darker finishes dark, even in reflected light.
    float dirt = upright * (.36 * verticalWear + .38 * rust) * (.4 + .6 * close);
    paint *= vec3(1.) - vec3(.66, .99, 1.15) * dirt;
    paint += vec3(.092,.032,.009) * dirt * dirt * (.23+.77*plated);
    paint *= mix(vec3(1.), vec3(.45,.57,.63), tide);
    paint += vec3(.085,.079,.062) * salt * rain.a * min(.72, grey * 4.);
    paint += vec3(.076,.116,.139) * tide * edgeLight * (.27 + coat.a) * min(.73, grey * 5.);
    // Years of sea time, large enough to show from the air: chalked paint, decks worn along the ways people walk,
    // and rust running from scuppers, hawse pipes and the foot of every deckhouse. A warship is painted more often.
    {
      vec4 patches = texture2D(wfRust, uv / 21.), whole = texture2D(wfRust, uv.yx / 93. + .17);
      vec4 runs = texture2D(wfRust, vec2(side.x / 6.7, wfShip.y / 41. + side.x * .013));
      float high = max(paint.r, max(paint.g, paint.b)), low = min(paint.r, min(paint.g, paint.b));
      float naval = smoothstep(.28, .12, (high - low) / max(high, .001)) * smoothstep(.62, .42, grey);
      float neglect = mix(1., .3, naval), body = dot(paint, vec3(.2126,.7152,.0722));
      float hard = 1. - blueGlass;
      paint = mix(paint, vec3(body * 1.08 + .008), .2 * hard);
      paint *= 1. + hard * (.46 * (patches.r - .5) + .4 * (whole.r - .5));
      float tread = (1. - upright) * smoothstep(.42, .78, .55 * patches.r + .45 * patches.a);
      paint = mix(paint, vec3(.125,.108,.09), .42 * tread * hard * (.4 + .6 * neglect));
      float bleed = upright * smoothstep(.53, .78, .72 * runs.r + .28 * patches.r) * neglect;
      float spot = (1. - upright) * smoothstep(.6, .8, .5 * whole.r + .5 * patches.r) * neglect;
      paint = mix(paint, vec3(.2,.086,.038) * (.6 + .8 * patches.g), hard * step(wfCoat, 1.5) * min(.62, .6 * bleed + .5 * spot));
    }
    // Sun on the upper strands of wet netting. Fade the crossing
    // threads well before they become a moire pattern.
    if (abs(wfCoat-${Coat.net}.) < .5 && pixel < .29) {
      vec2 drape = wfShip.xz + vec2(.28,.61)*wfShip.y + .075*(coat.rg-.5);
      vec2 knot = abs(fract(mat2(.8,.6,-.6,.8)*drape / .19)-.5);
      float strand = 1. - smoothstep(.012,.14,min(knot.x,knot.y));
      float mesh = 1. - smoothstep(.035,.18,pixel);
      paint *= 1. + mesh*(strand*.88-.21);
    }
    // The timber strips follow the sheer, with staggered butt ends.
    // Fade the narrow caulking and grain separately as the view widens.
    if (abs(wfCoat-${Coat.timber}.) < .5 && pixel < .42) {
      float plank = uv.y/.295 + .48;
      float end = uv.x/3.54 + floor(plank)*.31;
      float gap = min(.295*abs(fract(plank)-.5),3.54*abs(fract(end)-.5));
      float seam = 1.-smoothstep(.008,.023+pixel,gap);
      float fiber = sin(uv.y*78.+3.*paintFlake.r+5.*coat.g);
      float dry = fract(47.131*fract(floor(plank+.5)*.713+.34*floor(end+.5)));
      float blend = 1.-smoothstep(.07,.38,pixel);
      paint *= 1. + blend*((dry-.48)*.18 + .074*fiber*(1.-smoothstep(.018,.084,pixel))
        - .58*seam*min(1.,.042/max(.001,pixel)));
    }
    // The tarpaulin is pulled down at each lashing. Its ridges pinch
    // into a crease along the strap, catching a thin line of sunlight.
    if (abs(wfCoat-${Coat.canvas}.) < .5 && pixel < .69) {
      float axisX = wfShip.x - 3.6;
      float repeatX = abs(fract(axisX/3.1+.5)-.5)*3.1;
      float sag = .74+.18*coat.g+.21*paintFlake.g;
      float crease = 1.-smoothstep(.04,.31,repeatX*sag);
      float fold = sin(14.2*repeatX+2.5*coat.b+3.6*paintFlake.b);
      paint *= 1. + (1.-smoothstep(.06,.36,pixel)) * (.105*fold-.34*crease);
    }
    // The dark lower pane reflects the surface, catching a streak of
    // sky only at grazing incidence.
    vec3 glass = mix(vec3(.009,.026,.031), vec3(.108,.211,.293), .14*broad.r + .86*edgeLight);
    glass += vec3(.12,.16,.18) * smoothstep(.69, .94, coat.a) * edgeLight;
    diffuseColor.rgb = mix(paint, glass, blueGlass * .89);
    roughnessFactor = mix(roughnessFactor, .32, max(blueGlass, tide * .76));
    if (wfDeckWet>.001) {
      // Caught rain runs down vertical plates but stays in shallow
      // patches between the seams on level decks. The upper side of
      // a canvas cover darkens without acquiring the gloss of steel.
      float exposed = smoothstep(.54,.98,wfOpenSky);
      float level = smoothstep(.71,.987,wfShipNormal.y);
      float water = wfDeckWet*level*exposed;
      float pool = smoothstep(.32,.72,.38*coat.b+.34*broad.r+.28*paintFlake.g);
      float cloth = 1.-step(.5,abs(wfCoat-${Coat.canvas}.));
      float slick = water*mix(.24,.95,pool)*(1.-.77*cloth);
      float drip = wfDeckWet*upright*verticalWear*(.26+.74*exposed);
      diffuseColor.rgb *= 1.-.17*water-.12*drip-.12*water*cloth;
      diffuseColor.rgb += vec3(.21,.276,.329)*slick*(.083+.41*edgeLight);
      roughnessFactor = mix(roughnessFactor,.26,slick);
      if (wfFall>.002 && pixel<.14) {
        // Small glints appear and fade at the surface itself, moving
        // with the ship when the camera follows an individual boat.
        vec4 spray = texture2D(wfSalt,uv.yx/15.);
        float beat = fract(1.81*wfDeckTime+spray.a);
        float flash = smoothstep(.04,.18,beat)*(1.-smoothstep(.18,.62,beat));
        float sheen = smoothstep(.57,.91,spray.r)*flash;
        float fade = (1.-smoothstep(.017,.14,pixel))*wfFall*close;
        diffuseColor.rgb += vec3(.108,.143,.17)*sheen*fade*(slick+.37*blueGlass);
      }
    }
  }
`;

let painted;
export function hullFinish() {
  if (painted) return painted;
  const base = paintMaterial({bare: true}), m = base.clone();
  m.defaultAttributeValues = {coating: [0], cabinLight: [0]}; // pontoons share the paint
  m.onBeforeCompile = shader => {
    base.onBeforeCompile(shader);
    cabinFinish(shader);
    shader.uniforms.wfSalt = {value: seaTiles().grain};
    shader.uniforms.wfRust = {value: surfaceTile()};
    shader.uniforms.wfDeckWet = surfaceWet;
    shader.uniforms.wfFall = rainNow;
    shader.uniforms.wfDeckTime = lightTime;
    const varying = 'varying vec3 wfShip, wfShipNormal; varying float wfOpenSky, wfCoat;\n';
    shader.vertexShader = varying + 'attribute float deckLight, coating;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\nwfShip = position; wfShipNormal = normal; wfOpenSky = deckLight; wfCoat = coating;');
    shader.fragmentShader = varying + 'uniform sampler2D wfSalt, wfRust; uniform float wfDeckWet,wfFall,wfDeckTime;\n' + shader.fragmentShader.replace(
      '#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + finish);
  };
  m.customProgramCacheKey = () => 'wf-hull-coating';
  painted = m;
  return m;
}
