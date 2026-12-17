import test from 'node:test';
import assert from 'node:assert/strict';
import {departureSound, exhaustWave} from '../src/jet-sound.js';

test('the exhaust has bass, limited fast fluctuations and headroom for tower calls', () => {
  const pcm = exhaustWave();
  let peak = 0, energy = 0, changes = 0;
  let previous = pcm.at(-1);
  for (const sample of pcm) {
    peak = Math.max(peak, Math.abs(sample));
    energy += sample ** 2;
    changes += (sample-previous) ** 2;
    previous = sample;
  }
  const rms = Math.sqrt(energy/pcm.length);
  assert.ok(rms > .15 && rms < .35 && peak < .84);
  // A hiss has large sample-to-sample changes even at the same volume.
  assert.ok(changes < .05*energy);
  assert.ok(Math.abs(pcm[0]-pcm.at(-1)) < .1, 'smooth loop boundary');
});

test('fighter engines build on the roll and lose volume and upper frequencies in the climb', () => {
  const flight = {drawn:true, base:'BASA', lat:15, lon:120, agl:0, heading:0};
  const pitches = new Set();
  for (const type of ['F16','F22','F35']) {
    const pass = changes => departureSound({flight, view:{traffic:[
      {...flight, type, phase:'roll', lat:15.002, speed:60, ...changes}
    ]}});
    const idle = pass({phase:'lineup', speed:0});
    const rolling = pass({});
    const climb = pass({phase:'climb', lat:15.04, agl:900, speed:120});
    assert.ok(idle.level < rolling.level && climb.level < rolling.level);
    assert.ok(idle.cutoff < rolling.cutoff && climb.cutoff < rolling.cutoff);
    assert.ok(pass({heading:180}).pitch > rolling.pitch && rolling.pitch > climb.pitch);
    pitches.add(rolling.pitch);
    assert.equal(pass({phase:'taxi'}),null);
    assert.equal(pass({phase:'climb', lat:15.08}),null);
  }
  assert.equal(pitches.size,3);
});
