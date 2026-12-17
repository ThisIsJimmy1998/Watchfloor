// The microphone rides on the collector, even while its turret is turned.
import {km, bearing} from './geo.js';

const fighterPitch = {F35: 1, F16: 1.10, F22: .94};

export function departureSound(sight) {
  const listener = sight?.flight;
  if (!listener?.drawn || listener.agl > 2400 || listener.phase === 'lost') return null;
  let loudest = null;
  for (const jet of sight.view?.traffic || []) {
    if (jet.base !== listener.base || !Object.hasOwn(fighterPitch,jet.type)) continue;
    if (jet.phase !== 'lineup' && jet.phase !== 'roll' && jet.phase !== 'climb') continue;
    const distance = Math.hypot(1000*km(listener,jet), (jet.agl||0) - listener.agl);
    // The two seconds on the centreline give the engine time to spool up.
    const power = jet.phase === 'lineup' ? .18 :
      jet.phase === 'roll' ? .45 + .55*Math.min(1,jet.speed/52) : 1;
    const level = power * Math.max(0,1-distance/7200) / Math.hypot(1,distance/1150);
    if (!level || level <= (loudest?.level || 0)) continue;
    const angle = bearing(listener,jet);
    const approach = -Math.cos((jet.heading-angle)*Math.PI/180) * jet.speed;
    const doppler = Math.max(.7, Math.min(1.4, 343/(343-approach)));
    loudest = {level, pan: .66*Math.sin((angle-listener.heading)*Math.PI/180),
      pitch: fighterPitch[jet.type] * (.78 + .22*power) * doppler,
      cutoff: 165 + 820*power / (1 + distance/1300)};
  }
  return loudest;
}

// Overlap short pressure waves of different sizes. Each one starts and
// ends at rest, wrapping through the buffer boundary for a seamless roll.
// The two upper bands give the bass some presence on smaller speakers.
const sampleRate = 8000;
export function exhaustWave() {
  const pcm = new Float32Array(12 * sampleRate);
  let seed = 8391;
  const random = () => (seed = (Math.imul(seed,1664525) + 1013904223) >>> 0) / 4294967296;
  for (const [low, high, amplitude] of [[46,96,1], [97,176,.75], [180,320,.54], [320,660,.39]]) {
    for (let start = 0; start < pcm.length;) {
      const hz = low + random()*(high-low);
      const length = Math.round((3 + 4*random()) * sampleRate / hz);
      const step = 2*Math.PI*hz / sampleRate;
      const strength = amplitude * (.35 + random());
      for (let j=0; j<length; j++) {
        const t = j/length, envelope = 4*t*(1-t);
        pcm[(start+j)%pcm.length] += strength * envelope*envelope * Math.sin(step*j*(1.1-.1*t));
      }
      start += Math.ceil(length*(.06+.34*random()));
    }
  }
  // Gentle saturation rounds off the strongest pulses and leaves room for radio.
  for (let i=0; i<pcm.length; i++) pcm[i] = .82*Math.tanh(.30*pcm[i]);
  return pcm;
}

// A quieter, slower layer gives the exhaust a rolling tail. Both track
// the same pass, but the pressure waves drift in and out of alignment.
export function jetEngine(ctx) {
  const pcm = exhaustWave(), buffer = ctx.createBuffer(1,pcm.length,sampleRate);
  buffer.copyToChannel(pcm,0);
  const pan = ctx.createStereoPanner(), filter = ctx.createBiquadFilter();
  filter.type = 'lowpass'; filter.Q.value = -3;
  filter.connect(pan); pan.connect(ctx.destination);
  let bus, direct, tail;
  function layer(level, offset, now) {
    const source = ctx.createBufferSource(), gain = ctx.createGain();
    source.buffer = buffer; source.loop = true;
    gain.gain.value = level;
    source.connect(gain); gain.connect(bus);
    source.start(now,offset);
    return source;
  }
  return (pass,volume=0,now=ctx.currentTime) => {
    if (!pass) {
      if (!bus) return;
      bus.gain.setTargetAtTime(0,now,.075);
      direct.stop(now+.6); tail.stop(now+.6);
      bus = direct = tail = null;
      return;
    }
    if (!bus) {
      bus = ctx.createGain();
      bus.gain.value = 0;
      bus.connect(filter);
      direct = layer(.88,now%buffer.duration,now);
      tail = layer(.32,(now+4.7)%buffer.duration,now);
    }
    bus.gain.setTargetAtTime(pass.level*volume/100,now,.24);
    direct.playbackRate.setTargetAtTime(pass.pitch,now,.16);
    tail.playbackRate.setTargetAtTime(pass.pitch*.927,now,.16);
    filter.frequency.setTargetAtTime(pass.cutoff,now,.2);
    pan.pan.setTargetAtTime(pass.pan,now,.1);
  };
}
