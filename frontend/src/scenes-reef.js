// Fiery Cross Reef: the radar pads under construction on the north spit, and the airfield apron.
// x is east, z is south, in metres from the target's centre. Each scene returns its evidence anchors [x, z, radius].
//
// The two requirements are about one island, and in the continuous world both stand at once, 1.76 km apart. So the island is
// laid out once, by layIsland(), in its own frame, and each scene draws it from where it stands: the same island whichever
// requirement is in play. A scene built `shared` (the other is drawing the island) adds only what is its own.
//
// The island is the real one's shape: reclaimed coral fill inside an armoured seawall, some 3.8 km long, with a runway of
// 3,000 m down its length on a heading of 021 degrees (the bearing from the airfield apron to the north spit, which is how the
// two sites lie on the map). The southern third is the runway alone; the base is built along its western side from the
// airfield apron north past the harbour to the head of the island, where the new works are.
import * as THREE from 'three';
import {weatheredWorks} from './surface-finish.js';
import {M, C, ship, things, box, cyl, disc} from './target-models.js';
import {sea, land, rect, dress, raised, shelf, blob, shallows, lagoon, channel, rounded, grid, random} from './target-ground.js';
import {drift} from './reef-zones.js';
import {draft, recordFreight, inset, paint, hash, P} from './target-works.js';
import {berthAccess, moleHeads, centralCourts, coastStrip, eastCourts, headland, outerYards, playingField, streetGrid, verges} from './reef-works.js';
import {sunLocal} from './geo.js';
import {lightsOf, harbourLights} from './coastal-lighting.js';
import {runwayLights} from './airfield-lighting.js';
import {compactKit} from './coastal-batches.js';
import {islandStreet,harbourLantern,islandAmenities} from './reef-streets.js';
import {shelterRow, taxiEdges, apronMargins, fireAccess, helipadAccess} from './reef-flightline.js';
import {revetmentFinish, spitFinish, spitMargins, spitPatrol, serviceBends, haulAccess, siteGate, siteOffices} from './reef-spit.js';
import {islandLife} from './reef-life.js';
import {revetment} from './unreal-shore.js';
import {apronAt, sortiePose} from './sorties.js';
import {sortieRig} from './sortie-rig.js';

const WHITE = 0xe9eae4, YELLOW = 0xd8a820;
const tone8 = (color, sar = .85, ir = .58) => ({color, sar, ir});
const within = (poly, x, z) => { let hit = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, zi] = poly[i], [xj, zj] = poly[j];
  if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) hit = !hit; } return hit; };
const GROUND = 2.6, PAVED = 2.9, CLEARED = 2.8;            // the fill's surface above the water, the top of its pavements, and the ground graded for the new works
const concrete = {h: PAVED, color: C.concrete, sar: .16, kind: 'concrete', edge: 'none'}, asphalt = {h: PAVED, color: C.tarmac, sar: .1, ir: .64, kind: 'tarmac', edge: 'none'};
// A taxiway joining two parallel pavements, flared where it meets each.
const link = (x, z0, z1, half = 11.5, flare = 16) => [[x - half - flare, z0], [x + half + flare, z0], [x + half, z0 + flare], [x + half, z1 - flare], [x + half + flare, z1], [x - half - flare, z1], [x - half, z1 - flare], [x - half, z0 + flare]];
// An apron along the taxiway's landward side from x0 to x1, with a throat to the taxiway (whose edge is at z = 63.5) at each of `throats`.
const apronOutline = (x0, x1, z0, throats) => [[x0, z0], [x1, z0], [x1, 40], ...[...throats].sort((a, b) => b - a).flatMap(x => [[x + 26, 40], [x + 12, 63.5], [x - 12, 63.5], [x - 26, 40]]), [x0, 40]];

// ---- One island, one frame of reference. Island metres are (u, v): u along the runway toward its northern end, v to the right
// of that (toward the lagoon side). They turn into a scene's metres about the middle of the flight line, the one point where the
// island's frame and the FIGHTERS scene's agree, so that scene's evidence anchor stays where it has always been.
const BEARING = 21, TURN = (90 - BEARING) * Math.PI / 180, COS = Math.cos(TURN), SIN = Math.sin(TURN), FLIGHT_LINE = [0, -40];
// Where each scene's own origin is, in FIGHTERS-scene metres: RADARS is 548 m east and 1,668 m north of FIGHTERS on the map.
export const SITES = {FIGHTERS: [0, 0], RADARS: [548, -1668]};
export const toSite = ([u, v], [ox, oz] = SITES.FIGHTERS) => { const a = u - FLIGHT_LINE[0], b = v - FLIGHT_LINE[1]; return [FLIGHT_LINE[0] + a * COS + b * SIN - ox, FLIGHT_LINE[1] - a * SIN + b * COS - oz]; };
export const toIsland = ([x, z], [ox, oz] = SITES.FIGHTERS) => { const a = x + ox - FLIGHT_LINE[0], b = z + oz - FLIGHT_LINE[1]; return [FLIGHT_LINE[0] + a * COS - b * SIN, FLIGHT_LINE[1] + a * SIN + b * COS]; };
const fromSpit = p => toIsland(p, SITES.RADARS);            // a point given in RADARS-scene metres, in island metres

const RW = 165, TW = 75, WEST = -1600, EAST = 1400;         // the runway's and the taxiway's centrelines, and the runway's two ends
// (what sorties.js needs to know of the airfield to fly from it: a test holds its copy to these)
export const AIRFIELD = {runway: RW, taxiway: TW, west: WEST, east: EAST, bearing: BEARING};
const LINKS = [WEST + 30, -700, -300, 440, 900, EAST - 30], BASIN = [[925, -400], [925, -372], [822, -372], [822, -262], [1180, -262], [1180, -372], [1077, -372], [1077, -400]];
// The head of the island in RADARS-scene metres (its sides run north-south and east-west there), and the ground on it.
const HEAD = [[-352, 60], [-345, -190], [-290, -245], [270, -250], [340, -185], [352, 60]];
const SPIT_EDGE = HEAD.map(fromSpit);
const GATE_ROAD = [[1500,-226],[1560,-150],fromSpit([-40,119]),fromSpit([-40,101])];
const SCRUB = [[-325, -180], [-280, -226], [258, -231], [320, -176], [332, 50], [250, 96], [-250, 96], [-332, 50]];
const GRADED = [[-262, -52], [-250, -168], [-196, -208], [-60, -214], [30, -196], [190, -206], [236, -160], [252, -70], [226, -22], [120, -8], [64, 30], [-26, 34], [-70, -16], [-200, -20]];
export const PADS = [[-150, -120], [130, -110]];
// The waterline, going round from the southern tip up the western side: the runway arm, the base, the harbour's two moles and
// its basin, the head, and back down the lagoon side.
export const OUTLINE = [[-1710, 40], [-1670, 0], [-800, 0], [-745, -55], [-745, -345], [-690, -400], ...BASIN, [1470, -400], ...SPIT_EDGE, [1730, 250], [-1670, 250], [-1710, 210]];

