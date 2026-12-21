// Puerto Princesa. The peninsula has two very different shores. On one
// side a pale coral shelf curls around the headland. On the sheltered
// side a tidal bay reaches up between the town and low mangrove country.
import {land, reef, curved, channel, rounded} from './target-ground.js';
import {strand, avenue, ward, roadside, smallholding} from './airfield-villages.js';
import {housing} from './airfield-district.js';
import {publicCourts} from './airfield-courts.js';
import {P, hash} from './target-works.js';
import {note} from './target-water.js';
import {markEstuary} from './estuary.js';
import {inside} from './land-outlines.js';
import {mownTurf, turfFrame} from './airfield-turf.js';
import {woodland} from './airfield-foliage.js';

// Trace both sides of a tapering inlet. The low banks broaden towards
// the estuary, with small variations on the outside of each meander.
function inlet(g, points, width) {
  for (let i = 1; i < points.length; i++) {
    const [x,z] = points[i], [a,b] = points[i-1];
    const run = Math.hypot(x-a, z-b);
    note(g, {type: 'plume', x, z, heading: Math.atan2(a-x, z-b) * 180 / Math.PI,
      length: run * 1.7, width: Math.max(116, width * .82, run * .45), strength: i === 1 ? .38 : .75});
  }
  const path = curved(points, 47), last = path.length - 1;
  const left = [], right = [];
  for (let j = 0; j <= last; j++) {
    const [x, z] = path[j], [a, b] = path[Math.max(j - 1, 0)], [u, v] = path[Math.min(last, j + 1)];
    const dx = u - a, dz = v - b, length = Math.hypot(dx, dz);
    const k = j / last;
    const r = 15 + .5 * (width - 30) * (1 - k) ** 1.8 * (1 + .09 * Math.sin(j * .69));
    const nx = -dz / length * r, nz = dx / length * r;
    left.push([x + nx, z + nz]);
    right.push([x - nx, z - nz]);
    if (j === last) left.push([x + nz, z - nx]);
  }
  return left.concat(right.reverse());
}

// A broken reef with deeper channels between the individual heads.
function shoals(g) {
  const ribbon = (p, w, depth, coral = false) => reef(g, curved(p, 80), w, {depth, coral});
  ribbon([[2330,-6740],[2110,-5220],[1970,-4200],[2260,-2870],[2470,-2150]], 1330, 8.7, .33);
  ribbon([[2430,-2870],[2070,-1500],[1910,-770],[2130,80],[2110,1220],[1720,2090],
    [1220,2410],[610,2450],[210,2060],[-750,1780]], 1280, 6, .38);
  ribbon([[1980,-5760],[2110,-5060],[2270,-4780],[2160,-4380]], 380, 2.7, .74);
  ribbon([[2140,-3800],[2380,-3560],[2540,-2910],[2350,-2430]], 510, 3.4, .91);
  ribbon([[2340,-2170],[2510,-1850],[2490,-1120],[2530,-910]], 345, 3.1, .79);
  ribbon([[2270,-1410],[2120,-850],[2140,-540],[2340,-320]], 420, 2.3, .61);
  ribbon([[2490,-195],[2380,181],[2250,385],[2270,768],[2180,1060]], 391, 1.7, .94);
  ribbon([[2020,1030],[1840,1610],[1580,2010],[1070,2280]], 503, 2.6, .77);
  ribbon([[1870,1990],[1380,2520],[760,2630],[360,2430]], 262, 1.6, .89);
  ribbon([[30,1940],[-360,1840],[-760,1920],[-1260,1770]], 380, 3.5, .64);
  channel(g, curved([[1700,550],[2080,600],[2600,840]], 35), 82, 8);
  channel(g, curved([[1800,-2000],[2210,-1350],[2220,-520],[2790,-20]], 64), 136, 9);
  // Muted shallows in the west, swept into tongues at the river mouths.
  for (const [x, z, heading, length, width, strength] of [
    [-6210,-3050,149,3970,980,.14], [-7030,-812,103,3050,815,.12],
    [-6760,1010,113,3290,845,.09], [-6920,2470,91,3350,650,.15],
    [-3870,-3430,165,2010,365,.086],
  ]) note(g, {type: 'plume', x, z, heading, length, width, strength});
  ribbon([[-3600,-4730],[-3620,-3010],[-4410,-2320],[-5160,-1510]], 1020, 9.4);
  ribbon([[-6150,-3390],[-6160,-1830],[-6570,-680],[-6080,290],[-5830,1310],
    [-5940,2080],[-6450,3100]], 2010, 10.1);
  ribbon([[-5790,-2830],[-5460,-1870],[-5190,-1190],[-5270,-570]], 550, 5.8);
  ribbon([[-6250,-230],[-5820,270],[-5620,600]], 360, 4.3);
  ribbon([[-5610,3250],[-5110,3290],[-4570,3340],[-3330,3070]], 1220, 8.1);
  channel(g, curved([[-6750,-2790],[-6380,-2500],[-5940,-1330],[-5060,-50]], 100), 190, 10);
  channel(g, curved([[-7130,740],[-6580,890],[-5920,1340],[-5900,1980],[-4350,2620]], 80), 228, 11);
}

