// A fictional coral island built around an open lagoon. Distances below
// are local metres. The western embankment joins two very different arms.
import {sea, land, shallows, reef, lagoon, channel, rounded, curved, random} from './target-ground.js';

export const ground = 3.14;
const blocks = [
  [616, 1970],[555,2010],[214,2046],[-64,2091],[-536,2110],[-944,2087],[-1830,1949],
  [-1984,1917],[-2109,1830],[-2186,1702],[-2206,1565],[-2185,1434],[-2120,1318],
  [-2016,1223],[-1505,892],[-1440,830],[-616,-604],[-515,-842],[-410,-1004],
  [-293,-1126],[-66,-1265],[781,-1747],[919,-1806],[1057,-1826],[1205,-1814],
  [1342,-1755],[1450,-1669],[1525,-1571],[1730,-1238],[1856,-1100],[2190,-876],
  [2267,-815],[2304,-721],[2302,-628],[2274,-552],[2148,-402],[2103,-386],
  [2011,-435],[1633,-694],[1504,-824],[895,-1219],[803,-1224],[180,-1013],
  [36,-954],[-189,-594],[-402,-359],[-1121,877],[-1177,1024],[-1168,1120],
  [-864,1544],[-746,1663],[-577,1744],[-233,1719],[-30,1687],[183,1710],
  [558,1662],[663,1669],[703,1723],[660,1882],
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
  const rnd = random('subi/mottled-shallows');
  sea(g, 7600, 0x173a5e);
  land(g, shore, {h: ground, kind: 'fill', edge: 'riprap', color: 0x9f998d, surf: .58, finish: paintIsland});
  // Pale reef flats on the unbuilt side. A darker break splits them
  // into the broad eastern bank and the finger off the southern quay.
  const east = curved([[1930,-1075],[2262,-938],[2401,-698],[2377,-412],
    [2293,-260],[2201,-140],[2229,102],[2192,386],[2161,653],[1963,827],
    [1660,1030],[1598,1133],[1480,1146]], 58);
  const south = curved([[1188,1330],[1075,1444],[930,1513],[841,1640],[701,1767],
    [604,1887],[399,1972],[42,2024]], 64);
  // The inner face has small spurs and hollows well short of the crest.
  // Stagger the sand apron so it does not follow the reef like a road.
  const rim = [...east, ...south].map(([x,z], i) => {
    const d = 1 + .012*Math.sin(.69*i) + .007*Math.sin(.333*i + .98);
    return [x*d,z*d];
  });
  const bowl = rounded([[-1413,935],[-260,-980],[942,-1456],[1757,-1085],
    [2344,-603],[2190,20],[2080,712],[1525,1097],[936,1559],[567,1864],
    [-540,1845],[-1151,1485]], 6);
  lagoon(g, bowl, {depth: 22, rim, apron: {width: 348, depth: 11.8}});
  for (const chain of [east, south]) {
    reef(g, chain, 508, {depth: 11.2});
    reef(g, chain, 324, {depth: 6.3});
    for (let i = 2; i < chain.length - 1; i++) {
      const [x, z] = chain[i];
      const ox = x + (rnd() - .5) * 214, oz = z + (rnd() - .5) * 214;
      shallows(g, ox, oz, 52 + 92*rnd(), 34 + 77*rnd(), undefined, undefined,
        {depth: 3.95 + 3.2*rnd(), reef: true});
    }
  }
  const outer = curved([[411,2071],[-606,2182],[-1766,2028],[-2222,1844],
    [-2323,1456],[-2124,1192],[-1588,863],[-1109,168],[-642,-752],
    [-364,-1179],[449,-1697],[1002,-1945],[1472,-1775],[1787,-1302],[2167,-968]], 75).map(([x,z]) => [.973*x,.965*z]);
  // The old seaward shelf is scalloped, with sparse coral in the
  // gaps. Only a few high spots off the points show pale green.
  reef(g, outer, 368, {depth: 13.62, coral: .79});
  reef(g, outer, 171, {depth: 9.81});
  for (let i = 0; i < outer.length; i += 2) {
    const [x, z] = outer[i];
    const k = .97 + .069*rnd();
    shallows(g, x*k, z*k, 74 + rnd()*83, 56 + rnd()*91, undefined, undefined,
      {depth: 5.66 + 5.4*rnd(), reef: .72 + .28*rnd()});
  }
  // Shallow western corner and weathered coral heads near the wharf.
  for (const [x,z,rx,rz,depth] of [[-1080,1197,427,346,5.1],[-866,1399,313,257,2.2],
    [-1011,1128,205,188,3.3],[-1138,997,123,137,1.7],[1887,-570,216,247,3],
    [-479,1796,284,132,4.8],[-57,1688,139,115,3.1],[250,1625,219,98,4.2]])
    shallows(g, x, z, rx, rz, undefined, undefined, {depth, reef: true});
  channel(g, [[679,592],[1227,1103],[1673,1532],[1963,1764]], 251, 19);
  channel(g, [[832,668],[552,1092],[401,1564],[316,1701]], 146, 9.8);
}
