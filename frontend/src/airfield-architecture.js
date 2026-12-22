// The surfaces in each forecourt share a single near-field mesh. Facade
// details inherit the transform and bay dimensions of the permanent shell.
import * as THREE from 'three';
import {draft, hash, P} from './target-works.js';
import {tone} from './target-core.js';
import {seaTiles} from './target-water.js';
import {baggageTrain} from './airfield-vehicles.js';

const plate = new THREE.PlaneGeometry().toNonIndexed();
const beam = new THREE.BoxGeometry().toNonIndexed();
const eggshell = tone(0xe4e2d9, .82), enamel = tone(0x244f71), ink = tone(0x1e262d);
const sill = tone(0x595959, .82);
const gold = tone(0xe2b046), stripe = tone(0xffc53c), blue = tone(0x236183);
const GLASS = 1, STEEL = 2, DECK = 3, SLAT = 4, LIT = 5;
const windows = [0x355363, 0x47677a, 0x32566a, 0x2e4854, 0x344954].map(n => tone(n, .48, .44));
const pane = (x, i) => windows[Math.floor(hash(x, i) * windows.length)];
let enamelMaterial;

// Mip-filtered grain and derivative-filtered corrugations avoid stationary
// moiré on the siding. A muted reflection of the sky lifts the upper panes
// and shifts as the eye passes. Use only the existing tones in IR and SAR.
function finishMaterial(shared) {
  if (enamelMaterial) return enamelMaterial;
  const material = enamelMaterial = shared.clone();
  material.customProgramCacheKey = () => 'wf-yard-materials';
  material.onBeforeCompile = shader => {
    shared.onBeforeCompile(shader);
    shader.uniforms.wfMill = {value: seaTiles().grain};
    shader.uniforms.wfDusk = {value: 0};
    shader.vertexShader = 'attribute float wfPart; varying vec4 wfFace;\n' + shader.vertexShader.replace('#include <begin_vertex>', `
      #include <begin_vertex>
      vec2 across = normalize(vec2(normal.z, -normal.x) + vec2(.0001, 0.));
      wfFace = vec4(dot(position.xz, across), position.y, wfPart, dot(position.xz, vec2(-across.y, across.x))); `);
    shader.fragmentShader = 'varying vec4 wfFace; uniform sampler2D wfMill; uniform float wfDusk;\n' + shader.fragmentShader.replace('#include <color_fragment>', `
      #include <color_fragment>
      if (wfSensor < .5 && wfFace.z > .5 && wfFace.z < 4.5) {
        // Along a shallow roof the plan run carries the weathering.
        // Using height here stretched every drip across the entire pitch.
        bool deck = wfFace.z > 2.5 && wfFace.z < 3.5;
        vec2 sheet = deck ? wfFace.xw : wfFace.xy;
        float roll = wfFace.z > 3.5 ? sheet.y * 5.3 : sheet.x * (wfFace.z > 2.5 ? 1.87 : 3.6);
        float ridge = smoothstep(.34, .5, abs(fract(roll) - .5));
        float veil = texture2D(wfMill, sheet / vec2(36., 205.)).a;
        if (wfFace.z < 1.5) {
          vec3 ray = isOrthographic ? vec3(0.,0.,-1.) : -normalize(vViewPosition);
          vec3 face = normalize(vNormal);
          float grazing = 1.-clamp(abs(dot(face,ray)),0.,1.);
          vec3 up = (viewMatrix*vec4(0.,1.,0.,0.)).xyz;
          float horizon = dot(reflect(ray,face),up);
          vec2 uv = vec2(sheet.x / 815., .004 * wfFace.w + sheet.y / 490.);
          float landscape = texture2D(wfMill, uv).r;
          float tint = smoothstep(-.19,.24,horizon+.16*(landscape-.5));
          diffuseColor.rgb *= .43 + .26 * veil + .61 * tint;
          diffuseColor.rgb += vec3(.091,.152,.197)*(.19+.82*grazing*grazing)*(.32+tint)*(1.-wfDusk);
        } else {
          float window = 1. - smoothstep(.22, .59, fwidth(roll));
          float shadow = texture2D(wfMill, sheet / vec2(11., 187.)).r;
          diffuseColor.rgb *= 1. + (.07 - .38 * ridge) * window + .28 * (veil - .5) + .13 * (shadow - .5);
          if (deck) {
            float panel = sheet.x*.935;
            float width = fwidth(panel);
            float join = 1.-smoothstep(.005,.027+.5*width,abs(fract(panel)-.5));
            float zinc = textureLod(wfMill,(vec2(floor(panel+.5),17.)+.5)/256.,0.).r;
            diffuseColor.rgb *= 1.+.18*(zinc-.5)*(1.-smoothstep(.3,1.,width))
              -.32*join*(1.-smoothstep(.04,.21,width));
          } else {
            float splash = 1.-smoothstep(.18,.82+.46*veil,sheet.y);
            diffuseColor.rgb *= 1.-.36*splash;
          }
        }
      }`).replace('#include <emissivemap_fragment>', `
        #include <emissivemap_fragment>
        if (wfSensor < .5 && wfDusk > .001) {
          if (wfFace.z > 4.5) {
            totalEmissiveRadiance += wfDusk * vec3(.67,.65,.56) * diffuseColor.rgb;
          } else if (wfFace.z > .5 && wfFace.z < 1.5) {
            vec2 bay = floor(wfFace.xy / vec2(4.1,3.6));
            float lamp = fract(dot(bay, vec2(.673, .457)) + .19 * wfFace.w);
            float on = .08 + .92 * smoothstep(.27,.44,lamp);
            vec3 tint = mix(vec3(1.,.68,.36), vec3(.68,.87,1.),smoothstep(.45,.92,lamp));
            float shade = .29 + .54 * smoothstep(.18,.54,fract(wfFace.y / 3.6));
            totalEmissiveRadiance += wfDusk * (.41 * on * tint * shade);
          }
        }`);
  };
  return material;
}

