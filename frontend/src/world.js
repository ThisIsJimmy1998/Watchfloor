import {subsolar} from './geo.js';
import {aircraftIcon, aircraftPinSize, aircraftRotation} from './tracking-art.js';
import {createNativeView} from './native-view.js';
import {saveWorldStill} from './world-still.js';
import {createCoverage} from './coverage.js';
import {createSites} from './site-layer.js';
import {createWideWeather} from './wide-weather.js';
// The watch hands each aircraft its replayed route with two answers attached: whether it is on the
// ground at a time, and when it was lost. OPFOR units are drawn as sites, never as tracks.
const cameraName = asset => asset.name;
const isParked = (asset, t) => !!asset.groundAt?.(t);
const isReturning = () => false;
const aircraftLost = (payload, id, t) => { const a = (payload.assets || []).find(x => x.id === id); return a?.lostAt != null && t >= a.lostAt; };
const visibilityAt = () => new Map(), aliasFor = (payload, id) => id;
const redFlight = () => null, redAirIcon = () => '', redAirPinSize = () => 0;
const createMapPass = () => () => null, passWindow = () => null;
/**
 * Continuous globe renderer. Positions are Earth-fixed, kilometres are converted
 * at the boundary, and every world animation is a pure function of exercise time.
 * The globe and photography view share the historical imagery and keep independent clocks.
 */
import * as THREE from 'three';
import {stars as starCatalogue, siderealTime, tintOf} from './star-catalogue.js';

const R = 100, MIN_RANGE = 7;
const KM = R / 6371.0088;
const RAD = Math.PI / 180;
const UP = new THREE.Vector3(0, 1, 0);
const COLORS = { blue: 0x75dcff, red: 0xff795d, neutral: 0xe9c988 };
const tmp = new THREE.Vector3();
const clamp = THREE.MathUtils.clamp;

export function geodeticPosition(lat, lon, alt = 0, out = new THREE.Vector3()) {
  const a = lat * RAD, b = lon * RAD, r = R + alt * KM;
  return out.set(r * Math.cos(a) * Math.cos(b), r * Math.sin(a), -r * Math.cos(a) * Math.sin(b));
}

/** Great-circle interpolation avoids dateline jumps and never cuts through Earth. */
export function interpolateRoute(route, time) {
  if (!route?.length) return { lat: 0, lon: 0, alt: 0 };
  if (time <= route[0].t) return route[0];
  if (time >= route[route.length - 1].t) return route[route.length - 1];
  let lo = 0, hi = route.length - 1;
  while (hi - lo > 1) { const mid = (lo + hi) >>> 1; if (route[mid].t <= time) lo = mid; else hi = mid; }
  const a = route[lo], b = route[hi], f = (time - a.t) / Math.max(1e-9, b.t - a.t);
  const av = geodeticPosition(a.lat, a.lon).normalize(), bv = geodeticPosition(b.lat, b.lon).normalize();
  const angle = Math.acos(clamp(av.dot(bv), -1, 1));
  const sin = Math.sin(angle);
  if (Math.abs(sin) > 1e-6) av.multiplyScalar(Math.sin((1 - f) * angle) / sin).addScaledVector(bv, Math.sin(f * angle) / sin);
  else av.lerp(bv, f).normalize();
  // atan2 retains the horizontal component even when y rounds to ±1 near a pole.
  return { lat: Math.atan2(av.y, Math.hypot(av.x,av.z)) / RAD, lon: Math.atan2(-av.z, av.x) / RAD, alt: (a.alt || 0) + ((b.alt || 0) - (a.alt || 0)) * f };
}

export function sunDirection(epochMillis, t) {
  const {latitude, longitude} = subsolar(epochMillis + t * 1000);
  return geodeticPosition(latitude / RAD, longitude / RAD).normalize();
}

function watchEpoch(payload) {
  const epoch = Date.parse(payload.epoch);
  return Number.isFinite(epoch) ? epoch : Date.UTC(2026, 0, 1);
}

function makeLine(points, color, opacity = 0.35, dashed = false) {
  const geo = new THREE.BufferGeometry().setFromPoints(points);
  const mat = dashed ? new THREE.LineDashedMaterial({ color, transparent: true, opacity, dashSize: 0.5, gapSize: 0.25, depthWrite: false }) : new THREE.LineBasicMaterial({ color, transparent: true, opacity, depthWrite: false });
  const line = new THREE.Line(geo, mat); if (dashed) line.computeLineDistances(); return line;
}

// Frame the island chain and the outlying airfield together. Pull back in
// portrait, keeping enough lateral clearance for the parked camera buttons.
export function theatreView(aspect) {
  return {lat:13,lon:125,range:clamp(103/aspect,65,320),tilt:.64,heading:0,targetAlt:0,origin:0};
}

const globeRange = aspect => 382 / Math.min(1, aspect);

// A portrait globe can start beyond the desktop zoom limit. Even after
// rotation, an outward gesture must never shorten the current distance.
export function zoomRange(range, factor, aspect) {
  return clamp(range * factor, MIN_RANGE, Math.max(520, globeRange(aspect) - R, range));
}

function overlaps(occupied,left,right,cy,padding=5) {
  return occupied.some(o=>left<o.right+padding && right>o.left-padding && Math.abs(cy-o.cy)<25);
}

// At globe scale even separate fields can project onto a single icon. Keep
// the aircraft in roster order and move only their clickable screen slots.
export function parkingLayout(groups,width,height,size,showTags) {
  const spacing=Math.max(27,size+6), radius=size*.5;
  const occupied=[], slots=new Map(), tags=new Map();
  for(const {x,y,stand} of groups){
    for(const [i,track] of stand.entries()){
      const anchor=y+(i-(stand.length-1)*.5)*spacing;
      for(const shift of [0,1,-1,2,-2,3,-3,4,-4]){
        const cy=clamp(anchor+shift*spacing,radius,height-radius);
        if(overlaps(occupied,x-radius,x+radius,cy,2))continue;
        occupied.push({left:x-radius,right:x+radius,cy});
        slots.set(track,cy);
        break;
      }
    }
  }
  if(showTags)for(const {x,stand,tag} of groups){
    if(!tag)continue;
    const ys=stand.map(track=>slots.get(track)).filter(Number.isFinite);
    const top=Math.min(...ys)-spacing/2-13, bottom=Math.max(...ys)+spacing/2+13;
    const w=Math.min(width-8,32+Math.ceil(tag.textContent.length*6.7));
    const candidates=[x,x-w,x-w/2].map(left=>clamp(left,4,width-w-4));
    for(const cy of [top,bottom,top-26,bottom+26,top-52,bottom+52]){
      if(cy<11 || cy>height-11)continue;
      const left=candidates.find(left=>!overlaps(occupied,left,left+w,cy));
      if(left===undefined)continue;
      occupied.push({left,right:left+w,cy});
      tags.set(tag,{left,top:cy-10});
      break;
    }
  }
  return {occupied,slots,tags};
}

