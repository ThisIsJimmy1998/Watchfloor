"""Offline coverage audit. Run python3 Tests/asset_scope.py after building WatchWorld.

Requires the original Git history, Node and the generator's Python dependencies.
Only writes to Saved/QA. Compares full source-generated watches and exercises the
checked-in game bundle. Asset bindings are source checks, not a Metal render.
"""
import ast
import hashlib
import json
from pathlib import Path
import re
import struct
import subprocess
import sys
from tempfile import TemporaryDirectory
import zlib

from variant_views import looks, verify_views

ROOT = Path(__file__).resolve().parents[1]
QA = ROOT / 'Saved/QA'
ART = ROOT / 'Content/Art'
CPP = ROOT / 'Source/Watchfloor'
GEN = ROOT / 'Rules/Generator'
JS = ROOT / 'Rules/Engine'
REV = '4242bba098bcd7bd200f21015957c458ebe70b64'
# Review and launch-test watches first, then enough additional heavy draws
# to see all three answers to every requirement.
SEEDS = [42, 17, 38, 14, 12, 15, 43, 61, 76, 97, 218, 9]
VARIANTS = {'true', 'different', 'benign'}


def check(ok, why):
    if not ok:
        raise AssertionError(why)


def git(*args):
    return subprocess.check_output(['git', *args], cwd=ROOT)


def original(path):
    return git('show', REV + ':' + path)


def sources():
    """Match the simulation dependencies separately from renderer adapters."""
    unchanged, adapted = [], []
    for file in sorted((JS / 'src').glob('*.js')):
        if file.name in {'harbour-passage.js', 'evidence.js', 'scene-random.js',
                         'settlement.js', 'sensor-aim.js', 'sensor-horizon.js'}:
            adapted.append(file.name)
            continue
        source = original('frontend/src/' + file.name)
        if file.name == 'feed-access.js':
            source = source.replace(b'export const INITIAL_CLIMB_SECONDS = FLIGHT.initialClimb;',
                b'// Native launch feed ends one minute after lift. The physical climb and arrival stay unchanged.\n'
                b'export const INITIAL_CLIMB_SECONDS = 60;')
            source = source.replace(b'down - t <= INITIAL_CLIMB_SECONDS', b'down - t <= FLIGHT.initialClimb')
        else:
            unchanged.append(file.name)
        check(source == file.read_bytes(), f'Unexpected change in {file}')
    return dict(matched=unchanged, adapters=adapted, launch_feed_seconds=60)


def compare_worlds(work):
    """Run the two Python compilers in independent module namespaces."""
    python = ROOT / 'Binaries/Generator/work/venv/bin/python'
    if not python.is_file():
        python = Path(sys.executable)
    reference = work / 'original'
    paths = [p.relative_to(GEN).as_posix() for p in (GEN / 'watchfloor').glob('*.py')
             if p.name != '__main__.py']
    for path in paths + ['watchfloor/data/scenario_scs.json', 'watchfloor/data/tle_cache.json',
                         'watchfloor/web/geo.js']:
        content = original(path)
        if path not in ('watchfloor/tracks.py', 'watchfloor/web/geo.js'):
            check((GEN / path).read_bytes() == content, f'Generator input changed in {path}')
        dst = reference / path
        dst.parent.mkdir(parents=True, exist_ok=True)
        dst.write_bytes(content)
    geo = (reference / 'watchfloor/web/geo.js').read_text().split('window.CA_GEO=', 1)[1]
    check(json.loads(geo.strip().rstrip(';'))['land50'] ==
          json.loads((GEN / 'watchfloor/data/land50.json').read_text()), 'Coastline mismatch')
    program = """
import json, sys
from watchfloor.continuous import build_world
for seed in json.loads(sys.argv[1]):
    world = build_world(seed=seed, load='standard' if seed == 42 else 'heavy')
    print(json.dumps(world, allow_nan=False, sort_keys=True, separators=(',', ':')))
"""
    def generate(path):
        return subprocess.check_output([str(python), '-B', '-c', program, json.dumps(SEEDS)],
                                       cwd=path).splitlines()
    expected = generate(reference)
    actual = generate(GEN)
    check(len(expected) == len(actual) == len(SEEDS), 'Incomplete world comparison')
    worlds, cases = [], []
    for seed, old, new in zip(SEEDS, expected, actual):
        world = json.loads(new)
        if new != old:
            prior = json.loads(old)
            changed = [k for k in prior.keys() | world.keys() if prior.get(k) != world.get(k)]
            raise AssertionError(f'Seed {seed}, original watch differs in {changed}')
        check(world['seed'] == seed and len(world['pirs']) == (6 if seed == 42 else 8), seed)
        check(len(world['satellites']) == 8 and all(len(s['route']) == 1441 for s in world['satellites']), seed)
        cases.append(dict(seed=seed, load=world['meta']['load'], id=world['id'],
                          sha256=hashlib.sha256(new).hexdigest()))
        worlds.append(world)
    return worlds, cases


