// From Watchfloor Art with the renderer and loopback server running:
// WATCHFLOOR_URL=http://127.0.0.1:8876/ node frontend/tests/unreal.browser.mjs
// Optional WATCHFLOOR_CHROME points to a local Chromium executable.
// Only the test document is intercepted. All renderer requests use the real server.
import assert from 'node:assert/strict';
import {mkdir, writeFile} from 'node:fs/promises';
import {build} from 'esbuild';
import {fileURLToPath} from 'node:url';
import {chromium} from '@playwright/test';
import {Matrix4,Vector3} from 'three';

const root = fileURLToPath(new URL('../../', import.meta.url));
const address = new URL('/__sensor_probe?unreal=1', process.env.WATCHFLOOR_URL || 'http://127.0.0.1:8876/');
assert(['localhost', '127.0.0.1'].includes(address.hostname) && address.protocol === 'http:');
const output = new URL('../../work/', import.meta.url);
await mkdir(output, {recursive:true});

// Lock the entire scene, including clouds, illumination and camera pose.
// Only change the surface film in the renderer. This separates a material
// error from weather in front of the lens, which can obscure a whole site.
async function checkRain(page,label,packet) {
  const {width,height,mode,precipitation}=packet;
  const offset=4+width*height*4;
  let sequence=packet.seq;
  async function sample(film) {
    sequence=sequence%0x7fffffff+1;
    const response=await page.request.post(new URL('/api/unreal/frame',address).href,
      {data:{...packet,seq:sequence,precipitation:film}});
    assert(response.ok(),label+' rain response '+response.status());
    const raw=await response.body();
    assert.equal(raw.length,offset+width*height*4);
    assert.equal(raw.readUInt32LE(0),sequence);
    return raw.subarray(4);
  }
  // The EO packet also carries the observation direction. Omitting it
  // resets the native observer to vertical, which changes dry reflections.
  // Test both the real camera and the legacy reset against their own baselines.
  const dry=await sample(precipitation);
  const legacy=mode==='EO' ? await sample(undefined) : dry;
  const impact=[1,1,1,19.75,8.5,...(precipitation?.slice(5) ?? [0,1,0])];
  const shower=await sample(impact);
  const pixels=width*height;
  const depth=dry.subarray(4*pixels);
  const delta=(a,b,k)=>Math.abs(a[k]-b[k])+Math.abs(a[k+1]-b[k+1])+Math.abs(a[k+2]-b[k+2]);
  function checkGeometry(frame) {
    assert(depth.equals(frame.subarray(4*pixels)),label+' moisture displaced geometry');
    for (let k=3;k<4*pixels;k+=4)
      if (dry[k]!==frame[k]) assert.fail(label+' moisture changed coverage');
  }
  // Independent Metal renders can round colours differently, even for
  // repeated dry requests. Depth and pixel coverage must be identical.
  function residual(frame,reference,phase) {
    let sum=0,count=0;
    for (let k=0;k<4*pixels;k+=4) {
      if (dry[k+3]!==255) continue;
      sum+=delta(frame,reference,k);
      count++;
    }
    assert(count>0 && sum<.04*3*count,label+' unstable colour or leaked rain during '+phase+' (mean channel error '+sum/(3*count)+')');
    return sum;
  }
  checkGeometry(shower);
  if (mode!=='EO') {
    assert.equal(precipitation,undefined);
    residual(shower,dry,'non-optical');
    return;
  }
  assert.equal(precipitation.length,8);
  assert.deepEqual(precipitation.slice(0,2),[0,0]);
  assert(Math.abs(Math.hypot(...precipitation.slice(5))-1)<1e-5);
  // Repeated dry captures on Metal cycle over eight samples. At some
  // offsets even a dry-to-dry pair differs by one level in >4% of channels.
  // Compare each state with its own phase, keeping the original tolerance
  // and checking depth and coverage at every intermediate rain step.
  const later=await sample([1,1,1,20.04,8.88,...impact.slice(5)]);
  for (let step=2;step<=4;step++) {
    const frame=await sample([1,1,1,19.75+.29*step,8.5+.38*step,...impact.slice(5)]);
    checkGeometry(frame);
  }
  const damp=await sample([.65,0,.4,0,0,...impact.slice(5)]);
  const clear=await sample(precipitation);
  const reset=await sample(undefined);
  const rewind=await sample(impact);
  for (const frame of [legacy,later,damp,clear,reset,rewind]) checkGeometry(frame);
  const error=residual(rewind,shower,'rain rewind');
  residual(clear,dry,'clear replay');
  residual(reset,legacy,'legacy reset');
  let solid=0,wet=0,remaining=0,motion=0;
  for (let k=0;k<offset-4;k+=4) {
    if (dry[k+3]!==255) continue;
    ++solid;
    if (delta(dry,shower,k)>3) ++wet;
    if (delta(dry,damp,k)>3) ++remaining;
    motion+=delta(shower,later,k);
  }
  console.log(label,'rain',{solid,wet,remaining,motion,error});
  assert(wet>solid*.05 && remaining>solid*.03,label+' missing wet surfaces');
  assert(motion>solid*.1 && motion>error*10,label+' missing or unstable rain impacts');
}

