// The outwash fan and valley sides use the same local metre grid.
// Each valley faces a slightly different direction, following the bends.
import * as THREE from 'three';
import {east,north,south,plain} from './ilocos-coast.js';
import {islandRelief,noise} from './island-relief.js';
import {channelSurface,ravine} from './ilocos-stream.js';
import {passes} from './ilocos-town.js';
import {hash} from './target-works.js';

const smooth=THREE.MathUtils.smoothstep;
const mix=THREE.MathUtils.lerp;

// A strip of folded foothills. Long spurs run off the crest, split at
// their foot and expose bands of pale stone at the heads of the gullies.
export function ranges(x,z,a,b) {
  const bound = Math.min(east-x,south-z,z-north);
  if (x<2730 || bound<1) return -18;
  const broad=noise(x+4510,z,1543);
  const spine=6290+324*Math.sin(z/813)+.13*z+215*broad;
  const u=x-spine;
  const flank=1. - Math.abs(u)/(u<0?2010:1670);
  const shift=352*noise(x+1524,z,893)+72*noise(z,x-203,295);
  const along=z+shift+.22*Math.abs(u);
  const hollow=Math.abs(Math.sin(along/253+.73*Math.sin(along/446)));
  const notch=Math.abs(Math.sin(along/75+.51*Math.cos(u/238)));
  const rib=.36*Math.abs(u)*(.51+.38*Math.sin(z/1790))*(hollow+.48*notch);
  const divide=smooth(z,-3030,-1011)*(1.-smooth(z,5120,7290));
  const crest=(504+108*Math.cos(z/1120)+33*Math.sin(z/345)+91*broad);
  const ridge=divide*(Math.max(0,flank)*crest-rib);
  // The transverse range around the gravel bends above the lowland.
  // Warp nested ridges instead of adding the same noise to every face.
  const p=x-188*a+412*broad, q=z+521*noise(z,-x,1300);
  const canyon=Math.abs(noise(p,q,1360));
  const branch=Math.abs(noise(q,-p,526));
  const fold=Math.abs(noise(x,z,208));
  const v=(1.-1.39*canyon-.64*branch-.35*fold);
  const rise=smooth(x+234*b,6721,9468);
  const bed=rise*(572*v+163*a+146*noise(p,q,2210)+89*b);
  const cross=smooth(-z+441*broad,3010,6169)*smooth(x+276*a,2740,5502);
  const head=cross*(397*v+174*broad+61*a);
  const foot=Math.max(ridge,bed,head);
  const grain=(a*.8+b*.4+noise(z,-x,93)*.18)*63*smooth(foot,11,161);
  return mix(-16,foot+grain,smooth(bound,51,1580));
}

export function mountains(ctx) {
  const {group,woods}=ctx;
  const model = islandRelief(plain,{step:28,base:2.16,clear:[],roads:passes,scale:.94,height:ranges});
  model.name='Ilocos folds';
  const geometry=model.geometry, {position:p,normal,color}=geometry.attributes;
  // Exclude the actual valley floor. Its irrigated land, gravel and
  // hamlets are separate surfaces, not flat faces below every mesh.
  const inset=ravine(geometry);
  const index=geometry.index.array;
  let count=0;
  for (let j=0;j<index.length;j+=3) {
    const i=index[j], r=index[j+1], s=index[j+2];
    if (Math.max(p.getY(i),p.getY(r),p.getY(s))<3.01) continue;
    index[count++]=i; index[count++]=r; index[count++]=s;
  }
  geometry.setIndex(new THREE.BufferAttribute(index.slice(0,count),1));
  for (let i=0;i<p.count;i++) {
    const x=p.getX(i), z=p.getZ(i), h=p.getY(i);
    if (h<2.9) continue;
    const dry=smooth(normal.getX(i)*.48+noise(x,z,370)+.46*noise(z,x,180),.057,.74);
    const cover=smooth(h,3.1,45);
    const bright= .86+.21*noise(x,z,420)+.17*noise(z,x,163);
    const taper=smooth(normal.getY(i),.28,.74);
    const shade=(1.-.82*dry)*taper;
    const bare=.128+.049*hash(i,934);
    color.setXYZ(i,
      mix(color.getX(i),mix(bare,.023,shade)*bright,cover),
      mix(color.getY(i),mix(.127,.082,shade)*bright,cover),
      mix(color.getZ(i),mix(.067,.029,shade)*bright,cover));
  }
  group.add(model);
  channelSurface(ctx);
  // Four points of a roof can straddle a whole grid cell. Reserve
  // a full cell around the actual triangles where the hills first rise.
  const stride=739, occupied=new Uint8Array(stride*570);
  const tile=(x,z)=>Math.floor((x+3962)/28)+stride*Math.floor((z+7515)/28);
  for (let i=0;i<p.count;i++) if (p.getY(i)>3.01) {
    const at=tile(p.getX(i),p.getZ(i));
    for (let r=-1;r<=1;r++) for (let c=-1;c<=1;c++) occupied[at+r*stride+c]=1;
  }
  ctx.flat=(x,z)=>!occupied[tile(x,z)];
  // Sample within triangles, using the true floor height. Small blocks
  // let the camera discard hills behind it independently at close range.
  for (let j=0;j<count;j+=3) {
    const i=index[j], r=index[j+1], s=index[j+2];
    if (inset[i]<135 || p.getY(i)<7 || normal.getY(i)<.68 || hash(i,j)>.4) continue;
    const x=p.getX(i), z=p.getZ(i);
    const stand=.74*noise(x,z,328)+.55*noise(z,x,130)+.32*noise(-x,z,65);
    if (stand<.017 || color.getX(i)>.12) continue;
    const n=stand>.245?5:2;
    for (let k=0;k<n;k++) {
      const u=Math.sqrt(hash(j,137+k)), v=hash(i,491+k);
      const get=f=>(1-u)*p[f](i)+u*((1-v)*p[f](r)+v*p[f](s));
      const size=5.1+7.8*hash(j,931+k);
      const px=get('getX'), pz=get('getZ'), y=get('getY');
      if (y>4.6 && group.userData.ground.chart.at(px,pz).shore< -2) woods.push([px,y-.24*size,pz,size]);
    }
  }
}