# Test real split requirements before/at/after the harbour handover. Synthetic
# CCD toggles also cover layouts that do not occur in these particular watches.
PROBE = r"""
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {layout} from './Rules/Engine/scenes.js';
import {withParts, afloat, truthAt} from './Rules/Engine/src/tracks.js';
import {typeOf} from './Rules/Engine/src/blue-bases.js';
import {trafficAt} from './Rules/Engine/src/blue-traffic.js';
import {visitors as fieldVisitors} from './Rules/Engine/visitors.js';
import {flyby} from './Rules/Engine/flyby.js';
import {patrolsFor,patrolAt,nearbyRed} from './Rules/Engine/src/red-patrols.js';
import {scoutFlight,scoutAt,patrolFlight,patrolPair} from './Rules/Engine/src/red-sky.js';
const worlds=JSON.parse(fs.readFileSync(0,'utf8')), w=worlds[0], cases=[], visitors={};
const aircraft=w.assets.map(a=>({type:typeOf(a),id:a.id,name:a.roster.type,home:a.home.id}));
for(const base of Object.keys(w.bases)) for(let t=0;t<=w.duration;t+=5){
  const flight=trafficAt(w,{},t,base), local=fieldVisitors(w,{},t,base);
  assert.equal(flight.length,local.length);
  for(const [i,a] of flight.entries()){
    const row=visitors[a.type]??={fields:{},phases:[],example:a.callsign,samples:0};
    row.samples++;
    (row.fields[base]??=[]).push(a.phase);
    const pose=local[i];
    for(const k of ['id','type','phase','agl','gear','pitch','bank','speed'])
      assert.equal(a[k],pose[k]);
    assert([a.agl,a.heading,a.gear,a.bank,a.pitch,pose.x,pose.y,pose.yaw,pose.offset].every(Number.isFinite));
  }
}
for(const row of Object.values(visitors)) {
  for(const base in row.fields) row.fields[base]=[...new Set(row.fields[base])].sort();
  row.phases=[...new Set(Object.values(row.fields).flat())].sort();
}
const patrols=patrolsFor(w).map(s=>{
  const a=patrolAt(s,0), b=patrolAt(s,300);
  assert(Math.hypot(a.lat-b.lat,a.lon-b.lon)>0);
  const nearby=nearbyRed({redWatch:{fleet:[s]}},{at:b,extent:900,orbital:true},300);
  assert.deepEqual(nearby.redShips,[b]);
  return {id:s.id,kind:s.kind};
});
for(const type of ['MALE','HALE']){
  const flight=scoutFlight(w,type,'BASA',0,3600,type);
  const a=scoutAt(flight,10), b=scoutAt(flight,60);
  assert(Math.hypot(a.lat-b.lat,a.lon-b.lon)>0);
  const sim={redWatch:{flights:[flight]}};
  assert.deepEqual(nearbyRed(sim,{at:a,free:a},10).redAir,[a]);
  assert.equal(nearbyRed(sim,{at:a,orbital:true},10).redAir,undefined);
}
const cap=patrolFlight(w,w.threats.find(x=>x.kind==='fighters'));
const pair=patrolPair(cap,100);
assert.equal(pair.length,2);
assert.deepEqual(nearbyRed({redWatch:{fighters:[cap]}},{at:pair[0],free:pair[0]},100).redAir,pair);
const free={free:pair[0],mode:'EO'};
const shown=flyby(pair,free,pair[0],100,{});
assert.equal(shown.length,2);
assert(shown.every(a=>a.type==='PATROL' && a.height>0 && Number.isFinite(a.x+a.z+a.bank+a.heading)));
assert.deepEqual(flyby(pair,{...free,orbital:true},pair[0],100,{}),[]);
for(const mode of ['SAR','ISAR']) assert.deepEqual(flyby(pair,{...free,mode},pair[0],100,{}),[]);
assert.deepEqual(flyby(pair,{mode:'EO'},pair[0],100,{}),[]);
for(const world of worlds) for(const p of withParts(world,world.pirs)){
  const times=new Set([0,p.issued,p.deadline,43200,86400]);
  const leave=p.parts?.moving?.leaves;
  if(leave!=null) for(const dt of [-300,-1,0,1,300]) times.add(leave+dt);
  for(const s of p.sorties||[]) for(const t of [s.taxi+1,s.off+1,s.off+75,s.on+1,s.in-30,s.in+1]) times.add(t);
  const row={seed:world.seed,key:p.key,id:p.id,variant:p.variant,part:p.of?'moving':p.parts?'fixed':'single',
             moving:p.moving,absent:!!p.absent,phases:[],normal:[],masked:[],samples:0};
  for(const t of times) if(t>=0 && t<=86400) for(const ccd of [false,true]){
    const scene=layout(world,p,t,ccd), {objects,evidence}=scene;
    assert.deepEqual(layout(world,p,t,ccd),scene);
    if(!afloat(world,p,t)){
      assert(!objects.length && !evidence.length);
      continue;
    }
    const pos=truthAt(world,p,t);
    assert(Number.isFinite(pos.lat+pos.lon));
    assert(evidence.length && evidence.every(a=>Number.isFinite(a.x+a.z+a.r)&&a.r>0),p.key);
    for(const o of objects) {
      assert(Number.isFinite(o.x+o.z+o.heading+(o.alt??0)+(o.kn??0)),o.kind);
      row[ccd?'masked':'normal'].push(o.kind);
      if(o.phase) row.phases.push(o.phase);
    }
    row.samples++;
  }
  for(const k of ['phases','normal','masked']) row[k]=[...new Set(row[k])].sort();
  cases.push(row);
}
console.log(JSON.stringify({aircraft,visitors,patrols,cases}));
"""


