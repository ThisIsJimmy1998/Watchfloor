// The sensor's picture of a target: the hidden scene rendered from where the collector really is,
// under the sun and cloud of that moment, at the sharpness its sensor delivers from that range.
// A camera looks along its line of sight; an imaging radar maps the ground in range and
// cross-range, so its picture is a plan view lit from the radar's direction. Dazzle, jamming and
// cloud are in the picture, not in a dice roll.
import * as THREE from 'three';
import {buildTargetScene} from './target-scenes.js';
import {setMode, setLook} from './target-models.js';
import {sunLocal} from './geo.js';
import {isRadar} from './sensors.js';

const CLOUD_ALT = 1700, TILE = 512, CLOUD_SCALE = 1 / 5200;
const RAD = Math.PI / 180;
const unit = v => Math.max(0, Math.min(1, v));

// One tile of cloud structure and its sorted values: the threshold that leaves a given share of
// the sky covered is read straight off the distribution.
let cloudTile;
function clouds() {
  if (cloudTile) return cloudTile;
  let s = 20261215;
  const rnd = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  const field = new Float32Array(TILE * TILE);
  for (let o = 0; o < 6; o++) {
    const n = 4 << o, grid = Float32Array.from({length: n * n}, rnd), amp = .55 ** o;
    for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) {
      const u = x / TILE * n, v = y / TILE * n, i = Math.floor(u), j = Math.floor(v);
      let a = u - i, b = v - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b);
      const at = (p, q) => grid[(q % n) * n + (p % n)];
      field[y * TILE + x] += amp * ((1 - b) * ((1 - a) * at(i, j) + a * at(i + 1, j)) + b * ((1 - a) * at(i, j + 1) + a * at(i + 1, j + 1)));
    }
  }
  let lo = Infinity, hi = -Infinity;
  for (const v of field) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
  const data = new Uint8Array(TILE * TILE);
  for (let i = 0; i < field.length; i++) { field[i] = (field[i] - lo) / (hi - lo); data[i] = Math.round(field[i] * 255); }
  const sorted = Float32Array.from(field).sort();
  const texture = new THREE.DataTexture(data, TILE, TILE, THREE.RedFormat);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping; texture.magFilter = texture.minFilter = THREE.LinearFilter; texture.needsUpdate = true;
  const sample = (u, v) => {
    const x = ((u % 1) + 1) % 1 * TILE, y = ((v % 1) + 1) % 1 * TILE, i = Math.floor(x) % TILE, j = Math.floor(y) % TILE, a = x - Math.floor(x), b = y - Math.floor(y);
    const at = (p, q) => field[(q % TILE) * TILE + (p % TILE)];
    return (1 - b) * ((1 - a) * at(i, j) + a * at(i + 1, j)) + b * ((1 - a) * at(i, j + 1) + a * at(i + 1, j + 1));
  };
  return cloudTile = {texture, sample, threshold: cover => sorted[Math.min(sorted.length - 1, Math.floor((1 - unit(cover)) * sorted.length))] ?? 2};
}

