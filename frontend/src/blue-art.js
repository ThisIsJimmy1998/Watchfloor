import {galleryAircraft,galleryWing} from './gallery-aircraft.js';

// The five Hangar models: the three types the trainer flies ("cloud", "mist",
// "dusk") and the two low-observable flying wings ("graphite" is the RQ-170,
// "pearl" the RQ-180). They are artwork: nothing here affects a flight.
// What the Hangar says about the two designs whose public record is thin or
// disputed. It is shown under the model, so no one takes the shape for more
// than it is.
export const DESIGN_NOTES={
  graphite:'The Army\u2019s 2017 recognition manual lists a span of 20 m (65 ft 7 in) and a length of 4.5 m. '+
    'Measured beside an MQ-9 in satellite imagery it spans about 12 m (38 ft). This model follows the imagery: 11.6 m by 4.5 m.',
  pearl:'Representative shape. The RQ-180 has never been officially acknowledged and no specification has been released. '+
    'This is a cranked-kite flying wing of about 40 m span drawn from press reporting and unofficial photographs. It is not a known configuration.'
};

export function paletteFor(asset){
  // Older saves can have a display type in place of the compact roster ID.
  // Keep the same finish for the hangar, camera picker and map.
  for(const label of [asset.roster?.id,asset.roster?.type,asset.id,asset.name]){
    const tag=String(label??'').toUpperCase().replace(/[^A-Z0-9]/g,'');
    if(tag.startsWith('RQ170'))return 'graphite';
    if(tag.startsWith('RQ180'))return 'pearl';
    if(tag.startsWith('MQ9'))return 'cloud';
    if(tag.startsWith('MQ4'))return 'mist';
    if(tag.startsWith('RQ4'))return 'dusk';
  }
  return 'cloud';
}

export function blueMiniature(style='cloud',assetId='studio'){
  if(style==='graphite'||style==='pearl')return galleryWing(style,assetId);
  return galleryAircraft(['cloud','mist','dusk'].includes(style)?style:'cloud',assetId);
}
