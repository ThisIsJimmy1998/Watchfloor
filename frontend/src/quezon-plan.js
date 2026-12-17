// Quezon's central park is the origin. The photographed avenues and
// waterways set the structure. Side streets and parcels are invented.
import * as THREE from 'three';

export const bounds = [-8192, -3072, 3072, 5120];
const arterial = [
  [[-8192,-442],[-6730,-489],[-5491,-483],[-4612,-477],[-3148,-504],[-2627,-516],[-1847,-375],[-1482,-290],[-232,-52]],
  [[-231,89],[-925,388],[-1492,720],[-2140,1092],[-2840,1513],[-3537,2017],[-4446,2840],[-5250,3491],[-6308,4037],[-7233,4700],[-8192,4960]],
  [[-1663,-3072],[-1451,-1733],[-1566,-905],[-1660,-320],[-1468,17],[-925,871],[-382,1695],[58,2484],[604,3527],[887,4311],[972,5120]],
  [[202,-140],[848,-576],[1596,-1081],[2091,-1429],[2465,-1990],[3015,-3072]],
  [[40,239],[93,858],[101,1450],[-65,2083],[58,2484]],
  [[-181,-159],[-525,-521],[-864,-1131],[-888,-1778],[-567,-2481],[-560,-3072]],
  [[-1482,-290],[-1373,-986],[-1164,-1931],[-1217,-2665],[-1109,-3072]],
  [[-7423,-3072],[-7106,-2214],[-6770,-1144],[-6623,-156],[-6481,502],[-6318,1397],[-6275,2019],[-6457,2872],[-6675,3861],[-6755,5120]],
  [[-4221,-3072],[-4189,-1857],[-4171,-499],[-4171,731],[-3985,1262],[-3446,1887],[-3137,2300],[-3124,2920],[-2934,4001],[-2503,5120]],
  [[-8192,728],[-7227,604],[-6280,603],[-5257,593],[-4171,731],[-3769,793],[-3311,754],[-2627,654],[-2140,1092]],
  [[-8192,3277],[-6609,3518],[-5250,3491],[-4612,3052],[-3849,2565],[-3143,2533],[-2230,2472],[-1363,2246],[-603,1924],[-65,2083],[1696,1848],[3072,1434]],
  [[-2847,4234],[-2211,3712],[-1983,3226],[-1501,2891],[-438,2435],[153,2290],[1261,2196],[2335,1901],[3072,1729]],
  [[2451,-3072],[2275,-2334],[2444,-1592],[2280,-892],[2201,283],[2204,1471],[2356,2017],[2483,3289],[2797,4161],[3072,4643]],
  [[211,-108],[534,-186],[1154,-223],[1827,-242],[2241,-316],[3072,-441]],
];
const connectors = [
  [[-7823,-3072],[-7838,-1517],[-7801,-451],[-7674,664],[-7565,999],[-6987,1284],[-6318,1397],[-5204,1310],[-4243,1244],[-3985,1262]],
  [[-8192,1784],[-7361,1849],[-6275,2019],[-5356,2356],[-4793,2635],[-4446,2840],[-3849,2565]],
  [[-7487,-3072],[-6406,-2675],[-5378,-2212],[-4189,-1857],[-3291,-1643],[-2340,-1877],[-1451,-1733]],
  [[-8192,-1231],[-6759,-1144],[-5318,-1381],[-4684,-1411],[-4189,-1857]],
  [[-5795,-3072],[-5588,-1656],[-5491,-483],[-5361,1103],[-5356,2356],[-5250,3491],[-5364,5120]],
  [[-4766,-3072],[-4629,-1486],[-4612,-477],[-4679,667],[-4677,1436],[-4604,2026],[-4446,2840],[-4037,3980],[-4078,5120]],
  [[-4007,86],[-3405,-113],[-3260,-473],[-3291,-1643],[-3092,-3072]],
  [[-8192,2713],[-7227,2591],[-6412,2664],[-5709,2543],[-5356,2356]],
  [[-8192,4206],[-7082,4105],[-6308,4037],[-5484,4011],[-4742,4223],[-4011,4487],[-3241,5078]],
  [[-1847,-375],[-1948,91],[-2140,1092],[-1828,1933],[-1501,2891],[-1075,4000],[-967,5120]],
  [[-2404,-3072],[-2340,-1877],[-2627,-516],[-2799,522],[-2840,1513],[-2436,2477],[-1983,3226]],
  [[-1660,-320],[-1924,-37],[-2542,127],[-3323,345],[-4171,731],[-5171,994],[-6318,1397]],
  [[-4171,-499],[-3639,447],[-3311,754],[-2927,1147],[-2840,1513]],
  [[-4171,731],[-4361,1324],[-4632,1688],[-5018,2083],[-5250,3491]],
  [[-3537,2017],[-2616,1744],[-1971,1436],[-1071,973],[-460,585],[-114,196]],
  [[-382,1695],[160,1185],[851,1286],[1382,1284],[2204,1471]],
  [[-3036,3411],[-2211,3712],[-1724,3923],[-1075,4000],[-281,3749],[604,3527],[1301,3433],[2483,3289]],
  [[-2503,5120],[-1899,4540],[-1368,4296],[-1075,4000],[-610,3413],[-438,2435]],
  [[-560,-3072],[134,-2532],[687,-2091],[1596,-1081],[2234,-651]],
  [[-888,-1778],[-410,-1621],[99,-941],[659,-447],[848,-576],[1021,-252],[1121,558],[743,1223],[585,1906],[604,3527]],
  [[38,-219],[71,-666],[99,-941],[38,-1604],[255,-2005],[834,-2404],[1254,-3072]],
  [[201,143],[743,592],[1276,746],[1756,721],[2246,897],[3072,471]],
  [[-4446,2840],[-3836,3475],[-3019,4098],[-2406,4315],[-1224,4647],[-531,4819],[779,4502],[1602,4205],[2797,4161]],
];
export const avenues = [...arterial,...connectors].map((path,i) => ({path,width:i < 6 ? 31 : i < arterial.length ? 20 : 10}));

