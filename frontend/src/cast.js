import './cast.css';
import {voiceUrl} from './voices.js';
import {mountPortrait, articulation} from './portrait.js';

function estimatedVoice(seconds){
  const level=.5+.32*Math.sin(seconds*25)+.16*Math.sin(seconds*41);
  return {level,open:level*.76,spread:.45+.34*Math.sin(seconds*14)};
}

const crew = [
  {
    name: 'Mina Chen', role: 'Watch director', still: 'Haikou waterfront',
    label: '01   /   FIRST REQUIREMENT', note: 'PIR-15 · DUE 09:00 UTC',
    line: 'Welcome to the watch. We have twenty-four hours. First, the waterfront near Haikou. What kind of work is going on there? I need a clear photo before 09:00 UTC.',
  },
  {
    name: 'Eli Brooks', role: 'Flight lead', still: 'Launch a drone',
    label: '02   /   FIRST FLIGHT', note: 'BLUE AIRCRAFT',
    line: 'Blue drones start each watch parked at their airfields. Select Task aircraft, choose Blue 01, then launch for PIR-15. Select the drone again for live video. I’ll handle the flying.',
  },
  {
    name: 'Anika Rao', role: 'Meteorologist', still: 'Record the evidence',
    label: '03   /   ASSESSMENT', note: 'WATCH CONDITIONS',
    line: 'Clouds are moving in from the sea. When the view clears, frame the whole site. Zoom to 1.5× and press Space. Check the photo before you commit to an answer.',
  },
];

const glyph = path => `<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="${path}"/></svg>`;
const arrow = glyph('M3 12h18m-7-7 7 7-7 7');
const waveform = Array.from({length: 39}, (_, i) =>
  `<i style="height:${12+Math.abs(Math.sin(i*2.4)*Math.sin(i*.37))*85}%"></i>`).join('');

export function mountBriefing(container, {onLaunch, onSkip = onLaunch}) {
  const previous = document.activeElement;
  const root = document.createElement('section');
  root.className = 'wf-cast';
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  root.setAttribute('aria-label', 'Coral Horizon mission briefing');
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
        <span class="cast-mission">CORAL HORIZON <b>/</b> MISSION BRIEFING</span>
        <button type="button" data-voice></button>
        <button type="button" data-skip title="Skip briefing (Esc)">SKIP TO LIVE EXERCISE ${glyph('M4 6l6 6-6 6m9-12 6 6-6 6')}</button>
      </div>
      <aside id="wf-fiction-notice" class="cast-disclosure"><b>Fictional campaign</b><span>This video game depicts a fictional campaign. None of its content is real intelligence.</span></aside>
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
          ${crew.map((c,i) => `<button type="button" data-chapter="${i}" title="${c.name} · ${c.role}" style="--pos:${50*i}%">
            <i></i><span>${c.name}<small>${c.role}</small></span></button>`).join('')}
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
  let index=0, ended=false, active=false, complete=false, context, audio, node, utterance;
  let attempt=0;
  function stopVoice() {
    portrait.listen(null);
    if (audio) {
      const clip=audio;
      audio=null;
      clip.onended=clip.onerror=clip.onplaying=clip.onwaiting=clip.onpause=null;
      clip.pause();
      clip.removeAttribute('src');
      clip.load();
      node?.disconnect();
      node=null;
    }
    if (utterance) {
      utterance=null;
      synth.cancel();
    }
  }
  function controls(unavailable=false) {
    const label=unavailable?'Voice unavailable':active?'Stop briefing':audio?'Resume briefing':complete?'Replay briefing':'Play briefing';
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
  // A phone interruption can pause the clip independently of the page.
  // Keep the same recording and caption until the player chooses to resume.
  function interrupt() {
    if (!active || ended) return;
    // Browser speech has no per-utterance pause. Restart this line on Play.
    if (!audio) {stop();return;}
    active=false;
    portrait.listen(null);
    if (!audio.paused) audio.pause();
    controls();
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
  function playClip(clip) {
    const current=++attempt;
    // Pausing an in-flight play() can reject it after the next resume.
    const fail=()=>{if(active && audio===clip && current===attempt)fallback();};
    try{
      if(context?.state==='suspended' || context?.state==='interrupted')context.resume().catch(fail);
      clip.play()?.catch(fail);
    }catch{fail();}
  }
  function read() {
    stopVoice();
    controls();
    if(!active)return;
    let url;
    try{url=voiceUrl(index);}catch{ /* Fall through to local synthesis. */ }
    if(!url || !window.Audio){fallback();return;}
    const clip=audio=new window.Audio();
    let sample=()=>estimatedVoice(clip.currentTime);
    const AudioContext=window.AudioContext || window.webkitAudioContext;
    if(AudioContext) {
      try{
        context??=new AudioContext();
        const analyser=context.createAnalyser();
        analyser.fftSize=1024;
        const data=new Float32Array(analyser.fftSize);
        node=context.createMediaElementSource(clip);
        node.connect(context.destination);
        node.connect(analyser);
        sample=()=>{analyser.getFloatTimeDomainData(data);return articulation(data);};
      }catch{
        // An unavailable analyser should not prevent ordinary media playback.
        if(node){fallback();return;}
      }
    }
    clip.onplaying=()=>{
      if(audio!==clip)return;
      if(!active){if(!clip.paused)clip.pause();return;}
      portrait.listen(sample);
    };
    clip.onpause=()=>{if(audio===clip && clip.paused && !clip.ended)interrupt();};
    clip.onwaiting=()=>{if(audio===clip)portrait.listen(null);};
    clip.onended=()=>{if(audio===clip)finished();};
    clip.onerror=()=>{if(active && audio===clip)fallback();};
    clip.src=url;
    playClip(clip);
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
    get('.cast-role b').textContent = '0'+(i+1)+' / 03';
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
    context?.close().catch(()=>{});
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
    if(audio){
      controls();
      if(audio.ended)finished();
      else playClip(audio);
    }else if(complete)show(0);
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