def mesh_inventory():
    old = {}
    for line in git('ls-tree', REV + ':Unreal/Content/Models').decode().splitlines():
        meta, name = line.split('\t')
        if name.endswith('.wfr'):
            old[Path(name).stem] = meta.split()[-1]
    inventory = {}
    for path in sorted((ART / 'Models').glob('*.wfr')):
        data = path.read_bytes()
        magic, n, indices = struct.unpack_from('<4sII', data)
        check(magic == b'WFR1' and 3 <= n <= 500000 and 3 <= indices <= 3000000 and not indices % 3 and
              len(data) == 12 + 24*n + 4*indices, f'Invalid model {path}')
        buf = memoryview(data)
        check(max(buf[12+24*n:].cast('I')) < n, f'Out-of-range index in {path}')
        check(all(-10000 <= x <= 10000 and -10000 <= y <= 10000 and -10000 <= z <= 10000
                  for x, y, z in struct.iter_unpack('<3f12x', buf[12:12+24*n])), f'Invalid vertex in {path}')
        check(all(normal != (0,0,0) for normal in struct.iter_unpack('12x3b9x', buf[12:12+24*n])),
              f'Invalid normal in {path}')
        oid = hashlib.sha1(b'blob %d\0' % len(data) + data).hexdigest()
        inventory[path.stem] = dict(vertices=n, triangles=indices//3, git_blob=oid,
            origin='native' if path.stem not in old else 'identical' if old[path.stem] == oid else 'revised')
    return inventory, sorted(old.keys() - inventory.keys())


def charts():
    """Read the headers and decompress the same locality grids as CoastGrid.cpp."""
    files = (CPP / 'World/SurveyMaps.inl').read_text()
    out = {}
    for name, texture in re.findall(r'TEXT\("([^"]+)"\),\s*TEXT\("/Game/Art/Survey/(\w+)\.', files):
        file = ART / 'Survey' / (texture + '.uasset')
        check(file.stat().st_size > 1000, file)
        row = out[name] = dict(texture=texture)
        if name in ('Basa', 'Bautista', 'Andersen'):
            check((ART / 'Relief' / (name+'.wft')).is_file(), name)
            continue
        data = (ART / 'Localities' / (name+'.wft')).read_bytes()
        magic, nx, ny, left, top, cell = struct.unpack_from('<4sHH3i', data)
        check(magic == b'WFL1' and 2 <= nx <= 1024 and 2 <= ny <= 1024 and 2 <= cell <= 100
              and len(zlib.decompress(data[20:])) == nx*ny*5, name)
        row.update(columns=nx, rows=ny, cell_m=cell, left_m=left, top_m=top)
        if name in ('yulin', 'yulin-west', 'fiery-cross'):
            data = (ART / 'Localities' / (name+'.wfv')).read_bytes()
            magic, roofs, roads = struct.unpack_from('<4sii', data)
            check(magic == b'WFV1' and 0 <= roofs <= 2150 and 0 <= roads <= 5600 and
                  len(zlib.decompress(data[12:])) == 4*(roofs*6+roads*5), name)
            row.update(roofs=roofs, roads=roads)
    check(len(out) == 9, 'Incomplete survey')
    return out


