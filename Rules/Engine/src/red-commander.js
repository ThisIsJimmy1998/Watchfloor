// The Red Cell's commander: a doctrinal model of how a PLA theatre commander would contest
// Blue's ISR. It began as a port of the turn trainer's doctrine.py and keeps its stages, lines of
// effort and moves. It reads only the observation snapshot it is handed: public orbits, its own
// forces and weather, what its radars and reconnaissance have seen. It never sees Blue's
// imagery, reports or tasking.
//
// The watch has no turns. There the commander looks at the picture every half hour or so and is
// handed a snapshot in time form: `t` (seconds into the watch), `stage` (the stage he is in, which
// he reaches at an hour of his own), `end` (when the adversary's commander decides), `tempo` (his
// reaction times and restraints, the exercise's meta.red), `capacity` (how many measures he can
// have in force or in preparation at once) and `budget` (how many he may order at this look). His
// measures still running are `own_measure` observations; what he has done is `own_history` with
// the time of each. The trainer's form of the snapshot (`turn`, `max_turn`, a budget of moves for
// the turn) is still read, and by the same rules, so the two can be held against each other.
//
// Two things make one exercise's commander differ from the next. The snapshot describes each
// satellite pass as a threat (how sharp, how clear, which site could act against it), so the
// weather, the day's orbits and the activity under way all move the choice. And each exercise
// draws a commander with a disposition: one line of effort he favours and one he neglects.
import {roll} from './geo.js';

const LINE_OF = {};
// Blinding is the business of the second stage: a dazzled optical pass is worth more to the
// commander then than the stage's general caution about hard measures allows.
const DAZZLE_STAGE = {shape: 1, blind: 1.6, deny: 1};
// Each interruption already ordered makes the next a larger step up the ladder.
const ESCALATION = .8;
// Below this chance of a clear line of sight, cloud is hiding the target from an optical pass.
const HIDDEN = .25;
// What a measure against a camera is still worth when the collector also carries an imaging radar. Nets and a
// laser deal with the camera and leave the radar, which can still say that something is there and roughly what
// by its size and layout, but cannot classify it or support a target: most of the worth is kept, not all.
const RADAR_ALSO = .75;
// What a collector carries, as the observation states it. The trainer's snapshots name one `sensor`.
const camera = o => o.camera ?? (o.sensor || 'EO') === 'EO';
const radar = o => o.radar ?? (o.sensor || 'EO') !== 'EO';
// One satellite and one reporting channel at a time: he wants the picture late and thin, not a
// headquarters gone silent, which would be read as the opening of something larger.
const LIMIT = {SAT_INTERRUPTION: 1, COMMS_DISRUPTION: 1};
const HOUR = 3600;
// A measure is not ordered unless it could be in force this long before the adversary's commander decides.
const WORTH_ORDERING = HOUR;
const DISPOSITION = {
  information: 'attacks the links: satellites, downlinks and reporting channels',
  protect: 'hides the main effort: camouflage and closed airspace',
  counter_recon: 'pushes his defences forward: patrols, batteries and reconnaissance of your airfields',
};

// The commander this exercise drew: the line of effort he favours and the one he neglects.
export function disposition(doctrine, seed) {
  const lines = Object.keys(doctrine.lines).sort();
  if (seed == null || lines.length < 2) return {favours: null, neglects: null, weight: () => 1, text: ''};
  const favours = lines[Math.floor(roll(seed, 'red:disposition') * lines.length) % lines.length];
  const rest = lines.filter(l => l !== favours);
  const neglects = rest[Math.floor(roll(seed, 'red:neglect') * rest.length) % rest.length];
  return {favours, neglects, weight: line => line === favours ? 1.14 : line === neglects ? .9 : 1,
    text: `This commander ${DISPOSITION[favours] || 'favours ' + doctrine.lines[favours].name.toLowerCase()}.`};
}

