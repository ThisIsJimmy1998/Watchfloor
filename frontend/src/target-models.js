// Ships, vehicles, aircraft and structures for the target scenes, in metres. Every model is built
// for recognition from above and from an oblique orbit: length, beam, deck layout and height are
// what an imagery analyst measures and compares. Each material carries three tones: its colour in
// electro-optical imagery, its brightness in infrared, and its radar return.
// The models live in four files; this one gathers them under the names the scenes use.
import {vehicles} from './target-vehicles.js';
import {works} from './target-works.js';
import {floats} from './target-floats.js';
export * from './target-core.js';
export {ship} from './target-ships.js';
export const things = {...vehicles, ...works, ...floats};
