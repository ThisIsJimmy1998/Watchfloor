// Romblon channel. An invented group of islands inspired by the bay,
// reef flat and forested saddles in the western Philippines reference.
// Keep the channel open on both sides, away from the regional coastline.
import {localStreets} from './local-streets.js';
import * as THREE from 'three';
import {streetGlow} from './street-light.js';
import {sea, land, reef, shallows, rounded, curved, random, finishGround} from './target-ground.js';
import {draft, P} from './target-works.js';
import {paintMaterial} from './target-core.js';
import {fieldLeaves} from './scenes-blue.js';
import {woodland, detailedTreeMesh} from './airfield-foliage.js';
import {addBlocks} from './airfield-blocks.js';
import {weatheredWorks} from './surface-finish.js';
import {sunElevation} from './geo.js';
import {lightsOf, lightMesh} from './scenes-hainan.js';
import {headlands, noise} from './island-relief.js';
import {mooredBoats} from './banca.js';
import {islandSurface} from './lagoon-terrain.js';

const northern = {
  shore: [[-74,-764],[13,-863],[3,-1011],[81,-1210],[162,-1256],[221,-1490],[427,-1660],
    [554,-1631],[657,-1560],[819,-1599],[895,-1492],[1052,-1445],[1122,-1333],[1202,-1178],
    [1154,-1068],[1190,-927],[1086,-774],[1070,-635],[908,-508],[790,-507],[705,-470],
    [635,-514],[551,-535],[502,-575],[399,-557],[351,-554],[208,-525],[105,-572],
    [38,-603],[-29,-573],[-112,-525],[-202,-542],[-249,-596],[-215,-693]],
  summits: [[274,-1067,191,382,520],[565,-1085,205,408,552],[840,-1040,159,407,565],
    [966,-795,114,250,322],[-126,-660,61,146,132]],
  clearing: [489,-634,85,45], step: 3.8,
};
const outer = {
  shore: [[-2875,-2961],[-2728,-3109],[-2540,-3170],[-2250,-3423],[-1613,-3541],
    [-1331,-3419],[-1088,-3469],[-950,-3350],[-790,-3100],[-531,-3021],[-420,-2870],
    [-268,-2732],[-349,-2617],[-578,-2526],[-906,-2413],[-1028,-2371],[-1252,-2382],
    [-1330,-2445],[-1672,-2427],[-1907,-2534],[-2175,-2521],[-2350,-2664],[-2744,-2746]],
  summits: [[-1222,-2930,128,807,582],[-754,-2831,118,398,511],[-2120,-2893,91,585,454]],
  step: 6,
};
const southern = {
  shore: [[-287,729],[-124,698],[22,608],[64,473],[102,439],[174,395],[300,372],[437,268],[579,154],
    [602,52],[746,-42],[855,-69],[853,44],[772,155],[819,224],[734,326],[635,491],
    [575,536],[517,713],[377,785],[292,916],[98,985],[-12,957],[-126,849],[-249,836]],
  summits: [[118,808,61,269,205],[346,658,108,237,274],[558,411,127,233,356],[662,156,90,202,231]],
  step: 3.4,
};