export function peninsula(g, height) {
  const east = strand([[2310,-7310],[2050,-6380],[1850,-5520],[1640,-5000],[1540,-4550],
    [1560,-3720],[1480,-3140],[1510,-2490],[1640,-1960],[1570,-1540],[1660,-1210],
    [1650,-780],[1720,-410],[1680,-210],[1715,60],[1690,310],[1740,620],[1650,870],
    [1580,1150],[1490,1480],[1400,1710],[1270,1850],[1060,2040],[820,2100],
    [660,2090],[480,1940],[290,1680],[-55,1530],[-350,1550],[-520,1430],
    [-700,1380],[-1040,1310],[-1490,1320],[-1870,1230],[-2290,1170],
    [-2420,1050],[-2610,720],[-2760,380],[-2920,260],[-3220,225]], 52, .48);
  // The waterfront is built out with stone and concrete.
  const quay = [[-3480,188],[-3640,72],[-3500,-120],[-3350,-224],[-3130,-207]];
  const harbour = strand([[-2950,-198],[-2770,-225],[-2580,-418],[-2410,-590],
    [-2380,-875],[-2490,-1200],[-2660,-1520],[-2770,-1890],[-2650,-2210],
    [-2510,-2520],[-2510,-2860],[-2730,-3210],[-2940,-3410],[-3060,-3590],
    [-3100,-3190],[-3320,-2900],[-3440,-2380],[-3560,-2190],[-3720,-2340],
    ...inlet(g, [[-3900,-3080],[-3880,-3860],[-4100,-4550],[-4040,-4890],[-4340,-5390],
      [-4300,-5770],[-4070,-6000],[-4200,-6320],[-3890,-6550],[-3720,-6900]],360),
    [-4400,-3000],[-4860,-3220],[-5120,-3460],
    ...inlet(g, [[-5730,-3660],[-6190,-3940],[-6350,-4220],[-6780,-4390],
      [-6890,-4780],[-7260,-5020],[-7510,-5450]],261),
    [-5550,-3130],[-5320,-2780],
    [-5710,-3000],[-6030,-3130],[-6190,-3380],[-6560,-3620],[-6810,-3710],[-6960,-3700],
    [-6830,-3640],[-6790,-3540],[-6640,-3360],[-6400,-3090],[-6660,-2930],[-6870,-3150],
    ...inlet(g, [[-7280,-3350],[-7860,-3680],[-8280,-3880],[-8380,-4240],
      [-8740,-4660],[-9230,-4470],[-9560,-4610]],155),
    [-6970,-2810],[-7120,-2160],[-6950,-1850],[-7110,-1350],[-7030,-960],
    ...inlet(g, [[-7400,-888],[-7820,-780],[-8190,-1070],[-8640,-920],
      [-8910,-1270],[-9140,-1380],[-9440,-1320],[-9700,-1450]],116),
    [-6870,-650],[-6710,-290],[-6860,120],[-6510,550],[-6480,810],
    ...inlet(g, [[-6720,1020],[-7310,810],[-7870,1050],[-8220,860],[-8540,456],
      [-9040,620],[-9290,900],[-9700,780],[-9990,380]],179),
    [-6470,1250],
    [-6280,1690],[-6430,2050],[-6390,2280],
    ...inlet(g, [[-6810,2440],[-7200,2740],[-7690,2880],[-8040,2470],
      [-8530,2680],[-8950,2600],[-9420,2720]],132),
    [-6310,2490],[-6180,2780],
    [-5930,3180],[-5470,3340],[-5250,3730],[-4780,3800],[-4570,3520],
    [-4230,3300],[-3910,3140],[-3370,3210],[-3160,3420],[-2820,3320],
    [-2450,3530],[-2190,4030],[-1920,4250],[-1320,4600],[-600,4890],
    [-450,5410],[-250,5760],[250,5960],[410,6650]], 40, .205);
  const beach = [...east, ...quay, ...harbour];
  const ground = [[-10270,-7310], ...beach, [-10270,6650]];
  const chartPoints = [[-24800,-20500],[5680,-20500],[4620,-16100],[3810,-12870],
    [3360,-10110],[2840,-8950], ...beach, [740,7450],[410,8040],[-590,8540],
    [-2150,8870],[-2600,10340],[-3880,12600],[-6350,16970],[-6450,20250],[-24800,20250]];
  land(g, ground, {h: height, color: 0x537352, kind: 'scrub', edge: 'beach', mainland: true, chartPoints, surf: .34});
  for (const points of [
    [[-4300,-2450],[-4150,-2520],[-4180,-2350],[-4360,-2200]],
    [[-4710,-1910],[-4630,-1810],[-4710,-1560],[-4850,-1760]],
    [[-6010,-2790],[-5870,-2920],[-5680,-2580],[-5830,-2520]],
    [[-1990,3820],[-1850,3930],[-1780,4100],[-2010,3960]],
  ]) land(g, rounded(points), {h: 2.2, color: 0x476949, kind: 'scrub', edge: 'beach', surf: .06});
  shoals(g);
  return ground;
}