const cloudVertex = `varying vec3 world; void main(){ vec4 w = modelMatrix * vec4(position,1.); world = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const cloudFragment = `
uniform sampler2D tile; uniform vec2 drift; uniform vec2 shift; uniform float threshold; uniform float scale; uniform vec3 tint; uniform float strength; uniform vec2 sun;
varying vec3 world;
void main(){
  vec2 uv = (world.xz + shift) * scale + drift;
  float n = texture2D(tile, uv).r;
  float a = smoothstep(threshold - .035, threshold + .05, n);
  if (a < .01) discard;
  float lit = texture2D(tile, uv + sun * .012).r;
  float shade = clamp(.78 + 1.7 * (n - lit) + .5 * (n - threshold), .55, 1.08);
  gl_FragColor = vec4(tint * shade, a * strength);
}`;

// How a look is presented. A satellite image is delivered rectified: the ground is a north-up
// plan and anything with height leans away from the sensor (relief displacement), so the camera
// stands overhead and the lean is a shear along the line of sight. A radar image is a plan view
// with no lean. An aircraft's video is the oblique view from its orbit.
function pose(look) {
  if (isRadar(look.mode)) return {azimuth: 0, elevation: 90, plan: true, lean: 0, bearing: 0};
  if (look.orbital) return {azimuth: 0, elevation: 90, plan: true, lean: 1 / Math.tan(Math.max(20, look.elevation) * RAD), bearing: look.azimuth};
  return {azimuth: look.azimuth, elevation: Math.max(4, look.elevation), plan: false, lean: 0, bearing: look.azimuth};
}
const RANGE = 30, shear = new THREE.Matrix4(), inverse = new THREE.Matrix4();
function place(camera, extent, look) {
  const p = pose(look), a = p.azimuth * RAD, e = p.elevation * RAD, d = extent * RANGE;
  camera.fov = 2 * Math.atan(extent / 2 / (4 / 3) / d) / RAD;
  camera.aspect = 4 / 3; camera.near = d - extent * 6; camera.far = d + extent * 9;
  camera.position.set(Math.sin(a) * Math.cos(e) * d, Math.sin(e) * d, -Math.cos(a) * Math.cos(e) * d);
  camera.up.set(0, p.plan ? 0 : 1, p.plan ? -1 : 0);
  camera.lookAt(0, 0, 0);
  camera.userData.pose = p;
  camera.updateMatrixWorld();
  project(camera);
}
// Recompute the projection, then lean heights away from the sensor without moving the ground.
function project(camera) {
  camera.updateProjectionMatrix();
  const p = camera.userData.pose;
  if (!p?.lean) return;
  const b = p.bearing * RAD;
  shear.set(1, -p.lean * Math.sin(b), 0, 0, 0, 1, 0, 0, 0, p.lean * Math.cos(b), 1, 0, 0, 0, 0, 1);
  inverse.copy(camera.matrixWorld).invert();
  camera.projectionMatrix.multiply(inverse).multiply(shear).multiply(camera.matrixWorld);
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
}
function setCrop(camera, crop) {
  if (!crop) camera.clearViewOffset();
  else {
    const {zoom, x, y, width, height} = crop, w = Math.min(4, 3 * width / height), h = Math.min(3, 4 * height / width);
    camera.setViewOffset(4 * zoom, 3 * zoom, 2 * zoom - w * (.5 + x), 1.5 * zoom - h * (.5 + y), w, h);
  }
  project(camera);
}
// Ground metres per screen pixel across the picture for this crop.
export function groundScale(extent, crop) {
  const w = Math.min(4, 3 * crop.width / crop.height);
  return extent * w / (4 * crop.zoom) / crop.width;
}

// The ground point under a screen position of a saved image, for the measuring tool.
// (u, v) are fractions of the image from its top-left corner.
export function groundPoint(meta, u, v) {
  const camera = new THREE.PerspectiveCamera();
  place(camera, meta.extent, meta);
  setCrop(camera, meta.crop);
  const near = new THREE.Vector3(u * 2 - 1, 1 - v * 2, -1).unproject(camera), far = new THREE.Vector3(u * 2 - 1, 1 - v * 2, 1).unproject(camera);
  const k = near.y / (near.y - far.y);
  return {x: near.x + (far.x - near.x) * k, z: near.z + (far.z - near.z) * k};
}

let noiseTile;
function noise() {
  if (noiseTile) return noiseTile;
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const ctx = c.getContext('2d'), img = ctx.createImageData(256, 256);
  let s = 77;
  for (let i = 0; i < img.data.length; i += 4) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; const v = s >>> 24; img.data.set([v, v, v, 255], i); }
  ctx.putImageData(img, 0, 0);
  return noiseTile = c;
}

export function createSensorView(world) {
  const renderer = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance'});
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera();
  const sun = new THREE.DirectionalLight(0xfff2dc, 3), sky = new THREE.HemisphereLight(0xcfe4ff, 0x39525c, 1);
  sun.castShadow = true; sun.shadow.mapSize.setScalar(2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .6;
  scene.add(sun, sun.target, sky);
  const tile = clouds();
  const layer = (y, order) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
      uniforms: {tile: {value: tile.texture}, drift: {value: new THREE.Vector2()}, shift: {value: new THREE.Vector2()}, threshold: {value: 2},
        scale: {value: CLOUD_SCALE}, tint: {value: new THREE.Color(1, 1, 1)}, strength: {value: 1}, sun: {value: new THREE.Vector2()}},
      vertexShader: cloudVertex, fragmentShader: cloudFragment, transparent: true, depthWrite: false}));
    m.position.y = y; m.renderOrder = order; m.frustumCulled = false; scene.add(m);
    return m;
  };
  const shadow = layer(6, 8), deck = layer(CLOUD_ALT, 10);
  const built = new Map();
  let current = null, out = null, small = null;
  const epoch = Date.parse(world.epoch);

  function target(pir, ccd) {
    const key = pir.id + (ccd ? '/ccd' : '');
    if (!built.has(key)) { const t = buildTargetScene(pir, ccd); t.group.visible = false; scene.add(t.group); built.set(key, t); }
    const next = built.get(key);
    if (current !== next) { if (current) current.group.visible = false; next.group.visible = true; current = next; }
    return next;
  }
  // Drift of the fine cloud structure with the wind at cloud level, in tile units.
  function drift(pir, t) {
    const f = world.weather.flow, cos = Math.cos(pir.lat * RAD);
    const east = f.u * 111200 * cos / 3600, north = f.v * 111200 / 3600;          // metres a second
    return {x: -east * t * CLOUD_SCALE, y: north * t * CLOUD_SCALE};
  }
  function light(pir, look, t) {
    const radar = isRadar(look.mode), extent = current.extent;
    let dir, intensity, ambient, shadows = true;
    if (radar) {
      // the radar is the illumination: shadows fall away from it, longer at a low grazing angle
      const a = look.azimuth * RAD, e = Math.max(9, Math.min(60, look.elevation)) * RAD;
      dir = new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e));
      intensity = 3.4; ambient = .06;
    } else if (look.mode === 'IR') {
      dir = new THREE.Vector3(.2, 1, .1).normalize(); intensity = .7; ambient = 2.1; shadows = false;
    } else {
      const s = sunLocal(pir.lat, pir.lon, epoch + t * 1000), up = unit((s.y + .02) / .22);
      dir = new THREE.Vector3(s.x, Math.max(.05, s.y), s.z).normalize();
      intensity = 3.3 * up; ambient = .12 + 1.15 * up;
      sun.color.setHex(0xfff2dc).lerp(new THREE.Color(0xffa45c), .8 * (1 - unit(s.y / .35)));
    }
    if (look.mode !== 'EO') sun.color.setHex(0xffffff);
    sun.position.copy(dir).multiplyScalar(extent * 3); sun.target.position.set(0, 0, 0);
    sun.intensity = intensity; sun.castShadow = shadows;
    sky.intensity = ambient; sky.color.setHex(look.mode === 'EO' ? 0xcfe4ff : 0xffffff); sky.groundColor.setHex(look.mode === 'EO' ? 0x39525c : 0x888888);
    return dir;
  }
  // Fit the shadow map to the ground the crop shows, so a shadow is as sharp as the picture: the whole site
  // in 2048 texels is 0.7 m a texel at best, coarser than a wing, and a depth bias scaled to the whole site
  // swallows the shadow of anything lower than a few metres.
  const corner = new THREE.Vector3(), reach = new THREE.Vector3();
  function fitShadow(extent, dir) {
    let cx = 0, cz = 0, n = 0, radius = 0; const pts = [];
    for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 0]]) {
      corner.set(u, v, -1).unproject(camera); reach.set(u, v, 1).unproject(camera);
      const k = corner.y / (corner.y - reach.y);
      if (!(k > 0 && k < 1)) continue;                                  // a look above the horizon: no ground there
      const x = corner.x + (reach.x - corner.x) * k, z = corner.z + (reach.z - corner.z) * k; pts.push([x, z]); cx += x; cz += z; n++;
    }
    if (n < 5) { cx = cz = 0; radius = extent * .62; } else { cx /= n; cz /= n; for (const [x, z] of pts) radius = Math.max(radius, Math.hypot(x - cx, z - cz)); }
    radius = Math.min(extent * .62, radius + 60 / Math.max(.2, dir.y));  // room for what stands tall just outside the frame to cast in
    const d = extent * 3, cam = sun.shadow.camera, texel = 2 * radius / sun.shadow.mapSize.x;
    sun.position.set(cx, 0, cz).addScaledVector(dir, d); sun.target.position.set(cx, 0, cz); sun.target.updateMatrixWorld();
    Object.assign(cam, {left: -radius, right: radius, top: radius, bottom: -radius, near: d - radius * 1.5 - 200, far: d + radius * 1.5 + 200}); cam.updateProjectionMatrix();
    sun.shadow.bias = -Math.max(.05, texel * 1.5) / (cam.far - cam.near); sun.shadow.normalBias = Math.min(.6, texel * 2);
  }
  function weather(pir, look, t, dir) {
    const cover = isRadar(look.mode) ? 0 : look.cloud ?? 0, d = drift(pir, t), size = current.extent * 14;
    const threshold = cover < .012 ? 2 : tile.threshold(cover);
    for (const m of [deck, shadow]) {
      m.visible = cover >= .012; m.scale.set(size, 1, size);
      m.material.uniforms.threshold.value = threshold; m.material.uniforms.drift.value.set(d.x, d.y);
    }
    const night = look.mode === 'EO' ? unit((dir.y - .05) / .2) : 1;
    deck.material.uniforms.tint.value.setScalar(look.mode === 'IR' ? .2 : .25 + .75 * night);
    deck.material.uniforms.sun.value.set(dir.x, dir.z);
    shadow.material.uniforms.tint.value.setScalar(0);
    shadow.material.uniforms.strength.value = look.mode === 'EO' ? .42 * night : 0;
    shadow.material.uniforms.shift.value.set(dir.x / dir.y * CLOUD_ALT, dir.z / dir.y * CLOUD_ALT);
    shadow.visible &&= look.mode === 'EO';
    return {threshold, d};
  }

  // Render the live picture for this crop of the frame. Returns a canvas the size asked for.
  function frame(pir, look, t, crop) {
    const width = Math.max(64, Math.round(crop.width)), height = Math.max(64, Math.round(crop.height));
    const scn = target(pir, look.ccd);
    setMode(look.mode === 'ISAR' ? 'SAR' : look.mode);
    // the water works out its own glint: tell it where the collector really is, which the plan camera does not show
    setLook(look.azimuth, look.orbital ? Math.max(20, look.elevation) : Math.max(4, look.elevation), (look.slantKm ?? (look.orbital ? 600 : 12 / Math.sin(Math.max(4, look.elevation) * RAD))) * 1000);
    scn.animate(t);
    place(camera, scn.extent, look);
    const dir = light(pir, look, t);
    weather(pir, look, t, dir);
    const radar = isRadar(look.mode);
    scene.background = new THREE.Color(radar ? 0x000000 : look.mode === 'IR' ? 0x1d1d1d : 0x7f9bb0);
    renderer.toneMappingExposure = radar ? 1.5 : look.mode === 'IR' ? .8 : 1.08;   // infrared keeps headroom: warm ground must not crowd out what is hot
    // render no finer than the sensor resolves, then enlarge: detail past the ground sample distance is not there
    const metres = groundScale(scn.extent, {...crop, width, height}), k = Math.max(1, look.gsd / metres / (radar ? 1 : 1.15));
    const rw = Math.max(48, Math.round(width / k)), rh = Math.max(36, Math.round(height / k));
    renderer.setPixelRatio(1); renderer.setSize(rw, rh, false);
    setCrop(camera, {...crop, width, height});
    fitShadow(scn.extent, dir);
    renderer.render(scene, camera);
    setCrop(camera, null);
    out ??= document.createElement('canvas');
    if (out.width !== width || out.height !== height) { out.width = width; out.height = height; }
    const ctx = out.getContext('2d', {alpha: false});
    ctx.save();
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = k > 2.5 ? 'low' : 'high';
    ctx.filter = radar ? 'grayscale(1) contrast(1.35) brightness(1.1)' : look.mode === 'IR' ? 'grayscale(1) contrast(1.2)' : 'none';
    ctx.drawImage(renderer.domElement, 0, 0, rw, rh, 0, 0, width, height);
    ctx.filter = 'none';
    grade(ctx, width, height, look, t, scn, crop, k);
    ctx.restore();
    return out;
  }

  function grade(ctx, w, h, look, t, scn, crop, k) {
    const radar = isRadar(look.mode), tileCanvas = noise();
    const pattern = ctx.createPattern(tileCanvas, 'repeat'), jitter = Math.floor(t * 9) * 37 % 256;
    if (!radar && look.mode === 'EO') {
      // path radiance: a slanting look through more air is flatter and bluer
      const haze = .03 + .3 * (1 - Math.sin(Math.max(4, look.elevation) * RAD)) ** 1.5;
      ctx.fillStyle = `rgba(176,196,212,${haze})`; ctx.fillRect(0, 0, w, h);
    }
    ctx.save();
    ctx.translate(-jitter, -(jitter * 7 % 256));
    ctx.fillStyle = pattern;
    if (radar) {                                          // speckle: multiplicative grain on every return
      const size = Math.max(1, Math.min(4, k * .8));
      ctx.scale(size, size);
      ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = look.mode === 'ISAR' ? .82 : .7; ctx.fillRect(0, 0, (w + 512) / size, (h + 512) / size);
      ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = .1; ctx.fillRect(0, 0, (w + 512) / size, (h + 512) / size);
    } else {
      ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = look.mode === 'IR' ? .22 : .09 + .05 * Math.min(3, k);
      ctx.fillRect(0, 0, w + 512, h + 512);
    }
    ctx.restore();
    const centre = screen(0, 0, crop, w, h);
    if (look.dazzle > 0) {
      // a laser in the optics: the detector saturates round the beam and blooms along its columns
      const r = Math.hypot(w, h) * (.16 + .5 * look.dazzle) * Math.min(2.2, Math.sqrt(crop.zoom));
      const flicker = .92 + .08 * Math.sin(t * 13);
      ctx.save(); ctx.globalCompositeOperation = 'screen';
      const g = ctx.createRadialGradient(centre.x, centre.y, 0, centre.x, centre.y, r * flicker);
      g.addColorStop(0, '#ffffff'); g.addColorStop(.34 + .2 * look.dazzle, '#fffffff2'); g.addColorStop(.62, '#d9ffe0aa'); g.addColorStop(.82, '#7dffa033'); g.addColorStop(1, '#3cff7a00');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      ctx.globalAlpha = .85 * look.dazzle;
      const streak = ctx.createLinearGradient(centre.x - r * .12, 0, centre.x + r * .12, 0);
      streak.addColorStop(0, '#ffffff00'); streak.addColorStop(.5, '#ffffff'); streak.addColorStop(1, '#ffffff00');
      ctx.fillStyle = streak; ctx.fillRect(centre.x - r * .12, 0, r * .24, h);
      ctx.restore();
    }
    if (look.jam > 0) {
      // noise jamming: the receiver fills with energy that focuses into bright bands across the scene
      ctx.save();
      let s = 911 + Math.floor(t * 6);
      const rnd = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
      ctx.fillStyle = pattern; ctx.globalCompositeOperation = 'screen';
      for (let i = 0; i < 26 * look.jam; i++) {
        const y = rnd() * h, band = h * (.012 + .09 * rnd() * look.jam);
        ctx.globalAlpha = .45 + .55 * rnd(); ctx.fillRect(0, y, w, band);
        ctx.fillStyle = '#ffffff'; ctx.globalAlpha = .1 + .3 * rnd(); ctx.fillRect(0, y, w, band); ctx.fillStyle = pattern;
      }
      ctx.globalAlpha = .5 * look.jam; ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
    if (look.dark) { ctx.fillStyle = 'rgba(2,5,12,.93)'; ctx.fillRect(0, 0, w, h); }
  }

  // Screen position of a ground point under the camera as last placed.
  function screen(x, z, crop, w, h) {
    setCrop(camera, {...crop, width: w, height: h});
    const v = new THREE.Vector3(x, 0, z).project(camera);
    setCrop(camera, null);
    return {x: (v.x + 1) / 2 * w, y: (1 - v.y) / 2 * h};
  }

  // The share of the scene's evidence that this exposure actually shows: in frame, clear of
  // cloud, outside the dazzled part of the detector. It is frozen with the image.
  function visible(pir, look, t, crop) {
    const scn = target(pir, look.ccd), radar = isRadar(look.mode);
    place(camera, scn.extent, look);
    const w = crop.width, h = crop.height;
    const a = look.azimuth * RAD, slope = CLOUD_ALT / Math.tan(Math.max(4, look.elevation) * RAD);
    const cover = radar ? 0 : look.cloud ?? 0, threshold = cover < .012 ? 2 : tile.threshold(cover), d = drift(pir, t);
    const centre = screen(0, 0, crop, w, h), blind = look.dazzle > 0 ? Math.hypot(w, h) * (.16 + .5 * look.dazzle) * Math.min(2.2, Math.sqrt(crop.zoom)) * .62 : 0;
    let seen = 0, total = 0;
    for (const anchor of scn.evidence) for (const [ox, oz] of [[0, 0], [.5, 0], [-.5, 0], [0, .5], [0, -.5]]) {
      const x = anchor.x + ox * anchor.r, z = anchor.z + oz * anchor.r, p = screen(x, z, crop, w, h);
      total++;
      if (p.x < 0 || p.x > w || p.y < 0 || p.y > h) continue;
      if (blind && Math.hypot(p.x - centre.x, p.y - centre.y) < blind) continue;
      // the line of sight crosses the cloud deck toward the collector
      const cx = x + Math.sin(a) * slope, cz = z - Math.cos(a) * slope;
      if (tile.sample(cx * CLOUD_SCALE + d.x, cz * CLOUD_SCALE + d.y) > threshold + .01) continue;
      seen++;
    }
    return total ? seen / total : 0;
  }

  function dispose() {
    for (const t of built.values()) t.dispose();
    for (const m of [deck, shadow]) { m.geometry.dispose(); m.material.dispose(); }
    renderer.dispose(); renderer.forceContextLoss();
  }
  return {frame, visible, dispose, extentOf: pir => pir.extent_m};
}
export const _test = {pose, clouds};