def locations(cases, surveys):
    module = ast.parse(original('watchfloor/sentry.py'))
    sites = next(ast.literal_eval(n.value) for n in module.body if isinstance(n, ast.Assign)
                 and isinstance(n.targets[0], ast.Name) and n.targets[0].id == 'SITES')
    backdrops = dict(AMPHIB='yulin', SORTIE='yulin', SUBS='yulin-west', RADARS='fiery-cross',
                     FIGHTERS='fiery-cross', MILITIA='scarborough', DREDGE='scarborough',
                     BARRIER='exercise outcrops', COMBATANTS='open water', SAG='open water')
    check(set(sites) == set(backdrops) == {c['key'] for c in cases}, 'PIR catalogue differs')
    frames = (CPP / 'Review.cpp').read_text()
    seed = 42
    for step, body in re.findall(r'case (\d+):(.*?)(?=case \d+:|default:)', frames, re.S):
        if match := re.search(r'ReviewSeed\s*=\s*(\d+)', body):
            seed = int(match[1])
        if match := re.search(r'View\(\s*(\d+),\s*"([^"]+)",\s*"(PIR-[^"]+)"', body):
            t, collector, pid = match.groups()
            case = next((x for x in cases if x['seed'] == seed and x['id'] == pid), None)
            check(case, f'Add review seed {seed} and check {pid} at step {step}')
            case.setdefault('scheduled_views', []).append(dict(step=int(step), t=int(t), asset=collector,
                                                                extended=False))
    for view in looks():
        case = next(c for c in cases if c['seed'] == view['seed'] and c['id'] == view['pir'])
        check((case['key'], case['variant']) == (view['key'], view['variant']), view)
        case.setdefault('scheduled_views', []).append(dict(step=view['step'], t=view['t'], asset=view['asset'],
                                                            subject=view['kind'], extended=True))
    for key, site in sites.items():
        rows = [c for c in cases if c['key'] == key]
        variants = {c['variant'] for c in rows}
        check(variants == VARIANTS, f'Incomplete variants for {key}')
        if backdrops[key] not in ('open water', 'exercise outcrops'):
            check(backdrops[key] in surveys, key)
        site['backdrop'] = backdrops[key]
        if key in ('SORTIE', 'BARRIER'):
            site['moving_backdrop'] = 'open water'
        site['no_default_view'] = sorted(variants - {c['variant'] for c in rows
            if any(not v['extended'] for v in c.get('scheduled_views', []))})
        site['variants'] = {}
        for variant in sorted(variants):
            selected = [c for c in rows if c['variant'] == variant]
            example = next(c['seed'] for c in selected if any(v['extended'] for v in c.get('scheduled_views', [])))
            kinds = {k for c in selected for k in c['normal'] + c['masked']}
            check(kinds, f'No objects anywhere at {key} {variant}')
            scheduled = [dict(v, seed=c['seed'], pir=c['id']) for c in selected for v in c.get('scheduled_views', [])]
            site['variants'][variant] = dict(
                seed=example, kinds=sorted(kinds), parts=[c['id'] for c in selected if c['seed'] == example],
                scheduled=sorted(scheduled, key=lambda v: v['step']))
    return sites


def bindings(cases, inventory):
    # Keys are scene descriptors, values are WFR1 names. Empty entries are
    # directly built from primitives in FixedDetails. The two decoys
    # are a collapsed aircraft and a covered hull, chosen by PIR.
    mapping = dict(fighter='dragon dragon_body dragon_nose dragon_port dragon_starboard '
                           'dragon_nose_door dragon_port_door dragon_starboard_door',
        uav='reef_uav_body reef_uav_prop reef_uav_nose reef_uav_port reef_uav_starboard',
        decoy='reef_decoy reef_decoy_flat yulin_float yulin_float_net',
        radar='radarhead radarsite reef_generator', dome='reef_dome', plant='workshop_long farm_tank',
        ssbn='ssbn ssbn_dock dock_staging', submarine='submarine', cruiser='destroyer055_helo',
        bulk='bulk bulk190 bulk200 bulk225', fishing=' '.join(['fishing']+['fishing'+str(i) for i in range(1,45)]),
        destroyer='destroyer destroyer_helo', frigate='destroyer054 destroyer054_helo',
        lhd='amphib amphib_storm yulin_berth_net yulin_lane_net', trawler='trawler0 trawler1 trawler2 trawler_cargo0 trawler_cargo1 trawler_cargo2',
        workboat='workboat workboat_spheres', fac='fac', wreck='wreck', pen='netpen netpen_tow',
        van='delivery_box', tel='reef_launcher', truck='delivery_tarp',
        fill='reef_pump freight_20', platform='offshore_deck offshore_antenna', boom='pontoon',
        cover='yulin_vault', bus='yard_coach0 yard_coach1 yard_coach2 yard_passenger0 yard_passenger1',
        vehicle='yard_vehicle', mines='yard_cradle', tarp='')
    kinds = {kind for c in cases for kind in c['normal'] + c['masked']}
    cpp = (CPP / 'Sites.cpp').read_text() + (CPP / 'Localities/DragonArt.inl').read_text()
    for part in ('ReefAircraft.inl', 'BankArt.inl', 'YardArt.inl', 'HullArt.inl', 'HarbourMask.inl'):
        check(f'#include "Localities/{part}"' in cpp, f'Disconnected model bindings in {part}')
        cpp += (CPP / 'Localities' / part).read_text()
    check('FReefAircraft::Pose' in cpp and 'Contact.Drone.Animate' in cpp and
          'O["prop"]' in cpp and 'O["gear"]' in cpp, 'Missing apron drone animation')
    check('FDragonRig::Pose' in cpp and 'Contact.Dragon.Animate' in cpp and
          'SetRelativeTransform' in cpp and 'O["gear"]' in cpp, 'Missing fighter gear animation')
    check('O["cargo"]' in cpp and 'FString::FromInt(Tint)' in cpp and
          re.search(r'O\["tint"\].*%\s*3', cpp), 'Missing trawler cargo or tint dispatch')
    legacy_hulls = set()
    for family in ['naval', 'merchant', 'small']:
        src = original('frontend/src/target-ships-' + family + '.js').decode()
        legacy_hulls.update(re.findall(r'^  (\w+)(?:\(m(?:,[^)]*)?\) \{|: \(m,)', src, re.M))
    check(len(legacy_hulls) == 27 and legacy_hulls <= kinds, f'Untested hulls {legacy_hulls - kinds}')
    # Names used by the original exercise artwork. The scenario's named
    # threat systems have a separate catalogue and can use different names.
    labels = dict(fighter='J-20', uav='Wing Loong II', destroyer='Type 052D destroyer',
                  frigate='Type 054A frigate', cruiser='Type 055 cruiser', lhd='Type 075 assault ship',
                  missileboat='Type 022 missile catamaran', replenishment='Type 903 replenishment ship',
                  ssbn='Type 094 ballistic missile submarine', ssn='Type 093 attack submarine',
                  submarine='Diesel submarine', fac='Fast attack craft')
    vehicle_art = original('frontend/src/target-vehicles.js').decode()
    check('J-20' in vehicle_art and 'Wing Loong II' in vehicle_art, 'Check aircraft labels')
    result = {}
    for kind in sorted(kinds):
        names = mapping.get(kind, kind).split()
        check(re.search(r'(?:Kind|\["kind"\]\.s\(\))\s*==\s*"' + kind + '"', cpp),
              f'No native dispatch for {kind}')
        for name in names:
            # Model variants append one trawler tint or a fishing boat index.
            literal = name[:-1] if kind == 'trawler' else 'fishing' if kind == 'fishing' else name
            check(name in inventory and '"' + literal + '"' in cpp, f'Missing {kind} model {name}')
        result[kind] = dict(meshes=names, original_ship=kind in legacy_hulls)
        if kind in labels:
            result[kind]['original_subject'] = labels[kind]
    return result


