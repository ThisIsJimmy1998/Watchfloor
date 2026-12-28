// The engine reconstructs each ruling from the state at the instant of the
// request. A speculative replay must never contact a provider or mutate a log.
import {dtg} from './geo.js';

const pending = new WeakMap();
const receipts = new WeakMap();
export function whiteCases(sim) {
  return (pending.get(sim) || []).slice().sort((a, b) => a.t - b.t);
}

const extensionId = (pir, t) => `extension-${pir}-${t}`;
export function whiteExtension(sim, pir, t) {
  return receipts.get(sim)?.get(extensionId(pir, t)) || null;
}

function resolve(sim, log, ticket, basis, fallback) {
  const prior = log.agents?.find(r => r.role === 'white' && r.t === ticket.t && r.event === ticket.id);
  if (!prior && ticket.options.length > 1) {
    if (!pending.has(sim)) pending.set(sim, []);
    pending.get(sim).push({...ticket, fallback});
  }
  // A saved reply designates one of these current options. Never read an
  // external deadline, target, effect, delay or probability from the reply.
  const chosen = prior && ['model','scripted'].includes(prior.source) && ticket.options.find(o => o.id === prior.ruling);
  const option = chosen || ticket.options.find(o => o.id === fallback.ruling);
  const reason = chosen && typeof prior.message === 'string' && !/[<>\x00-\x1f\x7f]/.test(prior.message)
    ? prior.message.trim().slice(0, 180) : '';
  return {option, ruling:option.id, label:option.label, source:chosen ? prior.source : 'scripted',
    caseId:ticket.id, reason:reason || (chosen ? basis : fallback.message), basis};
}

// Without a model, allow the shortest extension that could change the report.
// A delivery beyond the watch cannot justify time on its own.
function localExtension(facts, due, delivery, full, half) {
  const limited = half < full ? 'partial' : 'grant';
  if (delivery > due && delivery <= full)
    return {ruling:delivery > half ? 'grant' : limited, message:'The next delivery is after the current deadline and can still reach the watch.'};
  if (facts.aircraftAssigned && facts.restrictions.length)
    return {ruling:'grant', message:'A collector is committed while service restrictions are in effect.'};
  if (facts.aircraftAssigned)
    return {ruling:limited, message:'An assigned aircraft has time to return imagery for this report.'};
  if (facts.priorReports)
    return {ruling:'deny', message:'The watch already has a filing and no additional collection will arrive during the extension.'};
  if (facts.available || delivery <= due)
    return {ruling:limited, message:'Allow processing time for imagery available by the original deadline.'};
  if (facts.restrictions.length && facts.priority === 1)
    return {ruling:limited, message:'A priority one requirement is still open during a service disruption.'};
  return {ruling:'deny', message:'No aircraft is assigned and no imagery is available or expected within the extension.'};
}

// Only exercise facts already available at the ruling time. Written player
// justifications, worksheets, PIR answers, future events and Red plans stay local.
function conditions(sim, log, t, air) {
  const reported = new Set((log.reports || []).filter(r => r.t < t && r.action !== 'ESCALATE').map(r => r.pir));
  const open = sim.pirs.filter(p => !p.of && p.issued <= t && p.deadline > t && !reported.has(p.id));
  return {
    issuedOpen:open.map(p => ({pir:p.id, priority:p.priority, due:dtg(p.deadline)})),
    aircraftReady:[...air.values()].filter(a => a.phase === 'parked' && a.readyAt <= t).length,
    restrictions:sim.effects.filter(e => e.from <= t && t < e.until &&
      ['satDown','comms','baseClosed','nmc','closeDenied','ped'].includes(e.kind)).map(e => ({kind:e.kind, until:dtg(e.until)})),
  };
}

export function ruleExtension(world, sim, log, t, pir, air) {
  const targets = new Set(sim.pirs.filter(p => p.id === pir.id || p.of === pir.id).map(p => p.id));
  const shots = (log.shots || []).filter(s => s.t <= t && targets.has(s.pir) && !s.bumped);
  const available = shots.filter(s => s.availableAt <= t).length;
  const expected = shots.filter(s => s.availableAt > t).map(s => s.availableAt);
  const facts = {...conditions(sim, log, t, air), pir:pir.id, priority:pir.priority,
    deadline:dtg(pir.deadline), available, pending:expected.length,
    nextDelivery:expected.length ? dtg(Math.min(...expected)) : null,
    aircraftAssigned:[...air.values()].filter(a => targets.has(a.pir?.id) &&
      ['queued','transit','station','holding','hold'].includes(a.phase)).length,
    priorReports:(log.reports || []).filter(r => r.pir === pir.id && r.t < t && r.action !== 'ESCALATE').length,
    standard:'Weigh priority, collection effort, service disruptions and whether more time can secure a useful report. Never award time beyond the watch.'};
  const basis = `Priority ${pir.priority} · imagery available ${available} · awaiting delivery ${expected.length} · aircraft assigned ${facts.aircraftAssigned}`;
  const extra = world.meta.extension_hours * 3600;
  const full = Math.min(world.duration, pir.deadline + extra);
  const half = pir.deadline + extra / 2;
  const options = [{id:'grant', label:'Extension granted', deadline:full}];
  if (half < full) options.push({id:'partial', label:'Partial extension granted', deadline:half});
  options.push({id:'deny', label:'Extension denied', deadline:pir.deadline});
  for (const o of options) o.label += ' · LTIOV ' + dtg(o.deadline);
  const id = extensionId(pir.id,t);
  const fallback = localExtension(facts,pir.deadline,Math.min(...expected),full,half);
  const decision = resolve(sim, log, {id, t, kind:'extension', title:pir.id + ' extension request', facts, options}, basis, fallback);
  const {ruling, label, reason, source} = decision;
  if (!receipts.has(sim)) receipts.set(sim, new Map());
  receipts.get(sim).set(id, {ruling, label, reason, source, deadline:decision.option.deadline});
  return decision;
}