// Distance alone misses the fine trim in a narrow lens or a high
// orthographic view. Keep the near ring for wide-angle cameras, then let
// the lens reveal details by projected size. Do not use history-dependent
// hysteresis: returning to a photograph must give the same silhouette.
export function buildingDetail(lod, close, reach) {
  const empty = new THREE.Group();
  lod.addLevel(close, 0);
  lod.addLevel(empty, reach);
  const eye = new THREE.Vector3(), anchor = new THREE.Vector3();
  lod.getCurrentLevel = () => close.visible ? 0 : 1;
  lod.update = camera => {
    const scale = Math.abs(camera.projectionMatrix.elements[5]);
    const field = .56 * reach;
    if (camera.isOrthographicCamera) {
      close.visible = field * scale >= 2;
    } else {
      eye.setFromMatrixPosition(camera.matrixWorld);
      anchor.setFromMatrixPosition(lod.matrixWorld);
      const range = Math.max(reach * camera.zoom, field * scale * .5);
      close.visible = eye.distanceToSquared(anchor) <= range * range;
    }
    empty.visible = !close.visible;
  };
}

// Store one treatment per face in a byte. Ordinary painted geometry uses 0.
export function architecture(group, draw, name = 'yard detail') {
  const d = draft(), ranges = [];
  d.finish = (id, fn) => {
    const start = d.kit.triangles;
    fn();
    ranges.push([id, start * 3, d.kit.triangles * 3]);
  };
  d.backlit = fn => d.finish(LIT, fn);
  draw(d, {garage: workshop, canopyHall: terminal, gallery: balcony, depot}, {GLASS, pane});
  const mesh = d.build(group).children[0];
  const parts = new Uint8Array(mesh.geometry.attributes.position.count);
  for (const [id, start, end] of ranges) parts.fill(id, start, end);
  mesh.geometry.setAttribute('wfPart', new THREE.BufferAttribute(parts, 1));
  mesh.material = finishMaterial(mesh.material);
  mesh.name = name;
}