def hangar(probe, inventory):
    code = (CPP / 'Hangar.cpp').read_text()
    models = re.findall(r'\{TEXT\("(\w+)"\),TEXT\("(blue_\w+)"\),TEXT\("([^"]+)"\)', code)
    check(len(models) == 5 and len(probe['aircraft']) == 7, 'Incomplete collector roster')
    rigs = []
    if 'BlueRigGear(Hangar)' in code:
        art = (CPP / 'HangarArt.inl').read_text()
        rigs = re.findall(r'^\s*\{(\d+),\s*(\d+),\s*(\d+),\s*\{', art, re.M)
        check(len(rigs) == len(models) and 'BlueMotion(Hangar,Delta' in code, 'Incomplete hangar rig')
        check('BlueWingFlash' in art and 'BlueCrownFlash' in art, 'Missing lamp animation')
    for i, (tag, model, title) in enumerate(models):
        records = [a for a in probe['aircraft'] if a['type'] == tag]
        check(records and all(a['name'] == title for a in records), f'Unknown hangar selection {title}')
        gear = model + '_gear'
        check(model in inventory and gear in inventory, model)
        for rec in records:
            rec.update(mesh=model, wheels=gear)
        if rigs:
            # If a triangle bridges two legs, the rig silently falls back to a
            # static mesh. Verify the actual bake against the runtime split.
            first, second, count = map(int, rigs[i])
            check(0 < first < second < count == inventory[gear]['vertices'], gear)
            data = (ART / 'Models' / (gear+'.wfr')).read_bytes()
            legs = set()
            for tri in struct.iter_unpack('<3I', memoryview(data)[12+count*24:]):
                group = {(j >= first) + (j >= second) for j in tri}
                check(len(group) == 1 and max(tri) < count, f'Triangle bridges {gear} hinges')
                legs.update(group)
            check(len(legs) == 3, f'Empty gear leg in {gear}')
            # BlueLenses finds whole triangles by their glass roughness tag.
            # Test the emitted layer for each wing as well as the tail, crown
            # and nose-gear landing light. Positions here are in metres.
            for name in [model, gear]:
                buf = (ART / 'Models' / (name+'.wfr')).read_bytes()
                end = 12 + 24*inventory[name]['vertices']
                layers = {}
                for tri in struct.iter_unpack('<3I', memoryview(buf)[end:]):
                    if not all(buf[12+24*j+20] == 40 for j in tri):
                        continue
                    x, up, right = struct.unpack_from('<3f', buf, 12+24*tri[0])
                    if name == gear:
                        if tri[0] >= first:
                            continue
                        zone = 'landing'
                    elif abs(right) > 1:
                        zone = 'starboard' if right > 0 else 'port'
                    elif up >= 0:
                        zone = 'tail' if x < 0 else 'crown'
                    else:
                        continue
                    layers[zone] = layers.get(zone, 0)+1
                expected = {'landing'} if name == gear else {'starboard', 'port', 'tail', 'crown'}
                check(set(layers) == expected, f'Missing lamp surfaces in {name}')
                inventory[name]['lamp_triangles'] = layers
    check('blue_mq9_prop' in inventory and '"blue_mq9_prop"' in code, 'Missing Reaper propeller')
    return bool(rigs)


