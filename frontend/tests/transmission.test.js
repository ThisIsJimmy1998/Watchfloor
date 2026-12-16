// A briefer's words are typed in at about the pace of speech: when each character appears, and the mission
// briefing's own lines.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {world} from './helpers.js';
import {schedule, shownAt, lasts, SPEECH, TRAFFIC} from '../src/transmission.js';

test('a line is typed a character at a time, in order, and rests where a speaker would', () => {
  const text = 'Three Reapers are parked on Luzon, and one on Palawan. You task the aircraft: the satellites fly their orbits. Ready?';
  const at = schedule(text);
  assert.equal(at.length, text.length);
  assert.equal(at[0], 0);
  for (let i = 1; i < at.length; i++) assert.ok(at[i] >= at[i - 1] + SPEECH.char - 1e-9, 'character ' + i);
  const gap = after => { const i = text.indexOf(after) + after.length; return at[i] - at[i - 1]; };
  assert.equal(gap('Thr'), SPEECH.char);
  assert.equal(gap('Luzon,'), SPEECH.char + SPEECH.comma);
  assert.equal(gap('aircraft:'), SPEECH.char + SPEECH.clause);
  assert.equal(gap('Palawan.'), SPEECH.char + SPEECH.stop);
  assert.equal(gap('orbits.'), SPEECH.char + SPEECH.stop);
  assert.equal(lasts(at), at.at(-1) + SPEECH.char);
  // no rest where no one breathes: inside a number, a time group or an abbreviation, or after the last word
  const plain = t => { const s = schedule(t); for (let i = 1; i < s.length; i++) assert.equal(Math.round(s[i] - s[i - 1]), SPEECH.char, t + ' @' + i); };
  for (const t of ['0.45 m at 3.5 km', 'move U.S. forces', 'Capt. Chen and Maj. Brooks', 'D1 0000Z.', 'RQ-170']) plain(t);
});

test('what is shown at any moment is a prefix, and it is all shown by the end', () => {
  const text = world.briefing.speakers[0].line, at = schedule(text);
  assert.equal(shownAt(at, -1), 0);
  assert.equal(shownAt(at, 0), 1);
  assert.equal(shownAt(at, lasts(at)), text.length);
  assert.equal(shownAt(at, 1e9), text.length);
  let last = 0;
  for (let ms = 0; ms <= lasts(at); ms += 16) { const n = shownAt(at, ms); assert.ok(n >= last && n <= text.length); last = n; }
  assert.equal(shownAt(schedule(''), 100), 0);
});

test('the briefing is said at about the pace of speech and a notice on the watch floor more quickly', () => {
  const lines = world.briefing.speakers.map(s => s.line);
  assert.equal(lines.length, 3);
  for (const line of lines) {
    const seconds = lasts(schedule(line)) / 1000, cps = line.length / seconds;
    assert.ok(cps > 18 && cps < 34, `${cps.toFixed(1)} characters a second`);        // a brisk reader's pace; speech is about 15
    assert.ok(seconds < 30, `${seconds.toFixed(1)} s`);
  }
  const whole = lines.reduce((sum, line) => sum + lasts(schedule(line)), 0) / 1000;
  assert.ok(whole > 30 && whole < 70, `the three briefers take ${whole.toFixed(0)} s`);
  const notice = 'Maintenance: ground abort. MQ-9A 03 (MQ-9A Reaper) ground-aborted on a sensor-turret fault during pre-flight and is non-mission-capable until D1 0810Z.';
  assert.ok(lasts(schedule(notice, TRAFFIC), TRAFFIC) < 2600);
});

test('the briefing has no voice and no moving face left in it', () => {
  const src = name => fs.readFileSync(new URL('../src/' + name, import.meta.url), 'utf8');
  assert.equal(fs.existsSync(new URL('../src/portrait.js', import.meta.url)), false);
  const cast = src('cast.js');
  for (const gone of ['speechSynthesis', 'SpeechSynthesisUtterance', 'portrait', 'canvas', 'Audio(', 'blink', 'mouth']) assert.ok(!cast.replace(/\/\/.*$/gm, '').includes(gone), gone);
  assert.match(cast, /typeOut\(line, c\.line/);
  // the whole sentence is on the page for a screen reader; the growing copy is hidden from it
  const tx = src('transmission.js');
  assert.match(tx, /whole\.textContent = text/);
  assert.match(tx, /seen\.setAttribute\('aria-hidden', 'true'\)/);
  assert.match(src('cast.css'), /prefers-reduced-motion:reduce/);
});