function stageOf(doctrine, snap) {
  const stages = doctrine.stages, {turn, max_turn: maxTurn = 4} = snap;
  if (snap.stage) return stages.find(s => s.key === snap.stage) || stages[0];
  if (turn <= 1) return stages[0];
  return turn <= Math.max(2, Math.floor((maxTurn + 1) / 2)) ? stages[1] : stages[2];
}
// The snapshot is in time form when it says what time it is.
const timed = snap => snap.t != null;

export function estimate(doctrine, snap) {
  const obs = snap.observations, st = stageOf(doctrine, snap);
  const of = k => obs.filter(o => o.kind === k);
  const acts = of('own_activity');
  const sorted = set => [...set].sort();
  let main = sorted(new Set(acts.filter(o => o.sensitivity === 'high').map(o => o.sector)));
  if (!main.length) main = sorted(new Set(acts.map(o => o.sector)));
  const other = sorted(new Set(acts.map(o => o.sector).filter(s => !main.includes(s))));
  const detections = {};
  for (const o of of('aircraft_detection')) detections[o.sector] = (detections[o.sector] || 0) + 1;
  const recon = of('base_recon');
  const threatened = sorted(new Set(recon.flatMap(o => o.reach || [])));
  const lines = [], idle = sorted(new Set(acts.filter(o => o.active === false).map(o => o.sector)));
  if (main.length) lines.push(`Main effort to protect: sector(s) ${main.join(', ')}.` + (other.length ? ` Lesser activity in ${other.join(', ')}.` : '') +
    (idle.length ? ` Nothing under way in ${idle.join(', ')} at present.` : ''));
  if (Object.keys(detections).length) lines.push('Adversary ISR aircraft were detected over ' +
    Object.entries(detections).sort().map(([s, n]) => `${s} (${n} time${n > 1 ? 's' : ''})`).join(', ') + '.');
  const forecast = of('anticipated_activity');
  for (const p of forecast.slice(0,2)) lines.push(`Red expects activity in sector ${p.sector} with ${Math.round(100*p.confidence)}% confidence from ${p.sources.join(' and ')} reports.`);
  for (const o of recon) if (o.seen != null) {
    lines.push(`${o.source} saw ${o.seen} aircraft on the ground at ${o.name}. Their tasking and readiness are unknown.`);
  } else lines.push(`Reconnaissance of ${o.name}: ${(o.ready || []).join(', ') || 'nothing'} ready to fly; ` +
    `within reach of sector(s) ${(o.reach || []).join(', ') || 'none'}.`);
  const seen = sorted(new Set(of('comms_observed').map(o => o.channel)));
  if (seen.length) lines.push(`His reports have been observed moving on: ${seen.join(', ')}.`);
  const passes = of('public_pass');
  if (passes.length) lines.push(`${passes.length} satellite pass(es) over the area in the hours ahead are predictable from public orbits.`);
  // the pass that most threatens the main effort, as Red's own weather and the published sensor figures show it
  const worst = passes.filter(o => main.includes(o.sector) && o.threat != null).sort((a, b) => b.threat - a.threat || a.start - b.start)[0];
  if (worst) lines.push(`Greatest collection threat to the main effort: ${worst.asset} over sector ${worst.sector} at ${worst.time}` +
    ` (${worst.sensor === 'EO' ? `optical, about ${worst.gsd} m, ${Math.round(worst.clear * 100)}% chance of a clear line of sight` : `radar, about ${worst.gsd} m, unaffected by cloud`}).`);
  const late = sorted(new Set(passes.filter(o => o.useful != null && o.useful < .6).map(o => o.asset)));
  if (late.length) lines.push(`${late.join(', ')} pass${late.length > 1 ? '' : 'es'} too late for the imagery to be read and reported before the movements complete.`);
  const covered = passes.filter(o => camera(o) && !radar(o) && o.clear != null && o.clear < HIDDEN && main.includes(o.sector));
  if (covered.length) lines.push(`Cloud covers the main effort from ${[...new Set(covered.map(o => o.asset))].sort().join(', ')}; no measure is needed against those passes.`);
  const silent = sorted(new Set(of('link_silent').map(o => o.name || o.channel)));
  if (silent.length) lines.push(`His ${silent.join(' and ')} ${silent.length > 1 ? 'are' : 'is'} already silent. The other link is left up: ` +
    'a headquarters gone silent would be read as the opening of something larger.');
  const spent = of('own_history').filter(o => o.action === 'SAT_INTERRUPTION').length;
  if (spent) lines.push(`${spent} satellite${spent > 1 ? 's' : ''} already interrupted: a further interruption is a larger step, and is weighed as one.`);
  const running = of('own_measure');
  if (running.length) lines.push(`${running.length} measure${running.length > 1 ? 's' : ''} in force or in preparation` +
    (snap.capacity ? ` of the ${snap.capacity} his forces can sustain at once.` : '.'));
  const temper = disposition(doctrine, snap.seed);
  if (temper.text) lines.push(temper.text);
  return {stage: st.key, stageName: st.name, intent: st.intent, mainEffort: main, otherActivity: other, detections, threatened, lines,
    disposition: temper.favours, ...(forecast.length ? {forecast} : {})};
}

