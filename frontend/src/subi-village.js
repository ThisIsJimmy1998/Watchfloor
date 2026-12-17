// The two settlements have quite different scales. The northern head
// is arranged around small courtyards and a running track. Beyond the
// depot, access lanes give way to the southern strip of market gardens.
import * as THREE from 'three';
import {paintMaterial} from './target-core.js';
import {draft, P, paint, hash} from './target-works.js';
import {weatheredWorks} from './surface-finish.js';
import {fieldLeaves} from './field-leaves.js';
import {woodland, detailedTreeMesh} from './airfield-foliage.js';
import {addBlocks} from './airfield-blocks.js';
import {random} from './target-ground.js';
import {ground} from './subi-coast.js';
import {parcels} from './subi-surfaces.js';
import {avenue, finishAvenues} from './subi-avenues.js';
import {residence,kiosk} from './subi-houses.js';
import {depot,market,southernEdge,servicePaths} from './subi-outskirts.js';
import {serviceHall, helipad, signalTower, radome, works, solarBank, waterTower} from './scenic-props.js';

const halfPi = Math.PI/2, cream = paint(0xe2decb), chalk = paint(0xdddac2, P.lawn);
const pasture = [0x48683b, 0x597448, 0x45673d, 0x72824e, 0x6e8151, 0x677751].map(color => ({...P.lawn,color}));
const slate = [P.roofGrey, P.roofBlue, P.roofDark, P.fresh, P.roofFlat];

// The courtyard blocks repeat a small family of halls and panel racks.
// Bake one mesh per storey count. Project the entrance lights through
// the same transform, including a rotated court and its lot dimensions.
function repeatBuildings(group, lights) {
  const templates = new Map();
  const scale = new THREE.Vector3(), at = new THREE.Vector3();
  function add(key, shape, options, d, x, z, {length, width, yaw = 0, y = 0, seed}) {
    if (!templates.has(key)) {
      const bulbs = [];
      const block = draft({lights: {bulb: (...args) => bulbs.push(args)}});
      shape(block, 0, 0, options);
      const geometry = block.kit.geometry();
      geometry.userData.shared = false;
      templates.set(key, {geometry, bulbs, sites: []});
    }
    const {sites, bulbs} = templates.get(key);
    const [u,v] = d.where(x,z), [a,b] = d.where(x + Math.cos(yaw), z - Math.sin(yaw));
    const m = new THREE.Matrix4().makeRotationY(Math.atan2(v-b,a-u));
    m.scale(scale.set(length/options.length,1,width/options.width)).setPosition(u,y,v);
    sites.push({m, seed});
    for (const [lx,lz,kind,size,h] of bulbs) {
      at.set(lx,h,lz).applyMatrix4(m);
      lights.bulb(at.x,at.z,kind,size,at.y);
    }
  }
  function hall(d,x,z,spec) {
    const {floors} = spec;
    if (floors === 1 || floors === 4) {
      residence(d,x,z,spec.length,spec.width,floors,{yaw:spec.yaw,seed:spec.seed,roof:P.roofFlat});
      return;
    }
    add('court ' + floors,serviceHall,{length:68,width:22,floors,seed:floors*151+21},d,x,z,spec);
  }
  function panels(d,x,z,spec) {
    // A large array is six copies of the small rack. Its cells and
    // braces stay the same size on the rooftops and out in the yards.
    const {length,width,seed} = spec;
    const nx = Math.max(1,Math.round(length/26)), nz = Math.max(1,Math.round(width/6));
    for (let i=0; i<nx; i++) for (let j=0; j<nz; j++) {
      add('solar racks',solarBank,{length:27,width:6,seed:73},d,
        x+length*((i+.5)/nx-.5),z+width*((j+.5)/nz-.5),
        {length:length/nx,width:width/nz,seed});
    }
  }
  function finish() {
    const tint = new THREE.Color();
    for (const [name, {geometry, sites}] of templates) {
      const mesh = new THREE.InstancedMesh(geometry,weatheredWorks(),sites.length);
      mesh.name = name;
      mesh.position.y = ground;
      mesh.castShadow = mesh.receiveShadow = true;
      sites.forEach(({m,seed},i) => {
        mesh.setMatrixAt(i,m);
        const k = .78 + .36*hash(seed,32), warm = .04*(hash(seed,51)-.5);
        mesh.setColorAt(i,tint.setRGB(k+warm,k,k-warm));
      });
      addBlocks(group, mesh);
    }
  }
  return {hall,panels,finish};
}