function reefFlat(group) {
  // The narrow north-west bar, broken eastern shelf and pale spur under
  // the village enclose a much deeper, dark-blue pool.
  const coast = curved([[-903,167],[-677,-11],[-493,-205],[-377,-368],[-266,-534],
    [-186,-657],[-64,-799],[33,-1041]], 17);
  reef(group, coast, 214, {depth: 2.7, coral: .64});
  reef(group, coast, 187, {depth: 1.36, coral: .26});
  const arc = curved([[-487,674],[-332,514],[-128,501],[72,466],[222,346],
    [311,303],[432,117],[455,-117],[555,-223],[739,-395],[847,-544]], 15);
  reef(group, arc, 313, {depth: 3.1, coral: .91});
  reef(group, arc, 228, {depth: 1.1, coral: .52});
  const lip = curved([[-224,693],[-61,625],[66,581],[203,447],[365,356],[472,199],[552,95],[694,48]], 10);
  reef(group, lip, 177, {depth: .76, coral: .21});
  // Isolated coral heads sit partly in the fairway. Scatter them on
  // either side of the shelf's crest, without repeating their footprint.
  const rnd = random('sheltered coral');
  for (const band of [coast, arc]) for (let i = 0; i < 102; i++) {
    const [x,z] = band[Math.floor(rnd() * band.length)];
    const size = 12 + rnd() * 43;
    shallows(group, x + 217 * (rnd() - .5), z + 193 * (rnd() - .5), size, size * (.57 + rnd()),
      undefined, undefined, {depth: .54 + 1.8 * rnd(), reef: .3 + .7 * rnd()});
  }
  shallows(group, 269, -501, 157, 265, undefined, undefined, {depth: .85, reef: .17});
  shallows(group, 130, -521, 94, 82, undefined, undefined, {depth: .84, reef: .25});
  shallows(group, -1385, -2402, 192, 116, undefined, undefined, {depth: 1.31, reef: .3});
}

function woodedSlopes(group, surface, leaves, rnd, far) {
  const {min, max} = surface.geometry.boundingBox;
  const crowns = [], palms = [];
  const gap = far ? 10.2 : 7.1;
  for (let east = min.x; east < max.x; east += gap) for (let south = min.z; south < max.z; south += gap) {
    const x = east + gap * rnd(), z = south + gap * rnd();
    const y = surface.heightAt(x, z);
    if (y < 1.5 || surface.sand(x, z) > .32 || surface.normalY(x, z) < .7) continue;
    if (Math.abs(x - 489) < 83 && Math.abs(z + 632) < 45) continue;
    const open = noise(x, z, 65) + noise(z, x, 173) * .72;
    const crown = (3.7 + 3.9 * rnd()) * (far ? 1.32 : 1) * (1.07 - .74 * open);
    if (rnd() < .83 - Math.max(0, open * .86)) crowns.push([x, y - .13 * crown, z, crown]);
    if (y < 36 && !far && rnd() < .14) palms.push([x, y - .4, z, 9 + 9 * rnd()]);
  }
  woodland(group, [crowns], leaves, false, true, 4800, (mesh, list) => {
    const c = new THREE.Color();
    for (let i = 0; i < list.length; i++) {
      const [x,,z] = list[i];
      const fresh = noise(x, z, 92) + .37 * noise(z, -x, 22);
      const k = .74 + .79 * rnd();
      mesh.setColorAt(i, c.setRGB(k * (.99 + .62 * fresh), k * (1.07 + .49 * fresh), k * (.74 - .27 * fresh)));
    }
  });
  if (!palms.length) return;
  const palm = detailedTreeMesh(true, leaves, palms.length), turn = new THREE.Matrix4(), scale = new THREE.Vector3();
  const c = new THREE.Color();
  palm.name = 'coconut palms';
  palms.forEach(([x,y,z,r], i) => {
    turn.makeRotationY(rnd() * 6.283).scale(scale.set(r,r,r));
    palm.setMatrixAt(i, turn.setPosition(x,y,z));
    const v = .79 + rnd() * .6;
    palm.setColorAt(i, c.setRGB(v,v*1.1,v*.86));
  });
  palm.receiveShadow = palm.castShadow = true;
  addBlocks(group, palm, 120, 42, 610);
}

