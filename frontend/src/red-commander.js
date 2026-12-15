// The Red Cell's commander: a doctrinal model of how a PLA theatre commander would contest
// Blue's ISR. A port of the turn trainer's doctrine.py. It reads only the observation snapshot
// it is handed: public orbits, its own forces, what its radars and reconnaissance have seen.
// It never sees Blue's requirements, imagery or reports.
const LINE_OF = {};

function stageOf(doctrine, turn, maxTurn = 4) {
  const stages = doctrine.stages;
  if (turn <= 1) return stages[0];
  return turn <= Math.max(2, Math.floor((maxTurn + 1) / 2)) ? stages[1] : stages[2];
}

export function estimate(doctrine, snap) {
  const obs = snap.observations, st = stageOf(doctrine, snap.turn, snap.max_turn);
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
  const lines = [];
  if (main.length) lines.push(`Main effort to protect: sector(s) ${main.join(', ')}.` + (other.length ? ` Lesser activity in ${other.join(', ')}.` : ''));
  if (Object.keys(detections).length) lines.push('Adversary ISR aircraft were detected over ' +
    Object.entries(detections).sort().map(([s, n]) => `${s} (${n} time${n > 1 ? 's' : ''})`).join(', ') + '.');
  for (const o of recon) lines.push(`Reconnaissance of ${o.name}: ${(o.ready || []).join(', ') || 'nothing'} ready to fly; ` +
    `within reach of sector(s) ${(o.reach || []).join(', ') || 'none'}.`);
  const seen = sorted(new Set(of('comms_observed').map(o => o.channel)));
  if (seen.length) lines.push(`His reports have been observed moving on: ${seen.join(', ')}.`);
  const passes = of('public_pass').length;
  if (passes) lines.push(`${passes} satellite pass(es) over the area this period are predictable from public orbits.`);
  return {stage: st.key, stageName: st.name, intent: st.intent, mainEffort: main, otherActivity: other, detections, threatened, lines};
}