function grow(group, crowns, palms) {
  const leaves = fieldLeaves(paintMaterial());
  woodland(group, [crowns], leaves, true, true, 6800);
  const trees = detailedTreeMesh(true, leaves, palms.length);
  trees.name = 'quayside palms';
  const turn = new THREE.Matrix4(), scale = new THREE.Vector3(), tint = new THREE.Color();
  for (const [i, [x,y,z,h]] of palms.entries()) {
    turn.makeRotationY(hash(31,i)*6.28).scale(scale.set(h,h,h));
    trees.setMatrixAt(i,turn.setPosition(x,y,z));
    const k = .69 + .71*hash(i,230);
    trees.setColorAt(i,tint.setRGB(k,1.08*k,.78*k));
  }
  trees.castShadow = trees.receiveShadow = true;
  addBlocks(group, trees, 126, 47, 2300);
}

function orchard(ctx, x, z, l, w, seed) {
  const {d, plant, rnd} = ctx;
  d.plate(x,z,l,w,pasture[seed % pasture.length],.041);
  const nx = Math.max(1,Math.round(l/54)), nz = Math.max(1,Math.round(w/47));
  const dx = l/nx, dz = w/nz;
  d.in(x-l/2,z-w/2,0,() => {
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      const a = (i+.5)*dx, b = (j+.5)*dz;
      const index = Math.floor(rnd()*pasture.length);
      ctx.pave(a,b,dx-1.83,dz-2.38,pasture[index],.049,2);
      const planted = (i + 2*j + seed)%5 === 0;
      if (planted) {
        for (let p = 3; p < dx-2; p += 6.9) for (let q = 3; q < dz-2; q += 7) {
          plant(i*dx+p+rnd(),j*dz+q+rnd(),2.95 + rnd());
        }
      }
    }
    for (let j = 0; j <= nz; j++) {
      const z = dz*j;
      for (let u = 0; u < l; u += 4.5)
        if (rnd() > .08) plant(u,z+.98*(rnd()-.5),3.2 + 2.27*rnd());
    }
    for (let i = 0; i <= nx; i++)
      for (let v = 2; v < w; v += 4.65) plant(dx*i+.94*(rnd()-.5),v,3.12+2.36*rnd());
  });
}

function sports(ctx) {
  const {d, plant} = ctx;
  d.in(564,-288,halfPi,() => {
    d.plate(0,0,204,101,P.gravel,.028);
    const grass = pasture[1];
    for (const [r,col,y] of [[43,P.track,.055],[34,grass,.073]]) {
      d.plate(0,0,93,2*r,col,y);
      for (const s of [-1,1]) d.spot(46*s,0,r,col,y+.003);
    }
    for (let i = 0; i <= 6; i++) {
      const r = 34.7 + 1.23*i;
      for (const s of [-1,1]) {
        d.line(-46,s*r,46,s*r,.109,cream,.088);
        d.arc(46*s,0,r,-s*halfPi,s*halfPi+(s<0?2*Math.PI:0),.111,cream,.088,32);
      }
    }
    d.path([[-49,-29],[49,-29],[49,29],[-49,29],[-49,-29]],.22,chalk,.092);
    d.line(0,-29,0,29,.2,chalk,.092);
    d.hoop(0,0,8,chalk,.093);
    for (const s of [-1,1]) {
      d.path([[49*s,-16],[35*s,-16],[35*s,16],[49*s,16]],.2,chalk,.092);
      for (const u of [-3.6,3.6]) d.box(49*s,u,.16,.15,2.46,P.white,.086);
      d.box(49*s,0,.168,7.35,.14,P.white,2.52);
      for (let i = 0; i < 6; i++) d.box(0,s*(44.2+i*.64),72,.69,.57+i*.42,P.kerb);
      for (const u of [-31,-16,0,16,31]) d.pole(u,s*48,.154,6,P.galv);
      d.box(0,s*46.55,73,5.55,.34,P.roofGrey,5.91);
      for (const j of [-1,1]) {
        d.mast(78*j,s*40,16);
        for (let k = 0; k < 5; k++) plant((85+k*4)*j,s*47,7.2,true);
      }
    }
  });
}