// The seawall's concrete crest and the patrol road inside it, round the outline but not through the harbour.
function seawall(d, outline) {
  const open = points => { const keep = points.filter((p, i) => !BASIN.slice(1, -1).includes(outline[i])), cut = outline.indexOf(BASIN[BASIN.length - 1]) - (BASIN.length - 2); return [...keep.slice(cut), ...keep.slice(0, cut)]; };
  const crest = open(inset(outline, 9));
  // The lagoon fills now meet this side. Leave the road through to both arms.
  const join = open(outline).indexOf(outline.at(-3));
  d.wall(crest.slice(0, join + 1), .9, 1.2, P.kerb);
  d.wall([[1322, 241], [-120, 241]], .9, 1.2, P.kerb);
  d.wall([[-1430, 241], ...crest.slice(join + 1)], .9, 1.2, P.kerb);
  const patrol = open(inset(outline,21));
  const first = open(outline).indexOf(SPIT_EDGE[0])-1, last = first+SPIT_EDGE.length+1;
  d.road(patrol.slice(0,first+1),5.5,P.gravel,.04);
  spitPatrol(d,patrol.slice(first,last+1),open(inset(outline,14.4)).slice(first,last+1));
  d.road(patrol.slice(last),5.5,P.gravel,.04);
}

// Lay the island in a scene whose origin is `site`'s: the reef flat, the fill, every pavement and fixed work, the trees.
// Nothing here depends on a variant: this is the place, and it is the same place from either site.
// The long, narrow outer arm and its rounded end define the lagoon side in
// the aerial references. Stand the port district on a separate piece of
// reclaimed ground. The original airfield, head and small basin stay intact.
const OUTER_ARM = [[-1430, 238], [-118, 238], [-118, 563], [-67, 617],
  [34, 626], [636, 623], [918, 599], [1220, 578], [1340, 587],
  [1370, 612], [1380, 666], [1350, 705], [1270, 728], [947, 682],
  [643, 666], [-345, 677], [-996, 624], [-1320, 534], [-1430, 398]];
const HEADLAND = [[1320, 239], [1733, 239], [1730, 416], [1705, 476],
  [1660, 508], [1580, 528], [1506, 520], [1450, 488], [1368, 419]];
function lagoonSide(d) {
  for (const part of [OUTER_ARM, HEADLAND]) {
    const rim = inset(part, 6);
    d.wall([...rim.slice(1), rim[0]], 1.1, .7, P.kerb);
    // Buff coral fill breaks through between adjacent precast wall
    // sections. Follow the angles of the existing island perimeter.
    for (let i = 1; i < rim.length; i++) {
      const [x, z] = rim[i], [tx, tz] = rim[(i + 1) % rim.length];
      const len = Math.hypot(tx - x, tz - z), count = Math.ceil(len / 12);
      d.in(x, z, Math.atan2(z - tz, tx - x), () => {
        for (let j = 0; j < count; j++) {
          const a = (j + .5) * len / count, k = i * 391 + j;
          d.box(a, 0, len / count - .22, 1.23, .21, hash(k, 2) > .58 ? P.fresh : P.old, .68);
          d.taper(a, -1.4, 4 + 4 * hash(k, 1), 2.8, .42 + .78 * hash(k, 3),
            hash(k, 4) > .4 ? P.coral : P.gravel, -.28, -.42 + .84 * hash(k), .65, .51);
        }
      });
    }
  }
  outerYards(d);
  d.road([[-195, 564], [-111, 641], [624, 644], [919, 620], [1220, 599], [1310, 608], [1322, 678]], 7, P.old, .104);
  // Return along the loading apron to the entrance by the stores.
  d.road([[1322, 678], [1280, 678], [1220, 672], [1220, 599]], 6, P.old, .104);
  for (let i = 0; i < 6; i++) {
    const u = -1210 + 175 * i;
    d.plate(u, 370, 139, 128, i % 2 ? P.old : P.lawn, .03);
    d.shed(u, 337, 110, 35, 8, {roof: i % 2 ? P.roofFlat : P.roofGrey, doors: 4, seed: 196 + i, apron: 12});
    if (i % 2) {
      d.containers(u, 412, 9, 8, 2, {detailed: true, seed: 162 + i});
      for (const z of [395, 429]) d.line(u - 61, z, u + 61, z, .26, paint(0xf1e1b2), .067, 4, 2);
      for (const side of [-1, 1]) {
        d.stain('rubber', u + 62 * side, 397, 2.1, 62, 0, false, .25);
        d.line(u + 59 * side, 372, u + 59 * side, 428, .32, paint(0xe9eeec), .066);
      }
    } else {
      d.block(u, 409, 106, 16, 3, {seed: 178 + i});
      d.path([[u, 419], [u, 438], [u + 61, 438], [u + 61, 458]], 2.75, P.fresh, .061);
      for (const side of [-1, 1]) {
        d.plate(u + side * 31, 387, 51, 15, P.graded, .048);
        for (let j = 0; j < 5; j++) d.plate(u + side * 31, 381 + j * 3, 49, 2.21, j % 2 ? P.lawn : P.earth, .064);
      }
    }
    if (i) d.shed(u, 509, 92, 38, 7, {roof: P.roofGrey, doors: 3, seed: 170 + i, apron: 8});
  }
  d.plate(1285, 655, 120, 74, P.old, .05);
  d.plate(1064, 647, 154, 40, P.lawn, .05);
  d.shed(1253, 656, 36, 18, 6, {seed: 188, roof: P.white});
  d.road([[1410, 230], [1410, 368], [1490, 448], [1614, 449], [1672, 392], [1672, 227]], 7, P.old, .119);
  coastStrip(d);
  headland(d);
}

