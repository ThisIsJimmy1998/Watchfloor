// A crew observation is an optional intelligence lead, separate from the
// commander's scored requirements. Only the sighting and report are public.
// The responder must find the aircraft again before it can identify it.
import {km, roll, dtg} from './geo.js';
import {bookInvestigation} from './blue-traffic.js';
import {scoutAt} from './red-sky.js';
import {cloudFraction} from './weather-field.js';

export function airCasesAt(sim, t) {
  const cases = new Map();
  for (const event of sim.events) {
    if (event.t > t) break;
    if (event.kind === 'air_contact') cases.set(event.contact, {sighting:event});
    else if (event.contact && cases.has(event.contact)) {
      const row = cases.get(event.contact);
      if (event.kind === 'air_report') row.sent = event;
      if (event.kind === 'air_dispatch') row.response = event;
      if (event.kind === 'air_result') row.result = event;
    }
  }
  return [...cases.values()].filter(row => row.sent || t < row.sighting.reportBy);
}

export function dispatchInvestigation(world, sim, sighting, scout, t, {say, at, removeScout}) {
  const {contact, asset} = sighting;
  const finish = (when, outcome, title, detail) =>
    say(when, 'air_result', 'J2 · ' + contact + ' · ' + title, detail,
      {contact, asset, outcome, severity:'moderate', side:'blue'});
  // The nearest open field gets the last known position, never the scout's route.
  let fighter, travel;
  for (const [base, field] of Object.entries(world.bases).sort((a,b) => km(a[1],sighting) - km(b[1],sighting))) {
    travel = 240 + Math.ceil(km(field, sighting) * 4);
    fighter = bookInvestigation(world, sim, base, t, contact, 2 * travel + 600);
    if (fighter) break;
  }
  if (!fighter) {
    finish(t, 'unavailable', 'No fighter available', 'J2 received the report. No Blue field could launch an investigation. No engagement.');
    return;
  }
  const name = fighter.callsign, base = world.bases[fighter.base].name;
  say(t, 'air_dispatch', 'J2 · ' + contact + ' · Fighter tasked',
    `${name} from ${base} will investigate. Takeoff expected at ${dtg(fighter.lift)}.`,
    {contact, asset, side:'blue'});
  const check = Math.ceil((fighter.lift + travel) / 60) * 60;
  if (check >= world.duration) {
    finish(world.duration, 'pending', 'Investigation incomplete', name + ' had no identification before the end of the watch.');
    return;
  }
  at(check, now => {
    const here = scoutAt(scout, now);
    if (!here || km(here, sighting) > 45) {
      finish(now, 'lost', 'Contact not found', `${name} searched the reported area. Contact lost. No engagement.`);
      return;
    }
    const clouds = world.weather ? cloudFraction(world.weather, here.lat, here.lon, now / 3600) : 0;
    const identified = roll(world.seed, 'identify:' + contact + ':' + now) < .95 - .45 * clouds;
    if (!identified) {
      finish(now, 'unconfirmed', 'Identification inconclusive', `${name} located an aircraft but could not confirm its identity. No engagement.`);
      return;
    }
    removeScout(scout, now);
    finish(now, 'engaged', 'OPFOR drone down', `${name} positively identified an OPFOR reconnaissance drone and shot it down. Earlier sightings may still reach OPFOR. ${name} is returning to ${base}.`);
  });
}
