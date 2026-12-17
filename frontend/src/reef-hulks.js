// Stranded civilian hulls. The list is applied to the entire structure,
// so the sill of a missing door, ribs inside the hold and a remaining
// section of rail all follow the same deck down into the water.
import * as THREE from 'three';
import {kitMesh, tone} from './target-core.js';
import {yard, shade} from './target-shipyard.js';
import {hash} from './target-works.js';
import {deckLight, hullFinish} from './hull-finish.js';
import {compactKit} from './coastal-batches.js';

const oxide = tone(0x86452a,.88,.55), scale = tone(0x48291e,.85,.55);
const salt = tone(0xb49579,.85,.55), pitch = tone(0x231f1b,.85,.55);
const rail = tone(0xa26642,.85,.55), seams = tone(0x593e2f,.85,.55);
const cream = tone(0xc2baa2,.85,.55), amber = tone(0x9d5733,.85,.55);

function skeleton(m,l,b,paint) {
  const n = Math.ceil(l*.72);
  function frame(j) {
    const t = j/n, x = l*(t-.5);
    const forward = Math.max(0,(t-.69)/.31), aft = Math.max(0,1-t/.18);
    const half = b*.5*Math.max(.028,1-.38*aft*aft-.976*forward**1.64);
    const deck = 1.46 + .48*aft*aft + 1.08*forward**2;
    const waist = Math.max(.06,half-.38);
    const cross = s => [
      [x-.65*forward+.4*aft,-1.5,s*half*.56],
      [x-.34*forward+.3*aft,-.64,s*half*.88],
      [x-.19*forward,.12,s*half*.984],
      [x,deck,s*half], [x,deck,s*waist],
    ];
    return {x,deck,half,port:cross(-1),starboard:cross(1)};
  }
  const frames = Array.from({length:n+1},(_,i) => frame(i));
  for (let i = 0; i < n; i++) {
    const a = frames[i], c = frames[i+1];
    const centre = [(a.x+c.x)*.5,0,0];
    const open = a.x > -.17*l && c.x < .29*l;
    const parts = [scale,seams,paint,rail];
    for (const side of ['port','starboard']) {
      const p = a[side], q = c[side];
      const k = i + (side === 'port' ? 17 : 1);
      for (let j = 0; j < 4; j++) {
        const tint = shade(parts[j],.73+.45*hash(k,j));
        if (j === 2 && open && hash(k,6) < .21) {
          // The edge of a torn sheet above the bilge.
          const f = [p[2][0]+.29,.63+.61*hash(k,3),p[2][2]*.96];
          m.face(tint,[p[2],q[2],f],centre);
          m.face(tint,[q[2],q[3],f],centre);
        } else m.face(tint,[p[j],q[j],q[j+1],p[j+1]],centre);
      }
      const s = side === 'port' ? -1 : 1;
      const collapse = open && hash(k,37)<.39;
      const base = p[4], next = q[4], h = collapse ? -.45 : .64+.32*hash(k,8);
      const tip = [base[0]+(collapse ? .63 : .03),base[1]+h,base[2]-s*(collapse ? .81 : .03)];
      m.tube(base,tip,.044,rail,5);
      if (!collapse && hash(k,11)>.24) {
        const end = [next[0],next[1]+.77,next[2]];
        m.tube(tip,end,.043,amber,5);
        if (hash(k,1)>.36) m.tube([tip[0],tip[1]-.37,tip[2]],[end[0],end[1]-.37,end[2]],.027,seams,4);
      }
      if (!open) continue;
      const rib = [a.x,-.55,base[2]*.86];
      m.tube(rib,base,.113,seams,6);
      m.tube([a.x,-.55,0],rib,.084,scale,5);
      m.tube([a.x,-.04,base[2]*.98],[c.x,-.04,next[2]*.98],.066,oxide,5);
    }
    m.face(pitch,[a.port[0],c.port[0],c.starboard[0],a.starboard[0]],[a.x,-2,0]);
    if (!open || hash(i,l)<.26) {
      m.face(hash(i,73)>.35 ? seams : oxide,[a.port[4],c.port[4],c.starboard[4],a.starboard[4]],centre);
    } else {
      // Broken hatch battens, alternating surviving beams and open bays.
      if (i%3) m.tube(a.port[4],a.starboard[4],.12,rail,5);
      if (hash(i,3)<.68) {
        const z = b*(hash(i,41)-.5)*.43;
        const p = a.port[4], q = c.port[4];
        m.face(oxide,[p,q,[q[0],.34,z-.37],[p[0],.13,z]],centre);
      }
    }
  }
  for (const a of [frames[0],frames.at(-1)]) {
    for (let j = 0; j < 3; j++)
      m.face(oxide,[a.port[j],a.port[j+1],a.starboard[j+1],a.starboard[j]],[0,0,0]);
  }
}

