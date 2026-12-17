// Vegetation grows from the same mask that colours the ground. At
// long range the pattern of thickets, clearings and beach therefore
// remains even when individual branch clusters have disappeared.
import * as THREE from 'three';
import {inside, beachDistance} from './land-outlines.js';
import {noise} from './island-relief.js';

const limit = x => Math.max(0,Math.min(1,x));
const smooth = (a,b,x) => { const v=limit((x-a)/(b-a)); return v*v*(3-2*v); };

const forest = [
  [-65,-141],[-59,-154],[-3,-149],[11,-153],[39,-142],[67,-129],
  [82,-105],[89,-73],[99,-53],[99,18],[85,38],[100,55],[86,83],
  [54,68],[37,49],[6,39],[-21,16],[-39,-6],[-47,-33],[-51,-73],[-55,-88],[-60,-91],[-55,-108],[-64,-123],
];
const glade = [
  [-30,-112],[-6,-127],[20,-116],[34,-98],[37,-84],[62,-61],
  [64,-39],[35,-47],[14,-64],[-5,-56],[-28,-70],[-32,-90],
];
const compound = [
  [19,10],[38,1],[97,-14],[94,18],[71,33],[31,40],[12,34],
];
const plateau = [
  [-260,147],[-242,117],[-212,78],[-162,39],[-144,23],[-80,-21],[-5,-82],
  [77,-131],[185,-167],[237,-191],[267,-189],[284,-173],[266,-130],
  [224,-79],[185,-44],[171,-19],[134,21],[74,50],[17,94],[-45,131],
  [-89,144],[-141,164],[-211,199],[-246,185],
];
const clearing = [
  [24,-90],[75,-108],[92,-142],[120,-122],[151,-118],[155,-85],
  [176,-51],[136,-12],[89,-8],[72,-39],[75,-67],[57,-71],
];
const toClearing = beachDistance(clearing,24);
const orchard = [
  [-178,-94],[-100,-10],[-85,-36],[-4,-128],[62,-179],[98,-214],
  [182,-205],[229,-177],[243,-148],[204,-64],[118,59],[57,119],
  [34,172],[15,233],[-46,250],[-107,224],[-134,159],[-167,59],[-188,-41],
];

function vegetation(kind,x,z,d) {
  const bloom = noise(x,z,31), hummock = noise(z,x,13);
  const u = x+6.31*noise(x,z,16)+3*noise(x,z,7), v = z+6.3*noise(z,x,19);
  if (kind === 'grove') {
    const border = smooth(8,16,d);
    const insideGrove = inside(forest,u,v), work = inside(compound,u,v);
    const open = inside(glade,u,v);
    const tail = 1-smooth(16,41,Math.hypot((u-79)*1.5,v-86));
    const lane = smooth(1.1,6.4,Math.abs(x+46+2.1*bloom)+Math.max(0,v+99));
    const growth = !insideGrove ? tail*(.12+.29*bloom) :
      work ? .25+.38*hummock : open ? .072+.16*bloom : .94+.37*hummock+.12*bloom;
    const turf = insideGrove ? (work ? .24 : open ? 1 : .84) : tail*.23;
    return [growth*border*lane,turf*border*(.14+.86*lane),work ? .87 : 0];
  }
  if (kind === 'cay') {
    const green = inside(plateau,u,v);
    const a = u+9*bloom+14*hummock, b = v+15*noise(z,x,11);
    const cut = inside(clearing,a,b);
    const plaza = Math.hypot((x-95)*1.52,z+70);
    const footway = 1-smooth(13,33,plaza);
    const dust = smooth(-22,14,toClearing(a,b)*(cut ? 1 : -1));
    const soil = Math.max(footway,.89*dust+.21*hummock+.16*bloom);
    const rim = 1-smooth(12,48,d);
    const natural = smooth(7,21,d)*(.94+.34*bloom+.2*hummock);
    const depth = smooth(-.23,.39,bloom+.62*hummock);
    const bush = .013+.092*depth+rim*.57;
    const growth = green ? natural*(1-.95*soil) : 0;
    return [growth*(bush+.65*dust),growth,green ? soil : soil*.46];
  }
  const tip = x< -46 && z< -148;
  const border = tip ? smooth(1.1,13,d) : smooth(3.4,22,d);
  const town = inside(orchard,u,v);
  const low = tip ? .244+.67*bloom+.34*hummock : .089+.37*hummock;
  const light = town ? .61+.56*bloom+.38*hummock : low;
  return [light*border, (town ? .79 : tip ? .45 : .33)*border, (town ? .63 : .82)-.4*light];
}