// All of the island's lamps belong to the host scenery. The same batched
// points and pools are present when this is an otherwise empty district.
function reefLighting(lights, at, lightRoad) {
  runwayLights(lights, at([WEST,RW]), at([EAST,RW]), 60,
    {reach:[90,93], phase:.73, y:.84});
  for (const side of [-1,1]) {
    for (let x=WEST+21; x<EAST; x+=47) {
      if (LINKS.some(u => Math.abs(x-u)<18)) continue;
      lights.bulb(...at([x,TW+side*12.12]),'blue',.88,.71);
    }
    for (const x of LINKS)
      lights.bulb(...at([x+side*12,TW+32]),'blue',.81,.66);
    const x=1001+side*84;
    for (const [u,v] of [[.522,0],[-.522,0],[0,.522],[0,-.522]])
      lights.bulb(...at([x+u,-386+v]),side < 0 ? 'red' : 'green',1.55,8.62);
  }
  const row = (points, options) => lightRoad(points.map(at),options);
  // Small lamps on the two existing gateposts and above the site
  // office doors. Keep the cleared pads outside their pools of light.
  for (const x of [-48,-32]) {
    lights.pool(...at(fromSpit([x,99])), 13, {kind:'warm', gain:.091, y:.21});
  }
  for (const [x,z] of [[79.8,0],[93.8,-4.4]]) {
    lights.pool(...at(fromSpit([x,z+3])), 12, {kind:'cool', gain:.084, y:.26});
  }
  // Carry the service street through to the gate junction, leaving the
  // contractor's interior dark and the approach path clear of columns.
  // Start at the inside bend so its post is on the south verge,
  // between the two roads instead of in the patrol lane.
  row(GATE_ROAD.slice(0,3).reverse(),{width:10,spacing:49});
  row([[-724,-226],[1500,-226]],{bulbs:false});
  row([[-683,-300],[360,-300]],{width:7});
  row([[820,-140],[1500,-140]],{width:7});
  row([[-640,-226],[-640,-51],[-320,-51],[-320,-226]],{gain:.084});
  row([[-640,-109],[-320,-109]],{width:6,spacing:43});
  row([[330,-226],[330,12],[590,12],[590,-226]],{width:6});
  row([[330,-156],[590,-156]],{width:6,spacing:36});
  row([[424,-226],[424,12]],{width:6});
  row([[1215,-226],[1215,-365],[1397,-365],[1397,-226]],{width:6});
  row([[529,-379],[529,-297],[726,-297]],{width:7});
  row([[-320,-226],[-320,-371],[249,-371],[249,-300]],{width:6});
  row([[360,-371],[360,-226]],{width:7});
  row([[1335,-226],[1335,-38],[1490,-38],[1490,-140]],{kind:'warm'});
  row([[-1326,292],[-195,292],[-195,554]],{level:.02});
  row([[-1326,459],[-195,459]],{level:.02,kind:'warm'});
  row([[-1112,554],[-195,554]],{level:.02,width:6});
  row([[-195,564],[-111,641],[624,644],[919,620],[1220,599],[1310,608],[1322,678]],
    {spacing:55,width:6,gain:.078,level:.02});
  row([[1410,230],[1410,368],[1490,448],[1614,449],[1672,392],[1672,227]],
    {spacing:55,width:6,gain:.094,level:.02});
  row([[1410,354],[1672,354]],{kind:'cool'});
  for (const x of [-1287,-1112,-762,-412])
    row([[x,292],[x,459]],{kind:'warm',level:.02});
  for (const x of [-1210,-1035,-860,-685,-510,-335]) for (const s of [-1,1]) {
    lights.pool(...at([x+s*34,363]),29,{kind:'cool',gain:.134,aspect:.69,yaw:TURN});
  }
  // Warm pools under the doorways, cooler floodlight across the open
  // aprons. Keep the basin's reflections on the concrete quay lips.
  for (const x of [-286,-124,-17,86,128,286]) {
    lights.pool(...at([x,-137]),67,{kind:'flood',gain:.16,y:.48,yaw:TURN,aspect:.72});
    lights.pool(...at([x,11]),62,{kind:'cool',gain:.128,y:.48,yaw:TURN,aspect:.8});
  }
  for (const x of [894,1071,1152,1301])
    lights.pool(...at([x,-23]),70,{kind:'cool',gain:.17,y:.48,yaw:TURN,aspect:.71});
  row([[826,-250],[1174,-250]],{level:.4,width:12,kind:'flood',gain:.14,spacing:56});
  for (const x of [809,1192]) row([[x,-366],[x,-246]],
    {level:.4,width:11,gain:.133,spacing:47,kind:'cool'});
}

// The edge of the natural reef round the island, in island metres, going round from the southern tip up the seaward side.
const REEF_EDGE = [[-2030, 130], [-1960, -170], [-1700, -390], [-1200, -440], [-820, -560], [-480, -740], [60, -820], [620, -800], [900, -720], [1250, -740], [1500, -820], [1850, -870], [2250, -790], [2500, -520],
  [2600, -150], [2480, 260], [2230, 560], [1930, 740], [1400, 880], [900, 850], [300, 840], [-400, 850], [-1080, 790], [-1500, 680], [-1850, 440]];
