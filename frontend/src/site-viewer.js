// OPFOR sites. The air-defence batteries and laser dazzling sites that threaten the cell's
// collectors, as animated scenes that show what each site is doing at the watch time: a battery's
// erected launchers follow its readiness and its engagement radar the aircraft it tracks; a laser
// site's domes follow the satellite overhead and its beam fires only while it is dazzling a pass.
// With no watch to read (`state` not given) the scenes run their own cycles. The models are
// recognition aids; their placement at each real site is notional.
import * as THREE from 'three';
import {daylightAt, dusk} from './night-light.js';
import {createShoreScene, updateShoreScene} from './shore-scene.js';
import {shoreLens, shoreOrbit} from './shore-orbit.js';
import {createOcean} from './ocean.js';
import {sunLocal, dtg} from './geo.js';

const NOTES = {
  sam: {kind: 'HQ-9B surface-to-air missile battery', look: [
    ['Launchers', 'Four 8x8 transporter-erector-launchers, each raising four canisters at the rear. Count the erected ones: two of four is this battery at its standing readiness, three a battery alerted by an earlier ISR flight over its sector, all four one alerted twice.'],
    ['Engagement radar', 'One HT-233 phased-array radar on its own truck, at the centre of the site: a flat face leaning back. It scans its sector until an aircraft enters the envelope, then turns to hold on it.'],
    ['Acquisition radar', 'A tall, narrow planar antenna turning continuously on a mast, on its own 6x6 truck. It is what detects an aircraft before the battery engages.'],
    ['Layout', 'Launchers spread round the radar behind blast walls, tied to a command post and generator by cable.']]},
  laser: {kind: 'Laser dazzling site', look: [
    ['Beam director', 'A slit dome on the operations building. The slit opens toward the satellite it is tracking; with none above its horizon mask the dome parks pointing high.'],
    ['Tracking dome', 'A second, smaller dome: the optical tracker that holds the beam on a passing satellite.'],
    ['Cooling plant', 'Chillers and tanks beside the building. A laser of this power needs them; a ground station does not.'],
    ['The beam', 'On only while the site is dazzling a satellite on a pass. Optical satellites image by day, so that is when it fires. The rest of the time the site could pass for an observatory.']]},
};

// Which scene, if any, shows a threat site: the battery scene is an HQ-9B; the laser scene any dazzler.
export function sceneFor(site) {
  if (site.kind === 'asat_laser') return 'laser';
  if (site.kind === 'sam' && /HQ-9/.test(site.name || '')) return 'sam';
  return null;
}
export function viewableSites(world) {
  return [...world.threats, ...world.asat].filter(sceneFor).map(site => ({site, scene: sceneFor(site)}));
}

// What the watch says a site is doing, as the scene's moving parts.
export function driveFor(state) {
  if (!state) return null;
  if (state.kind === 'laser') return {bearing: state.tracking?.bearing ?? null, elevation: state.tracking?.elevation ?? null, firing: !!state.firing};
  if (state.kind === 'sam') return {erected: state.erected, bearing: state.tracking?.bearing ?? null};
  return null;
}