function deckhouse(m,l,b,paint) {
  const x = -l*.31, width = b*.61, length = l*.19;
  const long = l > 50, h = long ? 2.2 : 1.6;
  const roof = 1.46+h, top = roof+1.66;
  m.house(x-length/2,x+length/2,width/2,1.45,h,paint,{cut:.32,top:scale});
  for (const s of [-1,1]) {
    const z = s*(width*.5+.02);
    for (let j = -1; j <= 1; j++) {
      const u = x+j*length*.23;
      if (j === 1) {
        m.box(u,z,.79,.08,h*.81,pitch,1.47);
        m.box(u-.44,z+s*.28,.62,.07,h*.78,oxide,1.55,s*1.31);
      } else {
        m.box(u,z,.68,.08,.48,scale,roof-.76);
        m.box(u,z+s*.022,.56,.085,.39,pitch,roof-.72);
        m.box(u,z+s*.073,.74,.13,.07,rail,roof-.81);
      }
    }
    const aft = x-.36*length;
    for (const r of [-1,1]) m.post(aft+.21*r,z+s*.19,.037,h+.31,seams,1.5,5);
    for (let j = 0; j < h/.32; j++) m.box(aft,z+s*.19,.46,.045,.036,salt,1.63+j*.32);
  }
  // Window frames remain around an empty wheelhouse. Part of the roof
  // has fallen inward on the short boat.
  const a = x-length*.26, c = x+length*.38, half = width*.43;
  const lip = top-1.14;
  m.box((a+c)/2,0,c-a,half*2,.48,amber,roof);
  for (const side of [-1,1]) {
    const upper = [c,top,side*half];
    if (side > 0) for (let i = 0; i <= 5; i++) {
      const z = (i/5-.5)*2*half;
      if (i<5 && hash(i,l)>.79) continue;
      m.tube([c,lip,z],[c+.11,top,z],.054,scale,4);
      m.tube([a,lip,z],[a,top,z],.054,rail,4);
    }
    for (let j = 0; j < 5; j++) {
      const u = a+(c-a)*j/5;
      m.tube([u,lip,side*half],[u,top,side*half],.057,scale,4);
    }
    m.tube([a,top,side*half],upper,.078,amber,5);
    m.tube([a,lip,side*half],[c,lip,side*half],.082,salt,5);
    if (side > 0) m.tube([a,top,side*half],[a,top,-side*half],.074,scale,5);
    if (side > 0) m.tube(upper,[c,top,-side*half],.074,scale,5);
  }
  for (let i = 0; i < 5; i++) {
    const u = a+(i+.5)*(c-a)/5;
    if (i === 1 && !long) continue;
    m.box(u,0,(c-a)/5-.028,half*2+.46,.14,i%2 ? amber : scale,top,0);
  }
  m.post(x-.36*length,0,.35,1.57,oxide,roof,10);
  m.post(x-.36*length,0,.385,.14,pitch,roof+1.49,10);
}

