// The sensor console: the live picture from one collector, with the controls an operator has.
// It turns the wheel, the pinch, the drag and the keys into requests to zoom and to steer, steps
// between the targets in reach, and takes the exposure. Where the sensor is pointed, how wide it
// looks and what the picture shows are the sitting's business (camera-session.js), not this module's:
// the console holds no framing of its own, so the picture it shows is always the sensor's.
import {clamp, clockText, DURATION, RATES} from './timeline.js';
import './camera-console.css';
import './fpv-polish.css';

const paths = {
  task: 'M12 22s7-8 7-13a7 7 0 1 0-14 0c0 5 7 13 7 13zM15 9a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  exit: 'M20 12H4m7-7-7 7 7 7', source: 'M6 10l6 6 6-6', prev: 'M15 18l-6-6 6-6', next: 'M9 6l6 6-6 6',
  plus: 'M4 12h16M12 4v16', minus: 'M4 12h16', grid: 'M3 3h18v18H3zM9 3v18M15 3v18M3 9h18M3 15h18', reset: 'M3 11a9 9 0 1 1 2 7M3 5v6h6', up: 'M6 15l6-6 6 6', down: 'M6 9l6 6 6-6', ahead: 'M2 15h20M5 15a7 7 0 0 1 14 0M12 4v2M4.5 7.5l1.4 1.4M19.5 7.5l-1.4 1.4M9 19h6',
  film: 'M6 3h15v14H6zM3 7v14h14M6 14l5-5 4 4 2-2 4 4M16 7h1',
  fix: 'M12 3v5M12 16v5M3 12h5M16 12h5M12 10.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 1 0 0-3',
  iris: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M13.7 2.2l-6.3 11M21.4 8.4H9M19.8 18.2l-6.2-10.8M10.3 21.8l6.3-11M2.6 15.6H15M4.2 5.8l6.2 10.8',
};
const icon = name => `<svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
const button = (action, label, inside = icon(action)) => `<button type="button" data-action="${action}" title="${label}" aria-label="${label}">${inside}</button>`;

export function mountViewfinder(container, {source, sourceType, mode, onExit, onMenu, onShutter, onCycle, onTime, onSource, onTask, onZoom, onSteer, onReset, onResize, onMark, sensors = [], onMode, onAhead, onPitch, onYaw, onLock}) {
  const previous = document.activeElement, root = document.createElement('section');
  root.className = 'wf-camera';
  root.tabIndex = -1;
  root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'Sensor console');
  root.innerHTML = `
    <canvas aria-label="Sensor picture. Click or hold the arrows to look around. Zoom with plus and minus. Hold Shift and use the arrow keys to steer the sensor. From an aircraft, L locks or unlocks the forward camera, H looks ahead to the horizon and Page Up and Page Down lift and lower the line of sight. R returns it to its target."></canvas>
    <svg class="cam-cue" aria-hidden="true" hidden></svg>
    <div class="cam-grid" aria-hidden="true" hidden></div>
    <div class="cam-shade"></div>
    <div class="cam-corners" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
    <div class="cam-reticle" aria-hidden="true"></div>
    <div class="cam-frame" aria-hidden="true" hidden><span>Exposure frame</span></div>
    <div class="cam-bar">
      ${button('exit', 'Back to the map', icon('exit') + '<span>Map</span>')}
      ${button('source', 'Choose another collector', '<b></b><span></span>' + icon('source'))}
      ${onTask ? button('task', 'Task this aircraft', icon('task') + '<span>Task</span>') : ''}
      ${sensors.length > 1 ? `<div class="cam-modes" role="group" aria-label="Sensor (M steps through)">${sensors.map(x => `<button type="button" data-mode="${x.mode}" aria-pressed="false" title="${x.label}"><b>${x.mode}</b><span>${x.short}</span></button>`).join('')}</div>` : ''}
      <div class="cam-clock"><small></small><time></time></div>
    </div>
    <div class="cam-instruments">
      <button type="button" class="cam-readout-toggle" data-action="readouts" aria-expanded="false" aria-controls="cam-details" title="Sensor details"><span></span>${icon('down')}</button>
      <div id="cam-details">
        <div class="cam-condition"></div>
        <div class="cam-data" aria-live="off"></div>
      </div>
    </div>
    <div class="cam-radio" role="status" hidden></div>
    ${onMenu ? button('menu', 'Game menu (Esc)', '<span aria-hidden="true">☰</span>') : ''}
    <div class="cam-north" aria-hidden="true"><i>N</i></div>
    <div class="cam-ruler" hidden><i></i><span></span></div>
    <div class="cam-assignment" hidden><div class="cam-flight"></div><div class="cam-requirement" role="status" hidden></div></div>
    <div class="cam-time cam-glass" role="group" aria-label="Playback">
      <button type="button" data-action="speed" aria-expanded="false" title="Change game speed"><span></span>${icon('down')}</button>
      <div class="cam-speeds cam-glass" role="group" aria-label="Game speed" hidden>
        ${RATES.map(r => `<button type="button" data-rate="${r}">${r}×</button>`).join('')}
      </div>
    </div>
    <div class="cam-gimbal cam-glass" role="group" aria-label="Camera controls">
    ${onLock ? button('lock','Lock camera forward (L)','Lock forward') : ''}
    <div class="cam-zoom" role="group" aria-label="Zoom controls">
      <small>Zoom</small>
      ${button('plus', 'Zoom in (+)')}
      <div class="cam-scale-track cam-scale"><input type="range" min="0" max="100" step="1" value="0" aria-label="Zoom" aria-orientation="vertical"></div>
      <span></span>
      ${button('minus', 'Zoom out (−)')}
    </div>
    ${onPitch ? `<div class="cam-zoom cam-pitch" role="group" aria-label="Pitch controls" hidden>
      <small>Pitch</small>
      ${button('up', 'Lift the line of sight (Page Up)')}
      <div class="cam-scale-track cam-scale"><input type="range" min="0" max="90" step="1" value="0" aria-label="Line of sight: level at the top, straight down at the bottom" aria-orientation="vertical"></div>
      <span></span>
      ${button('down', 'Lower the line of sight (Page Down)')}
    </div>` : ''}
    <div class="cam-swivel" role="group" aria-label="Swivel controls">
      ${button('left', 'Swivel left (A)', icon('prev'))}
      <div class="cam-bearing"><small>Yaw</small><output></output></div>
      ${button('right', 'Swivel right (D)', icon('next'))}
      <div class="cam-compass"><input type="range" min="0" max="359" step="1" aria-label="Camera bearing in degrees" title="Click a bearing · North, east, south, west, north"></div>
      <div class="cam-cardinals" aria-hidden="true"><i>N</i><i>E</i><i>S</i><i>W</i><i>N</i></div>
      ${button('panUp', 'Pan up', icon('up'))}${button('panDown', 'Pan down', icon('down'))}
    </div>
    </div>
    <div class="cam-subject" role="group" aria-label="Targets in reach">
      <div class="cam-glass">${button('prev', 'Previous target (←)')}${button('next', 'Next target (→)')}</div>
      <div aria-live="polite"><small></small><strong></strong></div>
    </div>
    <div class="cam-tools">
      <div class="cam-hint" role="status"></div>
      ${button('grid', 'Grid (G)')}${button('fix', 'Mark the fix on the exposure just taken (F)')}${button('shutter', 'Take the exposure (Space)', '<i></i>')}${button('reset', 'Return to the target (R)')}${onAhead ? button('ahead', 'Look ahead to the horizon (H) · Page Up and Page Down lift and lower the line of sight') : ''}
    </div>
    <div class="cam-count">${icon('film')}<span></span></div>
    <section class="cam-transit" hidden role="status">
      <div data-feed-status></div>
      <h2 data-feed-heading></h2>
      <div data-feed-assignment></div>
      <div data-feed-route></div>
      <p>The view resumes automatically in range of an active PIR or on return to the airfield.</p>
    </section>
    <div class="cam-empty" hidden>${icon('iris')}<h2></h2><p></p>${button('switch', 'Choose another collector', 'Choose another collector' + icon('source'))}</div>
    <div class="cam-flash"></div>`;
  const find = s => root.querySelector(s);
  const buttons = Object.fromEntries([...root.querySelectorAll('button')].map(b => [b.dataset.action, b]));
  const readouts = buttons.readouts;
  const showReadouts = open => readouts.setAttribute('aria-expanded', String(open));
  const speeds = find('.cam-speeds'), choices = [...speeds.children];
  function showSpeeds(open) {
    speeds.hidden = !open;
    buttons.speed.setAttribute('aria-expanded', String(open));
    if (open) (speeds.querySelector('[aria-pressed=true]') || choices[0]).focus({preventScroll:true});
  }
  function dismissSpeeds() {
    if (speeds.hidden) return false;
    showSpeeds(false);
    buttons.speed.focus({preventScroll:true});
    return true;
  }
  const outsideSpeed = e => {
    if (!speeds.hidden && !e.target.closest('[data-action=speed],.cam-speeds')) showSpeeds(false);
  };
  root.addEventListener('pointerdown', e => {
    outsideSpeed(e);
    if (!e.target.closest('.cam-instruments')) showReadouts(false);
  });
  // WebKit focuses the surrounding tabindex=-1 panel on mouse down.
  // Hiding the choices then sends the click to the panel instead of the
  // chosen rate. Outside presses are already handled by pointerdown.
  root.addEventListener('focusin', e => { if (e.target !== root) outsideSpeed(e); });
  const canvas = find('canvas');
  // CSS fits this canvas to the console. FIELD can present the rendered
  // buffer directly while all lens and input math uses the full viewport.
  canvas.dataset.fieldDisplay = '1';
  let viewport = {width: canvas.width, height: canvas.height};
  const range = find('input'), grid = find('.cam-grid'), empty = find('.cam-empty'), hint = find('.cam-hint');
  const label = (el, text) => { if (el.textContent !== text) el.textContent = text; };
  label(find('[data-action=source] b'), mode);
  label(find('[data-action=source] span'), source);
  buttons.source.title = `${source} · ${sourceType} · Choose another collector`;
  buttons.grid.setAttribute('aria-pressed', 'false'); buttons.fix.setAttribute('aria-pressed', 'false'); buttons.fix.hidden = true;
  // The cue for a subject under way is drawn over the picture, not in it: C hides it and shows it again.
  const cue = find('.cam-cue');
  let cueShown = true, marking = false, pressed = null;
  function setMarking(on) { marking = on && !buttons.fix.disabled; buttons.fix.setAttribute('aria-pressed', String(marking)); canvas.classList.toggle('is-marking', marking); }
  function drawCue() {
    const c = state.cue, w = canvas.clientWidth, h = canvas.clientHeight;
    const off = !state.frame || !c || !cueShown || !w;
    cue.toggleAttribute('hidden', off);                   // (an SVG element has no `hidden` property of its own)
    if (off) return;
    cue.setAttribute('viewBox', `0 0 ${w} ${h}`);
    const line = pts => pts.map(([u, v]) => (u * w).toFixed(1) + ',' + (v * h).toFixed(1)).join(' '), inside = p => p && p[0] > -.02 && p[0] < 1.02 && p[1] > -.02 && p[1] < 1.02;
    const mark = (p, shape, text, below = -9) => !inside(p) ? '' : `<g transform="translate(${(p[0] * w).toFixed(1)} ${(p[1] * h).toFixed(1)})">${shape}<text x="13" y="${below}">${text}</text></g>`;
    cue.innerHTML = (c.far.length > 2 ? `<polyline class="far" points="${line(c.far)}"/>` : '') + (c.ring.length > 2 ? `<polyline class="ring" points="${line(c.ring)}"/>` : '')
      + (c.at && c.datum ? `<line class="run" x1="${c.datum[0] * w}" y1="${c.datum[1] * h}" x2="${c.at[0] * w}" y2="${c.at[1] * h}"/>` : '')
      + mark(c.datum, c.fix ? '<path d="M-6-6 6 6M6-6-6 6"/>' : '<path d="M0-8 7 5H-7z"/>', c.from) + mark(c.at, '<circle r="9"/><path d="M-15 0h8M7 0h8M0-15v8M0 7v8"/>', c.label, 26);
  }
  container.append(root);

  const pointers = new Map(), touch = window.matchMedia('(pointer:coarse)').matches;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let state = {frame: null, t: 0, playing: false, rate: 1, shots: 0, targets: 0, level: 0};
  let disposed = false;
  const fraction = (clientX, clientY) => { const box = canvas.getBoundingClientRect(); return {u: (clientX - box.left) / box.width, v: (clientY - box.top) / box.height}; };
  function paint() {
    if (disposed || !state.frame) return;
    const image = state.frame({...viewport}, canvas);
    if (!image) return;
    if (image !== canvas) canvas.getContext('2d', {alpha:false}).drawImage(image, 0, 0, canvas.width, canvas.height);
    const scale = find('.cam-ruler'), metres = state.metres;
    scale.hidden = !metres;
    if (metres) {                                         // a round length that fits in about a fifth of the picture
      const want = metres * canvas.width * .18, nice = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000].findLast(n => n <= want) || 1;
      // Ground scale uses backing pixels. Size the whole ruler against the picture,
      // so device pixel ratio and the label's own container cannot shrink the bar.
      scale.style.width = (nice / metres / canvas.width * 100) + '%';
      label(scale.lastChild, nice >= 1000 ? nice / 1000 + ' km' : nice + ' m');
    }
    // what the shutter will record, when the field is wider than the frame the sensor collects
    const box = find('.cam-frame'), share = state.exposure;
    box.hidden = !(share > 0 && share < .97);
    if (!box.hidden) { box.style.width = share * 100 + '%'; box.style.height = share * 100 + '%'; }
    drawCue();
  }
  function size() {
    const w = root.clientWidth, h = root.clientHeight;
    if (!w || !h) return;
    // One canvas pixel to a screen pixel on anything up to a 2,560 by 1,600 display: a picture drawn small and
    // stretched to fit is soft for no reason the sensor has. (Past that the cost of the picture grows faster than
    // the eye's gain; a picture on the move is thinned by the sitting when the machine cannot keep up.)
    const factor = Math.min(window.devicePixelRatio || 1, Math.sqrt(2560 * 1600 / (w * h)));
    const width = Math.max(1, Math.round(w * factor)), height = Math.max(1, Math.round(h * factor));
    if (viewport.width === width && viewport.height === height) return;
    viewport = {width, height};
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    onResize?.();                                         // a new shape of picture: the sitting redraws it
  }
  function controls() {
    const l = state.level ?? 0;
    buttons.minus.disabled = !state.frame || l <= 1e-9; buttons.plus.disabled = !state.frame || l >= 1 - 1e-9;
    label(find('.cam-zoom span'), state.fieldText || '');
    const percent = Math.round(l * 100);
    if (range.valueAsNumber !== percent) range.valueAsNumber = percent;
    range.setAttribute('aria-valuetext', state.fieldText || percent + '%');
    find('.cam-scale-track').style.setProperty('--level', (l * 100) + '%');
    canvas.classList.toggle('can-pan', !!state.frame && !state.locked);
    buttons.shutter.disabled = !state.frame || !state.canShoot;
    buttons.reset.disabled = state.locked || !state.frame || !state.steered;
    buttons.reset.classList.toggle('is-off', !!state.steered);
    if (buttons.ahead) { buttons.ahead.disabled = state.locked || !state.frame || state.canAhead === false; buttons.ahead.setAttribute('aria-pressed', String(!!state.free)); }
    if (pitchBox) {
      // a readout as much as a control: it follows the line of sight however that is moved. Above level the mark stays
      // at the top of its track and the figure says how far above.
      const p = state.pitch;
      pitchBox.hidden = !state.frame || state.canAhead === false || p == null;
      if (p != null) {
        const down = Math.max(0, Math.min(90, -p));
        // (the mark and the figure are where the line of sight is now; the control's own value is where it is going)
        pitchRange.value = String(Math.round(90 - Math.max(0, Math.min(90, -(state.pitchTo ?? p)))));
        pitchBox.querySelector('.cam-scale-track').style.setProperty('--level', ((90 - down) / .9) + '%');
        label(pitchBox.querySelector('span'), (p > .5 ? '+' : p < -.5 ? '−' : '') + Math.round(Math.abs(p)) + '°');
        buttons.up.disabled = p >= 13.9; buttons.down.disabled = p <= -89;
      }
    }
    const yaw = state.yaw, canTurn = !!frameForYaw();
    swivel.classList.toggle('is-plan', !canTurn);
    swivel.setAttribute('aria-label', canTurn ? 'Swivel controls' : 'Pan controls');
    for (const [b, word] of [[buttons.left, 'left'], [buttons.right, 'right']]) {
      const title = (canTurn ? 'Swivel ' : 'Pan ') + word + (word === 'left' ? ' (A)' : ' (D)');
      if (b.title !== title) { b.title = title; b.setAttribute('aria-label', title); }
    }
    if (canTurn) {
      const degrees = Math.round((yaw % 360 + 360) % 360) % 360;
      label(swivel.querySelector('output'), String(degrees).padStart(3, '0') + '°');
      yawRange.value = String((Math.round(state.yawTo ?? yaw) % 360 + 360) % 360);
      swivel.style.setProperty('--bearing', (degrees / 3.6) + '%');
    }
    if (buttons.lock) {
      const b = buttons.lock, locked = !!state.locked;
      b.hidden = !state.frame || !state.canLock;
      b.setAttribute('aria-pressed', String(locked));
      b.title = locked ? 'Unlock camera (L)' : 'Lock camera forward (L)';
      b.setAttribute('aria-label', b.title);
      label(b, locked ? 'Unlock camera' : 'Lock forward');
      buttons.left.disabled = buttons.right.disabled = yawRange.disabled = locked;
      if (pitchRange) pitchRange.disabled = locked;
      if (locked) buttons.up.disabled = buttons.down.disabled = true;
    }
    // marking a fix: only against a subject under way, and only while the exposure just taken is still what the picture shows
    buttons.fix.hidden = !state.moving; buttons.fix.disabled = !state.frame || !state.canMark;
    if (marking && buttons.fix.disabled) setMarking(false);
  }
  function update(next) {
    if (disposed) return;
    const had = !!state.frame;
    state = {...state, ...next};
    const {t, rate, playing, frame} = state;
    const transit = state.transit;
    root.classList.toggle('is-waiting', !frame);
    root.classList.toggle('is-transit', !!transit);
    find('.cam-transit').hidden = !transit;
    if (transit) {
      for (const key of ['heading','status','assignment','route']) label(find(`[data-feed-${key}]`), transit[key]);
    }
    root.classList.toggle('is-playing', !!playing);
    root.classList.toggle('is-searching', !!frame && !state.target);
    // the sensors the collector carries: the one in use, and any that cannot be used on this target with the reason
    for (const b of root.querySelectorAll('.cam-modes button')) {
      const o = (state.sensors || []).find(x => x.mode === b.dataset.mode), base = sensors.find(x => x.mode === b.dataset.mode)?.label || '';
      // Forward lock can use a flight camera even when only a radar can
      // collect the assigned target. The current view is still available.
      const cameraOnly = state.free && o?.on && !o.ok;
      const unavailable = !!o && !o.ok && !cameraOnly;
      b.disabled = !frame;
      b.setAttribute('aria-pressed', String(!!o?.on)); b.classList.toggle('is-off', unavailable); b.setAttribute('aria-disabled', String(!frame || unavailable));
      b.title = cameraOnly ? `${base} · View only · ${o.why}` : unavailable ? `${base} · cannot be used here: ${o.why}` : o?.dark ? `${base} · ${o.why}` : `${base}${o?.usual ? ' · default for this orbit' : ''} (M steps through)`;
    }
    root.dataset.mode = state.mode || mode;
    label(find('[data-action=source] b'), transit ? '' : state.mode || mode);
    label(find('.cam-condition'), frame ? state.condition || '' : '');
    find('.cam-instruments').hidden = !frame;
    label(readouts.querySelector('span'), state.summary || state.mode || mode);
    const data = find('.cam-data');
    if (data.dataset.text !== (state.data || '')) { data.dataset.text = state.data || ''; data.innerHTML = state.data || ''; }
    data.hidden = !frame || !state.data;
    const north = find('.cam-north');
    north.hidden = !frame || state.north == null;
    if (!north.hidden) north.style.setProperty('--turn', state.north + 'deg');
    const flight = find('.cam-assignment');
    flight.hidden = !state.status;
    if (!flight.hidden) { label(find('.cam-flight'), state.status); const req = find('.cam-requirement'); req.hidden = !state.notice; if (state.notice) { label(req, state.notice); req.dataset.mismatch = String(!!state.warn); } }
    if (state.lost && !root.classList.contains('feed-lost')) {
      // A tiny repeating noise tile keeps a dead feed off the 3D renderer.
      const tile = document.createElement('canvas');
      tile.width = 219; tile.height = 167;
      const c = tile.getContext('2d'), noise = c.createImageData(tile.width, tile.height);
      for (let i=0; i<noise.data.length; i+=4) {
        const v = Math.floor(12 + Math.random()*128);
        noise.data.set([v,v,v,255], i);
      }
      c.putImageData(noise,0,0);
      root.style.setProperty('--snow','url('+tile.toDataURL()+')');
    }
    root.classList.toggle('feed-lost',!!state.lost);
    if (buttons.task) buttons.task.disabled = !!state.lost;
    empty.hidden = !!frame || !!transit;
    if (!frame) { label(find('.cam-empty h2'), state.emptyTitle || 'No sensor view'); label(find('.cam-empty p'), state.emptyDetail || ''); }
    buttons.switch.hidden = empty.hidden;
    const clockStatus = state.replay ? 'Replay' : t >= (state.duration ?? DURATION) ? 'End' : playing ? 'Live' : 'Paused';
    label(find('.cam-clock small'), clockStatus);
    label(find('.cam-clock time'), clockText(t) + ' UTC');
    if (buttons.speed.dataset.rateShown !== String(rate)) {
      buttons.speed.dataset.rateShown = rate;
      label(buttons.speed.querySelector('span'), rate + '×');
      buttons.speed.setAttribute('aria-label', `Change game speed, currently ${rate}×`);
      for (const choice of choices) choice.setAttribute('aria-pressed', String(Number(choice.dataset.rate) === Math.abs(rate)));
    }
    label(find('.cam-subject small'), state.targets === 1 ? '1 target in reach' : state.targets + ' targets in reach');
    const subject = find('.cam-subject strong');
    const free = frame && state.free && !state.target && !state.seeking;
    // The clock already shows live status. Reserve the lower line for targets and playback notices.
    label(subject, free ? (clockStatus === 'Live' ? '' : clockStatus) : state.target || state.seeking || 'No target in reach');
    label(find('.cam-count span'), state.shots === 1 ? '1 exposure' : state.shots + ' exposures');
    buttons.prev.disabled = buttons.next.disabled = !!state.locked || state.targets < 2;
    label(hint, !frame ? '' : marking ? 'Click the subject to mark its fix · F cancels' : state.why ? state.why : state.collects ? `Exposure collects the whole ${state.collects} frame` + (state.off ? ' · R returns to target' : state.canShoot ? ' · Space to expose' : '')
      : state.off ? 'Off the cue point · R returns' : state.steered ? 'Manual field of view · R resets'
      : touch ? 'Tap the arrows to steer · Pinch to zoom' + (state.canShoot ? ' · Tap the shutter' : '') : 'Click or hold the arrows to steer · Scroll to zoom' + (state.canShoot ? ' · Space takes the exposure' : ''));
    if (had !== !!frame) pointers.clear();
    if (!frame && had) {
      canvas.width = canvas.width; // Discard the last picture while preserving the viewport size.
      cue.setAttribute('hidden', '');
      find('.cam-frame').hidden = true;
      showReadouts(false);
      release();
    }
    controls();
    paint();
  }
  function saving() {
    buttons.shutter.disabled = buttons.fix.disabled = true;
    if (marking) setMarking(false);
    label(hint, 'Saving the exposure…');
    if (!reduced.matches) find('.cam-flash').animate([{opacity: .65}, {opacity: 0}], {duration: 220});
  }
  function shutter() {
    if (!buttons.shutter.disabled) onShutter();
  }
  const swivel = find('.cam-swivel'), yawRange = swivel.querySelector('input');
  const frameForYaw = () => state.frame && onYaw && state.canAhead && Number.isFinite(state.yaw);
  // A down-looking plan picture pans over the ground instead of rotating.
  const panBy = (du, dv) => onSteer?.({from: {u: .5 + du, v: .5 + dv}, to: {u: .5, v: .5}});
  const turn = dir => frameForYaw() ? onYaw(dir) : panBy(dir * .18, 0);
  const actions = {
    left: () => turn(-1), right: () => turn(1), panUp: () => panBy(0, -.18), panDown: () => panBy(0, .18),
    readouts: () => showReadouts(readouts.getAttribute('aria-expanded') !== 'true'),
    lock: onLock, exit: onExit, menu: onMenu, task: onTask, source: onSource, switch: onSource, shutter,
    prev: () => onCycle(-1), next: () => onCycle(1),
    reset: () => onReset?.(true), ahead: () => onAhead?.(), up: () => onPitch?.(1), down: () => onPitch?.(-1),
    // a step of the buttons and the keys is a quarter less, or a third more, ground across the picture
    plus: () => onZoom?.({factor: 4 / 3}), minus: () => onZoom?.({factor: 3 / 4}),
    grid: () => { grid.hidden = !grid.hidden; buttons.grid.setAttribute('aria-pressed', String(!grid.hidden)); },
    fix: () => { setMarking(!marking); update({}); },
    cue: () => { cueShown = !cueShown; drawCue(); },
  };
  // Click for one increment, or hold for repeat. Route a long press
  // through the same actions as a click and suppress its trailing click.
  let held, repeated, timer;
  function release() { clearTimeout(timer); held = null; }
  const gimbal = find('.cam-gimbal');
  gimbal.addEventListener('pointerdown', e => {
    const b = e.target.closest('button');
    if (!b || b === buttons.lock || b.disabled || !e.isPrimary || e.button !== 0) return;
    release(); repeated = null;
    held = b; b.setPointerCapture(e.pointerId);
    const step = () => {
      if (!held || held.disabled || !held.getClientRects().length || document.hidden || root.closest('.wf-shell')?.querySelector('dialog[open]')) return release();
      repeated = held;
      actions[held.dataset.action]();
      if (held) timer = setTimeout(step, 90);
    };
    timer = setTimeout(step, 290);
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) gimbal.addEventListener(type, release);
  window.addEventListener('blur', release);
  root.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || b.hidden || b.disabled) return;
    if (e.detail && repeated === b) { repeated = null; return; }
    if (b === buttons.speed) { showSpeeds(speeds.hidden); return; }
    if (b.dataset.rate) {
      dismissSpeeds();
      onTime(Number(b.dataset.rate));
      if (e.detail) root.focus({preventScroll:true});
      return;
    }
    if (e.detail) root.focus({preventScroll: true});
    if (b.dataset.mode) { size(); onMode?.({to: b.dataset.mode}); return; }
    actions[b.dataset.action]?.();
  });
  yawRange.addEventListener('input', () => { if (frameForYaw()) onYaw({to: yawRange.valueAsNumber}); });
  range.addEventListener('input', () => onZoom?.({level: range.valueAsNumber / 100}));
  // the pitch of the line of sight: the top of its track is level, the bottom straight down
  const pitchBox = find('.cam-pitch'), pitchRange = pitchBox?.querySelector('input');
  pitchRange?.addEventListener('input', () => onPitch?.({to: pitchRange.valueAsNumber - 90}));
  // ResizeObserver may still be queued after an orientation change.
  // Match the lens to the actual viewport before anchoring any gesture.
  canvas.addEventListener('wheel', e => {
    e.preventDefault();
    size();
    const box = canvas.getBoundingClientRect(), delta = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? box.height : 1);
    onZoom?.({factor: Math.exp(-clamp(delta, -240, 240) * .003), ...fraction(e.clientX, e.clientY)});
  }, {passive: false});
  canvas.addEventListener('pointerdown', e => {
    if (e.button !== 0 || pointers.size >= 2) return;
    size();
    root.focus({preventScroll: true}); canvas.setPointerCapture(e.pointerId); pointers.set(e.pointerId, e);
    // A pinch ends with a finger lifting too. Only a single tap marks a fix.
    pressed = pointers.size === 1 ? {x: e.clientX, y: e.clientY, id: e.pointerId} : null;
  });
  // a press and release in one place, while marking, is the mark
  canvas.addEventListener('pointerup', e => {
    if (marking && pressed?.id === e.pointerId && Math.hypot(e.clientX - pressed.x, e.clientY - pressed.y) < 5) { setMarking(false); onMark?.(fraction(e.clientX, e.clientY)); update({}); }
    pressed = null;
  });
  const gesture = () => { const [a, b = a] = pointers.values(); return {cx: (a.clientX + b.clientX) / 2, cy: (a.clientY + b.clientY) / 2, d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)}; };
  canvas.addEventListener('pointermove', e => {
    if (!pointers.has(e.pointerId)) return;
    if (pressed && Math.hypot(e.clientX - pressed.x, e.clientY - pressed.y) >= 5) pressed = null;
    const from = gesture(); pointers.set(e.pointerId, e);
    const to = gesture();
    // the ground under the fingers stays under them: steer by the drag, zoom by the spread
    if (to.cx !== from.cx || to.cy !== from.cy) onSteer?.({from: fraction(from.cx, from.cy), to: fraction(to.cx, to.cy)});
    if (from.d > 1 && to.d > 1 && to.d !== from.d) onZoom?.({factor: to.d / from.d, ...fraction(to.cx, to.cy)});
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(type, e => pointers.delete(e.pointerId));
  function key(e) {
    if (root.inert) return;
    if (e.target !== window && e.target !== document.body && e.target !== document && !root.contains(e.target)) return;
    e.stopPropagation();
    if (e.metaKey || e.altKey || e.ctrlKey) return;
    if (!speeds.hidden && e.key.startsWith('Arrow')) {
      e.preventDefault();
      const dir = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : -1;
      choices[clamp(choices.indexOf(e.target) + dir, 0, choices.length-1)].focus({preventScroll:true});
      return;
    }
    if (e.key === 'Tab') {
      const list = [...root.querySelectorAll('button:enabled,input:enabled')].filter(el => el.getClientRects().length), i = list.indexOf(document.activeElement);
      e.preventDefault();
      list[(i < 0 ? (e.shiftKey ? list.length - 1 : 0) : (i + (e.shiftKey ? -1 : 1) + list.length) % list.length)]?.focus();
      return;
    }
    if (e.key === ' ' && e.target.tagName === 'BUTTON') return;
    if ((e.target === range || e.target === pitchRange || e.target === yawRange) && e.key.startsWith('Arrow')) return;
    if (e.shiftKey && state.frame && e.key.startsWith('Arrow')) {
      // the arrow says which way the sensor looks next: the picture moves the other way
      e.preventDefault();
      const du = (Number(e.key === 'ArrowRight') - Number(e.key === 'ArrowLeft')) * .06, dv = (Number(e.key === 'ArrowDown') - Number(e.key === 'ArrowUp')) * .06;
      onSteer?.({from: {u: .5 + du, v: .5 + dv}, to: {u: .5, v: .5}});
      return;
    }
    if (onPitch && state.frame && state.canAhead && (e.key === 'PageUp' || e.key === 'PageDown')) { e.preventDefault(); onPitch(e.key === 'PageUp' ? 1 : -1); return; }
    if (e.key.toLowerCase() === 'c') { e.preventDefault(); if (!e.repeat && state.frame) actions.cue(); return; }
    if (e.key.toLowerCase() === 'm' && sensors.length > 1) { e.preventDefault(); if (!e.repeat && state.frame) { size(); onMode?.({next: true}); } return; }
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      const faster = e.key === 'ArrowUp', rate = Math.abs(state.rate);
      if (!e.repeat && (faster ? rate < RATES.at(-1) : rate > RATES[0])) onTime(faster ? 'faster' : 'slower');
      return;
    }
    const action = {a: 'left', d: 'right', l: 'lock', escape: onMenu ? 'menu' : 'exit', ' ': 'shutter', '+': 'plus', '=': 'plus', '-': 'minus', g: 'grid', r: 'reset', f: 'fix', h: 'ahead',
      arrowleft: 'prev', arrowright: 'next'}[e.key.toLowerCase()];
    if (!action) return;
    e.preventDefault();
    const b = buttons[action];
    if (!b || b.disabled || !b.getClientRects().length || (e.repeat && !['plus', 'minus', 'left', 'right'].includes(action))) return;
    actions[action]();
  }
  const observer = new ResizeObserver(size);
  observer.observe(root);
  size(); update({});
  root.focus({preventScroll: true});
  window.addEventListener('keydown', key, true);
  return {update, saving, dismissSpeeds, size: () => ({...viewport}), dispose() {
    if (disposed) return;
    disposed = true;
    release(); window.removeEventListener('blur', release);
    observer.disconnect(); window.removeEventListener('keydown', key, true); pointers.clear();
    const restore = root.contains(document.activeElement);
    root.remove();
    if (restore && previous?.isConnected) previous.focus({preventScroll: true});
  }};
}