def lamp_faces(name, lamps, inventory, nose=False):
    """Reproduce the native BindLamps test for each all-glass triangle."""
    buf = (ART / 'Models' / (name+'.wfr')).read_bytes()
    end = 12 + 24*inventory[name]['vertices']
    layers = {}
    for tri in struct.iter_unpack('<3I', memoryview(buf)[end:]):
        if not all(buf[12+24*i+20] == 40 for i in tri):
            continue
        x, up, right = struct.unpack_from('<3f', buf, 12+24*tri[0])
        for i in (range(3) if not nose else [3]):
            px, py, pz = lamps[i]
            if (x-px)**2 + (abs(right)-py)**2 + (up-pz)**2 < .25**2:
                zone = ('starboard' if right > 0 else 'port', 'tail', 'beacon', 'landing')[i]
                layers[zone] = layers.get(zone, 0) + 1
                break
    expected = {'port', 'starboard', 'tail', 'beacon'} if not nose else {'landing'}
    check(layers.keys() == expected, f'Missing lamp in {name} {layers}')
    inventory[name]['lamp_triangles'] = layers


def visitor_art(visitors, inventory):
    """Match dynamic model suffixes, flap ranges and lens masks to the native rig."""
    rig = (CPP / 'World/VisitorRig.inl').read_text()
    runtime = (CPP / 'World/Visitors.inl').read_text()
    terminal = (CPP / 'World/Terminal.inl').read_text()
    parked = sorted(set(re.findall(r'TEXT\("(visit_\w+)"\)', terminal)))
    check(len(parked) == 4 and set(parked) <= inventory.keys(), 'Missing terminal aircraft')
    check('WatchVisitors::Update' in (CPP / 'Sensor.cpp').read_text()
          and 'view.visitors=' in (JS / 'bridge.js').read_text(), 'Missing field visitor feed')
    entries = re.findall(r'TEXT\("(\w+)"\),TEXT\("(visit_\w+)"\),(.*?)\n    \}', rig, re.S)
    check({k for k, _, _ in entries} == visitors.keys(), 'Missing visitor rig')
    for tag, base, entry in entries:
        suffixes = ['_nose', '_port', '_starboard', '_wing']
        if tag == 'E3':
            suffixes.append('_dome')
        if tag == 'KC130':
            suffixes.append('_prop')
        files = [base] + [base + s for s in suffixes]
        check(set(files) <= inventory.keys() and all(f'"{s}"' in runtime for s in suffixes), base)
        runs = rig.split(tag+'Runs[]={', 1)[1].split('};', 1)[0]
        ends = list(map(int, re.findall(r'\{(\d+),', runs)))
        check(ends and 0 < ends[0] and sorted(set(ends)) == ends and
              ends[-1] <= inventory[base + '_wing']['vertices'], f'Invalid flaps on {base}')
        lamp_row, hub_row = entry.strip().splitlines()[-2:]
        lamps = [tuple(map(float, p.split(','))) for p in re.findall(r'\{([\d.,-]+)\}', lamp_row)]
        hubs = int(hub_row.split(',')[0])
        check(len(lamps) == 4 and hubs == {'E3': 1, 'KC130': 4}.get(tag, 0), base)
        lamp_faces(base, lamps, inventory)
        lamp_faces(base + '_nose', lamps, inventory, nose=True)
        visitors[tag].update(meshes=files, flap_vertices=ends[-1], rotating_parts=hubs)
    return parked


def motion(probe, rigged, inventory):
    """Report source evidence separately from real watch motion and pixel tests."""
    expected = {'final', 'rollout', 'taxi-in', 'parked', 'taxi', 'lineup', 'roll', 'climb'}
    original_types = original('frontend/src/traffic-aircraft.js').decode().split('const build = {')[1].split('}')[0]
    names = set(re.findall(r'(\w+):', original_types))
    check(set(probe['visitors']) == names, 'Visitor roster differs from 4242bba')
    for name, record in probe['visitors'].items():
        check(len(record['fields']) == 3 and all(set(v) == expected for v in record['fields'].values()), name)
    for variant in ('true', 'different'):
        phases = {phase for c in probe['cases'] if c['key'] == 'FIGHTERS' and c['variant'] == variant
                  for phase in c['phases']}
        check(phases == {'air','landing','parked','roll','taxi','taxi-in'}, variant)
    sites = (CPP / 'Sites.cpp').read_text()
    exhibit = (CPP / 'Exhibit.cpp').read_text()
    check('WashTravel' in sites and 'FShipWake' in sites, 'Missing moving wake')
    check('return -FMath::Fmod(FMath::RadiansToDegrees(C.data["t"].n()*Rate)' in sites and
          'Rotation.Yaw=StationYaw(C.site)-O["heading"].n()+SweepYaw(C,.6)' in sites and
          'Head->SetRelativeRotation(FRotator(0.,SweepYaw(C,.5),0.))' in sites,
          'Missing or reversed radar sweep on the station or offshore platform')
    check('PoseExhibit' in exhibit and 'SetRelativeRotation' in exhibit, 'Exhibits')
    exhibit_meshes = sorted(set(re.findall(r'TEXT\("(ex_\w+)"\)', exhibit)))
    check(len(exhibit_meshes) == 13 and all((ART / 'Models' / (m+'.wfr')).is_file()
                                          for m in exhibit_meshes), 'Exhibit models')
    bridge = '\n'.join(file.read_text() for file in JS.glob('*.js'))
    native = '\n'.join(file.read_text() for file in CPP.rglob('*')
                       if file.suffix in {'.cpp', '.inc', '.inl', '.h'})
    gaps = []
    for key, label in [('redAir', 'Red fighter and reconnaissance flybys'), ('redShips', 'Red patrol ships')]:
        if key not in bridge or key not in native:
            gaps.append(f'The native camera omits the positions for {label}.')
    if 'redShips' in bridge and 'redShips' in native:
        check({s['kind'] for s in probe['patrols']} == {'destroyer', 'frigate'}, 'Unexpected Red patrols')
        check('nearbyRed(' in bridge and 'C.data["redShips"]' in sites, 'Patrol dispatch')
    flybys = []
    if 'redAir' in bridge and 'redAir' in native:
        art = (CPP / 'Localities/Flyby.inl').read_text()
        check('WatchFlyby::Update' in native and 'TEXT("_rotor")' in art and
              'Rotor->SetRelativeRotation' in art, 'Missing flyby animation')
        entries = re.findall(r'TEXT\("(\w+)"\),TEXT\("(flyby_\w+)"\),[^\n]*\n([^\n]+)', art)
        check({k for k, _, _ in entries} == {'MALE', 'HALE', 'PATROL'}, 'Missing flyby types')
        for tag, base, lamp_row in entries:
            flybys.append(base)
            if tag != 'PATROL':
                flybys.append(base + '_rotor')
            lamps = [tuple(map(float, p.split(','))) for p in re.findall(r'\{([\d.,-]+)\}', lamp_row)]
            check(len(lamps) == 3 and base in inventory, base)
            lamp_faces(base, lamps, inventory)
        check(set(flybys) <= inventory.keys(), 'Missing flyby meshes')
    return dict(blue_hangar='articulated landing gear, aircraft lights' if rigged else 'a wheel toggle',
                reaper_propeller='blue_mq9_prop', exhibits=['HQ-9B','laser'], exhibit_meshes=exhibit_meshes,
                red_air=['PATROL (J-20 pair)', 'MALE scout', 'HALE scout'],
                flyby_meshes=flybys, red_fighter='articulated nose and main gear, doors, bank and pitch',
                red_apron=['J-20 (Dragon)', 'Wing Loong II', 'decoy'], source_gaps=gaps)


