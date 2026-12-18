import * as THREE from 'three';
import {daylightGLSL} from './night-light.js';
import {paletteFor} from './blue-art.js';

// Nose up in screen space. Keep the hangar's silhouettes, including a span
// about 1.8 times the length for the Reaper and 2.6 times for the Triton and
// Global Hawk, but exaggerate the narrow edges, tail and enamel highlights
// so they read at chart scale. The two flying wings are their Hangar
// planforms: the RQ-170 at 11.6 m by 4.5 m, and the representative RQ-180
// with its slender outer wing drawn a little broader than scale.
const aircraftArt = {
  cloud: {
    // Straight, narrow wings and a distinct fork ahead of the rear prop.
    outline: 'M0 -12 C2 -12 2.2 -8 1.55 -2.5 L21 -1.45 Q22 -.25 21 1.15 L1.5 2 1.32 5.2 6.7 8.6 6.7 11 1.2 9.2 1 12.2 -1 12.2 -1.2 9.2 -6.7 11 -6.7 8.6 -1.32 5.2 -1.5 2 -21 1.15 Q-22 -.25 -21 -1.45 L-1.55 -2.5 C-2.2 -8 -2 -12 0 -12Z',
    enamel: 'M-21 -1.35 L0 -2.3 21 -1.35 21 -.35 0 -.75 -21 -.35Z M0 -11 Q1.7 -11 1 1 L0 7.6 -1 1 Q-1.7 -11 0 -11Z',
    trim: 'M-18 -1.45h1.6v2.8h-1.6z M16.4 -1.45H18v2.8h-1.6z M-1 4h2v2.6h-2z',
    prop: `<g class="wf-rear-prop">
      <path d="M-5.7 13.7 Q-4.4 11.9 0 12.2 Q3.5 12.8 5.7 12.5 Q4.4 14.3 0 14 Q-3.5 13.4 -5.7 13.7Z" fill="#d5f4ff"
        stroke="#021927" stroke-width="2" vector-effect="non-scaling-stroke" paint-order="stroke"/>
      <circle cy="13.1" r="1.28" fill="#ffc56d"/>
    </g>`
  },
  mist: {
    outline: 'M0 -8.6 C2.35 -8.6 2.85 -6.3 2.25 -1.4 L21.6 1.9 Q22 2.5 21.4 3.6 L2.15 3.2 1.65 5 5.6 7 5.6 9.6 1.1 8 0 8.8 -1.1 8 -5.6 9.6 -5.6 7 -1.65 5 -2.15 3.2 -21.4 3.6 Q-22 2.5 -21.6 1.9 L-2.25 -1.4 C-2.85 -6.3 -2.35 -8.6 0 -8.6Z',
    enamel: 'M-21.5 2 L0 -1.6 21.5 2 21.5 3.3 0 .7 -21.5 3.3Z M0 -8.3 Q2.7 -7.6 1.45 0 L-1.45 0 Q-2.7 -7.6 0 -8.3Z',
    trim: 'M-1.45 1.3h2.9v3.4L0 6.6l-1.45-1.9z M-5.6 7.3l4 -2.3v1.6l-4 2.6z M5.6 7.3l-4 -2.3v1.6l4 2.6z'
  },
  graphite: {
    // A broad swept wing with rounded tips, a nearly straight centre trailing
    // edge, the dorsal intake and the two fairings on the upper wing.
    outline: 'M0 -8.35 L.93 -8.16 L2.23 -7.55 L4.46 -6.28 L19.83 3.02 L20.79 4.13 L21.39 5.33 L21.5 6.64 L21.39 7.8 L20.79 8.22 L19.83 8.3 L6.68 4.34 L0 5.09 L-6.68 4.34 L-19.83 8.3 L-20.79 8.22 L-21.39 7.8 L-21.5 6.64 L-21.39 5.33 L-20.79 4.13 L-19.83 3.02 L-4.46 -6.28 L-2.23 -7.55 L-.93 -8.16Z',
    enamel: 'M4.83 -5.42 L19.68 3.23 L19.68 4.41 L4.83 -2.88Z M-4.83 -5.42 L-19.68 3.23 L-19.68 4.41 L-4.83 -2.88Z M0 -6.31 L1.67 -5.76 L1.75 -.19 L1.23 4.64 L-1.23 4.64 L-1.75 -.19 L-1.67 -5.76Z',
    trim: 'M-1.34 -6.05 L1.34 -6.05 L1.11 -4.83 L-1.11 -4.83Z M5.27 -2.78 L6.76 -2.78 L6.76 .93 L5.27 .93Z M11.88 4.5 L16.15 6.05 L16.15 7.1 L11.88 5.8Z M-5.27 -2.78 L-6.76 -2.78 L-6.76 .93 L-5.27 .93Z M-11.88 4.5 L-16.15 6.05 L-16.15 7.1 L-11.88 5.8Z'
  },
  pearl: {
    // The cranked kite: a straight leading edge, a slender outer wing and a
    // centre-body whose trailing edge runs back to a point.
    outline: 'M0 -7.58 L.33 -7.46 L21.8 5.92 L21.8 8 L6.76 1.3 L.6 5.2 L-.6 5.2 L-6.76 1.3 L-21.8 8 L-21.8 5.92 L-.33 -7.46Z',
    enamel: 'M7.19 -2.89 L21.36 5.78 L21.36 6.55 L7.19 -1.4Z M-7.19 -2.89 L-21.36 5.78 L-21.36 6.55 L-7.19 -1.4Z M0 -6.59 L1.2 -4.74 L1.09 1.36 L0 4.2 L-1.09 1.36 L-1.2 -4.74Z',
    trim: 'M1.53 -4.25 L3 -4.25 L2.89 -3.22 L1.64 -3.22Z M1.69 1.69 L2.78 1.69 L2.78 2.67 L1.69 2.67Z M11.66 2.6 L16.35 4.95 L16.35 5.6 L11.66 3.4Z M-1.53 -4.25 L-3 -4.25 L-2.89 -3.22 L-1.64 -3.22Z M-1.69 1.69 L-2.78 1.69 L-2.78 2.67 L-1.69 2.67Z M-11.66 2.6 L-16.35 4.95 L-16.35 5.6 L-11.66 3.4Z'
  },
  dusk: {
    outline: 'M0 -8.4 Q2.8 -8.4 2.1 -1.4 L21.9 1.2 21.9 2.9 2.25 3.2 1.7 5.2 6.5 7.3 6.6 9.7 1 8 0 9 -1 8 -6.6 9.7 -6.5 7.3 -1.7 5.2 -2.25 3.2 -21.9 2.9 -21.9 1.2 -2.1 -1.4 Q-2.8 -8.4 0 -8.4Z',
    enamel: 'M-21.9 1.2 L0 -1.5 21.9 1.2 21.9 2.3 0 .55 -21.9 2.3Z M0 -8.1 Q2 -7.5 1.2 1 L-1.2 1 Q-2 -7.5 0 -8.1Z',
    trim: 'M-1.4 1.3h2.8L1 6.4h-2Z M-19 .9h2v2h-2z M17 .9h2v2h-2z'
  }
};