// Draw through the original sensor entry point and scene builders. The test
// world is local to this tab, with no orders, saves or server session changes.
const {outputFiles} = await build({
  write:false, bundle:true, format:'iife', platform:'browser', target:'es2020',
  stdin:{resolveDir:root, contents:`
    import {createSensorView} from './frontend/src/sensor-view.js';
    import {RADARS_AT, SITES, toSite} from './frontend/src/scenes-reef.js';
    import {fromStation} from './frontend/src/reef-plan.js';
    import {eastSite, STANDS} from './frontend/src/yulin-plan.js';
    import {toGeo} from './frontend/src/world-frame.js';
    import world from './frontend/tests/fixtures/world-42.json';
    import {paintExposure} from './frontend/src/pictures.js';
    import {groundRange} from './frontend/src/sensor-horizon.js';
    const id=new URL(location.href).searchParams.get('probe');
    // Isolated visual fixtures. These only drive the lens. No exercise or
    // persistent state is created, and the source geometry is the game's.
    const shots={
      orbital: ['COMBATANTS',21.3,121.55,3600,-40,-420,320,'EO','destroyer'],
      satir:  ['COMBATANTS',21.3,121.55,3600,30,470,320,'IR','destroyer_helo'],
      satsar: ['SAG',15.21,118.14,5200,0,0,320,'SAR','destroyer055_helo'],
      fleet:  ['COMBATANTS',21.3,121.55,3600,-40,-420,255,'EO','destroyer'],
      turret: ['COMBATANTS',21.3,121.55,3600,30,470,260,'EO','destroyer_helo'],
      isar:   ['COMBATANTS',21.3,121.55,3600,30,470,260,'ISAR','destroyer_helo'],
      ships:  ['SAG',15.21,118.14,5200,0,0,320,'SAR','destroyer055_helo'],
      trawlers:['MILITIA',15.135,117.742,2200,60,-40,170,'EO','trawler_cargo2'],
      piers:  ['AMPHIB',18.221,109.563,2400,-135,-169,340,'EO','amphib'],
      stores: ['AMPHIB',18.221,109.563,2400,-230,-640,245,'EO','stores'],
      channel:['BARRIER',21.82,121.28,3200,-20,-150,65,'EO','workboat'],
      dredge: ['DREDGE',15.108,117.826,2400,-330,-20,215,'EO','dredger'],
      subs:   ['SUBS',18.203,109.694,2000,-433,-62,235,'IR','ssbn'],
      sortie: ['SORTIE',18.196,109.558,4200,58,1140,370,'EO','amphib'],
    };
    // Location in island metres, field width, look azimuth/elevation, sensor and variant.
    const works = {
      'short-bay': [810,-318,32,149,34,'EO','freight_20'],
      'reef-stores': [1146,-190,60,111,35,'EO','freight_40'],
      'reef-forms': [631,-251,44,187,34,'EO','stock_form_1'],
      'reef-freight-orbit': [1142,-203,96,175,62,'EO','freight_40'],
      'reef-freight-sar': [810,-318,65,87,61,'SAR','freight_20'],
      shelters: [-230,-196,99,132,28,'EO','shelter_open'],
      'orbital-shelters': [-214,-186,205,126,66,'EO','shelter_closed'],
      'tank-farm': [455,-311,106,142,41,'EO','farm_tank'],
      'harbour-tanks': [726,-342,70,106,66,'IR','farm_tank'],
      station: [703,-136,56,146,30,'EO','reef_dome'],
      'station-radar': [719,-98,146,125,54,'SAR','reef_dome'],
      'west-vault': [-68,-189,104,126,26,'EO','vault_open'],
      'hangar-apron': [-14,-179,242,115,65,'EO','vault_closed'],
      'flight-office': [102,-192,71,39,34,'EO','reef_office'],
      'fire-station': [388,-52,62,129,31,'EO','reef_fire'],
      'shop-bays': [-400,-258,114,132,33,'EO','workshop_long'],
      'east-shops': [958,-177,298,96,65,'EO','workshop_pair'],
      'east-vault': [1210,-93,118,94,37,'EO','vault_closed'],
      'roof-radar': [-219,-260,185,91,57,'SAR','workshop_west'],
      'vault-heat': [-14,-195,218,145,46,'IR','vault_open'],
      'stand-three': [-50,-80,63,128,43,'EO','dragon'],
      'runway-pours': [-1230,165,175,95,57,'EO','paving-5'],
      'free-stand': [-46,-76,94,0,62,'EO','dragon'],
    };
    // The same docks are flooded in the ordinary case and hold hulls on
    // blocks in the maintenance variant. No alternate asset is added by a test.
    const wash={
      'bow-wave': ['COMBATANTS',-45,-353,80,'EO','wash_bow',221,37],
      'stern-wash': ['COMBATANTS',-34,-514,94,'EO','wash_stern',107,34],
      'shoulder': ['COMBATANTS',-30,-420,78,'EO','wash_side',85,31],
      'wake-orbit': ['COMBATANTS',30,433,286,'EO','wash_stern',172,64],
      'free-wash': ['COMBATANTS',-35,-486,83,'EO','wash_stern',0,62],
      'carrier-wash': ['SORTIE',44,653,132,'EO','wash_stern',221,32],
      'carrier-bow': ['SORTIE',58,1227,165,'EO','wash_bow',124,38],
      'cruiser-crest': ['SAG',58,34,117,'EO','wash_bow',156,31],
      'cruiser-orbit': ['SAG',-60,-35,348,'EO','wash_stern',58,68],
      'launch-wash': ['SORTIE',-30,196,76,'EO','wash_bow',144,42,'different'],
      'wake-thermal': ['COMBATANTS',-34,-506,108,'IR','destroyer',195,47],
      'wake-radar': ['COMBATANTS',-34,-496,176,'SAR','destroyer',251,63],
    };
    // The finger piers and the main quay now occupy separate survey blocks.
    // Keep the same field widths and view angles relative to each block.
    function eastView(key,block,x,z,span,asset,bearing,elevation) {
      const site=eastSite(STANDS[key].point);
      return [key,...site.point(x,z,block),span,'EO',asset,site.heading(bearing,block),elevation];
    }
    const port = {
      'locking-bars': ['AMPHIB',509,-457,46,'EO','freight_40',126,29],
      'formwork': ['SUBS',-620,-245,24,'EO','stock_form_2',136,29],
      'sheet-steel': ['SUBS',-621,-212,26,'EO','stock_plate_1',258,31],
      'canvas': ['SUBS',-517,-245,24,'EO','stock_tarp_3',136,29],
      'boards': ['SUBS',-515,-217,27,'EO','stock_timber_2',202,31],
      'triple-stack': ['SUBS',-418,-238,42,'EO','freight_40',211,32],
      'rail-lane': ['SORTIE',491,-1293,47,'EO','freight_40',229,33],
      'freight-orbit': ['AMPHIB',-617,-436,85,'EO','freight_40',173,66],
      'steel-sar': ['SUBS',-615,-226,78,'SAR','stock_plate_3',85,56],
      'canvas-heat': ['SUBS',-515,-244,40,'IR','stock_tarp_1',129,35],
      'free-freight': ['SUBS',128,-290,83,'EO','freight_40',0,62],
      'hoist':['AMPHIB',-559,-216,57,'EO','mobile_90',106,33],
      'pump-arch':['SORTIE',725,-992,48,'EO','fuel_gantry',155,39],
      'van-queue':['AMPHIB',-615,-297,39,'EO','delivery_box',119,37],
      'load-lift':['SUBS',-564,-247,21,'EO','lift_crate',158,32],
      'sheet-load':['SUBS',-260,-248,24,'EO','delivery_tarp',204,34],
      'pickup':['SUBS',-584,-222,26,'EO','lift_empty',127,34],
      'trusses':['SUBS',762,-324,42,'EO','lattice_sand',157,34],
      'pipe-saddle':['AMPHIB',721,59,24,'EO','pipe_rack',104,36],
      'terminal':['SORTIE',721,-747,35,'EO','pipe_end',149,38],
      'van-orbit':['SORTIE',585,-1334,79,'EO','delivery_box',145,61],
      'idle-boom':['AMPHIB',-399,-226,63,'EO','mobile_80',112,38,'different'],
      'outer-boom':['AMPHIB',139,-229,65,'EO','mobile_100',179,61,'different'],
      'free-yard':['SUBS',-568,-222,82,'EO','lattice_gold',0,62],
      'lift-heat':['SUBS',-567,-247,27,'IR','lift_crate',151,35],
      'service-sar':['SUBS',-615,417,175,'SAR','delivery_box',239,62],
      'yard-wide':['SUBS',-99,-275,1110,'EO','ship_hall',210,60],
      'west-shop':['SUBS',-560,-315,174,'EO','dock_vault_blue',166,28],
      'east-hall':['AMPHIB',-20,-623,222,'EO','dock_vault_grey',153,34],
      'green-store':['SORTIE',468,-1622,162,'EO','east_green',193,31],
      'dock-fitting':['SUBS',-231,-263,171,'EO','basin_52',101,36],
      'dispatch':['SUBS',553,-293,153,'EO','basin_81',124,47],
      'north-shops':['SUBS',20,-307,227,'EO','basin_53',121,63],
      'south-stores':['SUBS',-609,420,348,'EO','south_72',270,62],
      'south-bays':['SUBS',-620,427,121,'EO','south_72',248,27],
      'crane-track':['AMPHIB',121,-223,81,'EO','paving-9',150,54],
      'pier-pours':['SUBS',-251,-72,44,'EO','paving-11',109,52],
      'fuel-trunk':['SORTIE',726,-987,92,'EO','paving-13',129,54],
      'fill-yard':['SUBS',759,-294,113,'EO','paving-14',137,50],
      'free-pier':['SUBS',-470,400,92,'EO','paving-12',0,62],
      'shop-heat':['SUBS',-47,-261,116,'IR','basin_54',251,35],
      'vault-sar':['SORTIE',-20,-1650,291,'SAR','dock_vault_grey',85,51],
      'pier-brow':['AMPHIB',-379,-187,34,'EO','gangway_high',41,43],
      'berth-spacer':eastView('SORTIE','berth1',-464,-193,38,'camel_large',139,32),
      'floating-fender':eastView('SORTIE','berth1',-510,-195,22,'pneumatic',154,35),
      'spacer-quay':eastView('SORTIE','quay',-464,-193,38,'bumper',139,32),
      'fender-quay':eastView('SORTIE','quay',-510,-195,22,'bumper',154,35),
      'boat-brow':['SUBS',-435,-104,29,'EO','gangway_low',219,46],
      'service-ladder':['SUBS',-466,339,39,'EO','gangway_level',76,44],
      'tender-stairs':['SUBS',-316,553,50,'EO','gangway_steep',98,45],
      'berth-overhead':eastView('SORTIE','berth1',-460,-194,145,'camel_large',120,63),

      'quay-crane':['AMPHIB',-275,-242,104,'EO','portal_upper',156,31],
      'pier-overhead':['AMPHIB',0,-197,204,'EO','portal_upper_grey',102,63],
      'dry-dock':['SUBS',-348,-267,205,'EO','ssbn_dock',117,39,'benign'],
      'wet-dock':['SUBS',-348,-267,205,'EO','portal_upper',117,39],
      'dock-gate':['SUBS',-330,-156,67,'EO','caisson',165,44,'benign'],
      'ship-hall':['SUBS',322,-318,185,'EO','ship_hall',153,32],
      'dock-thermal':['SUBS',-130,-250,194,'IR','ssbn_dock',104,49,'benign'],
      'dock-radar':['SUBS',-233,-248,370,'SAR','ssbn_dock',108,45,'benign'],
    };
    // Coastline close-ups and wider passes, all using the game's own
    // terrain and camera. No assignment, variant or access is added.
    const coast = {
      'north-wall':['RADARS',-130,-244,52,'EO','riprap_c',28,25],
      'reef-corner':['RADARS',261,-244,119,'EO','riprap_a',32,64],
      'coral-lip':['DREDGE',906,-329,34,'EO','coral_b',127,26],
      'coral-plan':['DREDGE',-980,372,65,'EO','coral_c',30,65],
      'islet-point':['BARRIER',1615,784,55,'EO','headland_b',43,26],
      'channel-reef':['BARRIER',-1473,-1242,85,'EO','headland_b',62,35],
      'shoal-heat':['DREDGE',150,318,41,'IR','coral_a',128,43],
      'island-radar':['BARRIER',-1185,-953,131,'SAR','headland_a',72,53],
    };
    const grove = {
      'spit-palm':['RADARS',-80,31,43,'EO','coco_a',124,39],
      'islet-canopy':['BARRIER',1610,792,73,'EO','talisay_b',35,28],
      'salt-scrub':['RADARS',-130,-230,41,'EO','thicket_c',31,31],
      'reef-garden':['RADARS',-94,230,98,'EO','coco_b',138,64],
      'port-palms':['SUBS',-23,-427,51,'EO','coco_b',142,30],
      'channel-palm':['BARRIER',-1347,-445,69,'EO','coco_b',103,34],
      'street-canopy':['AMPHIB',18,-746,63,'EO','talisay_c',132,34],
      'grove-thermal':['BARRIER',1352,926,85,'IR','coco_a',274,56],
      'trees-radar':['RADARS',-78,260,142,'SAR','coco_c',126,53],
      'free-crown':['RADARS',-80,31,84,'EO','coco_a',0,62],
    };
    const beach={
      'bashi-strand':['BARRIER',-1317,-446,57,'EO','wrack_b',103,30],
      'tide-line':['BARRIER',1621,781,25,'EO','shingle_c',61,32],
      'beach-vines':['BARRIER',-1322,-446,27,'EO','spinifex_b',114,27],
      // The survey puts open water at the old Scarborough beach. Exercise
      // the same deposits and shore animation on the two Bashi islands.
      'shell-drift':['BARRIER',1620,777,26,'EO','shingle_a',105,35],
      'strand-bend':['BARRIER',-1324,-414,71,'EO','wrack_a',22,26],
      'strand-orbit':['BARRIER',1615,781,445,'EO','shingle_b',75,63],
      'strand-heat':['BARRIER',-1192,-985,99,'IR','wrack_b',85,53],
      'beach-radar':['BARRIER',-1190,-950,91,'SAR','shingle_b',86,54],
      'wooded-crest':['BARRIER',-1710,-713,397,'EO','thicket_c',116,64],
      'free-strand':['BARRIER',-1468,-1242,92,'EO','wrack_a',0,62],
    };
    const seas={
      'shoal-water':['MILITIA',-223,-596,26,'EO','sea',105,35],
      bluewater:['COMBATANTS',515,-250,139,'EO','sea',132,29],
      'bluewater-orbit':['COMBATANTS',515,-250,222,'EO','sea',94,74],
      'free-sea':['COMBATANTS',515,-250,96,'EO','sea',0,62],
      waves:['COMBATANTS',-22,-406,383,'EO','destroyer',109,25],
      'escort-sea':['SAG',-110,-7,530,'EO','destroyer055_helo',102,59],
      swell:['SORTIE',154,1060,633,'EO','amphib',107,29],
      shelf:['DREDGE',-319,-104,510,'EO','dredger',116,69],
      'harbour-ripple':eastView('AMPHIB','berth2',-210,-115,446,'amphib',140,27),
    };
    const utilities={
      'generator-house':['RADARS',-10,-40,43,'EO','reef_generator',155,41],
      'generator-thermal':['RADARS',-10,-40,43,'IR','reef_generator',155,41],
    };
    const fixed=utilities[id] || seas[id] || wash[id] || port[id] || coast[id] || grove[id] || beach[id];
    if (fixed) {
      const [key,x,z,span,mode,asset] = fixed;
      const locations={COMBATANTS:[21.3,121.55,3600],SAG:[15.21,118.14,5200],AMPHIB:[18.221,109.563,2400],SUBS:[18.203,109.694,2000],SORTIE:[18.196,109.558,4200],
        RADARS:[9.563,112.893,1400],DREDGE:[15.108,117.826,2400],MILITIA:[15.135,117.742,2200],BARRIER:[21.82,121.28,3200]};
      // The surveyed station lies offshore from the original rule coordinates.
      // Keep the camera on the same features in station metres.
      const aim = key==='RADARS' ? toSite(fromStation([x,z]),SITES.RADARS) : [x,z];
      shots[id]=[key,...locations[key],...aim,span,mode,asset];
    }
    const radar = world.pirs.find(p => p.key === 'RADARS');
    // Seed 42 includes the north spit. Add the other original Fiery Cross
    // scene to this test copy using the location and extent in sentry.SITES.
    const apron = {id:'PIR-FLIGHT', key:'FIGHTERS', lat:9.548, lon:112.888,
      extent_m:1200, variant:'true', issued:0, deadline:86400};
    world.pirs.push(apron);
    const size={width:960,height:720};
    const lens=document.querySelector('canvas');
    let view;
    if (shots[id]) {
      const [key,lat,lon,extent,x,z,span,mode,asset]=shots[id];
      const pir={id:'PIR-'+id,key,lat,lon,extent_m:extent,variant:fixed?.[8] || 'true',issued:0,deadline:86400};
      world.pirs=[pir];
      const at=toGeo(pir,x,z);
      view={at, scenes:[{pir,ccd:false}], mode, orbital:false, azimuth:148,
        elevation:44, slantKm:12, gsd:.12, extent, zoom:extent/span, cover:0,
        dazzle:0, jam:0, dark:false, radarTrack:22};
      if (['orbital','satir','satsar'].includes(id)) view.orbital=true;
      if (fixed) {
        view.azimuth=fixed[6];
        view.elevation=fixed[7];
        view.orbital=['bluewater-orbit','escort-sea','shelf','wake-orbit','cruiser-orbit','wake-radar','freight-orbit','steel-sar','van-orbit','outer-boom','service-sar','yard-wide','north-shops','south-stores','fuel-trunk','pier-pours','vault-sar','pier-overhead','dock-radar','berth-overhead','reef-corner','coral-plan','island-radar','reef-garden','grove-thermal','trees-radar','strand-orbit','strand-heat','beach-radar','wooded-crest'].includes(id);
        window.works=utilities[id] ? 'utilities' : seas[id] ? 'sea' : wash[id] ? 'wash' : beach[id] ? 'beach' : grove[id] ? 'grove' : coast[id] ? 'coast' : 'port';
      }
      if (id==='free-crown' || id==='free-strand' || id==='free-pier' || id==='free-yard' || id==='free-freight' || id==='free-wash' || id==='free-sea') {
        const alt=4500,pitch=-62;
        view.free={...toGeo(at,0,groundRange(alt,pitch)),alt,pitch,yaw:0,fov:1.05,ifov:.000025};
      }
      if (id==='turret') {
        const alt=5000,pitch=-65;
        view.free={...toGeo(at,0,groundRange(alt,pitch)),alt,pitch,yaw:0,fov:2.7,ifov:.00004};
      }
      window.asset=asset;
    } else {
      const scenes=[{pir:radar,ccd:false},{pir:apron,ccd:false}];
      const close=id==='dragon'||id==='tower';
      const at=close ? toGeo(apron,...toSite(id==='tower'?[372,-118]:[-50,-80])) : toGeo(radar,...RADARS_AT);
      view={at, scenes, mode:'EO', orbital:false, azimuth:close?128:210,
        elevation:close?34:51, slantKm:12, gsd:.12, extent:close?1200:1400,
        zoom:id==='tower'?12:close?22:2.2, cover:0, dazzle:0, jam:0, dark:false};
      window.asset=id==='tower'?'tower':close?'dragon':'radarhead';
      if (works[id]) {
        const [x,z,width,azimuth,elevation,mode,asset]=works[id];
        Object.assign(view,{at:toGeo(apron,...toSite([x,z])),extent:1200,zoom:1200/width,
          azimuth,elevation,mode,orbital:['reef-freight-orbit','reef-freight-sar','orbital-shelters','hangar-apron','east-shops','roof-radar','runway-pours'].includes(id)});
        window.asset=asset;
        if (id==='free-stand') {
          const alt=4500,pitch=-62;
          view.free={...toGeo(view.at,0,groundRange(alt,pitch)),alt,pitch,yaw:0,fov:1.05,ifov:.000025};
        }
        window.works=true;
      }
    }
    const sensor=createSensorView(world);
    window.currentSample=()=>sensor.nativeSample?.();
    window.settled=()=>sensor.stats().nativeSettled;
    window.testStill=async()=>{
      const still = document.createElement('canvas');
      const before = sensor.nativeSample();
      const job = paintExposure(sensor, {...view,mode:'IR'}, 10801, size, still);
      if (!job) throw Error('no matching exposure request');
      await job;
      const after = sensor.nativeSample();
      if (!after || before===after) throw Error('live preview reused on IR exposure');
      lens.getContext('2d').drawImage(still,0,0);
      return after;
    };
    const hour=window.works==='sea' ? (id==='swell'?11820:id==='waves'?4650:8380) : !window.works || view.orbital ? 10800 : ['grove','beach'].includes(window.works) ? 7510 : 2160;
    window.drawSensor=()=>{
      sensor.frame(view,hour,size,{destination:lens});
      return sensor.stats().scenes;
    };
  `},
});