export function layIsland(g, site) {
  const origin = SITES[site], at = p => toSite(p, origin), lay = (points, options) => land(g, points.map(at), options);
  const [sx, sz] = [SITES.RADARS[0] - origin[0], SITES.RADARS[1] - origin[1]], laySpit = (points, options) => land(g, points.map(([x, z]) => [x + sx, z + sz]), options);
  const rnd = random('fiery-cross');
  sea(g, 1400, 0x17485e);
  // The island stands on the south-western end of its reef, filled almost to its edges. From the satellite reference: a flat
  // two to five metres down, some 400 m wide along the seaward (north-western) side, a narrow shelf along the lagoon side
  // and round the southern tip, and broad and broken to the north-east, where the natural reef runs on. Its front falls
  // straight to deep water. The flat stops short off the small basin, whose approach is dredged.
  const edge = rounded(REEF_EDGE.map(at));
  lagoon(g, edge, {depth: 5.2, rim: [...edge, edge[0]], zones: {crest: 1.9, back: 4.1, outer: (x, z) => 30 + 90 * drift(x, z, 330, 31), slope: (x, z) => 110 + 120 * drift(x, z, 600, 32),
    flat: (x, z) => 90 + 190 * drift(x, z, 480, 33), apron: 260, front: 120}});
  for (const [u, v, rx, rz, depth] of [[2560, 60, 760, 620, 8], [2950, 620, 700, 500, 11]]) shallows(g, ...at([u, v]), rx, rz, 0x3a9c9c, .5, {depth, reef: true});
  // The exposed coral cools faster than the heavy pavement. Let the
  // runway, apron and taxiway retain their concrete tones in infrared.
  const fill = {kind: 'fill', ir: .38};
  lay(OUTLINE, {...fill, h: GROUND, edge: 'riprap', finish: spitFinish(sx,sz)});
  for (const points of [OUTER_ARM, HEADLAND]) lay(points, {...fill, h: GROUND + .02, color: 0xccbea8, edge: 'riprap', finish: revetmentFinish});
  // Skip the three concrete harbour faces and both buried lagoon joins.
  // All three outlines are traversed with land on the positive Z side.
  const leftMole=OUTLINE.indexOf(BASIN[0]), rightMole=OUTLINE.indexOf(BASIN.at(-1));
  revetment(g,[[-1430,250],...OUTLINE.slice(-2),...OUTLINE.slice(0,leftMole+1)].map(at),GROUND);
  revetment(g,OUTLINE.slice(rightMole,-2).map(at),GROUND);
  revetment(g,[[1320,250],[-118,250]].map(at),GROUND);
  for (const part of [OUTER_ARM,HEADLAND]) {
    const [a,b]=part.slice(0,2), last=part.at(-1);
    const join=([x,z],[u,v])=>[x+(u-x)*(250-z)/(v-z),250];
    revetment(g,[join(b,part[2]),...part.slice(2),join(a,last)].map(at),GROUND+.02);
  }
  channel(g, [[1000, -330], [1000, -760], [960, -1300]].map(at), 330, 14);
  channel(g, [[220, 455], [1190, 417], [1550, 561], [1940, 642]].map(at), 336, 22);
  // Keep the game geometry and give the native surface the exact axes
  // and local origin of its slab joints, lettering and wheel paths.
  function pave(points,options,kind,u,v) {
    lay(points,options).userData.paving={kind,origin:at([u,v]),yaw:TURN};
  }
  pave(rect(WEST, RW - 30, EAST, RW + 30), {...concrete, color: 0x8b8d8a},5,WEST,RW-30);
  for (const [x0, x1] of [[WEST - 70, WEST], [EAST, EAST + 75]])
    pave(rect(x0, RW - 30, x1, RW + 30),asphalt,7,x0,RW-30);
  pave(rect(WEST, TW - 11.5, EAST + 11.5, TW + 11.5),concrete,6,WEST,TW-11.5);
  for (const x of LINKS) pave(link(x, TW + 11.5, RW - 30),concrete,6,x-11.5,TW+11.5);
  pave(apronOutline(-300, 300, -170, [-250, 250]),concrete,3,-300,-170);
  pave(apronOutline(880, 1320, -70, [950, 1250]),concrete,4,880,-70);
  // the harbour's three quays, their faces two metres out from the stone so that it is a wall the water meets
  for (const [x0, z0, x1, z1] of [[818, -264, 1184, -238], [796, -374, 824, -238], [1178, -374, 1206, -238]]) lay(rect(x0, z0, x1, z1), {h: 3, color: 0x8d8e8a, sar: .22, kind: 'concrete', edge: 'wall'});
  // The head: weathered fill grown over with scrub, and inside it the ground cleared and graded this season, paler than anything round it.
  laySpit(GRADED, {...fill, h: CLEARED, color: 0xd6cba9, edge: 'none', finish: spitFinish(sx,sz)});
  const lights = lightsOf();
  const slab = {sar: .16, ir: .56}, d = draft({lights}), yellow = paint(YELLOW, slab), white = paint(WHITE, slab), cols = [-250, -150, -50, 50, 150, 250], rows = [-80, 0], links = LINKS;
  // Retain the same geometry for the globe, the original lens and shadow
  // maps. Only the Unreal copy omits faces covered by the Blender models.
  // compactKit preserves triangle order even as it welds vertices.
  const fallbackFaces = [], freight=recordFreight(d);
  const fallback = (first,end) => fallbackFaces.push([first,end]);
  function fixture(name,x,z,width=1,height=1,yaw=0) {
    const marker = new THREE.Object3D(), [east,south] = at([x,z]);
    marker.position.set(east,GROUND,south);
    marker.rotation.y = TURN+yaw;
    marker.scale.set(width,height,width);
    marker.userData.unrealAsset = name;
    g.add(marker);
  }
  function hangar(x,z,open=0) {
    const first=d.kit.triangles;
    d.hall(x,z,62,50,17,{open});
    fallback(first,d.kit.triangles);
    fixture(open ? 'vault_open' : 'vault_closed',x,z);
  }
  function flightOffice(x,z,seed) {
    const first=d.kit.triangles, yaw=Math.PI/2;
    d.block(x,z,34,13,2,{yaw,seed});
    fallback(first,d.kit.triangles);
    fixture('reef_office',x,z,1,1,yaw);
  }
  function workshop(name,x,z,l,w,h,options) {
    d.shed(x,z,l,w,h,{...options,onStructure:fallback});
    fixture(name,x,z);
  }
  function shelters(x,z,open) {
    shelterRow(d,x,z,open,fallback);
    for (let i=0; i<6; ++i)
      fixture(open.includes(i) ? 'shelter_open' : 'shelter_closed',x+(i-2.5)*26,z);
  }
  function farm(x,z,cols,rows,r,h) {
    d.tankFarm(x,z,cols,rows,r,h,{onTank(first,end,tx,tz) {
      fallback(first,end);
      fixture('farm_tank',x+tx,z+tz,r/9,h/11);
    }});
  }
  const {crowns,finish,columns}=islandStreet(g,d,lights,GROUND,at);
  d.in(...at([0, 0]), TURN, () => {
      d.in(0, 0, 0, () => {
        // ---- the runway and its taxiways
        d.runway(WEST, EAST, RW, 60, {numbers: ['02', '20'], seed: 4, surface: slab});
        for (const [end, dir] of [[WEST, -1], [EAST, 1]]) for (let i = 0; i < 3; i++) for (const s of [-1, 1])     // yellow chevrons: not for aircraft
          d.run(end + dir * (8 + i * 22), RW, end + dir * (30 + i * 22), RW + s * 27, 1, 0, paint(YELLOW, P.tarmac), .06);
        d.line(WEST, TW, EAST - 30, TW, .3, yellow);
        taxiEdges(d,WEST,EAST,TW,links,[-250,250,950,1250]);
        for (const x of links) {
          const east = x > 0 ? -1 : 1;                           // which way an aircraft turns onto the taxiway: toward the apron
          d.line(x, TW + 30, x, RW - 30, .3, yellow);
          d.arc(x + east * 30, TW + 30, 30, east > 0 ? Math.PI : 0, east > 0 ? Math.PI * 1.5 : -Math.PI / 2, .3, yellow);
          d.arc(x + 30, RW - 30, 30, Math.PI, Math.PI / 2, .3, yellow); d.arc(x - 30, RW - 30, 30, 0, Math.PI / 2, .3, yellow);
          for (const [o, dash] of [[0, 0], [.9, 0], [1.8, 1], [2.7, 1]]) d.line(x - 11, RW - 52 + o, x + 11, RW - 52 + o, .3, yellow, .07, dash ? .9 : 0, dash ? .9 : 0);
          d.stain('rubber', x, (TW + RW) / 2, 1.2, 70, 0, false, .03);
        }
        d.stain('rubber', (WEST + EAST) / 2, TW, EAST - WEST, 1.6, 0, false, .03); d.stain('grime', (WEST + EAST) / 2, TW, EAST - WEST, 7, 0, false, .03);
        // ---- the apron: slab joints, taxilanes, twelve painted stands, and the stains aircraft leave where they stand
        for (let x = -292.5; x < 300; x += 7.5) d.plate(x, -65, .14, 210, P.joint, .04);
        for (let z = -162.5; z < 40; z += 7.5) d.plate(0, z, 600, .14, P.joint, .04);
        for (let i = 0; i < 30; i++) d.stain(hash(i, 1) > .4 ? 'grime' : 'scuff', -296.25 + 7.5 * Math.floor(hash(i, 2) * 80) + 3.75, -166.25 + 7.5 * Math.floor(hash(i, 3) * 28) + 3.75, 7.4, 7.4);
        for (const z of [-128, -40, 22]) { d.line(-270, z, 270, z, .3, yellow); d.stain('rubber', 0, z, 540, 1.4, 0, false, .03); }
        for (const s of [-1, 1]) {
          d.line(s * 250, 22, s * 250, TW - 25, .3, yellow);
          d.arc(s * 250 - 25, TW - 25, 25, 0, Math.PI / 2, .3, yellow); d.arc(s * 250 + 25, TW - 25, 25, Math.PI, Math.PI / 2, .3, yellow);
        }
        for (const z of [-170, 40]) d.line(-300, z + (z < 0 ? 1.2 : -1.2), 300, z + (z < 0 ? 1.2 : -1.2), .25, white, .06, z < 0 ? 0 : 3, 3);
        cols.forEach((x, c) => {
          d.line(x, 22, x, -128, .3, yellow);
          rows.forEach((z, r) => {
            d.line(x - 3.5, z - 6.5, x + 3.5, z - 6.5, .4, yellow, .07);
            for (const sx of [-1, 1]) for (const sz of [-1, 1]) { d.line(x + sx * 14, z + sz * 16, x + sx * 14, z + sz * 11, .25, white, .06); d.line(x + sx * 14, z + sz * 16, x + sx * 9, z + sz * 16, .25, white, .06); }
            d.figures(String(r * 6 + c + 1), x + 9.5, z - 13, 3, white, .07);
            const k = r * 6 + c;
            d.stain('oil', x - 1.6, z + 6.5, 3 + 2 * hash(k, 1), 2 + 2 * hash(k, 2), hash(k, 3), true); d.stain('oil', x + 1.7, z + 5.6 + hash(k, 4), 2.4, 2 + hash(k, 5), 0, true);
            d.stain('grime', x, z + 2, 9, 17, 0, true); d.stain('rubber', x, z + 13, .9, 24, 0, false, .03);
          });
        });
        for (const x of [...Array(6)].flatMap((_, i) => [-279 + i * 26, 149 + i * 26])) { d.line(x, -128, x, -170, .25, yellow); d.stain('rubber', x, -150, 1, 40, 0, false, .03); }
        for (const x of [-68, 34]) for (const o of [-12, 12]) d.line(x + o, -128, x + o, -170, .25, yellow);
      }, PAVED - GROUND);
      apronMargins(d);
      // asphalt shoulders down both sides of the runway and taxiway, laid on the fill
      for (const s of [-1, 1]) { d.plate((WEST + EAST) / 2, RW + s * 33.75, EAST - WEST + 145, 7.5, P.tarmac, .05); d.plate((WEST + EAST) / 2, TW + s * 13.2, EAST - WEST, 3.4, P.patch, .05); }
      // ---- the hangar line, north of the apron: two rows of fighter shelters and two maintenance hangars
      shelters(-214,-187,[1,4]); shelters(214,-187,[3]);
      hangar(-68,-195,.55); hangar(34,-195);
      flightOffice(102,-192,8);
      for (const [x, z] of [[-306, -150], [-124, -176], [-17, -176], [86, -176], [128, -176], [306, -150], [-306, 20], [306, 20]]) d.mast(x, z, 26, Math.PI / 2);
      // ---- east of the apron: the tower, the fire station facing the taxiway, and the engine run-up bay behind its blast fence
      const towerStart = d.kit.triangles;
      d.tower(372, -118, 31);
      fallback(towerStart,d.kit.triangles);
      fixture('tower',372,-118);
      workshop('reef_fire',388, -52, 34, 16, 6.5, {roof: P.roofRed, doors: 4, seed: 21});
      fireAccess(d,388,TW-11.5,PAVED-GROUND);
      d.plate(-372, -6, 120, 64, P.concrete, .05); d.plate(-306, -6, 14, 30, P.concrete, .05);
      for (let x = -424.5; x < -312; x += 7.5) d.plate(x, -6, .14, 64, P.joint, .07); for (let z = -30.5; z < 26; z += 7.5) d.plate(-372, z, 120, .14, P.joint, .07);
      d.blastFence(-432, 28, -432, -40); d.blastFence(-432, -40, -352, -40); d.stain('grime', -400, -6, 50, 26, 0, true, .08); d.stain('rubber', -412, -6, 22, 9, 0, true, .08);
      d.line(-420, -6, -306, -6, .3, yellow, .09); d.figures('E', -340, 14, 4, white, .09);
      helipadAccess(d);
    // ---- the second flight line, further up the taxiway: six more shelters, a hangar and an empty apron
    d.in(0, 0, 0, () => {
      for (let x = 887.5; x < 1320; x += 7.5) d.plate(x, -15, .14, 110, P.joint, .04); for (let z = -62.5; z < 40; z += 7.5) d.plate(1100, z, 440, .14, P.joint, .04);
      d.line(900, 12, 1300, 12, .3, yellow); d.stain('rubber', 1100, 12, 400, 1.4, 0, false, .03);
      for (const x of [950, 1250]) { d.line(x, 12, x, TW - 25, .3, yellow); d.arc(x - 25, TW - 25, 25, 0, Math.PI / 2, .3, yellow); d.arc(x + 25, TW - 25, 25, Math.PI, Math.PI / 2, .3, yellow); }
      for (let i = 0; i < 6; i++) { d.line(935 + i * 26, 12, 935 + i * 26, -70, .25, yellow); d.stain('rubber', 935 + i * 26, -30, 1, 80, 0, false, .03); }
      for (const o of [-12, 12]) d.line(1210 + o, 12, 1210 + o, -70, .25, yellow);
      for (let i = 0; i < 12; i++) d.stain(hash(i, 51) > .4 ? 'grime' : 'scuff', 883.75 + 7.5 * Math.floor(hash(i, 52) * 58), -66.25 + 7.5 * Math.floor(hash(i, 53) * 14), 7.4, 7.4);
    }, PAVED - GROUND);
    shelters(1000,-87,[2]); hangar(1210,-95); flightOffice(1108,-92,9);
    for (const [x, z] of [[874, -56], [1090, -76], [1130, -76], [1326, -56], [874, 24], [1326, 24]]) d.mast(x, z, 26, Math.PI / 2);
    // ---- beside the runway: the glide-path hut and its aerial, approach-slope lights, the wind sleeve in its ring; beyond its northern end, the blast fence and approach lights
    d.box(EAST - 378, 232, 4, 3, 2.6, P.white); d.pole(EAST - 372, 232, .2, 13, P.orange); d.box(EAST - 372, 232, .5, 2.6, .4, P.orange, 9); d.box(EAST - 372, 232, .5, 2.6, .4, P.orange, 12);
    for (let i = 0; i < 4; i++) d.box(EAST - 374, 210 + i * 3, 1, 1.4, .8, P.orange);
    d.hoop(-180, 112, 7.5, paint(WHITE, P.coral), .06); d.pole(-180, 112, .12, 6, P.white); d.box(-178, 112, 3, .5, .5, P.orange, 5.6);
    d.blastFence(EAST + 104, 196, EAST + 104, 134, 4.5);
    for (let i = 0; i < 2; i++) for (let j = -2; j <= 2; j++) d.box(EAST + 82 + i * 12, RW + j * 2.6, .5, .5, .6 + i * .12, P.orange);
    // ---- the roads: one behind the hangars the length of the base and on to the works, a service road behind the second flight line, the cross streets
    // Bring the haul road along the normal to the gap in the contractor's fence.
    serviceBends(d,GATE_ROAD,8,.116);
    d.in(...fromSpit([0,0]), -TURN, () => spitMargins(d));
    streetGrid(d);
    verges(d,links);
    centralCourts(d);
    eastCourts(d);
    seawall(d, OUTLINE);
    d.in(0, 0, 0, () => lagoonSide(d), .02);
      // power station: the sets run day and night, so its stacks are the hottest thing on the island
      d.shed(-540, -262, 44, 22, 9, {roof: P.roofGrey, doors: 2, seed: 31});
      for (let i = 0; i < 4; i++) { d.cyl(-555 + i * 10, -247.5, .7, 5, P.hot, 9); d.box(-555 + i * 10, -246, 2.4, 2, 2.2, P.hot, 0); }
      d.fence([[-510, -278], [-486, -278], [-486, -248], [-510, -248]], 2.4); for (let i = 0; i < 3; i++) { d.box(-498, -270 + i * 8, 5, 3.4, 3, P.steel); d.box(-498, -270 + i * 8, 2, 4.4, .8, P.dark, 3); }
      d.lie(-580, -275, 1.6, 9, P.tank, 2.2, Math.PI / 2); d.lie(-574, -275, 1.6, 9, P.tank, 2.2, Math.PI / 2); d.wall([[-585, -282], [-569, -282], [-569, -268], [-585, -268], [-585, -282]], 1, .4);
      // motor transport and stores
      workshop('workshop_long',-400, -262, 86, 26, 7.5, {roof: P.roofBlue, doors: 7, seed: 33, apron: 10}); d.plate(-400, -239, 96, 12, P.concrete, .04);
      for (let i = 0; i < 6; i++) if (hash(i, 77) > .3) d.lorry(-470 + i * 4.4, -290, Math.PI / 2, [0x5b6148, 0x7c8a90, 0x5b6148][i % 3], i % 2 === 0);
      workshop('workshop_west',-255, -262, 64, 30, 9, {roof: P.roofBlue, doors: 3, seed: 35, apron: 9}); workshop('workshop_slate',-178, -262, 64, 30, 9, {roof: P.roofGrey, doors: 3, seed: 36, apron: 9});
      d.containers(-232, -288, 5, 2, 2, {seed: 4});
      // headquarters with its forecourt, and the accommodation blocks ranged behind
      d.block(-20, -262, 84, 17, 4, {seed: 41}); d.carPark(-20, -241, 22, 1, {seed: 5, fill: .5}); d.pole(-20, -236, .15, 14, P.white); d.plate(-20, -236, 5, 5, P.kerb, .06);
      d.block(190, -252, 70, 13, 4, {hip: true, roof: P.roofRed, seed: 43}); d.block(190, -280, 70, 13, 4, {hip: true, roof: P.roofRed, seed: 44});
      d.shed(285, -262, 44, 26, 7, {roof: P.roofGreen, style: 'hip', seed: 45, wall: P.cream}); d.carPark(128, -264, 8, 2, {seed: 9, yaw: Math.PI / 2, fill: .45});
      for (const [x, s] of [[-250, 51], [-170, 52], [-90, 53]]) d.block(x, -342, 62, 13, 5, {hip: s % 2 === 1, roof: P.roofRed, seed: s});
      d.plate(0, -342, 76, 52, P.concrete, .05); d.court(-18, -352); d.court(18, -352, 0); d.court(-18, -330); d.pole(34, -326, .15, 12, P.white);
      d.block(120, -326, 58, 14, 3, {seed: 57}); d.block(120, -356, 58, 14, 3, {seed: 58}); d.shed(210, -340, 40, 24, 7, {roof: P.roofBlue, doors: 2, seed: 59, apron: 8});
      d.shed(292, -340, 50, 22, 6.5, {roof: P.roofGrey, seed: 61, doors: 2}); d.tank(304, -366, 6.5, 7, P.tank); d.tank(286, -366, 6.5, 7, P.tank); d.box(295, -354, 30, .5, .5, P.pipe, .4);
      // the fuel farm stands apart at the east end, bunded, with the stand where bowsers load
      farm(455, -318, 3, 2, 9, 11); d.plate(448, -262, 60, 22, P.concrete, .05); d.box(448, -262, 26, 9, .4, P.roofGrey, 5.4);
      for (const sx of [-10, 10]) for (const sz of [-3.5, 3.5]) d.pole(448 + sx, -262 + sz, .2, 5.4, P.steel); d.box(448, -262, 20, .8, 1.6, P.pipe, .3);
      d.stain('oil', 448, -262, 30, 12, 0, true); d.claim(448, -262, 64, 26);
      // communications at the north-west corner: a dish and a radome on plinths, and two lattice masts
      d.shed(-640, -330, 30, 16, 5, {style: 'flat', seed: 71}); d.cyl(-690, -340, 5, 4, P.cream); d.ball(-690, -340, 6, P.white, 8.5); d.cyl(-600, -362, 2, 3, P.cream);
      d.dish(-600, -362, 4.5, .8);
      d.aerial(-690, -290, 34); d.aerial(-560, -362, 28); d.fence([[-722, -384], [-540, -384], [-540, -310], [-722, -310], [-722, -384]], 2.4);
    for (const x of [-735, -320, 70, 360, 640, 900, 1200]) d.lamps(x + 12, -232, x + 260, -232, 6);
    // ---- north of the airfield. The sensor station: two radomes on towers, dishes, lattice masts, inside its own fence
    d.fence([[693, -208], [792, -208], [792, -36], [612, -36], [612, -208], [685, -208]], 2.4); d.shed(652, -182, 42, 18, 6, {style: 'flat', seed: 101});
    for (const [x, z] of [[690, -118], [752, -78]]) {
      const first = d.kit.triangles;
      d.cyl(x, z, 5, 9, P.cream); d.cyl(x, z, 6.4, .6, P.concrete, 9);
      d.ball(x, z, 6.5, P.white, 14); d.claim(x, z, 14, 14);
      fallback(first,d.kit.triangles);
      fixture('reef_dome',x,z);
    }
    d.dish(738, -166, 6, 1.2); d.dish(676, -62, 4, 2.4); d.aerial(640, -100, 36); d.aerial(772, -186, 30); d.claim(700, -122, 180, 172, 0);
    // the ships' fuel, bunded, by the harbour
    farm(726, -342, 2, 2, 8, 10);
    // the harbour: a basin behind two moles, quays on three sides, a crane, transit sheds and a container yard behind
    d.in(0, 0, 0, () => {
      const face = {drop: 3, dressed: true};
      d.quay(1178, -264, 824, -264, face);
      d.quay(824, -264, 824, -372, face);
      d.quay(1178, -372, 1178, -264, face);
      // The three civilian boats below lie alongside these two faces.
      const post = i => 1174 - i * 346 / 14;
      for (const side of [-1, 1]) {
        const fore = side > 0, z = fore ? -269.16 : -268.12, y = fore ? .83 : .47;
        d.mooring(post(11 - side), -262.9, .56, 900 + side * 12.46, z, y, .24, P.timber);
        d.mooring(post(11 - side), -262.9, .36, 900 + side * 11.74, z, y - .12, .23, P.cable);
        d.mooring(post(side > 0 ? 3 : 6), -262.9, .61, 1060 + side * 27, -267, .75, .18, P.timber);
        d.mooring(822.9, side > 0 ? -318 : -343, .43, 827.08, -330 + side * 6, -.76, .17);
      }
      d.rails(842, -251, 1160, -251); d.portalCrane(948, -251, {slew: Math.PI}); d.stain('grime', 1000, -251, 320, 13);
      d.shed(1192, -306, 34, 14, 5, {style: 'flat', seed: 104, yaw: Math.PI / 2}); d.containers(810, -318, 4, 2, 2, {seed: 6, yaw: Math.PI / 2, length: 6.1}); d.materials(1192, -352, 'pallets', {n: 9, seed: 7});
      for (const [x, z] of [[806, -246], [1000, -241], [1196, -246], [806, -366], [1196, -366]]) d.mast(x, z, 24);
      d.claim(1001, -251, 372, 30, 2); d.claim(810, -306, 30, 140, 2); d.claim(1192, -306, 30, 140, 2);
    }, 3 - GROUND);
    berthAccess(d,3-GROUND);
    moleHeads(d);
    for (const side of [-1, 1]) harbourLantern(d,1001 + side * 84,-386,side < 0 ? P.red : P.green);
    workshop('workshop_blue',872, -184, 72, 34, 9, {roof: P.roofBlue, doors: 3, seed: 105, apron: 9}); workshop('workshop_pair',958, -184, 72, 34, 9, {roof: P.roofBlue, doors: 3, seed: 106, apron: 9}); workshop('workshop_grey',1044, -184, 72, 34, 9, {roof: P.roofGrey, doors: 3, seed: 107, apron: 9});
    d.plate(1146, -184, 92, 50, P.concrete, .04); d.containers(1146, -190, 5, 5, 2, {detailed: true, seed: 13}); d.lorry(1118, -164, .1, 0x7c8a90, true); d.lorry(1172, -163, 3.2, 0x5b6148, false);
    // quarters for the garrison at the north end of the base, with their mess and courts
    for (const x of [1272, 1350]) for (const z of [-262, -292, -322]) d.block(x, z, 62, 13, 4, {hip: true, roof: P.roofRed, seed: Math.round(x - z)});
    d.shed(1438, -270, 44, 26, 7, {roof: P.roofGreen, style: 'hip', seed: 111, wall: P.cream}); d.plate(1438, -332, 44, 52, P.concrete, .05); d.court(1438, -344); d.court(1438, -321); d.carPark(1311, -352, 14, 1, {seed: 21, fill: .45});
    // the sports ground, and the solar field that helps carry the island's load by day
    playingField(d);
    islandAmenities(d,lights);
    // ---- the head of the island, drawn square to the compass as the works on it are set out: the contractor's fence and gate,
    // the haul road, the wheel tracks to each formation, spoil, materials, plant. Whatever is being built, this is the site.
    d.in(...fromSpit([0, 0]), -TURN, () => {
      for (const [x, z] of PADS) { d.plate(x, z, 66, 66, P.graded, .02); for (const sx of [-1, 1]) for (const sz of [-1, 1]) d.pole(x + sx * 30, z + sz * 30, .09, 1.3, P.orange); }
        const routes = [[[-40, 96], [-36, 30], [-30, -30], [-70, -62], [-150, -78], [-150, -92]], [[-30, -30], [40, -52], [130, -62], [130, -80]], [[-70, -62], [-110, -30], [-215, -34], [-240, -90]], [[40, -52], [200, -30], [232, -100], [215, -170]],
          [[-30, -30], [-10, -110], [-20, -190]], [[-240, -90], [-232, -160], [-190, -196], [-60, -202], [-20, -190], [60, -186], [180, -196], [215, -170]]];
        routes.forEach((r, i) => { d.tracks(r, 2.3, 'rut', i * 7); if (i < 2) d.tracks(r.map(([x, z]) => [x + 3.4, z + 1.2]), 2.3, 'rut', i * 7 + 3); });
        haulAccess(d);
        // spoil from the grading, heaped clear of the pads, and stockpiled coral aggregate
        d.heap(-236, -52, 10, 4.2, P.spoil, 1); d.heap(-222, -66, 7, 3, P.spoil, 2); d.heap(228, -182, 9, 3.8, P.spoil, 3); d.heap(-28, -204, 8, 3.4, P.spoil, 4);
        d.heap(52, -148, 6.5, 3, P.coral, 5); d.heap(64, -140, 5, 2.4, P.coral, 6); d.heap(30, -160, 5.5, 2.6, P.gravel, 7);
        // materials laid down beside each pad, and the plant that is doing the work
        PADS.forEach(([x, z], i) => { d.materials(x + 54, z + 46, 'blocks', {n: 6, seed: 3 + i}); d.materials(x + 66, z + 46, 'pallets', {n: 6, seed: 5 + i}); d.stain('damp', x + 60, z + 46, 34, 20, 0, true); });
        d.materials(-12, -150, 'rebar', {n: 5, seed: 8, yaw: .3}); d.materials(206, -128, 'timber', {n: 6, seed: 9, yaw: 1.2}); d.materials(-232, -128, 'pipes', {n: 2, seed: 10, yaw: 1.5});
        d.excavator(-216, -78, 2.2); d.dozer(214, -168, .5); d.roller(-52, -58, -.6); d.excavator(40, -168, -.8, 5);
        // the contractor's compound by the gate: cabins, stores, a few cars, the site fence
        siteOffices(d);
        siteGate(d);
    }, CLEARED - GROUND);
  });
  const [works]=d.build(g,GROUND,weatheredWorks()).children;
  works.geometry=compactKit(works.geometry,{adjacent:true});
  works.userData.fallbackFaces = fallbackFaces;
  works.userData.freight=freight;
  reefLighting(lights,at,columns());
  harbourLights(g, lights, GROUND);
  finish();
  // palms among the buildings of the base and salt scrub on the head; none on the airfield, where nothing is let grow
  const box = OUTLINE.map(at).reduce((b, [x, z]) => [Math.min(b[0], x), Math.min(b[1], z), Math.max(b[2], x), Math.max(b[3], z)], [Infinity, Infinity, -Infinity, -Infinity]);
  dress(g, rnd, ...box, {trees: 900, crowns, huts: 0, y: GROUND, keep: (x, z) => { const [u, v] = toIsland([x, z], origin), [hx, hz] = [x - sx, z - sz];
    return !d.taken(x, z, 7) && (within(SCRUB, hx, hz) ? !within(GRADED, hx, hz) && hash(Math.round(u), Math.round(v)) < .5 : u > -735 && u < 1500 && v < -212 && v > -392 && !(u > 780 && u < 1220 && v < -232)); }});
  // Harbour craft at the quays.
  const boats=[];
  for (const [kind, u, v, side, heading] of [['tug', 900, -264, -1, BEARING], ['barge', 1060, -264, -1, BEARING + 180], ['workboat', 824, -330, 1, BEARING + 90]]) {
    const s = ship(kind, 0, 0, heading), off = 2.2 + s.userData.B / 2, [x, z] = at(side < 0 ? [u, v - off] : [u + off, v]);
    s.position.set(x, 0, z); Object.assign(s.userData, {x, z}); g.add(s);
    boats.push(s);
  }
  islandLife(g,at,boats);
}

