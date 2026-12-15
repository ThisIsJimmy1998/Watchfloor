import {describeFrame} from './frame-conditions.js';
import {droneClass,isDrone} from './camera-roster.js';
import {paintLens} from './lens.js';
import {filterLabel} from './photo-modes.js';
import {clamp, clockText, countdownText} from './timeline.js';
import './camera-console.css';

const paths = {
  assign: 'M12 22s7-8 7-13a7 7 0 1 0-14 0c0 5 7 13 7 13zM15 9a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  earth: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M3 12h18M12 3c-6 5-6 13 0 18 6-5 6-13 0-18',
  exit: 'M20 12H4m7-7-7 7 7 7',
  source: 'M6 10l6 6 6-6',
  prev: 'M15 18l-6-6 6-6', next: 'M9 6l6 6-6 6',
  slower: 'M11 6l-8 6 8 6zM21 6l-8 6 8 6z', faster: 'M3 6l8 6-8 6zM13 6l8 6-8 6z',
  pause: 'M8 5v14M16 5v14', play: 'M7 4l12 8-12 8z',
  plus: 'M4 12h16M12 4v16', minus: 'M4 12h16',
  grid: 'M3 3h18v18H3zM9 3v18M15 3v18M3 9h18M3 15h18',
  reset: 'M3 11a9 9 0 1 1 2 7M3 5v6h6',
  film: 'M6 3h15v14H6zM3 7v14h14M6 14l5-5 4 4 2-2 4 4M16 7h1',
  iris: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M13.7 2.2l-6.3 11M21.4 8.4H9M19.8 18.2l-6.2-10.8M10.3 21.8l6.3-11M2.6 15.6H15M4.2 5.8l6.2 10.8',
};
const icon = name => `<svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
const button = (action, label, inside = icon(action)) =>
  `<button type="button" data-action="${action}" title="${label}" aria-label="${label}">${inside}</button>`;

function flightCaption(trip,t) {
  const remaining=end=>clockText(Math.ceil(end-t))+' left';
  if(trip.complete)return 'At base · Ready to assign';
  if(trip.returning)return 'Returning to base · '+remaining(trip.returnAt);
  const prefix=trip.pirId?trip.pirId+' · ':'';
  if(!trip.arrived)return prefix+'To '+trip.name+' · '+remaining(trip.eta);
  if(trip.oneWay)return prefix+'Single pass · '+trip.name+' · '+remaining(trip.passEnd);
  return prefix+'Circling '+trip.name;
}

export function mountCamera(container, {source, sourceAsset, mode, shots = 0, initialFraming, onExit, onShutter, onCycle, onTime, onSource, onEarth, onAssign}) {
  const previous = document.activeElement;
  const root = document.createElement('section');
  root.className = 'wf-camera';
  root.tabIndex = -1;
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  root.setAttribute('aria-label', 'Photo viewfinder');
  root.innerHTML = `
    <canvas aria-label="Camera preview. Zoom with plus and minus. Hold Shift and use the arrow keys to pan."></canvas>
    <div class="cam-grid" aria-hidden="true" hidden></div>
    <div class="cam-shade"></div>
    <div class="cam-corners" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
    <div class="cam-bar">
      ${button('exit','Back to globe (Esc)',icon('exit')+'<span>Map</span>')}
      ${button('source','Choose another camera','<b></b><span></span>'+icon('source'))}
      ${onEarth ? button('earth','View Earth through camera',icon('earth')+'<span>Earth</span>') : ''}
      ${onAssign ? button('assign','Assign PIR',icon('assign')+'<span>Assign</span>') : ''}
      <div class="cam-clock"><small></small><time></time></div>
    </div>
    <div class="cam-condition"></div>
    <div class="cam-assignment" hidden>
      <div class="cam-flight"></div>
      <div class="cam-requirement" role="status" hidden></div>
    </div>
    <div class="cam-countdown" role="timer" aria-live="off" hidden>FLYBY IN <strong></strong></div>
    <div class="cam-time cam-glass" role="group" aria-label="Playback">
      ${button('slower','Slower playback')}
      ${button('toggle','Play (P)',icon('play'))}
      ${button('faster','Faster playback')}
      <span></span>
    </div>
    <div class="cam-zoom cam-glass" role="group" aria-label="Zoom controls">
      ${button('plus','Zoom in (+)')}
      <div class="cam-scale">
        <input type="range" min="1" max="6" step="0.1" value="1" aria-label="Zoom" aria-orientation="vertical">
      </div>
      <span></span>
      ${button('minus','Zoom out (−)')}
    </div>
    <div class="cam-subject" role="group" aria-label="Subjects">
      <div class="cam-glass">${button('prev','Previous subject (←)')}${button('next','Next subject (→)')}</div>
      <div aria-live="polite"><small></small><strong></strong></div>
    </div>
    <div class="cam-tools">
      <div class="cam-hint" role="status"></div>
      ${button('grid','Composition grid (G)')}
      ${button('shutter','Take photo (Space)','<i></i>')}
      ${button('reset','Reset framing (R)')}
    </div>
    <div class="cam-count">${icon('film')}<span></span></div>
    <div class="cam-empty" hidden>
      ${icon('iris')}
      <h2>No subjects in view</h2>
      <p></p>
      ${button('switch','Switch cameras','Switch cameras'+icon('source'))}
    </div>
    <div class="cam-flash"></div>`;
  const find = selector => root.querySelector(selector);
  const buttons = Object.fromEntries([...root.querySelectorAll('button')].map(b => [b.dataset.action, b]));
  const canvas = find('canvas'), ctx = canvas.getContext('2d', {alpha:false});
  const range = find('input'), grid = find('.cam-grid'), empty = find('.cam-empty');
  const hint = find('.cam-hint'), scale = find('.cam-scale');
  const countdown = find('.cam-countdown'), remainingTime = find('.cam-countdown strong');
  const assignment=find('.cam-assignment'), flightLabel=find('.cam-flight'), requirement=find('.cam-requirement');
  const label = (el, text) => { if (el.textContent !== text) el.textContent = text; };
  const sourceName = find('[data-action=source] span');
  const level = isDrone(sourceAsset) ? droneClass(sourceAsset) : null;
  if (level) {
    sourceName.dataset.flight = level+' · '+sourceAsset.roster.type.split(' ')[0];
  }
  const identity = level ? [source,level,sourceAsset.roster.type].join(' · ') : source;
  buttons.source.title = identity + ' · Choose another camera';
  buttons.source.setAttribute('aria-label',buttons.source.title);
  label(find('[data-action=source] b'), mode);
  find('[data-action=source] b').title=filterLabel(mode);
  label(sourceName, source);
  buttons.grid.setAttribute('aria-pressed', 'false');
  container.append(root);

  const pointers = new Map();
  const touch = window.matchMedia('(pointer:coarse)').matches;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let state = {frame:null, t:0, weather:0, available:0, playing:false, rate:1, shots};
  let zoom = 1, x = 0, y = 0, disposed = false;
  let pendingPaint = null;
  const zoomLevel = () => state.overview ? state.earthZoom : zoom;
  function cancelPaint() {
    if (pendingPaint === null) return;
    window.cancelAnimationFrame(pendingPaint);
    pendingPaint = null;
  }
  function paint() {
    cancelPaint();
    if (disposed || !state.frame) return;
    const {frame, t, conditions, seed, overview} = state;
    const crop = overview ? {zoom:1, x:0, y:0} : {zoom, x, y};
    // Keep clouds on the sphere at planetary scale, off the black sky.
    const weather = overview && !state.inTransit ?
      (conditions?.weather||0) * clamp((state.earthZoom - 1.5)/2,0,1) : conditions?.weather;
    const optical=typeof frame==='function';
    const image=optical?frame({...crop,width:canvas.width,height:canvas.height}):frame;
    paintLens(ctx, image, {mode, t, seed, ...conditions, weather, ...crop, optical});
  }
  function sizePreview() {
    const w = root.clientWidth, h = root.clientHeight;
    if (!w || !h) return;
    // The preview is also the saved photograph. Give clear views extra
    // samples on small displays and cap the total at the studio still size.
    const clear = typeof state.frame === 'function';
    const budget = clear ? 2160*1620 : 1920*1080;
    const density = Math.max(window.devicePixelRatio || 1, clear ? 1.5 : 1);
    const factor = Math.min(density, Math.sqrt(budget/(w*h)), 4096/Math.max(w,h));
    const width = Math.max(1, Math.round(w * factor));
    const height = Math.max(1, Math.round(h * factor));
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
  }
  function resize() {
    sizePreview();
    paint();
  }
  function updateShutter() {
    const wide = state.overview;
    buttons.shutter.disabled = !!state.flyby || !!state.inTransit || !state.frame || (!wide && (!state.available || zoom < 1.5));
    const title = wide && !state.inTransit ? 'Save Earth PNG (Space)' : 'Take photo (Space)';
    buttons.shutter.title = title;
    buttons.shutter.setAttribute('aria-label',title);
    const tip = touch ? 'Drag to frame · Tap the shutter' : 'Drag to frame · Space to shoot';
    label(hint, state.flight?.returning || state.flight?.complete ? 'Assign another PIR to fly again' :
      state.inTransit && state.flight?.arrived ? 'No subjects · Change speed or camera' :
      state.inTransit ? 'Camera follows the flight' :
      wide ? 'Shutter saves Earth as a PNG' : !state.available ? '' :
      zoom < 1.5 ? 'Zoom to 1.5× to take a photo' : tip);
  }
  function controls() {
    updateShutter();
    const level = zoomLevel(), max = state.overview ? 16 : 6;
    buttons.minus.disabled = level <= 1;
    buttons.plus.disabled = level >= max;
    const displayed = !state.overview && level < 1.5 ? Math.min(level, 1.4) : level;
    label(find('.cam-zoom span'), displayed.toFixed(1) + '×');
    range.max = String(max);
    range.value = displayed.toFixed(1);
    scale.style.setProperty('--level', ((level - 1) / (max - 1) * 100) + '%');
    canvas.classList.toggle('can-pan', !state.overview && zoom > 1);
  }
  function update(next) {
    if (disposed) return;
    const wasPlaying = state.playing, wasWide = state.overview, oldLevel = zoomLevel();
    const wasOptical = typeof state.frame === 'function';
    state = {...state, ...next};
    if (wasOptical !== (typeof state.frame === 'function')) sizePreview();
    const {alias, t, rate, playing, available, frame, secondsLeft, interruption:outage} = state;
    const wide = state.overview;
    const transit = state.inTransit, trip=state.flight;
    const returning=trip?.returning || trip?.complete;
    assignment.hidden=!trip || !frame;
    if(!assignment.hidden)label(flightLabel,flightCaption(trip,t));
    requirement.hidden=assignment.hidden || !!returning || !state.rule;
    if(!requirement.hidden){
      const {modes,minimum}=state.rule;
      const mismatch=!modes.includes(mode);
      const filters=modes.map(filterLabel).join(' or ');
      const prompt=mismatch?'Choose a camera with ':'';
      requirement.dataset.mismatch=String(mismatch);
      label(requirement,filters ? prompt+filters+' · Min. '+Math.round(minimum*100)+'% quality' :
        'This PIR does not accept photos.');
    }
    if(buttons.assign)buttons.assign.hidden=!!state.interruption?.untilClose;
    root.classList.toggle('is-wide', !!wide);
    if(buttons.earth){
      const action = !wide || transit ? 'Earth' : available ? 'Contact' : onAssign ? 'Transit' : 'Earth';
      const name = action==='Earth' ? 'View Earth through camera' :
        action==='Contact' ? 'Frame contact' : 'Return to transit';
      buttons.earth.title = name;
      buttons.earth.setAttribute('aria-label',name);
      buttons.earth.hidden = !frame || !!returning;
      buttons.earth.disabled = !!wide && !available && !onAssign;
      label(find('[data-action=earth] span'), action);
    }
    label(find('.cam-condition'), frame && state.conditions ? describeFrame(state.conditions, mode) : '');
    countdown.hidden = !(secondsLeft > 0);
    if (!countdown.hidden) label(remainingTime, countdownText(secondsLeft));
    root.classList.toggle('is-waiting', !frame);
    root.classList.toggle('is-playing', !!playing);
    empty.hidden = !!frame;
    buttons.switch.hidden = !!frame || !onSource;
    root.dataset.effect=outage?.art||'';
    label(find('.cam-empty h2'),outage?.title||'No subjects in view');
    if(outage){
      const remaining=countdownText(outage.end-t);
      label(find('.cam-empty p'),outage.untilClose?outage.detail:
        outage.detail+'  ·  Returns '+clockText(outage.end)+'Z  ·  '+remaining+' left');
    }else{
      label(find('.cam-empty p'), 'Use the time controls to change playback speed.');
    }
    label(find('.cam-clock small'), !playing ? 'Paused' : rate < 0 ? 'Rewind' : 'Live');
    label(find('.cam-clock time'), clockText(t)+' UTC');
    label(find('.cam-time span'), rate+'×');
    if (wasPlaying !== playing) {
      const text = playing ? 'Pause (P)' : 'Play (P)';
      buttons.toggle.title = text;
      buttons.toggle.setAttribute('aria-label',text);
      buttons.toggle.innerHTML = icon(playing ? 'pause' : 'play');
    }
    const count = available === 1 ? '1 subject' : available+' subjects';
    label(find('.cam-subject small'), trip?.complete ? 'At base' : trip?.returning ? 'Returning' :
      transit ? (trip?.arrived?'On station':'Transit') : wide ? 'Earth view' : count);
    label(find('.cam-subject strong'), wide ? count : available ? alias || 'Unidentified subject' : 'No subject');
    label(find('.cam-count span'), state.shots === 1 ? '1 photo' : state.shots+' photos');
    // One contact is a valid destination when the lens is still on the landscape.
    buttons.prev.disabled = buttons.next.disabled = !frame || available < (wide ? 1 : 2);
    if(wide !== wasWide || oldLevel !== zoomLevel()) controls();
    else updateShutter();
    if (!frame || wide !== wasWide) pointers.clear();
    paint();
  }

  // Coordinates are screen fractions relative to the centre of the preview.
  function compose(z, dx, dy) {
    if(state.overview){onEarth(z);return;}
    const previousZoom = zoom, previousX = x, previousY = y;
    zoom = Number.isFinite(z) ? clamp(z, 1, 6) : 1;
    const limit = Math.min(.42, (zoom-1)/2);
    x = Number.isFinite(dx) ? clamp(dx, -limit, limit) : 0;
    y = Number.isFinite(dy) ? clamp(dy, -limit, limit) : 0;
    controls();
    if (zoom === previousZoom && x === previousX && y === previousY) return;
    // Drag and wheel events can arrive faster than the display refreshes.
    // Keep each gesture's new framing, but render the 3D crop only once.
    if (typeof state.frame !== 'function') paint();
    else if (pendingPaint === null) pendingPaint = window.requestAnimationFrame(() => {
      pendingPaint = null;
      paint();
    });
  }
  function magnify(z, anchorX=0, anchorY=0) {
    if(state.overview){onEarth(z);return;}
    const ratio = clamp(z,1,6)/zoom;
    if (ratio === 1) return;
    compose(z, anchorX+(x-anchorX)*ratio, anchorY+(y-anchorY)*ratio);
  }
  function shutter() {
    if (buttons.shutter.disabled) return;
    if (pendingPaint !== null) paint();
    if (!reducedMotion.matches) {
      find('.cam-flash').animate([{opacity:.65},{opacity:0}], {duration:220});
    }
    onShutter(canvas, {zoom,x,y});
  }
  const actions = {
    exit:onExit, assign:onAssign, source:onSource, switch:onSource, earth:()=>onEarth(), shutter,
    prev:()=>onCycle(-1), next:()=>onCycle(1),
    toggle:()=>onTime('toggle'), slower:()=>onTime('slower'), faster:()=>onTime('faster'),
    reset:()=>compose(1,0,0),
    plus:()=>magnify(Math.round((zoomLevel()+(state.overview?1:.5))*10)/10),
    minus:()=>magnify(Math.round((zoomLevel()-(state.overview?1:.5))*10)/10),
    grid:()=>{
      grid.hidden = !grid.hidden;
      buttons.grid.setAttribute('aria-pressed', String(!grid.hidden));
    },
  };
  root.addEventListener('click', event => {
    const b = event.target.closest('button');
    if (!b || b.hidden || b.disabled) return;
    if (event.detail) root.focus({preventScroll:true});
    actions[b.dataset.action]();
  });
  range.addEventListener('input', () => magnify(range.valueAsNumber));
  canvas.addEventListener('wheel', e => {
    e.preventDefault();
    const box = canvas.getBoundingClientRect();
    const delta = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? box.height : 1);
    magnify(zoomLevel() * Math.exp(-delta*.003), (e.clientX-box.left)/box.width-.5, (e.clientY-box.top)/box.height-.5);
  }, {passive:false});
  canvas.addEventListener('pointerdown', e => {
    if (e.button !== 0 || pointers.size >= 2) return;
    root.focus({preventScroll:true});
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, e);
  });
  const gesture = () => {
    const [a, b = a] = pointers.values();
    return {cx:(a.clientX+b.clientX)/2, cy:(a.clientY+b.clientY)/2,
      distance:Math.hypot(a.clientX-b.clientX, a.clientY-b.clientY)};
  };
  canvas.addEventListener('pointermove', e => {
    if (!pointers.has(e.pointerId)) return;
    const from = gesture();
    pointers.set(e.pointerId,e);
    const to = gesture(), box = canvas.getBoundingClientRect();
    if(state.overview){
      if(from.distance > 1) magnify(state.earthZoom * to.distance/from.distance);
      return;
    }
    const z = from.distance > 1 ? clamp(zoom*to.distance/from.distance,1,6) : zoom;
    const dx = (from.cx-box.left)/box.width-.5, dy = (from.cy-box.top)/box.height-.5;
    compose(z, dx+(x-dx)*z/zoom+(to.cx-from.cx)/box.width, dy+(y-dy)*z/zoom+(to.cy-from.cy)/box.height);
  });
  for (const type of ['pointerup','pointercancel','lostpointercapture']) {
    canvas.addEventListener(type, e => pointers.delete(e.pointerId));
  }
  function key(e) {
    if (e.target !== window && e.target !== document.body && e.target !== document && !root.contains(e.target)) return;
    e.stopPropagation();
    if (e.metaKey || e.altKey || e.ctrlKey) return;
    if (e.key === 'Tab') {
      const list = [...root.querySelectorAll('button:enabled,input')].filter(el=>el.getClientRects().length);
      const idx = list.indexOf(document.activeElement);
      e.preventDefault();
      list[(idx < 0 ? (e.shiftKey ? list.length-1 : 0) : (idx + (e.shiftKey ? -1 : 1) + list.length) % list.length)]?.focus();
      return;
    }
    // Keyboard focus on a control takes priority over the shutter shortcut.
    // Let the browser activate the focused button on Space release.
    if (e.key === ' ' && e.target.tagName === 'BUTTON') return;
    if (e.target === range && e.key.startsWith('Arrow')) return;
    if (e.shiftKey && !state.overview && state.frame && e.key.startsWith('Arrow')) {
      e.preventDefault();
      const dx = Number(e.key === 'ArrowRight') - Number(e.key === 'ArrowLeft');
      const dy = Number(e.key === 'ArrowDown') - Number(e.key === 'ArrowUp');
      compose(zoom, x + dx*.025, y + dy*.025);
      return;
    }
    const action = {escape:'exit',' ':'shutter','+':'plus','=':'plus','-':'minus',p:'toggle',g:'grid',r:'reset',
      arrowleft:'prev',arrowright:'next',arrowup:'faster',arrowdown:'slower'}[e.key.toLowerCase()];
    if (!action) return;
    e.preventDefault();
    const b = buttons[action];
    if (b.disabled || !b.getClientRects().length || (e.repeat && !['plus','minus'].includes(action))) return;
    actions[action]();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(root);
  resize();
  compose(initialFraming?.zoom, initialFraming?.x, initialFraming?.y);
  update({});
  root.focus({preventScroll:true});
  window.addEventListener('keydown', key, true);
  function dispose() {
    if (disposed) return;
    disposed = true;
    cancelPaint();
    observer.disconnect();
    window.removeEventListener('keydown', key, true);
    pointers.clear();
    const restore = root.contains(document.activeElement);
    root.remove();
    if (restore && previous?.isConnected) previous.focus({preventScroll:true});
  }
  return {update, dispose};
}
