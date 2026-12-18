import {destination} from './geo.js';

export const DURATION = 86400;
// The playback speeds, in seconds of the watch for each second of the wall clock. Every speed control offers
// these and no other; the fastest is the limit of the clock in either direction.
export const RATES = [1, 10, 50, 100, 1000];
export const MAX_RATE = RATES.at(-1), DEFAULT_RATE = 1;
// A speed kept by an earlier build (30, 120, 600 or 3600 times) is brought to the nearest of these by
// ratio, keeping its direction: 30 becomes 50, 120 becomes 100, 600 and 3600 become 1000. Anything that is
// not a speed at all becomes the default.
export function nearestRate(rate) {
  const speed = Math.abs(Number(rate));
  if (!Number.isFinite(speed) || !speed) return DEFAULT_RATE;
  let best = RATES[0];
  for (const r of RATES) if (Math.abs(Math.log(speed / r)) < Math.abs(Math.log(speed / best)) - 1e-9) best = r;
  return rate < 0 ? -best : best;
}
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
// Sorted cue and event streams can contain simultaneous arrivals.
// With includeEqual, return the first item at or after the requested time.
// The default skips all events through t and gives the visible event count.
export function eventIndex(stream, t, includeEqual = false) {
  let lo = 0, hi = stream.length;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    const at = stream[mid].t;
    if (at < t || (!includeEqual && at === t)) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

export function clockText(t) {
  const v = Math.floor(clamp(Number(t) || 0, 0, DURATION));
  return [Math.floor(v / 3600), Math.floor(v / 60) % 60, v % 60].map(x => String(x).padStart(2, '0')).join(':');
}
export function countdownText(seconds) {
  const remaining = Math.ceil(seconds);
  const text = clockText(remaining);
  return remaining >= 3600 ? text : text.slice(3);
}

// Play resumes the chosen direction except at the start of the watch.
// Explicit rewind and the automatic end-of-day pause are unchanged.
export function togglePlayback(clock) {
  if (clock.playing) return clock.pause();
  if (clock.t === 0 && clock.rate < 0) clock.setRate(-clock.rate);
  clock.play();
}

// All views edit the same transport. Changing speed keeps both the direction
// and play state, including for an older save with a nonstandard rate.
export function adjustPlayback(clock, action) {
  if (action === 'toggle') return togglePlayback(clock);
  if (RATES.includes(action)) return clock.setRate(Math.sign(clock.rate) * action);
  const speed = Math.abs(clock.rate);
  const next = action === 'faster' ? RATES.find(n => n > speed) :
    action === 'slower' ? RATES.filter(n => n < speed).at(-1) : undefined;
  if (next != null) clock.setRate(Math.sign(clock.rate) * next);
}

// Use the same tolerance for the clock label and the controls that edit history.
export function isReplaying(t, latest) {
  return t < latest - .01;
}

export function playbackStatus(clock, latest, duration = DURATION) {
  if (clock.playing && clock.rate < 0) return 'REWINDING';
  if (clock.t >= duration) return 'EXERCISE COMPLETE';
  if (isReplaying(clock.t, latest)) return clock.playing ? 'REPLAY' : 'REPLAY · PAUSED';
  return clock.playing ? 'LIVE PLAYBACK' : 'PAUSED';
}

export function returnToLatest(clock, latest) {
  clock.pause();
  clock.setRate(Math.abs(clock.rate));
  clock.seek(Math.max(clock.t, latest));
}

export function makeClock(duration = DURATION) {
  let t = 0, rate = 1, playing = false, last = null;
  let startFrame, startTime;
  const atEnd = () => rate > 0 ? t >= duration : t <= 0;
  return {
    get t() { return t; }, get rate() { return rate; }, get playing() { return playing; },
    seek(value) {
      const seconds = Number(value);
      if (!Number.isFinite(seconds)) return t;
      const next = clamp(seconds, 0, duration);
      if (t !== next) { t = next; last = null; }
      return t;
    },
    setRate(value) {
      if (!Number.isFinite(value) || !value) return;
      const next = clamp(value, -MAX_RATE, MAX_RATE);
      if (rate !== next) { rate = next; last = null; }
    },
    play() { if (playing || atEnd()) return; playing = true; last = null; },
    pause() { playing = false; last = null; },
    tick(now) {
      if (!playing || !Number.isFinite(now) || (last != null && now <= last)) return t;
      // Anchor each continuous stretch of playback once. Summing rounded
      // frame deltas can leave a pass or even 24:00 one frame late.
      if (last == null) {
        startFrame = now;
        startTime = t;
      } else {
        const next = startTime + (now - startFrame) * rate / 1000;
        const second = Math.round(next);
        t = clamp(Math.abs(next - second) < 1e-9 ? second : next, 0, duration);
      }
      last = now;
      if (atEnd()) playing = false;
      return t;
    }
  };
}
export function positionAt(route, t) {
  if (!route?.length) return {lat: 0, lon: 0, alt: 0};
  if (t <= route[0].t) return {...route[0]};
  if (t >= route.at(-1).t) return {...route.at(-1)};
  let lo = 0, hi = route.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (route[m].t <= t) lo = m; else hi = m; }
  const a = route[lo], b = route[hi], fraction = (t - a.t) / (b.t - a.t);
  let end = b, f = fraction;
  if (a.arc) {
    // The leg joining an orbit may start with a straight approach.
    // Keep the sample cadence used by heading and replay unchanged.
    const {centre, radius, start, sweep, entry} = a.arc;
    if (!entry || f >= entry.fraction) {
      const along = entry ? (f - entry.fraction) / (1 - entry.fraction) : f;
      return {t, ...destination(centre, start + sweep*along, radius), alt:a.alt + (b.alt-a.alt)*f};
    }
    end = entry;
    f /= entry.fraction;
  }
  const rad = Math.PI / 180;
  const v = p => [Math.cos(p.lat * rad) * Math.cos(p.lon * rad), Math.cos(p.lat * rad) * Math.sin(p.lon * rad), Math.sin(p.lat * rad)];
  const av = v(a), bv = v(end), omega = Math.acos(clamp(av.reduce((s,x,i) => s + x * bv[i], 0), -1, 1));
  const so = Math.sin(omega);
  const p = omega < 1e-7 || Math.abs(so) < 1e-7 ? av.map((x,i) => x + (bv[i]-x)*f) : av.map((x,i) => (x * Math.sin((1-f)*omega) + bv[i]*Math.sin(f*omega)) / so);
  return {t, lat:Math.atan2(p[2],Math.hypot(p[0],p[1]))/rad, lon:Math.atan2(p[1],p[0])/rad, alt:(a.alt||0)+((b.alt||0)-(a.alt||0))*fraction};
}
export function eventsAt(events, t, {active = false} = {}) {
  return (events || []).filter(e => e.t <= t && (!active || e.end == null || t < e.end));
}