// Smooth bends in the canals with centripetal splines, resampled by length.
export const rivers = [
  [[-8192,408],[-7891,624],[-7641,769],[-7479,907],[-7546,1127],[-7782,1361],[-7757,1668],[-7468,1924],[-7232,2244],[-7178,2623],[-7022,2984],[-6648,3233],[-6577,3582],[-6833,3958],[-7020,4142],[-6843,4470],[-6712,4789],[-6491,5120]],
  [[-7486,893],[-7365,750],[-7058,805],[-7011,1096],[-6867,1194],[-6610,1292],[-6638,1529],[-6820,1556],[-6944,1639],[-6910,1887],[-7043,2001],[-7240,2132],[-7232,2244]],
  [[-2489,-3072],[-2554,-2481],[-2691,-2068],[-3014,-1837],[-3351,-1731],[-3674,-1392],[-4005,-1299],[-4182,-838],[-4002,-419],[-3722,-74],[-3759,255],[-4024,547],[-4032,995],[-3861,1167],[-3588,1271],[-3512,1703],[-3264,2001],[-2937,2091],[-2923,2453],[-2745,2612],[-2664,2955],[-2726,3197],[-2550,3685],[-2285,3888],[-2159,4310],[-1800,4650],[-1830,5120]],
].map((v,i) => {
  const curve = new THREE.CatmullRomCurve3(v.map(([x,z]) => new THREE.Vector3(x,0,z)));
  return {width:[49,26,21][i], path:curve.getSpacedPoints(Math.round(curve.getLength()/14)).map(p=>[p.x,p.z])};
});