// The nose points into the stand. Back out and swing west onto the lane,
// then follow the course normally. Both first bends fit inside 50 m of
// the stand (22 or 40 m to the lane), well short of the next turn.
function apronYaw(a, [u, v], parked) {
  if (a.heading == null) return parked;
  const yaw = -THREE.MathUtils.degToRad(a.heading);
  if (a.phase !== 'taxi' && a.phase !== 'taxi-in') return yaw;
  const distance = Math.hypot(a.u - u, a.v - v);
  if (distance >= 50) return yaw;
  const nose = a.phase === 'taxi' ? -yaw : yaw;
  return THREE.MathUtils.lerp(parked, nose, THREE.MathUtils.smoothstep(distance, 0, 8));
}

// The long leg home can double back almost 180 degrees where it meets
// final approach. A course measured across that corner flips in a single
// frame. Average the unwrapped course over a fixed twelve-second interval.
// Anchor the samples to watch time so pauses and seeks need no history.
function airborneYaw(a, spot, sortie, t) {
  const wing=sortie.slots.indexOf(a.slot);
  const second=Math.floor(t+.5);
  let sum=0, angle, first;
  for (let i=-6;i<=6;i++) {
    const {heading}=sortiePose(sortie,wing,second+i,spot);
    if (i===-6) first=angle=heading;
    else angle+=THREE.MathUtils.euclideanModulo(heading-angle+180,360)-180;
    if (i<6) sum+=angle;
  }
  return -THREE.MathUtils.degToRad((sum+(t+.5-second)*(angle-first))/12);
}

