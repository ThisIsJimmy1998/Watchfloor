import {readFileSync} from 'node:fs';

const original=JSON.parse(readFileSync(new URL('../../../watchfloor/data/scenario_scs.json',import.meta.url),'utf8'));
export const flightRoster=original.airborne_assets.map(({id,type})=>({id,type}));