// Through streets first, including the older road winding inland around
// the bay. The smaller streets meet these at the edge of their own plots.
export function bayStreets(d, site) {
  avenue(d, 11, [[-2130,-3240],[-2020,-2470],[-2050,-1660],[-2010,-870],
    [-1970,-570],[-1990,15],[-2060,513],[-1870,980],[-1350,1090],
    [-540,1130],[270,1260],[630,1540],[1020,1650],[1390,1230],[1510,840],[1615,530]], 891);
  avenue(d, 9, [[-3220,-97],[-2670,-115],[-2330,-170],[-1970,-570],
    site([-800,-544]),site([-60,-544]),[740,-475],[1270,-528],site([1524,-490])], 892);
  avenue(d, 10.8, [[-3250,5],[-2890,88],[-2490,180],[-2060,513],
    [-1370,824],[-620,873],[440,986],[1200,1040],[1390,1230]], 893);
  avenue(d, 9.3, [[-540,1130],[-620,873],[-812,914],[-856,734],[-858,458],[-1390,389],[-2060,513]], 894);
  avenue(d, 8, [[-2890,88],[-2580,378],[-2370,741],[-2060,873],[-1870,980]], 895);
  avenue(d, 7.8, [[270,1260],[440,986],[860,1270],[1020,1650]], 896);
  avenue(d, 11, [[-1970,-570],[-1450,-1100],[-965,-1630],[-900,-2530],
    [-714,-3380],[-1170,-4380],[-1250,-5360],[-1710,-6180],[-2320,-7020]], 897);
  avenue(d, 8, [[-965,-1630],[-880,-1030],site([-800,-544])], 898);
  avenue(d, 8.7, [[-2050,-1660],[-965,-1630],[190,-1730],[1030,-1630],
    [1310,-1020],[1270,-528]], 899);
  avenue(d, 8.4, [[-2130,-3240],[-1820,-3960],[-1170,-4380],[-50,-4640],
    [840,-4470],[1120,-3350],[1060,-2400],[1030,-1630]], 900);
  avenue(d, 8.5, [[-2020,-2470],[-900,-2530],[280,-2380],[1060,-2400]], 901);
  avenue(d, 9, [[-714,-3380],[210,-3270],[1120,-3350]], 902);
  avenue(d, 7.4, [[190,-1730],[280,-2380],[210,-3270],[-50,-4640],[130,-5270]], 903);
  avenue(d, 7, [[-2180,-4730],[-1170,-4380],[-320,-4180],[-98,-3550]], 904);
  avenue(d, 7, [[-2580,378],[-2210,333],[-1990,15]], 905);
  avenue(d, 6.6, [[-1820,-3960],[-2360,-4400],[-2960,-4710],[-3490,-4910],[-3720,-5600],
    [-3250,-5810],[-2460,-5950],[-1710,-6180]], 906);
  avenue(d, 8.1, [[-1250,-5360],[-220,-5820],[490,-6120],[1360,-6890]], 907);
  avenue(d, 7.3, [[-50,-4640],[640,-5170],[490,-6120]], 908);
  avenue(d, 5.6, [[-3490,-4910],[-3360,-4410],[-3570,-4010]], 909);
  // Short approaches meet the paved gate pads and the avenues
  // that skirt the south and west sides of the field.
  avenue(d, 7.5, [site([420,845]), [440,986]], 910);
  avenue(d, 7.5, [site([-785,600]), [-856,734]], 911);
  valleyRoad(d);
  const ends = [
    [-10020,-2580,-2.88], [-10010,5610,-2.85], [-8610,-7110,1.46], [-5340,6450,-1.28],
    [-7480,-6660,1.02], [-7150,230,.35], [-9780,-3550,2.93], [-2320,-7020,2.23], [1360,-6890,.72],
  ];
  ends.forEach(([x,z,yaw], i) => smallholding(d, x, z, yaw, 989 + i));
}

