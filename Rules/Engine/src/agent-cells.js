// The native player supplies a response at a live boundary. Rebuilding the
// watch, previewing an order, and reopening a save never require a provider.
import {PLAN_KEYS, pairAllowed} from './red-command.js';
import {whiteCases} from './white-cases.js';
import {dtg, roll} from './geo.js';

// The menus belong to a specific simulation revision. They are private to
// this module so ordinary board, feed and save requests cannot serialize them.
const menus = new WeakMap();
const sameMove = (move, row) => move.type === row.type && move.target === row.target &&
  move.provenance === row.provenance;

// Validate the complete set again on replay. A stale pair must never
// partially execute, even when its first order is still possible.
function allowed(moves, budget) {
  return moves.length > 0 && moves.length <= Math.min(2,budget) &&
    moves.every(Boolean) && (moves.length === 1 || pairAllowed(...moves));
}
export function redSelection(sim, log, t, legal, context) {
  const prior = log.agents?.find(row => row.role === 'red' && row.t === t);
  if (prior) {
    if (prior.source !== 'model') return;
    if (log.command !== 1) return legal.find(m => sameMove(m, prior));
    if (!context || !PLAN_KEYS.includes(prior.plan) || !Array.isArray(prior.orders)) return;
    const moves = prior.orders.map(o => o && legal.find(m => sameMove(m,o)));
    return allowed(moves,context.budget) ? moves : undefined;
  }
  // A change of contact while every resource is busy still refreshes
  // Red's picture. Save the provider budget until an alternative exists.
  if (log.command === 1 && legal.every(move => move.type === 'HOLD')) return;
  if (!menus.has(sim)) menus.set(sim, new Map());
  menus.get(sim).set(t, {options:legal,context});
  // Projections between live decisions use the local commander.
}