export function aircraftIcon(asset, size = 24) {
  const style = paletteFor(asset);
  const {outline,enamel,trim,prop = ''} = aircraftArt[style];
  return `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" data-art="${style}" width="${size}" height="${size}" viewBox="-25 -25 50 50" stroke="none">
    <path d="${outline}" stroke="#021927" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round" paint-order="stroke" fill="#75dcff"/>
    <path d="${enamel}" fill="#f2ffff"/>
    <path d="${trim}" fill="#287699"/>
    ${prop}
  </svg>`;
}

export function aircraftPinSize(range) {
  return Math.round(THREE.MathUtils.clamp(32 * (42 / range) ** .32, 22, 38));
}

export function aircraftRotation(from, to) {
  const dx = to.x - from.x, dy = to.y - from.y;
  return Math.hypot(dx,dy) < 1e-6 ? -35 : Math.atan2(dx,-dy) * 180 / Math.PI;
}

// Natural Earth 1:110m, bundled with the game. Most islands already close.
// Join the continental fragments by shared endpoints without changing the
// source paths used elsewhere. Split rings terminate at the map boundary.
export function chartPolygons(coast) {
  const same = (a,b) => a[0] === b[0] && a[1] === b[1];
  const pending = coast.filter(path => path.length > 1).map(path => path.slice());
  const rings = [];
  while (pending.length) {
    const ring = pending.pop();
    while (!same(ring[0],ring[ring.length-1])) {
      const end = ring[ring.length-1];
      const i = pending.findIndex(path => same(end,path[0]) || same(end,path[path.length-1]));
      if (i < 0) {
        // Start at the opposite end if only this side hits the date line.
        const start = ring[0];
        if (pending.some(path => same(start,path[0]) || same(start,path[path.length-1]))) {
          ring.reverse();
          continue;
        }
        if (Math.abs(end[0]-start[0]) === 360 && start[1] < -60)
          ring.push([end[0],-90], [start[0],-90]);
        break;
      }
      const part = pending.splice(i,1)[0];
      if (!same(end,part[0])) part.reverse();
      ring.push(...part.slice(1));
    }
    if (ring.length > 2) rings.push(ring);
  }
  return rings;
}