export function outlyingQuarters(d, town, keep) {
  for (const args of [
    [-1730,-2470,15,14,.42,914,.6,.36], [-2030,-3410,10,11,.15,915,.58,.12],
    [-970,-3000,15,17,.13,916,.61,.38], [240,-3270,14,11,.19,917,.6,.19],
    [980,-2950,11,15,-.38,918,.65,.32], [755,-4390,13,11,-.22,919,.51,.15],
    [-380,-4360,14,14,.44,920,.57,.29], [-1260,-4040,12,17,-.35,921,.73,.34],
    [-1980,-4500,11,13,.48,922,.64,.29], [-1260,-5160,18,11,.26,923,.59,.32],
    [-1540,-5720,9,11,.65,924,.58,.16], [-1990,-6550,9,8,-.48,925,.54,.18],
    [-330,-5420,9,9,.37,926,.45,.13], [1030,1540,10,10,-.43,927,.51,.14],
    [-490,-5310,13,14,.39,928,.54,.18],[-2500,-4390,16,14,-.46,929,.61,.15],
    [-3360,-4890,10,11,.33,930,.64,.31],[-3280,-5810,9,9,.14,931,.58,.13],
    [-1370,-3390,12,14,-.16,932,.54,.21],[-520,-3600,12,14,-.15,933,.59,.37],
    [740,-2480,13,11,.11,934,.63,.18],[-1160,-5920,11,13,.26,935,.55,.32],
    [620,-5390,9,14,-.24,936,.46,.12],[-2500,-5840,10,9,.12,937,.53,.27],
    [-8950,-5880,11,8,-.25,938,.51,.15],[-8960,-3250,8,12,.47,939,.56,.16],
    [-8420,-2230,9,12,-.13,940,.61,.14],[-7720,365,11,10,.26,941,.55,.21],
    [-8100,3930,10,8,.56,942,.57,.17],[-6670,5020,7,9,-.24,943,.47,.14],
    [-9310,4630,9,7,.22,944,.57,.16],[-8830,-552,8,7,.35,945,.49,.13],
  ]) ward(town, d, keep, ...args);
  publicCourts(d, housing(d), keep, [
    [-8660,-5670,'school',844],[-8810,-2480,'market',845],[-7930,10,'market',846],
    [-8230,4490,'school',847],[-5560,5920,'club',848],
  ]);
  roadside(d, (x, z) => (z < -2500 || x < -5800) && keep(x, z));
}

