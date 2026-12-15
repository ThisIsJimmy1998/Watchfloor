export const DURATION = 86400;
export const RATES = [1, 30, 120, 600, 3600];
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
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
      const next = clamp(value, -3600, 3600);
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
  const a = route[lo], b = route[hi], f = (t - a.t) / (b.t - a.t);
  const rad = Math.PI / 180;
  const v = p => [Math.cos(p.lat * rad) * Math.cos(p.lon * rad), Math.cos(p.lat * rad) * Math.sin(p.lon * rad), Math.sin(p.lat * rad)];
  const av = v(a), bv = v(b), omega = Math.acos(clamp(av.reduce((s,x,i) => s + x * bv[i], 0), -1, 1));
  const so = Math.sin(omega);
  const p = omega < 1e-7 || Math.abs(so) < 1e-7 ? av.map((x,i) => x + (bv[i]-x)*f) : av.map((x,i) => (x * Math.sin((1-f)*omega) + bv[i]*Math.sin(f*omega)) / so);
  return {t, lat:Math.atan2(p[2],Math.hypot(p[0],p[1]))/rad, lon:Math.atan2(p[1],p[0])/rad, alt:(a.alt||0)+((b.alt||0)-(a.alt||0))*f};
}
export function eventsAt(events, t, {active = false} = {}) {
  return (events || []).filter(e => e.t <= t && (!active || e.end == null || t < e.end));
}
export function visiblePirs(pirs, t) { return (pirs || []).filter(p => (p.issued || 0) <= t); }
import {acceptsMode} from './photo-modes.js';
export function pirsAt(world,t) {
  const assets=[...(world.assets||[]),...(world.satellites||[])];
  return visiblePirs(world.pirs,t).map(p=>{
    const jobs=(world.collections||[]).filter(j=>j.pir===p.id&&j.t<=t);
    const delivered=jobs.filter(j=>j.completed_at<=t), pending=jobs.some(j=>j.completed_at>t);
    const accepted=p.evidence_requirements?.accepted_sensors||({EO:['EO'],SAR:['EO','SAR'],RF:['RF']}[p.preferred_sensor]||['EO','SAR','RF']);
    const required=p.evidence_requirements?.minimum_observations||1, threshold=p.evidence_requirements?.minimum_confidence??.6;
    const qualifying=delivered.filter(j=>acceptsMode(accepted,j.result.sensor??assets.find(a=>a.id===j.asset)?.sensor)&&j.result.confidence>=threshold).length;
    const status=qualifying>=required?'answered':t>=p.deadline?'expired':pending?'collecting':delivered.length?'partial':'active';
    let priority=p.priority;
    for(const event of world.events||[]){if(event.t>t)continue;for(const e of event.effects||[]){
      if(e.type!=='priority'||t<(e.start??event.t)||t>=(e.end??event.end??world.duration))continue;
      const target=e.target||{};if(target.asset||target.sensor||(target.pir&&target.pir!==p.id))continue;
      if(target.region){const r=target.region,rad=Math.PI/180;const h=Math.sin((p.lat-r.lat)*rad/2)**2+Math.cos(p.lat*rad)*Math.cos(r.lat*rad)*Math.sin((p.lon-r.lon)*rad/2)**2;if(2*6371.0088*Math.asin(Math.sqrt(clamp(h,0,1)))>r.radius_km)continue;}
      priority=e.operation==='set'?e.value:e.operation==='add'?priority+e.value:priority*e.value;
    }}
    return {...p,status,priority,confidence:Math.max(0,...delivered.map(j=>j.result.confidence)),evidence_count:delivered.length,qualifying_evidence_count:qualifying,answer_supported:qualifying>=required};
  });
}
