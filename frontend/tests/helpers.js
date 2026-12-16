// Shared by the rule tests: the bundled seed 42 exercise and a decision log kept in memory.
import {readFileSync} from 'node:fs';
import {openGame, forgetGames} from '../src/game.js';

export const world = JSON.parse(readFileSync(new URL('./fixtures/world-42.json', import.meta.url), 'utf8'));
// The same exercise with the subjects of its moving requirements held at their named sites: what the watch was
// before Red moved, and what an exercise compiled without tracks still is. The rules of a fixed requirement
// are tested on it, so that they are seen not to have changed.
export const still = {...world, meta: {...world.meta, moving_targets: false}, pirs: world.pirs.map(p => ({...p, parts: null}))};
// The same exercise with every requirement in one place: what watchfloor/tracks.py compiles when the switch of
// each requirement in two parts (MIXED[key]["on"]) is off, and nothing else is changed. (tests/test_parts.py holds
// that this is exactly that exercise.)
export const whole = {...world, pirs: world.pirs.map(p => ({...p, parts: null}))};

export function memoryStorage() {
  const rows = new Map();
  return {getItem: k => rows.get(k) ?? null, setItem: (k, v) => rows.set(k, String(v)), rows};
}
// A fresh watch on the fixture exercise with nothing decided yet.
export function newGame(storage = memoryStorage()) {
  forgetGames();
  return openGame(world, storage);
}
export function stillGame(storage = memoryStorage()) {
  forgetGames();
  return openGame(still, storage);
}
// A shot record as the sensor console writes it, for a look the rules have produced.
export function shotFrom(game, asset, pir, look, t, more = {}) {
  return game.addShot({id: game.nextId('IMG'), t, asset: asset.id, pir: pir.id, mode: look.mode, gsd: look.gsd, elevation: look.elevation, azimuth: look.azimuth,
    slantKm: look.slantKm, sun: look.sun, cloud: look.cloud ?? 0, cflos: look.cflos ?? 1, dark: !!look.dark, orbital: asset.kind === 'satellite', extent: pir.extent_m,
    crop: {zoom: 1, x: 0, y: 0, width: 1920, height: 1200}, fx: {dazzle: look.dazzle || 0, jam: look.jam || 0, ccd: !!look.ccd}, availableAt: t + (look.latency || 0),
    commercial: !!look.commercial, bumped: false, visible: 1, ...more});
}