// The estuary is a muddy tidal flat. Only the open headland has the broad
// bands of white sand. On the far shore the fields fade into mangroves.
const floodplain = /* glsl */`
  vec2 delta = wfFloodplain;
  // The field and peninsula share one physical surface. A second, almost
  // coincident mesh can expose dark triangles under the taxiways. Work
  // in the frame of runway 09, with an uneven margin at the sea fence.
  if (abs(delta.x) < 2000. && abs(delta.y) < 925. && shoreV.x < .001) {
    vec2 strip = ${turfFrame('BAUTISTA')} * delta;
    float mouth = smoothstep(1460.,1620.,strip.x);
    vec2 edge = abs(strip - vec2(-160.,80.)) - vec2(1720.,190.);
    float yard = max(edge.x,edge.y);
    vec2 apron = abs(strip - vec2(400.,475.)) - vec2(1160.,345.);
    vec2 hall = abs(strip - vec2(-430.,-263.)) - vec2(370.,237.);
    float border = min(yard,min(max(apron.x,apron.y),max(hall.x,hall.y)));
    vec2 hangars = abs(strip - vec2(325.,-174.)) - vec2(235.,104.);
    border = min(border,max(hangars.x,hangars.y));
    float wind = .56 * n4.r + .34 * n3.g + .10 * n2.b - .5;
    float gap = border - (27. + 107. * mouth) * wind - 55. * mouth;
    float mown = 1. - smoothstep(-11. - 29. * mouth,23. + 29. * mouth,gap);
    float salt = smoothstep(270.,1430.,strip.x + 640. * wind);
    salt *= 1. - smoothstep(58.,229.,abs(strip.y) + 85. * (n3.b - .5));
    ${mownTurf('BAUTISTA')}
  }
  float west = 1. - smoothstep(-3010., -1020., delta.x + 190. * (n4.g - .5));
  if (west > .001 && shoreV.x > .001) {
    float line = smoothstep(.27, .9, shoreV.x + .24 * (n2.b - .5));
    vec3 peat = mix(vec3(.049,.079,.038), vec3(.221,.182,.114), .34 + .59 * line);
    peat = mix(peat, vec3(.062,.114,.061), smoothstep(.44,.72, n3.a) * (1. - line));
    peat *= (.54 + .6 * n2.r + .24 * n1.g) * (1. - .41 * line);
    col = mix(col, peat, west * smoothstep(.015, .17, shoreV.x));
  }
  float joinEdge = max(-delta.x - 10270., max(-delta.y - 7310., delta.y - 6650.));
  col *= mix(vec3(1.), vec3(1.61, 1., 1.21), smoothstep(-1800., -180., joinEdge + 470. * (n4.r - .5)));
  float farm = max(1. - smoothstep(-9430., -7210., delta.x), smoothstep(3750., 5620., delta.y) * west);
  if (farm > .001) {
    vec2 field = mat2(.942, .336, -.336, .942) * delta + 32. * (n4.ba - .5) + 3. * (n3.rg - .5);
    vec2 plot = field / vec2(177., 79.);
    vec4 crop = texture2D(wfGrainMap, (floor(plot) + .5) / 256.);
    vec2 border = (.5 - abs(fract(plot) - .5)) * vec2(177., 79.);
    float growth = smoothstep(.44, .63, .46 * n4.a + .14 * n3.a + .40 * crop.a);
    growth *= 1. - smoothstep(-1210., 20., joinEdge + 580. * (n4.b - .5));
    float verge = smoothstep(1., 3. + wfPixel, min(border.x, border.y));
    vec3 soil = mix(vec3(.071, .138, .059), vec3(.268, .216, .121), crop.r);
    soil = mix(soil, vec3(.055, .095, .039), step(.79, crop.b));
    float row = wfGrain(field / vec2(41., 3.)).r;
    soil *= .79 + .25 * n2.r + .17 * n3.g + .27 * (row - .5) * (1. - smoothstep(2., 9., wfPixel));
    col = mix(col, soil, growth * verge * farm * (1. - smoothstep(.001, .085, shoreV.x)));
  }
`;