// `state(site, t)` reads the site's condition from the watch; the main console passes the game's siteState.
export function mountSiteViewer(dialog, {world, clock, initial, state = null}) {
  const entries = viewableSites(world), esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  dialog.classList.add('wf-sites');
  const stage = document.createElement('div');
  stage.className = 'sites-scene';
  stage.innerHTML = '<div class="sites-caption"><small></small><h3></h3><p></p><p class="sites-state" role="status"></p></div><div class="sites-controls"><span>Drag to turn · Scroll to zoom</span><button type="button">Reset view</button></div>';
  const notes = document.createElement('div'); notes.className = 'sites-notes';
  const nav = document.createElement('nav'); nav.setAttribute('aria-label', 'OPFOR sites');
  dialog.append(stage, notes, nav);
  let renderer;
  try { renderer = new THREE.WebGLRenderer({antialias: true}); } catch { /* the notes still read without WebGL */ }
  if (!renderer) { stage.querySelector('.sites-controls span').textContent = 'The 3D view needs WebGL.'; }
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, .05, 200);
  const sky = new THREE.HemisphereLight(0xcfe4f5, 0x6d6a5c, 1), sun = new THREE.DirectionalLight(0xffecd0, 3);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.00015; sun.shadow.normalBias = .004;
  Object.assign(sun.shadow.camera, {left: -7, right: 7, top: 7, bottom: -7, near: .5, far: 40}); sun.shadow.camera.updateProjectionMatrix();
  // The sea is the game's ocean: it reads each site's chart, so the swell shoals over the beach,
  // breaks on the armour stone and takes the site's shadows. `shade` carries those shadows.
  const shade = new THREE.Mesh(new THREE.PlaneGeometry(12, 12, 120, 120).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({color: 0x071d30, depthWrite: false}));
  shade.position.y = .008; shade.receiveShadow = true;
  scene.add(sky, sun, sun.target, shade);
  const drawOcean = createOcean(scene, {aerial: true, shadow: shade}), openWater = new THREE.Object3D(), origin = new THREE.Vector3(), ray = new THREE.Vector3();
  scene.fog = new THREE.Fog(0x9fc3d8, 30, 120);
  if (renderer) {
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.setAttribute('aria-label', 'Three-dimensional view of the site. Drag to turn, scroll to zoom.');
    renderer.domElement.tabIndex = 0;
    stage.prepend(renderer.domElement);
  }
  const models = new Map(), centre = new THREE.Vector3(), day = new THREE.Color(0x9fc3d8), dark = new THREE.Color(0x070d16), tint = new THREE.Color();
  const backdrop = new THREE.Color(0x9fc3d8);
  scene.background = backdrop;
  const opened = performance.now(), reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let current = null, model = null, yaw = .7, tilt = .42, zoom = 1, reach = 9, raf = 0, last = -Infinity, drag = null, disposed = false;
  let now = null, read = -Infinity;
  const status = stage.querySelector('.sites-state');

  function frame(timestamp) {
    if (disposed) return;
    raf = requestAnimationFrame(frame);
    if (!renderer || !model || document.hidden || timestamp - last < 1000 / 30) return;
    last = timestamp;
    // the site's own sun at the watch time; the machinery keeps moving while the clock is held
    const light = sunLocal(current.site.lat, current.site.lon, Date.parse(world.epoch) + clock.t * 1000);
    const up = light.y, daylight = daylightAt(up), low = 1 - THREE.MathUtils.smoothstep(up, .02, .4);
    const moving = reduced.matches ? 0 : (timestamp - opened) / 1000;
    // the site's condition is read from the watch a few times a second, not every frame
    if (state && (performance.now() - read > 250 || now?.site !== current.site.id || now.t !== clock.t)) {
      read = performance.now();
      try { now = {site: current.site.id, t: clock.t, is: state(current.site, clock.t)}; } catch { now = {site: current.site.id, t: clock.t, is: null}; }
      const text = now.is?.text || '';
      if (status.textContent !== text) status.textContent = text;
      status.classList.toggle('alert', !!now.is?.alert);
    }
    updateShoreScene(model, clock.t + moving, dusk(up), state ? driveFor(now?.is) : null);
    sun.position.set(light.x, Math.max(.12, light.y), light.z).normalize().multiplyScalar(18).add(centre);
    sun.target.position.copy(centre);
    sun.color.setHex(0xffecd0).lerp(tint.setHex(0xff9755), .8 * low);
    sun.intensity = .12 + 3.1 * daylight;
    sky.intensity = .22 + 1.25 * daylight;
    backdrop.copy(dark).lerp(day, daylight);
    scene.fog.color.copy(backdrop);
    renderer.toneMappingExposure = 1 + .35 * (1 - daylight);
    const lens = shoreLens(current.scene, zoom);
    if (camera.zoom !== lens) { camera.zoom = lens; camera.updateProjectionMatrix(); }
    const d = reach * lens / zoom, elevation = model.userData.orbit(yaw, tilt, d);
    camera.position.set(centre.x + Math.sin(yaw) * Math.cos(elevation) * d, centre.y + Math.sin(elevation) * d,
      centre.z + Math.cos(yaw) * Math.cos(elevation) * d);
    camera.lookAt(centre);
    shade.material.opacity = .27 * THREE.MathUtils.smoothstep(up, .025, .24);
    drawOcean({p: origin, model: openWater, shore: current.scene, coast: model.userData.shoreline, hull: false, moving: false},
      camera, ray.set(light.x, light.y, light.z).normalize(), clock.t + moving, 0);
    renderer.render(scene, camera);
    const label = stage.querySelector('.sites-caption p:not(.sites-state)'), text = `${dtg(clock.t)} · ${daylight > .6 ? 'daylight' : daylight > .05 ? 'twilight' : 'night'}`;
    if (label.textContent !== text) label.textContent = text;
  }
  function size() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!renderer || !w || !h) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  function reset() { yaw = .7; tilt = .42; zoom = 1; }
  function select(entry) {
    current = entry;
    if (model) model.visible = false;
    model = models.get(entry.scene);
    if (!model) {
      model = createShoreScene(entry.scene);
      model.traverse(o => { if (o.isMesh) { o.castShadow = !o.material.transparent; o.receiveShadow = true; } });
      models.set(entry.scene, model); scene.add(model);
    }
    model.visible = true;
    const box = model.userData.photoBounds;
    box.getCenter(centre); centre.y = (box.min.y + box.max.y) * .35;
    reach = box.getSize(new THREE.Vector3()).length() * 1.55;
    model.userData.orbit ??= shoreOrbit(model, centre, reach / .6, entry.scene);
    reset();
    const info = NOTES[entry.scene];
    stage.querySelector('small').textContent = info.kind.toUpperCase();
    stage.querySelector('h3').textContent = entry.site.name;
    notes.innerHTML = `<p>${esc(entry.site.text || (entry.site.range_km ? `Engagement reach ${entry.site.range_km} km. An aircraft inside it is at risk; the risk is shown before you task.` : ''))}</p>
      <dl>${info.look.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
      <p class="sites-rule">${state ? 'The scene shows the site at the watch time: what it does there is what the watch is doing to your collectors. ' : ''}The models follow published dimensions; their placement at this site is notional.</p>`;
    read = -Infinity;
    for (const b of nav.children) b.setAttribute('aria-pressed', String(b.dataset.id === entry.site.id));
  }
  for (const entry of entries) {
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.id = entry.site.id;
    b.innerHTML = `<span>${esc(entry.site.short || entry.site.name.split(',')[0])}</span><small>${esc((entry.site.name.split(',')[1] || entry.site.name).split('(')[0].trim())}</small>`;
    b.onclick = () => select(entry);
    nav.append(b);
  }
  stage.querySelector('button').onclick = reset;
  const canvas = renderer?.domElement;
  if (canvas) {
    canvas.addEventListener('pointerdown', e => { drag = {x: e.clientX, y: e.clientY, yaw, tilt}; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointermove', e => { if (!drag) return; yaw = drag.yaw - (e.clientX - drag.x) * .008; tilt = THREE.MathUtils.clamp(drag.tilt + (e.clientY - drag.y) * .006, .08, 1.45); });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(type, () => { drag = null; });
    canvas.addEventListener('wheel', e => { e.preventDefault(); zoom = THREE.MathUtils.clamp(zoom * Math.exp(-e.deltaY * .0015), .6, 4.5); }, {passive: false});
    canvas.addEventListener('keydown', e => {
      const step = {ArrowLeft: [-.12, 0], ArrowRight: [.12, 0], ArrowUp: [0, .08], ArrowDown: [0, -.08]}[e.key];
      if (step) { e.preventDefault(); e.stopPropagation(); yaw += step[0]; tilt = THREE.MathUtils.clamp(tilt + step[1], .08, 1.45); }
      if (e.key === '+' || e.key === '=') zoom = Math.min(4.5, zoom * 1.2);
      if (e.key === '-') zoom = Math.max(.6, zoom / 1.2);
    });
  }
  const observer = new ResizeObserver(size);
  observer.observe(stage);
  if (entries.length) select(entries.find(e => e.site.id === initial) || entries[0]);
  size();
  raf = requestAnimationFrame(frame);
  return function dispose() {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(raf); observer.disconnect();
    const geometries = new Set(), materials = new Set();
    scene.traverse(o => { if (o.geometry) geometries.add(o.geometry); for (const m of [].concat(o.material || [])) materials.add(m); });
    for (const g of geometries) g.dispose();
    for (const m of materials) { m.map?.dispose(); m.dispose(); }
    sun.shadow.map?.dispose();
    renderer?.dispose(); renderer?.forceContextLoss(); renderer?.domElement.remove();
  };
}
