// Run node Tools/Art/flyby.mjs ../Watchfloor. Use the same pinned kit
// modules, lacquer properties and WFR1 writer as the visiting aircraft.
import {src,save} from './visitors.mjs';

import {patrolFinish} from './patrol-finish.mjs';
const {redAircraft}=await import(src+'red-aircraft.js');
for(const type of ['PATROL','MALE','HALE']) {
    const {model,dispose}=redAircraft(type);
    const name=type.toLowerCase();
    const pieces=[{geometry:model.body}];
    if(type==='PATROL') pieces.push({geometry:patrolFinish()});
    save(name,pieces,null,'flyby_');
    if(model.rotor) save(name+'_rotor',[{geometry:model.rotor}],null,'flyby_');
    console.log(name,'rotor pivot',model.hub||model.fan,'lenses',model.lamps);
    dispose();
}