function candidates(doctrine, snap) {
  const {observations: obs, turn} = snap, est = estimate(doctrine, snap), st = stageOf(doctrine, turn, snap.max_turn);
  const main = new Set(est.mainEffort), lesser = new Set(est.otherActivity), det = est.detections;
  const wt = (s, hi = 1, mid = .7, lo = .45) => main.has(s) ? hi : lesser.has(s) ? mid : lo;
  const own = Object.fromEntries(obs.filter(o => o.kind === 'own_sector').map(o => [o.sector, o]));
  const act = Object.fromEntries(obs.filter(o => o.kind === 'own_activity').map(o => [o.sector, o]));
  const hist = obs.filter(o => o.kind === 'own_history');
  const last = (type, target) => Math.max(-9, ...hist.filter(o => o.action === type && o.target === target).map(o => o.turn_used));
  const final = turn >= (snap.max_turn ?? 4), out = [];
  function add(type, target, provenance, score, why) {
    const mv = doctrine.moves[type];
    if (!mv || score <= 0) return;
    const family = mv.family === 'posture' ? st.posture : st[mv.family];
    if (doctrine.delayed.includes(type) && final) return;    // a move that takes effect next period is wasted in the last
    const repeat = last(type, target) === turn - 1 ? .55 : 1;   // the adversary has adapted to last period's measure
    out.push({type, target, provenance, score: Math.round(score * family * repeat * 1000) / 1000, principle: mv.principle,
      rationale: doctrine.principles[mv.principle].title.split(':')[0] + ': ' + why});
  }
  for (const o of obs) {
    if (o.kind === 'public_pass') {
      const s = o.sector, eo = (o.sensor || 'EO') === 'EO', w = wt(s), nat = o.national ? 1.15 : 1;
      if (eo && own[s]) add('DECEPTION', s, (act[s] || own[s]).obs_id, .95 * w,
        `an optical satellite (${o.asset}) passes over sector ${s} at ${o.time || 'a known time'}; cover the activity there`);
      if (!eo) add('DOWNLINK_DEGRADATION', o.asset, o.obs_id, .8 * w * nat,
        `radar sees through camouflage, so delay what ${o.asset} collects over sector ${s}`);
      add('SAT_INTERRUPTION', o.asset, o.obs_id, .7 * w * nat, `${o.asset} is a key sensor node over sector ${s}; take it out of the system`);
    } else if (o.kind === 'aircraft_detection') {
      const s = o.sector, w = wt(s, 1, .8, .6) * (1 + .2 * ((det[s] || 1) - 1));
      add('AIRBORNE_DENIAL', s, o.obs_id, .9 * w, `ISR aircraft have worked sector ${s}; close the airspace over it`);
      add('FIGHTER_CAP', s, o.obs_id, .75 * w, `his aircraft return to sector ${s}; have a patrol waiting next period`);
      if (own[s] && (det[s] || 0) >= 2) add('SAM_REDEPLOY', s, o.obs_id, .95 * w, `repeated ISR flights over sector ${s}; bring a second battery forward`);
    } else if (o.kind === 'own_activity') {
      const s = o.sector;
      if (!own[s]) {
        add('SURFACE_PICKET', s, o.obs_id, .8, `the activity in sector ${s} has no air defence of its own; station a destroyer there`);
        add('FIGHTER_CAP', s, o.obs_id, .55, `cover the undefended activity in sector ${s} with a patrol`);
      }
    } else if (o.kind === 'base_recon') {
      for (const s of o.reach || []) if ((o.ready || []).length) add('FIGHTER_CAP', s, o.obs_id, .85 * (main.has(s) ? 1 : .5),
        `reconnaissance shows ${o.ready.length} aircraft ready at ${o.name}, within reach of sector ${s}`);
    } else if (o.kind === 'known_airfield') {
      add('UAS_RECON', o.base, o.obs_id, last('UAS_RECON', o.base) < 0 ? .9 : .5, `watch the flight line at ${o.name} to learn what will fly next`);
    } else if (o.kind === 'comms_observed') {
      add('COMMS_DISRUPTION', o.channel, o.obs_id, 1, `his reports move on ${o.channel}; cut the link and the report does not arrive`);
    } else if (o.kind === 'known_infrastructure') {
      add('COMMS_DISRUPTION', o.channel, o.obs_id, .5, `${o.channel} is fixed infrastructure and his first choice for reporting`);
    }
  }
  for (const s of est.threatened.filter(s => own[s]).sort()) add('AIRBORNE_DENIAL', s, own[s].obs_id, .5 * (main.has(s) ? 1 : .6),
    `aircraft seen readying within reach of sector ${s}`);
  return out;
}

// The rule-based commander: the best move on each line of effort first (protect the main effort,
// break the flow of information, counter-reconnaissance), then the next best within budget;
// one move per target and at most two of a kind.
export function decide(doctrine, snap) {
  if (!Object.keys(LINE_OF).length) for (const [k, v] of Object.entries(doctrine.lines)) for (const m of v.moves) LINE_OF[m] = k;
  const order = (a, b) => b.score - a.score || (a.type < b.type ? -1 : a.type > b.type ? 1 : 0) ||
    (String(a.target) < String(b.target) ? -1 : String(a.target) > String(b.target) ? 1 : 0);
  const cands = candidates(doctrine, snap).sort(order);
  const picked = [], kinds = {};
  const take = c => {
    if (picked.some(p => p.target === c.target) || (kinds[c.type] || 0) >= 2) return false;
    kinds[c.type] = (kinds[c.type] || 0) + 1;
    picked.push({type: c.type, target: c.target, provenance: c.provenance, rationale: c.rationale, principle: c.principle,
      line: LINE_OF[c.type], score: c.score});
    return true;
  };
  const tops = Object.keys(doctrine.lines).map(line => cands.find(c => LINE_OF[c.type] === line)).filter(Boolean);
  for (const c of tops.sort(order)) if (picked.length < snap.budget) take(c);
  for (const c of cands) { if (picked.length >= snap.budget) break; take(c); }
  return picked;
}
