// Native projections of the watch alerts in 4242bba frontend/src/main.js.
// Event keys and precedence must stay identical across saves and replays.
import {aircraftAt, crewAt, holdAt, pirAt, requirementState, satelliteStatus} from './src/game.js';
import {accessList} from './src/sensors.js';
import {eventIndex} from './src/timeline.js';
import {requirementId} from './src/tracks.js';
import {dtg} from './src/geo.js';

// Change presentation only. Original event titles are part of saved cue keys.
export function eventTitle(event) {
  return event.kind === 'inject' && event.title.endsWith(' to the decision')
    ? 'J2 · Reporting status' : event.title;
}

// These predicates and time boundaries come from the original workflow.js.
function reportLate({latest, pir}) {
  if (!latest) return false;
  if (latest.action === 'WITHHOLD') return latest.t > pir.deadline;
  return latest.delivery.status === 'delivered' && latest.delivery.at > pir.deadline;
}

export function needsReport(state) {
  return state.status === 'open' || state.status === 'not delivered' ||
    (state.status === 'in transit' && reportLate(state));
}

function crewNoticeActions(kind, at) {
  if (!at || at.lost || at.damaged) return ['requirement'];
  if (kind === 'on_station') return ['operate'];
  if (kind === 'contact') return ['operate','requirement'];
  if (kind === 'crew_search') return ['watch','hold'];
  return ['task','requirement'];
}

function crewNoticeActive(sim, event, t) {
  const {asset, pir, kind} = event;
  const at = aircraftAt(sim,asset,t);
  if (!at || at.lost || at.damaged) return false;
  if (!['on_station','contact','crew_search','search_suspended','search_covered'].includes(kind)) return true;
  if (at.phase !== 'station' || at.pir !== pir || t >= pirAt(sim,pir,t).deadline) return false;
  if (kind === 'contact') return holdAt(sim,asset,t)?.pir === pir;
  const crew = crewAt(sim,asset,t);
  if (kind === 'search_suspended') return crew?.state === 'waiting';
  if (kind === 'crew_search' || kind === 'search_covered') return ['search','examine'].includes(crew?.state);
  return true;
}

function planningEvents(game, cues) {
  const times = new Set();
  for (const c of cues) {
    times.add(c.t);
    times.add(c.pass?.end);
    times.add(c.event?.end);
    times.add(c.event?.reportBy);
  }
  for (const p of game.sim.pirs) {
    times.add(p.issued);
    times.add(p.baseDeadline);
    for (const change of p.changes) {
      times.add(change.t);
      times.add(change.deadline);
    }
  }
  for (const r of game.log.reports) {
    times.add(r.t);
    times.add(r.delivery?.at);
  }
  for (const shot of game.log.shots) times.add(shot.t);
  return [...times].filter(Number.isFinite).sort((a,b) => a-b).map(t => ({t}));
}