// Track the inside of each bank with short groups of crowns. Use the
// actual slope at the waterline so the roots follow the tide, even on
// the small outlying islands. Break the canopy up into a narrow fringe
// and taller clumps further back on the drier ground.
export function estuaryFinish(g, d, leaves) {
  const trees = [];
  markEstuary(g.userData.ground);
  const {lands} = g.userData.ground;
  for (const l of lands) {
    if (l.kind !== 'scrub' || l.edge !== 'beach') continue;
    const material = l.mesh.material, before = material.onBeforeCompile;
    material.customProgramCacheKey = () => 'wf-estuary';
    material.onBeforeCompile = shader => {
      before(shader);
      const local = 'varying vec2 wfFloodplain;\n';
      shader.vertexShader = local + shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nwfFloodplain = position.xz;');
      shader.fragmentShader = local + shader.fragmentShader.replace('/*wf-site-finish*/', floodplain);
    };
    const {points, bounds, shape: {turn}} = l;
    const fringe = l.mainland;
    for (let i = 0, prev = points.length - 1; i < points.length; prev = i++) {
      const [a, b] = points[prev], [u, v] = points[i];
      if (fringe && (u > -2890 && v < 3100 || Math.abs(v) < 350 && u > -3990)) continue;
      if (fringe && (a === u && u === bounds[0] || b === v && (v === bounds[1] || v === bounds[3]))) continue;
      const dx = u - a, dz = v - b, run = Math.hypot(dx, dz);
      const n = Math.round(run * .31);
      const shade = Math.sin(a / 121 + b / 95) + Math.cos(a / 47 - b / 101);
      for (let j = 0; j < n; j++) {
        const id = i * 720 + j;
        if (hash(id, 480) + .23 * shade < .24 && fringe) continue;
        const t = (j + hash(id, 21)) / n;
        const deep = hash(id, 24) ** 1.8;
        const across = 4.6 + (32 + 11 * shade) * deep;
        const x = a + t * dx - turn * dz * across / run;
        const z = b + t * dz + turn * dx * across / run;
        const r = 4.9 + 4.3 * hash(id, 23) + 3.8 * deep;
        if (d.taken(x, z, .27 * r) || !inside(points, x, z)) continue;
        const y = l.heightAt(x, z);
        if (y > .1) trees.push([x, y - .19 * r, z, r]);
      }
    }
  }
  woodland(g, [trees], leaves, true, false, 5900, mesh => {
    const color = mesh.instanceColor.array;
    for (let i = 0; i < color.length; i += 3) {
      color[i] *= .67;
      color[i + 1] *= .79;
      color[i + 2] *= .89;
    }
  });
}

// The valley road crosses four different creeks. Span each high enough
// for the river to remain one continuous body of water under the deck.
function bridge(d, x, start, end, seed) {
  const length = end - start, z = .5 * (start + end);
  housing(d).roads.push({bridge: true, line: [[x, start, .106], [x, end, .106]]});
  d.claim(x, z, 13, length, 2);
  d.box(x, z, 12.4, length, .96, P.concrete, -.91);
  d.plate(x, z, 8.9, length + .6, P.tarmac, .106);
  const n = Math.round(length / 23);
  for (let i = 1; i < n; i++) {
    const at = start + length * i / n;
    d.box(x, at, 12.1, 2.2, .62, P.old, -1.52);
    for (const side of [-1, 1]) d.cyl(x + side * 3.8, at, .75, 3.4, P.render, -4.9);
  }
  for (const side of [-1, 1]) {
    d.box(x + side * 5.23, z, 1.52, length, .22, P.fresh);
    d.box(x + side * 6, z, .34, length, .67, P.white);
    d.box(x + side * 6, z, .13, length, .1, P.steel, 1.04);
    for (let i = 0; i <= n * 3; i++)
      d.box(x + side * 6, start + i * length / (n * 3), .16, .16, .46, P.steel, .63);
    for (const j of [-1, 1]) (housing(d).courtLamps ??= []).push([
      x + side * 5.42, z + (.5 * length - 4) * j, -side, 0, true, seed + j, true]);
    d.plate(x + side * 4, z, .14, length, P.fresh, .114);
  }
  for (let i = 0; i < n * 3; i++)
    d.plate(x, start + (i + .5) * length / (n * 3), .14, 3.1, P.fresh, .114);
}