// Every move the commander considers at this look, each with its worth to him and his reason.
export function candidates(doctrine, snap) {
  if (!Object.keys(LINE_OF).length) for (const [k, v] of Object.entries(doctrine.lines)) for (const m of v.moves) LINE_OF[m] = k;
  const {observations: obs, turn} = snap, est = estimate(doctrine, snap), st = stageOf(doctrine, snap);
  const now = timed(snap), tempo = snap.tempo || {}, hours = name => (tempo[name] ?? 0) * HOUR;
  const main = new Set(est.mainEffort), lesser = new Set(est.otherActivity), det = est.detections;
  const likely = Object.fromEntries((est.forecast || []).map(p=>[p.sector,p.confidence]));
  const own = Object.fromEntries(obs.filter(o => o.kind === 'own_sector').map(o => [o.sector, o]));
  const act = Object.fromEntries(obs.filter(o => o.kind === 'own_activity').map(o => [o.sector, o]));
  // a sector where nothing is under way at present is worth little protection
  const wt = (s, hi = 1, mid = .7, lo = .45) => (main.has(s) ? hi : lesser.has(s) ? mid : lo) * (act[s]?.active === false ? .45 : 1);
  const temper = disposition(doctrine, snap.seed);
  const spent = obs.filter(o => o.kind === 'own_history' && o.action === 'SAT_INTERRUPTION').length;
  // with one link already silent he leaves the other alone
  const quiet = obs.some(o => o.kind === 'link_silent');
  const hist = obs.filter(o => o.kind === 'own_history');
  const used = (type, target) => hist.filter(o => o.action === type && o.target === target);
  const last = (type, target) => Math.max(-9, ...used(type, target).map(o => o.turn_used));
  const final = turn >= (snap.max_turn ?? 4), out = [];
  // Restraint, in the watch: one satellite interrupted in `interrupt_every` hours, and the channels left
  // alone for `channel_rest` hours after one of his outages ends.
  const interrupted = now && hist.some(o => o.action === 'SAT_INTERRUPTION' && snap.t - o.t_used < hours('interrupt_every'));
  const resting = now && hist.some(o => o.action === 'COMMS_DISRUPTION' && snap.t < (o.until ?? o.t_used) + hours('channel_rest'));
  function add(type, target, provenance, score, why) {
    const mv = doctrine.moves[type];
    if (!mv || score <= 0) return;
    const family = mv.family === 'posture' ? st.posture : st[mv.family];
    let repeat;
    if (now) {
      // A measure that could not be in force for an hour before the adversary's commander decides is wasted.
      const ready = (tempo.measures?.[type]?.ready?.[1] ?? 0) * HOUR;
      if (snap.end != null && snap.t + ready + WORTH_ORDERING > snap.end) return;
      // The watch supplies sailing times from current hull positions.
      // Even the earliest draw of the readiness window must be attainable.
      if (type === 'SURFACE_PICKET') {
        const hull = obs.find(o => o.kind === 'own_picket' && o.sector === target);
        const earliest = Math.round((tempo.measures?.[type]?.ready?.[0] ?? 0) * 60) * 60;
        if (hull && (hull.transit == null || hull.transit > earliest)) return;
      }
      if (type === 'SAT_INTERRUPTION' && interrupted) return;
      // Allow time to fly again after a restriction lifts. A new
      // cruiser or a patrol can cover the intervening watch.
      if (type === 'AIRBORNE_DENIAL' && obs.some(o=>o.source==='radar') &&
          used(type,target).some(o=>snap.t-o.until<hours('again'))) return;
      // the adversary has adapted to a measure used against the same target in the last few hours
      repeat = used(type, target).some(o => snap.t - (o.until ?? o.t_used) < hours('again')) ? .55 : 1;
    } else {
      if (doctrine.delayed.includes(type) && final) return;    // a move that takes effect next turn is wasted in the last
      repeat = last(type, target) === turn - 1 ? .55 : 1;      // the adversary has adapted to last turn's measure
    }
    // Between options of nearly equal worth the commander's own judgment decides. It is drawn from
    // the exercise seed, so one exercise always has the same commander. In the watch it is his judgment
    // for the stage he is in: it does not change from one look to the next.
    const judgment = snap.seed == null ? 1 : .92 + .16 * roll(snap.seed, `red:${now ? st.key : turn}:${type}:${target}`);
    out.push({type, target, provenance, score: Math.round(score * family * repeat * judgment * temper.weight(LINE_OF[type]) * 1000) / 1000, principle: mv.principle,
      rationale: doctrine.principles[mv.principle].title.split(':')[0] + ': ' + why});
  }
  for (const o of obs) {
    if (o.kind === 'public_pass') {
      // what the collector carries decides what will work against it: nets and a laser against a camera, a
      // delayed downlink against a radar; one that carried both would keep its radar whatever is done to its camera
      const s = o.sector, eo = camera(o), sar = radar(o), also = eo && sar ? RADAR_ALSO : 1, nat = o.national ? 1.15 : 1;
      // A pass is worth acting against in proportion to the threat it poses: how sharp the sensor is
      // at that geometry, whether cloud already hides the target, how often the satellite returns
      // in the hours ahead, and whether the adversary's aircraft have shown interest in the sector.
      const threat = o.threat ?? 1, again = 1 + .08 * Math.min(3, (o.passes || 1) - 1), watched = 1 + .1 * Math.min(2, det[s] || 0);
      const w = wt(s) * watched * (1 + .58 * (likely[s] || 0)), clear = o.clear ?? 1;
      // cloud that already hides the target does the work: no measure is spent on that pass
      if (eo && !sar && clear < HIDDEN) continue;
      if (eo && own[s] && clear >= HIDDEN) add('DECEPTION', s, (act[s] || own[s]).obs_id, .95 * w * (.55 + .45 * Math.min(1, threat)) * also,
        `an optical satellite (${o.asset}) passes over sector ${s} at ${o.time || 'a known time'}` +
        (o.clear != null ? ` with a ${Math.round(clear * 100)}% chance of a clear line of sight` : '') + '; cover the activity there' +
        (sar ? ', though its radar will still see through the cover' : ''));
      if (sar) add('DOWNLINK_DEGRADATION', o.asset, o.obs_id, .8 * w * nat * Math.min(1.1, threat) * again,
        `radar sees through camouflage, so delay what ${o.asset} collects over sector ${s}`);
      // Interrupting a satellite takes a site with the geometry to do it. Where the snapshot carries
      // no geometry (the trainer's form of it), any pass may be acted against.
      // The better the site's geometry, the surer the result; and each interruption already
      // ordered makes the next a larger step.
      const site = o.counter, can = o.threat == null || !!site;
      const sure = site ? .7 + .3 * Math.min(1, site.share ?? 1) : 1, step = ESCALATION ** spent;
      if (can && eo && clear >= HIDDEN) add('SAT_INTERRUPTION', o.asset, o.obs_id, .9 * w * nat * threat * again * sure * step * (DAZZLE_STAGE[st.key] ?? 1) * also,
        `${o.asset} has a sharp optical pass over sector ${s} at ${o.time || 'a known time'}` +
        (o.clear != null ? ` with a ${Math.round(clear * 100)}% chance of a clear line of sight` : '') + (site ? `, inside the reach of the ${site.name}` : '') + '; dazzle it' +
        (sar ? ', which leaves it its radar' : ''));
      else if (can) add('SAT_INTERRUPTION', o.asset, o.obs_id, .85 * w * nat * threat * again * sure * step,
        `${o.asset} is a key sensor node over sector ${s}` + (site ? `, within reach of the ${site.name}` : '') + '; take it out of the system');
    } else if (o.kind === 'aircraft_detection') {
      const s = o.sector, w = wt(s, 1, .8, .6) * (1 + .2 * ((det[s] || 1) - 1)) *
        (o.source ? .42 + .74 * (likely[s] || 0) : 1);
      // A glimpse from orbit cannot close an undefended region. Let
      // a patrol investigate it before imposing any restrictions.
      if (!o.source || (own[s] && o.source==='radar')) add('AIRBORNE_DENIAL', s, o.obs_id, .9 * w, `ISR aircraft have worked sector ${s}; close the airspace over it`);
      add('FIGHTER_CAP', s, o.obs_id, .75 * w, `his aircraft return to sector ${s}; have a patrol waiting`);
      if (own[s] && (!o.source || o.source==='radar') && ((det[s] || 0) >= 2 || (snap.command && o.repeated))) add('SAM_REDEPLOY', s, o.obs_id, .95 * w, `repeated ISR flights over sector ${s}; bring a second battery forward`);
      // Camouflage defeats a camera whatever carries it. An aircraft that carries only a radar is not photographing
      // anything, and nets do nothing against it; one that carries both loses its camera's reading and keeps what
      // a radar can tell. (An observation that does not say what the aircraft carries is read as a camera.)
      const lens = o.camera ?? !o.source, both = lens && !!o.radar;
      if (own[s] && act[s] && lens) add('DECEPTION', s, act[s].obs_id, .7 * w * (both ? RADAR_ALSO : 1),
        `his aircraft have been photographing sector ${s}; cover the activity there` + (both ? ', though the radar they also carry will see through the cover' : ''));
    } else if (o.kind === 'anticipated_activity') {
      const s = o.sector, basis = o.sources.join(' and ');
      const why = `${basis} reports suggest another flight near sector ${s} (${Math.round(100*o.confidence)}% confidence)`;
      if (o.confidence >= .17) add('FIGHTER_CAP',s,o.obs_id,1.28*o.confidence*wt(s,1,.89,.76),why);
      if (o.confidence >= .38) add('SURFACE_PICKET',s,o.obs_id,1.55*o.confidence*wt(s,1,.97,.92),
        why + '. Send a patrol ship to the sector');
    } else if (o.kind === 'own_activity') {
      const s = o.sector;
      if (snap.command && o.active) {
        add('DECEPTION',s,o.obs_id,.83*wt(s),'screen sensitive activity in sector '+s);
        if (own[s]) add('FIGHTER_CAP',s,o.obs_id,.6*wt(s),'maintain an air patrol over sector '+s);
      }
      if (!own[s]) {
        const live = (o.active === false ? .45 : 1) * (main.has(s) ? 1 : .85);
        add('SURFACE_PICKET', s, o.obs_id, .8 * live, `the activity in sector ${s} has no air defence of its own; station a destroyer there`);
        add('FIGHTER_CAP', s, o.obs_id, .55 * live, `cover the undefended activity in sector ${s} with a patrol`);
      }
    } else if (o.kind === 'base_recon') {
      if (o.seen != null) continue;  // a parked silhouette says nothing about readiness
      for (const s of o.reach || []) if ((o.ready || []).length) add('FIGHTER_CAP', s, o.obs_id, .85 * (main.has(s) ? 1 : .5),
        `reconnaissance shows ${o.ready.length} aircraft ready at ${o.name}, within reach of sector ${s}`);
    } else if (o.kind === 'known_airfield') {
      // the airfield nearest the main effort is the one whose sorties matter most
      add('UAS_RECON', o.base, o.obs_id, (used('UAS_RECON', o.base).length ? .5 : .9) * (o.nearness == null ? 1 : .82 + .18 * o.nearness),
        `watch the flight line at ${o.name} to learn what will fly next`);
    } else if (o.kind === 'comms_observed') {
      if (!quiet && !resting) add('COMMS_DISRUPTION', o.channel, o.obs_id, 1, `his reports move on ${o.channel}; cut the link and the report does not arrive`);
    } else if (o.kind === 'known_infrastructure') {
      if (!quiet && !resting) add('COMMS_DISRUPTION', o.channel, o.obs_id, .5, `${o.channel} is fixed infrastructure and his first choice for reporting`);
    }
  }
  for (const s of est.threatened.filter(s => own[s] && obs.some(o=>o.kind==='base_recon' && o.seen==null && o.reach?.includes(s))).sort()) add('AIRBORNE_DENIAL', s, own[s].obs_id, .5 * (main.has(s) ? 1 : .6),
    `aircraft seen readying within reach of sector ${s}`);
  return out;
}

