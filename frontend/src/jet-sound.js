// The microphone rides on the collector, even while its turret is turned.
import {km, bearing} from './geo.js';

export function departureSound(sight) {
  const listener = sight?.flight;
  if (!listener?.drawn || listener.agl > 2400 || listener.phase === 'lost') return null;
  let loudest = null;
  for (const jet of sight.view?.traffic || []) {
    if (jet.base !== listener.base || !/^F(16|22|35)$/.test(jet.type)) continue;
    if (jet.phase !== 'roll' && jet.phase !== 'climb') continue;
    const distance = Math.hypot(1000*km(listener,jet), (jet.agl||0) - listener.agl);
    const power = jet.phase === 'roll' ? .62 + .38*Math.min(1,jet.speed/65) : 1;
    const level = power * Math.max(0,1-distance/7200) / Math.hypot(1,distance/1150);
    if (!level || level <= (loudest?.level || 0)) continue;
    const angle = bearing(listener,jet);
    const approach = -Math.cos((jet.heading-angle)*Math.PI/180) * jet.speed;
    loudest = {level, pan: .84*Math.sin((angle-listener.heading)*Math.PI/180),
      pitch: power * Math.max(.7, Math.min(1.4, 343/(343-approach)))};
  }
  return loudest;
}

// Reuse a filtered noise bed and a quiet turbine pair through the pass.
// All ramps use audio seconds, even if the player accelerates the watch.
export function jetEngine(ctx) {
  const bus = ctx.createGain(), pan = ctx.createStereoPanner();
  bus.gain.value = 0;
  bus.connect(pan); pan.connect(ctx.destination);
  const buffer = ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate), values = buffer.getChannelData(0);
  for (let i=0;i<values.length;i++) values[i] = Math.random()*2-1;
  const source = ctx.createBufferSource();
  source.buffer = buffer; source.loop = true;
  const nodes = [];
  function layer(input, volume) {
    const gain = ctx.createGain(); gain.gain.value = volume;
    input.connect(gain); gain.connect(bus);
  }
  for (const [hz,q,volume] of [[92,.78,2.5],[290,.85,1.1],[1260,.58,.28],[3200,.75,.09]]) {
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass'; filter.Q.value = q;
    source.connect(filter); layer(filter,volume);
    nodes.push([filter,hz]);
  }
  source.start();
  for (const [hz,volume] of [[164,.04],[1175,.015]]) {
    const tone = ctx.createOscillator();
    tone.frequency.value = hz; layer(tone,volume); tone.start();
    nodes.push([tone,hz]);
  }
  return (pass,volume=0) => {
    const now = ctx.currentTime;
    bus.gain.setTargetAtTime(pass ? pass.level*volume/100 : 0, now, pass ? .12 : .08);
    if (!pass) return;
    pan.pan.setTargetAtTime(pass.pan,now,.09);
    for (const [node,hz] of nodes) node.frequency.setTargetAtTime(hz*pass.pitch,now,.12);
  };
}