// Offices and housing stand back from a narrow walkway on each block.
// Rotate the whole courtyard so entrances do not all face one way.
function courtyard(ctx, x, z, seed) {
  const {d, rnd, plant} = ctx;
  const high = 2 + seed%3, roof = slate[seed%slate.length];
  d.in(x,z,(seed%4)*halfPi,() => {
    ctx.pave(0,0,102,102,P.gravel,.034,0.39);
    ctx.pave(0,2,93,82,seed%3 ? P.kerb : P.fresh,.044,0.07);
    d.plate(0,6,52,35,pasture[(seed+1)%6],.061);
    const mod = seed%5;
    if (mod === 0 || mod === 3)
      ctx.prefab.hall(d,0,-31,{length: 69, width: 19, floors: high, seed});
    else residence(d,0,-31,77,17,high,{roof,hip:mod===1,seed});
    for (const s of [-1,1]) {
      if (s===1 && mod===2) {
        d.in(36,6,halfPi,() => d.court(0,0),.048);
      } else residence(d,36*s,4,41+(seed%4)*3,14,high-(seed%2),{yaw:halfPi*s,hip:mod===4,seed:seed+s,roof});
      for (let j = -2; j <= 2; j++) plant(47*s, j*15,4.36+rnd()*2.85);
      for (let j = 0; j < 4; j++) plant(s*(6+j*5.8),-9+rnd(),6+rnd()*2,true);
      d.bulb(s*25,-20,'warm',.89,4);
    }
    if (mod!==1 && mod!==3) d.run(0,-23,0,43,3.55,.107,P.fresh);
    if (mod===1 || mod===3) {
      d.in(0,7,0,() => d.court(0,0),.049);
    } else {
      d.line(-27,7,27,7,2.69,P.fresh,.108);
      for (const i of [-9,9]) {
        d.bulb(i,15,'warm',.74,3.46);
        d.pole(i,15,.079,3.41,P.dark);
      }
    }
    d.carPark(-23,37,10,1,{seed,fill:.81});
    d.carPark(22,37,10,1,{seed:seed+47,fill:.56});
    kiosk(d,-38,46,seed+49);
    if (mod===2 || mod===4) ctx.prefab.panels(d,21,45,{seed,length:27,width:6});
  });
}

function circuit(ctx, path, seed, kind, speed = 8.8) {
  ctx.roads.push({points:path.map(([x,z]) => [...ctx.d.where(x,z),ground+.096]),
    width:8, lane:1.94, closed:true, seed, speed, kind, period:21});
}

