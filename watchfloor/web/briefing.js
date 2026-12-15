/* Cinematic mission briefing. Local key art, original payload text, no libraries.
   The completion message is emitted once per briefing, including repeated renders. */
(function () {
  'use strict';
  var CA = window.CA = window.CA || {}; CA.views = CA.views || {};
  var S = { key: null, root: null, payload: null, api: null, wrap: null, index: 0, done: false, skipped: false, sent: false, observer: null, bound: false, voice: false, audio: null, voiceError: '', speaking: -1, nonce: 0 };
  var ARROW = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6"/></svg>';
  var ORBIT = '<svg viewBox="0 0 32 32" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><circle cx="16" cy="16" r="8"/><ellipse cx="16" cy="16" rx="15" ry="5.5" transform="rotate(-35 16 16)"/><circle cx="28" cy="8" r="1.4" fill="currentColor" stroke="none"/></svg>';
  var CSS = `
.cab-cinema{--cab-ink:#eaf0f1;--cab-muted:#9cafb9;--cab-gold:#dcc29a;--cab-line:#a7bcc42b;box-sizing:border-box;width:100%;height:740px;position:relative;isolation:isolate;overflow:hidden;background:#07111a;color:var(--cab-ink);font:14px/1.6 Inter,"Helvetica Neue",Arial,sans-serif;display:grid;grid-template-rows:88px 1fr 151px}
.cab-cinema *{box-sizing:border-box}.cab-cinema h1,.cab-cinema h2,.cab-cinema p{margin:0}.cab-cinema button{font:inherit;cursor:pointer;background:none;border:0;color:inherit;transition:color .2s,background .2s,opacity .2s}.cab-cinema button:disabled{opacity:.35;cursor:default}.cab-cinema button:focus-visible{outline:2px solid #d8eee8;outline-offset:5px}.cab-cinema svg{vertical-align:middle;flex-shrink:0}.cab-cinema button:hover:not(:disabled){color:#fff}.cab-cinema .cab-keyart{position:absolute;inset:0;z-index:-3;background:url('assets/briefing-hero.png') 65% 50%/cover no-repeat;animation:cab-drift 36s ease-in-out infinite alternate;transform-origin:64% 50%}.cab-cinema .cab-shade{position:absolute;inset:0;z-index:-2;background:linear-gradient(90deg,#020b15ed 0%,#020b15c9 30%,#020b1566 58%,#020b150d 84%),linear-gradient(0deg,#040c16f5 0%,#040c1699 20%,transparent 57%,#040c1677)}
.cab-mast{display:flex;align-items:center;justify-content:space-between;gap:20px;margin:0 5%;border-bottom:1px solid var(--cab-line)}.cab-wordmark{display:flex;align-items:center;gap:12px;font-weight:550;font-size:17px;letter-spacing:3px}.cab-wordmark svg{color:#c2dfdc}.cab-edition{font-size:7px;font-weight:400;letter-spacing:1.8px;color:#9db6c2;margin-top:3px}.cab-security{text-align:right;font-size:8px;line-height:1.8;letter-spacing:1.3px;color:#a5b8c3}.cab-security b{display:block;color:var(--cab-gold);font-size:8px;font-weight:450}
.cab-content{display:grid;grid-template-columns:minmax(0,58%) minmax(0,1fr);align-items:center;gap:5%;padding:19px 7% 17px;min-height:0}.cab-chapter{min-width:0;animation:cab-arrive .4s ease-out}.cab-eyebrow{display:flex;align-items:center;gap:11px;color:var(--cab-gold);font-size:9px;letter-spacing:2px;font-weight:500;margin-bottom:19px}.cab-eyebrow:before{content:"";width:28px;height:1px;background:var(--cab-gold)}.cab-chapter h1{font-size:clamp(34px,4.8vw,62px);font-weight:350;line-height:1.08;letter-spacing:-1.8px;text-wrap:balance;max-width:570px}.cab-speaker{display:flex;align-items:center;gap:12px;margin:22px 0 15px}.cab-speaker-mark{height:35px;width:35px;border:1px solid #b6d6da4d;border-radius:50%;display:grid;place-items:center;color:#c2dfdc;font-size:10px;letter-spacing:1px;flex-shrink:0;background:#13293666}.cab-speaker-name{font-size:10px;font-weight:550;letter-spacing:1.2px}.cab-speaker-role{font-size:9px;color:#7896a9;margin-top:3px}.cab-transcript{max-width:570px;max-height:172px;overflow:auto;scrollbar-width:thin;scrollbar-color:#365268 transparent;color:#adbfcb;font-size:14px;line-height:1.95;padding-right:10px;overscroll-behavior:contain}.cab-transcript:focus-visible{outline:1px solid var(--cab-line);outline-offset:5px}.cab-voice{display:flex;align-items:center;gap:7px;font-size:8px!important;letter-spacing:1px;text-transform:uppercase;margin-top:13px;padding:0!important;color:#8eacbd!important}.cab-voice:before{content:"";height:5px;width:5px;border-radius:50%;background:#688897}.cab-voice[aria-pressed=true]:before{background:#cee2ce;box-shadow:0 0 10px #cee2ce66}
.cab-theatre{align-self:end;margin-bottom:10px;max-width:255px;justify-self:end;width:100%;padding:19px 21px;border:1px solid #a8c6d72e;border-radius:5px;background:linear-gradient(125deg,#06111ec7,#0b1b2899);backdrop-filter:blur(12px)}.cab-theatre-title{font-size:8px;letter-spacing:2px;color:#b5ced7;margin-bottom:3px}.cab-theatre-sub{font-size:9px;color:#6f91a7;line-height:1.8}.cab-sector{padding:12px 0;border-bottom:1px solid #8eaabc1c;display:flex;gap:10px;align-items:center;opacity:.56}.cab-sector:last-child{border-bottom:0;padding-bottom:0}.cab-sector.active{opacity:1}.cab-sector-id{display:grid;place-items:center;flex-shrink:0;width:21px;height:21px;border:1px solid #8da7b744;border-radius:50%;font-size:8px;color:#9eb6c3}.cab-sector.active .cab-sector-id{color:var(--cab-gold);border-color:#dcc29a88;background:#dcc29a12}.cab-sector-name{font-size:10px;color:#c0d1d9;line-height:1.4}.cab-sector-coord{font-size:7px;letter-spacing:.8px;color:#7495a9;margin-top:4px}.cab-theatre-copy{font-size:11px;line-height:1.8;color:#9bb1bf;margin-top:13px}
.cab-bottom{margin:0 5%;padding-top:16px;border-top:1px solid var(--cab-line);display:grid;grid-template-rows:36px 55px 28px;gap:0}.cab-progress-row{display:flex;align-items:center;gap:18px}.cab-step{font-size:8px;letter-spacing:1px;color:#aabdc7;white-space:nowrap}.cab-steps{display:flex;gap:6px;flex:1;max-width:420px}.cab-step-button{height:25px;flex:1;position:relative;padding:10px 0!important}.cab-step-button:before{content:"";display:block;width:100%;height:2px;background:#8199a447}.cab-step-button.past:before{background:#95b7bf}.cab-step-button.current:before{background:var(--cab-gold);box-shadow:0 0 9px #dcc29a35}.cab-step-button:hover:before{background:#e2ecef}.cab-source-note{margin-left:auto;color:#5c7b8d;font-size:6px;letter-spacing:1px;text-align:right}.cab-actions{display:flex;align-items:center;gap:22px}.cab-back{font-size:9px!important;letter-spacing:1.4px;padding:12px 0!important;color:#9cb4c2!important;min-width:65px;display:flex;gap:8px;align-items:center}.cab-back svg{transform:rotate(180deg);width:15px}.cab-next{display:flex;align-items:center;justify-content:center;gap:25px;background:#dce8e1!important;color:#13222a!important;border:1px solid #dce8e1!important;border-radius:3px;padding:13px 23px!important;font-size:9px!important;font-weight:600!important;letter-spacing:1.5px;min-width:215px;height:44px}.cab-next:hover:not(:disabled){background:#f1f7f1!important;color:#07121a!important}.cab-skip{font-size:8px!important;letter-spacing:1.1px;color:#9eb1bb!important;margin-left:auto;padding:12px 0!important}.cab-hint{font-size:6px;color:#4f6d80;letter-spacing:1px;display:flex;justify-content:space-between;align-items:center;gap:15px}.cab-hint span:last-child{color:#738c9b}.cab-complete h1{color:#e9eadc}.cab-complete .cab-theatre{opacity:.65}
@keyframes cab-drift{from{transform:scale(1.015)}to{transform:scale(1.09) translate(-.7%,.5%)}}@keyframes cab-arrive{from{opacity:.3;transform:translateY(7px)}to{opacity:1;transform:none}}
.cab-cinema.cab-reduced .cab-keyart,.cab-cinema.cab-reduced .cab-chapter{animation:none}.cab-cinema.cab-reduced *{transition:none}
@media(prefers-reduced-motion:reduce){.cab-cinema .cab-keyart,.cab-cinema .cab-chapter{animation:none}.cab-cinema *{transition:none!important}}
@media(max-width:1000px){.cab-content{grid-template-columns:minmax(0,65%) minmax(0,1fr);gap:4%;padding-left:6%;padding-right:5%}.cab-chapter h1{font-size:45px}.cab-transcript{font-size:13px;max-height:185px}.cab-theatre{padding:15px 14px}.cab-sector-name{font-size:9px}.cab-security{font-size:7px}.cab-security b{font-size:7px}.cab-source-note{max-width:145px}.cab-hint{font-size:6px}}
@media(max-width:760px){.cab-cinema{grid-template-rows:77px 1fr 151px}.cab-wordmark{font-size:15px;gap:10px}.cab-wordmark svg{width:26px}.cab-edition{font-size:6px}.cab-security{max-width:210px;font-size:6px;letter-spacing:.8px}.cab-security b{font-size:6px}.cab-content{grid-template-columns:minmax(0,1fr);padding:29px 7% 20px}.cab-chapter{max-width:530px}.cab-chapter h1{font-size:48px;max-width:470px}.cab-transcript{max-height:225px;font-size:14px}.cab-theatre{display:none}.cab-content .cab-eyebrow{font-size:8px}.cab-cinema .cab-shade{background:linear-gradient(90deg,#020b15ed,#020b15b3 55%,#020b155c),linear-gradient(0deg,#040c16fa,transparent 75%)}.cab-source-note{font-size:5px;max-width:110px}.cab-actions{gap:15px}.cab-next{min-width:190px;font-size:8px!important;padding:12px 18px!important;gap:18px}.cab-skip{font-size:7px!important}.cab-hint span:first-child{font-size:5px}.cab-speaker{margin-top:25px}}
@media(max-width:480px){.cab-mast{margin:0 6%}.cab-security{max-width:120px}.cab-security b{display:none}.cab-content{padding:25px 7% 20px}.cab-chapter h1{font-size:41px}.cab-transcript{font-size:13px;max-height:250px;line-height:1.9}.cab-eyebrow{font-size:7px!important;letter-spacing:1.3px}.cab-speaker-name{font-size:9px}.cab-source-note{display:none}.cab-actions{gap:12px}.cab-back{min-width:30px;font-size:0!important}.cab-back svg{width:18px}.cab-next{flex:1;min-width:0;padding:12px 13px!important;gap:12px}.cab-skip{font-size:6px!important;max-width:65px;line-height:1.8;letter-spacing:.7px}.cab-hint span:first-child{display:none}.cab-hint{justify-content:flex-end}.cab-step{font-size:7px}.cab-progress-row{gap:12px}}
`;

  function text(value) { return value == null ? '' : String(value); }
  function array(value) { return Array.isArray(value) ? value : []; }
  function node(tag, cls, value) { var el = document.createElement(tag); if (cls) el.className = cls; if (value != null) el.textContent = text(value); return el; }
  function button(label, cls, action) { var b = node('button', cls, label); b.type = 'button'; b.addEventListener('click', action); return b; }
  function lines() { return array(S.payload && S.payload.lines); }
  function current() { return lines()[S.index] || { s: '', t: 'Your collection picture starts here. Review the mission, then take the watch.' }; }
  function profile(key) { var p = (S.payload.speakers || {})[key] || {}; return { name: text(p.name || key || 'WATCHFLOOR'), role: text(p.role || 'Mission briefing'), look: text(p.look || 'generic') }; }
  function payloadKey(p) { return JSON.stringify([p.id || '', p.title || '', array(p.lines).map(function (line) { return [text(line.s), text(line.t), array(line.focus)]; })]); }
  function ensureCSS() { if (document.getElementById('cab-cinematic-css')) return; var style = node('style'); style.id = 'cab-cinematic-css'; style.textContent = CSS; document.head.appendChild(style); }
  function isReduced() { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function title(line, person) {
    if (S.done) return 'You have the watch.';
    if (line.title || line.heading) return text(line.title || line.heading);
    if (S.index === 0) return 'The world is in motion.';
    if (S.index === Math.max(0, lines().length - 1)) return 'The next move is yours.';
    return { navy: 'The picture drives the decision.', airforce: 'Make every look count.', army: 'Keep the picture connected.', ai: 'Question what you see.', adjutant: 'Every perspective matters.' }[person.look] || 'Understand the picture.';
  }
  function safeClip(index) {
    var clip = array(S.payload && S.payload.audio)[index];
    // Legacy clips are optional local assets. Payload URLs cannot cause external requests.
    return clip && /^audio\/[a-zA-Z0-9_-]+\.mp3$/.test(text(clip.src)) ? clip : null;
  }
  function hasVoice() { return array(S.payload && S.payload.audio).some(function (_, i) { return !!safeClip(i); }); }
  function stopVoice() { if (S.audio) { S.audio.pause(); S.audio.removeAttribute('src'); S.audio.load(); } S.speaking = -1; }
  function speak() {
    stopVoice(); if (!S.voice || S.done) return;
    var clip = safeClip(S.index); if (!clip) return;
    if (!S.audio) S.audio = new Audio();
    S.audio.preload = 'none'; S.audio.src = clip.src; S.speaking = S.index; S.voiceError = '';
    var promise = S.audio.play();
    if (promise && promise.catch) promise.catch(function () { S.voiceError = 'Audio unavailable'; S.speaking = -1; syncVoice(); });
  }
  function syncVoice() { if (S.voiceButton) { S.voiceButton.textContent = S.voiceError || (S.voice ? 'Narration on' : 'Play local narration'); S.voiceButton.setAttribute('aria-pressed', S.voice ? 'true' : 'false'); } }
  function toggleVoice() { S.voice = !S.voice; if (S.voice) speak(); else stopVoice(); syncVoice(); }

  function build(root) {
    if (S.observer) S.observer.disconnect();
    root.replaceChildren();
    var wrap = S.wrap = node('section', 'cab-cinema'); wrap.setAttribute('aria-label', 'Mission briefing');
    wrap.classList.toggle('cab-reduced', isReduced()); root.appendChild(wrap);
    wrap.appendChild(node('div', 'cab-keyart')); wrap.appendChild(node('div', 'cab-shade'));
    var mast = node('header', 'cab-mast');
    var brand = node('div', 'cab-wordmark'); brand.innerHTML = ORBIT;
    var brandText = node('div'); brandText.appendChild(node('div', '', 'WATCHFLOOR')); brandText.appendChild(node('div', 'cab-edition', 'MISSION BRIEFING / 03')); brand.appendChild(brandText); mast.appendChild(brand);
    var security = node('div', 'cab-security'); security.appendChild(node('b', '', 'UNCLASSIFIED / FICTIONAL EXERCISE')); security.appendChild(node('span', '', S.payload.subtitle || 'South China Sea · Collection operations')); mast.appendChild(security); wrap.appendChild(mast);
    S.content = node('main', 'cab-content'); wrap.appendChild(S.content);
    var footer = node('footer', 'cab-bottom');
    var progress = node('div', 'cab-progress-row'); S.step = node('span', 'cab-step'); progress.appendChild(S.step); S.steps = node('div', 'cab-steps'); S.steps.setAttribute('aria-label', 'Briefing chapters'); progress.appendChild(S.steps);
    progress.appendChild(node('small', 'cab-source-note', 'GENERATED CINEMATIC KEY ART')); footer.appendChild(progress);
    var actions = node('div', 'cab-actions');
    S.back = button('BACK', 'cab-back', back); S.back.insertAdjacentHTML('afterbegin', ARROW); actions.appendChild(S.back);
    S.next = button('', 'cab-next', next); actions.appendChild(S.next);
    S.skip = button('SKIP BRIEFING', 'cab-skip', function () { finish(true); }); actions.appendChild(S.skip); footer.appendChild(actions);
    var hint = node('div', 'cab-hint'); hint.appendChild(node('span', '', '← / → NAVIGATE  ·  SPACE CONTINUE  ·  ESC SKIP')); hint.appendChild(node('span', '', 'PUBLIC ORBITS / FICTIONAL SCENARIO')); footer.appendChild(hint); wrap.appendChild(footer);
    if (typeof ResizeObserver !== 'undefined') { S.observer = new ResizeObserver(layout); S.observer.observe(wrap); }
  }
  function renderChapter() {
    var line = current(), person = profile(line.s), count = lines().length;
    S.wrap.classList.toggle('cab-complete', S.done);
    S.content.replaceChildren();
    var chapter = node('article', 'cab-chapter'); chapter.setAttribute('aria-live', 'polite');
    chapter.appendChild(node('div', 'cab-eyebrow', S.payload.title || 'OPERATION CORAL SENTRY'));
    chapter.appendChild(node('h1', '', title(line, person)));
    var speaker = node('div', 'cab-speaker');
    var initials = person.name.split(/\s+/).filter(Boolean).map(function (word) { return word[0]; }).slice(-2).join('');
    speaker.appendChild(node('div', 'cab-speaker-mark', S.done ? '✓' : initials));
    var identity = node('div'); identity.appendChild(node('div', 'cab-speaker-name', S.done ? 'BRIEFING COMPLETE' : person.name)); identity.appendChild(node('div', 'cab-speaker-role', S.done ? 'Tasking authority transferred' : person.role)); speaker.appendChild(identity); chapter.appendChild(speaker);
    var transcript = node('p', 'cab-transcript', S.done ? (S.skipped ? 'Briefing skipped. Your exercise is ready. The collection picture is now yours to build.' : 'Your exercise is ready. Build the collection plan, test the evidence, and report what you can defend.') : line.t);
    transcript.tabIndex = 0; chapter.appendChild(transcript);
    S.voiceButton = null;
    if (hasVoice() && !S.done) { S.voiceButton = button('', 'cab-voice', toggleVoice); chapter.appendChild(S.voiceButton); syncVoice(); }
    S.content.appendChild(chapter);
    var theatre = node('aside', 'cab-theatre'); theatre.setAttribute('aria-label', 'Areas discussed in this briefing');
    theatre.appendChild(node('div', 'cab-theatre-title', 'THE COLLECTION THEATRE')); theatre.appendChild(node('div', 'cab-theatre-sub', 'South China Sea · Fictional scenario'));
    var sectors = array(S.payload.sectors).slice(0, 4), focus = array(line.focus);
    if (!sectors.length) theatre.appendChild(node('p', 'cab-theatre-copy', 'Keep the collection picture connected. Consider access, timing, weather and the limits of the evidence.'));
    sectors.forEach(function (sector) {
      var row = node('div', 'cab-sector' + (focus.indexOf(sector.id) >= 0 ? ' active' : ''));
      row.appendChild(node('span', 'cab-sector-id', sector.id)); var details = node('div'); details.appendChild(node('div', 'cab-sector-name', sector.name));
      if (Number.isFinite(+sector.lat) && Number.isFinite(+sector.lon)) details.appendChild(node('div', 'cab-sector-coord', Math.abs(+sector.lat).toFixed(2) + '°' + (+sector.lat >= 0 ? 'N' : 'S') + ' / ' + Math.abs(+sector.lon).toFixed(2) + '°' + (+sector.lon >= 0 ? 'E' : 'W')));
      row.appendChild(details); theatre.appendChild(row);
    });
    S.content.appendChild(theatre);
    S.step.textContent = S.done ? 'BRIEFING COMPLETE' : 'CHAPTER ' + String(Math.min(S.index + 1, count)).padStart(2, '0') + ' / ' + String(count).padStart(2, '0');
    S.steps.replaceChildren();
    lines().forEach(function (item, index) {
      var b = button('', 'cab-step-button' + (index < S.index ? ' past' : '') + (index === S.index ? ' current' : ''), function () { goTo(index); });
      b.setAttribute('aria-label', 'Chapter ' + (index + 1) + ': ' + profile(item.s).name); b.title = 'Chapter ' + (index + 1); b.disabled = S.done;
      if (index === S.index) b.setAttribute('aria-current', 'step'); S.steps.appendChild(b);
    });
    S.back.disabled = S.done || S.index === 0; S.skip.disabled = S.done; S.next.disabled = S.done;
    S.next.textContent = S.done ? 'READY FOR OPERATIONS' : S.index >= count - 1 ? text(S.payload.cta || 'TAKE THE WATCH').toUpperCase() : 'CONTINUE BRIEFING';
    if (!S.done) S.next.insertAdjacentHTML('beforeend', ARROW);
    layout();
  }
  function layout() {
    if (!S.wrap || !S.wrap.isConnected) return;
    var width = S.wrap.clientWidth, height = width < 500 ? 820 : width < 760 ? 780 : 740;
    S.wrap.style.height = height + 'px';
    if (S.api && S.api.setHeight) S.api.setHeight(height);
  }
  function goTo(index) { if (S.done || !S.payload) return; S.index = Math.max(0, Math.min(index, Math.max(0, lines().length - 1))); renderChapter(); speak(); }
  function next() { if (S.done || !S.payload) return; if (S.index >= lines().length - 1) finish(false); else goTo(S.index + 1); }
  function back() { if (!S.done && S.index > 0) goTo(S.index - 1); }
  function finish(skipped) {
    if (S.done || !S.payload) return;
    S.done = true; S.skipped = !!skipped; stopVoice(); renderChapter();
    if (!S.sent) {
      S.sent = true;
      var nonce = window.crypto && window.crypto.randomUUID ? window.crypto.randomUUID() : String(Date.now()) + '-' + String(++S.nonce);
      if (S.api && S.api.setValue) S.api.setValue({ type: 'briefing_done', skipped: S.skipped, nonce: nonce });
    }
  }
  function onKey(event) {
    if (!S.wrap || !S.wrap.isConnected || !S.wrap.offsetWidth || S.done || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    var tag = event.target && event.target.tagName;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag)) return;
    if ((event.key === ' ' || event.key === 'Enter') && tag !== 'BUTTON') { event.preventDefault(); next(); }
    else if (event.key === 'ArrowRight') { event.preventDefault(); next(); }
    else if (event.key === 'ArrowLeft') { event.preventDefault(); back(); }
    else if (event.key === 'Escape') { event.preventDefault(); finish(true); }
  }
  function installHooks() {
    CA.test = { view: 'briefing', state: function () { return { index: S.index, total: lines().length, typing: false, done: S.done, phase: S.done ? 'complete' : 'run', skipped: S.skipped, voice: S.voice, voiceClips: array(S.payload.audio).filter(function (_, i) { return !!safeClip(i); }).length, speaking: S.speaking, voiceErr: S.voiceError, voiceSrc: S.audio ? S.audio.currentSrc : '', voicePaused: S.audio ? S.audio.paused : true }; }, next: next, skip: function () { finish(true); }, back: back, toggleVoice: toggleVoice };
  }
  function render(root, payload, api) {
    if (!root) return; ensureCSS();
    var p = payload && typeof payload === 'object' ? payload : {}, key = payloadKey(p), fresh = key !== S.key;
    S.api = api || S.api; S.payload = p;
    if (fresh) { stopVoice(); S.key = key; S.index = 0; S.done = false; S.skipped = false; S.sent = false; S.voice = false; S.voiceError = ''; }
    if (fresh || root !== S.root || !S.wrap || S.wrap.parentNode !== root) { S.root = root; build(root); renderChapter(); }
    else layout();
    if (!S.bound) { document.addEventListener('keydown', onKey); S.bound = true; }
    installHooks();
  }
  function destroy() { stopVoice(); if (S.observer) S.observer.disconnect(); if (S.bound) document.removeEventListener('keydown', onKey); S.bound = false; if (S.wrap) S.wrap.remove(); S.wrap = null; S.root = null; }
  CA.views.briefing = { render: render, destroy: destroy };
})();
