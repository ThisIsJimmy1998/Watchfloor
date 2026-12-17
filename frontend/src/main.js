// Watchfloor, the contested ISR watch. One clock runs the whole day. The analyst tasks the aircraft,
// rides the satellites' orbits, operates each collector's sensor, exploits the imagery and reports
// against the Commander's requirements while OPFOR and the White Cell work against the plan.
import {mountStillButton} from './world-still.js';
import './world-still.css';
import {mountHangar} from './hangar.js';
import {mountSiteViewer, sceneFor, viewableSites} from './site-viewer.js';
import {playerId} from './player-id.js';
import {mountBriefing} from './cast.js';
import {typeOut, TRAFFIC} from './transmission.js';
import {aircraftIcon} from './tracking-art.js';
import {createSound} from './sound.js';
import {createWorld} from './world.js';
import {makeClock, clockText, countdownText, isReplaying, playbackStatus, returnToLatest, RATES, DEFAULT_RATE, DURATION, clamp} from './timeline.js';
import {drawnRoute, flightAt} from './blue-flight.js';
import {positioned} from './red-patrols.js';
import {openGame, aircraftAt, pirAt, pirsAt, targetsAt, satelliteStatus, targetsFor, channelsAt, requirementState, shotsAt, delivered, reportsAt, effectsAt, span, taskingOptions, fuelLimit, siteState, fixesOn, crewAt, searchAt, holdAt, lookAt} from './game.js';
import {dtgOf, reportText, STOPPED_KN, requirementId} from './tracks.js';
import {isAircraft, isSatellite, collectors, findCollector, accessList, passesFor, TIER_TEXT, tierOf, isRadar, modesOf} from './sensors.js';
import {canGaze} from './sensor-aim.js';
import {startCamera} from './camera-session.js';
import {cameraCache} from './sensor-view.js';
import {mountExploitation} from './exploit.js';
import {mountReportDesk} from './report-desk.js';
import {outbriefHtml, downloadOutbrief} from './outbrief.js';
import {collectorTask, taskingHtml, sensorTaskingHtml, passRows, priorityBadge} from './tasking-ui.js';
import {loadImage, thumbFor} from './library.js';
import {createStore, snapshot, fits, safeStorage, PREVIOUS} from './saves.js';
import {openPauseMenu} from './pause-menu.js';
import {lines as radioLines} from './radio-lines.js';
import {atField, createRadio} from './airfield-radio.js';
import radioBank from './radio-bank.mp3';
import {createPictures} from './pictures.js';
import {STEPS, workflow} from './workflow.js';
import {dtg, pct} from './geo.js';
import {metocBrief, briefHour, nextBriefHour} from './weather-field.js';
import './style.css';
import './immersive.css';
import './sentry.css';