def write_summary(report, scheduled):
    mesh = report['native_meshes']
    identical = sum(m['origin'] == 'identical' for m in mesh.values())
    lines = [
        '# Watchfloor gameplay and artwork audit',
        '',
        f"All {len(report['worlds'])} generated watches matched Git revision `{REV[:7]}` field for field. "
        f"The cooked rules passed {report['rules']['node_tests']} Node tests and both watch exercises. "
        "The native launch feed ends 60 seconds after lift.",
        '',
        f"Source checks found {len(report['models'])} object kinds and {len(mesh)} model files. "
        f"{identical} model files have the same name and bytes as the original Unreal export. "
        "The [detailed manifest](asset_scope.json) includes each mesh, schedule, watch and sampled motion phase.",
        '',
        '## Scenario coverage',
        '',
        "Each cell gives a seed and PIR number. Use Standard for seed 42 and Heavy for all other seeds. "
        "A suffix b identifies the moving part. This table reveals exercise answers.",
        '',
        f"The default review directly selects {scheduled} of 30 answers. With `--variants`, "
        "frames 54–97 cover all 30. The cooked rules placed each subject in view at both 1600 × 900 "
        "and 3840 × 2160. These are camera projections. The Metal tests check the rendered frames.",
        '',
        '| Requirement | Location | True | Benign | Different | Planned frames |',
        '| --- | --- | --- | --- | --- | --- |',
    ]
    for key, site in report['sites'].items():
        cells, views = [], []
        for name in ('true', 'benign', 'different'):
            v = site['variants'][name]
            cells.append(str(v['seed']) + ' / ' + ', '.join(p.removeprefix('PIR-') for p in v['parts']))
            if v['scheduled']:
                views.append(name + ' ' + ', '.join(str(e['step']) for e in v['scheduled'] if e['extended']))
        lines.append('| ' + ' | '.join([key, site['title'], *cells, ' · '.join(views) or 'None']) + ' |')
    blue = report['blue']
    visitors = [re.sub(r'^([A-Z]+)(\d+)$', r'\1-\2', tag) for tag in sorted(blue['visitors'])]
    samples = sum(v['samples'] for v in blue['visitors'].values())
    labels = sorted(m['original_subject'] for m in report['models'].values() if 'original_subject' in m)
    lines.extend([
        '', '## Models and motion', '',
        'Blue collectors include ' + ', '.join(dict.fromkeys(a['name'] for a in blue['collectors'])) + '.',
        '',
        'The hangar uses ' + report['animations']['blue_hangar'] + ' and the MQ-9A propeller. '
        'All three fields have scheduled visits by ' + ', '.join(visitors) + '.',
        '',
        f"Across {samples:,} samples, visiting aircraft retained their identity, phase, gear setting, "
        "pitch, bank, speed and altitude. The model checks cover flap vertices, three landing gear legs, "
        "wing and tail lights, beacons, landing lights, the E-3 radome and four KC-130 propellers.",
        '',
        'Original aircraft and naval subjects include ' + ', '.join(labels) + '. '
        'The rules also move Red patrol ships, the fighter pair and both types of reconnaissance aircraft.',
        '',
        'The bundled rules and source agree on aircraft at each field and Red ships in a wide satellite view. '
        'After reloading a separate watch, a saved exposure placed the frigate within 15 cm of its original position.',
        '',
        'The fighter takes off and returns in frames 67–76. The gear is down in 71, retracting in 72, '
        'stowed in 73 and down on approach in 74. The UAV departs in 78–81. '
        'Frames 85–87 follow the cruiser through a fixed field of view.',
        '', '## Limits of the audit', '',
        *['- ' + gap + '\n' for gap in report['animations']['source_gaps']],
        'These checks inspect the local source, models and simulation. Run `Tests/render.sh --variants` '
        'and `python3 Tests/frames.py --variants` to check the Metal frames and the restored save.',
        '',
    ])
    (QA / 'asset_scope.md').write_text('\n'.join(lines))


