// From Watchfloor Art with the renderer and loopback server running:
// WATCHFLOOR_URL=http://127.0.0.1:8876/ node frontend/tests/unreal.browser.mjs
// Optional WATCHFLOOR_CHROME points to a local Chromium executable.
// Only the test document is intercepted. All renderer requests use the real server.
import assert from 'node:assert/strict';
import {mkdir, writeFile} from 'node:fs/promises';
import {build} from 'esbuild';
import {fileURLToPath} from 'node:url';
import {chromium} from '@playwright/test';

const root = fileURLToPath(new URL('../../', import.meta.url));
const address = new URL('/__sensor_probe?unreal=1', process.env.WATCHFLOOR_URL || 'http://127.0.0.1:8876/');
assert(['localhost', '127.0.0.1'].includes(address.hostname) && address.protocol === 'http:');
const output = new URL('../../work/', import.meta.url);
await mkdir(output, {recursive:true});

// Draw through the original sensor entry point and scene builders. The test
// world is local to this tab, with no orders, saves or server session changes.
const {outputFiles} = await build({
  write:false, bundle:true, format:'iife', platform:'browser', target:'es2020',
  stdin:{resolveDir:root, contents:`
    import {createSensorView} from './frontend/src/sensor-view.js';
    import {toSite} from './frontend/src/scenes-reef.js';
    import {toGeo} from './frontend/src/world-frame.js';
    import world from './frontend/tests/fixtures/world-42.json';
    import {paintExposure} from './frontend/src/pictures.js';
    import {groundRange} from './frontend/src/sensor-horizon.js';
    const id=location.pathname.split('/').pop();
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
      shelters: [-230,-196,99,132,28,'EO','shelter_open'],
      'orbital-shelters': [-214,-186,205,126,66,'EO','shelter_closed'],
      'tank-farm': [455,-311,106,142,41,'EO','farm_tank'],
      'harbour-tanks': [726,-342,70,106,66,'IR','farm_tank'],
      station: [703,-136,56,146,30,'EO','reef_dome'],
      'station-radar': [719,-98,146,125,54,'SAR','reef_dome'],
    };
    // The same docks are flooded in the ordinary case and hold hulls on
    // blocks in the maintenance variant. No alternate asset is added by a test.
    const port = {
      'pier-brow':['AMPHIB',-379,-187,34,'EO','gangway_high',41,43],
      'berth-spacer':['SORTIE',-464,-1193,38,'EO','camel_large',139,32],
      'floating-fender':['SORTIE',-510,-1195,22,'EO','pneumatic',154,35],
      'boat-brow':['SUBS',-435,-104,29,'EO','gangway_low',219,46],
      'service-ladder':['SUBS',-466,339,39,'EO','gangway_level',76,44],
      'tender-stairs':['SUBS',-316,553,50,'EO','gangway_steep',98,45],
      'berth-overhead':['SORTIE',-460,-1194,145,'EO','camel_large',120,63],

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
      'shell-drift':['MILITIA',-223,-596,26,'EO','shingle_a',105,35],
      'cay-bend':['MILITIA',-438,-627,71,'EO','wrack_a',22,26],
      'cay-orbit':['MILITIA',-387,-592,445,'EO','shingle_b',75,63],
      'cay-heat':['MILITIA',-240,-600,99,'IR','wrack_b',85,53],
      'beach-radar':['BARRIER',-1190,-950,91,'SAR','shingle_b',86,54],
      'wooded-crest':['BARRIER',-1710,-713,397,'EO','thicket_c',116,64],
      'free-strand':['BARRIER',-1468,-1242,92,'EO','wrack_a',0,62],
    };
    const fixed=port[id] || coast[id] || grove[id] || beach[id];
    if (fixed) {
      const [key,x,z,span,mode,asset] = fixed;
      const locations={AMPHIB:[18.221,109.563,2400],SUBS:[18.203,109.694,2000],SORTIE:[18.196,109.558,4200],
        RADARS:[9.563,112.893,1400],DREDGE:[15.108,117.826,2400],MILITIA:[15.135,117.742,2200],BARRIER:[21.82,121.28,3200]};
      shots[id]=[key,...locations[key],x,z,span,mode,asset];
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
      const pir={id:'PIR-'+id,key,lat,lon,extent_m:extent,variant:port[id]?.[8] || 'true',issued:0,deadline:86400};
      world.pirs=[pir];
      const at=toGeo(pir,x,z);
      view={at, scenes:[{pir,ccd:false}], mode, orbital:false, azimuth:148,
        elevation:44, slantKm:12, gsd:.12, extent, zoom:extent/span, cover:0,
        dazzle:0, jam:0, dark:false, radarTrack:22};
      if (['orbital','satir','satsar'].includes(id)) view.orbital=true;
      if (fixed) {
        view.azimuth=fixed[6];
        view.elevation=fixed[7];
        view.orbital=['pier-overhead','dock-radar','berth-overhead','reef-corner','coral-plan','island-radar','reef-garden','grove-thermal','trees-radar','cay-orbit','cay-heat','beach-radar','wooded-crest'].includes(id);
        window.works=beach[id] ? 'beach' : grove[id] ? 'grove' : coast[id] ? 'coast' : 'port';
      }
      if (id==='free-crown' || id==='free-strand') {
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
      const at=close ? toGeo(apron,...toSite(id==='tower'?[372,-118]:[-50,-80])) : radar;
      view={at, scenes, mode:'EO', orbital:false, azimuth:close?128:210,
        elevation:close?34:51, slantKm:12, gsd:.12, extent:close?1200:1400,
        zoom:id==='tower'?12:close?22:2.2, cover:0, dazzle:0, jam:0, dark:false};
      window.asset=id==='tower'?'tower':close?'dragon':'radarhead';
      if (works[id]) {
        const [x,z,width,azimuth,elevation,mode,asset]=works[id];
        Object.assign(view,{at:toGeo(apron,...toSite([x,z])),extent:1200,zoom:1200/width,
          azimuth,elevation,mode,orbital:id==='orbital-shelters'});
        window.asset=asset;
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
    const hour=!window.works || view.orbital ? 10800 : ['grove','beach'].includes(window.works) ? 7510 : 2160;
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
  url.pathname += '/' + label;
  const errors = [];
  const failures = [];
  const frames = [];
  let tidePacket;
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
      const {seq,width,height,objects,orbital,depth,projection,shoreClock} = request.postDataJSON();
      if (label==='cay-bend') tidePacket=request.postDataJSON();
      const terrain=objects.filter(o=>o.curve);
      for (const beach of terrain) {
        assert.match(beach.id,/^[a-f0-9]{64}$/);
        assert.equal(beach.curve.length,4);
        assert(beach.curve.every(Number.isFinite));
        assert.equal(beach.curve.some(v=>v!==0),label==='free-strand');
        assert(Number.isFinite(shoreClock) && Math.abs(shoreClock)<=256);
      }
      if (label==='grove-thermal') assert(Math.abs(projection[12])>1e8,'High zoom satellite regression case lost');
      assert.equal(depth,true);
      assert.equal(orbital,['orbital','satir','satsar','orbital-shelters','pier-overhead','dock-radar','berth-overhead','reef-corner','coral-plan','island-radar','reef-garden','grove-thermal','trees-radar','cay-orbit','cay-heat','beach-radar','wooded-crest'].includes(label));
      assert(Number.isInteger(seq) && seq > 0);
      assert(Number.isInteger(width) && width > 0 && Number.isInteger(height) && height > 0);
      assert(objects.length > 0, 'Native view has no scene geometry');
      const trees=objects.filter(o=>/^(coco|thicket|talisay)_/.test(o.id));
      assert(trees.length<=64);
      for (const o of trees) {
        assert.equal(o.crown.length,8);
        assert(o.crown.every(Number.isFinite));
        if (label==='free-crown' || label==='free-strand') assert(o.crown.slice(3).some(x=>x!==0));
        else if (label!=='turret') assert(o.crown.slice(3).every(x=>x===0));
      }
      assert.match(response.headers()['content-type'], /^application\/octet-stream/);
      const reply = await response.body();
      assert.equal(reply.length,4+width*height*8);
      const bytes=reply.subarray(0,4+width*height*4);
      let nearest=Infinity, farthest=0, coverage=0;
      for (let i=0;i<width*height;i++) {
        const metres=reply.readFloatLE(bytes.length+4*i);
        if ((metres>0)!==(bytes[7+4*i]===255) || !Number.isFinite(metres)) throw Error('Invalid depth');
        if (!metres) continue;
        coverage++;
        nearest=Math.min(nearest,metres);
        farthest=Math.max(farthest,metres);
      }
      assert(coverage && nearest>0 && farthest>nearest,'Missing depth range');
      assert.equal(bytes.readUInt32LE(0), seq);
      // Ignore alpha. A constant clear colour is not an image of the scene.
      const colors = new Set();
      for (let i=4; i<bytes.length && colors.size<12; i+=4)
        colors.add(bytes.readUIntLE(i,3));
      assert(colors.size>=12, 'Native RGB image is empty or flat');
      assert(bytes.some((x,i)=>i>=4 && i%4===3 && x>0), 'All pixels are transparent');
      frames.push({seq,width,height,coverage,nearest,farthest,land:terrain.length,count:objects.length,bytes,ids:objects.map(o=>o.id)});
    } catch (err) {
      if (!page.isClosed()) errors.push(String(err));
    }
  });
  try {
    await page.route(url.href, route => route.fulfill({contentType:'text/html',
      body:'<!doctype html><style>body{margin:0;background:#000}canvas{display:block}</style><canvas width="960" height="720"></canvas>'}));
    await page.goto(url.href);
    await page.addScriptTag({content:outputFiles[0].text});
    const deadline = Date.now()+90_000;
    let scenes, draws=0;
    const works = await page.evaluate(()=>window.works);
    if (works) {
      await page.evaluate(()=>window.drawSensor());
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
    assert(frames[0].ids.includes(expected), label+' lacks '+expected);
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
    if (works) {
      assert(ids.includes(expected));
      if ((works!=='coast' && works!=='grove') || expected.startsWith('coral_'))
        assert(ids.some(id=>/^[0-9a-f]{64}$/.test(id)), 'Missing surroundings');
      if (works==='beach') {
        assert.equal(summary.land,1);
        if (label==='wooded-crest') {
          assert(summary.coverage>.98*summary.width*summary.height);
          assert(!ids.some(id=>/^(wrack|shingle|spinifex)_/.test(id)));
        } else assert(ids.some(id=>/^(wrack|shingle|spinifex)_/.test(id)));
        if (label.startsWith('cay-')) assert(!ids.some(id=>id.startsWith('spinifex_')));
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
      if (label==='berth-spacer' || label==='floating-fender') {
        assert(ids.includes('bumper') && ids.includes('bollard'));
        assert(ids.some(id=>id.startsWith('seawall_')));
      }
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
      if (label.endsWith('tanks')) assert.equal(ids.filter(id=>id==='farm_tank').length,4);
      if (label==='tank-farm') assert.equal(ids.filter(id=>id==='farm_tank').length,6);
    }
    await page.locator('canvas').first().screenshot({path:fileURLToPath(new URL('unreal-'+label+'-lens.png',output))});
    // Keep native RGB bytes unchanged for inspection, forcing only opaque
    // alpha in the diagnostic PNG (native render targets can omit alpha).
    const png = await page.evaluate(({raw,width,height}) => {
      const data=Uint8ClampedArray.from(atob(raw), c=>c.charCodeAt(0));
      for (let i=3; i<data.length; i+=4) data[i]=255;
      const canvas=document.createElement('canvas');
      canvas.width=width; canvas.height=height;
      canvas.getContext('2d').putImageData(new ImageData(data,width,height),0,0);
      return canvas.toDataURL().split(',')[1];
    }, {...summary, raw:bytes.subarray(4).toString('base64')});
    await writeFile(new URL('unreal-'+label+'-raw.png',output),Buffer.from(png,'base64'));
    assert.deepEqual(errors, []);
    if (label==='cay-bend') {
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
    if (label==='cay-orbit') {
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
    'shelters','orbital-shelters','tank-farm','harbour-tanks','station','station-radar',
    'quay-crane','pier-overhead','dry-dock','wet-dock','dock-gate','ship-hall','dock-thermal','dock-radar',
    'pier-brow','berth-spacer','floating-fender','boat-brow','service-ladder','tender-stairs','berth-overhead',
    'north-wall','reef-corner','coral-lip','coral-plan','islet-point','channel-reef','shoal-heat','island-radar',
    'spit-palm','islet-canopy','salt-scrub','reef-garden','port-palms','channel-palm','street-canopy','grove-thermal','trees-radar','free-crown',
    'bashi-strand','tide-line','beach-vines','shell-drift','cay-bend','cay-orbit','cay-heat','beach-radar','wooded-crest','free-strand'];
  const requested=process.argv.slice(2);
  for (const label of requested.includes('--all') ? full : requested.length ? requested : ['north-spit','dragon']) {
    assert(full.includes(label));
    await capture(label);
  }
} finally {
  await browser.close();
}
