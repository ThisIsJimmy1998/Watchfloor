// One local channel per field. Lines are picked from the aircraft actually
// present, never from a timer advancing independently of the watch.
import {km} from './src/geo.js';
import {fieldOf} from './src/blue-bases.js';
import {drawnBase} from './src/field-anchors.js';
import {flightAt, blueNear} from './src/blue-flight.js';
import {trafficAt} from './src/blue-traffic.js';
import {lines} from './radio-lines.js';


function onChannel(f, bases) {
  if (!f?.drawn || !bases?.[f.base] || f.phase === 'lost' || f.agl > 2400 || km(f, drawnBase(f.base)) > 22) return false;
  // Once handed off to departure, a climbing collector is no longer on
  // tower frequency, even if the base is still visible behind it.
  if (f.phase === 'climb') return f.t < f.movement?.lift + 34;
  return f.ground || f.phase === 'descent' || f.phase === 'final';
}

// A slow renderer can be several watch seconds behind. Sample the same
// routes and timetable directly at the radio clock, even when looking away.
export function atField(world, sim, source, t) {
  const flight = flightAt(world, sim, source, t);
  if (!onChannel(flight, world.bases)) return null;
  const base = flight.base;
  return {flight, view: {
    traffic: trafficAt(world, sim, t, base),
    blue: blueNear(world, sim, t, new Set([base]), 22)
  }};
}

export function transmissions(sight, bases, t = sight?.flight?.t) {
  const f = sight?.flight, base = f?.base;
  if (!onChannel(f, bases)) return [];
  const runway = fieldOf(base)?.runways[0];
  const visitors = (sight.view?.traffic || []).filter(a => a.base === base);
  const local = (sight.view?.blue || []).filter(a => a.id !== f.id && a.base === base && onChannel(a, bases));
  const aircraft = [f, ...local, ...visitors];
  const onRunway = a => ['lineup','roll','rollout'].includes(a.phase) ||
    (runway && a.ground && a.phase.startsWith('taxi') && Math.abs(a.v - runway.v) <= runway.width/2 + 15);
  const calls = [];
  for (const a of aircraft) {
    const m = a.movement;
    if (!m) continue;
    const id = a.radioId || a.id, crew = a.radioId ? a.type : a.id, rw = a.runway;
    // Each movement has its own identity. A queue remains a single hold
    // even as the preceding aircraft moves onto and off the runway.
    const movement = [base, a.id, m.release ?? m.roll ?? m.down].join('/');
    const key = event => movement + '/' + event;
    const alternate = a.sequence % 2 === 1;
    const add = (event, channel, from, until, priority, parts, replyTo) => {
      if (!(t >= from && t < until) || !parts.every(k => Object.hasOwn(lines,k))) return;
      calls.push({base, key: key(event), channel, parts, until, priority,
        replyTo: replyTo && key(replyTo), text: parts.map(k => lines[k][2]).join(' ')});
    };
    const tower = (event, from, until, word, replyTo) =>
      add(event, 'Tower', from, until, replyTo ? 1 : 0, [id,word], replyTo);
    const pilot = (event, from, until, replyTo) =>
      add(event, 'Pilot', from, until, replyTo ? 1 : 2, [id+'.pilot',crew+'.'+event], replyTo);
    const ground = (event, from, until, replyTo) =>
      add(event, 'Ground', from, until, 3, [id+'.ground',event], replyTo);

    if (a.phase === 'hold' && m.queued != null) {
      const traffic = aircraft.some(other => other !== a && other.runway === rw && onRunway(other));
      tower('hold', m.queued, Math.min(m.release, m.queued+12), traffic ? rw+'.wait' : 'hold');
      pilot('holding', m.queued, Math.min(m.release, m.queued+18), 'hold');
    } else if (['taxi','lineup','roll'].includes(a.phase) && m.roll != null) {
      if (a.phase === 'taxi') {
        if (a.radioId) {
          ground('monitor', m.taxi, Math.min(m.taxi+12, m.roll-11));
          pilot('ready', m.roll-17, m.roll-6);
        } else {
          tower('line', m.taxi, Math.min(m.roll-7, m.taxi+12), rw+'.line');
        }
      }
      tower('go', m.roll-5, m.roll+8, rw+(alternate ? '.depart' : '.go'));
    } else if (a.phase === 'climb') {
      tower('contact', m.lift+3, m.lift+26, alternate ? 'departure' : 'contact');
      pilot('air', m.lift+3, m.lift+34, 'contact');
    } else if (a.phase === 'descent' || a.phase === 'final') {
      if (a.agl > 300) {
        // Collectors may first come within radio range during the descent.
        const from = a.radioId ? m.approach : Math.max(m.approach, m.down-240);
        pilot('inbound', from, Math.min(from+30,m.down-78));
        tower('continue', from, Math.min(from+40,m.down-72), alternate ? 'approach' : 'continue', 'inbound');
      } else if (a.phase === 'final') {
        tower('land', m.down-72, m.down-22, rw+(alternate ? '.arrive' : '.land'));
      }
    } else if (a.phase === 'rollout') {
      tower('vacate', m.exit-18, m.exit, alternate ? 'exit' : 'vacate');
    } else if (a.phase === 'taxi-in' && !onRunway(a)) {
      // The first part of the taxi path still lies on the centreline.
      pilot('clear', m.exit, m.exit+40);
      ground('taxi', m.exit, m.exit+50, 'clear');
    }
  }
  return calls.sort((a,b) => a.priority-b.priority || a.until-b.until);
}