function workshop(d, x, z, count, h, roof, number) {
  d.in(x, z, 0, () => {
    const bay = h * 1.52, l = bay * count, e = h * 1.2;
    const run = e + 1.8, length = Math.hypot(2.15, run), roll = -Math.atan2(run, 2.15);
    d.finish(DECK, () => {
      for (const s of [-1, 1]) d.put(plate, roof, 0, h + 1.126, s * run / 2,
        l + 2.61, length, 1, s < 0 ? Math.PI : 0, 0, roll);
    });
    for (const s of [-1, 1]) {
      const side = s * (.5 * l + .282), angle = s * Math.PI / 2;
      d.finish(STEEL, () => d.put(plate, P.wall, side, h * .5, 0, e * 2, h, 1, angle));
      d.finish(GLASS, () => d.put(plate, pane(s, h), side + s * .075, h - 1.92, 0, 2 * e - 3, 1.47, 1, angle));
      // Eave return, bright edge and box gutter.
      d.box(s * (l * .5 + 1.23), 0, .37, 2 * run, .32, roof, h - .31);
      d.box(s * (l * .5 + 1.3), 0, .41, 2 * run, .082, P.galv, h - .025);
    }
    for (let i = 0; i <= count; i++) {
      const x = (i - count / 2) * bay;
      d.box(x, e + .71, .154, .2, h, P.galv);
      d.box(x, e + 1, .142, .76, .31, P.steel, h - .55);
      for (const y of [.9, 2.9, h - 2.28]) d.box(x, e + .76, .25, .18, .097, P.dark, y);
      for (let j = 0; j < 3; j++) d.put(plate, ink, x, .28 + .32 * j, e + 1.023, .215, .136, 1);
    }
    for (let i = 0; i < count; i++) {
      const id = i + number, centre = (i + .5 - count / 2) * bay, dx = (bay - 2) / 8;
      d.in(centre, e, 0, () => {
        d.finish(GLASS, () => {
          for (let n = 0; n < 8; n++) d.put(plate, pane(id, n), (n - 3.5) * dx, h - 1.445,
            .428, dx - .095, 1.23, 1);
        });
        d.box(0, .46, bay - 1.8, .12, .088, eggshell, h - 2.164);
        d.box(0, .43, bay - 1.93, .16, .071, P.steel, h - 1.18);
        d.box(0, .32, bay - .43, .37, .257, P.dark, h - 2.875);
        d.box(0, .51, bay - .4, .14, .053, P.galv, h - 2.76);
        d.box(0, .823, .14, 1.24, .16, P.steel, h - .25);
        d.finish(LIT, () => d.box(0, 1.43, 1.17, .16, .16, eggshell, h - .32));
        // Open doors roll into their side pockets. The folded section
        // catches light along its edge just inside the front rail.
        if (id % 3 !== 1) workshopInterior(d, bay, h, id);
        else door(d, bay, h, id);
      });
    }
  });
}

function door(d, bay, h, id) {
  const end = h - 2.52;
  for (const side of [-1, 1]) {
    const x = side * bay * .25;
    d.finish(SLAT, () => d.put(plate, id % 2 ? P.door : P.render, x, (end + .19) * .5,
      -.274, bay * .479, end - .19, 1));
    d.box(x, -.171, bay * .473, .126, .13, ink, .28);
    for (const y of [1.65, 2.67]) d.box(x, -.16, bay * .457, .14, .094, P.galv, y);
    const step = bay * .092;
    d.finish(GLASS, () => {
      for (let j = -2; j <= 2; j++) d.put(plate, pane(id, j), x + j * step,
        2.197, -.142, step - .132, .84, 1);
    });
    d.box(side * .146, -.133, .13, .19, end - .12, sill, .12);
    d.box(side * .23, -.048, .09, .11, .66, P.steel, 1.2);
    d.put(plate, stripe, side * (bay * .5 - .65), 1.24, -.12, .38, .43, 1);
  }
}