function village(ctx) {
  const {d, plant, rnd} = ctx;
  d.in(874,-1260,-33*Math.PI/180,() => {
    for (let i=0; i<6; i++) {
      const x = i*128-15, start = [-622,-644,-634,-592,-532,-471][i];
      avenue(ctx, [[x,start],[x,i ? -1 : 27]],9);
    }
    avenue(ctx, [[-117,-406],[-117,-46]],7.5);
    for (const z of [-406,-286,-166,-46]) {
      const end = z === -286 ? 497 : 625;
      avenue(ctx, [[-117,z],[end,z]], z === -166 ? 10 : 8);
    }
    for (let i=0; i<5; i++) for (let j=0; j<3; j++) {
      if (i === 4 && j > 0) continue;
      courtyard(ctx,49+128*i,-106-120*j,13+i+5*j);
    }
    for (const z of [-221,-355]) residence(d,-68,z,73,28,3,{yaw:halfPi,roof:P.roofGrey,seed:272+z});
    d.carPark(-94,-105,13,3,{yaw:halfPi,seed:101,fill:.7});
    ctx.prefab.hall(d,-56,-109,{length:65,width:24,floors:2,yaw:halfPi,seed:7});
    sports(ctx);
    circuit(ctx,[[-15,-46],[-15,-406],[625,-406],[625,-46]],731);
    circuit(ctx,[[113,-286],[113,-166],[497,-166],[497,-286]],745,'van',7.3);
    // Red roofs beside the old sports grounds and the wooded seaward verge.
    for (const x of [49,177]) {
      ctx.pave(x,-486,107,128,P.track,.051,0.26);
      d.plate(x,-486,77,91,pasture[4],.078);
      for (const s of [-1,1]) {
        residence(d,x,-486+s*48,81,16,2,{roof:P.roofRed,seed:x+s,hip:true});
        residence(d,x+s*36,-486,59,15,3,{roof:P.roofRed,seed:x-s,hip:true,yaw:halfPi});
      }
      for (let j=0;j<25;j++) plant(x-21.5+rnd()*43,-514+rnd()*56,3.49+rnd()*2.88);
    }
    d.plate(308,-487,96,118,pasture[3],.039);
    d.in(306,-488,halfPi,() => {
      for (const z of [-28,-5,18]) d.court(0,z);
    });
    ctx.prefab.hall(d,435,-449,{length:81,width:25,floors:2,seed:7});
    d.carPark(438,-481,19,1,{seed:141,fill:.47});
    for (let i=0; i<165; i++) {
      const x = -198+rnd()*158, z = -459+rnd()*115, h = 2.3+rnd()*4.8;
      if (x < -131 || z < -424) plant(x,z,h);
    }
    // Eastward the roads are more open. The terminal spur serves a
    // turning circle with a low tower, a shed and a few stores.
    avenue(ctx,[[625,-166],[1286,-166],[1341,-128]],8.7);
    avenue(ctx,[[777,-411],[777,0]],8);
    avenue(ctx,[[978,-376],[978,38]],7);
    d.spot(1365,-117,31,P.joint,.094);
    d.spot(1365,-117,23,pasture[2],.116);
    d.hoop(1365,-117,27,cream,.124);
    signalTower(d,1365,-117,{height:26,radius:4.1});
    d.road([[1365,-133],[1365,-286],[1441,-286]],6.2,P.old,.074);
    d.road([[1383,-96],[1476,-96],[1476,-39]],6.2,P.old,.074);
    d.road([[1352,-98],[1352,42]],6.2,P.old,.074);
    for (let i=0; i<12; i++) {
      const a = i*Math.PI/6;
      plant(1365+16*Math.cos(a),-117+16*Math.sin(a),5.7,true);
    }
    courtyard(ctx,700,-102,48);
    ctx.pave(703,-286,108,181,P.gravel,.023,0.61);
    ctx.prefab.hall(d,706,-233,{length:79,width:26,floors:3,seed:8});
    works(d,699,-330,{length:67,width:47,floors:2,seed:22});
    orchard(ctx,880,-267,158,148,42);
    d.plate(888,-59,144,168,pasture[2],.051);
    d.court(896,-87);
    for (const x of [837,933]) residence(d,x,-57,96,21,2,{yaw:halfPi,seed:x});
    for (let j=0;j<40;j++) plant(856+62*rnd(),-40+rnd()*51,3.4+3*rnd());
    ctx.pave(1092,-59,189,159,P.graded,.048,0.58);
    works(d,1076,-98,{length:94,width:41,floors:3,seed:836});
    d.shed(1062,-12,84,24,8,{style:'pitch',roof:P.roofGrey,seed:12});
    d.containers(1146,-12,3,2,1,{seed:13});
    orchard(ctx,1080,-268,139,145,5);
    orchard(ctx,1253,-270,145,145,7);
    for (let i=0;i<72;i++) plant(1201+rnd()*100,-125+rnd()*127,3.3+3.8*rnd());
    d.shed(1448,-201,89,26,7,{yaw:halfPi,seed:8,doors:4});
    ctx.prefab.hall(d,1419,-37,{length:81,width:32,floors:2,seed:651});
    waterTower(d,1455,-143,{height:16,radius:4.3});
  });
}

function northernGardens(ctx) {
  const {d, plant, rnd} = ctx;
  d.in(0,-964,18*Math.PI/180,() => {
    avenue(ctx,[[-46,-149],[757,-149],[885,-131]],7.2);
    avenue(ctx,[[184,-314],[184,-15]],7.3);
    avenue(ctx,[[604,-400],[604,-20]],8.2);
    avenue(ctx,[[776,-433],[776,-23]],7.45);
    orchard(ctx,91,-89,121,83,4);
    orchard(ctx,313,-90,206,85,5);
    orchard(ctx,507,-90,151,85,6);
    ctx.pave(363,-231,331,119,P.gravel,.039,0.68);
    for (const x of [252,341,443]) {
      d.shed(x,-256,62,28,7,{roof:P.roofGrey,seed:x,doors:3});
      ctx.prefab.panels(d,x,-202,{seed:x,length:48,width:18});
    }
    residence(d,675,-76,91,32,2,{seed:28});
    d.carPark(668,-110,28,1,{seed:75});
    ctx.pave(687,-265,113,146,P.kerb,.035,0.76);
    radome(d,666,-283,{height:8,radius:13,seed:83});
    ctx.prefab.hall(d,691,-225,{length:69,width:23,floors:2,seed:7});
    for (let j=0;j<73;j++) plant(268+rnd()*249,-332+rnd()*26,3.3+rnd()*3.1);
    d.tankFarm(91,-215,2,2,10,8);
  });
}

