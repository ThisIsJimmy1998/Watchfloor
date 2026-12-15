import {photoAssignments} from './photo-assignments.js';

// Rounded town locations for the fictional scenery. None of these scenes
// reproduces a real facility. The data sources are in docs/CINEMATIC.md.
const towns = [
  {name:'Hội An',lat:15.9,lon:108.3,theme:'yard',
    title:'Hội An waterfront', issued:0, deadline:9,
    question:'Red’s fictional coastal relief unit has a new compound near Hội An. What work takes place on the waterfront? Include the equipment that supports your answer.'},
  {name:'Vũng Tàu',lat:10.35,lon:107.1,theme:'solar',
    title:'Vũng Tàu shoreline', issued:.5, deadline:13,
    question:'A new Red support station has opened near Vũng Tàu. Photograph the repeating structures and determine what this fictional site produces.'},
  {name:'San Fernando',lat:16.6,lon:120.3,theme:'wind',
    title:'San Fernando skyline', issued:1, deadline:16,
    question:'What stands above the shoreline at Red’s fictional La Union relief station? Include the full group in your photograph and check your interpretation.'}
];

export function coastalStories(world) {
  if(!world.meta?.fictional || world.coastStops) return world;
  world=photoAssignments(world);
  const assets=[...world.assets], pirs=[...(world.pirs||[])], events=[...(world.events||[])];
  const coastStops=[];
  function issue(pir) {
    pirs.push(pir);
    events.push({id:'ISSUE-'+pir.id,t:pir.issued,side:'white',kind:'pir_issued',
      pir:pir.id,title:'New requirement · '+pir.title,detail:pir.question,severity:'info',effects:[]});
  }
  for(const [i,town] of towns.entries()) {
    const {name,lat,lon,theme,title,issued,deadline,question}=town;
    const id='COAST-'+(i+1), stopId='town-'+(i+1);
    coastStops.push({id:stopId,name,lat,lon,subject:id});
    // Append these after all traffic so archived contact numbers stay stable.
    assets.push({id,side:'red',name,kind:'shore',theme,fictional:true,
      route:[{lat,lon,t:0,alt:0},{lat,lon,t:world.duration,alt:0}]});
    issue({id:'PIR-'+(15+i),issued:issued*3600,deadline:deadline*3600,priority:2,
      lat,lon,assets:[id],stopId,category:'shore',fictional:true,title,question,preferred_sensor:'EO',
      evidence_requirements:{accepted_sensors:['EO','SAR'],minimum_confidence:.45,minimum_observations:1}});
  }
  const first=coastStops[0];
  issue({id:'PIR-18',issued:3*3600,deadline:world.duration,priority:3,lat:first.lat,lon:first.lon,
    assets:[first.subject],stopId:first.id,category:'shore',fictional:true,preferred_sensor:'EO',
    title:'Hội An after dark',
    question:'Compare two color photos of the waterfront. Record one between 03:00 and 09:00 UTC, then another from 12:00 UTC onward. What use can you still confirm after dark?',
    evidence_requirements:{accepted_sensors:['EO'],minimum_confidence:.28,minimum_observations:2,
      windows:[[3*3600,9*3600],[12*3600,world.duration]]}});
  events.sort((a,b)=>a.t-b.t);
  return {...world,coastStops,assets,pirs,events};
}

// Sea stops vary slightly between runs. Label the broad region and actual
// latitude of the sampled point, without inventing a reef or settlement.
export function offshoreLabel(lat,lon,index) {
  if(lat<5 || lat>23 || lon<105 || lon>122) return 'Stop '+(index+1);
  const region=lat>=16 && lon>=117 ? 'W Luzon' :
    lat<=12 && lon<117 ? 'Spratlys' :
    lat<14 && lon>=117 ? 'Palawan NW' : 'S China Sea';
  return region+' '+Math.abs(lat).toFixed(1)+'°N';
}