const whiteKinds = new Set(['pir_issued', 'white_event', 'aircraft_lost', 'aircraft_damaged', 'turned_away']);
const announce = e => e.t === 0 ? e.kind === 'inject' : whiteKinds.has(e.kind);
function plainMessage(value) {
  if (typeof value !== 'string' || /[<>{}\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/.test(value) ||
      /https?:\/\/|www\.|(?:api[_ -]?key|bearer|sk-[a-z0-9]{8})/i.test(value)) return '';
  const line = value.trim().replace(/\s+/g,' ');
  return line.length >= 12 && line.length <= 180 && /[a-z]/i.test(line) ? line : '';
}

export function applyWhiteMessages(sim, log) {
  if (log.command === 1) return;
  // Never let a summary replace a ruling or change its ID, time or severity.
  for (const row of log.agents || []) {
    if (row.role !== 'white') continue;
    const event = sim.events.find(e => e.t === row.t && e.id === row.event && announce(e));
    if (!event) continue;
    const line = row.source === 'model' && plainMessage(row.message);
    event.agent = line ? 'model' : 'scripted';
    if (line) event.detail = 'White Cell · ' + line + '\n' + event.detail;
  }
}

export function agentCounts(log, through) {
  const counts = {red:0, white:0, fallback:0};
  for (const row of log.agents || []) {
    if (row.t > through || (row.role !== 'red' && row.role !== 'white')) continue;
    if (row.source === 'model') counts[row.role]++;
    else counts.fallback++;
  }
  return counts;
}

// Only final review callers expose this field. A watch may have started
// offline or kept playing after the operator disconnected a provider.
export function redSource(log, t) {
  if (log?.command === 1) {
    const entry = log.agents?.find(r => r.role === 'red' && r.t === t);
    return entry?.source === 'model' ? 'Model' : entry ? 'Local fallback' : 'Local';
  }
  if (!log?.agents?.length) return '';
  const row = log.agents.find(r => r.role === 'red' && r.t === t);
  return row?.source === 'model' ? 'Model' : row ? 'Scripted fallback' : 'Scripted';
}

export function redReason(log, order, reason) {
  const source = redSource(log,order.t);
  if (order.trigger) return [source,'Plan '+order.plan,order.trigger,reason].filter(Boolean).join(' · ');
  return source ? source + ' · ' + reason : reason;
}

function opportunity(game, req) {
  const {t, high} = req;
  const {world, log, sim} = game;
  if (!Number.isFinite(t) || !Number.isFinite(high) || t < 0 || t > high || high > world.duration)
    throw new Error('Invalid exercise time.');
  // Only reviews with a legal order can trigger a request. No network work
  // takes place while looking ahead or navigating recorded history.
  const red = sim.red.find(r => r.t >= high && menus.get(sim)?.has(r.t));
  const command = log.command === 1;
  const white = command ? whiteCases(sim).find(e => e.t >= high) :
    sim.events.find(e => e.t >= high && !e.agent && announce(e));
  const next = Math.min(red?.t ?? world.duration, white?.t ?? world.duration);
  if (next === world.duration) return {next:-1};
  if (t !== next) return {next};
  if (red?.t === next && !(command && white?.t === next))
    return {next, role:'red', order:red, command, ...menus.get(sim).get(next)};
  return {next, role:'white', command, event:white};
}

function commandPrompt({order,options,context}) {
  const {trigger,plan,budget,active,recent,observations} = context;
  const choices = options.map(({type,target,rationale},i) => ({
    choice:'c'+(i+1), type, target, rationale,
    ...(budget > 1 && {pairs:options.flatMap((o,j) => pairAllowed(options[i],o) ? ['c'+(j+1)] : [])})
  }));
  return [
    'You control Red against a human in the fictional game Watchfloor. Preserve uncertainty about your side while the player tries to collect reliable evidence.',
    'Use the new observation and results of prior orders to maintain or revise the plan. Avoid repeating ineffective actions. When uncertain, consider scouting or holding in reserve.',
    'Use only the game choices below. Return exactly one JSON object like {"plan":"recon","orders":["c1"]}. Select one plan from plans and one choice. Only add a second choice from the first choice’s pairs list.',
    JSON.stringify({time:dtg(order.t),stage:order.estimate.stageName,trigger,plan,plans:PLAN_KEYS,
      observations,estimate:order.estimate.lines,active,recent,budget,options:choices})
  ].join('\n');
}

function casePrompt({t,title,kind,facts,options}) {
  return [
    'You are White, impartial adjudicator in the fictional Watchfloor game. Decide this case before the engine applies the outcome. Follow the standard in the facts. Neither side is your client.',
    'Choose exactly one option by id. Return just JSON {"ruling":"option id","reason":"one plain sentence of 12 to 180 characters supporting this ruling"}. Use only supplied facts. Do not invent numbers, conditions or intelligence.',
    JSON.stringify({time:dtg(t),kind,title,facts,options:options.map(({id,label})=>({id,label}))})
  ].join('\n');
}

function redPrompt(order, options) {
  // Only the estimate derived from the filtered Red observation snapshot
  // and its eligible order menu cross the boundary. No Blue plan or truth.
  const {stageName, intent, lines} = order.estimate;
  const state = {time:dtg(order.t), stage:stageName, intent, observations:lines,
    options:options.map(({type,target,rationale},i) => ({choice:'c'+(i+1), type, target, rationale}))};
  return [
    'You play Red in Watchfloor, a fictional strategy game. Select one listed game action consistent with your stage and observations.',
    'Use only the supplied options. Return exactly one JSON object such as {"choice":"c1"} with the selected choice ID. No other text.',
    JSON.stringify(state)
  ].join('\n');
}

function whiteFacts(world, event) {
  const facts = {time:dtg(event.t), title:event.title, ruling:event.detail};
  if (event.t === 0 || event.kind === 'pir_issued') {
    facts.issued = world.pirs.filter(p => p.issued <= event.t && (!event.t || p.id === event.pir))
      .map(({id, title, priority, question, deadline}) => ({id,title,priority,question,due:dtg(deadline)}));
  }
  return facts;
}

function whitePrompt(facts) {
  return [
    'You are the White Cell controller in the fictional game Watchfloor. Announce this issued event to the player in plain English.',
    'Use one concise sentence of 12 to 180 characters. Cover the main change or briefing priority. Do not answer intelligence questions, predict future events, give orders or add facts.',
    'Return exactly one JSON object {"message":"your announcement"} without markup or commentary. Use only these exercise facts.',
    JSON.stringify(facts)
  ].join('\n');
}

// Bind a reply to the exact view of this watch. If a command changed the
// menu or a request was already consumed, reject the stale response.
function ticket(world, slot) {
  const field = slot.command ? (slot.order ? 'command' : 'ruling') : (slot.order ? 'choice' : 'message');
  const prompt = slot.command ? (slot.order ? commandPrompt(slot) : casePrompt(slot.event)) :
    slot.order ? redPrompt(slot.order,slot.options) : whitePrompt(whiteFacts(world,slot.event));
  const stamp = roll(world.seed, prompt).toString(36).slice(2);
  return {id:[world.id,slot.role,slot.next,slot.event?.id || '',stamp].join('/'), prompt, field};
}

export function agentNext(game, req) {
  const slot = opportunity(game,req);
  const status = {next:slot.next, due:!!slot.role, counts:agentCounts(game.log,req.t)};
  return slot.role ? {...status, role:slot.role, ...ticket(game.world,slot)} : status;
}

function announcement(value, facts) {
  const line = plainMessage(value);
  if (!line) return '';
  // Keep unissued PIRs and invented times or quantities off the watch log.
  const known = JSON.stringify(facts).toUpperCase();
  if ((line.match(/\bPIR[- ]?\d+[a-z]?\b/gi) || []).some(id =>
    !known.includes(id.toUpperCase().replace(/^PIR[- ]?/, 'PIR-')))) return '';
  const numbers = new Set(known.match(/\d+/g));
  if ((line.match(/\d+/g) || []).some(n => !numbers.has(n))) return '';
  return line;
}

export function agentCommit(game, req) {
  const slot = opportunity(game,req);
  if (!slot.role || req.id !== ticket(game.world,slot).id)
    return {ok:false, why:'Agent opportunity expired.'};
  const row = {role:slot.role, t:slot.next, source:'scripted'};
  if (slot.command) {
    const answer = req.fallback ? null : req.decision;
    if (slot.role === 'red') {
      if (PLAN_KEYS.includes(answer?.plan) && Array.isArray(answer.orders) && answer.orders.length <= 2) {
        const selected = answer.orders.map(id => slot.options.find((m,i) => id === 'c'+(i+1)));
        if (allowed(selected,slot.context.budget)) {
          const orders = selected.map(({type,target,provenance}) => ({type,target,provenance}));
          Object.assign(row,{source:'model',plan:answer.plan,orders,...orders[0]});
        }
      }
    } else {
      row.event = slot.event.id;
      const option = slot.event.options.find(o => o.id === answer?.ruling);
      const message = option && announcement(answer.reason,{
        time:dtg(slot.next),title:slot.event.title,facts:slot.event.facts,option:option.label
      });
      if (message) Object.assign(row,{source:'model',ruling:option.id,message});
      else Object.assign(row,slot.event.fallback);
    }
  } else if (slot.role === 'red') {
    const move = !req.fallback && slot.options.find((m,i) => req.choice === 'c'+(i+1));
    if (move) {
      const {type,target,provenance} = move;
      Object.assign(row, {source:'model', type, target, provenance});
    }
  } else {
    row.event = slot.event.id;
    const message = !req.fallback && announcement(req.message,whiteFacts(game.world,slot.event));
    if (message) Object.assign(row, {source:'model', message});
  }
  // Only copy an engine-validated order or bounded plain text into the
  // decision log. Credentials, raw completions and prompts stay outside it.
  (game.log.agents ??= []).push(row);
  game.save();
  if (row.role === 'red' && row.source === 'model' &&
      !game.sim.red.some(r => r.t === row.t && (row.orders || [row]).every(o => r.moves.some(m => sameMove(m,o))))) {
    // A particular deployment may still fail the engine's movement checks.
    game.log.agents.pop();
    game.log.agents.push({role:row.role, t:row.t, source:'scripted'});
    game.save();
    return {source:'scripted'};
  }
  return {source:row.source};
}