// Each pier has a timber trestle, with planks, a shaded landing
// and a lower step for the small fishing boats.
function landing(d, x, end, lights) {
  const start = -604, length = end - start, middle = start + length * .5;
  d.box(x,middle,2.38,length,.19,P.turned,-.02);
  d.box(x,end-2.25,10.6,4.5,.21,P.turned,-.04);
  const count = Math.round(length / .31);
  for (let i = 0; i < count; i++) {
    const z = start + (i+.5) * length / count;
    d.box(x,z,z < end-4.5 ? 2.5 : 10.8,length/count-.012,.075,i%7 ? P.timber : P.earth,.165);
  }
  const steps = Math.ceil((length-4) / 4.1);
  for (let j = 0; j <= steps; j++) for (const sign of [-1,1]) {
    const z = start + j * (length-4)/steps;
    const a = x + sign*1.11;
    d.pole(a,z,.142,5.9,P.timber,-5.17);
    d.cyl(a,z,.166,.078,P.earth,.52);
    if (j && j < steps) {
      const last = start + (j-1) * (length-4)/steps;
      d.run(a,last,a,z,.083,.084,P.timber,.662);
      d.run(a,last,a,z,.055,.066,P.timber,.44);
    }
  }
  for (const dx of [-4.95,-2.9,0,2.9,4.95]) for (const dz of [-4,-.37]) {
    d.pole(x+dx,end+dz,.172,5.73,P.timber,-5.17);
    d.cyl(x+dx,end+dz,.186,.12,P.earth,.52);
  }
  for (let i = 0; i < 10; i++) {
    d.box(x-2.31,end+.11+i*.266,1.68,.269,.093,P.timber,.147-i*.224);
    if (i%3 === 0) for (const dx of [-3.04,-1.6])
      d.pole(x+dx,end+.11+i*.266,.083,5.8-i*.224,P.timber,-5);
  }
  for (const dx of [2.06,4.79]) for (const dz of [-3.84,-.78])
    d.pole(x+dx,end+dz,.089,2.47,P.timber,.24);
  d.taper(x+3.42,end-2.35,3.74,4.08,.83,P.roofGreen,2.7,0,.43,0);
  d.box(x+4.34,end-2.28,.7,2.76,.51,P.timber,.24);
  for (let i=0; i<3; i++) {
    d.box(x+2.71,end-3+i*.78,.9,.65,.44,P.roofBlue,.24);
    d.box(x+2.71,end-3+i*.78,.96,.69,.08,P.cream,.68);
  }
  d.pole(x+1.6,end-2,.057,3.6,P.dark,.22);
  d.box(x+1.6,end-2,.34,.34,.14,P.galv,3.73);
  lights.lamp(x+1.6,end-2,'warm',.66,3.68);
}

function village(group, lights, ground) {
  const d = draft(), rnd = random('lagoon hamlet');
  const roofs = [P.roofRed, P.roofGrey, P.roofFlat, P.roofBlue, P.roofGreen];
  const base = 3.2;
  d.road([[417,-627],[477,-628],[547,-626]], 4.2);
  d.road([[498,-656],[498,-601]], 3.6);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 9; i++) {
    const x = 426 + i * 15.5 + rnd() * 3, z = -656 + j * 18 + rnd() * 3;
    if (Math.abs(x - 498) < 10 || Math.abs(ground.heightAt(x,z) - base) > .01 || rnd() < .19) continue;
    const l = 7 + 5 * rnd(), w = 6 + 3 * rnd(), h = rnd() > .69 ? 6.4 : 3.4;
    d.shed(x,z,l,w,h,{style:i%3===1?'hip':'pitch', wall:rnd()<.45?P.cream:P.wall, roof:roofs[Math.floor(rnd()*roofs.length)], plant:false, seed:11*i+j});
    d.box(x,z+w/2+.9,l*.84,2,.18,P.roofGrey,2.56);
    d.box(x-1,z+w/2+.07,1.2,.16,2.41,P.dark);
    for (const s of [-1,1]) {
      d.pole(x+s*l*.37,z+w/2+1.7,.07,2.56,P.timber);
      d.box(x+s*l*.31,z+w/2+.09,1.54,.18,1.18,P.glass,.88);
    }
  }
  for (const x of [428,456,492,521,543]) lights.lamp(x,-625,'warm',.62,4.2);
  d.plate(501,-604,20,9,P.gravel,.074);
  for (const x of [494,508]) d.box(x,-605,2.6,2.1,.14,P.timber,.078);
  landing(d,494,-509,lights);
  landing(d,508,-535,lights);
  d.build(group, base, weatheredWorks());
}