// Details project into the empty volume of an open bay, so a sideways
// view can see past the nearest support into a second row of shelving.
function workshopInterior(d, bay, h, id) {
  const end = h - 2.67, open = bay * .38;
  const a = 2.75, b = 1.45, angle = Math.atan2(b, a);
  for (const side of [-1, 1]) {
    const x = side * open;
    d.box(x, -1.25, .29, .31, end, P.dark);
    d.box(x, -1, .35, .14, end, P.steel);
    d.put(beam, P.steel, x - side * .5 * a, end - .5 * b, -1.1, Math.hypot(a, b), .16, .22, 0, -side * angle);
    d.box(x, -.883, .32, .12, 1.56, gold, .15);
    for (let j = 0; j < 3; j++) d.put(plate, ink, x, .55 + j * .45, -.78, .316, .179, 1);
    d.put(plate, P.white, x, 2.03, -.79, .28, .28, 1);
    d.box(x + side * .14, -.066, .198, .12, end, ink);
    d.box(x + side * .18, -.012, .099, .12, end, eggshell);
    d.box(x, 1.38, .24, .24, 1.43, stripe);
    d.put(plate, ink, x, 1.12, 1.538, .24, .23, 1);
    d.box(x, 1.38, .49, .48, .19, P.concrete, .12);
    // Wall-mounted distribution board with conduit returning to the roof.
    d.box(x + side * .61, -.185, .72, .33, .97, P.steel, .94);
    d.put(plate, ink, x + side * .61, .075 + 1.43, .013, .46, .3, 1);
    d.box(x + side * .54, -.134, .057, .082, end - 1.8, P.steel, 1.81);
  }
  // Continuous inner rails beneath the roof frame meet the beam at
  // either end. A darker dado and the returns of a clerestory break
  // up the far walls when viewed at a grazing angle.
  const depth = h * 1.2, span = bay * .5 - .57;
  for (const side of [-1, 1]) {
    const edge = side * span;
    d.box(edge, -depth * .82, .22, depth * 1.5, end - 1.12, ink);
    d.box(edge - side * .09, -.82 * depth, .21, 1.49 * depth, 1.16, sill);
    d.box(edge - side * .26, -.82 * depth, .47, 1.57 * depth, .45, P.dark, end - 1.53);
    for (const frac of [.23, .58, .9, 1.27]) {
      d.box(edge - side * .21, -depth * frac, .27, .33, end, P.dark);
      d.box(edge - side * .27, -depth * frac, .39, .45, 1.3, P.steel);
      d.put(plate, P.glass, edge - side * .134, end - 2.52, -depth * (frac + .15),
        depth * .24, 1.19, 1, -side * Math.PI / 2);
    }
  }
  d.box(0, -3.5, span * 2, .35, .43, P.plant, end - 1.35);
  d.box(0, -3.5, span * 2 + .31, .56, .10, P.dark, end - 1.43);
  d.box(0, -depth * 1.5, span * 2, .12, 1.57, P.dark, .16);
  for (let k = -2; k <= 2; k++) d.box(k * span * .39, -depth * 1.53, .2, .37, end, ink);
  for (let j = -2; j <= 2; j++) d.box(j * open * .369, -3.2, open * .24, .24, .09, P.white, end - 1.41);
  const x = (id % 3 === 0 ? 1 : -1) * .43 * open;
  d.in(x, -4.8, id % 2 ? .41 : -.26, () => {
    for (const s of [-1, 1]) d.box(1.78 * s, 0, .13, .9, 3.58, P.door);
    for (let j = 0; j < 3; j++) {
      const y = .26 + j * 1.12;
      d.box(0, 0, 3.59, .99, .16, P.door, y);
      for (let k = -1; k <= 1; k++) {
        const r = hash(j + id, k);
        d.box(1.08 * k, 0, .76 + r * .26, .89, .33 + r * .53,
          [P.earth, P.turned, P.timber, P.door][Math.floor(r * 4)], y + .16);
      }
    }
  });
  // A rolling tool chest with shallow drawers beneath a steel worktop.
  d.in(-.72 * x, -2.15, -.18, () => {
    d.box(0, 0, 2.1, 1.09, 1.17, id % 2 ? blue : P.red, .31);
    d.box(0, 0, 2.24, 1.13, .11, P.steel, 1.46);
    for (const x of [-.8, .8]) d.box(x, 0, .22, .89, .22, P.black, .15);
    for (const y of [.68, .87, 1.06, 1.26]) d.put(plate, P.galv, 0, y, .58, 1.86, .069, 1);
  });
}