const CA = window.CA = window.CA || {};
CA.views = CA.views || {};
const icons = {
  globe: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18M5 7h14M5 17h14"/>',
  theatre: '<path d="m3 6 6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>',
  orbital: '<ellipse cx="12" cy="12" rx="11" ry="5" transform="rotate(-35 12 12)"/><circle cx="12" cy="12" r="3"/>',
  surface: '<path d="m3 19 5-10 5 6 4-11 4 15M2 21h20"/>',
  play: '<path d="m8 5 11 7-11 7z"/>', pause: '<path d="M8 5v14M16 5v14"/>',
  back: '<path d="m11 6-8 6 8 6zm10 0-8 6 8 6z"/>', forward: '<path d="m3 6 8 6-8 6zm10 0 8 6-8 6z"/>',
  satellite: '<path d="m9 9 6 6 4-4-6-6zM5 5l4 4M15 15l4 4M1 5l4-4 4 4-4 4zM15 19l4-4 4 4-4 4zM3 14a7 7 0 0 0 7 7M6 14a4 4 0 0 0 4 4"/>',
  aircraft: '<path d="m12 2 2 8 8 4v2l-8-2v5l3 2H7l3-2v-5l-8 2v-2l8-4z"/>',
  target: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 1v4M12 19v4M1 12h4M19 12h4"/>',
  layers: '<path d="m2 8 10-6 10 6-10 6zM2 12l10 6 10-6M2 16l10 6 10-6"/>',
  arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>', close: '<path d="m6 6 12 12M6 18 18 6"/>',
  expand: '<path d="M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7v1"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  list: '<path d="M8 5h13M8 12h13M8 19h13M3 5h1M3 12h1M3 19h1"/>',
  image: '<path d="M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6"/><circle cx="16" cy="9" r="1.5"/>',
  alert: '<path d="M12 3 2 20h20zM12 10v5M12 17.5v.5"/>',
  report: '<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h7"/>',
};
function icon(name, size = 18) { return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || icons.target}</svg>`; }
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
function el(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
function button(label, html, fn, cls = '') { const b = el('button', cls, html); b.type = 'button'; b.title = label; b.setAttribute('aria-label', label); b.addEventListener('click', fn); return b; }
const assetIcon = (a, size = 20) => isAircraft(a) ? aircraftIcon(a, size) : icon('satellite', size);
const shortType = a => (a.roster?.type || a.type || '').split(' (')[0];
let S = null;

// ---------------------------------------------------------------- start, and what the map is handed
function render(root, payload, api) {
  // Checkpoint replies queued before a New Game can arrive before the
  // reset. Only a new watch ID authorizes replacing the current record.
  if (S?.pendingReset && S.payload.id === payload.id) {
    if (payload.meta?.command_error) {
      pendingLoad = null;
      S.pendingReset = false;
      toast(payload.meta.command_error, true);
    }
    return;
  }
  const fresh = !!S?.pendingReset;
  if (!S || S.root !== root || S.payload.id !== payload.id || fresh) {
    if (S) destroy();
    // (a page whose storage is closed to it, as in a sandboxed frame, is handed none: the watch is then kept for the visit)
    if (fresh) openGame(payload, safeStorage()).reset();
    S = {root, payload, api, game: openGame(payload, safeStorage()), sound: createSound(), clock: makeClock(payload.duration), selected: null, tab: 'requirements', view: 'theatre',
      options: {coverage: true, weather: true, orbits: true, labels: true, trails: true, threats: true, counterspace: true, cinematic: false, quality: 'high'},
      hold: {passes: 'all', events: true}, raf: 0, lastUI: 0, lastPanel: 0, briefing: !payload.meta?.briefed, modal: null, lastCheckpoint: performance.now(),
      highWater: Math.max(payload.meta?.committed_time || 0, payload.meta?.playback_high_water || 0), alert: null, raised: new Set()};
    S.radio = createRadio(radioBank, safeStorage(), S.sound);
    S.unlockAudio = () => {
      const {ambient} = S.radio.settings;
      S.sound.level(ambient);
      if (ambient) void S.sound.enable(true).catch(() => {});
      window.removeEventListener('pointerdown', S.unlockAudio, true);
      window.removeEventListener('keydown', S.unlockAudio, true);
    };
    window.addEventListener('pointerdown', S.unlockAudio, true);
    window.addEventListener('keydown', S.unlockAudio, true);
    S.clock.seek(Math.max(S.highWater, payload.meta?.playback_time || 0));
    // A new session never inherits fast-forward or rewind from the previous one.
    S.clock.setRate(DEFAULT_RATE);
    root.replaceChildren();
    build();
    syncDisplay();
    S.world = createWorld(S.stage, S.display, {onSelect: selectAsset, onSite: id => openRequirement(id),
      onStatus: text => { if (S) S.status.textContent = text; }});
    if (S.briefing) showBriefing(true);
    window.addEventListener('keydown', menuKey, true);
    S.saveOnExit = () => { if (S && !S.firstBriefing) checkpoint(); };
    window.addEventListener('pagehide', S.saveOnExit);
    S.visibilityHandler = () => { if (document.hidden) { S?.radio.reset(); S?.saveOnExit(); } };
    document.addEventListener('visibilitychange', S.visibilityHandler);
    if (!S.briefing) { S.clock.play(); S.raf = requestAnimationFrame(frame); }
    watchOpened();
  } else {
    S.payload = payload; S.api = api; S.game.world = payload;
    // (after a save has been loaded the latest time is the save's: an echo of an earlier checkpoint does not raise it)
    if (!S.loaded) S.highWater = Math.max(S.highWater, payload.meta?.committed_time || 0, payload.meta?.playback_high_water || 0);
    S.displayRevision = -1; syncDisplay();
    if (payload.meta?.command_error) toast(payload.meta.command_error, true);
    updatePanel(true);
  }
  api.setHeight(920);
  CA.test = {view: 'continuous', game: () => S.game, world: () => S.payload,
    state: () => ({t: S.clock.t, playing: S.clock.playing, rate: S.clock.rate, view: S.view, selected: S.selected, briefing: S.briefing, tab: S.tab,
      alert: S.alert?.title || null, camera: !!S.camera, exploit: !!S.exploit, shots: S.game.log.shots.length, reports: S.game.log.reports.length, ...S.world.diagnostics()}),
    seek: t => { S.clock.seek(t); S.highWater = Math.max(S.highWater, S.clock.t); updateUI(true); }, play: () => S.clock.play(), pause: () => S.clock.pause(), setRate: r => S.clock.setRate(r),
    setView, select: selectAsset, skip: launch, tab: setTab, hold: h => Object.assign(S.hold, h), openCamera, openRequirement, openReport, openExploit, showOutbrief, showSites,
    // named saves: the store, a save of the watch as it stands, and going back to one
    saves: {store: saveStore, show: showSaves, save: saveWatch, load: loadSave, quick: quickSave, now: () => watchNow(), pictures: () => pictures()},
    // the sitting at a sensor, while one is open: where it is aimed, and the operator's hands on it
    sensor: () => S.camera,
    // the globe's baked weather against the rules' density(), read back from the graphics card
    weatherCheck: points => S.world?.weatherCheck?.(points)};
}

// The map draws each aircraft from its replayed route. A new order changes the replay, so the
// routes are handed over again whenever the decision log changes.
function syncDisplay() {
  if (S.displayRevision === S.game.revision) return;
  S.displayRevision = S.game.revision;
  const sim = S.game.sim;
  S.display = {...S.payload, pirs: [], collections: [], assets: S.payload.assets.map(a => {
    const ac = sim.aircraft.get(a.id);
    // (the map draws the aircraft's true path near its field: taxi, take-off, pattern and landing, blue-flight.js)
    return ac ? {...a, route: drawnRoute(S.payload, sim, a), lostAt: ac.lostAt, groundAt: t => !aircraftAt(sim, a.id, t).airborne, profileAt: t => aircraftAt(sim, a.id, t).profile} : a;
  })};
  S.world?.setPayload(S.display);
  S.cues = null; S.sitesKey = null;
}
const world = () => S.payload, sim = () => S.game.sim;
const replaying = () => isReplaying(S.clock.t, S.highWater);
const findAsset = id => findCollector(S.payload, id);
const openNow = t => pirsAt(sim(), t).filter(p => t < p.deadline);
// What a sensor can be pointed at and an aircraft sent to: the open requirements and, after a requirement in two
// parts, its moving part, which is a target of its own (tracks.js). `asked` is the requirement a target belongs to.
const openTargets = t => targetsAt(sim(), t).filter(p => t < p.deadline);
const asked = id => requirementId(sim().pirs.find(p => p.id === id)) || id;
const partOf = id => sim().pirs.find(p => p.of === id) || null;
const partName = p => p.parts ? (p.of ? p.parts.moving.name : p.parts.fixed.name) : '';

// ---------------------------------------------------------------- the shell
function build() {
  const shell = S.shell = el('main', 'wf-shell'); S.root.append(shell);
  const header = el('header', 'wf-header', `<div class="wf-brand">${icon('orbital', 28)}<div><strong>WATCHFLOOR<span> / ISR</span></strong><small>OPERATION CORAL SENTRY</small></div></div>
    <nav class="wf-topnav" aria-label="Watch"><span class="active"><i></i> ON WATCH</span></nav>
    <div class="wf-header-right"><span class="wf-signal">${icon('satellite', 15)} SGP4 ORBITS</span><span class="wf-badge">UNCLASSIFIED</span></div>`);
  shell.append(header);
  const nav = header.querySelector('nav');
  nav.append(button('Mission brief', 'MISSION BRIEF', () => showBriefing()), button('Outbrief and score', 'OUTBRIEF', showOutbrief),
    button('Data and sources', 'DATA & SOURCES', showSources),
    button('Game menu', 'MENU <kbd>Esc</kbd>', () => pauseMenu(), 'wf-menu-launch'));

  const space = S.space = el('div', 'wf-space'); shell.append(space);
  S.stage = el('div', 'wf-stage'); space.append(S.stage);
  S.status = el('div', 'wf-render-status', 'Loading Earth imagery…'); space.append(S.status);
  S.overview = el('section', 'wf-overview', '<div class="wf-eyebrow"><span class="wf-live-dot"></span> <span data-watch></span></div><h1>South China Sea</h1><p data-metoc></p>'); space.append(S.overview);
  S.alertBox = el('aside', 'wf-alert'); S.alertBox.hidden = true; S.alertBox.setAttribute('role', 'status'); space.append(S.alertBox);

  const dock = el('div', 'wf-dock'); space.append(dock);
  buildSteps(dock);

  const views = el('div', 'wf-view-rail'); space.append(views); S.viewButtons = {};
  for (const [name, label] of [['theatre', 'Theatre'], ['globe', 'Earth'], ['orbital', 'Orbit'], ['surface', 'Surface']]) {
    const b = button(`${label} view`, `${icon(name, 20)}<span>${label}</span>`, () => setView(name), 'wf-view' + (name === S.view ? ' active' : '')); views.append(b); S.viewButtons[name] = b;
  }
  const tools = el('div', 'wf-world-tools'); space.append(tools);
  tools.append(button('Task an aircraft', icon('arrow', 17) + '<span>TASK AIRCRAFT</span>', () => openTasking(), 'wf-tool wf-dispatch-open'),
    button('Operate a sensor', icon('eye') + '<span>SENSORS</span>', () => sensorMenu(), 'wf-tool wf-camera-open'),
    button('Blue hangar', aircraftIcon({}, 22) + '<span>HANGAR</span>', showHangar, 'wf-tool'),
    button('OPFOR sites', icon('target') + '<span>OPFOR SITES</span>', () => showSites(), 'wf-tool'));
  tools.append(button('Map layers and alerts', `${icon('layers')}<span>LAYERS</span>`, showLayers, 'wf-tool'));
  mountStillButton(tools, async () => {
    const run = S;
    try { run.world.update(run.clock.t, mapOptions()); const {width, height} = await run.world.saveStill(); if (S === run) toast(`PNG download started · ${width} × ${height}`); }
    catch (error) { console.error('Cannot save this view', error); if (S === run) toast('Could not save the 3D view. Check WebGL and try again.', true); }
  });
  tools.append(button('Hide map controls', icon('expand'), () => { S.options.cinematic = !S.options.cinematic; shell.classList.toggle('cinematic', S.options.cinematic); }, 'wf-tool'));

  S.selection = el('div', 'wf-selected hidden'); space.append(S.selection);
  const panel = S.panel = el('aside', 'wf-panel'); space.append(panel); panel.inert = true;
  const tabs = el('div', 'wf-panel-tabs'); panel.append(tabs); S.tabButtons = {};
  for (const [id, name] of [['requirements', 'PIRs'], ['collection', 'Collect'], ['imagery', 'Imagery'], ['threat', 'Threat'], ['log', 'Log']]) {
    const b = button(name, name, () => setTab(id), id === S.tab ? 'active' : ''); tabs.append(b); S.tabButtons[id] = b;
  }
  S.panelBody = el('div', 'wf-panel-body'); panel.append(S.panelBody);
  S.panelBody.addEventListener('click', panelClick);
  const foot = el('div', 'wf-panel-foot', `<span class="wf-live-dot"></span> <button data-dismiss>Close panel</button> <button title="About the simulation" aria-label="About the simulation">${icon('info', 16)}</button>`);
  panel.append(foot); foot.querySelector('[data-dismiss]').onclick = hidePanel; foot.lastElementChild.onclick = showSources;
  S.feed = el('div', 'wf-live-feed'); space.append(S.feed);
  space.append(el('div', 'wf-map-legend', '<span><i class="blue"></i>COLLECTOR</span><span><i class="neutral"></i>TARGET</span><span><i class="red"></i>OPFOR AIR DEFENCE</span><span><i class="laser"></i>LASER</span><span><i class="jam"></i>JAMMER</span>'));

  const timeline = el('section', 'wf-timeline'); shell.append(timeline);
  const top = el('div', 'wf-timeline-top', `<div class="wf-clock-block"><span>EXERCISE TIME · UTC</span><strong data-clock>00:00:00</strong><small data-date></small></div><div class="wf-transport"></div>
    <div class="wf-time-mode"><b data-mode>LIVE PLAYBACK</b><span></span></div>`);
  timeline.append(top); S.clockEl = top.querySelector('[data-clock]'); S.dateEl = top.querySelector('[data-date]'); S.modeEl = top.querySelector('[data-mode]');
  S.latestButton = button('Go to latest time', 'REPLAY · GO TO LATEST', () => { returnToLatest(S.clock, S.highWater); updateUI(true); checkpoint(); S.clock.play(); S.rateButtons[0][1].focus({preventScroll: true}); }, 'wf-latest');
  S.clockEl.before(S.latestButton);
  const transport = top.querySelector('.wf-transport');
  transport.append(button('Run the clock to the next event that needs you', '<span>NEXT EVENT</span>' + icon('arrow', 15), nextHold, 'wf-next-hold'));
  const rates = el('div', 'wf-rates'); transport.append(rates); S.rateButtons = [];
  for (const rate of RATES) { const b = button(`${rate} times speed`, `${rate}×`, () => { S.clock.setRate(rate); updateUI(true); checkpoint(); }); rates.append(b); S.rateButtons.push([rate, b]); }
  const wrap = el('div', 'wf-scrub-wrap'); timeline.append(wrap);
  S.dueMarks = el('div', 'wf-due-marks'); wrap.append(S.dueMarks);
  S.eventTicks = el('div', 'wf-event-ticks'); wrap.append(S.eventTicks);
  S.scrub = el('input', 'wf-scrub'); Object.assign(S.scrub, {type: 'range', min: 0, max: world().duration || DURATION, step: 1, value: 0}); S.scrub.setAttribute('aria-label', 'Exercise progress'); wrap.append(S.scrub);
  S.scrub.disabled = true;
  const ruler = el('div', 'wf-ruler');
  for (let h = 0; h <= 24; h += 3) ruler.append(el('span', '', String(h).padStart(2, '0') + ':00'));
  timeline.append(ruler);
  shell.append(el('footer', 'wf-footer', '<span>SELECT A TARGET OR COLLECTOR <i>·</i> ESC FOR MENU <i>·</i> SCROLL TO ZOOM</span>'));
  S.toast = el('div', 'wf-toast hidden'); S.toast.setAttribute('role', 'status'); shell.append(S.toast);
  updateUI(true);
}

// ---------------------------------------------------------------- what the map shows
function mapOptions() {
  const t = S.clock.t, key = [Math.floor(t / 60), S.game.revision, S.options.threats, S.options.counterspace, S.game.log.reports.length].join();
  if (key !== S.sitesKey) {
    S.sitesKey = key;
    const w = world(), fx = effectsAt(sim(), t), sites = [];
    for (const pir of targetsAt(sim(), t)) {
      const st = requirementState(w, S.game, asked(pir.id), t);
      if (t >= pir.deadline && st.status !== 'open') continue;
      if (t >= pir.deadline + 3600) continue;
      const live = collectorsOn(pir, t), sub = live.length ? live.map(a => a.name).join(', ') + ' in reach' : t >= pir.deadline ? 'LTIOV passed' : st.status === 'open' ? 'LTIOV ' + dtg(pir.deadline).slice(3) : st.status;
      if (pir.aim) { sites.push(...movingSites(pir, t, live.length, sub), ...crewSites(pir, t)); continue; }
      sites.push({id: pir.id, kind: 'target', lat: pir.lat, lon: pir.lon, label: `${pir.id} · Priority ${pir.priority}`, alert: !!live.length, sub});
    }
    if (S.options.threats) {
      for (const s of w.threats.map(o=>positioned(sim(),o,t))) sites.push({id: s.id, kind: 'sam', lat: s.lat, lon: s.lon, ringKm: s.range_km, label: s.short || s.name, sub: `${s.range_km} km`});
      for (const s of fx.systems.map(o=>positioned(sim(),o,t))) sites.push({id: s.id, kind: s.kind === 'fighters' ? 'patrol' : 'sam', lat: s.lat, lon: s.lon, ringKm: s.range_km, dashed: true,
        label: s.name, sub: 'until ' + dtg(s.until).slice(3), alert: true});
      for (const e of sim().events) if (e.kind==='air_contact' && t>=e.t && t<e.end) {
        sites.push({id:e.id,kind:'patrol',lat:e.lat,lon:e.lon,label:'POSSIBLE UAS',
          sub:'Last seen '+dtg(e.t).slice(3),alert:true});
      }
      for (const [id, closure] of fx.denied) { const s = w.sectors[id]; sites.push({id: 'closed-' + id, kind: 'patrol', lat: s.lat + .35, lon: s.lon, label: 'AIRSPACE CLOSED', sub: 'until ' + dtg(closure.until).slice(3), alert: true}); }
    }
    if (S.options.counterspace) for (const s of w.asat) sites.push({id: s.id, kind: s.kind === 'asat_laser' ? 'laser' : 'jammer', lat: s.lat, lon: s.lon, ringKm: s.ring_km, faint: true, dashed: true,
      label: s.short, sub: s.name.split(',')[1]?.split('(')[0].trim() || ''});
    const cell = w.comms.geo?.cell;
    if (cell) sites.push({id: 'cell', kind: 'comms', lat: cell.lat, lon: cell.lon, label: 'GEOINT CELL', sub: channelsAt(w, sim(), t).filter(c => !c.up).map(c => c.name.split(' ')[0] + ' down').join(' · ')});
    S.sites = sites;
  }
  return {...S.options, sites: S.sites};
}
// A requirement whose subject is under way, as the map shows it: the marker where dead reckoning puts the subject
// now, ringed by how far out that could be; the track run on from the datum and two hours ahead; the last
// report, or the fix, it is reckoned from, with the circle the subject's top speed cannot have left; and the
// analyst's fixes. Nothing here knows where the subject is.
function movingSites(pir, t, alert, sub) {
  const e = pir.aim(t), ahead = [1800, 3600, 5400, 7200].map(s => pir.aim(Math.min(world().duration, t + s), t)), point = p => ({lat: p.lat, lon: p.lon});
  const way = e.kn < STOPPED_KN ? 'no way on' : `${String(Math.round(e.course)).padStart(3, '0')}° ${Math.round(e.kn)} kt`;
  const out = [{id: pir.id, kind: 'target', lat: e.lat, lon: e.lon, ringKm: Math.max(1, Math.round(e.radiusKm)), dashed: true, label: `${pir.id} · Priority ${pir.priority} · ESTIMATE`, alert: !!alert,
    sub: `${way} · within ${Math.round(e.radiusKm)} km · ${sub}`, path: [point(e.datum), point(e), ...ahead.map(point)]}];
  const fixes = fixesOn(S.game, pir.id, t).slice(-6), r = e.report;
  out.push({id: pir.id + '-report', kind: 'report', lat: r.lat, lon: r.lon, label: `${pir.id} ${r.kind === 'reckoned' ? 'RECKONED FROM' : r.kind === 'sighting' ? 'LAST SIGHTING' : 'LAST REPORT'} ${dtgOf(r.t).slice(3)}`, sub: r.kn < STOPPED_KN ? 'no way on' : `${String(r.course).padStart(3, '0')}° ${r.kn} kt`,
    ringKm: e.datum.kind === 'report' ? Math.round(e.farthestKm) : 0, faint: true, dashed: true});
  for (const f of fixes) out.push({id: f.id, kind: 'fix', lat: f.lat, lon: f.lon, label: `${pir.id} FIX ${dtg(f.at).slice(3)}`, sub: '',
    ringKm: e.datum.id === f.id ? Math.round(e.farthestKm) : 0, faint: true, dashed: true});
  return out;
}
// What the crews of the aircraft on a moving requirement show on the map: the contact a crew holds, as a datum of
// its own beside the last report and the analyst's fixes, and the pattern a crew is searching on, the part flown
// a solid line and the part still to fly a dashed one, with the leg it is on.
function crewSites(pir, t) {
  const out = [], point = p => ({lat: p.lat, lon: p.lon});
  for (const a of world().assets.filter(isAircraft)) {
    const at = aircraftAt(sim(), a.id, t);
    if (at.pir !== pir.id || at.phase !== 'station') continue;
    const hold = holdAt(sim(), a.id, t), crew = crewAt(sim(), a.id, t), search = searchAt(sim(), a.id, t);
    if (hold?.report) out.push({id: 'contact-' + a.id, kind: 'contact', lat: hold.report.lat, lon: hold.report.lon, label: `${pir.id} CONTACT ${dtg(hold.report.at).slice(3)}`, sub: `held by ${a.name}`, alert: true});
    if (search?.active && search.pir === pir.id && crew && ['search', 'examine', 'waiting'].includes(crew.state)) {
      const here = search.sensor && at.profile === 'close' ? point(at) : null;
      out.push({id: 'search-' + a.id, kind: 'search', lat: search.origin.lat, lon: search.origin.lon, label: `${a.name} SEARCH`, sub: `${search.kind} · leg ${Math.min(search.done + 1, search.points.length)} · sweep ${Math.round(search.sweepKm)} km`,
        path: [...(here ? [here] : search.done ? [point(search.ground[search.done - 1])] : [point(search.origin)]), ...search.ground.slice(search.done, search.done + 12).map(point)]});
      if (search.done) out.push({id: 'flown-' + a.id, kind: 'search', lat: search.ground[0].lat, lon: search.ground[0].lon, label: '', sub: '', solid: true, faint: true,
        path: [point(search.origin), ...search.ground.slice(0, search.done).map(point), ...(here ? [here] : [])]});
    }
  }
  return out;
}
// The collectors that can image this requirement's target right now.
function collectorsOn(pir, t) {
  const out = [];
  for (const a of collectors(world())) {
    if (isSatellite(a)) { if (passesFor(world(), a, pir).some(p => t >= p.start && t <= p.end) && !satelliteStatus(world(), sim(), a, t).down) out.push(a); }
    // (an aircraft flying a search for a subject under way has the estimate in reach only where its sensor can see it)
    else { const at = aircraftAt(sim(), a.id, t); if (at.phase === 'station' && at.pir === pir.id && !at.damaged && (!pir.aim || lookAt(world(), sim(), a, pir, t).ok)) out.push(a); }
  }
  return out;
}

// ---------------------------------------------------------------- notifications during the watch
function cueList() {
  if (S.cues && S.cuesRevision === S.game.revision && S.cuesShots === S.game.log.shots.length) return S.cues;
  const w = world(), list = [];
  for (const e of sim().events) {
    if (['on_station', 'aircraft_lost', 'aircraft_damaged', 'turned_away', 'fuel', 'sat_interrupted', 'comms_down', 'airspace_closed', 'threat', 'counter_recon', 'air_contact', 'white_event', 'tip', 'locating', 'metoc', 'inject',
      'crew_search', 'contact', 'contact_lost', 'contact_released', 'search_exhausted', 'search_suspended', 'search_covered'].includes(e.kind) && e.t > 0)
      list.push({t: e.t, kind: 'event', event: e});
    if (e.kind === 'pir_issued' && e.t > 0) list.push({t: e.t, kind: 'pir', pir: e.pir, event: e});
  }
  for (const pir of sim().pirs) {
    for (const pass of accessList(w, pir, pir.issued, w.duration)) list.push({t: pass.start, kind: 'pass', pass, pir: pir.id});
    if (!pir.of) for (const c of [{t: pir.baseDeadline}, ...pir.changes.map(x => ({t: x.deadline}))]) if (c.t - 3600 > pir.issued) list.push({t: c.t - 3600, kind: 'ltiov', pir: pir.id});
  }
  for (const s of S.game.log.shots) if (!s.bumped && s.availableAt > s.t) list.push({t: s.availableAt, kind: 'delivery', shot: s.id, pir: s.pir});
  const rank = {pir: 0, event: 1, ltiov: 2, pass: 3, delivery: 4};
  for (const c of list) c.key = [c.kind, c.t, c.pir || '', c.pass?.sat || '', c.event ? c.event.kind + (c.event.asset || '') + c.event.title : '', c.shot || ''].join(':');
  S.cuesRevision = S.game.revision;
  S.cues = list.sort((a, b) => a.t - b.t || rank[a.kind] - rank[b.kind]); S.cuesShots = S.game.log.shots.length;
  return S.cues;
}
// Whether a cue should raise an alert, given what the analyst has already done.
function holds(cue) {
  const w = world(), t = cue.t;
  if (cue.kind === 'pass') {
    if (S.hold.passes === 'off') return false;
    const pir = pirAt(sim(), cue.pir, t), sat = w.satellites.find(s => s.id === cue.pass.sat);
    if (!pir || t >= pir.deadline || (S.hold.passes === 'p1' && pir.priority !== 1)) return false;
    if (cue.pass.dark || satelliteStatus(w, sim(), sat, t + 1).down) return false;
    return requirementState(w, S.game, asked(pir.id), t).status === 'open';
  }
  if (cue.kind === 'ltiov') { const pir = pirAt(sim(), cue.pir, t); return Math.abs(pir.deadline - 3600 - t) < 1 && requirementState(w, S.game, pir.id, t).status === 'open'; }
  // (a crew that holds a contact matching the report calls the analyst as a satellite reaching a target does: always)
  return S.hold.events || cue.kind === 'pir' || cue.event?.kind === 'contact';
}
function describe(cue) {
  const w = world(), t = cue.t;
  if (cue.kind === 'pass') {
    const sat = w.satellites.find(s => s.id === cue.pass.sat), pir = pirAt(sim(), cue.pir, t);
    return {tone: 'blue', title: `${sat.name} in access · ${pir.id}`, detail: `${cue.pass.mode} · ${Math.round(cue.pass.end - cue.pass.start)} s · max elevation ${Math.round(cue.pass.maxElevation)}° at ${dtg(cue.pass.tca).slice(3)}\n${pir.title}. Best GSD at maximum elevation.`,
      until: cue.pass.end, actions: [['Operate the sensor', () => openCamera(sat.id, pir.id)]]};
  }
  if (cue.kind === 'pir') return {tone: 'amber', title: cue.event.title, detail: cue.event.detail, actions: [['Open the requirement', () => openRequirement(cue.pir)]]};
  if (cue.kind === 'ltiov') { const pir = pirAt(sim(), cue.pir, t); return {tone: 'amber', title: `${pir.id} · LTIOV in 1 h`, detail: `No report filed.\n${pir.question}`, actions: [['Report', () => openReport(pir.id)], ['Open the requirement', () => openRequirement(pir.id)]]}; }
  if (cue.kind === 'delivery') return {tone: 'blue', title: `${cue.shot} delivered`, detail: `Commercial imagery, ${cue.pir}, in the library.`, actions: [['Exploit the image', () => openExploit(cue.shot)]]};
  const e = cue.event, actions = [];
  if (e.kind === 'on_station') actions.push(['Operate the sensor', () => openCamera(e.asset, e.pir)]);
  else if (e.kind === 'contact') actions.push(['Operate the sensor', () => openCamera(e.asset, e.pir)], ['Open the requirement', () => openRequirement(e.pir)]);
  else if (e.kind === 'crew_search') actions.push(['Watch from the sensor', () => openCamera(e.asset, e.pir)], ['Stop the search', () => crewWord(e.asset, 'hold')]);
  else if (e.kind === 'search_exhausted' || e.kind === 'contact_lost' || e.kind === 'contact_released' || e.kind === 'search_suspended' || e.kind === 'search_covered') actions.push(['Task this aircraft', () => openTasking(e.asset)], ['Open the requirement', () => openRequirement(e.pir)]);
  else if (e.kind === 'threat' || e.kind === 'airspace_closed' || e.kind === 'comms_down' || e.kind === 'sat_interrupted' || e.kind === 'metoc') actions.push([e.kind === 'metoc' ? 'Read the forecast' : 'Threat picture', () => setTab('threat')]);
  else if (e.pir) actions.push(['Open the requirement', () => openRequirement(e.pir)]);
  return {tone: e.severity === 'critical' ? 'red' : e.side === 'blue' ? 'blue' : e.severity === 'major' ? 'amber' : 'white', title: e.title, detail: e.detail, actions};
}
function raise(cue) {
  const d = describe(cue);
  S.raised.add(cue.key);
  S.alert = {...d, t: cue.t, key: cue.key, from: senderOf(cue)};
  S.sound.airCue?.(d.tone === 'red' ? 'cut' : 'pass');
  if (S.camera || S.exploit) toast(d.title);
  paintAlert();
}
function paintAlert() {
  const a = S.alert, box = S.alertBox;
  if (!a || (a.until && S.clock.t > a.until) || S.clock.t < a.t - 1) { box.hidden = true; S.alert = null; box.dataset.key = ''; return; }
  box.hidden = false;
  if (box.dataset.key !== a.key) {
    box.dataset.key = a.key; box.dataset.tone = a.tone;
    box.innerHTML = `<div><small>${dtg(a.t)} · LIVE WATCH</small>${a.from ? `<span class="wf-alert-from">${esc(a.from)}</span>` : ''}<strong>${esc(a.title)}</strong><p>${esc(a.detail.split('\n')[0])}</p>${a.detail.includes('\n') ? `<details class="wf-alert-more"><summary>Details</summary><p>${esc(a.detail.split('\n').slice(1).join(' '))}</p></details>` : ''}<em></em></div><div class="wf-alert-actions"></div>`;
    transmitAlert(box, a);
    const row = box.lastChild;
    for (const [label, run] of a.actions) row.append(button(label, esc(label) + icon('arrow', 14), () => { dismissAlert(); run(); }, 'wf-primary'));
    row.append(button('Dismiss', icon('close', 14), dismissAlert));
  }
  box.querySelector('small').textContent = `${dtg(a.t)} · ${S.clock.playing ? 'CLOCK RUNNING' : 'LIVE WATCH'}`;
  box.querySelector('em').textContent = a.until ? `Access closes in ${countdownText(Math.max(0, a.until - S.clock.t))}` : '';
}
function dismissAlert() { S.alert = null; paintAlert(); }
// Who is on the net for each alert. The three briefers each own a kind of traffic for the whole watch:
// the J2 the requirements and what is known of OPFOR, the collection manager the cell's own collectors, and the
// METOC and White Cell officer the scheduled forecasts and the White Cell's events. The exercise names them; a briefing
// without one of them leaves that traffic unsigned.
function senderOf(cue) {
  const kind = cue.event?.kind, crew = world().briefing?.speakers || [];
  const role = kind === 'metoc' || kind === 'white_event' ? /white cell|metoc/i
    : cue.kind === 'pass' || cue.kind === 'delivery' || cue.event?.side === 'blue' ? /collection/i : /\bJ2\b/;
  const who = crew.find(c => role.test(c.role));
  return who ? `${who.name} · ${who.role.split(' · ')[0]}` : null;
}
// A signed notice arrives as its sender's transmission: the words are typed in (transmission.js), quickly, and a
// click on them shows the rest at once. The buttons beside them never wait for it.
function transmitAlert(box, a) {
  S.alertHand?.dispose(); S.alertHand = null;
  if (!a.from) return;
  const hand = S.alertHand = typeOut(box.querySelector('p'), a.detail.split('\n')[0], {pace: TRAFFIC});
  box.firstChild.onclick = () => hand.complete();
}

// ---------------------------------------------------------------- panel, views, selection
function hidePanel() { S.space.classList.remove('board-open'); S.panel.inert = true; }
function togglePanel(name) { if (S.tab === name && S.space.classList.contains('board-open')) hidePanel(); else setTab(name); }
function setTab(name) {
  if (!S.tabButtons[name]) return;
  if (name !== S.tab) S.panelBody.scrollTop = 0;
  S.panel.inert = false; S.space.classList.add('board-open'); S.tab = name;
  for (const [n, b] of Object.entries(S.tabButtons)) b.classList.toggle('active', n === name);
  updatePanel(true);
}
function setView(name) {
  if (!S.viewButtons[name]) return;
  // the first-person view from an aircraft that carries a camera is its own sensor, turned ahead to the horizon
  if (name === 'surface' && lookAheadFrom(S.selected)) return;
  S.view = name;
  if (name !== 'surface') { S.selected = null; S.world?.focus(null); showSelected(); }
  S.world?.setView(name);
  for (const [n, b] of Object.entries(S.viewButtons)) b.classList.toggle('active', n === name);
}
function lookAheadFrom(id) {
  const asset = findAsset(id);
  if (!asset || !isAircraft(asset) || S.camera || S.exploit || S.briefing || replaying()) return false;
  const at = aircraftAt(sim(), id, S.clock.t);
  if (!canGaze(asset) && at.airborne) return false;
  openCamera(id, undefined, {ahead: true});
  return !!S.camera;
}
function selectAsset(id) {
  const asset = findAsset(id);
  if (!asset || S.camera || S.exploit || S.briefing) return;
  if (isAircraft(asset) && aircraftAt(sim(), id, S.clock.t).lost) return openCamera(id);
  S.selected = id; S.world?.focus(id, false); S.cardId = null;
  showSelected();
}
function assetStatus(asset, t) {
  if (isSatellite(asset)) {
    const s = satelliteStatus(world(), sim(), asset, t);
    if (s.down) return `${s.why} · until ${dtg(s.until).slice(3)}`;
    const live = targetsFor(world(), sim(), asset, t);
    if (live.length) return `In access · ${live.map(x => x.pir.id).join(', ')}`;
    const next = nextAccess(asset, t);
    return next ? `Next access ${next.pir.id} at ${dtg(next.pass.start).slice(3)}` : 'No further access to an open PIR';
  }
  const at = aircraftAt(sim(), asset.id, t), pir = at.pir ? ' · ' + at.pir : '';
  if (at.lost) return 'Shot down';
  const leave = at.phase === 'station' ? fuelLimit(asset, at.launchedAt, at) : null;
  // on station for a subject under way: what its crew is doing, in the crew's words
  const crew = at.phase === 'station' ? crewAt(sim(), asset.id, t) : null;
  if (crew?.words) return crew.words + (leave != null ? ` · fuel until ${dtg(leave).slice(3)}` : '');
  if (leave != null) return `On station${pir} · fuel until ${dtg(leave).slice(3)}`;
  if (at.phase === 'queued') return `Runway ${at.runway} · queued until ${dtg(at.launchAt)}${pir}`;
  return {parked: at.readyAt > t ? `Not ready until ${dtg(at.readyAt).slice(3)}` : `Ready · ${asset.home.name}`, turnaround: `Turnaround until ${dtg(at.readyAt).slice(3)}`, repair: `In repair until ${dtg(at.readyAt).slice(3)}`,
    transit: `En route${pir}${at.eta ? ' · ETA ' + dtg(at.eta).slice(3) : ''}`, station: `On station${pir} · ${at.profile === 'close' ? 'close orbit' : 'stand-off'}`, hold: `Turned away${pir} · holding`,
    holding: `Holding · ${asset.holding?.name || 'on patrol'}`, rtb: at.damaged ? 'Mission-killed · RTB' : 'RTB'}[at.phase] || '';
}
function nextAccess(sat, t) {
  let best = null;
  for (const pir of openTargets(t)) for (const pass of passesFor(world(), sat, pir)) if (pass.end > t && pass.start < pir.deadline && (!best || pass.start < best.pass.start)) { best = {pass, pir}; break; }
  return best;
}
function showSelected() {
  const a = findAsset(S.selected), card = S.selection;
  if (!a) { card.classList.add('hidden'); S.cardId = null; return; }
  const t = S.clock.t;
  card.classList.remove('hidden');
  if (S.cardId !== a.id) {
    S.cardId = a.id;
    card.innerHTML = `<div class="wf-selection-icon blue">${assetIcon(a, 36)}</div><div class="wf-track-name"><small></small><strong>${esc(a.name)} · ${esc(shortType(a))}</strong><span></span></div>`;
    card.append(button('Operate the sensor', icon('eye', 16) + ' Sensor', () => openCamera(a.id), 'wf-snap'));
    if (isAircraft(a)) card.append(button('Task this aircraft', 'Task', () => openTasking(a.id), 'wf-snap'));
    card.append(button('Clear selection', icon('close', 16), () => { S.selected = null; S.world?.focus(null); showSelected(); }));
    card.dataset.crew = '';
  }
  card.querySelector('small').textContent = isSatellite(a) ? `${a.sensor} · ${a.national ? 'NATIONAL' : 'COMMERCIAL ORDER'} · AUTOMATIC ORBIT` : `${a.roster.class} · ${modesOf(a).join(' / ')}`;
  card.querySelector('.wf-track-name span').textContent = assetStatus(a, t);
  // a word to the crew of an aircraft on station for a subject under way: what can be said depends on what it is doing
  const crew = isAircraft(a) && aircraftAt(sim(), a.id, t).phase === 'station' ? crewAt(sim(), a.id, t) : null;
  const words = !crew || replaying() ? [] : crew.state === 'holding' ? [['reject', 'Not the subject', 'Reject the held contact; the crew resumes search']]
    : ['search', 'look', 'examine', 'waiting'].includes(crew.state) ? [['hold', 'Stop search', 'Stop the search and hold present position'], ['datum', 'To the datum', 'Stop the search and orbit the datum']]
      : [['search', 'Search', 'Search from the current datum'], ...(crew.state === 'held' ? [['datum', 'To the datum', 'Orbit the datum']] : [])];
  const key = a.id + ':' + words.map(w => w[0]).join();
  if (card.dataset.crew !== key) {
    card.dataset.crew = key;
    card.querySelector('.wf-crew')?.remove();
    if (words.length) {
      const box = el('span', 'wf-crew');
      for (const [what, label, title] of words) { const b = button(title, label, () => crewWord(a.id, what), 'wf-snap'); b.title = title; box.append(b); }
      card.querySelector('.wf-track-name').after(box);
    }
  }
}
// A word to an aircraft's crew: stop the search and hold, go back to the datum, search, or give up the contact held.
function crewWord(assetId, what) {
  if (replaying()) { toast('Return to the latest time to direct the crew.', true); return; }
  const asset = findAsset(assetId), result = S.game.crew(assetId, what, S.clock.t);
  if (!result.ok) { toast(`${asset.name}: ${result.why}`, true); return; }
  syncDisplay();
  toast(`${asset.name}: ${{hold: 'search stopped, holding', datum: 'returning to datum', search: 'searching from datum', reject: 'contact rejected, resuming search'}[what]}`);
  dismissAlert(); S.cardId = null; checkpoint(); updateUI(true);
}

// ---------------------------------------------------------------- panel contents
function left(seconds) { return seconds <= 0 ? 'LTIOV PASSED' : seconds < 3600 ? `${Math.ceil(seconds / 60)} MIN LEFT` : `${(seconds / 3600).toFixed(1)} H LEFT`; }
function pirCard(st, t) {
  const p = st.pir, w = world(), closed = t >= p.deadline;
  const tasked = w.assets.filter(isAircraft).map(a => [a, aircraftAt(sim(), a.id, t)]).filter(([, at]) => at.pir === p.id && ['queued', 'transit', 'station', 'hold'].includes(at.phase))
    .map(([a, at]) => `${a.name} ${at.phase === 'station' ? 'on station' : at.phase === 'hold' ? 'turned away' : at.phase === 'queued' ? 'queued · ETA ' + dtg(at.eta).slice(3) : 'ETA ' + dtg(at.eta).slice(3)}`);
  const next = closed ? [] : passRows(w, S.game, p, t, 3).filter(r => !r.late && !r.status.down).slice(0, 2).map(r => `${r.sat.name} ${dtg(r.pass.start).slice(3)} ${r.pass.mode}${r.pass.dark ? ' (night)' : ''}`);
  const exploited = st.held.filter(s => s.finding).length;
  // a requirement in two parts: its moving part is a target of its own, with an estimate and aircraft of its own
  const part = partOf(p.id), est = part?.aim ? part.aim(t) : null;
  const sent = part ? w.assets.filter(isAircraft).map(a => [a, aircraftAt(sim(), a.id, t)]).filter(([, at]) => at.pir === part.id && ['queued', 'transit', 'station', 'hold'].includes(at.phase)).map(([a, at]) => `${a.name} ${at.phase === 'station' ? 'on station' : at.phase === 'queued' ? 'queued' : 'en route'}`) : [];
  const lines = [`Asks you to <b>${esc(p.level)}</b> · needs ${esc(TIER_TEXT[p.min_res])} resolution`,
    part ? `In two parts: <b>${esc(p.parts.fixed.name)}</b> (${esc(p.id)}) and <b>${esc(p.parts.moving.name)}</b> (${esc(part.id)}, estimate within ${Math.round(est.radiusKm)} km${sent.length ? '; ' + sent.map(esc).join(', ') : ''})` : '',
    `Imagery: <b>${st.held.length}</b> held${st.held.length ? `, ${exploited} exploited` : ''}${st.pending.length ? ` · ${st.pending.length} on order` : ''}`,
    tasked.length ? 'Aircraft: ' + tasked.map(esc).join(', ') : '', next.length ? 'Next access: ' + next.map(esc).join(' · ') : ''].filter(Boolean);
  return `<article class="wf-case ${closed ? 'closed' : ''}" data-status="${esc(st.status)}"><button class="wf-pir-card ${closed ? 'expired' : ''}" data-pir="${esc(p.id)}"><div class="wf-pir-heading"><b>${esc(p.id)}</b>${priorityBadge(p)}<time>${left(p.deadline - t)}</time></div><small>${esc(p.sector_name)}</small><h3>${esc(p.title)}</h3><p>${esc(p.question)}</p><span class="wf-pir-flights">${lines.join('<br>')}</span>
    <footer><span class="wf-status ${esc(st.status.replace(' ', '-'))}">${esc(st.status.toUpperCase())}${st.latest ? ' · ' + esc(st.latest.id) : ''}</span><span>LTIOV ${dtg(p.deadline)} ${icon('arrow', 13)}</span></footer></button>
    <div class="wf-case-actions">${closed ? '' : `<button data-plan-pir="${esc(p.id)}">Collect</button>`}<button data-report="${esc(p.id)}">${st.latest ? 'Supplement' : 'Report'}</button></div></article>`;
}
function shotRow(s, t) {
  const a = findAsset(s.asset), state = s.bumped ? ['bumped', 'Not collected: vendor pre-empted'] : !delivered(s, t) ? ['pending', `On order · delivered ${dtg(s.availableAt)}`]
    : s.finding ? ['done', 'Exploited'] : ['new', 'Not yet exploited'];
  return `<button class="wf-shot ${state[0]}" data-shot="${esc(s.id)}" ${state[0] === 'bumped' || state[0] === 'pending' ? 'disabled' : ''}><img alt="" data-thumb="${esc(s.id)}"><span><b>${esc(s.id)} · ${esc(s.pir)}</b>
    <small>${esc(a?.name || s.asset)} · ${esc(s.mode)} · ${dtg(s.t)}</small><small>GSD ${s.gsd.toFixed(2)} m · el ${Math.round(s.elevation)}°${isRadar(s.mode) ? '' : ' · cloud ' + pct(s.cloud)}</small><em>${esc(state[1])}</em></span></button>`;
}
function updatePanel(force = false) {
  if (!S.space.classList.contains('board-open')) return;
  const now = performance.now(), t = S.clock.t, w = world();
  // The runway phase and orders can change within a single watch minute.
  const aircraft = S.tab === 'collection' ? w.assets.filter(isAircraft).map(a => {
    const at = aircraftAt(sim(), a.id, t);
    return {a, at, task: collectorTask(w, S.game, a, t, at)};
  }) : [];
  const assignments = aircraft.map(({task}) => task ? task.stage + (task.pir || '') : '').join('/');
  const ready = S.tab === 'collection' ? S.stepsNow?.find(step => step.id === 'tasking')?.inReach || [] : [];
  const signature = [S.tab, assignments, ready.map(r => r.asset + '/' + r.pir).join(), Math.floor(t / 60), S.game.revision, S.game.log.shots.length, S.game.log.shots.filter(s => s.finding).length, S.selected].join();
  if (!force && (signature === S.panelSignature || now - S.lastPanel < 700)) return;
  if (!force && S.panelBody.contains(document.activeElement) && document.activeElement.tagName !== 'BUTTON') return;
  S.panelSignature = signature; S.lastPanel = now;
  const scroll = S.panelBody.scrollTop, opened = new Set([...S.panelBody.querySelectorAll('details[open]')].map(d => d.dataset.key));
  const states = pirsAt(sim(), t).map(p => requirementState(w, S.game, p.id, t));
  let html = '';
  if (S.tab === 'requirements') {
    const live = states.filter(s => t < s.pir.deadline).sort((a, b) => a.pir.deadline - b.pir.deadline || a.pir.priority - b.pir.priority);
    const done = states.filter(s => t >= s.pir.deadline), left = w.meta.escalations - S.game.log.escalations.filter(e => e.t <= t).length;
    html = `<div class="wf-section-head"><div><small>PRIORITY INTELLIGENCE REQUIREMENTS</small><h2>The Commander's questions</h2></div><span class="wf-count">${live.length}</span></div>
      <p class="wf-panel-intro">Collect, exploit and report on each before its LTIOV. ${left} of ${w.meta.escalations} LTIOV extensions left.</p>
      <div class="wf-pir-list">${live.map(s => pirCard(s, t)).join('') || '<p class="wf-empty">No requirement is open.</p>'}</div>
      ${done.length ? `<details class="wf-expired" data-key="done"><summary>${done.length} past the LTIOV</summary>${done.map(s => pirCard(s, t)).join('')}</details>` : ''}`;
  } else if (S.tab === 'collection') {
    const tasked = aircraft.filter(({task}) => task?.pir).length, sats = w.satellites.filter(isSatellite);
    const targets = openTargets(t).sort((a,b) => a.deadline-b.deadline || a.priority-b.priority);
    const schedule = targets.flatMap(p => passRows(w, S.game, p, t, 4).filter(r => !r.late).map(r => ({...r, pir: p}))).sort((a, b) => a.pass.start - b.pass.start).slice(0, 10);
    html = `<div class="wf-section-head"><div><small>COLLECTION MANAGEMENT</small><h2>Your collectors</h2></div><span class="wf-count">${aircraft.length + sats.length}</span></div>
      <div class="wf-planning">
        <div class="wf-plan-header"><h3 class="wf-group-label">Plan by PIR</h3>
          <button data-overview>${icon('eye',15)} Sensor overview</button></div>
        <div class="wf-plan-targets">${targets.map(p => `<button data-plan-pir="${esc(p.id)}" title="${esc(p.title)} · LTIOV ${dtg(p.deadline)}">${esc(p.id)}</button>`).join('') || 'No open requirements'}</div>
        ${ready.map(({asset,pir}) => `<button class="wf-plan-live" data-sensor="${esc(asset)}" data-for="${esc(pir)}">${icon('eye',15)} ${esc(findAsset(asset).name)} · ${esc(pir)} in reach</button>`).join('')}
      </div>
      <h3 class="wf-group-label">Aircraft · ${tasked} of ${aircraft.length} tasked</h3>${aircraft.map(({a, at, task}) => {
        const badge = task?.pir ? `<span class="wf-task-badge">Tasked · ${esc(task.pir)}</span>` : '';
        return `<div class="wf-collector ${at.lost ? 'lost' : badge ? 'assigned' : ''}" data-stage="${esc(task?.stage || '')}">
          <button class="wf-asset-row" data-asset="${esc(a.id)}"><span class="wf-asset-glyph blue">${assetIcon(a, 28)}</span>
            <span><b>${esc(a.name)} · ${esc(shortType(a))}</b>${badge}<small>${esc(task?.detail ?? assetStatus(a, t))}</small></span>
          </button>
          <span class="wf-collector-actions"><button data-sensor="${esc(a.id)}" ${at.airborne && at.damaged ? 'disabled' : ''}>Sensor</button><button data-task="${esc(a.id)}" ${at.lost ? 'disabled' : ''}>${badge ? 'Retask' : 'Task'}</button></span></div>`; }).join('')}
      <h3 class="wf-group-label">Satellites · automatic orbits</h3>${sats.map(a => `<div class="wf-collector"><button class="wf-asset-row" data-asset="${esc(a.id)}"><span class="wf-asset-glyph blue">${icon('satellite', 20)}</span>
        <span><b>${esc(a.name)} · ${esc(a.sensor)}${a.national ? '' : ' · commercial'}</b><small>${esc(assetStatus(a, t))}</small></span></button><span class="wf-collector-actions"><button data-sensor="${esc(a.id)}">Sensor</button></span></div>`).join('')}
      <h3 class="wf-group-label">Next satellite access to open requirements</h3><table class="wf-schedule"><tbody>${schedule.map(r => `<tr class="${r.fit.tone}"><td>${dtg(r.pass.start).slice(3)}</td><td><b>${esc(r.sat.name)}</b><small>${r.pass.mode} · ${Math.round(r.pass.maxElevation)}°${r.pass.dark ? ' · night' : ''}${r.status.down ? ' · ' + esc(r.status.why) : ''}</small></td>
        <td><button data-plan-pir="${esc(r.pir.id)}">${esc(r.pir.id)}</button><small>${esc(r.fit.text)}</small></td></tr>`).join('') || '<tr><td>No access to an open requirement remains.</td></tr>'}</tbody></table>`;
  } else if (S.tab === 'imagery') {
    const shots = shotsAt(S.game, t).slice().reverse();
    html = `<div class="wf-section-head"><div><small>IMAGERY LIBRARY</small><h2>Your exposures</h2></div><span class="wf-count">${shots.filter(s => delivered(s, t)).length}</span></div>
      <p class="wf-panel-intro">Open an image to exploit it. Reports cite exploited imagery only.</p>
      <div class="wf-shots">${shots.map(s => shotRow(s, t)).join('') || '<p class="wf-empty">No imagery yet.</p>'}</div>`;
  } else if (S.tab === 'threat') {
    const fx = effectsAt(sim(), t), issued = briefHour(w, t), next = nextBriefHour(w, t), brief = metocBrief(w, issued);
    const reaper = w.assets.find(a => isAircraft(a) && a.profiles.close && !a.profiles.standoff), hale = w.assets.find(a => isAircraft(a) && a.profiles.standoff);
    // the low-observable aircraft take the same orbit as a Reaper at a fraction of its risk: show the difference
    const stealth = w.assets.filter(a => isAircraft(a) && a.profiles.close && a.susceptibility < .5);
    const risk = openTargets(t).map(pir => { const row = (asset, name) => { const o = asset && taskingOptions(w, sim(), asset, pir, t).find(x => x.profile === name); return o ? pct(o.risk.p) : '—'; };
      return `<tr><td><b>${esc(pir.id)}</b><small>${esc(pir.sector_name)}</small></td><td>${row(reaper, 'close')}</td><td>${row(hale, 'standoff')}</td>${stealth.map(a => `<td>${row(a, 'close')}</td>`).join('')}</tr>`; }).join('');
    const known = fx.systems, closures = [...fx.denied];
    const down = w.satellites.filter(isSatellite).map(s => [s, satelliteStatus(w, sim(), s, t)]).filter(([, st]) => st.down);
    html = `<div class="wf-section-head"><div><small>AS OF ${dtg(t)} · FORECAST OF ${dtg(issued * 3600).slice(3)}${next == null ? '' : ' · NEXT AT ' + dtg(next * 3600).slice(3)}</small><h2>Threat and conditions</h2></div></div>
      <h3 class="wf-group-label">METOC · cloud-free line of sight at nadir</h3><p class="wf-panel-intro">${esc(brief.pattern)}. Winds aloft ${esc(brief.wind)}.</p>
      <table class="wf-metoc"><thead><tr><th>Sector</th>${brief.hours.map(h => `<th>${dtg(h * 3600).slice(3)}</th>`).join('')}</tr></thead><tbody>${brief.rows.map(r => `<tr><td>${esc(r.name)}${r.severe ? ' <i class="late">severe convection</i>' : ''}</td>${r.clear.map(c => `<td class="${c > .6 ? 'green' : c > .3 ? 'yellow' : 'red'}">${pct(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>
      <h3 class="wf-group-label">Engagement risk now, six-hour orbit</h3><table class="wf-metoc"><thead><tr><th>Requirement</th><th>${esc(reaper ? shortType(reaper) : '')} close</th><th>${esc(hale ? shortType(hale) : '')} stand-off</th>${stealth.map(a => `<th>${esc(a.name.replace(/ \d+$/, ''))} close</th>`).join('')}</tr></thead><tbody>${risk || `<tr><td colspan="${3 + stealth.length}">No open requirement.</td></tr>`}</tbody></table>
      <h3 class="wf-group-label">OPFOR air defences</h3>${[...w.threats, ...known].map(s => `<article class="wf-ledger-entry red"><h3>${esc(s.name)}</h3><p>${esc(w.sectors[s.sector]?.name || '')} · reach ${s.range_km} km${s.event ? ' · until ' + dtg(s.until) : ''}</p>${!s.event && sceneFor(s) ? `<p class="wf-site-now">${esc(siteState(w, sim(), s, t).text)}</p><button data-site="${esc(s.id)}">View the site</button>` : ''}</article>`).join('')}
      ${closures.map(([id, closure]) => `<article class="wf-ledger-entry red"><h3>Airspace closed · ${esc(w.sectors[id].name)}</h3><p>ISR aircraft orbits denied until ${dtg(closure.until)}. Satellites unaffected.</p></article>`).join('')}
      <h3 class="wf-group-label">Counter-space</h3>${down.map(([s, st]) => `<article class="wf-ledger-entry red"><h3>${esc(s.name)} unavailable</h3><p>${esc(st.why)} · until ${dtg(st.until)}</p></article>`).join('')}
      ${w.asat.map(s => `<article class="wf-ledger-entry"><h3>${esc(s.name)}</h3><p>${s.kind === 'asat_laser' ? 'Dazzles EO satellites over nearby targets' : 'Jams SAR satellites over nearby targets'} · base ${pct(s.risk)} per pass</p>${(st => `<p class="wf-site-now${st.alert ? ' alert' : ''}">${esc(st.text)}</p>`)(siteState(w, sim(), s, t))}${sceneFor(s) ? `<button data-site="${esc(s.id)}">View the site</button>` : ''}</article>`).join('')}
      <h3 class="wf-group-label">Reporting channels</h3>${channelsAt(w, sim(), t).map(c => `<article class="wf-ledger-entry ${c.up ? '' : 'red'}"><h3>${esc(c.name)} · ${c.up ? 'UP' : 'DOWN until ' + dtg(c.until)}</h3><p>${esc(c.up ? c.desc : c.cause)}${c.delay ? ' Delay ' + c.delay / 3600 + ' h.' : ''}</p></article>`).join('')}`;
  } else {
    const events = sim().events.filter(e => e.t <= t).slice(-60).reverse();
    html = `<div class="wf-section-head"><div><small>WATCH LOG</small><h2>J2, White Cell and the cell's own traffic</h2></div></div>
      ${events.map(e => `<article class="wf-ledger-entry ${esc(e.side || 'white')} ${esc(e.severity || '')}"><div><time>${dtg(e.t)}</time><span>${esc(e.kind.replace(/_/g, ' '))}</span></div><h3>${esc(e.title)}</h3><p>${esc(e.detail)}</p>
        ${e.end ? `<small>${t < e.end ? 'IN FORCE UNTIL' : 'ENDED'} ${dtg(e.end)}</small>` : ''}${e.pir ? `<button data-pir="${esc(e.pir)}">${esc(e.pir)}</button>` : ''}</article>`).join('') || '<p class="wf-empty">Nothing yet.</p>'}`;
  }
  S.panelBody.innerHTML = html;
  for (const d of S.panelBody.querySelectorAll('details')) if (opened.has(d.dataset.key)) d.open = true;
  for (const img of S.panelBody.querySelectorAll('[data-thumb]')) thumbFor(w, img.dataset.thumb).then(src => { if (src && img.isConnected) img.src = src; });
  S.panelBody.scrollTop = scroll;
}
function panelClick(e) {
  const b = e.target.closest('button');
  if (!b || b.disabled) return;
  const d = b.dataset;
  if (d.report) openReport(d.report);
  else if (d.pir) openRequirement(d.pir);
  else if (d.planPir) openCollectionFor(d.planPir);
  else if (b.hasAttribute('data-overview')) sensorMenu();
  else if (d.sensor) openCamera(d.sensor, d.for);
  else if (d.task) openTasking(d.task);
  else if (d.asset) selectAsset(d.asset);
  else if (d.shot) openExploit(d.shot);
  else if (d.site) showSites(d.site);
}

// ---------------------------------------------------------------- dialogs
function openModal(title, subtitle, cls = '') {
  closeModal();
  S.modalTrigger = document.activeElement;
  const layer = S.modal = el('div', 'wf-modal-layer'), dialog = el('section', 'wf-modal ' + cls);
  dialog.setAttribute('role', 'dialog'); dialog.setAttribute('aria-modal', 'true'); dialog.setAttribute('aria-label', title);
  layer.append(dialog);
  dialog.innerHTML = `<header><div><small>${esc(subtitle)}</small><h2>${esc(title)}</h2></div><button aria-label="Close dialog">${icon('close')}</button></header>`;
  const close = dialog.querySelector('button');
  close.onclick = closeModal;
  layer.addEventListener('click', e => { if (e.target === layer) closeModal(); });
  dialog.addEventListener('keydown', e => {
    if (e.key !== 'Tab' || e.defaultPrevented) return;
    const list = [...dialog.querySelectorAll('a[href],button:enabled,select:enabled,input:enabled,textarea:enabled,summary,[tabindex="0"]')].filter(n => n.getClientRects().length);
    const first = list[0], last = list.at(-1);
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  S.shell.append(layer);
  close.focus();
  return dialog;
}
function closeModal() {
  if (!S) return;
  S.disposeHangar?.(); S.disposeHangar = null;
  if (S.modal?.classList.contains('wf-camera-task-layer')) S.shell.querySelector('.wf-camera').inert = false;
  S.modal?.remove(); S.modal = null; S.refreshModal = null;
  if (S.modalTrigger?.isConnected) S.modalTrigger.focus({preventScroll: true});
  S.modalTrigger = null;
}
function replayNotice(dialog, again) {
  dialog.append(el('p', 'wf-notice', 'Reviewing the past. Return to the latest time to task, collect or report.'));
  dialog.append(button('Return to the present', 'Return to ' + dtg(S.highWater), () => { returnToLatest(S.clock, S.highWater); S.clock.play(); updateUI(true); again(); }, 'wf-primary'));
}
function order(assetId, pirId, profile, more = {}) {
  if (replaying()) { toast('Return to the latest time to task an aircraft.', true); return; }
  // The watch can cross a deadline while a tasking panel is open.
  if (!openTargets(S.clock.t).some(p => p.id === pirId)) { toast('This requirement has closed.', true); return; }
  const asset = findAsset(assetId), result = S.game.order(assetId, pirId, profile, S.clock.t, more);
  if (!result.ok) { toast(`${asset.name}: ${result.why}`, true); return; }
  syncDisplay();
  const at = aircraftAt(sim(), assetId, S.clock.t + 61);
  const slot = aircraftAt(sim(), assetId, Math.ceil(S.clock.t / 60) * 60);
  const wait = slot.phase === 'queued' ? ` · runway ${slot.runway} at ${dtg(slot.launchAt)}` : '';
  toast(`${asset.name} tasked to ${pirId}${wait}${at.eta ? ' · on station ' + dtg(at.eta) : ''}`);
  if (!S.camera) { S.selected = assetId; S.world?.focus(assetId, false); S.cardId = null; }
  checkpoint(); updateUI(true);
  return true;
}
function recall(assetId) {
  if (replaying()) { toast('Return to the latest time to recall an aircraft.', true); return; }
  const queued = aircraftAt(sim(), assetId, S.clock.t).phase === 'queued';
  S.game.recall(assetId, S.clock.t); syncDisplay();
  toast(`${findAsset(assetId).name} ${queued ? 'launch cancelled' : 'RTB'}`);
  checkpoint(); updateUI(true);
  return true;
}
function wireTasking(host, again) {
  host.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    if (b.dataset.task && b.dataset.profile) {
      const pir = host.dataset.pir || b.closest('[data-pir]')?.dataset.pir;
      again(order(b.dataset.task, pir, b.dataset.profile, b.dataset.hold ? {search: false} : {}));
    } else if (b.dataset.rtb) again(recall(b.dataset.rtb));
    else if (b.dataset.sensor) openCamera(b.dataset.sensor, b.dataset.for);
    else if (b.dataset.shot) openExploit(b.dataset.shot, {back: again});
  });
}
// Show the issued question and the analyst's evidence, including only known positions.
function openRequirement(pirId) {
  const t = S.clock.t, w = world(), pir = pirAt(sim(), pirId, t);
  if (!pir || pir.issued > t || S.camera || S.exploit || S.briefing) return;
  S.readPirs?.add(asked(pirId));
  const dialog = openModal(`${pir.id} · ${pir.title}`, `PRIORITY ${pir.priority} · ${pir.sector_name.toUpperCase()} · LTIOV ${dtg(pir.deadline)}`, 'wf-requirement wf-pir-brief');
  const body = el('div', 'wf-req-body'); dialog.append(body);
  const paint = () => {
    // (the card is of one target; what is held and reported is the requirement's, whichever target the card is of)
    const now = S.clock.t, st = requirementState(w, S.game, asked(pirId), now), p = pirAt(sim(), pirId, now);
    const est = p.aim ? p.aim(now) : null, standing = est ? fixesOn(S.game, p.id, now) : [];
    // a requirement in two parts: which part this card is of, and the way to the other
    const mate = p.parts ? sim().pirs.find(q => p.of ? q.id === p.of : q.of === p.id) : null;
    const twoParts = mate ? `<div class="wf-req-parts"><p class="wf-explainer"><b>Two parts.</b> ${esc(p.parts.fixed.name[0].toUpperCase() + p.parts.fixed.name.slice(1))}: a fixed site, collected there. ${esc(p.parts.moving.name[0].toUpperCase() + p.parts.moving.name.slice(1))}: located and tracked as a subject under way; may not be present. Each exposure answers for the part it shows; the report rests on both. This card: <b>${esc(partName(p))}</b>.</p>
      <button type="button" data-other-part="${esc(mate.id)}">${icon('arrow', 14)} ${esc(mate.id)} · ${esc(partName(mate))}</button></div>` : '';
    const datumWord = est?.report.kind === 'reckoned' ? 'reckoning' : est?.report.kind === 'sighting' ? 'last sighting' : 'last report';
    const locating = est ? `<div class="wf-req-live"><p class="wf-explainer"><b>${p.of ? esc(partName(p)[0].toUpperCase() + partName(p).slice(1)) + '.' : 'Subject under way.'}</b> ${esc(reportText(est.report, p.motion))}</p>
      <p class="wf-explainer" title="Aircraft are sent to the estimate and follow it; satellite accesses are those over it.">Your estimate at ${dtg(now)}: ${Math.abs(est.lat).toFixed(2)}°${est.lat >= 0 ? 'N' : 'S'} ${Math.abs(est.lon).toFixed(2)}°${est.lon >= 0 ? 'E' : 'W'}, ${est.kn < STOPPED_KN ? 'no way on' : `${String(Math.round(est.course)).padStart(3, '0')}° at ${Math.round(est.kn)} kt`},
        DR ${est.age < 3600 ? Math.round(est.age / 60) + ' min' : (est.age / 3600).toFixed(1) + ' h'} from ${est.datum.kind === 'fix' ? 'fix ' + dtg(est.datum.at) : est.datum.kind === 'contact' ? `${esc(findAsset(est.datum.asset)?.name || 'aircraft')} contact report ${dtg(est.datum.at)} (unidentified)` : datumWord}${est.by === 'fixes' ? ', course and speed made good between the last two positions' : est.by === 'contacts' ? ', course and speed made good between contact reports' : ''}.
        Within <b>${Math.round(est.radiusKm)} km</b> · ${standing.length} fix${standing.length === 1 ? '' : 'es'} held.</p></div>` : '';
    const location = est ? locating : `<p class="wf-brief-location"><b>Fixed site</b> ${Math.abs(p.lat).toFixed(3)}°${p.lat >= 0 ? 'N' : 'S'} &nbsp;${Math.abs(p.lon).toFixed(3)}°${p.lon >= 0 ? 'E' : 'W'}</p>`;
    const exploited = st.held.filter(shot => shot.finding).length;
    const guidance = {
      identify: 'Look for a clear outline and enough detail to identify the subject or activity.',
      classify: 'Look for distinguishing features that separate the subject from similar types.',
      target: 'Look for fine details that establish the exact position and layout of the activity.',
    };
    const issue = st.pir.inject_text;
    body.innerHTML = `<p class="wf-req-question">${esc(p.question)}</p>
      ${issue ? `<p class="wf-issue"><b>Original J2 message</b> ${esc(issue)}</p>` : ''}
      ${twoParts}
      <section class="wf-brief-area"><h3 class="wf-group-label">Area of interest · ${esc(p.sector_name)}</h3>
        ${location}</section>
      <dl class="wf-pir-details">
        <div><dt>Reporting window</dt><dd>${dtg(p.issued)} – ${dtg(p.deadline)}</dd>
          <dd class="${now >= p.deadline ? 'late' : ''}">${left(p.deadline - now)}${p.escalated ? ' · LTIOV extended' : ''}</dd></div>
        <div><dt>Information needed · ${esc(p.asks === 'works' ? 'Site activity' : p.asks)}</dt><dd>${esc(p.level.toUpperCase())} · ${esc(TIER_TEXT[p.min_res])} resolution</dd>
          <dd>${esc(w.meta.res_tiers[p.min_res]?.replace(/^[^,]+, /, '') || TIER_TEXT[p.min_res])}</dd></div>
        <div><dt>Imagery</dt><dd>${st.held.length} held · ${exploited} exploited · ${st.pending.length} on order</dd>
          <dd>${st.held.length ? 'Latest exposure ' + dtg(Math.max(...st.held.map(shot => shot.t))) : 'No imagery delivered yet'}</dd></div>
        <div><dt>Report status</dt><dd>${esc(st.status.toUpperCase())}</dd>
          <dd>${st.latest ? esc(st.latest.id) + ' · ' + dtg(st.latest.t) : 'No report filed'}</dd></div>
      </dl>
      <p class="wf-explainer">${esc(guidance[p.level] || '')} Keep at least 60% of the subject visible. A partially obscured image may only establish presence.</p>
      ${now < p.deadline ? `<div class="wf-req-actions"><button class="wf-primary" data-plan-pir="${esc(p.id)}">Tasking &amp; Sensors · ${esc(p.id)} ${icon('arrow',16)}</button></div>` : ''}`;
    const plan = body.querySelector('[data-plan-pir]');
    if (plan) plan.onclick = () => openCollectionFor(pirId);
    const other = body.querySelector('[data-other-part]');
    if (other) other.onclick = () => openRequirement(other.dataset.otherPart);
  };
  refreshPir(paint);
}

// Compare all collectors for one target from the same board as the per-aircraft plans.
function openCollectionFor(pirId) {
  const w = world(), pir = pirAt(sim(), pirId, S.clock.t);
  if (!pir || pir.issued > S.clock.t || S.camera || S.exploit || S.briefing) return;
  closeModal();
  if (S.tab !== 'collection' || !S.space.classList.contains('board-open')) setTab('collection');
  const dialog = openModal(`${pir.id} · ${pir.title}`, 'TASKING & SENSORS · LTIOV ' + dtg(pir.deadline), 'wf-requirement wf-plan');
  const body = el('div', 'wf-req-body'); body.dataset.pir = pirId; dialog.append(body);
  if (replaying()) { replayNotice(dialog, () => openCollectionFor(pirId)); return; }
  const paint = () => {
    const now = S.clock.t, p = pirAt(sim(), pirId, now);
    if (now >= p.deadline) { body.innerHTML = '<p class="wf-notice">The LTIOV has passed.</p>'; return; }
    const live = collectorsOn(p, now), options = taskingHtml(w, S.game, p, now);
    body.innerHTML = `<p class="wf-req-question small">${esc(p.question)}</p>
      <div class="wf-req-facts"><span>Priority <b>${p.priority}</b></span><span>${esc(p.level)} · <b>${esc(TIER_TEXT[p.min_res])} resolution</b></span><span>${left(p.deadline - now)}</span></div>
      ${live.length ? `<div class="wf-req-live">${live.map(a => `<button class="wf-primary" data-sensor="${esc(a.id)}" data-for="${esc(p.id)}">${icon('eye', 16)} ${esc(a.name)} · target in reach · operate the sensor</button>`).join('')}</div>` : ''}
      <h3 class="wf-group-label">Aircraft · you task these</h3><div class="tk-aircraft">${options.aircraft}</div>
      <h3 class="wf-group-label">Satellites · automatic orbits</h3>${options.sats}`;
  };
  wireTasking(body, paint);
  refreshPir(paint);
}

function refreshPir(paint) {
  const key = () => [Math.floor(S.clock.t / 60), S.game.revision, S.game.log.shots.length].join();
  let painted = performance.now(), last = key();
  S.refreshModal = () => {
    const now = performance.now();
    if ((!S.clock.playing || now - painted > 1500) && key() !== last) {
      painted = now; last = key(); paint();
    }
  };
  paint();
}
// Keep the active camera, clock and audio session mounted behind the orders.
function openSensorTasking(withdrawing = false) {
  if (!S.camera || S.modal || S.menu || replaying()) return;
  const asset = findAsset(S.cameraId), feed = S.shell.querySelector('.wf-camera');
  if (!asset || !isAircraft(asset) || aircraftAt(sim(), asset.id, S.clock.t)?.lost) return;
  S.camera.dismissSpeeds();
  S.toast.classList.add('hidden');
  const dialog = openModal(asset.name + ' · ' + shortType(asset), 'TASK THIS AIRCRAFT', 'wf-camera-task');
  S.modal.classList.add('wf-camera-task-layer');
  feed.inert = true;
  const close = dialog.querySelector('header button');
  close.title = 'Return to sensor (Esc)';
  if (withdrawing) dialog.append(el('p','wf-notice','Withdrawing. Choose a new assignment or continue home.'));
  const body = el('div', 'wf-req-body');
  dialog.append(body);
  function paint() {
    const now = S.clock.t;
    if (aircraftAt(sim(), asset.id, now).lost) { closeModal(); return; }
    const targets = openTargets(now).sort((a,b) => a.priority-b.priority || a.deadline-b.deadline);
    // Keep keyboard focus and scroll position when a new minute updates ETAs.
    const active = document.activeElement, pir = active.closest('[data-pir]')?.dataset.pir;
    const scroll = body.scrollTop;
    const focused = body.contains(active);
    body.innerHTML = sensorTaskingHtml(world(), S.game, asset, targets, now);
    if (focused) {
      const match = [...body.querySelectorAll('button:enabled')].find(b =>
        b.closest('[data-pir]')?.dataset.pir === pir && b.dataset.profile === active.dataset.profile &&
        b.dataset.hold === active.dataset.hold);
      (match || close).focus({preventScroll:true});
    }
    body.scrollTop = scroll;
  }
  wireTasking(body, accepted => {
    if (accepted) closeModal();
    else paint();
  });
  refreshPir(paint);
}

// One aircraft: every open requirement it could fly against.
function openTasking(assetId) {
  hidePanel();
  const w = world(), t = S.clock.t;
  if (!assetId) {
    const dialog = openModal('Task an aircraft', dtg(t) + ' · CHOOSE AN AIRCRAFT', 'wf-dispatch');
    dialog.append(el('p', 'wf-explainer', 'Aircraft hold station until recalled, turned away or engaged; the RQ-170 also leaves at bingo fuel. Satellites are not tasked.'));
    const list = el('div', 'wf-flight-list'); dialog.append(list);
    for (const a of w.assets.filter(isAircraft)) {
      const at = aircraftAt(sim(), a.id, t);
      const row = button('Task ' + a.name, `${aircraftIcon(a, 48)}<div><strong>${esc(a.name)}</strong> <span>${esc(a.roster.class)}</span><small>${esc(shortType(a))} · ${Object.values(a.profiles).map(p => p.label).join(' / ')}</small></div>
        <div><b>${esc(assetStatus(a, t))}</b><small>${esc(a.home.name)}</small></div><em><span>${at.airborne ? 'Retask' : 'Task'}</span>${icon('arrow', 15)}</em>`, () => openTasking(a.id));
      row.disabled = at.lost; list.append(row);
    }
    return;
  }
  const asset = findAsset(assetId);
  const dialog = openModal(`${asset.name} · ${shortType(asset)}`, 'TASK THIS AIRCRAFT · ' + dtg(t), 'wf-requirement');
  dialog.append(el('p', 'wf-explainer', esc(asset.quality_note || asset.description || '')));
  if (replaying()) { replayNotice(dialog, () => openTasking(assetId)); return; }
  const body = el('div', 'wf-req-body'); dialog.append(body);
  const paint = () => {
    const now = S.clock.t, pirs = openTargets(now).sort((a, b) => a.priority - b.priority || a.deadline - b.deadline);
    body.innerHTML = pirs.map(p => `<section data-pir="${esc(p.id)}"><h3 class="wf-task-heading"><b>${esc(p.id)}</b>${priorityBadge(p)}<span>${esc(p.title)}</span><time>LTIOV ${dtg(p.deadline)}</time></h3>
      <p class="wf-req-question small">${esc(p.question)}</p>${taskingHtml(w, S.game, p, now, assetId).aircraft}</section>`).join('') || '<p class="wf-empty">No requirement is open.</p>';
  };
  wireTasking(body, () => { if (S.modal?.contains(body)) paint(); });
  paint();
}
function sensorMenu(pirId) {
  if (S.tab !== 'collection') hidePanel();
  const w = world(), t = S.clock.t, dialog = openModal('Operate a sensor', dtg(t) + ' · COLLECTORS', 'wf-camera-menu');
  dialog.append(el('p', 'wf-explainer', 'A target is in reach while a satellite is in access or an aircraft is on station.'));
  for (const [label, group] of [['Aircraft', w.assets.filter(isAircraft)], ['Satellites · automatic orbits', w.satellites.filter(isSatellite)]]) {
    dialog.append(el('h3', 'wf-group-label', label));
    const grid = el('div', 'wf-cams'); dialog.append(grid);
    for (const a of group) {
      const reach = targetsFor(w, sim(), a, t), lost = isAircraft(a) && aircraftAt(sim(), a.id, t).lost;
      const card = el('div', 'wf-camera-row');
      const open = button('Open ' + a.name, `<div class="wf-cam-id">${assetIcon(a, isAircraft(a) ? 34 : 20)}<div><b>${esc(a.name)}</b><small>${esc(assetStatus(a, t))}</small></div></div>
        <div class="wf-cam-meta"><span>${esc(shortType(a))} · ${isAircraft(a) ? modesOf(a).join(' + ') : a.sensor}</span><span class="${reach.length ? 'in-range' : ''}">${reach.length ? reach.map(x => x.pir.id).join(', ') + ' in reach' : 'Nothing in reach'}</span></div>`,
        () => openCamera(a.id, pirId));
      if (lost) open.title = 'Feed Lost';
      card.append(open); grid.append(card);
    }
  }
}
function setBusy(active) { for (const node of S.shell.querySelectorAll('.wf-header,.wf-space,.wf-timeline')) node.inert = active; }
function endCamera() {
  if (S.modal?.classList.contains('wf-camera-task-layer')) closeModal();
  S.interceptPanel = null;
  S.radio.attach(null); setBusy(false); S.camera?.dispose(); S.camera = null; S.cameraId = null;
  if (S.mapRate && S.clock.rate === 1) S.clock.setRate(S.mapRate);
  S.mapRate = null;
  updateUI(true);
}
// Follow a challenge on the shared clock, including when the player leaves
// this feed. The simulation handles the outcome and records the time of loss.
function checkIntercept(t) {
  if (!S.camera || replaying() || !isAircraft(findAsset(S.cameraId))) return;
  const call = S.game.intercept(S.cameraId,t);
  if (!call) { S.interceptPanel?.remove(); S.interceptPanel = null; return; }
  if (!S.interceptPanel) {
    if (S.modal && !call.choice) closeModal();
    syncDisplay();
    const panel = S.interceptPanel = el('section','cam-intercept');
    const feed = S.shell.querySelector('.wf-camera');
    panel.setAttribute('aria-label','J-20 airspace warning');
    panel.innerHTML = '<strong>OPFOR / J-20</strong><p role="alert" lang="zh-CN"></p><small></small><div></div>';
    panel.querySelector('p').textContent = radioLines['J20.warning'][2];
    feed.append(panel);
    if (!call.choice) {
      // Give the player real seconds to act even during fast-forward.
      S.mapRate = null; S.clock.setRate(1);
      S.radio.warning();
      const respond = choice => {
        if (!S.game.respond(call,choice,S.clock.t)) return;
        syncDisplay(); checkpoint();
        if (choice === 'retask') {
          checkIntercept(S.clock.t);
          openSensorTasking(true);
        } else checkIntercept(S.clock.t);
      };
      const controls = panel.querySelector('div');
      controls.append(button('Proceed','Proceed',()=>respond('proceed')),button('Retask','Retask',()=>respond('retask')));
    }
    checkpoint();
  }
  const panel = S.interceptPanel, left = countdownText(call.lossAt-t);
  panel.classList.toggle('committed',!!call.choice);
  const text = (call.choice ? 'Proceeding · Feed loss in ' : 'Retask to withdraw · Staying on course risks loss in ') + left;
  const note = panel.querySelector('small');
  if (note.textContent !== text) note.textContent = text;
}

function openCamera(sourceId, preferred, {ahead = false} = {}) {
  const source = findAsset(sourceId);
  if (!source || S.camera || S.exploit || S.briefing) return;
  if (replaying()) { toast('Return to the latest time to operate a sensor.', true); return; }
  closeModal(); hidePanel();
  S.selected = sourceId; S.world?.focus(sourceId, false); S.cardId = null;
  setBusy(true); S.cameraId = sourceId; S.toast.classList.add('hidden');
  // Let a departure play in real time. Leave the map speed alone unless the
  // player explicitly changes it in the console.
  if (isAircraft(source) && S.clock.rate > 1 && flightAt(world(), sim(), source, S.clock.t)?.ground) {
    S.mapRate = S.clock.rate; S.clock.setRate(1);
  }
  const run = S;
  try {
    S.camera = startCamera(S.shell, {world: world(), game: S.game, clock: S.clock, quality: S.options.quality, cache: S.cameraCache ??= cameraCache()}, source, {
      preferred, ahead, onMenu: () => pauseMenu(), onExit: endCamera, canRecord: () => !replaying(),
      onTask: isAircraft(source) ? openSensorTasking : undefined,
      onSource: pir => { endCamera(); sensorMenu(pir); },
      onPlayback: () => { S.mapRate = null; checkpoint(); }, onNotice: (msg, bad) => toast(msg, bad),
      // a fix moves the estimate: the aircraft following it, the accesses over it and the map are worked out again
      onFix: () => { if (S !== run) return; syncDisplay(); checkpoint(); },
      onShutter: shot => {
        if (S !== run) return;
        run.sound.shutter?.(); S.cues = null; checkpoint();
        pictures().taken(shot);
        if (delivered(shot, S.clock.t)) toast(`${shot.id} saved · ${shot.pir}`, false, ['Exploit it now', () => { endCamera(); openExploit(shot.id); }]);
        else toast(`${shot.id} ordered · the vendor delivers it at ${dtg(shot.availableAt)}`);
      }});
    if (isAircraft(source)) { S.radio.attach(S.shell.querySelector('.cam-radio')); checkIntercept(S.clock.t); }
  } catch (error) { console.error('Sensor unavailable', error); endCamera(); S.cameraCache?.clear(); toast('The sensor view needs WebGL. Enable it to operate a sensor.', true); }
}
// First-phase exploitation of one delivered image.
async function openExploit(shotId, {back} = {}) {
  if (S.exploit || S.camera) return;
  const run = S, w = world(), shot = S.game.log.shots.find(s => s.id === shotId);
  if (!shot || !delivered(shot, S.clock.t)) { toast('That image has not been delivered yet.', true); return; }
  // (a picture this browser does not hold is drawn again from the exposure's record)
  const stored = await loadImage(w, shotId) || await pictures().ensure(shotId);
  if (S !== run || S.exploit) return;
  if (!stored) { toast(`Image ${shotId} is not stored in this browser; its record and findings are kept.`, true); return; }
  closeModal(); hidePanel(); setBusy(true); S.toast.classList.add('hidden');
  const finish = () => { setBusy(false); S.exploit = null; updateUI(true); };
  // (the other exposures of the same requirement: of both its targets, where it is asked in two parts)
  const others = shotsAt(S.game, S.clock.t, asked(shot.pir)).filter(s => s.id !== shotId && delivered(s, S.clock.t));
  S.exploit = mountExploitation(S.shell, {world: w, game: S.game, shot, url: stored.url, clock: S.clock, readOnly: false, compare: others,
    loadImage: id => loadImage(w, id), onPlayback: checkpoint,
    onFix: () => { if (S !== run) return; syncDisplay(); S.panelSignature = null; checkpoint(); },
    onSaved: finding => { S.game.updateShot(shotId, {finding}); S.panelSignature = null; },
    onClose: () => { finish(); back?.(); },
    onReport: () => { finish(); openReport(shot.pir, shotId); }});
}
function openReport(pirId, cite) {
  pirId = asked(pirId);                                    // (a report is on the requirement, whichever of its targets it was opened from)
  if (S.camera || S.exploit) return;
  hidePanel();
  const pir = pirAt(sim(), pirId, S.clock.t);
  if (!pir) return;
  const dialog = openModal(`Report · ${pir.id} · ${pir.title}`, 'IMAGERY INTERPRETATION REPORT', 'wf-report');
  const host = el('div'); dialog.append(host);
  mountReportDesk(host, {world: world(), game: S.game, pirId, clock: S.clock, isReplay: replaying, cite,
    onOpenShot: id => openExploit(id, {back: () => openReport(pirId)}), onClose: closeModal,
    onFiled: result => {
      syncDisplay(); S.sitesKey = null; checkpoint(); closeModal(); updateUI(true);
      const r = result.report;
      toast(r.action === 'ESCALATE' ? `${pirId}: LTIOV extended to ${dtg(result.deadline)}` : r.action === 'WITHHOLD' ? `${pirId}: decision to withhold recorded`
        : r.delivery.status !== 'delivered' ? `${r.id} did NOT go out: the channel is down. File again on another channel.` : r.delivery.at > S.clock.t ? `${r.id} is with the courier · arrives ${dtg(r.delivery.at)}` : `${r.id} delivered to the JIOC`,
        r.delivery?.status && r.delivery.status !== 'delivered' && r.action !== 'WITHHOLD');
    }});
}
function showOutbrief() {
  if (S.camera || S.exploit) return;
  checkpoint(); hidePanel();
  const t = S.highWater, w = world(), final = t >= w.duration;
  const dialog = openModal(final ? 'End of watch · outbrief' : 'Watch summary', dtg(t) + (final ? ' · THE COMMANDER DECIDES' : ' · THE WATCH IS STILL RUNNING'), 'wf-outbrief');
  dialog.append(el('div', 'wf-outbrief-body', outbriefHtml(w, S.game, t)));
  const row = el('div', 'wf-req-actions'); dialog.append(row);
  if (final) row.append(button('Save the outbrief', 'Save the outbrief (HTML)', () => downloadOutbrief(w, S.game, t), 'wf-primary'));
  if (S.api.local) row.append(button('Start a new exercise', 'NEW EXERCISE', newExercise));
}
function newExercise() {
  const w = world(), confirm = openModal('Start a new exercise?', 'NEW EXERCISE');
  if (S.api.canStart) {
    confirm.append(el('p', 'wf-panel-intro', 'A different seed draws new requirements, weather and events.'));
    confirm.append(savedFirst());
    confirm.append(button('New Game', 'NEW GAME', newGame, 'wf-primary'));
    return;
  }
  confirm.append(el('p', 'wf-panel-intro', 'This replaces the current watch. A new seed draws different requirements, ground truth, weather and White Cell events.'));
  confirm.append(savedFirst());
  const form = el('div', 'wf-new', `<label>Seed <input type="number" min="1" max="2147483646" value="${(w.seed + 1) % 2147483647}"></label>
    <label class="wf-toggle"><span>Heavy requirement load: eight requirements, forcing triage</span><input type="checkbox" ${w.meta.load === 'heavy' ? 'checked' : ''}></label>`);
  confirm.append(form, button('Replace this exercise', 'START THE NEW WATCH', () => { S.pendingReset = true; S.api.setValue({type: 'reset', seed: clamp(Math.round(+form.querySelector('input').value) || 1, 1, 2147483646),
    load: form.querySelector('[type=checkbox]').checked ? 'heavy' : 'standard', nonce: playerId()}); }, 'wf-primary'));
}
// The air-defence and laser sites as animated 3D scenes at the watch time: lit by its sun, and doing what the watch has them doing.
function showSites(id) {
  if (S.camera || S.exploit || !viewableSites(world()).length) return;
  hidePanel();
  const m = openModal('OPFOR sites', 'AS THEY STAND NOW  /  NOTIONAL PLACEMENT', 'wf-sites-modal');
  S.disposeHangar = mountSiteViewer(m, {world: world(), clock: S.clock, initial: id, state: (site, t) => siteState(world(), sim(), site, t)});
}
function showHangar() { hidePanel(); const m = openModal('Blue hangar', 'AIRCRAFT  /  ARTWORK'); S.disposeHangar = mountHangar(m, world()); }
function showSources() {
  const w = world(), m = openModal('About this exercise', 'DATA & SIMULATION'), body = el('div', 'wf-source-body'); m.append(body);
  body.innerHTML = `<p class="wf-panel-intro">Build ${__WATCHFLOOR_BUILD__} · seed ${w.seed} · ${esc(w.meta.load)} load · weather pattern: ${esc(w.meta.weather_pattern)}</p>
    <p>${esc(w.meta.source)}</p>
    <h3>What is simulated</h3><p>The clock runs one continuous 24-hour day. Requirements, White Cell events and locating reports arrive at times of their own, each requirement is due by its own latest time of value, and METOC issues a forecast at 0000Z, 0600Z, 1200Z and 1800Z. Satellite paths replay public orbital elements with SGP4; a satellite can image a target only while it is above its minimum elevation, and its ground sample distance worsens off nadir.
      Aircraft fly great-circle routes at their cruise speeds and hold where you send them. Weather is one seeded cloud field: the map, the METOC table and every image look through the same clouds.
      Each image is rendered from a hidden scene of what is really at the target, at the sensor's resolution, look angle, sun and cloud, with any laser dazzle, radar jamming or camouflage OPFOR has applied. All imagery is computer-generated.</p>
    <h3>The Red Cell and the White Cell</h3><p>A rule-based OPFOR commander looks at the picture every half hour or so and acts on what it could observe by then: public orbits, the aircraft its radars detected, the channels your reports moved on. Each of its measures takes time to come into force and lasts some hours. The White Cell injects friction and support through the day from a seeded draw. Neither sees your reports' content. Their decisions are revealed in the outbrief.</p>
    <h3>Scoring</h3><p>Reports are scored against ICD 203 and ICD 206 tradecraft and against collection-management doctrine: a report is judged against what the imagery it cites can support, not against ground truth you could not have seen.</p>
    <h3>Assumptions</h3><ul>${(w.meta.assumptions || []).map(a => `<li>${esc(a)}</li>`).join('')}</ul>
    <h3>Orbital data</h3><p>${esc(w.epoch?.slice(0, 10))} UTC · ${w.satellites.length} satellites · ${esc(w.meta.orbit_source || 'Skyfield / SGP4')}</p>
    <div class="wf-provenance">${w.satellites.map(s => `<article><b>${esc(s.name)}</b><span>NORAD ${esc(s.provenance?.catnr || s.provenance?.norad || '—')} · ${esc(s.sensor)} · ${s.national ? 'national tasking' : 'commercial order'}</span><small>${esc(s.type || '')}<br>${esc(s.quality_note || '')}</small></article>`).join('')}</div>
    <div class="wf-source-links"></div>`;
  if (document.getElementById('credits')) { const link = el('a', '', 'Image credits and software licenses'); link.href = '#credits'; body.querySelector('.wf-source-links').prepend(link); }
}
function showLayers() {
  const m = openModal('Map layers and alerts', 'SETTINGS'), body = el('div', 'wf-layer-settings'); m.append(body);
  for (const [name, label] of [['threats', 'OPFOR air defences and closures'], ['counterspace', 'Laser and jammer sites'], ['coverage', 'Collector reach'], ['weather', 'Weather'], ['orbits', 'Satellite orbits'], ['trails', 'Movement trails'], ['labels', 'Labels']]) {
    const row = el('label', 'wf-toggle', `<span>${label}</span><input type="checkbox" ${S.options[name] ? 'checked' : ''}>`);
    row.querySelector('input').onchange = e => { S.options[name] = e.target.checked; S.sitesKey = null; }; body.append(row);
  }
  const hold = el('label', 'wf-quality', '<span>SATELLITE ACCESS ALERTS</span><select><option value="all">Every open requirement</option><option value="p1">Priority one requirements only</option><option value="off">Never</option></select>');
  hold.querySelector('select').value = S.hold.passes; hold.querySelector('select').onchange = e => { S.hold.passes = e.target.value; }; body.append(hold);
  const events = el('label', 'wf-toggle', `<span>Show J2, White Cell and aircraft alerts</span><input type="checkbox" ${S.hold.events ? 'checked' : ''}>`);
  events.querySelector('input').onchange = e => { S.hold.events = e.target.checked; }; body.append(events);
  const quality = el('label', 'wf-quality', '<span>RENDER QUALITY</span><select><option value="high">High</option><option value="balanced">Balanced · lower resolution</option></select>');
  quality.querySelector('select').value = S.options.quality; quality.querySelector('select').onchange = e => { S.options.quality = e.target.value; }; body.append(quality);
}
function showBriefing(firstRun = false) {
  if (S.camera || S.exploit) return;
  if (!firstRun) checkpoint();
  S.firstBriefing = firstRun;
  S.disposeBriefing?.(); S.briefing = true; hidePanel(); closeModal();
  S.disposeBriefing = mountBriefing(S.shell, {onLaunch: launch, onSkip: launch, world: world()});
}
function launch() {
  if (!S?.briefing) return;
  S.disposeBriefing?.(); S.disposeBriefing = null; S.briefing = false;
  if (!S.firstBriefing) return;
  S.firstBriefing = false;
  S.clock.play();
  S.raf = requestAnimationFrame(frame);
  setView('theatre'); setTab('requirements');
  S.alert = {tone: 'amber', t: 0, key: 'start', title: 'The watch is yours', detail: `The clock is running. Follow the four steps at bottom right. ${STEPS.map(x => x.n + ' ' + x.name).join(', ')}. Adjust speed on the timeline.`,
    actions: [['Task an aircraft', () => openTasking()]]};
  S.api.setValue({type: 'continuous_briefed', nonce: playerId()});
  updateUI(true);
}

// ---------------------------------------------------------------- the clock
function frame(now) {
  if (!S) return;
  S.raf = requestAnimationFrame(frame);
  const wasPlaying = S.clock.playing, from = S.clock.t, duration = world().duration || DURATION;
  const t = S.clock.tick(now);
  if (wasPlaying && S.clock.rate > 0 && t > from && t > S.highWater) {
    const cue = cueList().find(c => c.t >= from && c.t <= t && !S.raised.has(c.key) && holds(c));
    if (cue) raise(cue);
  }
  S.highWater = Math.max(S.highWater, t);
  if (t < duration) S.endPending = false;
  else if (wasPlaying && S.clock.rate > 0) { if (S.camera) endCamera(); S.endPending = true; checkpoint(); }
  if (S.menu) {
    S.menu.updateTime();
    if (now - S.lastCheckpoint > 10000) { checkpoint(); S.lastCheckpoint = now; }
    return;
  }
  if (S.endPending && !S.exploit && !S.modal && !S.briefing) { S.endPending = false; showOutbrief(); }
  if (!S.briefing && !S.exploit && !S.disposeHangar) {
    if (S.camera) { try { checkIntercept(t); S.camera.update(now); } catch (error) { endCamera(); S.cameraCache?.clear(); console.error(error); toast('Unable to render the sensor view.', true); } }
    else S.world?.update(t, mapOptions());
  }
  if (now - S.lastUI > 200) {
    // the weather under the sensor's aim, for the optional ambient mix (nothing is worked out with the sound off)
    S.sound.update(t, sim().events, ['surface', 'focus'].includes(S.view), S.clock.playing,
      S.radio.settings.ambient ? S.camera?.ambience() : null);
    if (S.camera) {
      const source = findAsset(S.cameraId);
      if (isAircraft(source)) S.radio.update(atField(world(), sim(), source, t), world().bases, S.clock);
    }
    // The sensor has its own clock, controls and status. Its exit path
    // refreshes the underlying map and event panels in full.
    if (!S.camera || S.alert) updateUI();
    else S.refreshModal?.();
    S.lastUI = now;
  }
  if (now - S.lastCheckpoint > 10000 && !S.firstBriefing) { checkpoint(); S.lastCheckpoint = now; }
}
function checkpoint() {
  if (!S) return;
  S.highWater = Math.max(S.highWater, S.clock.t);
  const rate = S.mapRate ?? S.clock.rate;
  const state = [S.clock.t, S.highWater, rate, S.clock.playing].join();
  if (state === S.saved) return;
  S.saved = state;
  S.api.setValue({type: 'checkpoint', t: S.clock.t, high_water: S.highWater, rate, playing: false, nonce: playerId()});
}
// What lies ahead, in a line under the clock: the next requirement due with no report on it, METOC's next
// scheduled forecast, and the time left to the Commander's decision (which the line over the map also gives, with the time elapsed).
function aheadText(w, t, duration) {
  const open = pirsAt(sim(), t).filter(p => p.deadline > t && requirementState(w, S.game, p.id, t).status === 'open').sort((a, b) => a.deadline - b.deadline)[0];
  const next = nextBriefHour(w, t);
  return [open ? `Next due ${open.id} ${dtg(open.deadline).slice(3)}, in ${span(open.deadline - t)}` : 'Nothing due',
    next == null ? null : `METOC ${dtg(next * 3600).slice(3)}`, `${span(Math.max(0, duration - t))} left`].filter(Boolean).join(' · ');
}
// The marks above the time bar: each issued requirement's latest time of value, and METOC's scheduled forecasts.
// A requirement not yet issued has no mark. A label reads to the right of its mark; where the next mark is too
// near for that, it reads to the left, and a third in the same place is set a line higher.
function dueMarks(w, t, duration) {
  const marks = [...w.meta.metoc_hours.filter(h => h > 0).map(h => ({t: h * 3600, label: 'WX', title: `METOC forecast at ${dtg(h * 3600).slice(3)}`})),
    ...pirsAt(sim(), t).filter(p => p.deadline <= duration).map(p => ({t: p.deadline, due: true, label: p.id, title: `${p.id} is due by ${dtg(p.deadline)}`}))].sort((a, b) => a.t - b.t);
  for (const [i, m] of marks.entries()) {
    if (m.t > duration * .95) m.left = true;
    const before = marks[i - 1];
    if (!before || m.t - before.t >= duration * .08) continue;
    if (before.kept || before.left) m.raised = true; else before.left = true;
    m.kept = true;
  }
  return marks.map(m => { const style = [m.raised ? 'top:-14px' : '', m.left ? 'left:auto;right:4px' : ''].filter(Boolean).join(';');
    return `<i${m.due ? ' class="due"' : ''} title="${esc(m.title)}" style="left:${clamp(100 * m.t / duration, 0, 100)}%"><b${style ? ` style="${style}"` : ''}>${esc(m.label)}</b></i>`; }).join('');
}
function updateUI(force = false) {
  S.refreshModal?.();
  S.exploit?.updateTime?.();
  if (!S.clockEl) return;
  const t = S.clock.t, w = world(), duration = w.duration || DURATION;
  S.clockEl.textContent = clockText(t);
  const date = new Date(Date.parse(w.epoch) + t * 1000);
  S.dateEl.textContent = (Number.isFinite(+date) ? date.toISOString().slice(0, 10) + ' · ' : '') + dtg(t);
  const status = playbackStatus(S.clock, S.highWater, duration);
  S.modeEl.textContent = status;
  S.modeEl.nextElementSibling.textContent = aheadText(w, t, duration);
  S.latestButton.hidden = !replaying();
  S.rateButtons.forEach(([r, b]) => { const on = Math.abs(S.clock.rate) === r; b.classList.toggle('active', on); b.setAttribute('aria-pressed', String(on)); });
  S.scrub.value = Math.floor(t);
  S.scrub.setAttribute('aria-valuetext', clockText(t) + ' UTC · ' + status);
  S.scrub.style.setProperty('--progress', `${100 * t / duration}%`);
  S.scrub.style.setProperty('--latest', `${100 * S.highWater / duration}%`);
  paintSteps(force);
  S.overview.querySelector('[data-watch]').textContent = `${span(t).toUpperCase()} ELAPSED · ${span(Math.max(0, duration - t)).toUpperCase()} TO THE DECISION · ${w.meta.weather_pattern.toUpperCase()}`;
  const events = sim().events.filter(e => e.t <= t);
  S.feed.innerHTML = events.slice(-2).reverse().map(e => `<div class="wf-feed-item"><span class="wf-event-dot ${esc(e.side || 'white')}"></span><time>${dtg(e.t).slice(3)}</time><span>${esc(e.title)}</span></div>`).join('');
  if (force || S.lastEventCount !== events.length) {
    S.lastEventCount = events.length;
    S.eventTicks.innerHTML = events.filter(e => e.kind !== 'metoc').map(e => `<i title="${esc(e.title)}" class="${esc(e.side || 'white')}" style="left:${clamp(100 * e.t / duration, 0, 100)}%"></i>`).join('');
    S.dueMarks.innerHTML = dueMarks(w, t, duration);
  }
  paintAlert(); showSelected(); updatePanel(force);
}
// Skip the quiet time: put the clock at the next moment that needs a decision.
function nextHold() {
  if (S.camera || S.exploit || S.briefing) return;
  if (replaying()) S.clock.seek(S.highWater);
  const duration = world().duration || DURATION, from = S.highWater;
  const cue = cueList().find(c => c.t >= from && !S.raised.has(c.key) && holds(c));
  S.clock.seek(cue ? cue.t : duration); S.highWater = S.clock.t;
  if (cue) { S.clock.play(); raise(cue); }
  else { S.alert = null; S.endPending = true; }
  checkpoint(); updateUI(true);
}

// ---------------------------------------------------------------- the watch in four steps
// The dock at the bottom right is the work in order: requirements, tasking, sensors, imagery, report (workflow.js).
// Each step opens the page the game already has for it and says in a word what is waiting there; the one that most
// needs the analyst is quietly marked. Nothing is closed off: every page is reached as it always was.
const stepPages = {requirements: () => togglePanel('requirements'), tasking: () => togglePanel('collection'), imagery: () => togglePanel('imagery'), report: () => reportMenu()};
const stepTabs = {requirements: 'requirements', tasking: 'collection', imagery: 'imagery'};
function buildSteps(dock) {
  dock.setAttribute('role', 'group'); dock.setAttribute('aria-label', 'The watch in four steps');
  S.steps = {};
  for (const step of STEPS) {
    const b = button(step.does, `<i>${step.n}</i><span><span class="wf-step-name">${esc(step.name)}</span><span class="wf-step-short">${step.short}</span><small></small></span>`, () => stepPages[step.id](), 'wf-step');
    b.dataset.step = step.id; dock.append(b); S.steps[step.id] = b;
  }
}
function paintSteps(force) {
  const t = S.clock.t, w = world(), tab = S.space.classList.contains('board-open') ? S.tab : null;
  // a watch that is resumed has had its requirements read; one that is starting has not
  S.readPirs ??= new Set(S.highWater > 0 ? pirsAt(sim(), S.highWater).map(p => p.id) : []);
  if (tab === 'requirements') for (const p of pirsAt(sim(), t)) S.readPirs.add(p.id);
  const log = S.game.log, key = [Math.floor(t / 20), S.game.revision, log.shots.length, log.shots.filter(x => x.finding).length, S.readPirs.size].join();
  if (force || key !== S.stepsKey) { S.stepsKey = key; S.stepsNow = workflow(w, S.game, t, {read: S.readPirs}); }
  for (const step of S.stepsNow) {
    const b = S.steps[step.id], label = `Step ${step.n} of ${STEPS.length} · ${step.name} · ${step.status}${step.next ? ' · needs you now' : ''}`;
    const title = `${step.n}. ${step.does}. ${step.detail}`;
    if (b.getAttribute('aria-label') !== label || b.title !== title) {
      b.setAttribute('aria-label', label); b.title = title;
      b.querySelector('small').textContent = step.status;
      b.classList.toggle('next', step.next);
      if (step.next) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    }
    b.classList.toggle('open', !!tab && stepTabs[step.id] === tab);
  }
}
// Step 4. A report answers one requirement: choose which, nearest LTIOV first. Each row opens the report desk
// that the requirement's own Report button opens.
function reportMenu() {
  if (S.camera || S.exploit || S.briefing) return;
  hidePanel();
  const w = world(), t = S.clock.t, dialog = openModal('File a report', dtg(t) + ' · CHOOSE A REQUIREMENT', 'wf-dispatch');
  dialog.append(el('p', 'wf-explainer', 'A report answers one requirement from the imagery you have exploited. It must reach the Commander before the latest time the information is of value (LTIOV).'));
  const states = pirsAt(sim(), t).map(p => requirementState(w, S.game, p.id, t)).sort((a, b) => (t >= a.pir.deadline) - (t >= b.pir.deadline) || a.pir.deadline - b.pir.deadline || a.pir.priority - b.pir.priority);
  const list = el('div', 'wf-flight-list wf-report-list'); dialog.append(list);
  for (const st of states) {
    const p = st.pir, exploited = st.held.filter(x => x.finding).length, late = t >= p.deadline;
    const row = button(`${st.latest ? 'Supplement the report on' : 'Report on'} ${p.id}`, `${priorityBadge(p)}
      <div><strong>${esc(p.id)}</strong> <span>${esc(p.sector_name)}</span><small>${esc(p.title)}</small></div>
      <div><b class="${exploited ? '' : 'at-base'}">${exploited ? `${exploited} exploited image${exploited === 1 ? '' : 's'} to cite` : st.held.length ? `${st.held.length} image${st.held.length === 1 ? '' : 's'} held, none exploited` : 'No imagery held yet'}</b>
        <small>${esc(st.status.toUpperCase())}${st.latest ? ' · ' + esc(st.latest.id) : ''} · LTIOV ${dtg(p.deadline)} · ${left(p.deadline - t)}</small></div>
      <em><span>${st.latest ? 'Supplement' : 'Report'}</span>${icon('arrow', 15)}</em>`, () => openReport(p.id));
    if (late) row.classList.add('late');
    list.append(row);
  }
  if (!states.length) list.append(el('p', 'wf-empty', 'No requirement has been issued yet.'));
}

// ---------------------------------------------------------------- saving the watch
// A named save is the analyst's record and where the clock and the interface stood (saves.js). The watch in
// progress is kept as it always was, by the game's log and the host's checkpoint; named saves are kept beside it
// under their own keys and outlive it.
const saveStore = createStore();
let pendingLoad = null;                 // a save waiting for the exercise it belongs to: the host has been asked to start it
function pictures() { return S.pictures ??= createPictures(world(), S.game, {idle: () => !!S && !S.camera && !S.exploit, onDrawn: () => { if (S) { S.panelSignature = null; } }}); }
function watchNow(more) {
  const ui = {tab: S.tab, panel: S.space.classList.contains('board-open'), view: S.view, selected: S.selected, hold: {...S.hold}, options: {...S.options, cinematic: false},
    // the holds already answered at the latest time, so that going back does not raise them a second time
    raised: cueList().filter(c => c.t >= S.highWater - 1 && S.raised.has(c.key)).map(c => c.key), alert: S.alert?.key || null};
  return snapshot(world(), S.game, {t: S.clock.t, highWater: S.highWater, rate: Math.abs(S.mapRate ?? S.clock.rate), build: __WATCHFLOOR_BUILD__, ui}, more);
}
function saveWatch(name) {
  checkpoint();
  const save = watchNow({name});
  return {save, kept: saveStore.put(save)};
}
// Ctrl+S (Cmd+S on a Mac): a save under the default name, at any moment of the watch, the sensor and the desk included.
function quickSave() {
  if (!S || S.briefing) return;
  const {save, kept} = saveWatch(), open = S.camera || S.exploit ? undefined : ['Saves', showSaves];
  if (kept) toast(`Saved · ${save.name}`, false, open);
  else toast('Saved for this visit only: this browser would not keep it. Export it from Menu → Load game to keep it.', true, open);
  S.menu?.refresh();
}
function saveKey(e) {
  if (!S || e.key.toLowerCase() !== 's' || !(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey) return;
  e.preventDefault(); e.stopPropagation();
  if (!e.repeat) quickSave();
}
function showSaves() { pauseMenu('save'); }
function pauseMenu(initial = 'menu') {
  if (!S || S.menu || S.exploit || S.briefing || S.modal) return;
  const run = S;
  S.radio.stop(); checkpoint(); S.toast.classList.add('hidden');
  S.menu = openPauseMenu(S.shell, {
    initial, clock: S.clock, audio: S.radio, onMap: S.camera ? endCamera : null, onRestart: restartGame, onNewGame: newGame,
    saves: {world: world(), store: saveStore, current: () => watchNow({id: 'autosave', name: 'Autosave'}),
      canStart: S.api.canStart ?? !S.api.fixed, save: saveWatch, load: loadSave, start: startAndLoad},
    onClose() {
      if (S !== run) return;
      S.menu = null; S.radio.stop();
      updateUI(true);
    }
  });
}
// The watch being left is kept, once, as the save a load replaced: an undo for a load made by mistake.
function keepLeft() {
  const log = S.game.log;
  if (S.highWater <= 0 && !log.orders.length && !log.shots.length && !log.reports.length) return;
  saveStore.put(watchNow({id: PREVIOUS, name: 'The watch you left · ' + dtg(S.highWater)}));
}
// Go back to a save: the record, the clock, the latest time and the interface are the save's, and the host is told
// so that a reload opens the same moment. The replay of the record is the watch, so everything else follows.
function loadSave(save, {keep = true} = {}) {
  if (!S || (S.camera && !S.menu) || S.exploit) return false;
  const fit = fits(save, world());
  if (!fit.ok) { toast(fit.why, true); return false; }
  return restoreWatch(save, keep);
}

function newGame() {
  if (S.pendingReset) return;
  S.menu?.close(false);
  if (S.camera) endCamera();
  S.clock.pause();
  keepLeft();
  S.pendingReset = true;
  S.api.setValue({type: 'reset', new_game: true, load: world().meta.load || 'standard', nonce: playerId()});
}

// Restart on the same compiled exercise. Reuse the load path so every host,
// including a single offline file, replaces its high-water mark and picture index.
function restartGame() {
  return restoreWatch({t: 0, high_water: 0, ui: {
    tab: 'requirements', panel: true, view: 'theatre', hold: {passes: 'all', events: true}
  }}, true);
}
function restoreWatch(save, keep) {
  const restart = !save.log;
  // the watch being left, kept once as an undo for a load or restart
  const before = S.game.log, known = pictures().marks(), wasBefore = keep ? watchNow({id: PREVIOUS, name: 'The watch you left · ' + dtg(S.highWater)}) : null;
  try {
    S.game.reset();
    if (!restart) { Object.assign(S.game.log, {redWatch: 0}, structuredClone(save.log)); S.game.save(); }
    void S.game.sim.events.length;                        // the record must replay before anything is shown from it
  } catch (error) {
    console.error('The save could not be replayed', error);
    S.game.log = before; S.game.save();
    toast('This save could not be replayed in this exercise. The watch is as it was.', true);
    return false;
  }
  const kept = !!wasBefore && (wasBefore.high_water > 0 || before.orders.length > 0 || before.shots.length > 0 || before.reports.length > 0);
  if (kept) saveStore.put(wasBefore);
  S.menu?.close(false);
  if (S.camera) endCamera();
  S.cameraCache?.clear();
  closeModal(); hidePanel();
  const ui = save.ui || {};
  S.loaded = true;
  S.options.cinematic = false; S.shell.classList.remove('cinematic');
  S.clock.setRate(DEFAULT_RATE);
  S.highWater = save.high_water; S.clock.seek(save.high_water); S.clock.play();
  S.radio.reset(S.highWater);
  S.cues = null; S.sitesKey = null; S.panelSignature = null; S.endPending = false; S.alert = null; S.readPirs = null; S.stepsKey = null;
  S.raised = new Set(Array.isArray(ui.raised) ? ui.raised : []);
  syncDisplay();
  for (const [k, v] of Object.entries(ui.options || {})) if (k in S.options && k !== 'cinematic' && typeof v === typeof S.options[k]) S.options[k] = v;
  for (const [k, v] of Object.entries(ui.hold || {})) if (k in S.hold && typeof v === typeof S.hold[k]) S.hold[k] = v;
  // (nothing is selected while the view is set: the first-person view from a selected aircraft is its sensor,
  // and a load opens no sensor)
  S.selected = null; S.world?.focus(null);
  setView(S.viewButtons[ui.view] ? ui.view : S.view);
  if (ui.selected && findAsset(ui.selected)) selectAsset(ui.selected);
  showSelected();
  if (ui.panel && S.tabButtons[ui.tab]) setTab(ui.tab);
  const cue = ui.alert && cueList().find(c => c.key === ui.alert);
  if (cue && holds(cue)) { S.raised.add(cue.key); S.alert = {...describe(cue), t: cue.t, key: cue.key, from: senderOf(cue)}; }
  S.saved = [S.clock.t, S.highWater, S.clock.rate, S.clock.playing].join();
  S.api.setValue({type: 'restore', t: S.clock.t, high_water: S.highWater, rate: S.clock.rate, nonce: playerId()});
  updateUI(true);
  pictures().reconcile(known).then(n => { if (n && S) toast(`Loaded “${save.name}”. Drawing ${n} exposure${n === 1 ? '' : 's'} again from the record.`); });
  const message = restart ? 'Watch restarted · 00:00:00 UTC · 1×' : `Loaded “${save.name}” · ${dtg(save.high_water)}`;
  toast(message + (kept ? ' · Previous watch in Menu → Load game' : ''));
  return true;
}
// A save of another exercise, where the host can start exercises: start that one, then load the save into it.
function startAndLoad(save) {
  S.menu?.close(false);
  if (S.camera) endCamera();
  keepLeft();
  pendingLoad = save; S.pendingReset = true;
  S.api.setValue({type: 'reset', seed: save.exercise.seed, load: save.exercise.load || 'standard', nonce: playerId()});
}
// A watch has just been opened: the save key, a save that was waiting for this exercise, and any pictures the
// browser no longer holds.
function watchOpened() {
  window.addEventListener('keydown', saveKey, true);
  const save = pendingLoad; pendingLoad = null;
  if (save) {
    const fit = fits(save, world());
    if (!fit.ok) toast(fit.why, true);
    else {
      // the save is of a watch that was briefed: go straight to it
      if (S.briefing) { S.disposeBriefing?.(); S.disposeBriefing = null; S.briefing = false; S.firstBriefing = false; S.raf = requestAnimationFrame(frame); }
      loadSave(save, {keep: false});
      return;
    }
  }
  pictures().reconcile();
}
// In the dialog that starts a new watch: named saves outlive it, and the watch about to be replaced can be saved first.
function savedFirst() {
  const row = el('p', 'wf-panel-intro wf-saved-first', `Named saves are kept. The watch in progress (${dtg(S.highWater)}) is not, unless you save it: `);
  row.append(button('Save the watch in progress first', 'save it now', () => { const {save, kept} = saveWatch(); row.textContent = kept ? `Saved as “${save.name}”.` : 'This browser would not keep the save. Export it from Menu → Load game before starting again.'; }));
  return row;
}
function toast(text, error = false, action) {
  S.toast.textContent = text; S.toast.className = 'wf-toast' + (error ? ' error' : '');
  if (action) S.toast.append(button(action[0], esc(action[0]), () => { S.toast.classList.add('hidden'); action[1](); }));
  clearTimeout(S.toastTimer);
  S.toastTimer = setTimeout(() => { if (S) S.toast.classList.add('hidden'); }, error ? 9000 : action ? 8000 : 4500);
}
// Own Escape before the map canvas or a range input can consume it. A focused
// dialog gets first refusal. Suppress native dialog cancellation on held keys.
function menuKey(e) {
  if (!S || e.key !== 'Escape' || e.isComposing || S.briefing || S.exploit) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  if (e.repeat) return;
  if (S.menu) S.menu.back();
  else if (S.modal) closeModal();
  else if (!S.camera?.dismissSpeeds()) pauseMenu();
}
function destroy() {
  if (!S) return;
  cancelAnimationFrame(S.raf); clearTimeout(S.toastTimer);
  S.disposeBriefing?.(); S.disposeHangar?.(); S.camera?.dispose(); S.cameraCache?.clear(); S.exploit?.(); S.pictures?.dispose(); S.alertHand?.dispose();
  window.removeEventListener('keydown', saveKey, true);
  window.removeEventListener('pagehide', S.saveOnExit); window.removeEventListener('keydown', menuKey, true); document.removeEventListener('visibilitychange', S.visibilityHandler);
  window.removeEventListener('pointerdown', S.unlockAudio, true);
  window.removeEventListener('keydown', S.unlockAudio, true);
  S.radio.destroy(); S.sound.destroy(); S.world?.destroy(); S.root.replaceChildren(); S = null;
}
CA.views.continuous = {render, destroy};