export function chartWeight(range, imageryReady = true) {
  return imageryReady ? 1-THREE.MathUtils.smoothstep(range,12,25) : 1;
}

export function frameCameraEarth(photoCamera, point, zoom, transit = false) {
  const direction = geodeticPosition(point.lat, point.lon).normalize();
  // Dolly towards the source as the lens tightens. At 1× there is room
  // around the atmospheric rim. Transit is a separate, low scenic pass.
  photoCamera.zoom = clamp(Number(zoom) || 1, 1, 16);
  const height = transit ? 2.9 : 204 / Math.pow(photoCamera.zoom, .7);
  photoCamera.position.copy(direction).multiplyScalar(R + height);
  const east = geodeticPosition(0, point.lon + 90).normalize();
  photoCamera.up.crossVectors(direction, east).normalize();
  photoCamera.lookAt(0, 0, 0);
  photoCamera.updateProjectionMatrix();
}


// One immutable sphere is shared by planning, stills, and the orbit camera.
// Unreal shades its captured depth with the two Earth mosaics, the night
// atlas, the watch's solar vector, and the moving weather field.
export function createPlanet() {
  const scene = new THREE.Scene();
  const sphere = new THREE.Mesh(new THREE.SphereGeometry(R,384,256), new THREE.MeshBasicMaterial());
  sphere.name = 'Earth';
  scene.add(sphere);
  return scene;
}

// A photograph has a separate native request and never changes the live
// viewport or borrows a pending frame from a different pose.
export async function copyCameraEarth(renderer, scene, camera, options, width, height) {
  renderer.setSize(width, height, false);
  renderer.render(scene, camera.clone(), options);
  return renderer.flush();
}

// Only the current preset buttons can choose a destination. No geographic
// coordinate is returned by a click anywhere on the chart.
export function createStopLayer(labelLayer, project, visibleFromCamera, onPickStop) {
  const stopButtons = new Map();
  return function updateStops(stops, width, height, panelTop = height) {
    const choosingStop = Array.isArray(stops);
    if (!choosingStop && !stopButtons.size) return false;
    for (const [id, button] of stopButtons) {
      if (!choosingStop || !stops.some(stop => stop.id === id)) {
        button.remove();
        stopButtons.delete(id);
      }
    }
    if (!choosingStop) return false;
    const placed=[];
    for (const {id, name, lat, lon, suggested} of stops) {
      let button = stopButtons.get(id);
      if (!button) {
        button = labelLayer.ownerDocument.createElement('button');
        button.type = 'button';
        button.className = 'wf-map-stop'+(suggested?' suggested':'');
        button.style.position = 'absolute';
        button.style.pointerEvents = 'auto';
        button.onclick = () => {
          if (!button.disabled && stopButtons.get(id) === button) onPickStop?.(id);
        };
        stopButtons.set(id, button);
        labelLayer.appendChild(button);
      }
      if (button.textContent !== name) button.textContent = name;
      const anchor = geodeticPosition(lat, lon, 1);
      const {x,y,z} = project(anchor);
      const show = z > -1 && z < 1 && x >= 0 && x <= width && y >= 0 && y <= height && visibleFromCamera(anchor);
      button.disabled = !show;
      button.style.visibility = show ? 'visible' : 'hidden';
      if (show) {
        const left=width<140 ? x : clamp(x,66,width-66);
        // The footer sits over the chart. Leave every visible label fully
        // clickable, even when its geographic anchor is below that footer.
        const bottom=Math.min(height,panelTop)-21;
        const centre=clamp(y,21,bottom);
        const top=[0,-42,42,-84,84,-126,126,-168,168,-210,210]
          .map(offset=>Math.round(centre+offset)).find(candidate=>
            candidate>=21 && candidate<=bottom &&
            !placed.some(p=>Math.abs(left-p.x)<129 && Math.abs(candidate-p.y)<41));
        if(top==null){
          // The always-available list below the map covers very small screens.
          button.disabled=true;button.style.visibility='hidden';continue;
        }
        placed.push({x:left,y:top});
        button.style.left = Math.round(left) + 'px';
        button.style.top = top + 'px';
        const dy=top-y;
        button.style.setProperty?.('--stop-distance',Math.hypot(x-left,dy)+'px');
        button.style.setProperty?.('--stop-angle',Math.atan2(-dy,x-left)+'rad');
      }
    }
    return true;
  };
}

// Compare the actual eased pose to the last drawn pose. While paused, input,
// settling, and the cinematic orbit can all move the camera without a tick.
export function worldFrames() {
  let last;
  return {
    invalidate() { last=null; },
    changed(time, pose, selected, options) {
      const layers=[selected, options.contacts, options.stops, options.stopPanel?.offsetTop,
        options.quality, options.weather, options.coverage, options.orbits, options.trails,
        options.labels, options.encounters, options.cinematic, options.labelObstacles, options.sites];
      if (last && time===last.time && layers.every((v,i)=>v===last.layers[i]) &&
          Object.keys(pose).every(k=>Math.abs(pose[k]-last.pose[k])<1e-7)) return false;
      last={time, pose:{...pose}, layers};
      return true;
    }
  };
}