// Store the three islands' silhouettes in the unused fourth channel
// of the local bed texture. Each byte represents one vertical metre.
// Neither the depth of the channel nor the regional map is changed.
function mirrorHills({chart, sea, lands}) {
  const {cols, rows, cell, bed, box} = chart, {data} = bed.image;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const x = box[0] + (i + .5) * cell, z = box[1] + (j + .5) * cell;
    let y = 0;
    for (const l of lands) y = Math.max(y, l.heightAt(x,z));
    data[(j * cols + i) * 4 + 3] = y > 1 ? Math.min(255, Math.round(y + 6)) : 0;
  }
  bed.needsUpdate = true;
  chart.chart.userData.wf.heights = true;
  for (const uniforms of sea) uniforms.wfIsland.value = 1;
}

export function buildChannelScene(place, world) {
  const group = new THREE.Group(), lights = lightsOf(), rnd = random('romblon');
  group.name = place.key;
  sea(group, 4200, 0x034063, {wind:{speed:3.1,from:61}, swell:{from:68,height:.38,length:78}});
  const leaves = fieldLeaves(paintMaterial({roughness:.92,side:THREE.DoubleSide}));
  for (const island of [northern, southern, outer]) {
    const coast = headlands(rounded(island.shore, 10), 19);
    const surface = islandSurface(coast, island);
    land(group, coast, {h:3.2, kind:'scrub', color:0x658241, edge:'beach', surface});
    woodedSlopes(group, surface, leaves, rnd, island === outer);
    if (island === northern) village(group, lights, surface);
  }
  const routes = localStreets();
  routes.road([[417,-627],[477,-628],[547,-626]],{height:3.25,width:4.2,
    seed:572,kind:'car',lane:1.02,speed:3.65,period:91,kerb:2.33,spacing:32});
  routes.walk([[498,-653],[498,-606]],{height:3.25,seed:533,count:3});
  for (const [x,end] of [[494,-509],[508,-535]]) {
    routes.walk([[x,-602],[x,end-1.42]],{height:3.44,seed:x,width:1.13,count:3});
  }
  const bob = mooredBoats(group, [[489,-521,1.594,1],[498.7,-520,1.54,.93],
    [517,-537,1.42,.94],[437,-482,2.23,.82],[430,-461,2.31,1.09],[578,-332,2.57,1.12],
    [310,-490,2.47,.92],[269,-279,1.51,.96]]);
  reefFlat(group);
  finishGround(group, 4200);
  mirrorHills(group.userData.ground);
  const night = {value:0}, windows = lightMesh(lights, night);
  const spill = streetGlow(group,lights,night,3.2,{extra:[
    [493,-576,29,91,.014,.3,.83],[504,-617,113,36,0,.27,.72]
  ]});
  windows.position.y = 3.2;
  group.add(windows);
  const epoch = world?.epoch && Date.parse(world.epoch);
  const activity = routes.build(group);
  function animate(t,observed) {
    activity.update(t,observed);
    group.userData.animate(t);
    bob(t);
    const sun = epoch == null ? 30 : sunElevation(place.lat, place.lon, epoch + t * 1000);
    const k = Math.max(0, Math.min(1, (3 - sun) / 9));
    night.value = k * k * (3 - 2 * k);
    spill.prepare();
  }
  animate(0);
  return {group, extent:place.extent_m, evidence:[], hulls:[], animate, dispose() {
    activity.dispose();
    spill.dispose();
    group.traverse(o => {
      if (o.isInstancedMesh) o.dispose();
      if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose();
      if (o.material?.isShaderMaterial) o.material.dispose();
    });
  }};
}
