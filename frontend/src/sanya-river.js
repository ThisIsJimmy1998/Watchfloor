// The estuary is much narrower than a cell on the world's coastal chart.
// Give both forks true banks in the mainland outline, then span those same
// points with sheltered tidal water that blends into the open bay.
import * as THREE from 'three';
import {paintMaterial} from './target-core.js';
import {seaTiles} from './target-water.js';

function reach(centre, mouth) {
  const left = [], right = [], cap = [];
  let nx, nz;
  centre.forEach(([x, z], i) => {
    const [a, b] = centre[Math.max(0, i - 1)];
    const [c, d] = centre[Math.min(centre.length - 1, i + 1)];
    const length = Math.hypot(c - a, d - b);
    nx = (b - d) / length;
    nz = (c - a) / length;
    if (i === (mouth ? centre.length - 1 : 0)) { nx = 1; nz = 0; }
    const width = mouth ? 110 + 30 * Math.max(0, 1 - i / 8) ** 2 : 52;
    left.push([x - width * nx, z - width * nz]);
    right.push([x + width * nx, z + width * nz]);
  });
  if (!mouth) {
    const [x, z] = centre.at(-1);
    for (let i = 1; i < 12; i++) {
      const a = i * Math.PI / 12, u = Math.cos(a) * 52, v = Math.sin(a) * 59;
      cap.push([x + nx * u + nz * v, z + nz * u - nx * v]);
    }
  }
  return {centre, left, right, cap};
}

export function riverCourse(shore, at) {
  const main = reach(shore([
    at(18.2355, 109.4950), at(18.2395, 109.4975), at(18.244, 109.4998),
    at(18.2495, 109.5015), at(18.2555, 109.5022),
  ], 1.8, 31, 40), true);
  const [x, z] = main.centre.at(-1);
  const west = reach(shore([[x - 58, z], [x - 72, z - 230], at(18.262, 109.501),
    at(18.270, 109.4985), at(18.279, 109.496)], 6, 32, 49), false);
  const east = reach(shore([[x + 58, z], [x + 152, z - 210], at(18.261, 109.509),
    at(18.266, 109.516), at(18.272, 109.523)], 5, 33, 49), false);
  const around = arm => [...arm.right, ...arm.cap, ...arm.left.slice().reverse()];
  const outline = [...main.right.slice(0, -1), ...around(east), [x, z + 5],
    ...around(west), ...main.left.slice(0, -1).reverse()];
  return {main, west, east, outline};
}

const finish = /* glsl */ `
  vec2 loc = vChannel.xy;
  float side = abs(vChannel.z);
  vec4 ripple = texture2D(channelWaves, loc / vec2(53., 36.) + vec2(channelTime * .013, channelTime * -.009));
  vec4 longWave = texture2D(channelWaves, loc.yx / vec2(211., 153.) + vec2(channelTime * .006, 0.));
  vec2 slope = .73 * ripple.rg + .27 * longWave.rg - .5;
  float dist = vChannel.w;
  float tide = texture2D(channelGrain, loc / 977.).b;
  if (wfSensor < .5) {
    float river = smoothstep(-100., 245., dist + 64. * (tide - .5));
    vec3 bay = vec3(.012, .045, .076);
    vec3 channel = mix(vec3(.028,.086,.097), vec3(.047,.09,.081), smoothstep(120., 2440., dist));
    vec3 water = mix(bay, channel, river);
    float edge = smoothstep(.71,.98, side + slope.x * .064 + .062 * (tide - .5));
    float plume = texture2D(channelGrain, loc / vec2(5401., 9215.)).r;
    float veil = smoothstep(.38,.84, plume * .74 + tide * .26);
    water += vec3(.018,.013,.004) * (veil + .58 * edge);
    vec3 eyeRay = normalize(vViewPosition);
    float sky = pow(1. - abs(dot(eyeRay, normalize(vNormal))), 3.);
    float glitter = smoothstep(.135, .31, slope.x + .41 * slope.y + .057 * sky);
    water += sky * vec3(.17,.19,.22) * (1. - .66 * edge);
    water *= .97 + .35 * longWave.a - .13 + .39 * slope.y;
    water *= 1. - .42 * edge;
    water += (glitter * (.23 + .56 * sky)) * vec3(.38,.47,.56);
    diffuseColor.rgb = water;
  }
  // A broken, tapered boundary carried out over the bay. The river writes
  // its depth so transparent mist and floodlights still composite in order.
  float outside = 1. - smoothstep(-144., 12., dist);
  float channelReach = dist + 49. * (tide - .5) - 143. * side * side * outside;
  diffuseColor.a *= smoothstep(-253., 5., channelReach) *
      (1. - smoothstep(.65, 1., side) * outside);
  if (diffuseColor.a < .002) discard;
`;

