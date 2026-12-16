// A briefer's words arrive as a transmission: they are typed into the panel at about the pace of speech, with a
// cursor, and a pause at each comma and each full stop, as if they were being said. Nothing is spoken aloud.
//
// What is on the page is always the whole sentence. The words not yet "said" are there but not shown, so the
// lines never reflow as they fill, the text can be selected and copied at any moment, and a screen reader is
// given the sentence once and whole (the visible, growing copy is hidden from it). Under reduced motion the
// text simply appears.

// Milliseconds: one character, and the extra rest after a comma, a clause mark and the end of a sentence.
export const SPEECH = {char: 30, comma: 170, clause: 240, stop: 430};
// A notice on the watch floor is short and the analyst is busy: the same hand, quicker.
export const TRAFFIC = {char: 13, comma: 60, clause: 90, stop: 150};

// When each character of a line appears, in milliseconds from its start: out[i] is when character i is shown.
// Rests follow punctuation only where a speaker would breathe: before a space or at the end, never inside
// "0000Z.", "3.5" or "U.S." mid-word.
export function schedule(text, pace = SPEECH) {
  const out = new Float64Array(text.length);
  let at = 0;
  for (let i = 0; i < text.length; i++) {
    out[i] = at;
    at += pace.char;
    const c = text[i], next = text[i + 1];
    if (next !== undefined && next !== ' ' && next !== '\n') continue;
    if (c === ',') at += pace.comma;
    else if (c === ';' || c === ':' || c === '—') at += pace.clause;
    else if ((c === '.' || c === '?' || c === '!') && next !== undefined && !abbreviation(text, i)) at += pace.stop;
  }
  return out;
}
// "U.S. forces", "Capt. Chen", "Maj. Brooks": a full stop that ends no sentence.
function abbreviation(text, i) {
  if (text[i] !== '.') return false;
  const word = text.slice(Math.max(0, i - 6), i + 1).split(' ').at(-1);
  return /^(?:[A-Z]\.)+$/.test(word) || /^(?:Capt|Maj|Lt|Col|Cdr|Gen|Adm|Sgt|Mr|Ms|Dr|No|St)\.$/.test(word);
}
// How long the whole line takes, and how many characters of it are shown `ms` after it began.
export const lasts = (times, pace = SPEECH) => times.length ? times[times.length - 1] + pace.char : 0;
export function shownAt(times, ms) {
  let lo = 0, hi = times.length;
  while (lo < hi) { const mid = (lo + hi) >> 1; if (times[mid] <= ms) lo = mid + 1; else hi = mid; }
  return lo;
}
export const reducedMotion = () => !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// Type `text` into `host` (an empty block element). Returns the hand on it: `complete()` shows the rest at once,
// `done` says whether it has finished, `dispose()` stops the clock and leaves the text as it stands.
// `onDone` is called once, when the last character is shown, however that came about.
export function typeOut(host, text, {pace = SPEECH, reduced = reducedMotion(), onDone, onTick} = {}) {
  text = String(text ?? '');
  host.classList.add('tx-line');
  // the sentence for a screen reader, whole; the visible copy grows beside it and is hidden from it
  const whole = document.createElement('span'); whole.className = 'tx-whole'; whole.textContent = text;
  const seen = document.createElement('span'); seen.className = 'tx-seen'; seen.setAttribute('aria-hidden', 'true');
  const said = document.createElement('span'); said.className = 'tx-said';
  const cursor = document.createElement('i'); cursor.className = 'tx-cursor';
  const rest = document.createElement('span'); rest.className = 'tx-rest';
  const saidText = document.createTextNode(''), restText = document.createTextNode(text);
  said.append(saidText); rest.append(restText); seen.append(said, cursor, rest);
  host.replaceChildren(whole, seen);
  const times = schedule(text, pace);
  let shown = -1, raf = 0, start = null, finished = false, gone = false;
  function show(n) {
    if (n === shown) return;
    shown = n;
    saidText.data = text.slice(0, n); restText.data = text.slice(n);
    host.dataset.typing = String(n < text.length);
    onTick?.(n, text.length);
  }
  function finish() {
    if (finished) return;
    finished = true;
    cancelAnimationFrame(raf);
    show(text.length);
    onDone?.();
  }
  function frame(now) {
    if (gone || finished) return;
    start ??= now;
    const n = shownAt(times, now - start);
    show(n);
    if (n >= text.length) finish(); else raf = requestAnimationFrame(frame);
  }
  if (reduced || !text.length || !globalThis.requestAnimationFrame) { show(text.length); finished = true; queueMicrotask(() => { if (!gone) onDone?.(); }); }
  else { show(0); raf = requestAnimationFrame(frame); }
  return {
    get done() { return finished; },
    complete() { if (!gone) finish(); },
    dispose() { gone = true; cancelAnimationFrame(raf); }
  };
}