function fittings(m,l,b) {
  // Old cargo derrick, flattened tackle and a coil of line forward.
  const x = .104*l, p = [x,1.21,.26], q = [x-.65,8.74,.91];
  m.tube([x,-.91,.26],p,.28,scale,8);
  m.tube([x,1.28,-b*.48],[x,1.28,b*.48],.17,oxide,6);
  m.tube(p,q,.21,oxide,10,.11);
  m.tube([x-.5,7.2,-.68],[x-.5,7.2,2.17],.084,scale,6);
  const eye = [l*.31,2.1,-b*.23];
  m.tube([x,1.97,.31],eye,.134,amber,8,.095);
  for (const end of [eye,[-.2*l,1.9,-b*.25],[.29*l,1.65,b*.3]]) {
    if (end !== eye) m.post(end[0],end[2],.113,end[1]-1.28,oxide,1.28);
    let prev = q;
    for (let i = 1; i <= 10; i++) {
      const t = i/10;
      const next = end.map((v,j) => q[j]+(v-q[j])*t-(j === 1 ? 3.57*t*(1-t) : 0));
      m.tube(prev,next,.017,pitch,4); prev = next;
    }
  }
  for (const s of [-1,1]) {
    const u = l*.36, z = b*.176*s;
    m.box(u,z,.93,.46,.13,oxide,1.61);
    for (const d of [-.26,.26]) {
      m.post(u+d,z,.126,.42,seams,1.71);
      m.post(u+d,z,.153,.076,rail,2.1);
    }
  }
  m.post(l*.37,0,.54,.48,scale,1.61,12);
  for (let i = 0; i < 5; i++) m.post(l*.37,0,.57-.012*i,.041,i%2 ? amber : oxide,1.93+i*.042,12);
}

let weather;
function coating() {
  if (weather) return weather;
  const base = hullFinish();
  weather = base.clone();
  weather.defaultAttributeValues = base.defaultAttributeValues;
  weather.side = THREE.DoubleSide;
  weather.onBeforeCompile = shader => {
    base.onBeforeCompile(shader);
    shader.fragmentShader = shader.fragmentShader.replace('#include <metalnessmap_fragment>', `
      #include <metalnessmap_fragment>
      if (wfSensor < .5) {
        vec2 paintArea = wfShip.xz + vec2(.085,.533)*wfShip.y;
        vec4 spot = texture2D(wfSalt,paintArea/82.);
        vec4 peel = texture2D(wfSalt,paintArea/vec2(21.,36.));
        vec4 rust = texture2D(wfSalt,vec2(wfShip.x + .63*wfShip.z,wfShip.y)/vec2(53.,373.));
        float streak = smoothstep(.34,.76,.36*spot.g+.48*rust.a+.16*peel.b);
        float scale = smoothstep(.48,.77,.47*peel.b+.27*spot.a+.26*rust.r);
        float tide = 1. - smoothstep(.27,.99,wfShip.y+.21*spot.r);
        vec3 roux = mix(vec3(.056,.021,.011),vec3(.329,.103,.026),streak);
        diffuseColor.rgb *= .62+.34*spot.r+.29*peel.a;
        diffuseColor.rgb = mix(diffuseColor.rgb,roux*wfOpenSky,.71*scale);
        diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.04,.051,.031),tide*.47);
        roughnessFactor = .98;
      }`);
  };
  weather.customProgramCacheKey = () => 'wf-reef-hulk';
  return weather;
}

export function strandedHull(length,beam,list) {
  const m = yard(), paint = length > 50 ? oxide : length > 40 ? seams : amber;
  skeleton(m,length,beam,paint);
  deckhouse(m,length,beam,length > 40 ? salt : cream);
  fittings(m,length,beam);
  const shell = m.geometry();
  shell.rotateX(list);
  shell.translate(0,.9,0);
  const geometry = compactKit(deckLight(shell,length,beam+6));
  geometry.userData.shared = false;
  const mesh = kitMesh(geometry);
  mesh.material = coating();
  mesh.name = 'stranded hull';
  return mesh;
}