// Transient presentation state belongs to one live watch. The only channel
// input outside watch time is elapsed player time, used to space calls.
// Do not advance a watch, detect an intercept or write a log from here.
export function radioSession(world, game) {
  const heard = new Set();
  let current, next = 0, previous, station, tuned, warningUntil = 0;
  const silence = () => {
    current = null;
    next = warningUntil = 0;
  };
  function reset() {
    silence();
    previous = station = tuned = null;
  }
  const seconds = parts => .15 + parts.reduce((sum,k) => sum + lines[k][1]/4000, 0);
  function say(key, parts, caption, wall) {
    heard.add(key);
    current = key;
    const duration = seconds(parts);
    next = wall + duration + 1.35;
    return {call:{key, caption, duration, parts:parts.map(k=>lines[k].slice(0,2))}};
  }
  return ({asset, field, wall, rate, stop}, t) => {
    if (stop || !Number.isFinite(wall) || !(rate > 0)) {
      reset();
      return {stop:true};
    }
    const result = {};
    if (tuned !== asset || t < previous || t-previous > Math.max(12, rate*2)) {
      reset();
      result.stop = true;
    }
    previous = t;
    tuned = asset;
    const challenge = game.log.intercepts?.findLast(c => c.asset === asset &&
      c.t <= t && t < c.lossAt && !c.choice);
    if (challenge) {
      const key = ['warning',asset,challenge.t,challenge.patrol].join('/');
      if (!heard.has(key)) {
        // The existing challenge panel stays readable even when audio is off.
        warningUntil = wall+6;
        return say(key,['J20.warning'],'',wall);
      }
    }
    if (wall < warningUntil) return {};
    const source = field && world.assets.find(a => a.id === asset);
    const sight = source && atField(world,game.sim,source,t);
    if (!sight) {
      reset();
      return {stop:true};
    }
    if (station !== sight.flight.base) {
      silence();
      station = sight.flight.base;
      result.stop = true;
    }
    const calls = transmissions(sight,world.bases,t);
    if (current && !calls.some(c => c.key === current)) {
      silence();
      result.stop = true;
    }
    if (wall < next) return result;
    const call = calls.find(c => !heard.has(c.key) && (!c.replyTo || heard.has(c.replyTo)) &&
      t + seconds(c.parts)*rate < c.until);
    return call ? say(call.key,call.parts,call.channel+'  /  '+call.text,wall) : result;
  };
}
