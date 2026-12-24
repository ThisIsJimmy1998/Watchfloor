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
import {batch} from './shore-batch.js';
import {createNativeView} from './native-view.js';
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

// Use the site's existing chart as the bathymetry for a single indexed water
// mesh. Water, terrain and buildings share the same Unreal depth and light.
function coastalWater({map, box}) {
  const {data, width, height} = map.image;
  const [left, back, right, front] = box;
  const mesh = new THREE.PlaneGeometry(1, 1, width + 1, height + 1).rotateX(-Math.PI / 2);
  const points = mesh.attributes.position, rgb = new THREE.Float32BufferAttribute(new Float32Array(points.count * 3), 3);
  const deep = new THREE.Color(0x12485e), shallows = new THREE.Color(0x589891), surf = new THREE.Color(0xbcd8cc);
  const colour = new THREE.Color();
  // The outside ring continues the water to the camera's far plane.
  for (let j = -1, i = 0; j <= height; j++) for (let k = -1; k <= width; k++, i++) {
    const x = k < 0 ? -220 : k === width ? 220 : left + (k + .5) * (right - left) / width;
    const z = j < 0 ? -220 : j === height ? 220 : back + (j + .5) * (front - back) / height;
    const inside = j >= 0 && k >= 0 && j < height && k < width;
    const bed = inside ? data[4 * (j * width + k)] * 1.28 / 255 - 1 : -1;
    const swell = Math.sin(1.8 * x + 8 * z) + .5 * Math.cos(4 * x - 5 * z);
    points.setXYZ(i, x, inside ? .006 * swell : 0, z);
    colour.copy(deep).lerp(shallows, THREE.MathUtils.smoothstep(bed, -.85, -.07));
    colour.lerp(surf, .65 * THREE.MathUtils.smoothstep(bed + swell * .028, -.11, 0));
    rgb.setXYZ(i, colour.r, colour.g, colour.b);
  }
  mesh.setAttribute('color', rgb);
  mesh.computeVertexNormals();
  const sea = new THREE.Mesh(mesh, new THREE.MeshStandardMaterial({vertexColors: true, roughness: .25}));
  sea.name = 'Coastal water';
  return sea;
}

// Transparent decal quads would become solid walls in the opaque mesh feed.
// Keep the fence posts and add open diagonal strands between them instead.
function prepareSite(model) {
  const fence = model.getObjectByName('Perimeter fence');
  if (fence) {
    const points = fence.geometry.attributes.position, wire = batch();
    for (let i = 0; i < points.count; i += 4) {
      const a = new THREE.Vector3().fromBufferAttribute(points, i);
      const b = new THREE.Vector3().fromBufferAttribute(points, i + 1);
      const h = points.getY(i + 2) - a.y, length = b.distanceTo(a);
      const point = (x, y) => [a.x + (b.x - a.x) * x / length, a.y + y, a.z + (b.z - a.z) * x / length];
      for (let x = -h; x < length; x += .08) {
        const start = Math.max(0, x), end = Math.min(length, x + h);
        if (end - start < .001) continue;
        wire.rod(0x94a29d, point(start, start - x), point(end, end - x), .0015, .0015, 3);
        wire.rod(0x94a29d, point(start, h - start + x), point(end, h - end + x), .0015, .0015, 3);
      }
    }
    fence.visible = false;
    model.add(wire.mesh('Fence strands', new THREE.MeshStandardMaterial({vertexColors: true, metalness: .35})));
  }
  // Use native cast shadows instead of drawing the transparent ground patches.
  for (const name of ['Contact shadows', 'Apron light']) model.getObjectByName(name).material.visible = false;
  model.add(coastalWater(model.userData.shoreline));
  model.userData.clothFrames = new Map();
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
  const renderer = createNativeView({label: 'OPFOR sites', background: null});
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, .05, 200);
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-label', 'Three-dimensional view of the site. Drag to turn, scroll to zoom.');
  canvas.tabIndex = 0;
  stage.prepend(canvas);
  const models = new Map(), centre = new THREE.Vector3(), day = new THREE.Color(0x9fc3d8), dark = new THREE.Color(0x070d16), tint = new THREE.Color();
  const backdrop = new THREE.Color(), sun = new THREE.Vector3(), sunset = new THREE.Color(0xff9755);
  const opened = performance.now(), reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let current = null, model = null, yaw = .7, tilt = .42, zoom = 1, reach = 9, raf = 0, last = -Infinity, drag = null, disposed = false;
  let now = null, read = -Infinity, lastView = null, width = 0, height = 0, ratio = 0;
  const status = stage.querySelector('.sites-state');

  function frame(timestamp) {
    if (disposed) return;
    raf = requestAnimationFrame(frame);
    if (!model || document.hidden || timestamp - last < 1000 / 30) return;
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
    const drive = state ? driveFor(now?.is) : null;
    const key = reduced.matches ? JSON.stringify([clock.t, yaw, tilt, zoom, drive]) : null;
    if (key && key === lastView) return;
    lastView = key;
    updateShoreScene(model, clock.t + moving, dusk(up), drive, model.userData.clothFrames);
    sun.set(light.x, Math.max(.12, light.y), light.z).normalize();
    tint.setHex(0xffecd0).lerp(sunset, .8 * low);
    stage.style.backgroundColor = backdrop.copy(dark).lerp(day, daylight).getStyle();
    const lens = shoreLens(current.scene, zoom);
    if (camera.zoom !== lens) { camera.zoom = lens; camera.updateProjectionMatrix(); }
    const d = reach * lens / zoom, elevation = model.userData.orbit(yaw, tilt, d);
    camera.position.set(centre.x + Math.sin(yaw) * Math.cos(elevation) * d, centre.y + Math.sin(elevation) * d,
      centre.z + Math.cos(yaw) * Math.cos(elevation) * d);
    camera.lookAt(centre);
    renderer.render(scene, camera, {sun: sun.toArray(), tint: tint.toArray(),
      power: .12 + 3.1 * daylight, ambient: .22 + 1.25 * daylight});
    const label = stage.querySelector('.sites-caption p:not(.sites-state)'), text = `${dtg(clock.t)} · ${daylight > .6 ? 'daylight' : daylight > .05 ? 'twilight' : 'night'}`;
    if (label.textContent !== text) label.textContent = text;
  }
  function size() {
    const w = stage.clientWidth, h = stage.clientHeight, scale = Math.min(window.devicePixelRatio || 1, 2);
    if (disposed || !w || !h || (w === width && h === height && scale === ratio)) return;
    width = w; height = h; ratio = scale;
    lastView = null;
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  function reset() { yaw = .7; tilt = .42; zoom = 1; }
  function select(entry) {
    current = entry;
    lastView = null;
    if (model) model.visible = false;
    model = models.get(entry.scene);
    if (!model) {
      model = createShoreScene(entry.scene);
      prepareSite(model);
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
  {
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
    renderer.dispose(); canvas.remove();
    const geometries = new Set(), materials = new Set();
    for (const site of models.values()) for (const pose of site.userData.clothFrames.values()) geometries.add(pose);
    scene.traverse(o => { if (o.geometry) geometries.add(o.geometry); for (const m of [].concat(o.material || [])) materials.add(m); });
    for (const g of geometries) g.dispose();
    for (const m of materials) { m.map?.dispose(); m.dispose(); }
  };
}
