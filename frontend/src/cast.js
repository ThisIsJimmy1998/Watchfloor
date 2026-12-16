// The mission briefing. Each briefer comes up on a comms channel and their words are typed into the
// transmission panel as if being said (transmission.js). The portraits are stills and nothing is spoken:
// the only movement is the channel itself, a carrier trace and a scan line, and only while it is live.
import './cast.css';
import {typeOut, reducedMotion, SPEECH} from './transmission.js';
import {STEPS} from './workflow.js';

// The speakers and their lines come with the exercise, so a briefing always matches the scenario drawn.
let crew = [];

const glyph = path => `<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="${path}"/></svg>`;
const arrow = glyph('M3 12h18m-7-7 7 7-7 7');
// The carrier trace: a fixed row of bars whose heights are set here once and only breathe while a line is arriving.
const carrier = Array.from({length: 39}, (_, i) =>
  `<i style="--h:${(12 + Math.abs(Math.sin(i * 2.4) * Math.sin(i * .37)) * 85).toFixed(0)}%;--d:${(-(i * 137 % 900)).toFixed(0)}ms"></i>`).join('');
// How long a finished line is left up before Play briefing moves on, and how long a whole line is left up
// when it is not typed at all (reduced motion): about the time it takes to read.
const HOLD = 1500, READ = 52;

