// Subi Reef: a coral island built round an open lagoon. Distances below
// are local metres. The western embankment joins two very different arms.
import {sea, land, sounding} from './target-ground.js';
import {reefBed} from './reef-survey.js';
import {REAL} from './subi-place.js';

export const ground = 3.14;
// The island's outer shore is the real one, traced from the mapped coast (assets/geo/areas/subi.json) to ten metres and
// given in this place's metres (subi-place.js stands the place on the real runway). The lagoon side, from the north-eastern
// tip back to the southern arm, is the one the town and the quays were built to: up to 200 m inside the real lagoon.
const blocks = [
  [804,1834],[819,1878],[736,2084],[667,2124],[-369,2261],[-570,2265],[-853,2243],
  [-2013,2051],[-2096,2018],[-2212,1919],[-2272,1829],[-2311,1722],[-2320,1584],[-2256,1389],
  [-2122,1256],[-2061,1243],[-1456,868],[-740,-378],[-546,-850],[-548,-910],[-390,-1174],
  [-202,-1348],[614,-1815],[648,-1813],[872,-1934],[891,-1963],[1013,-2030],[1218,-2060],
  [1397,-2018],[1545,-1949],[1667,-1858],[1916,-1411],[2093,-1203],[2532,-893],[2584,-717],
  [2578,-681],[2431,-501],[2011,-435],[1633,-694],[1504,-824],[895,-1219],[803,-1224],
  [180,-1013],[36,-954],[-189,-594],[-402,-359],[-1121,877],[-1177,1024],[-1168,1120],
  [-864,1544],[-746,1663],[-577,1744],[-233,1719],[-30,1687],[183,1710],[558,1662],
];

// A small radius softens the corners of the revetment. Preserve long
// straight faces for each quay, waterfront street and length of runway.
function roundCorners(path, setback = 36) {
  const out = [];
  for (let i = 0, n = path.length; i < n; i++) {
    const [x, z] = path[i];
    const point = ([a, b]) => {
      const k = Math.min(.31, setback / Math.hypot(a - x, b - z));
      return [x + (a - x) * k, z + (b - z) * k];
    };
    const [a, b] = point(path[(i + n - 1) % n]), [c, d] = point(path[(i + 1) % n]);
    for (const t of [0, .5, 1]) {
      const s = 1 - t;
      out.push([a*s*s + 2*x*s*t + c*t*t, b*s*s + 2*z*s*t + d*t*t]);
    }
  }
  return out;
}

function inset(path, distance) {
  return path.map(([x, z], i) => {
    const n = path.length;
    const [a, b] = path[(i + n - 1) % n], [c, d] = path[(i + 1) % n];
    const ab = Math.hypot(x - a, z - b), cd = Math.hypot(c - x, d - z);
    const u = (x - a) / ab, v = (z - b) / ab, m = (c - x) / cd, l = (d - z) / cd;
    const k = distance / (1 + u*m + v*l);
    return [x - k*(v+l), z + k*(u+m)];
  });
}

export const shore = roundCorners(blocks);
export const waterfront = inset(blocks, 24);

