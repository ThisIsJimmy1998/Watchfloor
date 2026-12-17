// One local channel per field. Lines are picked from the aircraft actually
// present, never from a timer advancing independently of the watch.
import {km} from './geo.js';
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
  return f?.drawn && f.phase !== 'lost' && bases?.[f.base] && f.agl <= 2400 && km(f, bases[f.base]) <= 22;
}

export function transmissions(sight, bases) {
  const f = sight?.flight, base = f?.base;
  if (!onChannel(f, bases)) return [];
  const calls = [];
  const add = (a, channel, ...parts) => {
    if (parts.every(k => Object.hasOwn(lines, k))) calls.push({
      base, key: [a.id, ...parts].join('/'), channel, parts, text: parts.map(k => lines[k][2]).join(' ')
    });
  };
  const visitors = (sight.view?.traffic || []).filter(a => a.base === base);
  for (const a of [f, ...visitors]) {
    const key = a === f ? a.id : a.type, rw = a.runway, tower = word => add(a, 'Tower', key, word);
    const crew = word => add(a, 'Pilot', key + '.' + word);
    switch (a.phase) {
      case 'hold':
        if (a.rules === 'queued') {
          tower(visitors.some(v => ['lineup','roll','rollout'].includes(v.phase)) ? rw + '.wait' : 'hold');
          crew('holding');
        }
        break;
      case 'taxi':
        if (a === f && a.rules === 'transit') tower(rw + '.line');
        else {
          add(a, 'Ground', 'monitor');
          if (a !== f) crew('ready');
        }
        break;
      case 'lineup': case 'roll': tower(rw + '.go'); break;
      case 'climb': tower('contact'); crew('air'); break;
      case 'descent': crew('inbound'); tower('continue'); break;
      case 'final':
        if (a.agl > 300) { crew('inbound'); tower('continue'); }
        else tower(rw + '.land');
        break;
      case 'rollout': tower('vacate'); break;
      case 'taxi-in': crew('clear'); add(a, 'Ground', 'taxi'); break;
    }
  }
  if (visitors.some(a => a.phase === 'taxi' && /^F/.test(a.type))) {
    add(f, 'Ground', 'patrol'); add(f, 'Operations', 'readback');
  }
  return calls;
}

// The bank contains independent small MP3s. Decode only the phrases used,
// retaining a few seconds of audio instead of the whole programme as PCM.
export function createRadio(encoded, storage, sound) {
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
  function stop() {
    if (roaring) roar(null);
    roaring = false; warningUntil = 0;
    generation++;
    for (const source of sources) source.stop();
    sources.clear(); active = null; checking = false;
    if (caption) caption.hidden = true;
  }
  function reset() {
    stop(); heard.clear(); previous = station = null; next = 0;
  }
  function play(buffer, start, level) {
    const source = ctx.createBufferSource();
    source.buffer = buffer; source.connect(level); source.start(start);
    sources.add(source); source.onended = () => sources.delete(source);
  }
  async function say(call, status) {
    const id = ++generation;
    const now = performance.now();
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
      const clips = await Promise.all(call.parts.map(clip));
      if (generation !== id || ctx.state !== 'running') return;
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
      next = performance.now() + 1000 * (duration + 1.35);
    } catch { if (generation === id) status?.('Voice playback unavailable. Radio captions still work.'); }
  }
  function update(sight, bases, clock) {
    if (checking || performance.now() < warningUntil) return;
    const base = sight?.flight?.base, t = clock.t;
    if (base && (station !== base || t < previous || t - previous > Math.max(12, clock.rate * 2))) reset();
    station = base; previous = t;
    const pass = settings.jets && ctx?.state === 'running' && clock.playing && !document.hidden && departureSound(sight);
    if (pass) {
      roar ??= jetEngine(ctx); roar(pass,settings.jets);
      roaring = true;
    } else if (roaring) { roar(null); roaring = false; }
    if (!base || !clock.playing || clock.rate <= 0 || document.hidden || (!settings.radio && !settings.captions)) {
      if (active) stop();
      return;
    }
    const now = performance.now();
    if (now >= next - 650 && caption) caption.hidden = true;
    const calls = transmissions(sight, bases);
    if (!calls.length) {
      if (active && !onChannel(sight.flight, bases)) reset();
      return;
    }
    if (now < next) return;
    // At high rates sample the live channel. Never queue calls missed in fast forward.
    for (const [k, at] of heard) if (t - at > 900) heard.delete(k);
    const call = calls.find(c => !heard.has(c.key));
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
    if (!value) stop();
    else await unlock();
    if (gain) gain.gain.setTargetAtTime(settings.radio / 100, ctx.currentTime, .015);
  }
  return {
    settings, set, update, stop, reset,
    attach(node) { reset(); caption = node; if (node) void unlock().catch(() => {}); },
    warning() {
      stop(); warningUntil = performance.now() + 6000;
      void say({text: lines['J20.warning'][2], parts:['J20.warning']}, () => {});
    },
    check(status) { stop(); checking = true; void say({text: lines['BASA.tower'][2], parts: ['BASA.tower']}, status); },
    destroy() { reset(); decoded.clear(); ctx?.close().catch(() => {}); }
  };
}