const ground = /* glsl */ `
  if (wfSensor < .5 && flatness > .27) {
    // Local metre coordinates hold the growth boundary still when an
    // adjacent frame becomes the tangent point of the world.
    vec2 patchXY = wfAtollUV + ((n2.rg-.5)*3.27 + (n1.ba-.5)*1.48)*wfAtollScale;
    vec4 region = texture2D(wfAtoll,patchXY);
    vec4 shell = wfGrain(wp*.86+n2.br*1.2);
    vec4 stems = wfGrain(wp*3.4+shell.rb*.68);
    float soil = smoothstep(.13,.82,region.g+.25*(shell.g-.5));
    float shadow = smoothstep(.03,.95,region.r+.26*(n1.b-.5));
    float rub = smoothstep(.15,.86,region.b+.22*(n2.r-.5));
    float inland = region.a*38.;
    float weeds = smoothstep(.28,.82,.45*n3.b+.28*n2.g+.21*shell.r+.06*stems.g);
    float shoots = smoothstep(.33,.7,.34*n2.b+.36*shell.g+.3*stems.b);
    float fineShade = 1.-smoothstep(.37,2.1,wfPixel);
    float needles = mix(.5,stems.r,fineShade);
    vec3 turf = mix(vec3(.023,.091,.034),vec3(.141,.203,.059),weeds);
    turf = mix(turf,vec3(.009,.059,.025),shadow*.82);
    turf *= (.64+.67*shoots)*(.78+.44*needles)*(.84+.32*n3.a);
    vec3 dusty = mix(vec3(.219,.167,.13),vec3(.477,.421,.369),.38*shell.b+.62*n2.g);
    float crumbs = smoothstep(.64,.9,.56*shell.b+.27*n1.a+.17*stems.r);
    dusty *= (.82+.38*n1.r)*(1.-.31*crumbs);
    // Narrow combed lines in the sand, shell fragments and a wrack
    // line above the reach of the animated swash.
    vec3 strand = mix(vec3(.565,.467,.345),vec3(.84,.745,.638),.68*n2.b+.32*n3.g);
    float track = mix(inland,(1.-shoreV.x)*11.5,smoothstep(.03,.15,shoreV.x));
    track += .34*(shell.r-.5)+.53*(n2.b-.5);
    float ridge = sin(track*2.84+n3.r*2.17);
    float wrack = 1.-smoothstep(.09,.81,abs(track-6.51-.42*n1.r));
    float contour = 1.-smoothstep(.09,.82,abs(track-10.39-n2.r));
    float fragments = smoothstep(.66,.88,.48*stems.g+.29*shell.g+.23*n1.r);
    float terrace = 1.-smoothstep(.09,1.83,abs(inland-17.52-2.42*(n3.b-.5)));
    float flats = smoothstep(1.,7.,track);
    strand *= mix(vec3(.67,.72,.79),vec3(1.),flats);
    strand *= (.923+.152*needles+.056*ridge*fineShade)*(1.-.61*fragments*fineShade);
    strand *= 1.-.62*wrack*shoots-.28*contour*weeds-.18*terrace*shoots;
    vec3 soilColour = mix(strand,dusty,rub);
    col = mix(col,mix(soilColour,turf,soil),.71+.28*soil);
  }
`;