// The rule-based commander: the best move on each line of effort first (protect the main effort,
// break the flow of information, counter-reconnaissance), then the next best within budget; at most
// two of a kind, and one satellite interruption and one reporting channel.
//
// In the trainer he decides once a turn: one move per target, up to the turn's budget. In the watch he
// orders at each look no more than `budget` measures (one), and none when `capacity` are already in
// force or in preparation. A line of effort that has a measure running has had its turn, so the line
// without one comes first. He does not order the measure he already has running against a target, nor a
// second measure for a target while the first is still being prepared.
export function decide(doctrine, snap, select) {
  const order = (a, b) => b.score - a.score || (a.type < b.type ? -1 : a.type > b.type ? 1 : 0) ||
    (String(a.target) < String(b.target) ? -1 : String(a.target) > String(b.target) ? 1 : 0);
  const running = timed(snap) ? snap.observations.filter(o => o.kind === 'own_measure') : [];
  if (timed(snap) && running.length >= (snap.capacity ?? Infinity)) return [];
  const open = c => !running.some(r => r.target === c.target && (r.action === c.type || r.state === 'preparing'));
  const cands = candidates(doctrine, snap).filter(open).sort(order);
  const picked = [], kinds = {};
  for (const r of running) kinds[r.action] = (kinds[r.action] || 0) + 1;
  const room = () => picked.length < Math.min(snap.budget, (snap.capacity ?? Infinity) - running.length);
  const take = c => {
    if (picked.some(p => p.target === c.target) || (kinds[c.type] || 0) >= (LIMIT[c.type] ?? 2)) return false;
    kinds[c.type] = (kinds[c.type] || 0) + 1;
    picked.push({type: c.type, target: c.target, provenance: c.provenance, rationale: c.rationale, principle: c.principle,
      line: LINE_OF[c.type], score: c.score});
    return true;
  };
  const served = new Set(running.map(r => LINE_OF[r.action]));
  const fits = c => (kinds[c.type] || 0) < (LIMIT[c.type] ?? 2);
  const tops = Object.keys(doctrine.lines).filter(line => !served.has(line))
    .map(line => cands.find(c => LINE_OF[c.type] === line && (!timed(snap) || fits(c)))).filter(Boolean);
  tops.sort(order);
  // A live watch has a single-order budget. Its optional selector receives
  // only moves that pass the same capacity, cooldown and target checks.
  // Keep the first supporting observation for each distinct move.
  if (select && timed(snap) && snap.budget === 1 && room()) {
    const seen = new Set(), legal = [];
    for (const c of [...tops, ...cands]) {
      const key = c.type + '/' + c.target;
      if (!fits(c) || seen.has(key)) continue;
      seen.add(key);
      legal.push(c);
    }
    const preferred = legal.length && select(legal);
    if (preferred && legal.includes(preferred) && take(preferred)) return picked;
  }
  for (const c of tops) if (room()) take(c);
  for (const c of cands) { if (!room()) break; take(c); }
  return picked;
}