export const fieryCross = {
  // ------------------------------------------------------------------ Fiery Cross Reef, north spit
  // Its own: the two pads (their revetment is one of the worksheet's answers), what stands on them, the cable runs to the
  // radars, and the tarpaulins. The cleared site round them belongs to the place and is drawn with the island.
  RADARS(g, v, ccd, rnd, {shared = false} = {}) {
    if (!shared) layIsland(g, 'RADARS');
    const pads = PADS, top = raised(g, CLEARED);
    top.name = 'pads';
    for (const [x, z] of pads) things.pad(top, x, z, 62, v !== 'benign');
    if (ccd) { for (const [x, z] of pads) { things.tarp(top, x, z, 50, 44); things.tarp(top, x + 60, z + 46, 30, 16); } return pads.map(([x, z]) => [x, z, 55]); }
    if (v === 'true') {
      pads.forEach(([x, z], i) => things.radar(top, x, z, i * 1.3));
      // the cable runs: open trenches from each shelter's set out through the pad's open side to the site's generator hut
      const d = draft();
      d.trench([[pads[0][0] + 26, pads[0][1] + 18], [pads[0][0] + 26, pads[0][1] + 44], [-22, -40]]); d.trench([[pads[1][0] + 26, pads[1][1] + 18], [pads[1][0] + 26, pads[1][1] + 44], [2, -40]]);
      d.box(-10, -40, 9, 5, 3.2, tone8(0x8f958a, .9, .8)); d.plate(-10, -40, 8.6, 4.6, P.roofGrey, 3.22); d.cyl(-7, -41.5, .25, 1.4, P.hot, 3.2); d.lie(-10, -35.6, .8, 3, P.tank, 1, 0);
      d.materials(-40, -66, 'drums', {n: 3, seed: 2}); d.stain('damp', -10, -40, 20, 14, 0, true);
      d.build(g, CLEARED).name = 'cable runs';
    }
    if (v === 'benign') { things.dome(top, pads[0][0], pads[0][1]); things.plant(top, pads[1][0], pads[1][1]); }
    if (v === 'different') { for (const [x, z] of pads) { things.tel(top, x - 14, z - 6, .5); things.tel(top, x + 14, z + 8, .5); } things.truck(top, 0, -86, .2); things.mobileCrane(top, 14, -70, 30); }
    return pads.map(([x, z]) => [x, z, 55]);
  },
  // ------------------------------------------------------------------ Fiery Cross Reef, apron
  // Its own: what stands on the apron. The apron's own frame is the island's, so the stands are given as they are painted.
  // Where the aircraft are real and the exercise gives them a flying programme (`flying`), they fly it: an aircraft
  // away on a sortie is off its stand and wherever sorties.js puts it at that moment, on the taxiway, on the runway
  // or kilometres out on its patrol at its height, with its shadow on the sea below where the sun throws it.
  FIGHTERS(g, v, ccd, rnd, {shared = false, flying = null} = {}) {
    if (!shared) layIsland(g, 'FIGHTERS');
    const spots = [], top = raised(g, PAVED), [x0, z0] = toSite([0, 0]), craft = [];
    top.position.x = x0; top.position.z = z0; top.rotation.y = TURN; top.name = 'apron';
    grid(8, 4, -150, -80, 100, 80, (x, z, i) => spots.push([x, z, i]));
    for (const [x, z, i] of spots) {
      if (v === 'true') {
        craft.push(things.fighter(top, x, z, Math.PI / 2 + .04 * (i % 3 - 1)));
        // Keep the fuel truck and its tank clear of the returning
        // wingtip along the front row's much narrower taxi lane.
        things.bowser(top, x + 22, z + (z<0 ? 12 : 6), .3);
        things.trolley(top, x - 14, z + 9);
        things.trolley(top, x - 14, z - 9);
      }
      if (v === 'benign') things.fighter(top, x, z, Math.PI / 2 + .3 * (rnd() - .5), true, i === 2 || i === 5);
      if (v === 'different') craft.push(things.uav(top, x, z, Math.PI / 2));
    }
    if (v === 'different') for (const x of [-210, 0, 210]) things.van(top, x, -128, 0);
    if (flying && craft.length === spots.length) {
      const stands = spots.map(([x, z]) => [x, z]), parked = craft.map(m => m.rotation.y);
      // a shadow for an aircraft in the air: its own plan, flat on the sea, seen by a camera and by nothing else
      const dark = M(0x05090c, 0, 0, {transparent: true, opacity: .5, depthWrite: false, hide: {SAR: true, IR: true}});
      const rigs=craft.map(m=>{
        const shadow=new THREE.Mesh(m.geometry,dark);
        shadow.visible=false;
        shadow.renderOrder=3;
        top.add(shadow);
        return sortieRig(m,shadow,v==='true' ? 'fighter' : 'uav',.3-PAVED);
      });
      const sun = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
      const existing=g.userData.animate;
      g.userData.animate = (t,observed) => {
        existing?.(t,observed);
        const light = sunLocal(flying.lat, flying.lon, flying.epoch + t * 1000);
        sun.set(light.x, light.y, light.z).applyAxisAngle(up, -TURN);              // the sun's direction in the apron's own frame
        apronAt(flying.sorties, t, stands).forEach((a, i) => {
          const sortie=a.phase==='parked' ? null : flying.sorties.find(s=>s.n===a.sortie && s.slots.includes(i));
          const yaw=a.phase==='air' ? airborneYaw(a,stands[i],sortie,t) : apronYaw(a,stands[i],parked[i]);
          rigs[i](a,stands[i],sortie,t,yaw,sun);
        });
      };
      g.userData.stands = stands;
    }
    return [[0, -40, 230]];
  },
};