// Speckled scrub and coral dust reappear between the paved areas.
// Keep the greener tufts off the runway centre, and preserve the
// revetment material at the waterline.
function paintIsland(material) {
  const before = material.onBeforeCompile;
  material.customProgramCacheKey = () => 'wf-lagoon-gardens';
  material.onBeforeCompile = shader => {
    before(shader);
    const varying = 'varying vec2 wfIsland;\n';
    shader.vertexShader = varying + shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nwfIsland = position.xz;');
    shader.fragmentShader = varying + shader.fragmentShader.replace('/*wf-site-finish*/', `
      if (wfSensor < .5 && shoreV.y > .045) {
        vec4 stone = wfGrain(wp/.26 + vec2(height*4.,height*-.8));
        vec4 chip = wfGrain(wp/.087 + vec2(height*2.6,height*5.3));
        float seams = smoothstep(.42,.67,.29*n2.r+.37*n1.b+.19*stone.g+.15*chip.a);
        col = mix(vec3(.072,.076,.071),vec3(.181,.168,.149),seams);
        col *= (.77+.46*stone.a)*(.61+.78*chip.r);
        col = mix(col,col*vec3(.46,.68,.51),1.-smoothstep(.37,1.82,height+.34*n2.g));
        lumpy = .61;
        lumpSize = 2.89;
      }
      if (wfSensor < .5 && shoreV.y <= .045) {
        vec2 center = wfIsland - vec2(-1005.,300.);
        vec2 axis = vec2(.5075384,-.8616292);
        vec2 plot = vec2(dot(center,axis), dot(center,vec2(-axis.y,axis.x)));
        vec4 strip = wfGrain(plot/vec2(72.,9.7) + .41*n3.rg);
        vec4 crown = wfGrain(plot/vec2(46.,71.));
        float infield = (1.-smoothstep(1460.,1540.,abs(plot.x))) *
          (1.-smoothstep(56.,72.,abs(plot.y-42.)));
        // Faded coral dust, bare patches at the ends of the mower
        // runs, and coarser vegetation between the planted parcels.
        vec2 cell = plot / vec2(36.,17.);
        vec4 crop = texture2D(wfGrainMap,(floor(cell)+.5)/256.);
        float field = .33*crown.r + .38*n4.g + .29*n3.b;
        float growth = smoothstep(.33,.74,field);
        float trim = .36*strip.a + .32*n2.b + .32*n3.a;
        float hedge = smoothstep(.41,.66,.29*crown.g+.3*n4.r+.23*n2.a+.18*n1.b);
        float bare = smoothstep(.36,.75,.42*n3.r+.12*crop.b+.27*n2.b+.19*n1.g);
        float lawn = smoothstep(.33,.8,.24*hedge + .44*growth + .2*n2.r + .12*trim);
        float coral = smoothstep(.36,.86,.33*n1.a+.38*n2.r+.1*crop.g+.19*strip.r);
        float bands = .95+.1*trim+.06*(crop.r-.5)*(1.-smoothstep(2.,9.,wfPixel));
        vec3 dirt = mix(vec3(.111,.099,.083),vec3(.264,.222,.176),.3*strip.a+.7*coral);
        vec3 grass = mix(vec3(.092,.116,.059),vec3(.026,.077,.042),growth);
        grass *= .41 + .49*n3.r + .22*strip.r + .38*n1.a + .06*crop.g;
        vec3 turf = mix(dirt,grass,min(.98,.19+lawn*(1.-.37*bare)));
        vec3 edge = mix(vec3(.092,.08,.07),vec3(.193,.166,.132),trim);
        col = bands*mix(turf,edge,.89*infield);
        // (bleached coral fill is pale: the real island reads light grey from the air)
        col *= mix(vec3(1.5,1.47,1.42),vec3(1.18),lawn);
        // Shell fragments and streaks of sandy wheel ruts are only
        // resolved at low altitude. Filter them before the wide view.
        if (wfPixel < .83) {
          vec4 chips = wfGrain(plot/.354);
          vec4 dust = wfGrain(plot/vec2(17.8,.63));
          float close = 1.-smoothstep(.07,.83,wfPixel);
          float grains = smoothstep(.6,.86,.68*chips.a+.32*n1.b);
          col *= 1.+close*(.37*(chips.r-.5)+.21*(dust.b-.5)+.15*(n2.a-.5));
          col += close*grains*vec3(.092,.08,.061)*(.9-.65*lawn);
        }
        lumpy = .066 + .084*lawn;
        lumpSize = 9.4;
      }
    `);
  };
}

export function coastline(g) {
  sea(g, 7600, 0x173a5e);
  land(g, shore, {h: ground, kind: 'fill', edge: 'riprap', color: 0x9f998d, surf: .58, finish: paintIsland});
  // The reef is the surveyed one: the shelf round the outer shore, the wide flat that closes the lagoon on the east, its
  // entrance in the south-east, and the lagoon's own floor.
  sounding(g, reefBed('SUBI', {shift: REAL}));
}