export function createWorld(container, payload, callbacks = {}) {
  const frames=worldFrames();
  const renderer = createNativeView({label:'Operations map',background:'#01050b'});
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-label', 'Operations map. Drag to orbit, scroll to zoom. Select a parked aircraft to task it, or an airborne aircraft or a satellite to open its sensor.');
  canvas.setAttribute('role', 'img'); canvas.tabIndex = 0;
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;outline:none';
  container.appendChild(canvas);
  const planet = createPlanet();
  // Line and label coordinates live in a separate CPU-only chart. No chart
  // feature is submitted to the native lens or included in a clean photo.
  const scene = new THREE.Group();
  const ink = document.createElement('canvas');
  ink.setAttribute('aria-hidden','true');
  ink.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none';
  container.appendChild(ink);
  const chart = ink.getContext('2d');
  const passOverlay = new THREE.Group();
  scene.add(passOverlay);
  const drawMapPass = createMapPass(passOverlay);
  const camera = new THREE.PerspectiveCamera(43, 1, 0.002, 1800);
  const labelLayer = document.createElement('div'); labelLayer.className = 'world-labels'; labelLayer.style.cssText = 'position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:2'; container.appendChild(labelLayer);
  const drive = camera.clone();
  let disposed = false, time = 0, selected = null, quality = null, lastFrame = performance.now();
  let epochMillis = watchEpoch(payload);
  let weather = createWideWeather(payload.weather?.flow ? payload.weather : null);
  let nativeGlobe = 0, lastPresented = 0, fps = 0, lastKey, lastView, retryAfter = 0;
  function atmosphere(t, weight, clouds, forecast) {
    return {sun:sunDirection(epochMillis,t).toArray(), globe:{chart:weight, forecast,
      ...(clouds ? weather.packet(t) : {})}};
  }
  async function renderCameraEarth(source, t = time, zoom = 1, transit = false) {
    if (disposed || !source || !Number.isFinite(t)) return null;
    const point = source.route?.length ? interpolateRoute(source.route, t) : source;
    if (!Number.isFinite(point.lat) || !Number.isFinite(point.lon)) return null;
    const photo = createNativeView({label:'Earth camera',background:'#01050b'});
    const lens = new THREE.PerspectiveCamera(43,16/9,.1,500);
    frameCameraEarth(lens, point, zoom, transit);
    try {
      return await copyCameraEarth(photo, planet, lens, atmosphere(t,0,!transit,false),1440,810);
    } finally {
      photo.dispose();
    }
  }
  // A two-dimensional star chart sits behind the signals and labels.
  const sky = starCatalogue();
  const stars = Array.from({length:sky.count}, (_,i) => {
    const point = geodeticPosition(sky.dec[i]/RAD,sky.ra[i]/RAD).setLength(800);
    const brightness = Math.min(1, 1.1 * 10 ** (-.16 * (sky.mag[i] + .5)));
    const channels = tintOf(sky.bv[i]).map(v => Math.round(255*v));
    return {point, colour:'rgba('+channels.join(',')+','+brightness+')'};
  });

  const regionLabels = [];
  const places = [ ['SOUTH CHINA SEA', 13.5, 114.0, true], ['VIETNAM', 16.5, 106.4], ['PHILIPPINES', 13.1, 123.2], ['HAINAN', 19.1, 109.6], ['TAIWAN', 23.7, 121.1], ['BORNEO', 2.1, 114.8], ['MALAYSIA', 4.8, 102.4] ];
  for (const [name, lat, lon, large] of places) {
    const el = document.createElement('div'); el.textContent = name;
    el.style.cssText = `position:absolute;left:0;top:0;color:${large ? 'rgba(191,220,225,.57)' : 'rgba(202,216,217,.45)'};font:${large ? 12 : 10}px system-ui;letter-spacing:${large ? '4px' : '2px'};white-space:nowrap;text-shadow:0 1px 8px #000;transform:translate(-50%,-50%)`;
    labelLayer.appendChild(el); regionLabels.push({ el, pos: geodeticPosition(lat, lon, 4), large });
  }

  let choosingStop = false;
  const updateStops = createStopLayer(labelLayer, project, visibleFromCamera, callbacks.onPickStop);

  const assets = [...(payload.assets || []), ...(payload.satellites || [])].filter((a, i, all) => a.route?.length && all.findIndex(b => b.id === a.id) === i);
  const coverageLayer = new THREE.Group();
  scene.add(coverageLayer);
  const drawCoverage=createCoverage(coverageLayer,assets,geodeticPosition);
  const tracks = new Map();
  const fields = new Map();
  const routeGroup = new THREE.Group(); scene.add(routeGroup);
  for (const asset of assets) {
    const color = COLORS[asset.side] || COLORS.neutral;
    const label = document.createElement('div'); label.textContent = asset.side === 'red' ? aliasFor(payload,asset.id) : cameraName(asset);
    if(asset.side==='blue') {
      label.className='wf-source-tag';
      label.setAttribute('aria-label',cameraName(asset));
      label.title=(asset.roster?.type||cameraName(asset))+' · Open live camera';
    }
    label.role = 'button'; label.tabIndex = 0;
    const pick = () => { if (!choosingStop && available(asset)) callbacks.onSelect?.(asset.id); };
    label.onclick = pick;
    label.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); pick(); } };
    label.style.cssText = `display:none;pointer-events:auto;cursor:pointer;position:absolute;left:0;top:0;color:#${new THREE.Color(color).getHexString()};font:600 11px ui-monospace,SFMono-Regular,monospace;letter-spacing:.7px;white-space:nowrap;text-shadow:0 1px 4px #001016,0 0 12px #001016;transition:opacity .18s;padding:4px 7px;border-left:1px solid currentColor;background:linear-gradient(90deg,rgba(3,14,22,.75),transparent);`;
    labelLayer.appendChild(label);
    const pin=document.createElement('span');
    const aircraft = asset.side === 'blue' && ['aircraft','drone'].includes(asset.kind);
    const fighter=!!redFlight(asset);
    if (aircraft || fighter) {
      if(aircraft && asset.home && !fields.has(asset.home.id)){
        const field=document.createElement('span');
        field.className='wf-airfield';
        field.textContent=asset.home.name.split(' (')[0];
        field.hidden=true;
        labelLayer.appendChild(field);
        fields.set(asset.home.id,field);
      }
      pin.className=fighter?'wf-aircraft-pin red':'wf-aircraft-pin blue';
      pin.style.cssText='position:absolute;left:0;top:0;line-height:0;pointer-events:none;filter:drop-shadow(0 1px 3px #001725)';
      pin.innerHTML=fighter ? redAirIcon('100%') : aircraftIcon(asset,'100%');
      pin.firstElementChild.style.display='block';
    } else pin.className='wf-position '+asset.side;
    pin.setAttribute('aria-hidden','true');pin.style.display='none';
    labelLayer.appendChild(pin);
    const lineGeo = new THREE.BufferGeometry(); lineGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(97 * 3), 3));
    const trail = new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color, opacity: 0.5, transparent: true, depthWrite: false })); trail.frustumCulled = false; routeGroup.add(trail);
    const orbitGeo = new THREE.BufferGeometry(); orbitGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(181 * 3), 3));
    const orbit = new THREE.Line(orbitGeo, new THREE.LineBasicMaterial({ color, opacity: 0.16, transparent: true, depthWrite: false })); orbit.frustumCulled = false; orbit.visible = false; routeGroup.add(orbit);
    tracks.set(asset.id, { asset, label, pin, aircraft, fighter, trail, orbit, p: new THREE.Vector3(), lastTrailTime: -Infinity, screen: null });
  }

  let previousSubject;
  const pairLabel = document.createElement('span');
  pairLabel.className = 'wf-pair-tag';
  pairLabel.textContent = 'OPFOR  × 2';
  pairLabel.hidden=true;
  labelLayer.appendChild(pairLabel);

  const drawSites = createSites(scene, labelLayer, geodeticPosition, callbacks.onSite);
  const pirMarkers = (payload.pirs || []).map(pir => ({pir}));
  const beams = new THREE.Group(); scene.add(beams);
  const beamEntries = [];
  function refreshCollections() {
    const collections = payload.collections || [];
    const unchanged = beamEntries.length <= collections.length && beamEntries.every((entry, i) => entry.collection.id === collections[i]?.id);
    if (!unchanged) {
      for (const {line} of beamEntries) { beams.remove(line); line.geometry.dispose(); line.material.dispose(); }
      beamEntries.length = 0;
    }
    for (let i = 0; i < beamEntries.length; i++) beamEntries[i].collection = collections[i];
    if (beamEntries.length === collections.length) return;
    while (beamEntries.length < collections.length) {
      const collection = collections[beamEntries.length];
      const line = makeLine([new THREE.Vector3(), new THREE.Vector3()], 0xa4efff, 0.5); line.visible = false; beams.add(line);
      beamEntries.push({ collection, line });
    }
  }
  refreshCollections();

  let contacts = visibilityAt(payload,time);
  const available = asset => asset && (asset.side === 'red' ? contacts.has(asset.id) : !aircraftLost(payload,asset.id,time));
  function subjects() {
    const visible = assets.filter(a => a.side === 'red' && available(a));
    return visible.length ? visible : assets.filter(available);
  }
  const cameraState = theatreView(camera.aspect);
  const desired = { ...cameraState };
  let viewName = 'theatre', width = 1, height = 1, focusId = null, lastUserMove = performance.now();
  camera.position.copy(geodeticPosition(23, 118, 3900)); camera.lookAt(geodeticPosition(13, 115));
  function setView(name) {
    viewName = ['theatre', 'orbital', 'surface', 'globe'].includes(name) ? name : 'theatre';
    lastUserMove = performance.now();
    focusId = viewName === 'surface' ? (available(tracks.get(selected)?.asset) ? selected : subjects()[0]?.id) : null;
    if (viewName === 'globe') Object.assign(desired, { lat: 18, lon: 115, range: globeRange(camera.aspect), tilt: 0, heading: 0, origin: 1, targetAlt: 0 });
    if (viewName === 'orbital') Object.assign(desired, { lat: 15, lon: 114, range: 95, tilt: 0.32, heading: -0.12, origin: 0, targetAlt: 0 });
    if (viewName === 'theatre') Object.assign(desired,theatreView(camera.aspect));
    if (viewName === 'surface') Object.assign(desired, { range: 9, tilt: .78, heading: 0.3, origin: 0, targetAlt: 0.25 });
  }
  function focus(id, follow = true) {
    if (id == null) { selected = null; focusId = null; return; }
    if (!available(tracks.get(id)?.asset)) return;
    selected = id;
    // A launch or a camera switch selects its map marker without zooming in.
    if (!follow) { if (focusId !== id) focusId = null; return; }
    focusId = id; const track = tracks.get(id); const point = interpolateRoute(track.asset.route, time);
    Object.assign(desired, { lat: point.lat, lon: point.lon, targetAlt: point.alt || 0, origin: 0, range: 9, tilt: .43 });
    viewName = 'focus'; lastUserMove = performance.now();
  }
  setView('theatre');

  function resize() {
    const w = Math.max(1,container.clientWidth), h = Math.max(1,container.clientHeight);
    // The initial ResizeObserver callback may follow the first native frame.
    // Do not clear that valid image, or submit another identical request.
    if (w===width && h===height && ink.width===canvas.width && ink.height===canvas.height && lastKey) return;
    frames.invalidate();
    width = w; height = h;
    renderer.setSize(width, height, false); camera.aspect = drive.aspect = width / height;
    camera.updateProjectionMatrix(); drive.updateProjectionMatrix();
    ink.width = canvas.width; ink.height = canvas.height;
    lastKey = null; lastView = null;
    if(viewName==='theatre' && desired.lon===125)desired.range=theatreView(camera.aspect).range;
    if(viewName==='globe' && desired.origin===1)desired.range=globeRange(camera.aspect);
  }
  const observer = new ResizeObserver(resize); observer.observe(container); resize();
  Object.assign(cameraState,desired);
  let pointer = null, secondPointer = null, dragging = false;
  function zoomBy(factor) {
    lastUserMove = performance.now();
    // Globe range starts at Earth's centre. Zoom relative to the surface so
    // the camera never stalls against the globe on its way to a close-up.
    const range = Math.max(MIN_RANGE, desired.range - desired.origin * R);
    desired.origin = 0;
    desired.range = zoomRange(range, factor, camera.aspect);
    if (focusId && desired.range > range) {
      // Lift the horizon gradually as an inspection widens to a map view.
      const maxTilt = Math.max(0, 1.4 - .25 * Math.log(Math.max(1, desired.range)));
      desired.tilt = Math.min(desired.tilt, maxTilt);
    }
  }
  function pointerDown(e) {
    if (e.button !== 0 || secondPointer || pointer?.id === e.pointerId) return;
    const next = { x: e.clientX, y: e.clientY, startX: e.clientX, startY: e.clientY, id: e.pointerId };
    dragging = !!pointer;
    if (pointer) secondPointer = next;
    else pointer = next;
    canvas.setPointerCapture(e.pointerId);
  }
  function pointerMove(e) {
    if (!pointer) return;
    if (secondPointer) {
      const moving = e.pointerId === pointer.id ? pointer : secondPointer;
      if (moving.id !== e.pointerId) return;
      const other = moving === pointer ? secondPointer : pointer;
      const before = Math.max(12, Math.hypot(moving.x - other.x, moving.y - other.y));
      moving.x = e.clientX; moving.y = e.clientY;
      const after = Math.max(12, Math.hypot(moving.x - other.x, moving.y - other.y));
      if (before !== after) zoomBy(before / after);
      return;
    }
    if (pointer.id !== e.pointerId) return;
    const dx = e.clientX - pointer.x, dy = e.clientY - pointer.y;
    if (Math.hypot(e.clientX - pointer.startX, e.clientY - pointer.startY) > 4) dragging = true;
    if (dragging) {
      lastUserMove = performance.now();
      if (e.shiftKey || (focusId && desired.range < 12)) { desired.heading -= dx * 0.006; desired.tilt = clamp(desired.tilt + dy * 0.006, 0, 1.4); }
      else { focusId = null; const speed = clamp(desired.range / 320, 0.001, 0.25); desired.lon -= dx * speed; desired.lat = clamp(desired.lat + dy * speed, -85, 85); }
    }
    pointer.x = e.clientX; pointer.y = e.clientY;
  }
  function pointerUp(e) {
    if (pointer?.id === e.pointerId) pointer = secondPointer;
    else if (secondPointer?.id !== e.pointerId) return;
    secondPointer = null;
    if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
    if (!choosingStop && !dragging && e.type === 'pointerup') {
      const rect = canvas.getBoundingClientRect(), x = e.clientX - rect.left, y = e.clientY - rect.top;
      let closest = null, distance = 24;
      for (const track of tracks.values()) if (track.screen && available(track.asset)) { const d = Math.hypot(track.screen.x - x, track.screen.y - y); if (d < distance) { closest = track; distance = d; } }
      if (closest) { selected = closest.asset.id; callbacks.onSelect?.(selected); }
    }
  }
  function wheel(e) {
    e.preventDefault();
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? height : 1;
    if (e.deltaY) zoomBy(Math.exp(clamp(e.deltaY * unit * (e.ctrlKey ? .01 : .0025), -.28, .28)));
  }
  function doubleClick() { if (!choosingStop && selected) focus(selected); }
  function keyDown(e) {
    if (e.target !== canvas) return;
    if (['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-'].includes(e.key)) { e.preventDefault(); lastUserMove = performance.now(); }
    // Camera arrows must not also trigger the page's timeline shortcuts.
    if (['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-'].includes(e.key)) e.stopPropagation();
    const step = clamp(desired.range / 50, 0.02, 4);
    if (e.key === 'ArrowLeft') desired.lon -= step; if (e.key === 'ArrowRight') desired.lon += step;
    if (e.key === 'ArrowUp') desired.lat = clamp(desired.lat + step, -85, 85); if (e.key === 'ArrowDown') desired.lat = clamp(desired.lat - step, -85, 85);
    if (e.key === '+') zoomBy(.8);
    if (e.key === '-') zoomBy(1.25);
  }
  canvas.addEventListener('pointerdown', pointerDown); canvas.addEventListener('pointermove', pointerMove); canvas.addEventListener('pointerup', pointerUp); canvas.addEventListener('pointercancel', pointerUp);
  canvas.addEventListener('lostpointercapture', pointerUp);
  canvas.addEventListener('wheel', wheel, { passive: false }); canvas.addEventListener('dblclick', doubleClick); canvas.addEventListener('keydown', keyDown);

  const cameraTarget = new THREE.Vector3(), camPosition = new THREE.Vector3(), cameraUp = new THREE.Vector3();
  function updateCamera(dt, options) {
    if (focusId && tracks.has(focusId)) {
      const p = interpolateRoute(tracks.get(focusId).asset.route, time);
      desired.lat = p.lat; desired.lon = p.lon; desired.targetAlt = Math.max(.25, p.alt || 0);
      // Follow high playback speeds and seeks without drifting past the subject.
      if (cameraState.range < 12) {
        cameraState.lat = p.lat; cameraState.lon = p.lon; cameraState.targetAlt = desired.targetAlt;
      }
    }
    if (options.cinematic && !pointer && performance.now() - lastUserMove > 5000) desired.heading += dt * 0.025;
    const blend = 1 - Math.exp(-dt * 5.4);
    for (const key of ['lat', 'range', 'tilt', 'targetAlt', 'origin']) cameraState[key] += (desired[key] - cameraState[key]) * blend;
    const turn = desired.heading - cameraState.heading;
    cameraState.heading += Math.atan2(Math.sin(turn), Math.cos(turn)) * blend;
    const lonDiff = (((desired.lon - cameraState.lon + 180) % 360) + 360) % 360 - 180; cameraState.lon += lonDiff * blend;
    const n = geodeticPosition(cameraState.lat, cameraState.lon).normalize();
    const east = new THREE.Vector3(-Math.sin(cameraState.lon * RAD), 0, -Math.cos(cameraState.lon * RAD));
    const north = new THREE.Vector3().crossVectors(n, east).normalize();
    const heading = north.clone().multiplyScalar(Math.cos(cameraState.heading)).addScaledVector(east, Math.sin(cameraState.heading));
    cameraTarget.copy(n).multiplyScalar((R + cameraState.targetAlt * KM) * (1 - cameraState.origin));
    camPosition.copy(cameraTarget).addScaledVector(n, cameraState.range * Math.cos(cameraState.tilt)).addScaledVector(heading, -cameraState.range * Math.sin(cameraState.tilt));
    if (camPosition.length() < R + 0.025) camPosition.setLength(R + 0.025);
    drive.position.copy(camPosition);
    cameraUp.copy(n).multiplyScalar(Math.sin(cameraState.tilt)).addScaledVector(heading, Math.cos(cameraState.tilt)).normalize();
    // Geographic north stays at the top of the default theatre view.
    drive.up.copy(cameraUp); drive.lookAt(cameraTarget); drive.updateMatrixWorld();
    drive.near = .1; drive.updateProjectionMatrix();
  }
  function visibleFromCamera(p) {
    const direction = p.clone().sub(camera.position), length = direction.length(); direction.divideScalar(length || 1);
    const b = camera.position.dot(direction), c = camera.position.lengthSq() - R * R, discriminant = b * b - c;
    if (discriminant < 0) return true;
    const hit = -b - Math.sqrt(discriminant);
    return hit < 0 || hit > length - 0.06;
  }
  function project(p) { const v = p.clone().project(camera); return { x: (v.x + 1) * width / 2, y: (-v.y + 1) * height / 2, z: v.z }; }
  function updateTrail(track, t, enabled, showOrbit) {
    const isSat = track.asset.kind === 'satellite';
    const revealOrbit = isSat && showOrbit && !track.orbit.visible;
    track.trail.visible = enabled; track.orbit.visible = isSat && showOrbit;
    if (!(enabled || track.orbit.visible)) return;
    if (!revealOrbit && Math.abs(t - track.lastTrailTime) < (isSat ? 3 : 15)) {
      // Keep the tip attached during small forward and reverse seeks without
      // rebuilding the full line. The marker already has this frame's position.
      if (isSat && enabled) {
        const positions=track.trail.geometry.attributes.position;
        const i=positions.count-1, {x,y,z}=track.p;
        if (positions.getX(i)!==Math.fround(x) || positions.getY(i)!==Math.fround(y) ||
            positions.getZ(i)!==Math.fround(z)) {
          positions.setXYZ(i,x,y,z);
          positions.needsUpdate=true;
        }
      }
      return;
    }
    track.lastTrailTime = t;
    const duration = isSat ? 1800 : track.asset.kind === 'aircraft' ? 3600 : 18000;
    const attr = track.trail.geometry.attributes.position;
    for (let i = 0; i <= 96; i++) { const p = interpolateRoute(track.asset.route, Math.max(0, t - duration * (1 - i / 96))); geodeticPosition(p.lat, p.lon, Math.max(1.5, p.alt || 0), tmp); attr.setXYZ(i, tmp.x, tmp.y, tmp.z); }
    attr.needsUpdate = true;
    if (track.orbit.visible) { const attr = track.orbit.geometry.attributes.position; for (let i = 0; i <= 180; i++) { const p = interpolateRoute(track.asset.route, clamp(t - 2800 + i / 180 * 5600, 0, payload.duration || 86400)); geodeticPosition(p.lat, p.lon, p.alt || 0, tmp); attr.setXYZ(i, tmp.x, tmp.y, tmp.z); } attr.needsUpdate = true; }
  }
  function updateBeams(t) {
    refreshCollections();
    for (const entry of beamEntries) {
      const job = entry.collection;
      const start = job.start ?? job.t ?? job.requested ?? 0;
      const sensor = tracks.get(job.asset || job.asset_id)?.asset.sensor;
      const end = job.scan_end ?? Math.min(job.completed_at ?? job.end ?? start + 40, start + (sensor === 'EO' ? 20 : sensor === 'SAR' ? 25 : 40));
      const track = tracks.get(job.asset || job.asset_id), pir = (payload.pirs || []).find(p => p.id === (job.pir || job.pir_id));
      const show = !!track && !!pir && available(track.asset) && !isParked(track.asset,t) && !isReturning(track.asset,t) && t >= start && t <= end;
      entry.line.visible = show; if (!show) continue;
      const a = track.p, b = geodeticPosition(pir.lat, pir.lon, 1);
      const attr = entry.line.geometry.attributes.position; attr.setXYZ(0, a.x, a.y, a.z); attr.setXYZ(1, b.x, b.y, b.z); attr.needsUpdate = true; entry.line.geometry.computeBoundingSphere();
      entry.line.material.opacity = .5 + .2 * Math.sin((t-start)*.1)**2;
    }
  }

  // Existing chart symbols are 2D interface elements. Project them using the
  // last acknowledged camera, including during a drag or a resize. This keeps
  // the clickable labels aligned while the next Unreal image is in flight.
  function drawChart(options) {
    chart.setTransform(ink.width/width,0,0,ink.height/height,0,0);
    chart.clearRect(0,0,width,height);
    if (!lastView) return;
    const point = new THREE.Vector3();
    if (camera.position.length() > R + 35) {
      const phase = -siderealTime(epochMillis + time * 1000);
      for (const star of stars) {
        point.copy(star.point).applyAxisAngle(UP,phase);
        const p = project(point);
        if (p.z <= -1 || p.z >= 1 || p.x<0 || p.y<0 || p.x>width || p.y>height || !visibleFromCamera(point)) continue;
        chart.fillStyle = star.colour;
        chart.fillRect(p.x,p.y,1.25,1.25);
      }
    }
    if (options.cinematic) return;
    chart.save();
    scene.traverseVisible(line => {
      if (!line.isLine) return;
      const attr = line.geometry.attributes.position;
      chart.globalAlpha = line.material.opacity;
      chart.strokeStyle = line.material.color.getStyle();
      chart.lineWidth = line.parent===beams ? 2.5 : 1;
      chart.setLineDash(line.material.isLineDashedMaterial ? [5,4] : []);
      chart.beginPath();
      let connected = false;
      for (let i=0;i<attr.count;i++) {
        point.fromBufferAttribute(attr,i);
        const p = project(point);
        if (p.z <= -1 || p.z >= 1 || !visibleFromCamera(point)) { connected=false; continue; }
        if (connected) chart.lineTo(p.x,p.y);
        else chart.moveTo(p.x,p.y);
        connected=true;
      }
      chart.stroke();
    });
    chart.setLineDash([]);
    chart.lineWidth=1;
    function ring(x,y,r) {
      chart.beginPath(); chart.arc(x,y,r,0,2*Math.PI); chart.stroke();
    }
    chart.strokeStyle='#f1d2a0';
    chart.globalAlpha=.4+.1*Math.sin(time*.04);
    for (const {pir} of pirMarkers) {
      if (time < (pir.issued || 0) || time > (pir.deadline || payload.duration || 86400)) continue;
      geodeticPosition(pir.lat,pir.lon,4,point);
      const p=project(point);
      if (p.z > -1 && p.z < 1 && visibleFromCamera(point))
        ring(p.x,p.y, Math.max(3,.65*height*camera.projectionMatrix.elements[5]/(2*point.distanceTo(camera.position))));
    }
    const active = tracks.get(selected)?.screen;
    if (active) {
      chart.strokeStyle='#fff'; chart.globalAlpha=.65+.2*Math.sin(time*.4);
      ring(active.x,active.y,15);
    }
    chart.restore();
  }
  function requestGlobe(now,options) {
    if (now<retryAfter) return;
    const clouds = options.weather !== false && !!payload.weather?.flow;
    const forecast = clouds && !options.cinematic;
    const weight = chartWeight(cameraState.range);
    // A stationary map keeps its last native frame between sun/sky updates.
    // The simulation clock, pins, tracks and labels still move every tick.
    const key = [Math.floor(time/3), clouds, forecast, weight.toFixed(4),
      ...drive.matrixWorld.elements.map(v=>v.toFixed(6))].join('/');
    if (lastKey===key) return;
    lastKey=key;
    const lens=drive.clone(), view=atmosphere(time,weight,clouds,forecast);
    renderer.render(planet,lens,{...view,onPresented() {
      if (disposed) return;
      const shown=performance.now(), elapsed=shown-lastPresented;
      if (lastPresented && elapsed>0) fps=1000/elapsed;
      lastPresented=shown;
      nativeGlobe++;
      lastView=view;
      camera.copy(lens);
      camera.updateMatrixWorld(true);
      frames.invalidate();
      if (nativeGlobe===1 || retryAfter) callbacks.onStatus?.('Select an aircraft to task it · Select a satellite or an airborne aircraft to open its sensor');
      retryAfter=0;
    },onError() {
      lastKey=null; lastView=null; retryAfter=performance.now()+1500;
      frames.invalidate();
      callbacks.onStatus?.('Earth imagery unavailable. Check the Unreal renderer.');
    }});
  }
  function update(t, options = {}) {
    if (disposed) return;
    time = clamp(Number.isFinite(t) ? t : 0, 0, payload.duration || 86400);
    const now = performance.now(), dt = Math.min(0.1, Math.max(0.001, (now - lastFrame) / 1000)); lastFrame = now;
    const requestedQuality = options.quality || 'high';
    if (quality !== requestedQuality) { quality = requestedQuality; renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, quality === 'low' ? 1 : (quality === 'medium' || quality === 'balanced') ? 1.4 : 1.8)); resize(); }
    contacts = options.contacts || visibilityAt(payload,time);
    if (selected && !available(tracks.get(selected)?.asset)) selected = null;
    if (focusId && !available(tracks.get(focusId)?.asset)) {
      focusId = null;
      setView('theatre');
    }
    updateCamera(dt, options);
    requestGlobe(now,options);
    if (!frames.changed(time,cameraState,selected,options)) return;
    labelLayer.hidden = !lastView;
    if (!lastView) {
      chart.clearRect(0,0,ink.width,ink.height);
      for (const track of tracks.values()) track.screen = null;
      return;
    }
    choosingStop = updateStops(options.stops, width, height, options.stopPanel?.offsetTop);
    routeGroup.visible = beams.visible = !options.cinematic;
    const approach = !choosingStop && options.encounters !== false ? passWindow(payload,null,time) : null;
    const activeId = approach?.event.asset;
    let labelCount=0;
    const subject = tracks.get(activeId);
    const sourcePoint = subject ? interpolateRoute(subject.asset.route,time) : null;
    const origin = sourcePoint && geodeticPosition(sourcePoint.lat,sourcePoint.lon,Math.max(.25,sourcePoint.alt||0));
    const pairPos = drawMapPass(origin, approach, cameraState.range);
    let pairScreen;
    if (pairPos && options.labels !== false && !options.cinematic && visibleFromCamera(pairPos)) {
      const point=project(pairPos);
      if(point.z>-1 && point.z<1 && point.x>0 && point.x<width && point.y>0 && point.y<height){
        pairScreen=point;
        pairLabel.style.left=Math.round(point.x)+'px';
        pairLabel.style.top=Math.round(point.y)+'px';
      }
    }
    pairLabel.hidden=!pairScreen;
    // Always leave room for the player's camera buttons before packing
    // contact labels. Do not encode anything about a hidden subject's kind.
    const priority=({asset:a})=>a.id===activeId ? 0 : a.side==='blue' ?
      (a.kind==='satellite'?2:1) : a.id===selected?3 : a.side==='red'?4:5;
    const sortedTracks = Array.from(tracks.values()).sort((a,b)=>
      priority(a)-priority(b) || a.asset.id.localeCompare(b.asset.id));
    // Aircraft at the same field share a real chart anchor but have separate
    // clickable parking slots. This offset never changes a flight's route.
    const stands=new Map();
    for(const field of fields.values())field.hidden=true;
    for(const track of sortedTracks)if(isParked(track.asset,time)){
      const id=track.asset.home.id;
      if(!stands.has(id))stands.set(id,[]);
      stands.get(id).push(track);
    }
    const groups=[];
    for(const [id,stand] of stands){
      const {lat,lon}=stand[0].asset.home;
      const anchor=geodeticPosition(lat,lon,.25);
      const {x,y,z}=project(anchor);
      if(z>-1 && z<1 && x>0 && x<width && y>0 && y<height && visibleFromCamera(anchor))
        groups.push({x,y,stand,tag:fields.get(id)});
    }
    const {slots,tags,occupied}=parkingLayout(groups,width,height,aircraftPinSize(cameraState.range),
      !choosingStop && options.labels!==false && !options.cinematic);
    for(const [tag,{left,top}] of tags){
      tag.hidden=false;
      tag.style.left=Math.round(left)+'px';
      tag.style.top=Math.round(top)+'px';
    }
    for (const track of sortedTracks) {
      if (!available(track.asset)) {
        track.trail.visible = track.orbit.visible = false;
        track.pin.style.display = track.label.style.display = 'none';
        track.screen = null;
        continue;
      }
      const parked=isParked(track.asset,time);
      if(track.aircraft && parked!==track.parked){
        track.parked=parked;
        track.label.classList.toggle('wf-parked',parked);
        track.label.title=(track.asset.roster?.type||cameraName(track.asset))+' · '+
          (parked?'Parked at '+track.asset.home.name+' · Assign a PIR':'Open live camera');
      }
      const p = interpolateRoute(track.asset.route, time);
      geodeticPosition(p.lat, p.lon, Math.max(.25, p.alt || 0), track.p);
      updateTrail(track, time, !parked && track.asset.side !== 'red' && options.trails !== false, options.orbits !== false);
      const pos = project(track.p), visible = pos.z > -1 && pos.z < 1 && pos.x > 0 && pos.x < width && pos.y > 0 && pos.y < height && visibleFromCamera(track.p);
      if(parked && slots.has(track))pos.y=slots.get(track);
      track.screen = visible ? pos : null;
      // Keep the geographic anchor clickable even when text labels are hidden.
      track.pin.style.display = visible ? 'block' : 'none';
      track.label.style.display = 'none';
      if (!visible) continue;
      const x=Math.round(pos.x), y=Math.round(pos.y);
      let gap=12;
      if (track.aircraft || track.fighter) {
        const size=(track.fighter ? redAirPinSize : aircraftPinSize)(cameraState.range);
        // Project both samples so the silhouette follows the screen direction
        // of travel even when the globe is tilted or turned.
        const sample = t => {
          const point=interpolateRoute(track.asset.route,t);
          return project(geodeticPosition(point.lat,point.lon,Math.max(.25,p.alt || 0),tmp));
        };
        const rotation=parked ? -35 : aircraftRotation(sample(time-.5),sample(time+.5));
        track.pin.style.width=track.pin.style.height=size+'px';
        track.pin.style.transform=`translate(${x-size/2}px,${y-size/2}px) rotate(${rotation}deg)`;
        gap=size/2+4;
      } else track.pin.style.transform = `translate(${x-4}px,${y-4}px) rotate(45deg)`;
      if (choosingStop || options.cinematic || options.labels === false) continue;
      if (labelCount>=20) continue;
      const blue=track.asset.side==='blue';
      const labelWidth=(parked && width>550?71:20)+Math.ceil(track.label.textContent.length*7.5);
      const shifts=blue?[0,-26,26,-52,52,-78,78]:[0,26,-26];
      let place;
      for(const dy of shifts){
        for(const side of [1,-1]){
          const left=x+(side===1?gap:-gap-labelWidth), cy=y+dy;
          if(left<0 || left+labelWidth>width || cy<12 || cy>height-12)continue;
          if(pairScreen && !blue && Math.abs(left+labelWidth/2-pairScreen.x)<94 &&
              Math.abs(cy-(pairScreen.y-14))<75)continue;
          if(overlaps(occupied,left,left+labelWidth,cy,2))continue;
          place={left,cy,right:left+labelWidth,side,dy};break;
        }
        if(place)break;
      }
      if(!place)continue;
      const {left,cy,dy,side}=place;
      track.label.style.display='block';
      track.label.style.transform='translate('+left+'px,'+(cy-10)+'px)';
      track.label.style.setProperty('--pin-side',side===1?'0%':'100%');
      track.label.style.setProperty('--pin-line',Math.hypot(gap,dy)-(track.aircraft || track.fighter ? gap-4 : 4)+'px');
      track.label.style.setProperty('--pin-angle',Math.atan2(-dy,-side*gap)+'rad');
      occupied.push(place);
      labelCount++;
      track.label.style.opacity = track.asset.side==='red' || selected===track.asset.id ? '1' : '.91';
    }
    if (previousSubject && previousSubject !== subject) {
      previousSubject.label.classList.remove('wf-airborne');
      previousSubject.label.textContent=cameraName(previousSubject.asset);
    }
    previousSubject=subject?.asset.side === 'blue' ? subject : null;
    if (activeId && subject?.asset.side === 'blue' && !subject.label.classList.contains('wf-airborne')) {
      subject.label.classList.add('wf-airborne');
      subject.label.textContent=cameraName(subject.asset);
    }
    drawCoverage(time, options.coverage !== false && !options.cinematic, tracks, payload);
    drawSites(options.sites, {project, visibleFromCamera, width, height, hidden: !!options.cinematic || choosingStop, occupied, overlays:options.labelObstacles, labels: options.labels !== false});
    for (const label of regionLabels) {
      const pos = project(label.pos); const show = !options.cinematic && options.labels !== false && cameraState.range > 9 && cameraState.range < 178 && pos.z < 1 && visibleFromCamera(label.pos);
      const extent=label.el.textContent.length*(label.large?6:4.5);
      label.el.style.display = show && !overlaps(occupied,pos.x-extent,pos.x+extent,pos.y) ? 'block' : 'none'; if (show) { label.el.style.left = `${pos.x}px`; label.el.style.top = `${pos.y}px`; }
    }
    updateBeams(time);
    drawChart(options);
  }
  function setPayload(nextPayload) {
    // Retain camera and selection while adopting the new event ledger.
    if (disposed || !nextPayload || nextPayload.id !== payload.id) return false;
    if (nextPayload.weather !== payload.weather) {
      weather.dispose();
      weather = createWideWeather(nextPayload.weather?.flow ? nextPayload.weather : null);
    }
    lastKey = null;
    payload = nextPayload;
    epochMillis = watchEpoch(payload);
    frames.invalidate();
    const nextAssets = new Map([...(payload.assets || []), ...(payload.satellites || [])].map(asset => [asset.id, asset]));
    for (const [id, track] of tracks) if (nextAssets.has(id)) track.asset = nextAssets.get(id);
    for (const marker of pirMarkers) marker.pir = (payload.pirs || []).find(pir => pir.id === marker.pir.id) || marker.pir;
    refreshCollections();
    return true;
  }
  function destroy() {
    if (disposed) return; disposed = true; observer.disconnect();
    canvas.removeEventListener('lostpointercapture', pointerUp);
    for (const [event, fn] of [['pointerdown', pointerDown], ['pointermove', pointerMove], ['pointerup', pointerUp], ['pointercancel', pointerUp], ['wheel', wheel], ['dblclick', doubleClick], ['keydown', keyDown]]) canvas.removeEventListener(event, fn);
    for (const root of [scene,planet]) root.traverse(obj => {
      obj.geometry?.dispose();
      obj.material?.dispose();
    });
    weather.dispose();
    renderer.dispose(); ink.remove(); canvas.remove(); labelLayer.remove();
  }
  async function saveStill() {
    if (!lastView) throw Error('The globe has no completed Unreal frame.');
    const name = 'Coral-Sentry-' + viewName + '-' + Math.floor(time) + 's.png';
    const still = createNativeView({label:'Earth still',background:'#01050b'});
    try {
      return await saveWorldStill(still,planet,camera,name,width,height,
        {...lastView,globe:{...lastView.globe,forecast:false}});
    } finally {
      still.dispose();
    }
  }
  return {update,resize,setView,focus,setPayload,destroy,saveStill,renderCameraEarth,
    weatherCheck: weatherPoints => weather.check(weatherPoints),
    diagnostics: () => ({unreal:!!lastView, nativeGlobe, textures:{
      day:lastView?'ready':'waiting',pacific:lastView?'ready':'waiting',
      night:lastView?'ready':'waiting',clouds:payload.weather?.flow?'seeded':'off'},
      assets:tracks.size, collections:beamEntries.length, activeBeams:beamEntries.filter(e=>e.line.visible).length,
      view:viewName, selected, fps:Math.round(fps), cameraAltitudeKm:Math.round((camera.position.length()-R)/KM),
      chartWeight:lastView?.globe.chart ?? 0, visualScale:'Native Earth imagery and chart. Map symbols are exaggerated for visibility.'})};
}