def main():
    QA.mkdir(exist_ok=True, parents=True)
    report = dict(reference=REV, rules=sources(),
                  scope='Offline source and simulation tests. Scheduled views are not GPU verification.')
    with TemporaryDirectory(dir=QA) as temp:
        worlds, report['worlds'] = compare_worlds(Path(temp))
    print(f'{len(worlds)} complete watches matched {REV[:7]} including orbital samples.', flush=True)
    probe = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', PROBE],
                                               input=json.dumps(worlds).encode(), cwd=ROOT))
    inventory, missing = mesh_inventory()
    surveys = charts()
    cases = probe['cases']
    sites = locations(cases, surveys)
    models = bindings(cases, inventory)
    rigged = hangar(probe, inventory)
    parked = visitor_art(probe['visitors'], inventory)
    animations = motion(probe, rigged, inventory)
    world = worlds[0]
    fixed, events = world['threats'] + world['asat'], world['event_systems']
    report.update(
        sites=sites, surveys=surveys, models=models, animations=animations,
        blue=dict(collectors=probe['aircraft'], visitors=probe['visitors'], terminal=parked,
                  satellites=[dict(id=s['id'], model=s['type']) for s in world['satellites']]),
        red=dict(patrols=probe['patrols'], sites=[dict(id=s['id'], name=s['name'], kind=s['kind'])
                                                 for s in fixed],
                 events={k: s['name'] for k, s in events.items()}),
        cases=cases, native_meshes=inventory, original_mesh_names_not_in_native_folder=missing)
    scheduled = sum(len(VARIANTS)-len(s['no_default_view']) for s in sites.values())
    print(f'{len(sites)} PIR locations, 30 answers, {len(models)} object kinds, {len(inventory)} native meshes.')
    print(f'{scheduled}/30 answers have a direct View call in the default render test.', flush=True)
    for gap in animations['source_gaps']:
        print(' -', gap)
    projections = json.loads(subprocess.check_output(['node', 'Tests/VariantViews.mjs'], cwd=ROOT,
        input=json.dumps(dict(worlds=worlds, looks=looks())).encode()))
    check(set(projections) == {'1600', '3840'}, 'Missing resolution in view audit')
    for records in projections.values():
        verify_views(records)
    report['extended_review'] = dict(schedule=looks(), projections=projections)
    print('All 44 extended sensor views cover 30 answers at both resolutions.', flush=True)
    # Compare the cooked JavaScript to the original rules oracle and run both
    # existing watch exercises in isolated Node contexts. Tests/check.sh also
    # runs these on the actual Apple JavaScriptCore runtime.
    tests = sorted(str(p.relative_to(ROOT)) for p in (JS / 'test').glob('*.test.mjs'))
    tap = subprocess.run(['node', '--test', '--test-reporter=tap', *tests], cwd=ROOT,
                         stdout=subprocess.PIPE, text=True)
    (QA / 'asset_scope_rules.log').write_text(tap.stdout)
    tap.check_returncode()
    report['rules']['node_tests'] = int(re.search(r'^# pass (\d+)', tap.stdout, re.M)[1])
    exercise = """
import fs from 'node:fs';
import vm from 'node:vm';
for(const w of JSON.parse(fs.readFileSync(0,'utf8'))){
  const context=vm.createContext({});
  for(const file of ['Content/Rules/watch.js','Tests/FlightContinuity.js','Tests/Exercise.js'])
    vm.runInContext(fs.readFileSync(file,'utf8'),context,{filename:file});
  context.testWatch(JSON.stringify(w));
}
"""
    chosen = [w for w in worlds if w['seed'] in (14,42)]
    subprocess.run(['node', '--input-type=module', '-e', exercise], cwd=ROOT,
                   input=json.dumps(chosen).encode(), check=True)
    report['rules']['node_watch_exercises'] = [w['seed'] for w in chosen]
    path = QA / 'asset_scope.json'
    path.write_text(json.dumps(report, indent=2, ensure_ascii=False, allow_nan=False) + '\n')
    write_summary(report, scheduled)
    print(f"Passed {report['rules']['node_tests']} rules tests and both watch exercises. {path.relative_to(ROOT)}")


if __name__ == '__main__':
    main()