// The reserve map is shared by the road builders, tree planting and
// property subdivision. Its colour channels become the mipmapped ground
// for the same lots at altitude. No rooftop texture from another city.
export function streetPlan(area=bounds,metres=4) {
  const [west,north,east,south]=area;
  const width=(east-west)/metres, height=(south-north)/metres;
  const mask = new Uint8Array(width*height);
  const ink = new Uint8Array(width*height*4);
  const index = (x,z) => x < west || z < north || x >= east || z >= south ? -1 :
    Math.floor((z-north)/metres)*width + Math.floor((x-west)/metres);
  const read = (x,z) => mask[index(x,z)] ?? 255;
  function paint(i, hex, alpha, block) {
    if (block) mask[i] = block;
    if (hex < 0) return;
    ink[4*i] = hex >> 16;
    ink[4*i+1] = hex >> 8 & 255;
    ink[4*i+2] = hex & 255;
    ink[4*i+3] = alpha;
  }
  function stamp(x,z,l,w,angle,hex,alpha=0,block=0,round=false) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const dx = (l*Math.abs(c)+w*Math.abs(s))*.5;
    const dz = (l*Math.abs(s)+w*Math.abs(c))*.5;
    const x0 = Math.max(0,Math.floor((x-dx-west)/metres)), z0 = Math.max(0,Math.floor((z-dz-north)/metres));
    const x1 = Math.min(width,Math.ceil((x+dx-west)/metres)), z1 = Math.min(height,Math.ceil((z+dz-north)/metres));
    for (let j=z0; j<z1; j++) for (let i=x0; i<x1; i++) {
      const a=west+(i+.5)*metres-x, b=north+(j+.5)*metres-z;
      const u=(a*c-b*s)*2/l, v=(a*s+b*c)*2/w;
      if (round ? u*u+v*v<=1 : Math.abs(u)<=1 && Math.abs(v)<=1)
        paint(j*width+i,hex,alpha,block);
    }
  }
  function open(x,z,l,w,c,s) {
    if (read(x,z)) return false;
    // Sample every six metres along the long edges to keep even the
    // narrowest reserved thoroughfare clear.
    const n = Math.ceil(l/6), m = Math.ceil(w/6);
    for (let i=0; i<=n; i++) for (let j=0; j<=m; j++) {
      const u = l*(i/n-.5), v = w*(j/m-.5);
      if (read(x+c*u+s*v,z-s*u+c*v)) return false;
    }
    return true;
  }
  stamp((east+west)/2,(north+south)/2,east-west,south-north,0,0x586043);
  // Scanline coverage is computed once for large irregular coastal
  // plots. Buildings then use the same inexpensive check as a city lane.
  function contain(points) {
    mask.fill(255);
    const xs=[];
    for(let j=0;j<height;j++) {
      const z=north+(j+.5)*metres;
      xs.length=0;
      for(let i=0,k=points.length-1;i<points.length;k=i++) {
        const a=points[i],b=points[k];
        if ((a[1]>z)!==(b[1]>z)) xs.push(a[0]+(z-a[1])*(b[0]-a[0])/(b[1]-a[1]));
      }
      xs.sort((a,b)=>a-b);
      const edge=x=>Math.min(width,Math.max(0,Math.ceil((x-west)/metres-.5)));
      for(let i=0;i+1<xs.length;i+=2) mask.fill(0,j*width+edge(xs[i]),j*width+edge(xs[i+1]));
    }
  }
  return {stamp,read,open,ink,width,height,area,contain};
}

export function cityFloor(plan, night) {
  const {width,height,area}=plan;
  const [west,north,east,south]=area;
  const box={value:new THREE.Vector4(west,north,east-west,south-north)};
  const map = new THREE.DataTexture(plan.ink,width,height);
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.magFilter = THREE.LinearFilter;
  map.generateMipmaps = true;
  map.anisotropy = 4;
  map.needsUpdate = true;
  function finish(material) {
    const before=material.onBeforeCompile;
    material.customProgramCacheKey=()=>'wf-quezon';
    material.onBeforeCompile=shader=>{
      before(shader);
      shader.uniforms.wfPlan={value:map};
      shader.uniforms.wfPlanBox=box;
      shader.uniforms.wfStreetLight=night;
      const line='varying vec2 wfBlock;\n';
      shader.vertexShader=line+shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nwfBlock=position.xz;');
      shader.fragmentShader=line+'uniform sampler2D wfPlan; uniform float wfStreetLight; uniform vec4 wfPlanBox;\n'+
        shader.fragmentShader.replace('/*wf-site-finish*/',`
          vec4 plot = texture2D(wfPlan,(wfBlock-wfPlanBox.xy)/wfPlanBox.zw);
          float canopy = smoothstep(.013,.093,plot.g-plot.r);
          float sheet = smoothstep(.23,.99,plot.a);
          float streetGrain = .51 + .31*n1.b + .32*n2.g + .21*n3.r + .16*n4.a;
          vec3 base = pow(plot.rgb,vec3(2.18)) * streetGrain;
          vec2 ends = min(wfBlock-wfPlanBox.xy, wfPlanBox.xy+wfPlanBox.zw-wfBlock);
          float transition = smoothstep(0.,911.,min(ends.x,ends.y) + 363.*(n4.b-.4));
          vec3 cityTint = mix(vec3(.922,.924,.932),vec3(1.13,1.034,1.),n4.a);
          base *= mix(vec3(.99,.99,1.),cityTint,transition);
          col = mix(base, col, canopy * .67);
          lumpy = mix(.06,.87,canopy);
          radar = mix(.17,.92,sheet);
          heat = mix(.54,.81,sheet) - .12*canopy;
          float lamps = smoothstep(.58,.96,n2.g) * (.12+.88*sheet);
          col += vec3(.52,.31,.153)*wfStreetLight*lamps;
        `);
    };
  }
  return {finish,dispose:()=>map.dispose()};
}