function localInject(ev, facts, options, deferUntil) {
  const eff = ev.effect;
  const disruption = eff.asset_down || eff.base_closed || eff.comms_down || eff.close_denied || (eff.latency && !eff.latency.vendor_pick);
  if (deferUntil && disruption) {
    if (facts.restrictions.length >= 2)
      return {ruling:'defer',message:'Multiple restrictions are active. Delay this disruption to limit their overlap.'};
    if ((eff.base_closed || eff.asset_down?.kind === 'air') && facts.aircraftReady <= 1)
      return {ruling:'defer',message:'There is no spare aircraft ready to absorb another disruption.'};
    if (eff.asset_down?.kind === 'sat' && facts.restrictions.some(e=>e.kind==='satDown'))
      return {ruling:'defer',message:'Another satellite is unavailable. Stagger the loss of coverage.'};
  }
  // Prefer the seeded order when two choices put equal pressure on the watch.
  const pick = cost => options.reduce((best,o) => cost(o) < cost(best) ? o : best);
  if (eff.base_closed)
    return {ruling:pick(o=>o.ready).id, message:'Use the eligible airfield with the fewest ready aircraft affected.'};
  if (eff.asset_down?.kind === 'air')
    return {ruling:pick(o=>-o.ready).id, message:'Apply the ground abort where the most aircraft are ready.'};
  if (eff.partner_report || 'deadline_shift' in eff) {
    const chosen = eff.partner_report ? pick(o=>o.priority) : pick(o=>-o.due);
    return {ruling:chosen.id,message:eff.partner_report
      ? 'Assign the partner report to the highest priority eligible requirement.'
      : 'Advance the brief with the most time remaining to collect.'};
  }
  return {ruling:options[0].id,message:disruption
    ? 'The scheduled disruption can proceed within the current coverage limits.'
    : 'Apply support now so the watch can use it before reporting.'};
}

export function ruleInject(world, sim, log, t, ev, air, candidates, eligible, deferUntil) {
  const facts = {...conditions(sim, log, t, air), category:ev.kind, durationMinutes:ev.duration/60,
    standard:'Apply exercise conditions impartially. Avoid stacking disruptions that remove all viable ways to respond. Defer only if current conditions warrant it.'};
  if (ev.shift) facts.advanceDeadlineMinutes = ev.shift / 60;
  if (ev.delay) facts.deliveryDelayMinutes = ev.delay / 60;
  if (ev.effect.comms_down) facts.channel = ev.effect.comms_down;
  const options = [];
  // Keep each option tied to its original slot, even if another asset
  // becomes unavailable. An ineligible slot can never be selected.
  candidates.forEach((target,i) => {
    if (!eligible(target)) return;
    const label = world.bases[target]?.name || world.sectors[target]?.name ||
      world.satellites.find(s => s.id === target)?.name || air.get(target)?.asset.name || target;
    const option = {id:'apply'+(i+1), label:target ? 'Apply to '+label : 'Apply now', target};
    if (ev.effect.base_closed || ev.effect.asset_down?.kind === 'air') {
      const home = air.get(target)?.asset.home.id || target;
      option.ready = [...air.values()].filter(a=>a.asset.home.id===home && a.phase==='parked' && a.readyAt<=t).length;
      option.label += ' · '+option.ready+' aircraft ready at base';
    }
    if (ev.effect.partner_report || 'deadline_shift' in ev.effect) {
      const pir = sim.pirs.find(p=>p.id===target);
      option.priority = pir.priority;
      option.due = pir.deadline;
      option.label += ' · Priority '+pir.priority+' · LTIOV '+dtg(pir.deadline);
    }
    options.push(option);
  });
  if (!options.length) return null;
  const fallback = localInject(ev,facts,options,deferUntil);
  if (deferUntil) options.push({id:'defer', label:'Defer once until '+dtg(deferUntil), deferUntil});
  const basis = `${facts.issuedOpen.length} open requirements · ${facts.aircraftReady} aircraft ready · ${facts.restrictions.length} active restrictions`;
  return resolve(sim,log,{id:`inject-${ev.id || ev.key}-${t}`, t, kind:'inject', title:ev.title, facts, options}, basis, fallback);
}

export function rulingFields(decision) {
  const {source,caseId,ruling,reason,basis} = decision;
  return {agent:source,caseId,ruling,reason,basis};
}
export function rulingText(decision) {
  const source = decision.source === 'model' ? 'White Cell · model' : 'White Cell · local';
  const reason = decision.reason !== decision.basis ? decision.reason+'\n' : '';
  return '\n'+source+' · '+reason+decision.basis;
}