const browser = await chromium.launch({
  executablePath: process.env.WATCHFLOOR_CHROME,
  args:process.env.WATCHFLOOR_GPU ? ['--enable-gpu','--use-angle=metal'] : ['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'],
});

async function capture(label) {
  const page = await browser.newPage({viewport:{width:960,height:720}});
  const url = new URL(address);
  url.searchParams.set('probe', label);
  const errors = [];
  const failures = [];
  const frames = [];
  const surfaces=new Map();
  let tidePacket;
  const foamFrames=new Map();
  const offshore=['shoal-water','bluewater','bluewater-orbit','free-sea'].includes(label);
  const waterFrames=new Map();
  const paintFrames=new Map();
  const rainFrames=new Map();
  let sent = 0;
  page.on('pageerror', error => errors.push(error.message));
  page.on('request', req => { if (new URL(req.url()).pathname === '/api/unreal/frame') ++sent; });
  page.on('response', async response => {
    const path = new URL(response.url()).pathname;
    if (!path.startsWith('/api/unreal/')) return;
    if (!response.ok()) {
      failures.push(path+' '+response.status());
      return;
    }
    if (path !== '/api/unreal/frame') return;
    try {
      const request = response.request();
      assert.equal(request.method(), 'POST');
      const {seq,width,height,objects,orbital,depth,projection,shoreClock,ocean,mode} = request.postDataJSON();
      if (['stand-three','free-stand','runway-pours','west-shop','vault-heat','roof-radar','isar'].includes(label))
        rainFrames.set(seq,request.postDataJSON());
      if (mode==='EO') {
        assert(ocean && ocean.length===30 && ocean.every(Number.isFinite),'Missing native wind field');
        assert.equal(ocean[13],shoreClock);
      } else assert.equal(ocean,undefined);
      if (label==='strand-bend') tidePacket=request.postDataJSON();
      if (['bow-wave','stern-wash','wake-orbit'].includes(label)) foamFrames.set(seq,request.postDataJSON());
      const wash=objects.filter(o=>o.id.startsWith('wash_'));
      if (request.postDataJSON().mode!=='EO' || ['piers','subs','channel','trawlers','dredge'].includes(label))
        assert.equal(wash.length,0);
      for (const {flow,m} of wash) {
        assert.equal(flow.length,3);
        assert(flow.every(Number.isFinite) && flow[0]>0 && flow[0]<=1 && flow[1]>=0 && flow[1]<256 && flow[2]>=0 && flow[2]<1);
        assert(m.every(Number.isFinite));
      }
      const loads=objects.filter(o=>/^(stock_|freight_)/.test(o.id));
      assert(loads.length<=144);
      for (const item of loads) {
        assert.equal(item.paint.length,5);
        assert(item.paint.every(v=>Number.isInteger(v) && v>=0 && v<=255));
      }
      if (label==='yard-wide') assert.equal(loads.length,0);
      if (label==='locking-bars') assert(new Set(loads.map(t=>t.paint.join())).size>=3);
      const trucks=objects.filter(o=>o.id.startsWith('delivery_'));
      for (const truck of trucks) {
        assert.equal(truck.paint.length,10);
        assert(truck.paint.every(v=>Number.isInteger(v) && v>=0 && v<=255));
      }
      if (label==='van-queue') assert(new Set(trucks.map(t=>t.paint.join())).size>=3);
      if (label==='van-queue' || label==='locking-bars') paintFrames.set(seq,request.postDataJSON());
      if (label==='yard-wide') assert(!objects.some(o=>/^(delivery_|lift_|lattice_)/.test(o.id)));
      const terrain=objects.filter(o=>o.curve);
      for (const part of terrain) {
        assert.match(part.id,/^[a-f0-9]{64}$/);
        assert.equal(part.curve.length,4);
        assert(part.curve.every(Number.isFinite));
        assert.equal(part.curve.some(v=>v!==0),['free-stand','turret','free-crown','free-strand','free-pier','free-yard','free-freight'].includes(label));
        assert(Number.isFinite(shoreClock) && Math.abs(shoreClock)<=256);
      }
      if (label==='grove-thermal') assert(Math.abs(projection[12])>1e8,'High zoom satellite regression case lost');
      assert.equal(depth,true);
      assert.equal(orbital,['bluewater-orbit','escort-sea','shelf','orbital','satir','satsar','reef-freight-orbit','reef-freight-sar','orbital-shelters','hangar-apron','east-shops','roof-radar','runway-pours','wake-orbit','cruiser-orbit','wake-radar','freight-orbit','steel-sar','van-orbit','outer-boom','service-sar','yard-wide','north-shops','south-stores','fuel-trunk','pier-pours','vault-sar','pier-overhead','dock-radar','berth-overhead','reef-corner','coral-plan','island-radar','reef-garden','grove-thermal','trees-radar','strand-orbit','strand-heat','beach-radar','wooded-crest'].includes(label));
      assert(Number.isInteger(seq) && seq > 0);
      assert(Number.isInteger(width) && width > 0 && Number.isInteger(height) && height > 0);
      if (offshore) {
        assert.equal(objects.length,0);
        assert.equal(ocean[5]>0,label==='free-sea');
        waterFrames.set(seq,request.postDataJSON());
      } else assert(objects.length > 0, 'Native view has no scene geometry');
      const trees=objects.filter(o=>/^(coco|thicket|talisay)_/.test(o.id));
      assert(trees.length<=64);
      for (const o of trees) {
        assert.equal(o.crown.length,8);
        assert(o.crown.every(Number.isFinite));
        if (label==='free-crown' || label==='free-strand' || label==='free-pier' || label==='free-yard' || label==='free-freight' || label==='free-stand') assert(o.crown.slice(3).some(x=>x!==0));
        else if (label!=='turret') assert(o.crown.slice(3).every(x=>x===0));
      }
      assert.match(response.headers()['content-type'], /^application\/octet-stream/);
      const reply = await response.body();
      assert.equal(reply.length,4+width*height*8);
      const bytes=reply.subarray(0,4+width*height*4);
      let nearest=Infinity, farthest=0, coverage=0, water=0, spray=0;
      for (let i=0;i<width*height;i++) {
        const metres=reply.readFloatLE(bytes.length+4*i);
        if ((metres>0)!==(bytes[7+4*i]===255) || !Number.isFinite(metres)) throw Error('Invalid depth');
        const tag=bytes[7+4*i];
        if (tag===1) {
          if (!ocean || metres) throw Error('Water overlaid an opaque pixel or sensor');
          ++water;
          if (bytes[6+4*i]>20) ++spray;
        } else if (tag!==0 && tag!==255) throw Error('Unrecognised coverage byte');
        if (!metres) continue;
        coverage++;
        nearest=Math.min(nearest,metres);
        farthest=Math.max(farthest,metres);
      }
      if (label==='west-shop') {
        // These two adjacent shutters are 32.5 m apart. A legacy post
        // previously crossed the open aperture in the first bay.
        const hall=objects.find(o=>o.id==='dock_vault_blue');
        const pose=new Matrix4().fromArray(request.postDataJSON().camera).invert().multiply(new Matrix4().fromArray(hall.m));
        for (const u of [-48.75,-16.25]) {
          const door=new Vector3(u,2.7,30.1).applyMatrix4(pose);
          const ndc=door.clone().applyMatrix4(new Matrix4().fromArray(projection));
          const x=Math.floor(width*(.5+.5*ndc.x)), y=Math.floor(height*(.5-.5*ndc.y));
          assert(x>=0 && y>=0 && x<width && y<height);
          const inside=reply.readFloatLE(bytes.length+4*(x+y*width))+door.z;
          console.log(label,'bay',u,'depth',inside.toFixed(2));
          assert(u< -30 ? inside>1.5 && inside<15 : Math.abs(inside)<1);
        }
      }
      if (label==='west-vault' || label==='east-vault') {
        // Project a point on the front of each hall. An open door must
        // reveal the floor behind it, even in a cold scenery upload.
        const open=label==='west-vault';
        const instance=objects.find(o=>o.id===(open?'vault_open':'vault_closed'));
        const toCamera=new Matrix4().fromArray(request.postDataJSON().camera).invert();
        const sill=new Vector3(0,6,25.5).applyMatrix4(new Matrix4().fromArray(instance.m)).applyMatrix4(toCamera);
        const ndc=sill.clone().applyMatrix4(new Matrix4().fromArray(projection));
        const x=Math.floor(width*(.5+.5*ndc.x)), y=Math.floor(height*(.5-.5*ndc.y));
        assert(x>=0 && y>=0 && x<width && y<height);
        const inside=reply.readFloatLE(bytes.length+4*(x+y*width))+sill.z;
        console.log(label,'door depth',inside.toFixed(2));
        assert(open ? inside>2 && inside<38 : Math.abs(inside)<1);
      }
      if (offshore) {
        assert.equal(coverage,0);
        assert(water>=width*height*.998, 'Gap in open sea');
        nearest=0;
      } else assert(coverage && nearest>0 && farthest>nearest,'Missing depth range');
      assert.equal(bytes.readUInt32LE(0), seq);
      // Ignore alpha. A constant clear colour is not an image of the scene.
      const colors = new Set();
      for (let i=4; i<bytes.length && colors.size<12; i+=4)
        colors.add(bytes.readUIntLE(i,3));
      assert(colors.size>=12, 'Native RGB image is empty or flat');
      assert(bytes.some((x,i)=>i>=4 && i%4===3 && x>0), 'All pixels are transparent');
      frames.push({seq,width,height,coverage,water,spray,nearest,farthest,land:terrain.length,count:objects.length,bytes,ids:objects.map(o=>o.id)});
    } catch (err) {
      if (!page.isClosed()) errors.push(String(err));
    }
  });
  try {
    await page.route(url.href, route => route.fulfill({contentType:'text/html',
      body:'<!doctype html><style>body{margin:0;background:#000}canvas{display:block}</style><canvas width="960" height="720"></canvas>'}));
    await page.goto(url.href);
    // Chromium may omit blob bodies from the automation protocol. Inspect
    // only the surface byte at the source, after a successful upload.
    await page.evaluate(()=>{
      const send=window.fetch.bind(window);
      window.uploadedSurfaces={};
      window.fetch=async (path,init)=>{
        const response=await send(path,init);
        if (response.ok && typeof path==='string' && path.startsWith('/api/unreal/mesh/')) {
          const {body}=init;
          const tag=body instanceof Blob ? new Uint8Array(await body.slice(34,35).arrayBuffer())[0]
            : new Uint8Array(body)[34];
          if (tag) window.uploadedSurfaces[path.split('/').at(-1)]=tag;
        }
        return response;
      };
    });
    await page.addScriptTag({content:outputFiles[0].text});
    const deadline = Date.now()+90_000;
    let scenes, draws=0;
    const works = await page.evaluate(()=>window.works);
    if (works) {
      scenes = await page.evaluate(()=>window.drawSensor());
      await page.locator('canvas').first().screenshot({path:fileURLToPath(new URL('before-'+label+'.png',output))});
    }
    while (!frames.length && !errors.length && Date.now()<deadline) {
      scenes = await page.evaluate(() => window.drawSensor());
      ++draws;
      await page.waitForTimeout(120);
    }
    assert.deepEqual(errors, []);
    assert(frames.length, label+' did not receive a valid frame: '+JSON.stringify({draws,sent,scenes,failures:failures.slice(-5)}));
    const expected=await page.evaluate(()=>window.asset);
    for (const [id,tag] of Object.entries(await page.evaluate(()=>window.uploadedSurfaces))) surfaces.set(id,tag);
    const includesAsset=ids=>offshore?ids.length===0:expected.startsWith('paving-')
      ? ids.some(id=>'paving-'+surfaces.get(id)===expected) : ids.includes(expected);
    assert(includesAsset(frames[0].ids), label+' lacks '+expected);
    assert(scenes.includes(works===true || ['dragon','tower'].includes(label) ? 'PIR-FLIGHT' : label==='north-spit' ? 'PIR-3' : 'PIR-'+label));
    // The native response is consumed asynchronously by a later draw.
    for (let i=0; i<3; i++) {
      await page.evaluate(() => window.drawSensor());
      await page.waitForTimeout(90);
    }
    if (works) {
      while (Date.now()<deadline && !(await page.evaluate(()=>window.settled()))) {
        await page.evaluate(()=>window.drawSensor());
        await page.waitForTimeout(75);
        draws++;
      }
      assert(await page.evaluate(()=>window.settled()),'Unfinished scenery in '+label);
      assert.deepEqual(failures,[]);
    }
    const used=await page.evaluate(()=>window.currentSample());
    const frame=frames.find(f=>f.seq===used);
    assert(frame,'The original game did not composite the Unreal response for '+label);
    const {bytes,ids,...summary}=frame;
    if (['shoal-water','trawlers','dredge'].includes(label)) {
      assert.equal(summary.land,0,'Unexpected native strand at Scarborough');
      assert(!ids.some(id=>/^(wrack|shingle|spinifex)_/.test(id)));
    }
    if (rainFrames.has(used)) await checkRain(page,label,rainFrames.get(used));
    if (works) {
      assert(includesAsset(ids));
      if (['stand-three','free-stand','hangar-apron'].includes(label)) assert(ids.some(id=>surfaces.get(id)===3));
      if (label==='east-vault') assert(ids.some(id=>surfaces.get(id)===4));
      if (['hangar-apron','vault-heat'].includes(label)) assert(ids.includes('vault_open') && ids.includes('vault_closed'));
      if (label==='roof-radar') assert(ids.includes('workshop_slate'));
      if (label==='east-shops') assert(ids.includes('workshop_blue') && ids.includes('workshop_grey'));
      if ((works!=='sea' && works!=='wash' && works!=='coast' && works!=='grove') || expected.startsWith('coral_'))
        assert(ids.some(id=>/^[0-9a-f]{64}$/.test(id)), 'Missing surroundings');
      if (works==='beach') {
        assert.equal(summary.land,1);
        if (label==='wooded-crest') {
          assert(summary.coverage>.98*summary.width*summary.height);
          assert(!ids.some(id=>/^(wrack|shingle|spinifex)_/.test(id)));
        } else assert(ids.some(id=>/^(wrack|shingle|spinifex)_/.test(id)));
      }
      if (works==='grove') {
        assert(ids.some(id=>/^(coco|thicket|talisay)_/.test(id)));
        if (label==='islet-canopy' || label==='salt-scrub')
          assert(ids.some(id=>id.startsWith(label==='salt-scrub'?'riprap_':'headland_')));
      }
      if (works==='coast') {
        const family=expected.split('_')[0]+'_';
        const coast=ids.filter(id=>id.startsWith(family));
        assert(coast.length>=2 && coast.length<=80);
        if (family==='coral_') assert.equal(new Set(coast).size,3);
      }
      if (label==='spacer-quay' || label==='fender-quay') {
        assert(ids.includes('bumper') && ids.includes('bollard'));
        assert(ids.some(id=>id.startsWith('seawall_')));
      }
      const surface={
        'west-shop':10,'east-hall':8,'green-store':8,'dock-fitting':10,'dispatch':10,
        'north-shops':10,'south-stores':15,'south-bays':15,'crane-track':9,'pier-pours':11,
        'fuel-trunk':13,'fill-yard':14,'free-pier':12,'shop-heat':10,'vault-sar':8,
      }[label];
      if (surface) assert(ids.some(id=>surfaces.get(id)===surface),label+' lacks yard '+surface);
      if (label==='terminal' || label==='pump-arch') assert(ids.includes('pipe_rack'));
      if (label==='trusses') assert(ids.includes('lattice_gold'));
      if (label==='van-queue') assert(ids.includes('delivery_tarp'));
      if (label==='dispatch') assert(ids.includes('basin_56'));
      if (label==='south-stores') assert(ids.includes('south_71') && ids.includes('south_73'));
      if (label==='north-shops') assert(ids.includes('basin_54'));
      if (label==='boat-brow') assert(ids.includes('camel_small'));
      if (label==='service-ladder') assert(ids.includes('camel_medium'));
      if (label==='berth-overhead') assert(ids.includes('pneumatic') && !ids.includes('gangway_high'));
      if (label==='quay-crane') assert(ids.includes('portal_base'));
      if (label==='pier-overhead') assert(ids.includes('portal_base_grey'));
      if (label==='wet-dock') assert(!ids.includes('ssbn_dock'));
      if (label==='dry-dock') assert(ids.includes('portal_upper'));
      if (label==='dock-radar') {
        assert.equal(ids.filter(id=>id==='ssbn_dock').length,2);
        assert.equal(ids.filter(id=>id==='caisson').length,2);
      }
      if (label.includes('shelters')) assert(ids.includes('shelter_open') && ids.includes('shelter_closed'));
      if (works==='utilities') assert.equal(ids.filter(id=>id==='reef_generator').length,1);
      if (label.endsWith('tanks')) assert.equal(ids.filter(id=>id==='farm_tank').length,4);
      if (label==='tank-farm') assert.equal(ids.filter(id=>id==='farm_tank').length,6);
      if (label==='tank-farm' || label==='harbour-tanks')
        assert.equal(ids.filter(id=>id==='reef_pump').length,1,'missing or duplicated pump house');
    }
    await page.locator('canvas').first().screenshot({path:fileURLToPath(new URL('unreal-'+label+'-lens.png',output))});
    // Keep native RGB bytes unchanged for inspection, forcing only opaque
    // alpha in the diagnostic PNG (native render targets can omit alpha).
    const png = await page.evaluate(({raw,width,height}) => {
      const data=Uint8ClampedArray.from(atob(raw), c=>c.charCodeAt(0));
      for (let i=3; i<data.length; i+=4) {
        if (data[i]===1) data[i-3]=data[i-2]=data[i-1]=0;
        data[i]=255;
      }
      const canvas=document.createElement('canvas');
      canvas.width=width; canvas.height=height;
      canvas.getContext('2d').putImageData(new ImageData(data,width,height),0,0);
      return canvas.toDataURL().split(',')[1];
    }, {...summary, raw:bytes.subarray(4).toString('base64')});
    await writeFile(new URL('unreal-'+label+'-raw.png',output),Buffer.from(png,'base64'));
    assert.deepEqual(errors, []);
    if (label==='van-queue' || label==='locking-bars') {
      // Exercise the component pool without touching the game state.
      // Change only the paint, then submit the same scene in a different
      // order. The film must return to the original colours.
      const packet=paintFrames.get(used);
      const paint=label==='van-queue'?[35,93,31,180,120,18,58,22,170,140]:[35,93,31,180,120];
      const selected=o=>o.paint?.length===paint.length;
      const painted=packet.objects.filter(selected);
      async function repaint(step,items) {
        const seq=(used+step-1)%0x7fffffff+1;
        let i=0;
        const objects=packet.objects.map(o=>selected(o)?items[i++]:o);
        const response=await page.request.post(new URL('/api/unreal/frame',address).href,
          {data:{...packet,objects,seq}});
        assert(response.ok());
        const raw=await response.body();
        assert.equal(raw.readUInt32LE(0),seq);
        assert.equal(raw.length,4+summary.width*summary.height*8);
        return raw;
      }
      const plain=await repaint(1,painted.map(o=>({...o,paint})));
      const restored=await repaint(2,painted.slice().reverse());
      assert(plain.subarray(bytes.length).equals(restored.subarray(bytes.length)),label+' paint changed depth');
      let difference=0, residual=0;
      for(let i=4;i<bytes.length;i++) {
        difference+=Math.abs(plain[i]-restored[i]);
        residual+=Math.abs(bytes[i]-restored[i]);
      }
      assert(difference>10000 && residual*20<difference,label+' colours did not follow their original placements');
      console.log(label,'colour difference',difference,'reordered residual',residual);
    }
    if (works==='sea') assert(summary.water>1e4,'Missing wave field');
    if (offshore) {
      const packet=waterFrames.get(used);
      async function waterAt(step,update) {
        const seq=(used+step-1)%0x7fffffff+1, ocean=packet.ocean.slice();
        update(ocean);
        const response=await page.request.post(new URL('/api/unreal/frame',address).href,
          {data:{...packet,seq,ocean}});
        assert(response.ok());
        const raw=await response.body();
        assert.equal(raw.readUInt32LE(0),seq);
        assert.equal(raw.length,4+packet.width*packet.height*8);
        return raw;
      }
      const after=await waterAt(1,values=>values[13]=(values[13]+.11)%256);
      // The shoal's dry gust is near 0.96. A 1.6 gust in full rain gives
      // 1.6 × 0.62 in sea.py, almost cancelling the change in wave energy.
      // Isolate rainfall there and keep the offshore gust tests at Bashi.
      const squall=await waterAt(2,values=>{
        if (label!=='shoal-water') values[10]=1.6;
        values[11]=1;
      });
      const repeat=await waterAt(3,()=>{});
      let drift=0,weather=0,rewind=0;
      for(let i=4;i<bytes.length;i+=4) {
        drift+=Math.abs(after[i]-bytes[i]);
        weather+=Math.abs(squall[i]-bytes[i]);
        rewind+=Math.abs(repeat[i]-bytes[i]);
      }
      console.log(label,'sea motion',drift,'weather',weather,'rewind',rewind);
      assert(drift>summary.water && weather>summary.water && rewind*100<drift,
        'Sea did not respond to clock, rain or rewind');
    }
    if (foamFrames.has(used)) {
      assert(summary.water>10000,'No native wave pixels in '+label);
      // Isolate the native crests from the original surface and the ship.
      // A held or rewound watch must recover the same foam pattern.
      const packet=foamFrames.get(used);
      async function foamAt(step,objects) {
        const seq=(used+step-1)%0x7fffffff+1;
        const response=await page.request.post(new URL('/api/unreal/frame',address).href,
          {data:{...packet,objects,seq}});
        assert(response.ok());
        const result=await response.body();
        assert.equal(result.readUInt32LE(0),seq);
        assert.equal(result.length,4+packet.width*packet.height*8);
        return result;
      }
      const bare=await foamAt(1,packet.objects.filter(o=>!o.flow));
      const later=await foamAt(2,packet.objects.map(o=>!o.flow?o:
        {...o,flow:[o.flow[0],(o.flow[1]+.71)%256,o.flow[2]]}));
      const repeat=await foamAt(3,packet.objects);
      let added=0,motion=0,residual=0;
      for(let p=4;p<bytes.length;p+=4) {
        if (bare[p+3]===255 || bytes[p+3]!==255) continue;
        added++;
        for(let j=p;j<p+4;j++) {
          motion+=Math.abs(later[j]-bytes[j]);
          residual+=Math.abs(repeat[j]-bytes[j]);
        }
      }
      console.log(label,'foam pixels',added,'motion',motion,'rewind',residual);
      assert(added>80 && motion>added && residual*10<motion,'Invisible, static or unstable water');
    }
    if (label==='strand-bend') {
      // Move just the run-up on a fixed shoreline, then rewind at the
      // renderer. Check the raw shading independently of the lens cache.
      const first=tidePacket.shoreClock;
      assert(Math.abs(first-7.51)<1.e-6);
      async function atClock(step,shoreClock) {
        const seq=(tidePacket.seq+step-1)%0x7fffffff+1;
        const response=await page.request.post(new URL('/api/unreal/frame',address).href,
          {data:{...tidePacket,seq,shoreClock}});
        assert(response.ok());
        const next=await response.body();
        assert.equal(next.readUInt32LE(0),seq);
        assert.equal(next.length,4+summary.width*summary.height*8);
        return next.subarray(4);
      }
      const later=await atClock(1,first+.79), rewind=await atClock(2,first);
      const pixels=summary.width*summary.height;
      let changed=0;
      for (let i=0;i<pixels;i++) {
        if (later.readUInt32LE(4*i)!==rewind.readUInt32LE(4*i)) changed++;
      }
      assert(changed>100 && changed<pixels*.15,'Missing or unbounded beach motion');
      assert(later.subarray(pixels*4).equals(rewind.subarray(pixels*4)),'Foam changed terrain depth');
      // Independent Metal captures have slight sampling noise near
      // foliage and shell edges. Bound that residual relative to the wash.
      let residual=0,motion=0;
      for (let i=0;i<4*pixels;i++) {
        residual+=Math.abs(bytes[4+i]-rewind[i]);
        motion+=Math.abs(later[i]-rewind[i]);
      }
      assert(residual<.04*pixels*3 && residual*15<motion,'Shore did not return to its previous phase');
      console.log('Foam pixels changed',changed,'rewind mean channel error',residual/(3*pixels));
    }
    if (label==='strand-orbit') {
      // The held satellite lens itself must remain pixel exact.
      const held=await page.evaluate(()=>document.querySelector('canvas').toDataURL());
      await page.evaluate(()=>window.drawSensor());
      assert.equal(await page.evaluate(()=>window.currentSample()),used);
      assert(held===await page.evaluate(()=>document.querySelector('canvas').toDataURL()));
    }
    if (label==='fleet') {
      const ir = await page.evaluate(()=>window.testStill());
      assert.notEqual(ir,used);
      await page.locator('canvas').first().screenshot({path:fileURLToPath(new URL('unreal-fleet-still-ir.png',output))});
    }
    console.log(label, {...summary,draws:draws+3,sent,received:frames.length,scenes});
  } finally {
    await page.close();
  }
}