export function mountBriefing(container, {onLaunch, onSkip = onLaunch, world}) {
  crew = world.briefing.speakers;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const two = n => String(n).padStart(2, '0');
  const previous = document.activeElement;
  const root = document.createElement('section');
  root.className = 'wf-cast';
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  root.setAttribute('aria-label', 'Operation Coral Sentry mission briefing');
  root.setAttribute('aria-describedby', 'wf-fiction-notice');
  root.innerHTML = `
    <div class="cast-console">
      <div class="cast-top">
        <div class="cast-mark">
          <svg viewBox="0 0 36 36" width="36" height="36" aria-hidden="true" stroke="currentColor" fill="none" stroke-width="1.6">
            <circle cx="18" cy="18" r="12"/><ellipse cx="18" cy="18" rx="19" ry="6" transform="rotate(-38 18 18)"/>
            <circle cx="29" cy="6" r="2.5" fill="currentColor"/>
          </svg>WATCHFLOOR
        </div>
        <span class="cast-mission">${esc(world.briefing.title)} <b>/</b> MISSION BRIEFING</span>
        <button type="button" data-play></button>
        <button type="button" data-skip title="Skip briefing (Esc)">SKIP TO LIVE EXERCISE ${glyph('M4 6l6 6-6 6m9-12 6 6-6 6')}</button>
      </div>
      <aside id="wf-fiction-notice" class="cast-disclosure"><b>Fictional exercise</b><span>The places, bases and satellites are real. The crisis, the units and every image are invented for training. None of it is real intelligence.</span></aside>
      <div class="cast-main">
        <div class="cast-video">
          <div class="cast-face" aria-hidden="true"></div>
          <div class="cast-frame" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
          <div class="cast-live" aria-hidden="true"><span></span> <b></b></div>
          <div class="cast-signal" aria-hidden="true">${glyph('M3 19v-3m5 3v-7m5 7V8m5 11V4')}</div>
          <div class="cast-foot" aria-hidden="true"><div class="cast-wave">${carrier}</div><span class="cast-state"></span></div>
        </div>
        <div class="cast-copy">
          <div class="cast-tx" aria-live="polite" aria-atomic="true">
            <div class="cast-role"><span></span><b></b></div>
            <h2></h2>
            <p class="cast-line" title="Click, or press Enter, to show the whole message"></p>
            <p class="cast-steps" hidden><b>Your watch</b>${STEPS.map(x => `<span><i>${x.n}</i>${x.name}</span>`).join('')}</p>
          </div>
          <div class="cast-still">
            <div aria-hidden="true" class="cast-landscape"></div>
            <div class="cast-label"></div>
            <strong></strong>
            <span></span>
          </div>
        </div>
      </div>
      <div class="cast-bottom">
        <div class="cast-crew" role="group" aria-label="Briefing speakers">
          ${crew.map((c,i) => `<button type="button" data-chapter="${i}" title="${esc(c.name)} · ${esc(c.role)}" style="--pos:${50*i}%">
            <i></i><span>${esc(c.name)}<small>${esc(c.role)}</small></span></button>`).join('')}
        </div>
        <button type="button" data-back aria-label="Previous speaker" title="Previous speaker (Left arrow)">${arrow}</button>
        <button type="button" data-next><span></span>${arrow}</button>
      </div>
    </div>`;
  container.append(root);
  const get = selector => root.querySelector(selector);
  const chapters = [...root.querySelectorAll('[data-chapter]')];
  const play = get('[data-play]'), line = get('.cast-line');
  // index: who is on the channel. running: Play briefing is taking the briefing through by itself.
  // complete: it has run to the end. hand: the line being typed.
  let index = 0, ended = false, running = false, complete = false, hand = null, timer = 0;

  function controls() {
    const label = running ? 'Stop briefing' : complete ? 'Replay briefing' : 'Play briefing';
    play.title = label + ': the briefers speak in turn';
    play.setAttribute('aria-label', label);
    play.innerHTML = glyph(running ? 'M6 6h12v12H6z' : complete ? 'M4 10a8 8 0 1 1 2 8M4 4v6h6' : 'M7 4l12 8-12 8z') + label;
    root.dataset.playing = String(running);
  }
  // The channel's state, under the line and on the portrait: arriving, or sent and waiting for the analyst.
  function channel() {
    const live = !!hand && !hand.done, last = index === crew.length - 1;
    root.dataset.typing = String(live);
    get('.cast-live span').textContent = live ? 'RECEIVING' : 'CHANNEL OPEN';
    // the last briefer hands over the watch: once she has finished, the five steps it is worked in, in the interface's own words
    get('.cast-steps').hidden = !last; get('.cast-steps').dataset.shown = String(last && !live);
    get('.cast-state').innerHTML = live ? 'TRANSMITTING<i> · ENTER SHOWS ALL</i>' : running && !last ? 'NEXT SPEAKER FOLLOWS' : 'END OF TRANSMISSION';
  }
  function said() {
    channel();
    if (!running || ended) return;
    // the briefing is running by itself: leave the finished line up long enough to be read, then go on
    const dwell = reducedMotion() ? Math.max(HOLD, crew[index].line.length * READ) : HOLD;
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (ended || !running) return;
      if (index < crew.length - 1) show(index + 1);
      else { running = false; complete = true; controls(); channel(); }
    }, dwell);
  }
  function show(i) {
    index = i;
    if (complete) { complete = false; controls(); }
    clearTimeout(timer);
    hand?.dispose();
    const c = crew[i];
    root.style.setProperty('--pos', i*50+'%');
    root.dataset.channel = i;
    get('.cast-live b').textContent = 'CH ' + two(i + 1);
    get('.cast-role span').textContent = c.role;
    get('.cast-role b').innerHTML = '<i>TRANSMISSION </i>' + two(i + 1) + ' / ' + two(crew.length);
    get('h2').textContent = c.name;
    get('.cast-label').textContent = c.label;
    get('.cast-still strong').textContent = c.still;
    get('.cast-still span').textContent = c.note;
    get('[data-back]').disabled = !i;
    get('[data-next] span').textContent = i === crew.length-1 ? 'ENTER THE WATCHFLOOR' : 'CONTINUE BRIEFING';
    chapters.forEach((btn,j) => btn.setAttribute('aria-pressed', String(i === j)));
    hand = typeOut(line, c.line, {pace: SPEECH, onDone: said});
    channel();
  }
  function stop() {
    running = false;
    clearTimeout(timer);
    controls(); channel();
  }
  // A tab that is not being looked at does not run the briefing on.
  function visibility() {
    if (document.hidden && running && !ended) stop();
  }
  function cleanup() {
    if (ended) return;
    ended = true;
    clearTimeout(timer);
    hand?.dispose();
    window.removeEventListener('keydown', key, true);
    document.removeEventListener('visibilitychange', visibility);
    root.remove();
    previous?.focus?.({preventScroll:true});
  }
  function finish(callback) {
    if (ended) return;
    cleanup();
    callback();
  }
  // The first press shows the whole of the line that is arriving; the next goes on.
  function advance() {
    if (hand && !hand.done) { hand.complete(); return; }
    if (running) stop();
    index < crew.length-1 ? show(index+1) : finish(onLaunch);
  }
  function back() { if (running) stop(); if (index) show(index-1); }
  function key(e) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'Tab') {
      const buttons = [...root.querySelectorAll('button:enabled')];
      const pos = buttons.indexOf(document.activeElement);
      if (pos >= 0 && pos !== (e.shiftKey ? 0 : buttons.length-1)) return;
      e.preventDefault();
      buttons[e.shiftKey ? buttons.length-1 : 0].focus();
      return;
    }
    const action = e.key === 'Escape' ? () => finish(onSkip)
      : e.key === 'ArrowLeft' ? back : e.key === 'ArrowRight' ? advance
      : ['Enter',' '].includes(e.key) && !root.contains(e.target) ? advance : null;
    if (!action) return;
    e.preventDefault();
    e.stopPropagation();
    if (!e.repeat) action();
  }
  chapters.forEach((btn,i) => btn.onclick = () => { if (running) stop(); show(i); });
  get('[data-next]').onclick = advance;
  get('[data-back]').onclick = back;
  get('[data-skip]').onclick = () => finish(onSkip);
  // A click on the transmission shows the rest of the line. It never moves on, so the text can be selected.
  for (const panel of [get('.cast-tx'), get('.cast-video')]) panel.addEventListener('click', () => { if (hand && !hand.done) hand.complete(); });
  play.onclick = () => {
    if (running) { stop(); return; }
    running = true;
    controls();
    // from the top when it has already run through; otherwise from the speaker on the channel
    if (complete) show(0);
    else if (hand?.done) said();
    else channel();
  };
  controls();
  show(0);
  window.addEventListener('keydown', key, true);
  document.addEventListener('visibilitychange', visibility);
  // Keep the opening portrait in view when the footer is below the fold.
  const bounds=root.getBoundingClientRect();
  const visible=button=>{
    if(button.disabled || button.hidden || window.getComputedStyle(button).visibility!=='visible')return false;
    const rect=button.getBoundingClientRect();
    return rect.width>0 && rect.height>0 &&
      rect.top>=Math.max(0,bounds.top) && rect.bottom<=Math.min(window.innerHeight,bounds.bottom) &&
      rect.left>=Math.max(0,bounds.left) && rect.right<=Math.min(window.innerWidth,bounds.right);
  };
  const proceed=get('[data-next]');
  const first=[proceed,play,get('[data-skip]')].find(visible);
  if(first)first.focus({preventScroll:true});
  else proceed.focus();
  return cleanup;
}
