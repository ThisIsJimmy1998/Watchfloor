import './cast.css';
import {mountPortrait} from './portrait.js';

function estimatedVoice(seconds){
  const level=.5+.32*Math.sin(seconds*25)+.16*Math.sin(seconds*41);
  return {level,open:level*.76,spread:.45+.34*Math.sin(seconds*14)};
}

// The speakers and their lines come with the exercise, so a briefing always matches the scenario drawn.
let crew = [];

const glyph = path => `<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="${path}"/></svg>`;
const arrow = glyph('M3 12h18m-7-7 7 7-7 7');
const waveform = Array.from({length: 39}, (_, i) =>
  `<i style="height:${12+Math.abs(Math.sin(i*2.4)*Math.sin(i*.37))*85}%"></i>`).join('');

export function mountBriefing(container, {onLaunch, onSkip = onLaunch, world}) {
  crew = world.briefing.speakers;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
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
        <button type="button" data-voice></button>
        <button type="button" data-skip title="Skip briefing (Esc)">SKIP TO LIVE EXERCISE ${glyph('M4 6l6 6-6 6m9-12 6 6-6 6')}</button>
      </div>
      <aside id="wf-fiction-notice" class="cast-disclosure"><b>Fictional exercise</b><span>The places, bases and satellites are real. The crisis, the units and every image are invented for training. None of it is real intelligence.</span></aside>
      <div class="cast-main">
        <div class="cast-video">
          <div class="cast-face" aria-hidden="true"></div>
          <div class="cast-live"><span>COMMS</span> <b></b></div>
          <div class="cast-signal">${glyph('M3 19v-3m5 3v-7m5 7V8m5 11V4')}</div>
          <div class="cast-wave" aria-hidden="true">${waveform}</div>
        </div>
        <div class="cast-copy">
          <div aria-live="polite" aria-atomic="true">
            <div class="cast-role"><span></span><b></b></div>
            <h2></h2>
            <p></p>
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
  const voice = get('[data-voice]');
  const portrait = mountPortrait(get('.cast-face'),get('.cast-wave'));
  const synth = window.speechSynthesis;
  let index=0, ended=false, active=false, complete=false, utterance;
  function stopVoice() {
    portrait.listen(null);
    if (utterance) {
      utterance=null;
      synth.cancel();
    }
  }
  function controls(unavailable=false) {
    const label=unavailable?'Voice unavailable':active?'Stop briefing':complete?'Replay briefing':'Play briefing';
    voice.disabled=unavailable;
    voice.title=label;
    voice.setAttribute('aria-label',label);
    voice.innerHTML=glyph(active?'M6 6h12v12H6z':complete?'M4 10a8 8 0 1 1 2 8M4 4v6h6':'M7 4l12 8-12 8z')+label;
    root.dataset.playing=String(active);
  }
  function stop(unavailable=false) {
    active=false;
    stopVoice();
    controls(unavailable);
  }
  // Browser speech has no per-utterance pause. Restart this line on Play.
  function interrupt() {
    if (active && !ended) stop();
  }
  function visibility() {
    if (document.hidden) interrupt();
  }
  function finished() {
    if (ended || !active) return;
    if(index<crew.length-1)show(index+1);
    else {complete=true;stop();}
  }
  // Some browsers do not expose audio samples for synthesized speech.
  // Use word boundaries there, and only animate after speech has started.
  function fallback() {
    stopVoice();
    if (!synth || !window.SpeechSynthesisUtterance) {stop(true);return;}
    const notice=index===0?get('.cast-disclosure span').textContent+' ':'';
    const line=utterance=new window.SpeechSynthesisUtterance(notice+crew[index].line);
    line.lang='en-US';
    line.rate=.97;
    line.pitch=[1,.86,1.08][index];
    let at;
    line.onstart=()=>{
      if(utterance!==line)return;
      at=performance.now();
      portrait.listen(now=>estimatedVoice((now-at)/1000));
    };
    line.onboundary=()=>{at=performance.now();};
    line.onend=()=>{if(utterance===line){utterance=null;finished();}};
    line.onerror=()=>{if(utterance===line){utterance=null;stop(true);}};
    try{synth.speak(line);}catch{stop(true);}
  }
  // The lines are written for each exercise, so they are spoken by the browser's own voice.
  function read() {
    stopVoice();
    controls();
    if(active)fallback();
  }
  function show(i) {
    index = i;
    complete=false;
    portrait.show(i);
    const c = crew[i];
    root.style.setProperty('--pos', i*50+'%');
    root.dataset.channel = i;
    get('.cast-live b').textContent = 'CH 0'+(i+1);
    get('.cast-role span').textContent = c.role;
    get('.cast-role b').textContent = '0'+(i+1)+' / 0'+crew.length;
    get('h2').textContent = c.name;
    get('p').textContent = '“'+c.line+'”';
    get('.cast-label').textContent = c.label;
    get('.cast-still strong').textContent = c.still;
    get('.cast-still span').textContent = c.note;
    get('[data-back]').disabled = !i;
    get('[data-next] span').textContent = i === crew.length-1 ? 'ENTER THE WATCHFLOOR' : 'CONTINUE BRIEFING';
    chapters.forEach((btn,j) => btn.setAttribute('aria-pressed', String(i === j)));
    read();
  }
  function cleanup() {
    if (ended) return;
    ended = true;
    window.removeEventListener('keydown', key, true);
    document.removeEventListener('visibilitychange', visibility);
    stopVoice();
    portrait.dispose();
    root.remove();
    previous?.focus?.({preventScroll:true});
  }
  function finish(callback) {
    if (ended) return;
    cleanup();
    callback();
  }
  function next() { index < crew.length-1 ? show(index+1) : finish(onLaunch); }
  function back() { if (index) show(index-1); }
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
      : e.key === 'ArrowLeft' ? back : e.key === 'ArrowRight' ? next
      : ['Enter',' '].includes(e.key) && !root.contains(e.target) ? next : null;
    if (!action) return;
    e.preventDefault();
    e.stopPropagation();
    if (!e.repeat) action();
  }
  chapters.forEach((btn,i) => btn.onclick = () => show(i));
  get('[data-next]').onclick = next;
  get('[data-back]').onclick = back;
  get('[data-skip]').onclick = () => finish(onSkip);
  voice.onclick=()=>{
    if(active){stop();return;}
    active=true;
    if(complete)show(0);
    else read();
  };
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
  const first=[proceed,voice,get('[data-skip]')].find(visible);
  if(first)first.focus({preventScroll:true});
  else proceed.focus();
  return cleanup;
}