// The small Palawan hall has a stepped, vaulted roof. Its arch trims
// follow the actual facets of the barrel vault in the full-distance mesh.
function terminal(d, x, z, lettering) {
  d.in(x, z, 0, () => {
    for (let i = -12; i < 12; i++) {
      const u = (i + .5) * 2.43;
      d.finish(GLASS, () => {
        d.put(plate, pane(19, i), u, 1.75, 9.784, 2.27, 2.64, 1);
        d.put(plate, pane(11, i), u, 5.15, 9.784, 2.27, 3.29, 1);
      });
      // Angled transoms and rain-caps return to the deep overhang.
      d.box(u, 9.89, 2.45, .17, .077, P.galv, 5.91);
      d.box(u, 9.94, 2.43, .11, .13, eggshell, .49);
      d.put(plate, i % 4 ? P.steel : eggshell, u - 1.215, 3.53, 10.03, .071, 6.24, 1);
      d.put(plate, gold, u, 1.51, 9.843, 2.34, .066, 1);
      if (i % 2 === 0) d.put(beam, P.door, u - 1.21, 5.28, 11.62, .094, .096, 3.69, 0, 0, .55);
    }
    d.box(0, 13.71, 62.43, .23, .23, enamel, 4.24);
    d.box(0, 13.76, 62.46, .31, .083, P.galv, 4.48);
    for (let i = -1; i <= 1; i++) {
      const y = i === 0 ? 9.3 : 7.1, u = i * 21;
      d.in(u, 0, 0, () => {
        const face = 15.905;
        for (let j = 0; j < 10; j++) {
          const a = j * Math.PI / 10, b = (j + 1) * Math.PI / 10;
          const x = 11.25 * Math.cos(a), x2 = 11.25 * Math.cos(b);
          const top = 2.8 * Math.sin(a), top2 = 2.8 * Math.sin(b);
          const length = Math.hypot(x2 - x, top2 - top), angle = Math.atan2(top2 - top, x2 - x);
          d.put(beam, enamel, .5 * (x + x2), y + .5 * (top + top2), face,
            length + .076, .386, .45, 0, angle);
          d.put(plate, gold, .5 * (x + x2), y + .5 * (top + top2) - .074, face + .29,
            length + .052, .082, 1, 0, angle);
          if (j > 0) {
            d.put(plate, P.steel, x, y + top * .5, face, .12, top, 1);
            d.box(x, 2.34, .127, 27.11, .097, P.roofGrey, y + top - .032);
          }
        }
        d.box(0, face, 21.16, .57, .135, eggshell, y - .21);
        d.box(0, face, 20.99, .44, .145, ink, y - .36);
        if (i === 0) {
          d.box(0, face + .21, 13.52, .34, 1.96, enamel, y + .18);
          d.box(0, face + .22, 13.59, .38, .104, gold, y + .18);
          d.finish(LIT, () => lettering(d, 'PALAWAN', 0, y + .58, face + .46, 1.23, P.white));
        } else {
          // Narrow, dark glazed louvers between lengths of sun-bleached steel.
          for (let j = 0; j < 5; j++) {
            const w = 15.83 - j * j * .26;
            d.put(plate, P.roofDark, 0, y + .59 + j * .271, face + .08, w, .158, 1);
            d.put(plate, eggshell, 0, y + .65 + j * .271, face + .127, w, .065, 1);
          }
        }
        for (const s of [-1, 1]) {
          const post = s * 6.5;
          d.box(post, 14.33, .59, .66, .73, P.concrete, .32);
          d.box(post, 14.33, .57, .6, .17, enamel, 1.06);
          d.box(post, 14.33, .52, .53, .16, P.galv, y - 2.98);
          d.box(post, 12.04, .18, 4.91, .18, sill, y - 2.84);
          d.box(post, 9.62, .18, .21, y - 2.89, P.steel);
          d.box(s * 2.48, 13.55, .09, .17, .62, P.black, 3.75);
          d.box(s * 3.71, 13.21, 2.31, .42, .096, P.white, 4.07);
          const sign = i ? .465 : .71;
          d.box(s * .142, 10.04, .044, .18, sign, P.white, .97);
          d.box(s * 2.35, 9.97, .12, .19, 3.08, P.galv, .33);
        }
        d.box(0, 13.75, 5.88, .31, .944, enamel, 2.96);
        d.box(2.02, 13.94, 1.63, .126, .935, gold, 2.97);
        d.finish(LIT, () => lettering(d, 'GATE', -.76, 3.16, 13.965, .53, eggshell));
        lettering(d, 'B' + (i + 2), 2.026, 3.18, 14.074, .49, ink);
        d.box(0, 10.01, 4.67, .24, .21, P.steel, 2.74);
        d.box(0, 10.01, .09, .24, 2.42, P.galv, .34);
        // Curbside check-in stand and handrails at each entrance.
        d.box(-4.22, 13.12, 1.76, .79, 1.08, eggshell, .33);
        d.box(-4.22, 13.12, 1.89, .92, .093, sill, 1.4);
        d.box(-4.53, 13.12, .49, .19, .36, ink, 1.48);
        d.put(plate, enamel, -4.22, .93, 13.56, 1.73, .34, 1);
        for (const s of [-1, 1]) {
          d.box(s * 5.2, 16.14, 4.74, .083, .091, P.galv, 1.31);
          d.box(s * 5.2, 16.14, 4.77, .064, .061, sill, .69);
          for (let j = -2; j <= 2; j++) d.box(s * 5.2 + j * 1.16, 16.14, .076, .076, 1.14, P.steel, .22);
        }
      });
    }
  });
}