function finish(material,key,colour) {
  const before=material.onBeforeCompile;
  material.customProgramCacheKey=()=>key;
  material.onBeforeCompile=source=>{
    before(source);
    const line='varying vec2 fanPoint;\n';
    source.vertexShader=line+source.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nfanPoint = position.xz;');
    source.fragmentShader=line+source.fragmentShader.replace('/*wf-site-finish*/',colour);
  };
}

export function farmlands(material) {
  finish(material,'wf-outwash',`
    vec2 p = fanPoint;
    float lower = 1.-smoothstep(3470.,5610.,p.x+480.*(n4.g-.5));
    // The parcel plan curves with the valley wall. Long beds and short,
    // waterlogged holdings form clusters with common access tracks.
    vec2 reach = vec2(p.x+.14*p.y,p.y-.08*p.x);
    vec2 lot = (reach+128.*(n4.ar-.5)+13.*(n3.gb-.5))/vec2(628.,491.);
    vec4 sector = texture2D(wfGrainMap,(floor(lot)+.5)/256.,-9.);
    float a = -.24+.6*(sector.r-.5);
    vec2 row = mat2(cos(a),sin(a),-sin(a),cos(a))*reach;
    vec2 cell = vec2(65.+87.*sector.g,24.+26.*sector.b);
    vec2 meter = (row+31.*(n4.ar-.5)+5.*(n3.gb-.5))/cell;
    meter.x += .36*floor(meter.y);
    vec4 plot = texture2D(wfGrainMap,(floor(meter)+.5)/256.,-8.);
    vec2 edge = (.5-abs(fract(meter)-.5))*cell;
    vec2 margin = (.5-abs(fract(lot)-.5))*vec2(628.,491.);
    float stripe = sin(row.y*3.17+plot.r*10.)*(1.-smoothstep(.13,1.3,wfPixel));
    vec3 soil = mix(vec3(.038,.083,.024),vec3(.286,.199,.104),
      smoothstep(.26,.7,.74*plot.a+.26*sector.g));
    soil = mix(soil,vec3(.112,.143,.118),smoothstep(.75,.98,plot.r));
    soil *= .57+.22*n2.g+.27*n3.b+.22*plot.b+.11*n1.b+.09*stripe;
    float hedgerow = 1.-smoothstep(.5,1.5+wfPixel,min(edge.x,edge.y));
    soil = mix(soil,vec3(.055,.067,.026),hedgerow*(1.-smoothstep(1.,9.,wfPixel)));
    float path = 1.-smoothstep(.3,2.3+wfPixel,min(margin.x,margin.y));
    soil = mix(soil,vec3(.239,.191,.132),.56*path*(1.-smoothstep(3.,20.,wfPixel)));
    float grove = smoothstep(.46,.78,.26*n3.a+.54*n4.g+.2*plot.r);
    float wet = smoothstep(.29,.66,shoreV.x+.34*(n2.g-.5));
    float border = min(14700.-p.x,min(p.y+7450.,7720.-p.y));
    float openField = mix(.1,.91,lower)*smoothstep(40.,640.,border);
    col = mix(col,soil,openField*(1.-.93*grove)*(1.-wet));
    vec3 gravel = mix(vec3(.171,.134,.085),vec3(.518,.449,.343),n3.r);
    col = mix(col,gravel*(.57+.33*n2.b+.42*n1.r),.79*wet);
  `);
}

export function gravel(material) {
  finish(material,'wf-river-bed',`
    vec2 p = fanPoint;
    // Layers of silt and cobbles left as high water receded. Change
    // the strand direction downstream of the main bend in the gorge.
    float angle = -.21+smoothstep(9000.,11000.,p.x)*1.49;
    vec2 uv = mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*p;
    vec2 wash = vec2(uv.x,uv.y-47.*n4.b-18.*n3.g-3.*n2.r);
    vec4 flow = wfGrain(wash/vec2(246.,19.));
    vec4 streak = wfGrain(wash/vec2(121.,6.));
    float shoal = smoothstep(.16,.71,.23*flow.r+.15*streak.g+.42*n3.b+.2*n2.a);
    vec3 silt = mix(vec3(.191,.173,.121),vec3(.482,.415,.306),shoal);
    float tuft = smoothstep(.53,.77,.43*n4.r+.25*n2.a+.32*flow.a);
    silt = mix(silt,vec3(.046,.083,.027),tuft*(1.-smoothstep(.2,.47,shoreV.x)));
    silt *= .58+.34*n1.a+.29*n2.g+.2*flow.r;
    col = mix(col,silt,.95)*(1.-.53*smoothstep(.48,.98,shoreV.x));
  `);
}