// One low-resolution RGBA field per cay, read back for tree centres.
// The values are map cover, not names or categories of objects.
export function bankCover(kind,outline,offset=[0,0]) {
  const [ox,oz] = offset, n = 256, margin = 5;
  const local = outline.map(([x,z]) => [x-ox,z-oz]);
  const left = Math.floor(Math.min(...local.map(p=>p[0])))-margin;
  const top = Math.floor(Math.min(...local.map(p=>p[1])))-margin;
  const width = Math.ceil(Math.max(...local.map(p=>p[0])))-left+margin;
  const height = Math.ceil(Math.max(...local.map(p=>p[1])))-top+margin;
  const distance = beachDistance(local,38);
  let data;
  function map() {
    if (data) return data;
    data = new Uint8Array(n*n*4);
    for (let j=0;j<n;j++) for (let i=0;i<n;i++) {
      const x = left+width*(i+.5)/n, z = top+height*(j+.5)/n;
      if (!inside(local,x,z)) continue;
      const d = distance(x,z), k = (j*n+i)*4;
      const [a,b,c] = vegetation(kind,x,z,d);
      data[k] = 255*limit(a);
      data[k+1] = 255*limit(b);
      data[k+2] = 255*limit(c);
      data[k+3] = 255*limit(d/38);
    }
    return data;
  }
  function at(x,z) {
    const i = Math.floor((x-left)*n/width), j = Math.floor((z-top)*n/height);
    if (i<0 || j<0 || i>=n || j>=n || !inside(local,x,z)) return null;
    const k = (j*n+i)*4, p = map();
    return {canopy:p[k]/255,turf:p[k+1]/255,soil:p[k+2]/255,shore:distance(x,z)};
  }
  function finish(material) {
    const texture = new THREE.DataTexture(map(),n,n,THREE.RGBAFormat);
    texture.magFilter = THREE.LinearFilter;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.needsUpdate = texture.generateMipmaps = true;
    material.addEventListener('dispose',() => texture.dispose());
    const compile = material.onBeforeCompile;
    material.customProgramCacheKey = () => 'wf-island-cover';
    material.onBeforeCompile = shader => {
      compile(shader);
      shader.uniforms.wfAtoll = {value:texture};
      shader.uniforms.wfAtollScale = {value:new THREE.Vector2(1/width,1/height)};
      shader.uniforms.wfAtollOrigin = {value:new THREE.Vector2(left+ox,top+oz)};
      shader.vertexShader = 'uniform vec2 wfAtollOrigin, wfAtollScale; varying vec2 wfAtollUV;\n' +
        shader.vertexShader.replace('#include <begin_vertex>',
          '#include <begin_vertex>\nwfAtollUV = (position.xz-wfAtollOrigin)*wfAtollScale;');
      shader.fragmentShader = 'uniform sampler2D wfAtoll; uniform vec2 wfAtollScale; varying vec2 wfAtollUV;\n' +
        shader.fragmentShader.replace('/*wf-world-country*/',ground);
    };
  }
  return {kind,at,finish,left,top,width,height,offset};
}

// Broken sandstone and the darker wet band at the foot of a breakwater.
// Small tiles of broken stone interrupt the broad concrete foundations.
export function rubbleFinish(material) {
  const compile=material.onBeforeCompile;
  material.customProgramCacheKey=()=>'wf-shingle';
  material.onBeforeCompile=shader=>{
    compile(shader);
    shader.fragmentShader=shader.fragmentShader.replace('/*wf-site-finish*/',`
      if (wfSensor<.5) {
        vec2 slip=wp+height*vec2(.47,-.42);
        vec4 fault=wfGrain(slip*.83+1.04*n2.bg);
        vec4 chips=wfGrain(slip*2.15+.93*fault.ba);
        vec2 grit=abs(vec2(fault.r-.53,fault.g-.46));
        float seams=1.-smoothstep(.019,.086,min(grit.x,grit.y));
        float farRock=smoothstep(.24,1.34,wfPixel);
        float fleck=step(.66,chips.g)*smoothstep(.45,.76,chips.a);
        vec3 blocks=mix(vec3(.064,.058,.056),vec3(.312,.283,.242),.42*n1.g+.58*fault.a);
        blocks*=.76+.44*chips.r+.41*fleck;
        blocks*=1.-.38*seams;
        blocks*=mix(vec3(.41,.49,.47),vec3(1.),smoothstep(.34,1.23,height+.29*fault.b));
        col=mix(blocks,mix(col,blocks,.52),farRock);
      }`);
  };
}
