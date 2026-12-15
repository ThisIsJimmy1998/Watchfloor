// UI fields from the game's v2.2.4 scenario_scs.json. A generic Blue aircraft
// or a gallery illustration is never a photo source.
const drones = new Map([
  ['MQ9-1', ['MQ-9A Reaper','MALE','EO']],
  ['MQ9-2', ['MQ-9A Reaper','MALE','EO']],
  ['MQ9-3', ['MQ-9A Reaper','MALE','EO']],
  ['MQ4C-1', ['MQ-4C Triton','HALE','RADAR']],
  ['RQ4-1', ['RQ-4B Global Hawk (Block 40)','HALE','SAR']]
]);
const satellites = new Map([
  ['LEGION-4','EO'], ['LEGION-6','EO'], ['CAPELLA-14','SAR'], ['CAPELLA-13','SAR'],
  ['PNEO-4','EO'], ['SKYSAT-C3','EO'], ['ICEYE-X49','SAR'], ['UMBRA-07','SAR']
]);

function droneEntry(asset) {
  if (asset?.side !== 'blue' || (asset.kind !== 'aircraft' && asset.kind !== 'drone')) return null;
  const {id,type} = asset.roster ?? {};
  // Some early display records padded the slot. Preserve the saved ID.
  const row = typeof id === 'string' && drones.get(id.replace(/-0([1-3])$/, '-$1'));
  if (!row || row[0] !== type) return null;
  if (asset.roster.class !== undefined && asset.roster.class !== row[1]) return null;
  if (asset.roster.unmanned !== undefined && asset.roster.unmanned !== true) return null;
  return row;
}

export function droneClass(asset) {
  return droneEntry(asset)?.[1] ?? null;
}

export function isDrone(asset) {
  return !!(droneClass(asset) && asset.route?.length);
}

export function isSatellite(asset) {
  return asset?.side === 'blue' && asset.kind === 'satellite' &&
    satellites.has(asset.id) && !!asset.route?.length;
}

// Legacy slot IDs and saved sensor hints can disagree with the game roster.
export function rosterSensor(asset) {
  if (isSatellite(asset)) return satellites.get(asset.id);
  return asset?.route?.length ? droneEntry(asset)?.[2] ?? null : null;
}

function withRosterSensor(asset) {
  const sensor = rosterSensor(asset);
  return sensor && asset.sensor !== sensor ? {...asset,sensor} : asset;
}

// A migrated save may retain a photo source name for historical matching.
export function cameraName(asset) {
  return asset?.displayName || asset?.name;
}

// Keep a short action label on the mobile map. The viewfinder uses the
// complete satellite name, including any alternative name in parentheses.
export function cameraViewLabel(asset) {
  const name=cameraName(asset);
  return 'View via '+(isSatellite(asset) ? name.split(' (')[0] : name);
}

export function isCamera(asset) {
  return isDrone(asset) || isSatellite(asset);
}

// Earlier photographs store their original camera name as the source key.
// Resolve keys against eligible cameras before assigning points or showing a label.
export function cameraSources(world) {
  return new Map([...(world.assets || []), ...(world.satellites || [])]
    .filter(isCamera).map(a=>[a.name,a]));
}

// The fourth-hour and evening notices predate the numbered camera labels.
// Project their copy here so older watches use their own roster numbering.
function cameraNotices(events, drones) {
  const labels=new Map(drones.map(a=>[a.id,cameraName(a)]));
  return events.map(event=>{
    const id=event.recovers || event.id;
    if(id!=='WHITE-02' && id!=='WHITE-10')return event;
    const name=labels.get(id==='WHITE-02'?'B-EO-01':'B-RF-01');
    if(!name)return event;
    const reason=id==='WHITE-02'?'scheduled calibration':'a cooling break';
    const recovery=name+' camera is available again.';
    if(event.kind==='white_recovery')return {...event,title:name+' camera restored',detail:recovery};
    if(event.kind!=='white_inject')return event;
    const detail=name+' cannot take photos during '+reason+'. Choose another camera or wait for the feed to return.';
    return {...event,title:name+' camera temporarily unavailable',detail,recovery,
      effects:event.effects?.map(effect=>({...effect,reason:detail}))};
  });
}

// Both hosted and standalone games enter through this projection. Old saves
// remain untouched, as do civilian subjects and the order of contact aliases.
export function cameraWorld(world) {
  const assets=world.assets.filter(a=>a.side !== 'blue' || isDrone(a)).map(withRosterSensor);
  const satellites=(world.satellites || []).filter(isSatellite).map(withRosterSensor);
  const airborne=assets.filter(isDrone);
  const cameraIds=new Set([...airborne, ...satellites].map(a=>a.id));
  const collections=(world.collections || []).filter(job=>cameraIds.has(job.asset));
  const projected={...world,assets,satellites,collections};
  if(world.events)projected.events=cameraNotices(world.events,airborne);
  return projected;
}