let surface;
const clock = {value: 0};
function finishOf() {
  if (surface) return surface;
  const base = paintMaterial({roughness: .77}), material = base.clone();
  material.transparent = true;
  material.onBeforeCompile = shader => {
    base.onBeforeCompile(shader);
    const {grain, waves} = seaTiles();
    Object.assign(shader.uniforms, {channelTime: clock,
      channelWaves: {value: waves}, channelGrain: {value: grain}});
    shader.vertexShader = 'attribute vec2 channel; varying vec4 vChannel;\n' +
      shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nvChannel = vec4(position.xz, channel);');
    shader.fragmentShader = 'uniform sampler2D channelWaves, channelGrain; uniform float channelTime; varying vec4 vChannel;\n' +
      shader.fragmentShader.replace('#include <metalnessmap_fragment>', finish + '\n#include <metalnessmap_fragment>');
  };
  material.customProgramCacheKey = () => 'wf-estuary';
  return (surface = material);
}

export function riverSheet(river, here) {
  const pos = [], normal = [], colour = [], tone = [], channel = [], index = [];
  const add = (point, u, v) => {
    const [x, z] = here(point);
    pos.push(x, .17, z);
    normal.push(0, 1, 0);
    colour.push(1, 1, 1);
    tone.push(.05, .42);
    channel.push(u, v);
    return pos.length / 3 - 1;
  };
  function ribbon({centre, left, right, cap}, start = 0) {
    let a, b, distance = start;
    if (!start) {
      const [x, z] = centre[0], [x1, z1] = centre[1], length = Math.hypot(x1 - x, z1 - z);
      const extend = ([u, v]) => [x + (u - x) * 1.36 + (x - x1) * 290 / length,
        z + (v - z) * 1.36 + (z - z1) * 290 / length];
      a = add(extend(left[0]), -1, -290);
      b = add(extend(right[0]), 1, -290);
    }
    for (let i = 0; i < centre.length; i++) {
      if (i) distance += Math.hypot(centre[i][0] - centre[i - 1][0], centre[i][1] - centre[i - 1][1]);
      const c = add(left[i], -1, distance), d = add(right[i], 1, distance);
      if (a !== undefined) index.push(a, b, c, c, b, d);
      a = c; b = d;
    }
    if (cap.length) {
      const o = add(centre.at(-1), 0, distance);
      for (const p of cap) {
        const next = add(p, 1, distance);
        index.push(o, b, next);
        b = next;
      }
      index.push(o, b, a);
    }
    return distance;
  }
  const start = ribbon(river.main);
  if (river.west) ribbon(river.west, start);
  if (river.east) ribbon(river.east, start);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(colour, 3));
  g.setAttribute('tone', new THREE.Float32BufferAttribute(tone, 2));
  g.setAttribute('channel', new THREE.Float32BufferAttribute(channel, 2));
  g.setIndex(index);
  const m = new THREE.Mesh(g, finishOf());
  m.name = 'estuary';
  m.receiveShadow = true;
  m.onBeforeRender = () => { clock.value = (m.userData.t || 0) % 1000; };
  return m;
}
