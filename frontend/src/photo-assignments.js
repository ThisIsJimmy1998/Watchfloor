// The original trainer can answer some questions with radio reports or
// observations of the player's own aircraft. In the photography edition
// every chapter needs evidence that can actually appear in a picture.
// Preserve the original times, priorities and map anchors.
import {redFlight,redSurface} from './red-fleet.js';
import {vesselClass} from './vessel-class.js';

// The first photo release used the unmodified scenario lists for these
// requirements. Keep them solely for reading unversioned saved results.
const changedSubjects = new Set(['PIR-01', 'PIR-06', 'PIR-14']);
const shipTypes=['ship','transport','logistics'];
const pictures = {
  'PIR-01': {
    title:'The northern group', accepts:a=>a.id.startsWith('R-SURF-') && redSurface(vesselClass(a)),
    question:'Photograph a Red ship leaving with the northern group. Include the full hull and its wake.',
    quality:.35
  },
  'PIR-02': {
    question:'Photograph a ship carrying or transferring material. What equipment is on deck?'
  },
  'PIR-03': {
    question:'A ferry report mentions a second vessel to the east. Photograph the service vessel with its deck equipment in view.'
  },
  'PIR-04': {
    question:'Take a clear color photograph of a ship through a break in the central cloud cover.',
    subjects:['ship'], filters:['EO'], quality:.7
  },
  'PIR-05': {
    title:'Traffic across two shifts',
    question:'Photograph cargo traffic on both shifts. A satellite photo of air traffic also counts. Take one color frame before 06:00 UTC and another between 06:00 and 10:00 UTC.',
    accepts:a=>a.kind==='transport'||redFlight(a), filters:['EO'], quality:.35, split:6
  },
  'PIR-06': {
    title:'The southern anchorage', accepts:a=>a.id.startsWith('R-SOUTH-') && redSurface(vesselClass(a)),
    question:'Photograph a Red ship at the southern anchorage. Leave enough space around the hull to show the surrounding water.'
  },
  'PIR-07': {
    question:'Photograph the cargo traffic at the central station. What kind of handling equipment can you see?',
    subjects:['transport','logistics'],quality:.4
  },
  'PIR-08': {
    title:'Relief at sea',
    question:'A relief crew has arrived. Photograph a ship at the scene with the working deck in view.',
    subjects:['ship'], filters:['EO','SAR'], quality:.5
  },
  'PIR-09': {
    question:'Photograph a ship in the northern group. If you have an earlier frame, compare the light on the water.',
    quality:.35
  },
  'PIR-10': {
    question:'The southern relief crew is working after dark. Photograph a ship with its deck in view.',
    subjects:['ship','logistics'],filters:['EO','SAR'],quality:.35
  },
  'PIR-11': {
    question:'Take a night photograph of a vessel. Keep its full outline visible against the water.',
    subjects:shipTypes,filters:['EO','SAR'],quality:.31
  },
  'PIR-12': {
    question:'Photograph a freight vessel at night. Frame the cargo area and the deck together.',
    subjects:['transport','logistics'],filters:['EO','SAR'],quality:.34
  },
  'PIR-13': {
    question:'A storm has passed the southern anchorage. Record the conditions around a vessel in a new photograph.',
    subjects:['ship','logistics'],quality:.39
  },
  'PIR-14': {
    accepts:a=>redFlight(a) || redSurface(vesselClass(a)),
    question:'Close the watch with a photograph of a Red ship or fighter. Include the whole subject and enough background to show the conditions.'
  }
};

export function photoAssignments(world){
  if(!world.meta?.fictional || !world.pirs?.length || !world.assets?.some(a=>a.id==='R-SURF-01'))return world;
  const pirs=world.pirs.map(pir=>{
    const brief=pictures[pir.id];
    if(!brief)return pir;
    const rule=pir.evidence_requirements || {};
    const filters=brief.filters || rule.accepted_sensors || ['EO'];
    // A frame can show several subjects. Only those listed for this assignment earn credit.
    const accepts=brief.accepts || (brief.subjects && (a=>brief.subjects.includes(a.kind)));
    const assets=accepts ? world.assets.filter(a=>a.side==='red' && accepts(a)).map(a=>a.id) : pir.assets;
    const split=brief.split*3600;
    const compare=split>pir.issued && split<pir.deadline;
    return {...pir,assets,question:brief.question,title:brief.title||pir.title,
      ...(changedSubjects.has(pir.id) ? {originalPhotoAssets:pir.originalPhotoAssets ?? pir.assets ?? []} : {}),
      preferred_sensor:filters.includes(pir.preferred_sensor)?pir.preferred_sensor:filters[0],
      evidence_requirements:{...rule,accepted_sensors:[...filters],
        minimum_confidence:brief.quality??rule.minimum_confidence??.6,
        ...(compare?{windows:[[pir.issued,split],[split,pir.deadline]],minimum_observations:2}:{})}};
  });
  const briefs=new Map(pirs.map(p=>[p.id,p]));
  const events=(world.events||[]).map(event=>{
    const p=event.kind==='pir_issued' && briefs.get(event.pir);
    return p?{...event,title:'New requirement · '+p.title,detail:p.question}:event;
  });
  return {...world,pirs,events};
}
