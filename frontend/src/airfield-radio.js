// One local channel per field. Lines are picked from the aircraft actually
// present, never from a timer advancing independently of the watch.
import {km} from './geo.js';
import {fieldOf} from './blue-bases.js';
import {drawnBase} from './field-anchors.js';
import {flightAt, blueNear} from './blue-flight.js';
import {trafficAt} from './blue-traffic.js';
import {departureSound, jetEngine} from './jet-sound.js';
import {lines} from './radio-lines.js';

const KEY = 'watchfloor.audio.v1';
export function mixerSettings(storage) {
  let saved;
  try { saved = JSON.parse(storage?.getItem(KEY)); } catch { /* private browsing */ }
  const level = (value, fallback) => Number.isFinite(value) ? Math.max(0, Math.min(100, value)) : fallback;
  return {jets: level(saved?.jets, 55), radio: level(saved?.radio, 70), ambient: level(saved?.ambient, 0), captions: saved?.captions !== false};
}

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

// The bank contains independent small MP3s. Decode only the phrases used,
// retaining a few seconds of audio instead of the whole programme as PCM.
export function createRadio(encoded, storage, sound, wallTime = () => performance.now()) {
  const settings = mixerSettings(storage);
  let roar, roaring = false, warningUntil = 0;
  let ctx, gain, bytes, caption, active, generation = 0, next = 0, previous, station, checking = false;
  const decoded = new Map(), sources = new Set(), heard = new Map();

  async function unlock() {
    if (!settings.radio && !settings.jets) return;
    if (!ctx) {
      const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!Audio) throw new Error('No Web Audio');
      ctx = new Audio();
      gain = ctx.createGain();
      gain.gain.value = settings.radio / 100;
      gain.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') await ctx.resume();
  }
  function clip(key) {
    if (!decoded.has(key)) {
      const [at, size] = lines[key];
      bytes ??= Uint8Array.from(atob(encoded), c => c.charCodeAt(0));
      if (decoded.size >= 16) decoded.delete(decoded.keys().next().value);
      decoded.set(key, ctx.decodeAudioData(bytes.slice(at, at + size).buffer));
    }
    return decoded.get(key);
  }
  function silence() {
    next = 0; warningUntil = 0;
    generation++;
    // A callsign and its clearance are scheduled separately. Disconnect
    // even the clips whose scheduled start is still in the future.
    for (const source of sources) {
      source.disconnect();
      source.stop();
    }
    sources.clear(); active = null; checking = false;
    if (caption) caption.hidden = true;
  }
  function stop() {
    silence();
    if (roaring) roar(null);
    roaring = false;
  }
  function reset(restoreTime) {
    stop(); previous = station = null;
    // Changing feeds or hiding the window never rewinds a tower. Only
    // loading an earlier point in the watch can make future calls new.
    if (restoreTime != null) {
      for (const [key, t] of heard) if (t >= restoreTime) heard.delete(key);
    }
  }
  function play(buffer, start, level) {
    const source = ctx.createBufferSource();
    source.buffer = buffer; source.connect(level); source.start(start);
    sources.add(source); source.onended = () => sources.delete(source);
  }
  const listening = () => caption && caption.isConnected !== false && !document.hidden;
  async function say(call, status) {
    const id = ++generation;
    const now = wallTime();
    active = call;
    next = now + 4800;
    if (caption && settings.captions && !status) {
      caption.textContent = call.channel + '  /  ' + call.text;
      caption.hidden = false;
    }
    status?.(call.text);
    if (!settings.radio) return;
    try {
      await unlock();
      if (generation !== id) return;
      const clips = await Promise.all(call.parts.map(clip));
      if (generation !== id || ctx.state !== 'running' || (!status && !listening())) return;
      // A short burst as the squelch opens, a little hiss under the voice
      // and a clipped tail. The actual voices are already band-limited.
      const start = ctx.currentTime, duration = clips.reduce((s, b) => s + b.duration, 0) + .15;
      const staticBed = ctx.createBuffer(1, Math.ceil(duration * ctx.sampleRate), ctx.sampleRate);
      const samples = staticBed.getChannelData(0);
      for (let i = 0; i < samples.length; i++) {
        const edge = Math.min(i, samples.length - 1 - i) / ctx.sampleRate;
        samples[i] = (Math.random() * 2 - 1) * (.021 + .13 * Math.exp(-edge * 40));
      }
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass'; filter.frequency.value = 1800; filter.Q.value = .75;
      filter.connect(gain); play(staticBed, start, filter);
      let at = start + .055;
      for (const b of clips) { play(b, at, gain); at += b.duration - .04; }
      next = wallTime() + 1000 * (duration + 1.35);
    } catch { if (generation === id) status?.('Voice playback unavailable. Radio captions still work.'); }
  }
  function update(sight, bases, clock) {
    if (checking) return;
    if (!listening()) {
      if (active || roaring || station) reset();
      return;
    }
    if (wallTime() < warningUntil) return;
    if (!onChannel(sight?.flight, bases)) {
      if (active || roaring || station) reset();
      return;
    }
    const base = sight.flight.base, t = clock.t;
    if (station !== base || t < previous || t - previous > Math.max(12, clock.rate * 2)) reset();
    station = base; previous = t;
    const pass = settings.jets && ctx?.state === 'running' && clock.playing && departureSound(sight);
    if (pass) {
      roar ??= jetEngine(ctx); roar(pass,settings.jets);
      roaring = true;
    } else if (roaring) { roar(null); roaring = false; }
    if (!clock.playing || clock.rate <= 0 || (!settings.radio && !settings.captions)) {
      if (active) stop();
      return;
    }
    const now = wallTime();
    if (now >= next - 650 && caption) caption.hidden = true;
    const calls = transmissions(sight, bases, t);
    if (active && !calls.some(c => c.key === active.key)) silence();
    if (now < next) return;
    // Each line must fit the current flight phase at the selected speed.
    // The offline bank is fixed at 32 kbit/s. Missed calls are never queued.
    const call = calls.find(c => {
      if (heard.has(c.key) || (c.replyTo && !heard.has(c.replyTo))) return false;
      const seconds = .15 + c.parts.reduce((sum, k) => sum + lines[k][1] / 4000, 0);
      return t + seconds * clock.rate < c.until;
    });
    if (call) { heard.set(call.key, t); void say(call); }
  }
  async function set(key, value) {
    settings[key] = value;
    try { storage?.setItem(KEY, JSON.stringify(settings)); } catch { /* keep for this visit */ }
    if (key === 'captions') { if (caption && !value) caption.hidden = true; return; }
    if (key === 'ambient') { sound.level(value); await sound.enable(!!value); return; }
    if (key === 'jets') {
      if (!value) { roar?.(null); roaring = false; }
      if (value) await unlock();
      return;
    }
    if (!value) silence();
    else await unlock();
    if (gain) gain.gain.setTargetAtTime(settings.radio / 100, ctx.currentTime, .015);
  }
  return {
    settings, set, update, stop, reset,
    attach(node) { reset(); caption = node; if (node) void unlock().catch(() => {}); },
    warning() {
      stop(); warningUntil = wallTime() + 6000;
      void say({text: lines['J20.warning'][2], parts:['J20.warning']}, () => {});
    },
    check(status) { stop(); checking = true; void say({text: lines['BASA.tower'][2], parts: ['BASA.tower']}, status); },
    destroy() { reset(); heard.clear(); decoded.clear(); ctx?.close().catch(() => {}); }
  };
}