// Pack land and two shallow-water bands into a single small chart texture.
// Mipmapping keeps the irregular island edges quiet at global scale.
export function chartAtlas() {
  const canvas = document.createElement('canvas');
  canvas.width = 3072;
  canvas.height = 1536;
  const ctx = canvas.getContext('2d', {alpha:false});
  ctx.setTransform(canvas.width/360, 0, 0, -canvas.height/180, canvas.width/2, canvas.height/2);
  ctx.lineJoin = 'round';
  ctx.beginPath();
  for (const [start,...rest] of chartPolygons(globalThis.CA_GEO?.coast110 || [])) {
    ctx.moveTo(...start);
    for (const point of rest) ctx.lineTo(...point);
    ctx.closePath();
  }
  ctx.lineWidth = 1.08;
  ctx.strokeStyle = '#0000ff';
  ctx.stroke();
  ctx.lineWidth = .44;
  ctx.strokeStyle = '#00ffff';
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.fill('evenodd');
  return new THREE.CanvasTexture(canvas);
}

// Work in display colours for predictable contrast with the overlaid labels.
// Blend grids at powers of five so the chart remains readable during a dolly.
export const chartFragment = `
varying vec2 vUv;
varying vec3 vWorld;
varying vec3 vNormal;
uniform sampler2D atlas;
uniform vec3 sunDir;
uniform float spacing;
float graticule(vec2 d) {
  vec2 px = max(fwidth(d), vec2(.000001));
  vec2 dist = abs(fract(d+.5)-.5)/px;
  vec2 ink = (1.-smoothstep(vec2(.0),vec2(1.1),dist)) * (1.-smoothstep(.025,.09,px));
  return max(ink.x,ink.y);
}
void main() {
  vec3 n = normalize(vNormal);
  float sun = dot(n,sunDir);
  float light = ${daylightGLSL('sun')};
  float edge = 1.-clamp(dot(n,normalize(cameraPosition-vWorld)),0.,1.);
  vec3 atlasColor = texture2D(atlas,vUv).rgb;
  float mask = atlasColor.r;
  float shelf = (atlasColor.b + atlasColor.g) * .5 - mask;
  float land = smoothstep(.32,.68,mask);
  float rim = 1.-smoothstep(.04,.46,abs(mask-.5));
  vec3 sea = mix(vec3(.026,.073,.122), vec3(.044,.163,.234), light);
  vec3 shore = mix(vec3(.087,.166,.205), vec3(.12,.28,.305),light);
  vec3 ink = vec3(.50,.77,.82);
  vec3 color = mix(sea,shore,land) + rim*ink*.24 + shelf*vec3(.01,.061,.068);
  color += vec3(.09,.04,.005)*(1.-smoothstep(.0,.14,abs(sun)));
  vec2 degrees = (vUv-.5)*vec2(360.,180.);
  vec2 cell = degrees / pow(5.,floor(spacing));
  // Fade both line weights across each power of five.
  float sharedGrid = graticule(cell*.2);
  float grid = mix(graticule(cell),sharedGrid,fract(spacing));
  float major = mix(sharedGrid,graticule(cell*.04),fract(spacing));
  color += ink*(.113*grid + .056*major)*(1.-edge*edge);
  color += ink*(.068*edge*edge + .35*pow(edge,16.));
  gl_FragColor = vec4(color,1.);
}`;