function southernGardens(ctx) {
  const {d, plant, rnd} = ctx;
  d.in(-993,2018,-9*Math.PI/180,() => {
    avenue(ctx,[[-413,-128],[411,-128],[411,-199],[497,-219]],9);
    avenue(ctx,[[-266,-501],[-266,37]],8);
    avenue(ctx,[[-104,-613],[-104,37]],7.8);
    avenue(ctx,[[107,-419],[107,32]],7.6);
    avenue(ctx,[[270,-340],[270,15]],7.1);
    avenue(ctx,[[-266,-316],[107,-316]],6.9);
    courtyard(ctx,-179,-212,31);
    courtyard(ctx,-180,-403,23);
    residence(d,-368,-228,94,32,3,{yaw:halfPi,seed:707});
    d.carPark(-328,-221,17,2,{seed:43,yaw:halfPi});
    ctx.prefab.hall(d,-326,-355,{length:73,width:24,floors:2,yaw:halfPi,seed:2});
    for (const x of [-372,-319,-187])
      d.shed(x,-61,84,26,6,{doors:2,seed:x+113,roof:P.roofGrey,yaw:halfPi});
    orchard(ctx,19,-218,139,128,71);
    orchard(ctx,185,-201,113,97,2);
    orchard(ctx,189,-51,111,98,4);
    ctx.pave(-1,-50,176,112,P.gravel,.052,1);
    for (const [i,x] of [-62,0,62].entries())
      radome(d,x,-42,{radius:i===0?12:9,height:5,seed:i});
    orchard(ctx,353,-201,94,128,1);
    d.shed(347,-53,65,29,7,{roof:P.roofFlat,seed:74});
    for (let i=0;i<123;i++)
      plant(-81+145*rnd(),-424+76*rnd(),4.1+2.3*rnd());
    circuit(ctx,[[-266,-128],[-266,-316],[-104,-316],[-104,-128]],518,'van',6.6);
  });
  d.in(-137,1989,4*Math.PI/180,() => {
    avenue(ctx,[[-323,-132],[805,-132]],8);
    avenue(ctx,[[-96,-252],[-96,78]],7.5);
    avenue(ctx,[[195,-257],[195,71]],7.5);
    avenue(ctx,[[535,-243],[535,51]],6.5);
    ctx.pave(-206,-27,184,146,P.gravel,.043,1);
    for (const [i,x] of [-263,-213,-161].entries())
      radome(d,x,-25,{radius:13.8,height:4.9,seed:i+2});
    for (const x of [-235,-184]) radome(d,x,-80,{radius:7.8,height:3.3,seed:173+x});
    for (let i=0;i<27;i++) plant(-288+158*rnd(),4+19*rnd(),3.7+2.1*rnd());
    d.shed(-180,-180,74,27,7,{doors:4,seed:5,roof:P.roofGrey});
    ctx.prefab.hall(d,-268,-195,{length:46,width:19,floors:1,seed:95});
    orchard(ctx,48,-17,229,158,7);
    orchard(ctx,48,-194,220,79,8);
    orchard(ctx,312,-24,166,142,10);
    ctx.pave(474,-31,102,125,P.gravel,.049,0.83);
    helipad(d,470,-32,{size:68,seed:5});
    for (const x of [258,351]) {
      d.shed(x,-188,68,24,6.5,{doors:4,seed:x,roof:P.roofGrey,yaw:Math.PI});
      d.carPark(x,-161,14,1,{seed:x});
    }
    ctx.pave(640,-54,162,138,P.kerb,.041,0.52);
    ctx.prefab.hall(d,645,-52,{length:75,width:34,floors:2,seed:83});
    residence(d,628,-91,91,19,2,{seed:843});
    d.shed(678,-182,51,27,6.4,{seed:372,roof:P.roofDark});
    radome(d,608,-181,{radius:8,height:9,seed:97});
    for (let j=0;j<75;j++) plant(388+rnd()*27,-121+rnd()*170,3.9+3.2*rnd());
  });
}

export function buildVillage(group, d, lights, roads) {
  const rnd = random('subi/street-trees'), crowns = [], palms = [];
  function plant(u,v,r,palm = false) {
    const [x,z] = d.where(u,v);
    if (palm) palms.push([x,ground-.17,z,r]);
    else crowns.push([x,ground-.23*r,z,r]);
  }
  const {pave,build}=parcels(group,d);
  const ctx = {d, lights, roads, rnd, plant, pave, avenues:[], walks:[], prefab:repeatBuildings(group,lights)};
  village(ctx);
  northernGardens(ctx);
  southernGardens(ctx);
  depot(ctx);
  market(ctx);
  southernEdge(ctx);
  servicePaths(ctx);
  finishAvenues(ctx);
  build();
  ctx.prefab.finish();
  grow(group, crowns, palms);
  return ctx.walks;
}