export function watchCues(w, game) {
  const S = {game, raised:new Set(), alert:null};
  const sim = () => game.sim;
  const asked = id => requirementId(sim().pirs.find(p => p.id === id)) || id;
  function cueList() {
    if (S.cues && S.cuesRevision === S.game.revision && S.cuesShots === S.game.log.shots.length && S.cuesReports === S.game.log.reports.length) return S.cues;
    const list = [];
    for (const e of sim().events) {
      if (['on_station', 'aircraft_lost', 'aircraft_damaged', 'turned_away', 'fuel', 'sat_interrupted', 'comms_down', 'airspace_closed', 'threat', 'counter_recon', 'air_contact', 'air_dispatch', 'air_result', 'white_event', 'tip', 'locating', 'metoc', 'inject',
        'crew_search', 'contact', 'contact_lost', 'contact_released', 'search_exhausted', 'search_suspended', 'search_covered'].includes(e.kind) && e.t > 0)
        list.push({t: e.t, kind: 'event', event: e});
      if (e.kind === 'pir_issued' && e.t > 0) list.push({t: e.t, kind: 'pir', pir: e.pir, event: e});
    }
    for (const pir of sim().pirs) {
      for (const pass of accessList(w, pir, pir.issued, w.duration)) list.push({t: pass.start, kind: 'pass', pass, pir: pir.id});
      if (!pir.of) for (const c of [{t: pir.baseDeadline}, ...pir.changes.map(x => ({t: x.deadline}))]) if (c.t - 3600 > pir.issued) list.push({t: c.t - 3600, kind: 'ltiov', pir: pir.id});
    }
    for (const s of S.game.log.shots) if (!s.bumped && s.availableAt > s.t) list.push({t: s.availableAt, kind: 'delivery', shot: s.id, pir: s.pir});
    const rank = {pir: 0, event: 1, ltiov: 2, pass: 3, delivery: 4};
    for (const c of list) c.key = [c.kind, c.t, c.pir || '', c.pass?.sat || '', c.event ? c.event.kind + (c.event.asset || '') + c.event.title : '', c.shot || ''].join(':');
    S.planTimes = planningEvents(S.game, list);
    S.cuesReports = S.game.log.reports.length;
    S.cuesRevision = S.game.revision;
    S.cues = list.sort((a, b) => a.t - b.t || rank[a.kind] - rank[b.kind]); S.cuesShots = S.game.log.shots.length;
    return S.cues;
  }

  function holds(cue, hold) {
    const t = cue.t;
    if (cue.kind === 'pass') {
      if (hold.passes === 'off') return false;
      const pir = pirAt(sim(), cue.pir, t), sat = w.satellites.find(s => s.id === cue.pass.sat);
      if (!pir || t >= pir.deadline || (hold.passes === 'p1' && pir.priority !== 1)) return false;
      if (cue.pass.dark || satelliteStatus(w, sim(), sat, t).down) return false;
      return needsReport(requirementState(w, S.game, asked(pir.id), t));
    }
    if (cue.kind === 'ltiov') { const pir = pirAt(sim(), cue.pir, t); return Math.abs(pir.deadline - 3600 - t) < 1 && needsReport(requirementState(w, S.game, pir.id, t)); }
    // (a crew that holds a contact matching the report calls the analyst as a satellite reaching a target does: always)
    return hold.events || cue.kind === 'pir' || ['contact','air_contact','air_result'].includes(cue.event?.kind);
  }

  function senderOf(cue) {
    const kind = cue.event?.kind, crew = w.briefing?.speakers || [];
    const role = kind === 'air_result' || kind === 'air_dispatch' ? /\bJ2\b/ : kind === 'metoc' || kind === 'white_event' ? /white cell|metoc/i
      : cue.kind === 'pass' || cue.kind === 'delivery' || cue.event?.side === 'blue' ? /collection/i : /\bJ2\b/;
    const who = crew.find(c => role.test(c.role));
    return who ? `${who.name} · ${who.role.split(' · ')[0]}` : null;
  }

  // Actions are identifiers consumed by Unreal. No callbacks or UI state cross
  // the JSContext boundary. Use the actual frame time to evaluate crew status.
  function describe(c, now) {
    const {t, pass, event:e, pir, shot} = c;
    if (c.kind === 'pass') {
      const sat = w.satellites.find(s => s.id === pass.sat);
      const target = pirAt(sim(),pir,t);
      return {tone:'blue', title:`${sat.name} in access · ${pir}`,
        detail:`${pass.mode} · ${Math.round(pass.end-pass.start)} s · max elevation ${Math.round(pass.maxElevation)}° at ${dtg(pass.tca).slice(3)}\n${target.title}. Best GSD at maximum elevation.`,
        until:pass.end, pass, actions:['operate']};
    }
    if (c.kind === 'pir') return {tone:'amber',title:e.title,detail:e.detail,actions:['requirement']};
    if (c.kind === 'ltiov') {
      const state = requirementState(w,game,pir,t);
      const {latest} = state;
      const message = !latest ? 'No report filed.' : reportLate(state)
        ? `${latest.id} will arrive after the deadline. Try a faster channel.`
        : `${latest.id} did not go out. Try another channel.`;
      return {tone:'amber',title:`${pir} · LTIOV ${dtg(state.pir.deadline)}`,detail:message+'\n'+state.pir.question,
        due:pir, until:state.pir.deadline, filing:latest?.id, actions:['report','requirement']};
    }
    if (c.kind === 'delivery') return {tone:'blue',title:shot+' delivered',
      detail:`Commercial imagery, ${pir}, in the library.`,actions:['exploit']};
    const result = {title:eventTitle(e),detail:e.detail,tone:'blue',actions:[]};
    if (e.kind === 'air_contact') {
      if (!game.log.airReports?.some(r => r.contact === e.contact && r.t <= now))
        result.actions.push('reportAirContact');
      return {...result,until:e.reportBy};
    }
    if (e.kind === 'air_result' || e.kind === 'air_dispatch') return {...result,actions:['reviewAirCase']};
    result.tone = e.severity === 'critical' ? 'red' : e.side === 'blue' ? 'blue' : e.severity === 'major' ? 'amber' : 'white';
    if (['on_station','contact','crew_search','search_exhausted','contact_lost','contact_released','search_suspended','search_covered'].includes(e.kind)) {
      result.actions = crewNoticeActions(e.kind,aircraftAt(sim(),e.asset,now));
      if (result.actions[0] !== 'requirement') result.crew = e;
    } else if (['threat','airspace_closed','comms_down','sat_interrupted','metoc'].includes(e.kind))
      result.actions.push('threat');
    else if (e.pir) result.actions.push('requirement');
    return result;
  }

  function raise(c, now) {
    S.raised.add(c.key);
    S.alert = {key:c.key,t:c.t,kind:c.kind,eventKind:c.event?.kind,from:senderOf(c),
      asset:c.pass?.sat || c.event?.asset,pir:c.pir || c.event?.pir,shot:c.shot,
      contact:c.event?.contact,...describe(c,now)};
  }

  function active(t) {
    const a = S.alert;
    if (!a || (a.until && t >= a.until) || t < a.t) return null;
    if (a.due) {
      const st = requirementState(w,game,a.due,t);
      if (st.pir.deadline !== a.until || st.latest?.id !== a.filing || !needsReport(st)) return null;
    }
    if (a.crew && !crewNoticeActive(sim(),a.crew,t)) return null;
    const {crew,...view} = a;
    // A held notice may already be open when White's response arrives.
    // Re-read the matching event even at a paused, unchanged timestamp.
    if (game.log.agents?.length && a.eventKind) {
      const current = cueList().find(c => c.key === a.key);
      if (!current && game.log.command === 1) return null;
      if (current?.event?.agent) view.detail = current.event.detail;
    }
    return view;
  }

  // An inclusive lower bound keeps distinct cues at the same instant available
  // after Next event. Simultaneous manual cues are presented in rank order.
  function status(t) {
    const cues = cueList();
    let i = eventIndex(cues,t,true);
    while (i < cues.length && S.raised.has(cues[i].key)) i++;
    const cue = active(t);
    if (!cue) S.alert = null;
    return {cue,nextCue:cues[i]?.t ?? w.duration,nextPlan:S.planTimes[eventIndex(S.planTimes,t)]?.t ?? w.duration};
  }

  function choose({mode,t,from=t,high=from,hold={},saved={},limit}) {
    const options = {passes:'all',events:true,...hold};
    const cues = cueList();
    if (mode === 'restore') {
      S.raised = new Set(Array.isArray(saved.raised) ? saved.raised : []);
      S.alert = null;
      const c = saved.alert && cues.find(x => x.key === saved.alert);
      if (c && holds(c,options)) raise(c,t);
    } else if (mode === 'dismiss') {
      S.alert = null;
    } else if (mode === 'manual') {
      const c = cues.find(x => x.t >= high && !S.raised.has(x.key) && holds(x,options));
      t = c ? c.t : w.duration;
      // A model decision may change the next eligible cue. Do not mark it
      // raised before that decision, even when both occur at the same time.
      if (Number.isFinite(limit) && limit >= high && limit < w.duration && limit <= t) {
        S.alert = null;
        return {t:limit, deferred:true, ...status(limit)};
      }
      if (c) raise(c,t);
      else S.alert = null;
    } else if (mode === 'auto') {
      // A fast frame can cross several alerts. Surface the first result,
      // otherwise the last aircraft contact, otherwise the earliest cue.
      if (t > from && t > high) {
        let chosen;
        for (let i = eventIndex(cues,from,true); i < cues.length && cues[i].t <= t; i++) {
          const c = cues[i];
          // Wait for the live decision. The next tick includes this instant again.
          if (Number.isFinite(limit) && limit >= high && c.t >= limit) break;
          if (S.raised.has(c.key) || !holds(c,options)) continue;
          if (!chosen || c.event?.kind === 'air_contact') chosen = c;
          if (c.event?.kind === 'air_result') { chosen = c; break; }
        }
        if (chosen) raise(chosen,t);
      }
    } else throw new Error('Unknown cue selection mode.');
    return {t,...status(t)};
  }

  function snapshot(high) {
    return {raised:cueList().filter(c => c.t >= high-1 && S.raised.has(c.key)).map(c => c.key),
      alert:S.alert?.key ?? null};
  }
  return {choose,status,snapshot};
}
