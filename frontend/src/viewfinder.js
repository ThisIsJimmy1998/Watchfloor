// The sensor console: the live picture from one collector, with the controls an operator has.
// It frames and zooms within the sensor's field, steps between the targets in reach, and takes
// the exposure. What the picture shows is the sensor view's business, not this module's.
import {clamp, clockText, countdownText} from './timeline.js';
import './camera-console.css';

const paths = {
  task: 'M12 22s7-8 7-13a7 7 0 1 0-14 0c0 5 7 13 7 13zM15 9a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  earth: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M3 12h18M12 3c-6 5-6 13 0 18 6-5 6-13 0-18',
  exit: 'M20 12H4m7-7-7 7 7 7', source: 'M6 10l6 6 6-6', prev: 'M15 18l-6-6 6-6', next: 'M9 6l6 6-6 6',
  slower: 'M11 6l-8 6 8 6zM21 6l-8 6 8 6z', faster: 'M3 6l8 6-8 6zM13 6l8 6-8 6z', pause: 'M8 5v14M16 5v14', play: 'M7 4l12 8-12 8z',
  plus: 'M4 12h16M12 4v16', minus: 'M4 12h16', grid: 'M3 3h18v18H3zM9 3v18M15 3v18M3 9h18M3 15h18', reset: 'M3 11a9 9 0 1 1 2 7M3 5v6h6',
  film: 'M6 3h15v14H6zM3 7v14h14M6 14l5-5 4 4 2-2 4 4M16 7h1',
  iris: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M13.7 2.2l-6.3 11M21.4 8.4H9M19.8 18.2l-6.2-10.8M10.3 21.8l6.3-11M2.6 15.6H15M4.2 5.8l6.2 10.8',
};
const icon = name => `<svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
const button = (action, label, inside = icon(action)) => `<button type="button" data-action="${action}" title="${label}" aria-label="${label}">${inside}</button>`;

export function mountViewfinder(container, {source, sourceType, mode, onExit, onShutter, onCycle, onTime, onSource, onEarth, onTask}) {
  const previous = document.activeElement, root = document.createElement('section');
  root.className = 'wf-camera';
  root.tabIndex = -1;
  root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'Sensor console');
  root.innerHTML = `
    <canvas aria-label="Sensor picture. Zoom with plus and minus. Hold Shift and use the arrow keys to pan."></canvas>
    <div class="cam-grid" aria-hidden="true" hidden></div>
    <div class="cam-shade"></div>
    <div class="cam-corners" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
    <div class="cam-reticle" aria-hidden="true"></div>
    <div class="cam-bar">
      ${button('exit', 'Back to the map (Esc)', icon('exit') + '<span>Map</span>')}
      ${button('source', 'Choose another collector', '<b></b><span></span>' + icon('source'))}
      ${onEarth ? button('earth', 'Wide view from the collector', icon('earth') + '<span>Wide</span>') : ''}
      ${onTask ? button('task', 'Task this aircraft', icon('task') + '<span>Task</span>') : ''}
      <div class="cam-clock"><small></small><time></time></div>
    </div>
    <div class="cam-condition"></div>
    <div class="cam-data" aria-live="off"></div>
    <div class="cam-north" aria-hidden="true"><i>N</i></div>
    <div class="cam-ruler" hidden><i></i><span></span></div>
    <div class="cam-assignment" hidden><div class="cam-flight"></div><div class="cam-requirement" role="status" hidden></div></div>
    <div class="cam-time cam-glass" role="group" aria-label="Playback">
      ${button('slower', 'Slower playback')}${button('toggle', 'Play (P)', icon('play'))}${button('faster', 'Faster playback')}<span></span>
    </div>
    <div class="cam-zoom cam-glass" role="group" aria-label="Zoom controls">
      ${button('plus', 'Zoom in (+)')}
      <div class="cam-scale-track cam-scale"><input type="range" min="1" max="8" step="0.1" value="1" aria-label="Zoom" aria-orientation="vertical"></div>
      <span></span>
      ${button('minus', 'Zoom out (−)')}
    </div>
    <div class="cam-subject" role="group" aria-label="Targets in reach">
      <div class="cam-glass">${button('prev', 'Previous target (←)')}${button('next', 'Next target (→)')}</div>
      <div aria-live="polite"><small></small><strong></strong></div>
    </div>
    <div class="cam-tools">
      <div class="cam-hint" role="status"></div>
      ${button('grid', 'Grid (G)')}${button('shutter', 'Take the exposure (Space)', '<i></i>')}${button('reset', 'Reset framing (R)')}
    </div>
    <div class="cam-count">${icon('film')}<span></span></div>
    <div class="cam-empty" hidden>${icon('iris')}<h2></h2><p></p>${button('switch', 'Choose another collector', 'Choose another collector' + icon('source'))}</div>
    <div class="cam-flash"></div>`;
  const find = s => root.querySelector(s);
  const buttons = Object.fromEntries([...root.querySelectorAll('button')].map(b => [b.dataset.action, b]));
  const canvas = find('canvas'), ctx = canvas.getContext('2d', {alpha: false});
  const range = find('input'), grid = find('.cam-grid'), empty = find('.cam-empty'), hint = find('.cam-hint');
  const label = (el, text) => { if (el.textContent !== text) el.textContent = text; };
  label(find('[data-action=source] b'), mode);
  label(find('[data-action=source] span'), source);
  buttons.source.title = `${source} · ${sourceType} · Choose another collector`;
  buttons.grid.setAttribute('aria-pressed', 'false');
  container.append(root);

  const pointers = new Map(), touch = window.matchMedia('(pointer:coarse)').matches;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let state = {frame: null, t: 0, playing: false, rate: 1, shots: 0, targets: 0};
  let zoom = 1, x = 0, y = 0, disposed = false, pending = null;
  const max = () => state.wide ? 16 : 8;
  const level = () => state.wide ? state.wideZoom || 1 : zoom;
  function paint() {
    if (pending !== null) { cancelAnimationFrame(pending); pending = null; }
    if (disposed || !state.frame) return;
    const crop = {zoom, x, y, width: canvas.width, height: canvas.height};
    const image = typeof state.frame === 'function' ? state.frame(crop) : state.frame;
    if (!image) return;
    if (typeof state.frame === 'function') ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    else {                                               // a ready-made wide picture: fill the console
      const s = Math.max(canvas.width / image.width, canvas.height / image.height);
      ctx.drawImage(image, (canvas.width - image.width * s) / 2, (canvas.height - image.height * s) / 2, image.width * s, image.height * s);
    }
    const scale = find('.cam-ruler');
    const metres = state.metres?.(crop);
    scale.hidden = !metres;
    if (metres) {                                         // a round length that fits in about a fifth of the picture
      const want = metres * canvas.width * .18, nice = [5, 10, 20, 50, 100, 200, 500, 1000, 2000].findLast(n => n <= want) || 5;
      scale.firstChild.style.width = (nice / metres / canvas.width * 100) + '%';
      label(scale.lastChild, nice >= 1000 ? nice / 1000 + ' km' : nice + ' m');
    }
  }
  function size() {
    const w = root.clientWidth, h = root.clientHeight;
    if (!w || !h) return;
    const factor = Math.min(window.devicePixelRatio || 1, Math.sqrt(1920 * 1200 / (w * h)));
    const width = Math.max(1, Math.round(w * factor)), height = Math.max(1, Math.round(h * factor));
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    paint();
  }
  function controls() {
    const l = level();
    buttons.minus.disabled = l <= 1; buttons.plus.disabled = l >= max();
    label(find('.cam-zoom span'), l.toFixed(1) + '×');
    range.max = String(max()); range.value = l.toFixed(1);
    find('.cam-scale-track').style.setProperty('--level', ((l - 1) / (max() - 1) * 100) + '%');
    canvas.classList.toggle('can-pan', !state.wide && zoom > 1);
    buttons.shutter.disabled = !state.frame || !!state.wide || !state.canShoot;
  }
  function update(next) {
    if (disposed) return;
    const wasWide = state.wide, wasPlaying = state.playing, had = !!state.frame;
    state = {...state, ...next};
    const {t, rate, playing, frame, wide} = state;
    root.classList.toggle('is-wide', !!wide);
    root.classList.toggle('is-waiting', !frame);
    root.classList.toggle('is-playing', !!playing);
    root.dataset.mode = state.mode || mode;
    label(find('[data-action=source] b'), state.mode || mode);
    label(find('.cam-condition'), frame ? state.condition || '' : '');
    const data = find('.cam-data');
    if (data.dataset.text !== (state.data || '')) { data.dataset.text = state.data || ''; data.innerHTML = state.data || ''; }
    data.hidden = !frame || !state.data;
    const north = find('.cam-north');
    north.hidden = !frame || wide || state.north == null;
    if (!north.hidden) north.style.setProperty('--turn', state.north + 'deg');
    const flight = find('.cam-assignment');
    flight.hidden = !state.status;
    if (!flight.hidden) { label(find('.cam-flight'), state.status); const req = find('.cam-requirement'); req.hidden = !state.notice; if (state.notice) { label(req, state.notice); req.dataset.mismatch = String(!!state.warn); } }
    if (buttons.earth) { buttons.earth.hidden = !state.canWide; label(find('[data-action=earth] span'), wide ? 'Target' : 'Wide'); buttons.earth.disabled = wide && !state.targets; }
    empty.hidden = !!frame;
    if (!frame) { label(find('.cam-empty h2'), state.emptyTitle || 'No picture'); label(find('.cam-empty p'), state.emptyDetail || ''); }
    buttons.switch.hidden = !!frame;
    label(find('.cam-clock small'), !playing ? 'Paused' : rate < 0 ? 'Replay' : 'Live');
    label(find('.cam-clock time'), clockText(t) + ' UTC');
    label(find('.cam-time span'), rate + '×');
    if (wasPlaying !== playing) { const text = playing ? 'Pause (P)' : 'Play (P)'; buttons.toggle.title = text; buttons.toggle.setAttribute('aria-label', text); buttons.toggle.innerHTML = icon(playing ? 'pause' : 'play'); }
    label(find('.cam-subject small'), wide ? 'Wide view' : state.targets === 1 ? '1 target in reach' : state.targets + ' targets in reach');
    label(find('.cam-subject strong'), state.target || (state.targets ? 'Select a target' : 'No target in reach'));
    label(find('.cam-count span'), state.shots === 1 ? '1 exposure' : state.shots + ' exposures');
    buttons.prev.disabled = buttons.next.disabled = state.targets < (wide ? 1 : 2);
    label(hint, !frame ? '' : wide ? (state.targets ? 'Select Target to look at a requirement' : 'No requirement in reach') :
      !state.canShoot ? state.why || '' : touch ? 'Drag to frame · Tap the shutter' : 'Drag to frame · Scroll to zoom · Space takes the exposure');
    if (wide !== wasWide || had !== !!frame) pointers.clear();
    controls();
    paint();
  }
  function compose(z, dx, dy) {
    if (state.wide) { onEarth?.(z); return; }
    const pz = zoom, px = x, py = y;
    zoom = Number.isFinite(z) ? clamp(z, 1, 8) : 1;
    const limit = Math.min(.44, (zoom - 1) / 2);
    x = Number.isFinite(dx) ? clamp(dx, -limit, limit) : 0;
    y = Number.isFinite(dy) ? clamp(dy, -limit, limit) : 0;
    controls();
    if (zoom === pz && x === px && y === py) return;
    if (pending === null) pending = requestAnimationFrame(() => { pending = null; paint(); });
  }
  function magnify(z, ax = 0, ay = 0) {
    if (state.wide) { onEarth?.(clamp(z, 1, 16)); return; }
    const ratio = clamp(z, 1, 8) / zoom;
    if (ratio !== 1) compose(z, ax + (x - ax) * ratio, ay + (y - ay) * ratio);
  }
  function shutter() {
    if (buttons.shutter.disabled) return;
    if (!reduced.matches) find('.cam-flash').animate([{opacity: .65}, {opacity: 0}], {duration: 220});
    onShutter({zoom, x, y, width: canvas.width, height: canvas.height});
  }
  const actions = {
    exit: onExit, task: onTask, source: onSource, switch: onSource, earth: () => onEarth?.(), shutter,
    prev: () => onCycle(-1), next: () => onCycle(1),
    toggle: () => onTime('toggle'), slower: () => onTime('slower'), faster: () => onTime('faster'),
    reset: () => compose(1, 0, 0),
    plus: () => magnify(Math.round((level() + (state.wide ? 1 : .5)) * 10) / 10),
    minus: () => magnify(Math.round((level() - (state.wide ? 1 : .5)) * 10) / 10),
    grid: () => { grid.hidden = !grid.hidden; buttons.grid.setAttribute('aria-pressed', String(!grid.hidden)); },
  };
  root.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || b.hidden || b.disabled) return;
    if (e.detail) root.focus({preventScroll: true});
    actions[b.dataset.action]?.();
  });
  range.addEventListener('input', () => magnify(range.valueAsNumber));
  canvas.addEventListener('wheel', e => {
    e.preventDefault();
    const box = canvas.getBoundingClientRect(), delta = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? box.height : 1);
    magnify(level() * Math.exp(-delta * .003), (e.clientX - box.left) / box.width - .5, (e.clientY - box.top) / box.height - .5);
  }, {passive: false});
  canvas.addEventListener('pointerdown', e => {
    if (e.button !== 0 || pointers.size >= 2) return;
    root.focus({preventScroll: true}); canvas.setPointerCapture(e.pointerId); pointers.set(e.pointerId, e);
  });
  const gesture = () => { const [a, b = a] = pointers.values(); return {cx: (a.clientX + b.clientX) / 2, cy: (a.clientY + b.clientY) / 2, d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)}; };
  canvas.addEventListener('pointermove', e => {
    if (!pointers.has(e.pointerId)) return;
    const from = gesture(); pointers.set(e.pointerId, e);
    const to = gesture(), box = canvas.getBoundingClientRect();
    if (state.wide) { if (from.d > 1) magnify((state.wideZoom || 1) * to.d / from.d); return; }
    const z = from.d > 1 ? clamp(zoom * to.d / from.d, 1, 8) : zoom;
    const dx = (from.cx - box.left) / box.width - .5, dy = (from.cy - box.top) / box.height - .5;
    compose(z, dx + (x - dx) * z / zoom + (to.cx - from.cx) / box.width, dy + (y - dy) * z / zoom + (to.cy - from.cy) / box.height);
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(type, e => pointers.delete(e.pointerId));
  function key(e) {
    if (e.target !== window && e.target !== document.body && e.target !== document && !root.contains(e.target)) return;
    e.stopPropagation();
    if (e.metaKey || e.altKey || e.ctrlKey) return;
    if (e.key === 'Tab') {
      const list = [...root.querySelectorAll('button:enabled,input')].filter(el => el.getClientRects().length), i = list.indexOf(document.activeElement);
      e.preventDefault();
      list[(i < 0 ? (e.shiftKey ? list.length - 1 : 0) : (i + (e.shiftKey ? -1 : 1) + list.length) % list.length)]?.focus();
      return;
    }
    if (e.key === ' ' && e.target.tagName === 'BUTTON') return;
    if (e.target === range && e.key.startsWith('Arrow')) return;
    if (e.shiftKey && !state.wide && state.frame && e.key.startsWith('Arrow')) {
      e.preventDefault();
      compose(zoom, x + (Number(e.key === 'ArrowLeft') - Number(e.key === 'ArrowRight')) * .03, y + (Number(e.key === 'ArrowUp') - Number(e.key === 'ArrowDown')) * .03);
      return;
    }
    const action = {escape: 'exit', ' ': 'shutter', '+': 'plus', '=': 'plus', '-': 'minus', p: 'toggle', g: 'grid', r: 'reset',
      arrowleft: 'prev', arrowright: 'next', arrowup: 'faster', arrowdown: 'slower'}[e.key.toLowerCase()];
    if (!action) return;
    e.preventDefault();
    const b = buttons[action];
    if (!b || b.disabled || !b.getClientRects().length || (e.repeat && !['plus', 'minus'].includes(action))) return;
    actions[action]();
  }
  const observer = new ResizeObserver(size);
  observer.observe(root);
  size(); update({});
  root.focus({preventScroll: true});
  window.addEventListener('keydown', key, true);
  return {update, framing: () => ({zoom, x, y, width: canvas.width, height: canvas.height}), reframe: () => compose(1, 0, 0), dispose() {
    if (disposed) return;
    disposed = true;
    if (pending !== null) cancelAnimationFrame(pending);
    observer.disconnect(); window.removeEventListener('keydown', key, true); pointers.clear();
    const restore = root.contains(document.activeElement);
    root.remove();
    if (restore && previous?.isConnected) previous.focus({preventScroll: true});
  }};
}
