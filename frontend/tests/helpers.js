// Shared by the rule tests: the bundled seed 42 exercise and a decision log kept in memory.
import {readFileSync} from 'node:fs';
import {openGame, forgetGames} from '../src/game.js';

export const world = JSON.parse(readFileSync(new URL('./fixtures/world-42.json', import.meta.url), 'utf8'));

export function memoryStorage() {
  const rows = new Map();
  return {getItem: k => rows.get(k) ?? null, setItem: (k, v) => rows.set(k, String(v)), rows};
}
// A fresh watch on the fixture exercise with nothing decided yet.
export function newGame(storage = memoryStorage()) {
  forgetGames();
  return openGame(world, storage);
}
// A shot record as the sensor console writes it, for a look the rules have produced.
export function shotFrom(game, asset, pir, look, t, more = {}) {
  return game.addShot({id: game.nextId('IMG'), t, asset: asset.id, pir: pir.id, mode: look.mode, gsd: look.gsd, elevation: look.elevation, azimuth: look.azimuth,
    slantKm: look.slantKm, sun: look.sun, cloud: look.cloud ?? 0, cflos: look.cflos ?? 1, dark: !!look.dark, orbital: asset.kind === 'satellite', extent: pir.extent_m,
    crop: {zoom: 1, x: 0, y: 0, width: 1920, height: 1200}, fx: {dazzle: look.dazzle || 0, jam: look.jam || 0, ccd: !!look.ccd}, availableAt: t + (look.latency || 0),
    commercial: !!look.commercial, bumped: false, visible: 1, ...more});
}
