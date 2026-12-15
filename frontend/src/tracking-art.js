import * as THREE from 'three';
import {paletteFor} from './blue-art.js';

// Nose up in screen space. Keep the hangar's silhouettes but exaggerate the
// narrow edges, tail and enamel highlights so they read at chart scale.
const aircraftArt = {
  cloud: {
    // Straight, narrow wings and a distinct fork ahead of the rear prop.
    outline: 'M0 -14 C2 -14 2.2 -9 1.55 -2.5 L21 -1.45 Q22 -.25 21 1.15 L1.5 2 1.32 6.6 6.7 10.2 6.7 12.6 1.2 10.7 1 14 -1 14 -1.2 10.7 -6.7 12.6 -6.7 10.2 -1.32 6.6 -1.5 2 -21 1.15 Q-22 -.25 -21 -1.45 L-1.55 -2.5 C-2.2 -9 -2 -14 0 -14Z',
    enamel: 'M-21 -1.35 L0 -2.3 21 -1.35 21 -.35 0 -.75 -21 -.35Z M0 -13 Q1.7 -13 1 1 L0 9 -1 1 Q-1.7 -13 0 -13Z',
    trim: 'M-18 -1.45h1.6v2.8h-1.6z M16.4 -1.45H18v2.8h-1.6z M-1 5h2v3h-2z',
    prop: `<g class="wf-rear-prop">
      <path d="M-5.7 15.5 Q-4.4 13.7 0 14 Q3.5 14.6 5.7 14.3 Q4.4 16.1 0 15.8 Q-3.5 15.2 -5.7 15.5Z" fill="#d5f4ff"
        stroke="#021927" stroke-width="2" vector-effect="non-scaling-stroke" paint-order="stroke"/>
      <circle cy="14.9" r="1.28" fill="#ffc56d"/>
    </g>`
  },
  mist: {
    outline: 'M0 -12.2 C2.35 -12.2 2.85 -8.9 2.25 -1.4 L21.6 1.9 Q22 2.5 21.4 3.6 L2.15 3.2 1.65 6.2 5.6 9.8 5.6 12.7 1.1 10.8 0 11.8 -1.1 10.8 -5.6 12.7 -5.6 9.8 -1.65 6.2 -2.15 3.2 -21.4 3.6 Q-22 2.5 -21.6 1.9 L-2.25 -1.4 C-2.85 -8.9 -2.35 -12.2 0 -12.2Z',
    enamel: 'M-21.5 2 L0 -1.6 21.5 2 21.5 3.3 0 .7 -21.5 3.3Z M0 -11.9 Q2.7 -11 1.45 0 L-1.45 0 Q-2.7 -11 0 -11.9Z',
    trim: 'M-1.45 1.3h2.9v5.5L0 9l-1.45-2.2z M-5.6 10l4 -3.5v2l-4 3z M5.6 10l-4 -3.5v2l4 3z'
  },
  dusk: {
    outline: 'M0 -12 Q2.8 -12 2.1 -1.4 L21.9 1.2 21.9 2.9 2.25 3.2 1.7 6.6 6.5 10.3 6.6 12.9 1 10.8 0 12 -1 10.8 -6.6 12.9 -6.5 10.3 -1.7 6.6 -2.25 3.2 -21.9 2.9 -21.9 1.2 -2.1 -1.4 Q-2.8 -12 0 -12Z',
    enamel: 'M-21.9 1.2 L0 -1.5 21.9 1.2 21.9 2.3 0 .55 -21.9 2.3Z M0 -11.7 Q2 -11 1.2 1 L-1.2 1 Q-2 -11 0 -11.7Z',
    trim: 'M-1.4 1.3h2.8L1 8h-2Z M-19 .9h2v2h-2z M17 .9h2v2h-2z'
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
  float light = smoothstep(-.23,.28,sun);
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