function valleyRoad(d) {
  avenue(d, 9, [[-8610,-7110],[-8690,-6640],[-8970,-5950],[-9160,-5270],[-9220,-4860],[-9220,-4520]], 961);
  bridge(d, -9220, -4520, -4400, 962);
  avenue(d, 9, [[-9220,-4400],[-9220,-4200],[-9120,-3630],[-8600,-2520],[-8490,-2060],[-8510,-1340],[-8510,-1060]], 963);
  bridge(d, -8510, -1060, -840, 964);
  avenue(d, 9, [[-8510,-840],[-8510,-710],[-8200,-236],[-7990,100],[-7830,540],[-7830,963]], 965);
  bridge(d, -7830, 963, 1146, 966);
  avenue(d, 9, [[-7830,1146],[-7830,1320],[-7950,1550],[-8390,2070],[-8510,2350],[-8510,2585]], 967);
  bridge(d, -8510, 2585, 2765, 968);
  avenue(d, 9, [[-8510,2765],[-8510,3100],[-8470,3520],[-8100,4100],[-7990,4680],
    [-7530,5050],[-6630,5230],[-5710,5620],[-5450,6120],[-5340,6450]], 969);
  avenue(d, 7, [[-8100,4100],[-7420,3820],[-6840,3890],[-6510,4270],[-6630,5230]], 970);
  avenue(d, 7.1, [[-8510,-1340],[-8940,-1930],[-9150,-2240],[-9550,-2450],[-10020,-2580]], 971);
  avenue(d, 6, [[-9120,-3630],[-9350,-3470],[-9780,-3550]], 972);
  avenue(d, 6.4, [[-9220,-4860],[-8360,-5200],[-7940,-6030],[-7480,-6660]], 973);
  avenue(d, 6.5, [[-7830,540],[-7550,330],[-7150,230]], 974);
  avenue(d, 6.7, [[-8100,4100],[-8350,4420],[-9060,4220],[-9390,4760],[-9600,5430],[-10010,5610]], 975);
}

// The older central districts fill their parcels more completely than
// the newer eastern and northern suburbs. Preserve tree lots where a
// road passes an orchard, and several longer ribbons of forest near the
// shore. These boundaries clip whole streets as well as individual plots.
function garden(x, z) {
  if (x < -2740 || z > 2200 || z < -5910) return false;
  const centre = Math.max(0, Math.min(1, (-x - 360) / 2130)) * Math.max(0, Math.min(1, 1.4 + z / 2800));
  const shore = Math.max(0, Math.min(1, (x - 980) / 470));
  const belt = Math.cos((x + .125 * z) / 96) * Math.sin(z / 116) + .67 * Math.sin(z / 66 + x / 254);
  const block = Math.floor(x / 125 - z / 870), row = Math.floor(z / 82 + x / 560);
  const opening = hash(127 + block, 31 + row);
  return .96 * opening + .32 * belt > .69 + .56 * centre - .114 * shore;
}

export function innerDistrict(d, free) {
  const lots = housing(d);
  lots.wards ??= [];
  publicCourts(d, lots, free, [
    [-2190,-3000,'club',819],[-620,-2980,'market',820],[-230,-3990,'school',821],
    [-1910,-4980,'school',822],[1100,-3800,'club',823],
    [-1880,-1540,'school',824],[-865,-1700,'market',825],[-1300,-1760,'club',826],
    [-2240,440,'market',827],[-1200,890,'school',828],[1130,1330,'school',829],
    [740,-1520,'market',830],[-880,-2110,'school',831],[-1820,-2450,'market',832],
  ]);
  const reservations = lots.wards.slice();
  for (let i = 0; i < 48500; i++) {
    const x = -2710 + 4400 * hash(i, 717), z = -5370 + 7410 * hash(i, 718);
    if (!garden(x, z) || !free(x, z) || reservations.some(within => within(x, z))) continue;
    lots.trees.push([x, z, 4.7 + hash(i, 716) * 6.3]);
  }
  return (x, z) => !garden(x, z) && free(x, z) && !reservations.some(within => within(x, z));
}

// The last houses on the through roads give way to orchards and farm
// yards. Take a narrow unsealed track through each one, with sheds and
// staggered rows of fruit trees. The main avenue ends at the farm gate.