function balcony(d, u, v, floors, trim, seed) {
  d.in(u, v, 0, () => {
    const l = floors * 8 + 8;
    for (let floor = 0; floor < floors; floor++) {
      const y = 3.65 * floor;
      d.box(0, 8.63, l, .11, .061, trim, y + .44);
      for (let i = 0; i < l / 4; i++) {
        const x = -l / 2 + i * 4 + 2;
        d.finish(GLASS, () => d.put(plate, pane(seed + floor, i), x, y + 1.84, 6.695, 3.26, 1.74, 1));
        d.put(plate, P.galv, x, y + 2.36, 6.785, 3.33, .087, 1);
        for (let j = -2; j <= 2; j++) d.put(plate, eggshell, x + .68 * j, y + .42, 8.62, .06, .87, 1);
        if (hash(seed - i, floor) > .46) {
          d.box(x + .81, 7.11, 1.07, .73, .69, eggshell, y + .31);
          for (let j = 0; j < 4; j++) d.put(plate, sill, x + .81, y + .48 + .11 * j, 7.51, .74, .065, 1);
        }
      }
      if (floor < floors - 1) {
        const side = floor % 2 ? 1 : -1;
        for (let j = 0; j < 17; j++) {
          const x = side * (j - 8) * .36;
          d.box(x, 9.9, .379, 1.69, .109, P.concrete, y + j * .213 + .34);
          if (!(j % 2)) d.box(x, 10.69, .072, .09, .91, P.steel, y + j * .213 + .3);
        }
      }
    }
  });
}

