import {aircraftIcon, aircraftPinSize, aircraftRotation, chartAtlas, chartFragment} from './tracking-art.js';
import {saveWorldStill} from './world-still.js';
import {createCoverage} from './coverage.js';
import {createSites} from './site-layer.js';
import {density} from './weather-field.js';
import {createWideWeather, wideWeatherShader} from './wide-weather.js';
// The watch hands each aircraft its replayed route with two answers attached: whether it is on the
// ground at a time, and when it was lost. OPFOR units are drawn as sites, never as tracks.
const cameraName = asset => asset.name;
const isParked = (asset, t) => !!asset.groundAt?.(t);
const isReturning = () => false;
const aircraftLost = (payload, id, t) => { const a = (payload.assets || []).find(x => x.id === id); return a?.lostAt != null && t >= a.lostAt; };
const visibilityAt = () => new Map(), aliasFor = (payload, id) => id;
const redFlight = () => null, redAirIcon = () => '', redAirPinSize = () => 0;
const createSkyStage = () => () => {}, createTransitLight = () => () => {}, createMapPass = () => () => null, passWindow = () => null;
/**
 * Continuous globe renderer. Positions are Earth-fixed, kilometres are converted
 * at the boundary, and every world animation is a pure function of exercise time.
 * The globe and photography view share the historical imagery and keep independent clocks.
 */
import * as THREE from 'three';
import { coastShader, coastTexture } from './coast.js';
import {photoScreen, photoVertex, planetCoordinates} from './planet-ray.js';

const R = 100, MIN_RANGE = 7;
const KM = R / 6371.0088;
const RAD = Math.PI / 180;
const UP = new THREE.Vector3(0, 1, 0);
const COLORS = { blue: 0x75dcff, red: 0xff795d, neutral: 0xe9c988 };
const tmp = new THREE.Vector3();
const clamp = THREE.MathUtils.clamp;

// Choose a map before decoding. Resizing the large JPEG after loading it
// would still require a full-resolution image on memory-limited devices.
export function nightAtlas(maxSize, memoryGB) {
  return maxSize >= 13500 && (memoryGB == null || memoryGB > 4)
    ? 'earth-lights.jpg' : 'earth-lights-small.jpg';
}

export function geodeticPosition(lat, lon, alt = 0, out = new THREE.Vector3()) {
  const a = lat * RAD, b = lon * RAD, r = R + alt * KM;
  return out.set(r * Math.cos(a) * Math.cos(b), r * Math.sin(a), -r * Math.cos(a) * Math.sin(b));
}

/** Great-circle interpolation avoids dateline jumps and never cuts through Earth. */
export function interpolateRoute(route, time) {
  if (!route?.length) return { lat: 0, lon: 0, alt: 0 };
  if (time <= route[0].t) return route[0];
  if (time >= route[route.length - 1].t) return route[route.length - 1];
  let lo = 0, hi = route.length - 1;
  while (hi - lo > 1) { const mid = (lo + hi) >>> 1; if (route[mid].t <= time) lo = mid; else hi = mid; }
  const a = route[lo], b = route[hi], f = (time - a.t) / Math.max(1e-9, b.t - a.t);
  const av = geodeticPosition(a.lat, a.lon).normalize(), bv = geodeticPosition(b.lat, b.lon).normalize();
  const angle = Math.acos(clamp(av.dot(bv), -1, 1));
  const sin = Math.sin(angle);
  if (Math.abs(sin) > 1e-6) av.multiplyScalar(Math.sin((1 - f) * angle) / sin).addScaledVector(bv, Math.sin(f * angle) / sin);
  else av.lerp(bv, f).normalize();
  // atan2 retains the horizontal component even when y rounds to ±1 near a pole.
  return { lat: Math.atan2(av.y, Math.hypot(av.x,av.z)) / RAD, lon: Math.atan2(-av.z, av.x) / RAD, alt: (a.alt || 0) + ((b.alt || 0) - (a.alt || 0)) * f };
}

// Approximate subsolar point (seasonal declination + equation of time). This is
// illumination, not an astronomy ephemeris or orbit propagator.
// NOAA: https://gml.noaa.gov/grad/solcalc/solareqns.PDF
export function sunDirection(epochMillis, t) {
  const d = new Date(epochMillis + t * 1000);
  const year = d.getUTCFullYear();
  const day = Math.floor((d - Date.UTC(year, 0, 0)) / 86400000);
  const daysInYear = (Date.UTC(year + 1, 0, 1) - Date.UTC(year, 0, 1)) / 86400000;
  const hours = d.getUTCHours() + d.getUTCMinutes() / 60 + (d.getUTCSeconds() + d.getUTCMilliseconds() / 1000) / 3600;
  const g = 2 * Math.PI / daysInYear * (day - 1 + (hours - 12) / 24);
  const dec = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
  const eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
  return geodeticPosition(dec / RAD, 180 - hours * 15 - eq / 4).normalize();
}