try {
  const ready = await browser.newContext();
  const result = await ready.request.get(new URL('/api/unreal/ready',address).href);
  assert(result.ok() && (await result.json()).ready, 'Start the Unreal renderer and watchfloor.unreal_feed first');
  await ready.close();
  const full=['fleet','turret','isar','ships','trawlers','dragon','north-spit','dredge','subs','sortie','piers','stores','channel','tower','orbital','satir','satsar',
    'shelters','orbital-shelters','tank-farm','harbour-tanks','generator-house','generator-thermal','station','station-radar',
    'quay-crane','pier-overhead','dry-dock','wet-dock','dock-gate','ship-hall','dock-thermal','dock-radar',
    'pier-brow','berth-spacer','floating-fender','boat-brow','service-ladder','tender-stairs','berth-overhead',
    'north-wall','reef-corner','coral-lip','coral-plan','islet-point','channel-reef','shoal-heat','island-radar',
    'spit-palm','islet-canopy','salt-scrub','reef-garden','port-palms','channel-palm','street-canopy','grove-thermal','trees-radar','free-crown',
    'bashi-strand','tide-line','beach-vines','shell-drift','strand-bend','strand-orbit','strand-heat','beach-radar','wooded-crest','free-strand',
    'west-vault','hangar-apron','flight-office','fire-station','shop-bays','east-shops','east-vault','roof-radar',
    'vault-heat','stand-three','runway-pours','free-stand',
    'west-shop','east-hall','green-store','dock-fitting','dispatch','north-shops','south-stores','south-bays',
    'crane-track','pier-pours','fuel-trunk','fill-yard','free-pier','shop-heat','vault-sar',
    'hoist','pump-arch','van-queue','load-lift','sheet-load','pickup','trusses','pipe-saddle',
    'terminal','van-orbit','idle-boom','outer-boom','free-yard','lift-heat','service-sar','yard-wide',
    'locking-bars','formwork','sheet-steel','canvas','boards','triple-stack','rail-lane',
    'freight-orbit','steel-sar','canvas-heat','free-freight','short-bay','reef-stores','reef-forms','reef-freight-orbit','reef-freight-sar',
    'bow-wave','stern-wash','shoulder','wake-orbit','free-wash','carrier-wash',
    'carrier-bow','cruiser-crest','cruiser-orbit','launch-wash','wake-thermal','wake-radar',
    'shoal-water','bluewater','bluewater-orbit','free-sea','waves','escort-sea','swell','shelf','harbour-ripple'];
  // Existing QA launchers used the old site names.
  const requested=process.argv.slice(2).map(id=>id.replace(/^cay-/, 'strand-'));
  for (const label of requested.includes('--all') ? full : requested.length ? requested : ['north-spit','dragon']) {
    assert(full.includes(label));
    await capture(label);
    // Inspect the original quay fittings on every run of the matching
    // berth view. The main wall is now hundreds of metres from the camels.
    if (label==='berth-spacer') await capture('spacer-quay');
    if (label==='floating-fender') await capture('fender-quay');
  }
} finally {
  await browser.close();
}
