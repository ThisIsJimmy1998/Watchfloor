// Computed risk: what an aircraft on station or a satellite pass is exposed to. A port of the
// turn trainer's risk.py. Nothing here is a ruling: these are the probabilities, each with the
// factors that produced it, so a notice can show its arithmetic and the player can check it.
import {km, lookAngles, pct} from './geo.js';

export const ORBIT_RADIUS_KM = 35;
const EDGE_LOSS = .6, ALERT_STEP = .08, READINESS_CAP = .95;
const OFF_AXIS_DEG = 25, MASK_FULL_EL = 35;
// a laser reaches a satellite only above this elevation from the site
export const MASK_MIN_EL = 15;
const unit = v => Math.max(0, Math.min(1, v));
const round = (v, n = 4) => Math.round(v * 10 ** n) / 10 ** n;

// How ready a battery is to fire: its standing readiness, raised a step by each alert it has had
// (earlier ISR flights over its sector, reconnaissance of the airfield a sortie came from). A
// battery that moved forward for the period is already as ready as it will be.
export function readinessOf(system, alerts = 0) {
  return Math.min(READINESS_CAP, (system.readiness ?? .7) + ALERT_STEP * alerts * (system.event ? 0 : 1));
}

export function combine(ps) {
  let q = 1;
  for (const p of ps) q *= 1 - unit(p);
  return 1 - q;
}

// Engagement risk for one aircraft orbiting at `station`. For each air-defence system in reach,
// p = readiness x willingness x share of the orbit in the envelope x pk x range factor x susceptibility;
// the systems combine as independent shots.
export function engagement(systems, station, willingness, susceptibility = 1, alerts = 0) {
  const parts = [];
  for (const s of systems) {
    const d = km(station, s), range = s.range_km;
    const geometry = unit((range - d + ORBIT_RADIUS_KM) / (2 * ORBIT_RADIUS_KM));
    if (geometry <= 0) continue;
    const readiness = readinessOf(s, alerts);
    const rangeFactor = 1 - EDGE_LOSS * Math.min(1, d / range) ** 2, pk = s.pk ?? .7;
    const p = readiness * willingness * geometry * pk * rangeFactor * susceptibility;
    parts.push({id: s.id, name: s.name, kind: s.kind || 'sam', p: round(p), readiness: round(readiness, 2),
      willingness: round(willingness, 2), geometry: round(geometry, 2), pk, rangeFactor: round(rangeFactor, 2),
      susceptibility, distanceKm: Math.round(d), rangeKm: Math.round(range), event: !!s.event});
  }
  parts.sort((a, b) => b.p - a.p);
  return {p: round(Math.min(.97, combine(parts.map(x => x.p)))), parts};
}

export function explainEngagement(e) {
  if (!e.parts.length) return 'outside every air-defence envelope';
  const bits = e.parts.map(x => `${x.name} ${pct(x.p)} (ready ${x.readiness.toFixed(2)} × fire ${x.willingness.toFixed(2)} × in-envelope ` +
    `${x.geometry.toFixed(2)} × pk ${x.pk.toFixed(2)} × range ${x.rangeFactor.toFixed(2)}` +
    (x.susceptibility !== 1 ? ` × aircraft ${x.susceptibility.toFixed(2)}` : '') + ')');
  return bits.join('; ') + (e.parts.length > 1 ? `; combined 1 − Π(1 − p) = ${pct(e.p)}` : '');
}

// Risk taken on arrival and risk added by each further hour on station. A six-hour orbit carries
// the whole period figure the trainer quotes; half of it is taken crossing into the envelope.
export const ingressRisk = p => 1 - (1 - p) ** .5;
export const hourlyRisk = p => 1 - (1 - p) ** (1 / 12);

// Chance that a ground laser spoils one optical pass. A laser reaches a sensor only while the
// satellite is above the site's horizon mask, and the effect falls off steeply away from the
// sensor's line of sight.
export function dazzle(sites, target, sub) {
  const parts = [];
  for (const s of sites) {
    if (s.kind !== 'asat_laser') continue;
    const elevation = lookAngles(s, sub).elevation;
    const a = lookAngles(target, sub), b = lookAngles(s, sub);
    // angle at the satellite between the target and the site
    const ground = km(target, s);
    const cos = (a.slantKm ** 2 + b.slantKm ** 2 - (2 * 6371.0088 * Math.sin(ground / 6371.0088 / 2)) ** 2) / (2 * a.slantKm * b.slantKm);
    const offAxis = Math.acos(Math.max(-1, Math.min(1, cos))) * 180 / Math.PI;
    const mask = unit((elevation - MASK_MIN_EL) / (MASK_FULL_EL - MASK_MIN_EL));
    const falloff = Math.exp(-((offAxis / OFF_AXIS_DEG) ** 2));
    const p = (s.risk ?? .3) * mask * falloff;
    if (p >= .005) parts.push({id: s.id, name: s.name, p: round(p), siteP: s.risk ?? .3, elevation: round(elevation, 1),
      mask: round(mask, 2), offAxis: round(offAxis, 1), falloff: round(falloff, 3), distanceKm: Math.round(ground)});
  }
  parts.sort((a, b) => b.p - a.p);
  return {p: round(combine(parts.map(x => x.p))), parts};
}

export function explainDazzle(d) {
  if (!d.parts.length) return 'no laser site has the satellite in view near its line of sight';
  return d.parts.map(x => `${x.name} ${pct(x.p)} (site ${x.siteP.toFixed(2)} × horizon mask ${x.mask.toFixed(2)} at ` +
    `${Math.round(x.elevation)}° × off-axis ${x.falloff.toFixed(2)} at ${Math.round(x.offAxis)}°)`).join('; ');
}

// Chance that ground jammers spoil one radar image: a jammer has to be near the scene.
export function jam(sites, target) {
  const parts = [];
  for (const s of sites) {
    if (s.kind !== 'asat_jammer') continue;
    const d = km(s, target), reach = s.reach_km || 400;
    const falloff = Math.exp(-((d / reach) ** 2)), p = (s.risk ?? .2) * falloff;
    if (p >= .01) parts.push({id: s.id, name: s.name, p: round(p), siteP: s.risk ?? .2, distanceKm: Math.round(d),
      reachKm: Math.round(reach), falloff: round(falloff, 3)});
  }
  parts.sort((a, b) => b.p - a.p);
  return {p: round(combine(parts.map(x => x.p))), parts};
}

export function explainJam(d) {
  if (!d.parts.length) return 'no jamming site is close enough to the scene';
  return d.parts.map(x => `${x.name} ${pct(x.p)} (site ${x.siteP.toFixed(2)} × distance ${x.falloff.toFixed(2)} at ` +
    `${x.distanceKm} km of ${x.reachKm} km reach)`).join('; ');
}

export function pctChange(before, after) {
  const b = Math.round(before * 100), a = Math.round(after * 100);
  if (b === a) return `unchanged at ${a}%`;
  if (b <= 0) return `from 0% to ${a}%`;
  const rel = Math.round((after - before) / before * 100);
  return `from ${b}% to ${a}% (${rel > 0 ? 'increased' : 'reduced'} by ${Math.abs(rel)}%)`;
}