const worldVertex = `
varying vec2 vUv;
varying vec3 vWorld;
varying vec3 vNormal;
void main() {
 vUv = uv;
 vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
 vNormal = normalize(mat3(modelMatrix) * normal);
 gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
}`;
// Bake seamless, illustrative relief once. The tile contains east/north slope,
// a smooth flow field and ridge height. Its mip levels average out distant
// slopes, so the shader can layer detail without tracing hills per pixel.
function reliefTexture() {
  const size = 256, mask = size - 1;
  const random = seededRandom(76217);
  const lattice = Float32Array.from({length: size * size}, () => random() * 2 - 1);
  const heights = new Float32Array(lattice.length);
  const data = new Uint8ClampedArray(lattice.length * 4);
  function noise(x, y, period) {
    const i = Math.floor(x), j = Math.floor(y), wrap = period - 1;
    const a = i & wrap, b = (i + 1) & wrap, c = (j & wrap) * size, d = ((j + 1) & wrap) * size;
    x -= i; y -= j;
    x *= x * (3 - 2 * x); y *= y * (3 - 2 * y);
    return (lattice[a+c] * (1-x) + lattice[b+c] * x) * (1-y)
         + (lattice[a+d] * (1-x) + lattice[b+d] * x) * y;
  }
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const i = y * size + x;
    const dx = 10 * noise(x/32, y/32, 8) + 3 * noise(x/8, y/8, 32);
    const dy = 10 * noise(y/32 + 3, x/32, 8) + 3 * noise(y/8 + 5, x/8, 32);
    let h = 0;
    for (let period = 8; period <= 128; period *= 2) {
      const scale = period / size;
      const ridge = 1 - Math.abs(noise((x+dx)*scale, (y+dy)*scale, period));
      h += ridge * ridge * (4 / period);
    }
    heights[i] = h;
    data[i*4+2] = 128 + 10 * dx;
    data[i*4+3] = 255 * h;
  }
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const i = y * size + x;
    data[i*4] = 128 + 560 * (heights[y*size + ((x-1)&mask)] - heights[y*size + ((x+1)&mask)]);
    data[i*4+1] = 128 + 560 * (heights[((y-1)&mask)*size+x] - heights[((y+1)&mask)*size+x]);
  }
  const map = new THREE.DataTexture(new Uint8Array(data.buffer), size, size);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.magFilter = THREE.LinearFilter;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.generateMipmaps = map.needsUpdate = true;
  return map;
}
const earthFragment = `
${coastShader}
uniform sampler2D dayMap;
uniform sampler2D pacificMap;
uniform float pacificReady;
uniform sampler2D reliefMap;
uniform sampler2D nightMap;
uniform sampler2D cloudMap;
uniform vec3 sunDir;
uniform float time;
uniform bool transit;
uniform float cloudShadow;
uniform bool tracking;
${planetCoordinates}
${wideWeatherShader}
void main() {
 surfacePoint(100.);
 vec3 n = normalize(vNormal);
 vec3 viewDir = normalize(cameraPosition - vWorld);
 float ndl = dot(n, sunDir);
 float sun = max(ndl, 0.);
 float daylight = smoothstep(-.095, .15, ndl);
 float mu = clamp(dot(n, viewDir), 0., 1.);
 vec3 east = normalize(vec3(n.z, 0., -n.x) + vec3(1e-6,0.,0.));
 vec2 light = vec2(dot(east, sunDir), dot(cross(n, east), sunDir));

 // Match both December mosaics in geographic coordinates. Ease from the
 // global mip chain into the finer Pacific tile before zoom reveals texels.
 vec2 p = vUv * vec2(1., .5);
 float pixel = length(fwidth(p));
 float detail = 1. - smoothstep(.5, 2.2, pixel * 5400.);
 vec2 geoUv = vec2(fract(vUv.x), vUv.y);
 vec2 ll = geoUv * vec2(360.,180.) - vec2(180.,90.);
 vec2 point = ll - vec2(100.,1.);
 vec2 inside = min(point, vec2(42.,33.)-point);
 vec2 region = point / vec2(42.,33.);
 float inset = smoothstep(0.,2.,min(inside.x,inside.y)) * detail * pacificReady;
 vec3 photo = mix(texture2D(dayMap,vUv).rgb, texture2D(pacificMap,region).rgb, inset);
 vec3 local = mix(textureLod(dayMap,vUv,1.3).rgb, textureLod(pacificMap,region,1.55).rgb, inset);
 // The open ocean in this composite is almost black. Preserve the visible
 // sediments, turquoise shallows and small islands in the original data.
 float blue = photo.b - max(photo.g, photo.r);
 float water = max(smoothstep(.001,.006,blue), 1.-smoothstep(.001,.007,max(photo.r,photo.g)));
 water *= 1.-smoothstep(.044,.14,photo.r);
 vec3 coast = regionalCoast(geoUv, pixel * 360.);
 float ocean = mix(water, 1. - coast.r, coast.g * detail * (1.-.85*inset));
 float luma = dot(photo, vec3(.213,.715,.072));
 vec3 land = mix(photo,vec3(luma),.18) + (photo-local) * .19 * detail;
 land = max(land * vec3(1.23,1.20,1.19), vec3(.005,.01,.007));
 vec4 swell = texture2D(reliefMap, p * 9.) - .5;
 vec4 ripples = texture2D(reliefMap, mat2(101.,-42.,42.,101.) * p + .1*swell.ba) - .5;
 float flow = swell.b + .45*ripples.b;
 vec3 sea = vec3(.0045,.017,.034) * (1. + .26*flow)
          + min(photo,vec3(.034,.091,.102)) * vec3(.64,.94,.84);
 // The land, shelf and sandbars stay fixed in map space. Integer tile
 // counts keep each layer continuous across the longitude seam.
 float sparkle = 0.;
 vec3 waterNormal = n;
 if (transit) {
   vec4 shoal = texture2D(reliefMap, p*147. + .36*swell.ba) - .5;
   vec4 ridge = texture2D(reliefMap, mat2(437.,-213.,213.,437.)*p + .19*shoal.ba) - .5;
   vec4 grain = texture2D(reliefMap, mat2(2507.,1081.,-1081.,2507.)*p + .14*ridge.ba) - .5;
   // Rotate the sampled slopes back to east/north before lighting them.
   // Smaller ridges soften into the lowlands near the water.
   vec2 hills = .68*shoal.rg + mat2(.9,.44,-.44,.9)*ridge.rg
              + mat2(.49,-.21,.21,.49)*grain.rg;
   float relief = 1. - .58*coast.g;
   float shade = clamp(dot(light,hills),-.73,.73) * smoothstep(-.04,.24,ndl);
   land *= 1. + relief*(.55*shade + .25*ridge.a) + .17*grain.a;
   land *= 1. + vec3(.27,.11,.06) * (ridge.b + .46*grain.b);

   // Green shallows can be brighter than the blue channel. Recover
   // their water texture only on the seaward side of the mapped shore.
   float clearWater = smoothstep(.006,.042,photo.b-photo.r);
   ocean = max(ocean,coast.g*(1.-coast.r)*clearWater);
   float banks = .55*shoal.b + .29*ridge.a + .16*grain.b;
   float shelf = coast.g * smoothstep(-.25,.55,coast.b+.36*banks);
   float jade = smoothstep(-.46,.54,flow + banks);
   sea += mix(vec3(.001,.008,.024),vec3(.004,.048,.065),jade)
        + vec3(.012,.138,.094)*shelf*(1.+.57*banks);
   // Elongate broad crests across the wind. The shorter crossing sea
   // travels more slowly. Both phases use the watch clock in seconds.
   vec2 wind = normalize(wxWind.xy + vec2(1.e-9,0.));
   mat2 basis = mat2(wind, vec2(-wind.y,wind.x));
   vec2 drift = wxWind.xy * time / 360.;
   vec4 wave = texture2D(reliefMap, ((p - drift)*basis)*vec2(1120.,407.) + .22*shoal.ba) - .5;
   vec4 chop = texture2D(reliefMap, mat2(1540.,651.,-774.,1150.)*(p - .57*drift) + .13*wave.ba) - .5;
   vec2 slope = basis*wave.rg + .68*chop.gr;
   float crest = dot(slope,wind);
   waterNormal = normalize(n + (.066+.14*wxWind.z)*(east*slope.x + cross(n,east)*slope.y));
   float surf = coast.g * (1.-smoothstep(.012,.092,abs(coast.b-.44+.065*banks)));
   sparkle = ocean * ((.09+.52*wxWind.z)*smoothstep(.31,.72,crest)
           + surf*smoothstep(-.24,.33,crest+.36*wave.a));
   sea *= 1. + .29*shoal.a + .19*ridge.a + .28*crest + .16*chop.a;
   sea += vec3(.092,.13,.12)*surf;
 }
 #ifdef CAMERA_EARTH
 // Beyond the finest mosaic level, soften the rectangular colour blocks
 // with smaller, map-anchored ridges. Mip filtering removes the finest
 // slopes before a high frequency can shimmer during a pan.
 float closeView = 1. - smoothstep(.000004, .000035, pixel);
 if (closeView > 0.) {
   vec4 folds = texture2D(reliefMap, mat2(857.,397.,-397.,857.) * p + .23*ripples.ba) - .5;
   vec4 scrub = texture2D(reliefMap, mat2(3403.,-2186.,2186.,3403.) * p + .14*folds.ba) - .5;
   vec4 tuft = texture2D(reliefMap, mat2(14234.,8311.,-8311.,14234.) * p + .19*scrub.ba) - .5;
   vec2 slope = mat2(.91,-.42,.42,.91)*folds.rg
              + mat2(.84,.54,-.54,.84)*scrub.rg + .76*tuft.rg;
   float exposure = clamp(dot(slope,light),-.63,.63);
   float cover = .49*scrub.b + .36*tuft.b + .25*folds.b;
   land *= 1. + closeView*(.53*exposure + .32*scrub.a + .26*tuft.a
              + vec3(.56,.28,.14)*cover);

   // Break up broad swells with short wind ripples. Restrict foam to
   // broken crests, and keep the underlying water dark out of the sun.
   vec2 breeze = wxWind.xy * time / 360.;
   vec4 wavelets = texture2D(reliefMap,mat2(2987.,1415.,-3565.,6384.)*(p - .41*breeze)
                    + .18*folds.ba) - .5;
   vec4 spray = texture2D(reliefMap,mat2(17159.,-8529.,9461.,33243.)*(p - .23*breeze)
                    + .1*wavelets.ba) - .5;
   float chop = wavelets.g + .74*spray.r + .36*scrub.g;
   float comb = smoothstep(.3,.72,chop+.34*folds.a);
   waterNormal = normalize(waterNormal + closeView * .083 *
                 (east*wavelets.r + cross(n,east)*chop));
   sparkle *= mix(1.,smoothstep(-.21,.5,chop+.52*spray.b),closeView);
   sea *= 1. + closeView*(.24*chop + .18*wavelets.a + .1*folds.b);
   sea += closeView*vec3(.034,.067,.084)*comb*(.24+1.4*wxWind.z);
 }
 #endif
 vec3 day = mix(land, sea, ocean);

 // Intersect the ray toward the sun with the cloud shell (radius 1.0012
 // in Earth radii). Rotate the tangent displacement into map coordinates.
 float path = .00240144 / (sqrt(sun*sun + .00240144) + sun);
 vec2 cloudUv = vUv + light * path / vec2(6.283185 * max(.12, length(n.xz)), 3.141593);
 vec4 cloud = texture2D(cloudMap, cloudUv + vec2(time * .00000015, 0.));
 float shadow = cloudShadow * smoothstep(.016, .84, pow(cloud.r * cloud.a,.69));
 #ifdef CAMERA_EARTH
 vec2 unusedSlope;
 vec4 bank = bankAt(cloudUv, unusedSlope);
 shadow = mix(shadow, bank.x * (.64 + .36*bank.y), bank.w);
 #endif
 vec3 lit = day * (.15 + .85 * sqrt(sun));
 vec3 halfDir = normalize(sunDir + viewDir);
 float glint = pow(max(dot(waterNormal, halfDir), 0.), 188.) * ocean * smoothstep(0., .2, sun);
 lit += vec3(.44, .42, .38) * glint * (1. + .77*flow + .39*ripples.a);
 lit *= 1. - .49 * shadow;
 // NASA Black Marble grayscale, equirectangular like the day mosaics.
 // Sample the observed footprint before wrapping longitude so that the
 // antimeridian doesn't make the sampler average an entire hemisphere.
 float intensity = texture2D(nightMap, vUv).r;
 float width = float(textureSize(nightMap, 0).x);
 float footprint = max(pixel * .7071, 1. / width);
 // Let adjacent bright districts contribute a soft halo. Match its extent
 // in degrees on both resolutions, and in screen pixels farther from Earth.
 float lod = log2(width * max(.20/360., footprint * 1.65));
 float district = textureLod(nightMap, vUv, lod).r;
 float distanceFade = smoothstep(.04, .52, footprint * 360.);
 float core = max(0., (intensity-.024)/.976);
 float density = smoothstep(.015, .44, district);
 // Suppress isolated offshore lights and stop the coarse light grid from
 // filling bays. From orbit, retain small islands inside a mixed pixel.
 float landCover = mix(1.-ocean, coast.r, coast.g);
 float shore = mix(landCover, 1., distanceFade);
 float power = mix(1.67, .85, distanceFade);
 float glow = pow(core,power) * (.26 + .74*density) * shore;
 // At close range the brightest cells saturate in the source mosaic.
 // Modulate their brightness with local daylight contrast and fixed grain
 // inside the observed footprint. This adds texture, never new sources.
 float closeLights = 1.-smoothstep(.003,.025,pixel*360.);
 float contrast = dot(photo-local,vec3(.36,.53,.11));
 float grain = texture2D(reliefMap, mat2(271.,-54.,54.,271.)*p).r - .5;
 float blocks = clamp(.61 + 3.*contrast + 1.25*grain + .78*ripples.g, .08, 1.2);
 glow *= mix(1., blocks, closeLights);
 float haze = district * density * (.14 + .86*shore);
 vec3 dark = day * vec3(.024, .052, .093) + vec3(.001,.002,.005);
 // Warm suburbs and paler, brighter cores. The camera-facing cloud shell
 // provides the occlusion. The sun-projected shadow is displaced at dusk.
 dark += glow * mix(vec3(.48,.16,.033),vec3(.87,.56,.29),core*core)
       + haze * vec3(.12,.046,.012);

 if (transit) {
   lit += vec3(.38,.46,.49) * sparkle * (.13 + .58*sun + glint);
   dark += day * vec3(.064,.12,.21) + vec3(.016,.028,.046)*sparkle;
 }
 #ifdef CAMERA_EARTH
 // The Wide camera looks down, so first and last light travel across
 // terrain and water instead of adding a sun disc to the picture.
 float grazing = exp(-abs(ndl-.045)*11.);
 lit *= mix(vec3(1.),vec3(1.65,.73,.44),grazing);
 lit += vec3(.066,.021,.005)*grazing*(.36 + ocean*.48 + glint)*(1.-.7*shadow);
 #endif
 if (tracking) {
   // Retain the coast in blue moonlight. Let the low sun warm the last
   // sliver of terrain and cast a copper reflection over the water.
   dark += day * vec3(.048,.082,.11) + vec3(.001,.003,.007);
   float low = exp(-abs(ndl-.035)*12.);
   lit *= mix(vec3(1.),vec3(1.54,.86,.56),low);
   lit += low * vec3(.08,.029,.007) * (.38 + glint);
 }
 vec3 color = mix(dark, lit, daylight);

 // A short sightline sees less air. Near the limb the longer optical
 // path attenuates the surface and replaces it with scattered skylight.
 float air = (1. - exp(-length(cameraPosition - vWorld) * 4.)) / sqrt(mu*mu + .006);
 float dusk = exp(-abs(ndl) * 13.);
 vec3 scatter = mix(vec3(.19, .36, .69), vec3(.44, .19, .09), dusk);
 scatter *= smoothstep(-.15, .08, ndl) * (.43 + .57 * sqrt(sun));
 if (tracking) {
   scatter += dusk * vec3(.23,.058,.009) * smoothstep(-.16,0.,ndl);
   air *= mix(1.25,.62,mu);
 }
 color = mix(color, scatter, 1. - exp((transit ? -.025 : -.088) * air));
 gl_FragColor = vec4(color, 1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
const atmosphereFragment = `
uniform vec3 sunDir;
uniform float strength;
uniform float atmosphereFade;
varying vec3 vWorld;
varying vec3 vNormal;
void main() {
 vec3 n = normalize(vNormal);
 vec3 v = normalize(cameraPosition - vWorld);
 float ndl = dot(n, sunDir);
 // Fade out with altitude above the geometric horizon, across both shells.
 float altitude = max(0., length(cross(vWorld, v)) - 100.);
 float rim = exp(-4.5 * altitude);
 // Feather both shells to their silhouette, including the photo view.
 float edge = max(.001, length(vWorld) - 100.);
 rim *= atmosphereFade * (1. - smoothstep(.7 * edge, edge, altitude));
 float day = smoothstep(-.17, .29, ndl);
 float dawn = exp(-abs(ndl) * 12.);
 vec3 col = mix(vec3(.115, .31, .68), vec3(.67, .26, .095), dawn);
 gl_FragColor = vec4(col, rim * strength * (.065 + .935 * day));
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
const cloudFragment = `
uniform sampler2D cloudMap;
uniform sampler2D reliefMap;
uniform vec3 sunDir;
uniform float time;
uniform float opacity;
${planetCoordinates}
${wideWeatherShader}
void main() {
 surfacePoint(100.12);
 vec2 uv = vUv + vec2(time * .00000015, 0.);
 vec4 sampleCloud = texture2D(cloudMap, uv);
 float density = sampleCloud.r * sampleCloud.a;
 vec3 n = normalize(vNormal);
 float ndl = dot(n, sunDir);
 float dist = length(cameraPosition - vWorld);
 vec3 east = normalize(vec3(n.z,0.,-n.x) + vec3(1e-6,0.,0.));
 vec2 light = vec2(dot(sunDir,east), dot(sunDir,cross(n,east)));
 // Read the sunward and shaded sides of the same cloud bank. The
 // difference lights exposed edges and leaves the lee side in skylight.
 vec2 texel = vec2(1./4096., 1./2048.);
 vec2 stepUv = light * texel * vec2(1./max(.18, length(n.xz)), 1.);
 float toward = texture2D(cloudMap, uv + stepUv).a;
 float away = texture2D(cloudMap, uv - stepUv).a;
 float relief = away - toward;
 float closeUp = 1. - smoothstep(.3, 1.4, length(fwidth(uv / texel)));
 if (closeUp > 0.) {
   vec2 p = uv * vec2(1.,.5);
   vec4 coarse = texture2D(reliefMap, p * 186.) - .5;
   vec4 fine = texture2D(reliefMap, mat2(887.,-326.,326.,887.)*p + .06*coarse.ba) - .5;
   float local = textureLod(cloudMap, uv, 1.35).a;
   density += closeUp * (.24*(density - local)
             + density * (1. - density) * (.92*coarse.b + .58*fine.b));
   relief += closeUp * dot(.32*coarse.rg + .17*fine.rg, light);
   #ifdef CAMERA_EARTH
   vec4 wisp = texture2D(reliefMap, mat2(3767.,1362.,-1362.,3767.)*p + .21*fine.ba) - .5;
   density += closeUp * density * (1.-density) * (.54*wisp.b+.25*wisp.a);
   relief += closeUp * (.13*dot(wisp.rg,light) + .12*wisp.a);
   #endif
 }
 float day = smoothstep(-.11,.32,ndl);
 float dusk = exp(-abs(ndl)*12.);
 float shade = clamp(.42 + .44*density + .48*relief, .07, 1.);
 if (!gl_FrontFacing) shade *= .38;
 vec3 direct = mix(vec3(1.32, 1.31, 1.28), vec3(1., .36, .095), dusk);
 vec3 col = mix(vec3(.015,.026,.047), vec3(.115,.17,.25)
          + direct * shade * (.36 + .64*sqrt(max(ndl, 0.))), day);
 // Fade the shell around the camera to avoid an opaque sheet on descent.
 float coverage = smoothstep(.006, .76, pow(max(0.,density),.69)) * smoothstep(.035,1.35,dist);
 #ifdef CAMERA_EARTH
 vec2 slope;
 vec4 bank = bankAt(vUv, slope);
 if (bank.w > 0.) {
   // Compare heights along the projected sunlight. Low light makes the
   // lee side of a tall turret fall into the shadow of the next one.
   vec2 towardSun = light * mix(.078,.018,smoothstep(.02,.72,ndl)) / vec2(360.,180.);
   vec2 unusedSlope;
   vec4 neighbour = bankAt(vUv + towardSun, unusedSlope);
   float lee = smoothstep(.03,.4,neighbour.y - bank.y) * neighbour.x;
   float lit = clamp(.23 + .86*bank.y + 1.32*dot(slope,light) - .83*lee, .03, 1.35);
   float twilight = exp(-abs(ndl-.015)*11.);
   float highSun = smoothstep(-.10,.18,ndl + .045*bank.y);
   vec3 skylight = mix(vec3(.012,.021,.046), vec3(.072,.124,.21), highSun);
   vec3 beam = mix(vec3(1.18,1.2,1.23),vec3(1.74,.43,.09),twilight);
   vec3 top = skylight * (.64+.42*bank.y) + beam*lit*highSun*(.33+.67*sqrt(max(ndl,0.)));
   top += vec3(.39,.46,.77) * stormLight(vUv,bank.z,slope);
   col = mix(col, top, bank.w);
   coverage = mix(coverage, bank.x, bank.w);
 }
 #endif
 gl_FragColor = vec4(col, coverage * min(1., 1.23*opacity));
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;

function seededRandom(seed = 42) {
  let x = seed >>> 0;
  return () => { x = (1664525 * x + 1013904223) >>> 0; return x / 4294967296; };
}
function plainTexture(r, g, b) {
  const tex = new THREE.DataTexture(new Uint8Array([r, g, b, 255]), 1, 1); tex.needsUpdate = true; return tex;
}
function makeLine(points, color, opacity = 0.35, dashed = false) {
  const geo = new THREE.BufferGeometry().setFromPoints(points);
  const mat = dashed ? new THREE.LineDashedMaterial({ color, transparent: true, opacity, dashSize: 0.5, gapSize: 0.25, depthWrite: false }) : new THREE.LineBasicMaterial({ color, transparent: true, opacity, depthWrite: false });
  const line = new THREE.Line(geo, mat); if (dashed) line.computeLineDistances(); return line;
}

// Frame the island chain and the outlying airfield together. Pull back in
// portrait, keeping enough lateral clearance for the parked camera buttons.
export function theatreView(aspect) {
  return {lat:13,lon:125,range:clamp(103/aspect,65,320),tilt:.64,heading:0,targetAlt:0,origin:0};
}

const globeRange = aspect => 382 / Math.min(1, aspect);

// A portrait globe can start beyond the desktop zoom limit. Even after
// rotation, an outward gesture must never shorten the current distance.
export function zoomRange(range, factor, aspect) {
  return clamp(range * factor, MIN_RANGE, Math.max(520, globeRange(aspect) - R, range));
}

function overlaps(occupied,left,right,cy,padding=5) {
  return occupied.some(o=>left<o.right+padding && right>o.left-padding && Math.abs(cy-o.cy)<25);
}

// At globe scale even separate fields can project onto a single icon. Keep
// the aircraft in roster order and move only their clickable screen slots.
export function parkingLayout(groups,width,height,size,showTags) {
  const spacing=Math.max(27,size+6), radius=size*.5;
  const occupied=[], slots=new Map(), tags=new Map();
  for(const {x,y,stand} of groups){
    for(const [i,track] of stand.entries()){
      const anchor=y+(i-(stand.length-1)*.5)*spacing;
      for(const shift of [0,1,-1,2,-2,3,-3,4,-4]){
        const cy=clamp(anchor+shift*spacing,radius,height-radius);
        if(overlaps(occupied,x-radius,x+radius,cy,2))continue;
        occupied.push({left:x-radius,right:x+radius,cy});
        slots.set(track,cy);
        break;
      }
    }
  }
  if(showTags)for(const {x,stand,tag} of groups){
    if(!tag)continue;
    const ys=stand.map(track=>slots.get(track)).filter(Number.isFinite);
    const top=Math.min(...ys)-spacing/2-13, bottom=Math.max(...ys)+spacing/2+13;
    const w=Math.min(width-8,32+Math.ceil(tag.textContent.length*6.7));
    const candidates=[x,x-w,x-w/2].map(left=>clamp(left,4,width-w-4));
    for(const cy of [top,bottom,top-26,bottom+26,top-52,bottom+52]){
      if(cy<11 || cy>height-11)continue;
      const left=candidates.find(left=>!overlaps(occupied,left,left+w,cy));
      if(left===undefined)continue;
      occupied.push({left,right:left+w,cy});
      tags.set(tag,{left,top:cy-10});
      break;
    }
  }
  return {occupied,slots,tags};
}

export function chartWeight(range, imageryReady = true) {
  return imageryReady ? 1-THREE.MathUtils.smoothstep(range,12,25) : 1;
}

export function frameCameraEarth(photoCamera, point, zoom, transit = false) {
  const direction = geodeticPosition(point.lat, point.lon).normalize();
  // Dolly towards the source as the lens tightens. At 1× there is room
  // around the atmospheric rim. Transit is a separate, low scenic pass.
  photoCamera.zoom = clamp(Number(zoom) || 1, 1, 16);
  const height = transit ? 2.9 : 204 / Math.pow(photoCamera.zoom, .7);
  photoCamera.position.copy(direction).multiplyScalar(R + height);
  const east = geodeticPosition(0, point.lon + 90).normalize();
  photoCamera.up.crossVectors(direction, east).normalize();
  photoCamera.lookAt(0, 0, 0);
  photoCamera.updateProjectionMatrix();
}

// Keep the photo in a separate canvas. Even if copying it fails, restore the
// map's size, pixel density and scene before returning to the browser.
export function copyCameraEarth(renderer, ctx, photoScene, photoCamera, scene, camera) {
  // Reuse the drawing buffer whenever it holds a useful 16:9 crop. Only
  // tiny or collapsed charts need a temporary full-size allocation.
  const {x:width, y:height} = renderer.getSize(new THREE.Vector2());
  const {width:w, height:h} = ctx.canvas;
  const ratio = renderer.getPixelRatio();
  const scale = Math.min(1, Math.floor(width*ratio)/w, Math.floor(height*ratio)/h);
  const crop = scale >= .6;
  const cw = Math.floor(w*scale), ch = Math.floor(h*scale);
  try {
    if (crop) renderer.setViewport(0, 0, cw/ratio, ch/ratio);
    else renderer.setDrawingBufferSize(w, h, 1);
    renderer.render(photoScene, photoCamera);
    if (crop) ctx.drawImage(renderer.domElement, 0, renderer.domElement.height-ch, cw, ch, 0, 0, w, h);
    else ctx.drawImage(renderer.domElement, 0, 0);
    return ctx.canvas;
  } finally {
    if (crop) renderer.setViewport(0, 0, width, height);
    else renderer.setDrawingBufferSize(width, height, ratio);
    if (!renderer.getContext().isContextLost()) renderer.render(scene, camera);
  }
}

// Only the current preset buttons can choose a destination. No geographic
// coordinate is returned by a click anywhere on the chart.
export function createStopLayer(labelLayer, project, visibleFromCamera, onPickStop) {
  const stopButtons = new Map();
  return function updateStops(stops, width, height, panelTop = height) {
    const choosingStop = Array.isArray(stops);
    if (!choosingStop && !stopButtons.size) return false;
    for (const [id, button] of stopButtons) {
      if (!choosingStop || !stops.some(stop => stop.id === id)) {
        button.remove();
        stopButtons.delete(id);
      }
    }
    if (!choosingStop) return false;
    const placed=[];
    for (const {id, name, lat, lon, suggested} of stops) {
      let button = stopButtons.get(id);
      if (!button) {
        button = labelLayer.ownerDocument.createElement('button');
        button.type = 'button';
        button.className = 'wf-map-stop'+(suggested?' suggested':'');
        button.style.position = 'absolute';
        button.style.pointerEvents = 'auto';
        button.onclick = () => {
          if (!button.disabled && stopButtons.get(id) === button) onPickStop?.(id);
        };
        stopButtons.set(id, button);
        labelLayer.appendChild(button);
      }
      if (button.textContent !== name) button.textContent = name;
      const anchor = geodeticPosition(lat, lon, 1);
      const {x,y,z} = project(anchor);
      const show = z > -1 && z < 1 && x >= 0 && x <= width && y >= 0 && y <= height && visibleFromCamera(anchor);
      button.disabled = !show;
      button.style.visibility = show ? 'visible' : 'hidden';
      if (show) {
        const left=width<140 ? x : clamp(x,66,width-66);
        // The footer sits over the chart. Leave every visible label fully
        // clickable, even when its geographic anchor is below that footer.
        const bottom=Math.min(height,panelTop)-21;
        const centre=clamp(y,21,bottom);
        const top=[0,-42,42,-84,84,-126,126,-168,168,-210,210]
          .map(offset=>Math.round(centre+offset)).find(candidate=>
            candidate>=21 && candidate<=bottom &&
            !placed.some(p=>Math.abs(left-p.x)<129 && Math.abs(candidate-p.y)<41));
        if(top==null){
          // The always-available list below the map covers very small screens.
          button.disabled=true;button.style.visibility='hidden';continue;
        }
        placed.push({x:left,y:top});
        button.style.left = Math.round(left) + 'px';
        button.style.top = top + 'px';
        const dy=top-y;
        button.style.setProperty?.('--stop-distance',Math.hypot(x-left,dy)+'px');
        button.style.setProperty?.('--stop-angle',Math.atan2(-dy,x-left)+'rad');
      }
    }
    return true;
  };
}

// Compare the actual eased pose to the last drawn pose. While paused, input,
// settling, and the cinematic orbit can all move the camera without a tick.
export function worldFrames() {
  let last;
  return {
    invalidate() { last=null; },
    changed(time, pose, selected, options) {
      const layers=[selected, options.contacts, options.stops, options.stopPanel?.offsetTop,
        options.quality, options.weather, options.coverage, options.orbits, options.trails,
        options.labels, options.encounters, options.cinematic];
      if (last && time===last.time && layers.every((v,i)=>v===last.layers[i]) &&
          Object.keys(pose).every(k=>Math.abs(pose[k]-last.pose[k])<1e-7)) return false;
      last={time, pose:{...pose}, layers};
      return true;
    }
  };
}

export function createWorld(container, payload, callbacks = {}) {
  const frames=worldFrames();
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' }); }
  catch (error) {
    const notice = document.createElement('div'); notice.className = 'world-fallback'; notice.setAttribute('role', 'status');
    notice.textContent = '3D view unavailable. Enable WebGL 2 or hardware acceleration. The exercise timeline and collection controls remain available.';
    notice.style.cssText = 'position:absolute;inset:25%;display:grid;place-items:center;color:#b4cad4;text-align:center;line-height:1.7;font:16px system-ui'; container.appendChild(notice);
    callbacks.onStatus?.('WebGL 2 unavailable — timeline mode');
    return { update() {}, resize() {}, setView() {}, focus() {}, setPayload() { return false; }, renderCameraEarth() { return null; }, diagnostics: () => ({ webgl: false, error: String(error) }), destroy() { notice.remove(); } };
  }
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-label', 'Operations map. Drag to orbit, scroll to zoom. Select a parked aircraft to task it, or an airborne aircraft or a satellite to open its sensor.');
  canvas.setAttribute('role', 'img'); canvas.tabIndex = 0;
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;outline:none';
  container.appendChild(canvas);
  renderer.setClearColor(0x01050b, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.22;
  const scene = new THREE.Scene();
  const photoScene = new THREE.Scene();
  const photoCamera = new THREE.PerspectiveCamera(43, 16/9, .1, 500);
  const drawTransitPass=createSkyStage(photoScene);
  const lightTransit = createTransitLight(photoScene);
  let photoCanvas;
  const passOverlay = new THREE.Group();
  scene.add(passOverlay);
  const drawMapPass = createMapPass(passOverlay);
  const camera = new THREE.PerspectiveCamera(43, 1, 0.002, 1800);
  const labelLayer = document.createElement('div'); labelLayer.className = 'world-labels'; labelLayer.style.cssText = 'position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:2'; container.appendChild(labelLayer);
  let disposed = false, contextLost = false, time = 0, selected = null, quality = null, lastFrame = performance.now(), fps = 60;
  const epoch = Date.parse(payload.epoch);
  const epochMillis = Number.isFinite(epoch) ? epoch : Date.UTC(2026, 0, 1);
  const textureState = { day: 'loading', pacific: 'loading', clouds: 'loading', night: 'loading' };
  const textures = new Set();
  const fallbackDay = plainTexture(8, 28, 47), fallbackBlack = plainTexture(0, 0, 0); textures.add(fallbackDay); textures.add(fallbackBlack);
  const uniforms = { dayMap: { value: fallbackDay }, nightMap: { value: fallbackBlack }, cloudMap: { value: fallbackBlack }, sunDir: { value: sunDirection(epochMillis, 0) }, time: { value: 0 }, transit: { value: false } };
  const wideWeather = createWideWeather(payload.weather);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  Object.assign(uniforms, wideWeather.uniforms);
  textures.add(wideWeather.uniforms.wxField.value);
  uniforms.pacificMap = { value: fallbackDay };
  uniforms.pacificReady = { value: 0 };
  uniforms.reliefMap = { value: reliefTexture() };
  textures.add(uniforms.reliefMap.value);
  uniforms.coastMap = { value: coastTexture() || fallbackBlack };
  textures.add(uniforms.coastMap.value);
  const loader = new THREE.TextureLoader();
  const base = new URL('./assets/', document.baseURI);
  function loadTexture(file, key, uniform, srgb = false) {
    loader.load(window.CA_EMBEDDED?.[file] || new URL(file, base).href, texture => {
      if (disposed) { texture.dispose(); return; }
      if (srgb) texture.colorSpace = THREE.SRGBColorSpace;
      // These are single-channel display intensities. Keep the mip chain
      // in R8 so the large map needs one quarter of an RGBA allocation.
      if (key === 'night') texture.format = THREE.RedFormat;
      texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      texture.wrapS = key === 'pacific' ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
      if (key === 'pacific') uniforms.pacificReady.value = 1;
      textures.add(texture); uniform.value = texture; textureState[key] = 'ready';
      frames.invalidate();
      // The camera can be paused with its frame cache already populated.
      if (photoCanvas) callbacks.onCameraEarthChange?.();
      callbacks.onStatus?.(textureState.day === 'ready' ? 'Select an aircraft to task it · Select a satellite or an airborne aircraft to open its sensor' : 'Loading Earth imagery');
    }, undefined, () => {
      if (disposed) return;
      if (file === 'earth-lights.jpg') {
        loadTexture('earth-lights-small.jpg', key, uniform);
        return;
      }
      textureState[key] = 'unavailable';
      callbacks.onStatus?.(key === 'night' ? 'Night lights unavailable' :
        `${key === 'day' ? 'Earth' : key} imagery unavailable — procedural fallback`);
    });
  }
  loadTexture('earth-day.jpg', 'day', uniforms.dayMap, true);
  loadTexture('earth-pacific.jpg', 'pacific', uniforms.pacificMap, true);
  const lights = nightAtlas(renderer.capabilities.maxTextureSize, navigator.deviceMemory);
  loadTexture(lights, 'night', uniforms.nightMap);
  loadTexture('earth-clouds.png', 'clouds', uniforms.cloudMap);
  const screen = photoScreen();
  const earthGeo = new THREE.SphereGeometry(R, 192, 128);
  const cloudGeo = new THREE.SphereGeometry(R + .12, 144, 96);
  const shells = [[100.3,.4],[101.3,.13]].map(([radius,strength]) =>
    ({geometry:new THREE.SphereGeometry(radius,128,80),strength}));
  // Both views stream into the same texture uniforms. A transit photo must
  // never hide the globe's atmosphere or change its time, even while paused.
  function addPlanet(parent, state, tracking) {
    state.tracking={value:tracking};
    state.cloudShadow={value:1};
    const group=new THREE.Group();
    group.name=tracking?'Blue Marble globe':'Earth photography';
    group.renderOrder=-3;
    const surface=tracking ? {vertexShader:worldVertex} :
      {vertexShader:photoVertex,defines:{CAMERA_EARTH:1}};
    state.centerU={value:.5};
    const earth=new THREE.Mesh(tracking?earthGeo:screen,new THREE.ShaderMaterial({
      ...surface,uniforms:state,fragmentShader:earthFragment
    }));
    earth.frustumCulled=tracking;
    group.add(earth);
    const atmosphere=new THREE.Group();
    const atmosphereFade={value:1};
    atmosphere.renderOrder=-3;
    for(const {geometry,strength} of shells){
      atmosphere.add(new THREE.Mesh(geometry,new THREE.ShaderMaterial({
        uniforms:{sunDir:state.sunDir,strength:{value:tracking ? strength*1.34 : strength},atmosphereFade},
        vertexShader:worldVertex,fragmentShader:atmosphereFragment,
        transparent:true,side:THREE.BackSide,depthWrite:false,blending:THREE.AdditiveBlending
      })));
    }
    const cloudState={centerU:state.centerU,cloudMap:state.cloudMap,reliefMap:state.reliefMap,sunDir:state.sunDir,
      time:state.time,opacity:{value:.76}};
    if (!tracking) Object.assign(cloudState, wideWeather.uniforms);
    const clouds=new THREE.Mesh(tracking?cloudGeo:screen,new THREE.ShaderMaterial({
      ...surface,uniforms:cloudState,fragmentShader:cloudFragment,
      transparent:true,depthWrite:false
    }));
    clouds.frustumCulled=tracking;
    // The photo triangle has an off-centre sort origin. Keep the clouds
    // above the transparent rim even as the camera crosses hemispheres.
    if (!tracking) clouds.renderOrder=1;
    group.add(atmosphere,clouds);
    parent.add(group);
    return {group,clouds,atmosphere,atmosphereFade,opacity:cloudState.opacity};
  }
  const {atmosphere}=addPlanet(photoScene,uniforms,false);
  const mapState={...uniforms,time:{value:0},sunDir:{value:sunDirection(epochMillis,0)},transit:{value:false}};
  const globe=addPlanet(scene,mapState,true);
  function renderCameraEarth(source, t = time, zoom = 1, transit = false, phase = null) {
    if (disposed || contextLost || !source || !Number.isFinite(t)) return null;
    const point = source.route?.length ? interpolateRoute(source.route, t) : source;
    if (!Number.isFinite(point.lat) || !Number.isFinite(point.lon)) return null;
    if (!photoCanvas) {
      photoCanvas = document.createElement('canvas');
      photoCanvas.width = 1440;
      photoCanvas.height = 810;
    }
    const ctx = photoCanvas.getContext('2d', {alpha:false});
    if (!ctx) return null;
    frameCameraEarth(photoCamera, point, zoom, transit);
    uniforms.transit.value = transit;
    uniforms.centerU.value = point.lon/360+.5;
    atmosphere.visible = !transit;
    wideWeather.update(t, reduced.matches);
    uniforms.time.value = t;
    uniforms.sunDir.value.copy(sunDirection(epochMillis, t));
    if (transit) lightTransit(photoCamera,uniforms.sunDir.value);
    drawTransitPass(photoCamera,transit?phase:null,1.4);
    frames.invalidate();
    return copyCameraEarth(renderer, ctx, photoScene, photoCamera, scene, camera);
  }

  const atlas = chartAtlas();
  textures.add(atlas);
  const chart = {atlas:{value:atlas}, sunDir:mapState.sunDir, spacing:{value:1}};
  // Both materials use exactly the same vertices and depth. Fade into the
  // chart at close range before individual texture pixels fill the screen.
  const closeChart=new THREE.Mesh(earthGeo,new THREE.ShaderMaterial({
    uniforms:chart,vertexShader:worldVertex,fragmentShader:chartFragment,
    transparent:true,blending:THREE.CustomBlending,
    blendSrc:THREE.ConstantAlphaFactor,blendDst:THREE.OneMinusConstantAlphaFactor
  }));
  closeChart.renderOrder=-2;
  scene.add(closeChart);
  const sunLight = new THREE.DirectionalLight(0xfff0d7, 2.8);
  scene.add(sunLight, new THREE.AmbientLight(0x7397bc, .7));

  const rand = seededRandom(payload.seed || 42), starVertices = [], starColors = [];
  for (let i = 0; i < 3400; i++) {
    const y = rand() * 2 - 1, angle = rand() * Math.PI * 2, r = 650 + rand() * 300;
    starVertices.push(Math.sqrt(1 - y * y) * Math.cos(angle) * r, y * r, Math.sqrt(1 - y * y) * Math.sin(angle) * r);
    const brightness = 0.2 + rand() * 0.65; starColors.push(brightness * 0.75, brightness * 0.84, brightness);
  }
  const starGeometry = new THREE.BufferGeometry(); starGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starVertices, 3)); starGeometry.setAttribute('color', new THREE.Float32BufferAttribute(starColors, 3));
  const stars = new THREE.Points(starGeometry, new THREE.PointsMaterial({ size: 0.65, vertexColors: true, transparent: true, opacity: 0.8, depthWrite: false, sizeAttenuation: true })); scene.add(stars);

  const regionLabels = [];
  const places = [ ['SOUTH CHINA SEA', 13.5, 114.0, true], ['VIETNAM', 16.5, 106.4], ['PHILIPPINES', 13.1, 123.2], ['HAINAN', 19.1, 109.6], ['TAIWAN', 23.7, 121.1], ['BORNEO', 2.1, 114.8], ['MALAYSIA', 4.8, 102.4] ];
  for (const [name, lat, lon, large] of places) {
    const el = document.createElement('div'); el.textContent = name;
    el.style.cssText = `position:absolute;left:0;top:0;color:${large ? 'rgba(191,220,225,.57)' : 'rgba(202,216,217,.45)'};font:${large ? 12 : 10}px system-ui;letter-spacing:${large ? '4px' : '2px'};white-space:nowrap;text-shadow:0 1px 8px #000;transform:translate(-50%,-50%)`;
    labelLayer.appendChild(el); regionLabels.push({ el, pos: geodeticPosition(lat, lon, 4), large });
  }

  let choosingStop = false;
  const updateStops = createStopLayer(labelLayer, project, visibleFromCamera, callbacks.onPickStop);

  const assets = [...(payload.assets || []), ...(payload.satellites || [])].filter((a, i, all) => a.route?.length && all.findIndex(b => b.id === a.id) === i);
  const coverageLayer = new THREE.Group();
  scene.add(coverageLayer);
  const drawCoverage=createCoverage(coverageLayer,assets,geodeticPosition);
  const tracks = new Map();
  const fields = new Map();
  const routeGroup = new THREE.Group(); scene.add(routeGroup);
  for (const asset of assets) {
    const color = COLORS[asset.side] || COLORS.neutral;
    const label = document.createElement('div'); label.textContent = asset.side === 'red' ? aliasFor(payload,asset.id) : cameraName(asset);
    if(asset.side==='blue') {
      label.className='wf-source-tag';
      label.setAttribute('aria-label',cameraName(asset));
      label.title=(asset.roster?.type||cameraName(asset))+' · Open live camera';
    }
    label.role = 'button'; label.tabIndex = 0;
    const pick = () => { if (!choosingStop && available(asset)) callbacks.onSelect?.(asset.id); };
    label.onclick = pick;
    label.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); pick(); } };
    label.style.cssText = `display:none;pointer-events:auto;cursor:pointer;position:absolute;left:0;top:0;color:#${new THREE.Color(color).getHexString()};font:600 11px ui-monospace,SFMono-Regular,monospace;letter-spacing:.7px;white-space:nowrap;text-shadow:0 1px 4px #001016,0 0 12px #001016;transition:opacity .18s;padding:4px 7px;border-left:1px solid currentColor;background:linear-gradient(90deg,rgba(3,14,22,.75),transparent);`;
    labelLayer.appendChild(label);
    const pin=document.createElement('span');
    const aircraft = asset.side === 'blue' && ['aircraft','drone'].includes(asset.kind);
    const fighter=!!redFlight(asset);
    if (aircraft || fighter) {
      if(aircraft && asset.home && !fields.has(asset.home.id)){
        const field=document.createElement('span');
        field.className='wf-airfield';
        field.textContent=asset.home.name.split(' (')[0];
        field.hidden=true;
        labelLayer.appendChild(field);
        fields.set(asset.home.id,field);
      }
      pin.className=fighter?'wf-aircraft-pin red':'wf-aircraft-pin blue';
      pin.style.cssText='position:absolute;left:0;top:0;line-height:0;pointer-events:none;filter:drop-shadow(0 1px 3px #001725)';
      pin.innerHTML=fighter ? redAirIcon('100%') : aircraftIcon(asset,'100%');
      pin.firstElementChild.style.display='block';
    } else pin.className='wf-position '+asset.side;
    pin.setAttribute('aria-hidden','true');pin.style.display='none';
    labelLayer.appendChild(pin);
    const lineGeo = new THREE.BufferGeometry(); lineGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(97 * 3), 3));
    const trail = new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color, opacity: 0.5, transparent: true, depthWrite: false })); trail.frustumCulled = false; routeGroup.add(trail);
    const orbitGeo = new THREE.BufferGeometry(); orbitGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(181 * 3), 3));
    const orbit = new THREE.Line(orbitGeo, new THREE.LineBasicMaterial({ color, opacity: 0.16, transparent: true, depthWrite: false })); orbit.frustumCulled = false; orbit.visible = false; routeGroup.add(orbit);
    tracks.set(asset.id, { asset, label, pin, aircraft, fighter, trail, orbit, p: new THREE.Vector3(), lastTrailTime: -Infinity, screen: null });
  }

  let previousSubject;
  const pairLabel = document.createElement('span');
  pairLabel.className = 'wf-pair-tag';
  pairLabel.textContent = 'OPFOR  × 2';
  pairLabel.hidden=true;
  labelLayer.appendChild(pairLabel);
  const weatherGroup = new THREE.Group(); scene.add(weatherGroup);
  // The exercise's weather, painted from the same field the sensors look through and bounded by the
  // theatre box: grey-white is cloud, green to yellow rain, red to magenta severe convection.
  const wx = payload.weather?.box ? payload.weather : null;
  let paintWeather = () => {};
  if (wx) {
    const [lon0, lon1] = wx.box.lon, [lat0, lat1] = wx.box.lat, cols = 138, rows = 126;
    const sheet = document.createElement('canvas'); sheet.width = cols; sheet.height = rows;
    const ink = sheet.getContext('2d'), image = ink.createImageData(cols, rows);
    const texture = new THREE.CanvasTexture(sheet); texture.colorSpace = THREE.SRGBColorSpace; texture.minFilter = texture.magFilter = THREE.LinearFilter;
    textures.add(texture);
    const nx = 46, ny = 42, positions = [], uvs = [], index = [];
    for (let y = 0; y <= ny; y++) for (let x = 0; x <= nx; x++) {
      const p = geodeticPosition(lat1 + (lat0 - lat1) * y / ny, lon0 + (lon1 - lon0) * x / nx, 9);
      positions.push(p.x, p.y, p.z); uvs.push(x / nx, 1 - y / ny);
    }
    for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const a = y * (nx + 1) + x, b = a + nx + 1; index.push(a, b, a + 1, a + 1, b, b + 1); }
    const patch = new THREE.BufferGeometry();
    patch.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3)); patch.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); patch.setIndex(index);
    const sheetMesh = new THREE.Mesh(patch, new THREE.MeshBasicMaterial({map: texture, transparent: true, depthWrite: false, opacity: .9}));
    sheetMesh.renderOrder = -1; weatherGroup.add(sheetMesh);
    const outline = [[lat0, lon0], [lat0, lon1], [lat1, lon1], [lat1, lon0], [lat0, lon0]].flatMap(([la, lo], i, all) => {
      if (!i) return []; const [pa, po] = all[i - 1];
      return Array.from({length: 24}, (_, k) => geodeticPosition(pa + (la - pa) * k / 23, po + (lo - po) * k / 23, 9));
    });
    weatherGroup.add(makeLine(outline, 0xbfe4ea, .22, true));
    let painted = -1;
    paintWeather = time => {
      const slot = Math.floor(time / 600);
      if (slot === painted) return;
      painted = slot;
      const hours = slot / 6;
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        const d = density(wx, lat1 + (lat0 - lat1) * (y + .5) / rows, lon0 + (lon1 - lon0) * (x + .5) / cols, hours), i = 4 * (y * cols + x);
        let r = 236, g = 241, b = 243, a = 255 * clamp((d - .12) / .5, 0, 1) * .8;
        if (d > .62) { const k = clamp((d - .62) / .2, 0, 1); r = 120 + 115 * k; g = 205 + 20 * k; b = 110 - 50 * k; a = 215; }
        if (d > .86) { const k = clamp((d - .86) / .1, 0, 1); r = 235; g = 70 - 30 * k; b = 60 + 130 * k; a = 235; }
        a *= clamp(Math.min(x, cols - 1 - x, y, rows - 1 - y) / 7, 0, 1);   // the field fades out at the edge of the forecast area
        image.data[i] = r; image.data[i + 1] = g; image.data[i + 2] = b; image.data[i + 3] = a;
      }
      ink.putImageData(image, 0, 0); texture.needsUpdate = true; frames.invalidate();
    };
  }
  const weatherSystems = [];

  const drawSites = createSites(scene, labelLayer, geodeticPosition, callbacks.onSite);
  const pirGroup = new THREE.Group(); scene.add(pirGroup);
  const pirMarkers = (payload.pirs || []).map(pir => {
    const group = new THREE.Group(); group.position.copy(geodeticPosition(pir.lat, pir.lon, 4)); group.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), group.position.clone().normalize());
    const radius = 0.65;
    const ring = new THREE.Mesh(new THREE.RingGeometry(radius, radius + 0.018, 80), new THREE.MeshBasicMaterial({ color: 0xf1d2a0, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false })); group.add(ring);
    const center = new THREE.Mesh(new THREE.RingGeometry(0.06, 0.09, 32), ring.material.clone()); group.add(center); pirGroup.add(group);
    return { pir, group, ring };
  });
  const selection = new THREE.Mesh(new THREE.RingGeometry(0.85, 0.9, 80), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7, side: THREE.DoubleSide, depthWrite: false })); selection.visible = false; scene.add(selection);

  const beams = new THREE.Group(); scene.add(beams);
  const beamEntries = [];
  function refreshCollections() {
    const collections = payload.collections || [];
    const unchanged = beamEntries.length <= collections.length && beamEntries.every((entry, i) => entry.collection.id === collections[i]?.id);
    if (!unchanged) {
      for (const entry of beamEntries) for (const object of [entry.mesh, entry.line]) { beams.remove(object); object.geometry.dispose(); object.material.dispose(); }
      beamEntries.length = 0;
    }
    for (let i = 0; i < beamEntries.length; i++) beamEntries[i].collection = collections[i];
    if (beamEntries.length === collections.length) return;
    while (beamEntries.length < collections.length) {
      const collection = collections[beamEntries.length];
      const material = new THREE.MeshBasicMaterial({ color: 0x8fe8ef, transparent: true, opacity: 0.075, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
      const mesh = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 48, 1, true), material); mesh.visible = false; beams.add(mesh);
      const line = makeLine([new THREE.Vector3(), new THREE.Vector3()], 0xa4efff, 0.5); line.visible = false; beams.add(line);
      beamEntries.push({ collection, mesh, line });
    }
  }
  refreshCollections();

  let contacts = visibilityAt(payload,time);
  const available = asset => asset && (asset.side === 'red' ? contacts.has(asset.id) : !aircraftLost(payload,asset.id,time));
  function subjects() {
    const visible = assets.filter(a => a.side === 'red' && available(a));
    return visible.length ? visible : assets.filter(available);
  }
  const cameraState = theatreView(camera.aspect);
  const desired = { ...cameraState };
  let viewName = 'theatre', width = 1, height = 1, focusId = null, lastUserMove = performance.now();
  camera.position.copy(geodeticPosition(23, 118, 3900)); camera.lookAt(geodeticPosition(13, 115));
  function setView(name) {
    viewName = ['theatre', 'orbital', 'surface', 'globe', 'director'].includes(name) ? name : 'theatre';
    lastUserMove = performance.now();
    focusId = viewName === 'surface' ? (available(tracks.get(selected)?.asset) ? selected : subjects()[0]?.id) : null;
    if (viewName === 'globe') Object.assign(desired, { lat: 18, lon: 115, range: globeRange(camera.aspect), tilt: 0, heading: 0, origin: 1, targetAlt: 0 });
    if (viewName === 'orbital') Object.assign(desired, { lat: 15, lon: 114, range: 95, tilt: 0.32, heading: -0.12, origin: 0, targetAlt: 0 });
    if (viewName === 'theatre') Object.assign(desired,theatreView(camera.aspect));
    if (viewName === 'surface') Object.assign(desired, { range: 9, tilt: .78, heading: 0.3, origin: 0, targetAlt: 0.25 });
  }
  function focus(id, follow = true) {
    if (id == null) { selected = null; focusId = null; return; }
    if (!available(tracks.get(id)?.asset)) return;
    selected = id;
    // A launch or a camera switch selects its map marker without zooming in.
    if (!follow) { if (focusId !== id) focusId = null; return; }
    focusId = id; const track = tracks.get(id); const point = interpolateRoute(track.asset.route, time);
    Object.assign(desired, { lat: point.lat, lon: point.lon, targetAlt: point.alt || 0, origin: 0, range: 9, tilt: .43 });
    viewName = 'focus'; lastUserMove = performance.now();
  }
  setView('theatre');

  function resize() {
    frames.invalidate();
    width = Math.max(1, container.clientWidth); height = Math.max(1, container.clientHeight);
    renderer.setSize(width, height, false); camera.aspect = width / height; camera.updateProjectionMatrix();
    if(viewName==='theatre' && desired.lon===125)desired.range=theatreView(camera.aspect).range;
    if(viewName==='globe' && desired.origin===1)desired.range=globeRange(camera.aspect);
  }
  const observer = new ResizeObserver(resize); observer.observe(container); resize();
  Object.assign(cameraState,desired);
  let pointer = null, secondPointer = null, dragging = false;
  function zoomBy(factor) {
    if (viewName === 'director') viewName = 'focus';
    lastUserMove = performance.now();
    // Globe range starts at Earth's centre. Zoom relative to the surface so
    // the camera never stalls against the globe on its way to a close-up.
    const range = Math.max(MIN_RANGE, desired.range - desired.origin * R);
    desired.origin = 0;
    desired.range = zoomRange(range, factor, camera.aspect);
    if (focusId && desired.range > range) {
      // Lift the horizon gradually as an inspection widens to a map view.
      const maxTilt = Math.max(0, 1.4 - .25 * Math.log(Math.max(1, desired.range)));
      desired.tilt = Math.min(desired.tilt, maxTilt);
    }
  }
  function pointerDown(e) {
    if (e.button !== 0 || secondPointer || pointer?.id === e.pointerId) return;
    const next = { x: e.clientX, y: e.clientY, startX: e.clientX, startY: e.clientY, id: e.pointerId };
    dragging = !!pointer;
    if (pointer) secondPointer = next;
    else pointer = next;
    canvas.setPointerCapture(e.pointerId);
  }
  function pointerMove(e) {
    if (!pointer) return;
    if (secondPointer) {
      const moving = e.pointerId === pointer.id ? pointer : secondPointer;
      if (moving.id !== e.pointerId) return;
      const other = moving === pointer ? secondPointer : pointer;
      const before = Math.max(12, Math.hypot(moving.x - other.x, moving.y - other.y));
      moving.x = e.clientX; moving.y = e.clientY;
      const after = Math.max(12, Math.hypot(moving.x - other.x, moving.y - other.y));
      if (before !== after) zoomBy(before / after);
      return;
    }
    if (pointer.id !== e.pointerId) return;
    const dx = e.clientX - pointer.x, dy = e.clientY - pointer.y;
    if (Math.hypot(e.clientX - pointer.startX, e.clientY - pointer.startY) > 4) dragging = true;
    if (dragging) {
      lastUserMove = performance.now();
      if (viewName === 'director') viewName = 'focus';
      if (e.shiftKey || (focusId && desired.range < 12)) { desired.heading -= dx * 0.006; desired.tilt = clamp(desired.tilt + dy * 0.006, 0, 1.4); }
      else { focusId = null; const speed = clamp(desired.range / 320, 0.001, 0.25); desired.lon -= dx * speed; desired.lat = clamp(desired.lat + dy * speed, -85, 85); }
    }
    pointer.x = e.clientX; pointer.y = e.clientY;
  }
  function pointerUp(e) {
    if (pointer?.id === e.pointerId) pointer = secondPointer;
    else if (secondPointer?.id !== e.pointerId) return;
    secondPointer = null;
    if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
    if (!choosingStop && !dragging && e.type === 'pointerup') {
      const rect = canvas.getBoundingClientRect(), x = e.clientX - rect.left, y = e.clientY - rect.top;
      let closest = null, distance = 24;
      for (const track of tracks.values()) if (track.screen && available(track.asset)) { const d = Math.hypot(track.screen.x - x, track.screen.y - y); if (d < distance) { closest = track; distance = d; } }
      if (closest) { selected = closest.asset.id; callbacks.onSelect?.(selected); }
    }
  }
  function wheel(e) {
    e.preventDefault();
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? height : 1;
    if (e.deltaY) zoomBy(Math.exp(clamp(e.deltaY * unit * (e.ctrlKey ? .01 : .0025), -.28, .28)));
  }
  function doubleClick() { if (!choosingStop && selected) focus(selected); }
  function keyDown(e) {
    if (e.target !== canvas) return;
    if (['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-','Escape'].includes(e.key)) { e.preventDefault(); lastUserMove = performance.now(); }
    // Camera arrows must not also trigger the page's timeline shortcuts.
    if (['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-'].includes(e.key)) e.stopPropagation();
    const step = clamp(desired.range / 50, 0.02, 4);
    if (e.key === 'ArrowLeft') desired.lon -= step; if (e.key === 'ArrowRight') desired.lon += step;
    if (e.key === 'ArrowUp') desired.lat = clamp(desired.lat + step, -85, 85); if (e.key === 'ArrowDown') desired.lat = clamp(desired.lat - step, -85, 85);
    if (e.key === '+') zoomBy(.8);
    if (e.key === '-') zoomBy(1.25);
    if (e.key === 'Escape') setView('theatre');
  }
  function lost(e) { e.preventDefault(); contextLost = true; callbacks.onStatus?.('Graphics context interrupted — timeline continues. Reload to restore 3D.'); }
  function restored() { contextLost = false; frames.invalidate(); if (photoCanvas) callbacks.onCameraEarthChange?.(); callbacks.onStatus?.('Graphics restored'); }
  canvas.addEventListener('pointerdown', pointerDown); canvas.addEventListener('pointermove', pointerMove); canvas.addEventListener('pointerup', pointerUp); canvas.addEventListener('pointercancel', pointerUp);
  canvas.addEventListener('lostpointercapture', pointerUp);
  canvas.addEventListener('wheel', wheel, { passive: false }); canvas.addEventListener('dblclick', doubleClick); canvas.addEventListener('keydown', keyDown);
  canvas.addEventListener('webglcontextlost', lost); canvas.addEventListener('webglcontextrestored', restored);

  const cameraTarget = new THREE.Vector3(), camPosition = new THREE.Vector3(), cameraUp = new THREE.Vector3();
  function updateCamera(dt, options) {
    const cast = viewName === 'director' ? subjects() : [];
    const directing = cast.length > 0;
    if (directing) {
      // Cut on shot boundaries, with a continuous dolly and orbit within a shot.
      const shot = time / 1800, phase = shot % 1;
      focusId = cast[Math.floor(shot) % cast.length].id;
      Object.assign(desired, { origin: 0, range: 13 + 4 * Math.cos(phase * Math.PI),
        heading: .52 + 1.9 * phase + Math.floor(shot) * 2.4, tilt: .74 - .27 * Math.sin(phase * Math.PI) });
    }
    if (focusId && tracks.has(focusId)) {
      const p = interpolateRoute(tracks.get(focusId).asset.route, time);
      desired.lat = p.lat; desired.lon = p.lon; desired.targetAlt = Math.max(.25, p.alt || 0);
      // Follow high playback speeds and seeks without drifting past the subject.
      if (directing || cameraState.range < 12) {
        cameraState.lat = p.lat; cameraState.lon = p.lon; cameraState.targetAlt = desired.targetAlt;
      }
    }
    if (!directing && options.cinematic && !pointer && performance.now() - lastUserMove > 5000) desired.heading += dt * 0.025;
    const blend = directing ? 1 : 1 - Math.exp(-dt * 5.4);
    for (const key of ['lat', 'range', 'tilt', 'targetAlt', 'origin']) cameraState[key] += (desired[key] - cameraState[key]) * blend;
    const turn = desired.heading - cameraState.heading;
    cameraState.heading += Math.atan2(Math.sin(turn), Math.cos(turn)) * blend;
    const lonDiff = (((desired.lon - cameraState.lon + 180) % 360) + 360) % 360 - 180; cameraState.lon += lonDiff * blend;
    const n = geodeticPosition(cameraState.lat, cameraState.lon).normalize();
    const east = new THREE.Vector3(-Math.sin(cameraState.lon * RAD), 0, -Math.cos(cameraState.lon * RAD));
    const north = new THREE.Vector3().crossVectors(n, east).normalize();
    const heading = north.clone().multiplyScalar(Math.cos(cameraState.heading)).addScaledVector(east, Math.sin(cameraState.heading));
    cameraTarget.copy(n).multiplyScalar((R + cameraState.targetAlt * KM) * (1 - cameraState.origin));
    camPosition.copy(cameraTarget).addScaledVector(n, cameraState.range * Math.cos(cameraState.tilt)).addScaledVector(heading, -cameraState.range * Math.sin(cameraState.tilt));
    if (camPosition.length() < R + 0.025) camPosition.setLength(R + 0.025);
    camera.position.copy(camPosition);
    cameraUp.copy(n).multiplyScalar(Math.sin(cameraState.tilt)).addScaledVector(heading, Math.cos(cameraState.tilt)).normalize();
    // Geographic north stays at the top of the default theatre view.
    camera.up.copy(cameraUp); camera.lookAt(cameraTarget); camera.updateMatrixWorld();
    camera.near = .1; camera.updateProjectionMatrix();
  }
  function visibleFromCamera(p) {
    const direction = p.clone().sub(camera.position), length = direction.length(); direction.divideScalar(length || 1);
    const b = camera.position.dot(direction), c = camera.position.lengthSq() - R * R, discriminant = b * b - c;
    if (discriminant < 0) return true;
    const hit = -b - Math.sqrt(discriminant);
    return hit < 0 || hit > length - 0.06;
  }
  function project(p) { const v = p.clone().project(camera); return { x: (v.x + 1) * width / 2, y: (-v.y + 1) * height / 2, z: v.z }; }
  function updateTrail(track, t, enabled, showOrbit) {
    const isSat = track.asset.kind === 'satellite';
    const revealOrbit = isSat && showOrbit && !track.orbit.visible;
    track.trail.visible = enabled; track.orbit.visible = isSat && showOrbit;
    if (!(enabled || track.orbit.visible)) return;
    if (!revealOrbit && Math.abs(t - track.lastTrailTime) < (isSat ? 3 : 15)) {
      // Keep the tip attached during small forward and reverse seeks without
      // rebuilding the full line. The marker already has this frame's position.
      if (isSat && enabled) {
        const positions=track.trail.geometry.attributes.position;
        const i=positions.count-1, {x,y,z}=track.p;
        if (positions.getX(i)!==Math.fround(x) || positions.getY(i)!==Math.fround(y) ||
            positions.getZ(i)!==Math.fround(z)) {
          positions.setXYZ(i,x,y,z);
          positions.needsUpdate=true;
        }
      }
      return;
    }
    track.lastTrailTime = t;
    const duration = isSat ? 1800 : track.asset.kind === 'aircraft' ? 3600 : 18000;
    const attr = track.trail.geometry.attributes.position;
    for (let i = 0; i <= 96; i++) { const p = interpolateRoute(track.asset.route, Math.max(0, t - duration * (1 - i / 96))); geodeticPosition(p.lat, p.lon, Math.max(1.5, p.alt || 0), tmp); attr.setXYZ(i, tmp.x, tmp.y, tmp.z); }
    attr.needsUpdate = true;
    if (track.orbit.visible) { const attr = track.orbit.geometry.attributes.position; for (let i = 0; i <= 180; i++) { const p = interpolateRoute(track.asset.route, clamp(t - 2800 + i / 180 * 5600, 0, payload.duration || 86400)); geodeticPosition(p.lat, p.lon, p.alt || 0, tmp); attr.setXYZ(i, tmp.x, tmp.y, tmp.z); } attr.needsUpdate = true; }
  }
  function updateBeams(t) {
    refreshCollections();
    for (const entry of beamEntries) {
      const job = entry.collection;
      const start = job.start ?? job.t ?? job.requested ?? 0;
      const sensor = tracks.get(job.asset || job.asset_id)?.asset.sensor;
      const end = job.scan_end ?? Math.min(job.completed_at ?? job.end ?? start + 40, start + (sensor === 'EO' ? 20 : sensor === 'SAR' ? 25 : 40));
      const track = tracks.get(job.asset || job.asset_id), pir = (payload.pirs || []).find(p => p.id === (job.pir || job.pir_id));
      const show = !!track && !!pir && available(track.asset) && !isParked(track.asset,t) && !isReturning(track.asset,t) && t >= start && t <= end;
      entry.mesh.visible = entry.line.visible = show; if (!show) continue;
      const a = track.p, b = geodeticPosition(pir.lat, pir.lon, 1), delta = a.clone().sub(b), length = delta.length();
      entry.mesh.position.copy(a).add(b).multiplyScalar(0.5); entry.mesh.quaternion.setFromUnitVectors(UP, delta.normalize()); entry.mesh.scale.set(0.6, length, 0.6);
      const attr = entry.line.geometry.attributes.position; attr.setXYZ(0, a.x, a.y, a.z); attr.setXYZ(1, b.x, b.y, b.z); attr.needsUpdate = true; entry.line.geometry.computeBoundingSphere();
      entry.mesh.material.opacity = 0.045 + 0.035 * Math.sin((t - start) * 0.1) ** 2;
    }
  }
  function update(t, options = {}) {
    if (disposed || contextLost) return;
    time = clamp(Number.isFinite(t) ? t : 0, 0, payload.duration || 86400);
    const now = performance.now(), dt = Math.min(0.1, Math.max(0.001, (now - lastFrame) / 1000)); lastFrame = now; fps += (1 / dt - fps) * 0.035;
    const requestedQuality = options.quality || 'high';
    if (quality !== requestedQuality) { quality = requestedQuality; renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, quality === 'low' ? 1 : (quality === 'medium' || quality === 'balanced') ? 1.4 : 1.8)); resize(); }
    chart.sunDir.value.copy(sunDirection(epochMillis, time));
    sunLight.position.copy(chart.sunDir.value).multiplyScalar(400);
    mapState.time.value=time;
    contacts = options.contacts || visibilityAt(payload,time);
    if (selected && !available(tracks.get(selected)?.asset)) selected = null;
    if (focusId && !available(tracks.get(focusId)?.asset)) {
      focusId = null;
      if (viewName !== 'director') setView('theatre');
    }
    updateCamera(dt, options);
    if (!frames.changed(time,cameraState,selected,options)) return;
    const chartMix=chartWeight(cameraState.range,textureState.day==='ready');
    closeChart.visible=chartMix>0;
    closeChart.material.blendAlpha=chartMix;
    globe.group.visible=chartMix<1;
    globe.atmosphereFade.value=1-chartMix;
    globe.clouds.visible=options.weather!==false && !wx;
    globe.opacity.value=.54+.24*THREE.MathUtils.smoothstep(cameraState.range,54,195);
    mapState.cloudShadow.value=globe.clouds.visible ? globe.opacity.value/.78 : 0;
    weatherGroup.visible=options.weather!==false && !options.cinematic;
    if(weatherGroup.visible)paintWeather(time);
    choosingStop = updateStops(options.stops, width, height, options.stopPanel?.offsetTop);
    chart.spacing.value = Math.log(cameraState.range * .078) / Math.log(5);
    routeGroup.visible = beams.visible = !options.cinematic;
    const approach = !choosingStop && options.encounters !== false ? passWindow(payload,null,time) : null;
    const activeId = approach?.event.asset;
    let labelCount=0;
    const subject = tracks.get(activeId);
    const sourcePoint = subject ? interpolateRoute(subject.asset.route,time) : null;
    const origin = sourcePoint && geodeticPosition(sourcePoint.lat,sourcePoint.lon,Math.max(.25,sourcePoint.alt||0));
    const pairPos = drawMapPass(origin, approach, cameraState.range);
    let pairScreen;
    if (pairPos && options.labels !== false && !options.cinematic && visibleFromCamera(pairPos)) {
      const point=project(pairPos);
      if(point.z>-1 && point.z<1 && point.x>0 && point.x<width && point.y>0 && point.y<height){
        pairScreen=point;
        pairLabel.style.left=Math.round(point.x)+'px';
        pairLabel.style.top=Math.round(point.y)+'px';
      }
    }
    pairLabel.hidden=!pairScreen;
    // Always leave room for the player's camera buttons before packing
    // contact labels. Do not encode anything about a hidden subject's kind.
    const priority=({asset:a})=>a.id===activeId ? 0 : a.side==='blue' ?
      (a.kind==='satellite'?2:1) : a.id===selected?3 : a.side==='red'?4:5;
    const sortedTracks = Array.from(tracks.values()).sort((a,b)=>
      priority(a)-priority(b) || a.asset.id.localeCompare(b.asset.id));
    // Aircraft at the same field share a real chart anchor but have separate
    // clickable parking slots. This offset never changes a flight's route.
    const stands=new Map();
    for(const field of fields.values())field.hidden=true;
    for(const track of sortedTracks)if(isParked(track.asset,time)){
      const id=track.asset.home.id;
      if(!stands.has(id))stands.set(id,[]);
      stands.get(id).push(track);
    }
    const groups=[];
    for(const [id,stand] of stands){
      const {lat,lon}=stand[0].asset.home;
      const anchor=geodeticPosition(lat,lon,.25);
      const {x,y,z}=project(anchor);
      if(z>-1 && z<1 && x>0 && x<width && y>0 && y<height && visibleFromCamera(anchor))
        groups.push({x,y,stand,tag:fields.get(id)});
    }
    const {slots,tags,occupied}=parkingLayout(groups,width,height,aircraftPinSize(cameraState.range),
      !choosingStop && options.labels!==false && !options.cinematic);
    for(const [tag,{left,top}] of tags){
      tag.hidden=false;
      tag.style.left=Math.round(left)+'px';
      tag.style.top=Math.round(top)+'px';
    }
    for (const track of sortedTracks) {
      if (!available(track.asset)) {
        track.trail.visible = track.orbit.visible = false;
        track.pin.style.display = track.label.style.display = 'none';
        track.screen = null;
        continue;
      }
      const parked=isParked(track.asset,time);
      if(track.aircraft && parked!==track.parked){
        track.parked=parked;
        track.label.classList.toggle('wf-parked',parked);
        track.label.title=(track.asset.roster?.type||cameraName(track.asset))+' · '+
          (parked?'Parked at '+track.asset.home.name+' · Assign a PIR':'Open live camera');
      }
      const p = interpolateRoute(track.asset.route, time);
      geodeticPosition(p.lat, p.lon, Math.max(.25, p.alt || 0), track.p);
      updateTrail(track, time, !parked && track.asset.side !== 'red' && options.trails !== false, options.orbits !== false);
      const pos = project(track.p), visible = pos.z > -1 && pos.z < 1 && pos.x > 0 && pos.x < width && pos.y > 0 && pos.y < height && visibleFromCamera(track.p);
      if(parked && slots.has(track))pos.y=slots.get(track);
      track.screen = visible ? pos : null;
      // Keep the geographic anchor clickable even when text labels are hidden.
      track.pin.style.display = visible ? 'block' : 'none';
      track.label.style.display = 'none';
      if (!visible) continue;
      const x=Math.round(pos.x), y=Math.round(pos.y);
      let gap=12;
      if (track.aircraft || track.fighter) {
        const size=(track.fighter ? redAirPinSize : aircraftPinSize)(cameraState.range);
        // Project both samples so the silhouette follows the screen direction
        // of travel even when the globe is tilted or turned.
        const sample = t => {
          const point=interpolateRoute(track.asset.route,t);
          return project(geodeticPosition(point.lat,point.lon,Math.max(.25,p.alt || 0),tmp));
        };
        const rotation=parked ? -35 : aircraftRotation(sample(time-.5),sample(time+.5));
        track.pin.style.width=track.pin.style.height=size+'px';
        track.pin.style.transform=`translate(${x-size/2}px,${y-size/2}px) rotate(${rotation}deg)`;
        gap=size/2+4;
      } else track.pin.style.transform = `translate(${x-4}px,${y-4}px) rotate(45deg)`;
      if (choosingStop || options.cinematic || options.labels === false) continue;
      if (labelCount>=20) continue;
      const blue=track.asset.side==='blue';
      const labelWidth=(parked && width>550?71:20)+Math.ceil(track.label.textContent.length*7.5);
      const shifts=blue?[0,-26,26,-52,52,-78,78]:[0,26,-26];
      let place;
      for(const dy of shifts){
        for(const side of [1,-1]){
          const left=x+(side===1?gap:-gap-labelWidth), cy=y+dy;
          if(left<0 || left+labelWidth>width || cy<12 || cy>height-12)continue;
          if(pairScreen && !blue && Math.abs(left+labelWidth/2-pairScreen.x)<94 &&
              Math.abs(cy-(pairScreen.y-14))<75)continue;
          if(overlaps(occupied,left,left+labelWidth,cy,2))continue;
          place={left,cy,right:left+labelWidth,side,dy};break;
        }
        if(place)break;
      }
      if(!place)continue;
      const {left,cy,dy,side}=place;
      track.label.style.display='block';
      track.label.style.transform='translate('+left+'px,'+(cy-10)+'px)';
      track.label.style.setProperty('--pin-side',side===1?'0%':'100%');
      track.label.style.setProperty('--pin-line',Math.hypot(gap,dy)-(track.aircraft || track.fighter ? gap-4 : 4)+'px');
      track.label.style.setProperty('--pin-angle',Math.atan2(-dy,-side*gap)+'rad');
      occupied.push(place);
      labelCount++;
      track.label.style.opacity = track.asset.side==='red' || selected===track.asset.id ? '1' : '.91';
    }
    if (previousSubject && previousSubject !== subject) {
      previousSubject.label.classList.remove('wf-airborne');
      previousSubject.label.textContent=cameraName(previousSubject.asset);
    }
    previousSubject=subject?.asset.side === 'blue' ? subject : null;
    if (activeId && subject?.asset.side === 'blue' && !subject.label.classList.contains('wf-airborne')) {
      subject.label.classList.add('wf-airborne');
      subject.label.textContent=cameraName(subject.asset);
    }
    drawCoverage(time, options.coverage !== false && !options.cinematic, tracks, payload);
    drawSites(options.sites, {project, visibleFromCamera, width, height, hidden: !!options.cinematic || choosingStop, occupied, labels: options.labels !== false});
    for (const label of regionLabels) {
      const pos = project(label.pos); const show = !options.cinematic && options.labels !== false && cameraState.range > 9 && cameraState.range < 178 && pos.z < 1 && visibleFromCamera(label.pos);
      const extent=label.el.textContent.length*(label.large?6:4.5);
      label.el.style.display = show && !overlaps(occupied,pos.x-extent,pos.x+extent,pos.y) ? 'block' : 'none'; if (show) { label.el.style.left = `${pos.x}px`; label.el.style.top = `${pos.y}px`; }
    }
    if (false) for (const {system, area} of weatherSystems) {
      const lat = (system.lat || 0) + (system.velocity_lat || 0) * time / 3600;
      const lon = (system.lon || 0) + (system.velocity_lon || 0) * time / 3600;
      geodeticPosition(lat, lon, 0, area.position);
      area.lookAt(tmp.copy(area.position).multiplyScalar(2));
    }
    for (const { pir, group, ring } of pirMarkers) { group.visible = !options.cinematic && time >= (pir.issued || 0) && time <= (pir.deadline || payload.duration || 86400); ring.material.opacity = (0.23 + 0.1 * Math.sin(time * 0.04)); }
    selection.visible = !options.cinematic && !!tracks.get(selected)?.screen;
    if (selection.visible) { const track = tracks.get(selected); selection.position.copy(track.p); selection.quaternion.copy(camera.quaternion); selection.scale.setScalar(track.p.distanceTo(camera.position) * 12 / height); selection.material.opacity = 0.55 + 0.2 * Math.sin(time * 0.4); }
    updateBeams(time); renderer.render(scene, camera);
  }
  function setPayload(nextPayload) {
    // Streamlit replaces the payload after each command. Retain camera, scene,
    // texture and selection state while adopting the new immutable event ledger.
    if (disposed || !nextPayload || nextPayload.id !== payload.id) return false;
    payload = nextPayload;
    frames.invalidate();
    const nextAssets = new Map([...(payload.assets || []), ...(payload.satellites || [])].map(asset => [asset.id, asset]));
    for (const [id, track] of tracks) if (nextAssets.has(id)) track.asset = nextAssets.get(id);
    for (const marker of pirMarkers) marker.pir = (payload.pirs || []).find(pir => pir.id === marker.pir.id) || marker.pir;
    refreshCollections();
    return true;
  }
  function destroy() {
    if (disposed) return; disposed = true; observer.disconnect();
    canvas.removeEventListener('lostpointercapture', pointerUp);
    for (const [event, fn] of [['pointerdown', pointerDown], ['pointermove', pointerMove], ['pointerup', pointerUp], ['pointercancel', pointerUp], ['wheel', wheel], ['dblclick', doubleClick], ['keydown', keyDown], ['webglcontextlost', lost], ['webglcontextrestored', restored]]) canvas.removeEventListener(event, fn);
    const geometries = new Set(), materials = new Set(); for (const root of [scene, photoScene]) root.traverse(o => { if (o.geometry) geometries.add(o.geometry); for (const material of (Array.isArray(o.material) ? o.material : [o.material])) if (material) materials.add(material); });
    for (const g of geometries) g.dispose(); for (const m of materials) m.dispose(); for (const t of textures) t.dispose();
    renderer.dispose(); renderer.forceContextLoss(); canvas.remove(); labelLayer.remove();
  }
  function saveStill() {
    const overlays = [coverageLayer, routeGroup, beams, pirGroup, selection, weatherGroup, passOverlay];
    const name = 'Coral-Sentry-' + viewName + '-' + Math.floor(time) + 's.png';
    return saveWorldStill(renderer, scene, camera, name, overlays);
  }
  return { update, resize, setView, focus, setPayload, destroy, saveStill, renderCameraEarth, diagnostics: () => ({ webgl: true, contextLost, textures: { ...textureState }, assets: tracks.size, collections: beamEntries.length, activeBeams: beamEntries.filter(entry => entry.mesh.visible).length, view: viewName, selected, fps: Math.round(fps), drawCalls: renderer.info.render.calls, triangles: renderer.info.render.triangles, cameraAltitudeKm: Math.round((camera.position.length() - R) / KM), chartWeight: closeChart.material.blendAlpha, visualScale: 'Historical Earth imagery with a close-range chart. Map symbols are exaggerated for visibility.' }) };
}