// A stores annex on the right of the yard, with a shaded service
// window, loading shutters, rain gutters and a narrow porch.
function depot(d, luzon, lettering) {
  const trim = luzon ? tone(0x376356) : enamel;
  d.finish(STEEL, () => {
    d.put(plate, P.wall, 92, 3, 4.049, 22.88, 5.91, 1);
    d.put(plate, P.wall, 103.565, 3, -4, 15.87, 5.94, 1, Math.PI / 2);
  });
  d.box(92, 8.127, 24.31, .19, .1, eggshell, 5.71);
  d.box(92, 8.134, 24.19, .18, .13, trim, 5.31);
  d.box(92, 4.339, 23.3, .35, .17, P.galv, 5.95);
  for (const u of [81, 88, 96, 103]) {
    d.put(beam, trim, u, 4.96, 7.57, .17, 1.23, .137, 0, 0, -.78);
    d.box(u, 8.111, .081, .085, 4.38, P.galv, 1.08);
    d.box(u, 8, .51, .49, .31, P.concrete, .08);
    d.box(u, 8, .45, .47, .16, ink, .8);
    d.box(u, 8, .46, .46, .09, ink, 1.08);
    d.box(u, 6.24, .21, 4.14, .16, trim, 5.23);
  }
  for (let i = 0; i < 3; i++) {
    const u = 92 + 23 * (i - 1) / 3;
    if (hash(22, i) < .7) {
      d.finish(SLAT, () => d.put(plate, P.door, u, 2.186, 4.285, 4.57, 4.24, 1));
      for (const y of [1.49, 3.18]) d.box(u, 4.34, 4.58, .087, .086, P.steel, y);
      d.finish(GLASS, () => {
        for (let j = -1; j <= 1; j++) d.put(plate, pane(i, j), u + 1.42 * j, 2.48, 4.367, 1.26, .69, 1);
      });
    } else {
      for (let j = 0; j < 3; j++) {
        d.box(u + .3 * j, 5.17, 2.04, 1.83, .142, P.timber, .13 + .86 * j);
        d.taper(u + .3 * j, 5.17, 1.93, 1.67, .72, j % 2 ? P.earth : P.gravel, .26 + .86 * j, 0, .89, .83);
      }
    }
    d.box(u, 7.73, 1.67, .26, .99, trim, 4.44);
    d.finish(LIT, () => lettering(d, 'D' + (i + 1), u, 4.72, 7.948, .48, P.white));
    d.box(u, 5.38, 1.18, .33, .098, eggshell, 5.27);
    for (const s of [-1, 1]) {
      d.box(u + s * 2.36, 4.32, .14, .35, 4.44, P.roofDark);
      d.box(u + s * 2.61, 5, .19, .19, 1.32, stripe);
      d.box(u + s * 2.61, 5, .22, .22, .23, ink, .8);
      d.plate(u + s * 2.87, 8.99, .127, 8.77, eggshell, .087);
    }
  }
  d.finish(GLASS, () => {
    d.put(plate, pane(99, 2), 106.88, 2.33, 2.655, 5.29, 1.61, 1);
    d.put(plate, pane(11, 12), 110.51, 2.33, -3.89, 8.6, 1.61, 1, Math.PI / 2);
  });
  for (let x = 0; x <= 4; x++) d.box(104.2 + x * 1.33, 2.675, .119, .31, 1.81, eggshell, 1.45);
  for (let z = 0; z <= 7; z++) d.box(110.51, .38 - z * 1.23, .19, .127, 1.81, eggshell, 1.45);
  d.box(106.91, 2.78, 6.84, 1.55, .17, trim, 3.35);
  d.box(110.47, -3.53, 1.51, 11.84, .17, trim, 3.35);
  d.box(106.91, 2.71, 5.75, .73, .14, P.galv, 1.37);
  d.box(110.52, -3.8, .57, 9.13, .14, P.galv, 1.37);
  d.box(106.86, -3.71, 3.23, 2.39, 1.21, P.steel, 4.69);
  d.box(106.86, -3.71, 3.41, 2.47, .12, P.galv, 5.89);
  for (let i = 0; i < 4; i++) d.put(plate, ink, 106.86, 5.03 + .184 * i, -2.436, 2.52, .081, 1);
  // Hip roof standing seams, downpipes and a louvred extraction cap.
  for (let i = -4; i <= 4; i++) {
    d.put(beam, trim, 92 + i * 1.08, 6.914, .24, .089, .092, 8.87, 0, 0, .204);
  }
  for (const x of [80.63, 103.4]) d.box(x, 4.16, .18, .26, 5.99, P.steel);
  d.pole(92, -4, .65, .14, P.roofDark, 8.36);
  d.put(plate, P.dark, 92, 8.107, -3.4, .82, .26, 1);
  baggageTrain(d, 92, 15.7, .25, trim);
  if (!luzon) baggageTrain(d, -62, 22, 2.92, P.door);
}
