// A floating fish pen in metres. The dark rings are separate buoyant
// tubes. Their support saddles also carry the grating and its rail.
import {compactKit} from './coastal-batches.js';
import * as THREE from 'three';
import {C, look, M, tone} from './target-core.js';
import {painted, shade, yard} from './target-shipyard.js';
import {deckLight} from './hull-finish.js';

const tau = Math.PI * 2;
const pipe = tone(C.black, .45, .5), walk = painted(0x687176, pipe);
const net = tone(0x1f4a52, .05, .12);
const rail = tone(0x9ca3a8, .5, .5), plastic = tone(C.yellow, .6, .5);
const point = (a, r, y) => [r * Math.cos(a), y, r * Math.sin(a)];

function collars(m) {
  const clamp = painted(0x313940, pipe), ring = painted(0x3a4447, pipe);
  const base = painted(0x475763, rail), zinc = shade(rail, 1.23);
  const torus = (r, tube, height, radial, paint) => {
    const g = new THREE.TorusGeometry(r, tube, radial, 96);
    m.kit.part(g.rotateX(Math.PI / 2).translate(0, height, 0), paint);
    g.dispose();
  };
  torus(13.58, .39, .31, 8, pipe);
  torus(12.6, .36, .30, 8, painted(0x1b2326, pipe));
  torus(13.6, .05, 1.6, 6, rail);

  // The steel band follows the exposed half of the hose without a
  // full ring underneath the water. Each band sits under a stanchion.
  function strap(a, r, y, radius) {
    const p = (i, side) => {
      const b = i * Math.PI / 8;
      return point(a + side * .0095, r + Math.cos(b) * radius, y + Math.sin(b) * radius);
    };
    for (let j = 0; j < 8; j++) {
      m.face(clamp, [p(j,-1),p(j+1,-1),p(j+1,1),p(j,1)], point(a,r,y));
    }
  }

  m.ring(0,0,12.55,13.63,ring,.702,96);
  for (let i = 0; i < 24; i++) {
    const a = i * tau / 24, [x,,z] = point(a,13.6,0);
    strap(a,13.58,.31,.42);
    strap(a,12.6,.30,.39);
    m.box(x,z,.27,.23,.157,base,.657,-a);
    m.post(x,z,.054,.912,rail,.711,6);
    m.post(x,z,.081,.089,zinc,1.561,6);
    const k = (i + 1) * tau / 24;
    const middle = point((a + k)/2,13.575,1.044);
    m.tube(point(a,13.6,1.135),middle,.033,rail,4);
    m.tube(middle,point(k,13.6,1.135),.033,rail,4);
    if (i % 3 === 1) {
      const [sx,,sz] = point(a,13.675,0);
      m.box(sx,sz,.14,.28,.2,painted(0xc28f39,rail),.805,-a);
    }
    // Slats separated by gaps with a dark subframe under them.
    for (let j = 0; j < 13; j++) {
      const t = a + (j + .5) * tau / (24 * 13), [ux,,uz] = point(t,13.073,0);
      const paint = shade(walk,.81 + .21 * Math.cos(17.11*i + 23.89*j));
      m.plate(ux,uz,1.014,.219,paint,.724,-t);
    }
    const [bx,,bz] = point(a,13.013,0);
    m.box(bx,bz,1.31,.138,.12,clamp,.626,-a);
  }
}

function feedDrum(m) {
  const rim = shade(plastic,.54), lid = painted(0xf4c66a, plastic), line = painted(0x967434, net);
  m.post(0,0,.635,1.017,plastic,0,28);
  for (const h of [.146,.875]) m.post(0,0,.7,.111,rim,h,28);
  m.post(0,0,.695,.133,plastic,.989,28,.552);
  m.post(0,0,.327,.075,lid,1.122,18);
  m.disc(0,0,.241,rim,1.2,18);
  for (const s of [-1,1]) m.box(.648*s,0,.103,.34,.373,rim,.342);

  // Lashings from every third saddle to the central float. The middle
  // of each line sags close to the mesh and drifts a little with it.
  for (let i = 1; i < 24; i += 3) {
    const a = i * tau / 24, slack = .289 + .046 * Math.cos(3.14*i);
    const p = t => {
      const angle = a + .041 * Math.sin(5*t + .3*i) * Math.sin(Math.PI*t);
      return point(angle,.62 + 11.96*t,.41 + .21*t - slack * 4*t*(1-t));
    };
    for (let j = 0; j < 5; j++) m.tube(p(j/5),p((j+1)/5),.037,line,4);
  }
}

let pen;
export function penGeometry() {
  if (!pen) {
    const m = yard();
    collars(m);
    feedDrum(m);
    pen = compactKit(deckLight(m.geometry(), 28, 28));
  }
  return pen;
}

// A net suspended just inside the rings. In the middle of each panel
// the coarse mesh dips into the water. Keep the fine weave in the shader
// so a row of ten pens only needs the two low-cost draws per pen.
let netShape;
function netting() {
  if (!netShape) {
    const g = new THREE.RingGeometry(.02, 1, 72, 7), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), r = Math.hypot(x,y);
      const slack = Math.sin(Math.PI*r);
      const hem = .177 * r*r*r;
      p.setZ(i, hem + slack * (.014*Math.cos(8*Math.atan2(y,x)) - .067));
    }
    g.computeVertexNormals();
    g.userData.shared = true;
    netShape = g;
  }
  return netShape;
}

function netPaint() {
  const m = M(net.color, net.sar, net.ir, {transparent: true, opacity: .6, depthWrite: false, name: 'aquaculture net'});
  if (m.userData.weave) return m;
  m.userData.weave = true;
  m.onBeforeCompile = shader => {
    shader.uniforms.wfSensor = look.sensor;
    const vary = 'varying vec2 wfNet;\n';
    shader.vertexShader = vary + shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nwfNet = position.xy;');
    shader.fragmentShader = vary + 'uniform float wfSensor;\n' + shader.fragmentShader.replace('#include <color_fragment>', `
      #include <color_fragment>
      if (wfSensor < .5) {
        vec2 u = wfNet;
        float r = length(u);
        u += vec2(.006,.01) * sin(13. * u.yx + u.xy) * (1. - r);
        vec2 diagonal = vec2(u.x + u.y, u.x - u.y) * 46.;
        vec2 grad = max(fwidth(diagonal), vec2(.003));
        vec2 d = abs(fract(diagonal + .5) - .5);
        vec2 weave = 1. - smoothstep(.061 - .48 * grad, .061 + .48 * grad, d);
        float fine = 1. - smoothstep(.24, .68, max(grad.x,grad.y));
        float thread = fine * (max(weave.x,weave.y) - .23);
        float border = smoothstep(.91, .99, r);
        float fold = .5 + .5 * cos(34. * r - u.x * 4. + 1.3 * sin(17. * u.y));
        diffuseColor.rgb *= vec3(.74,.98,.87) * (.97 + .12 * fold - .32 * thread);
        diffuseColor.a *= .921 + .13 * fold + .54 * thread + .14 * border;
      }`);
  };
  m.customProgramCacheKey = () => 'wf-fish-net';
  return m;
}

export function netOfPen() {
  const net = new THREE.Mesh(netting(), netPaint());
  net.rotation.x = -Math.PI / 2;
  net.scale.set(12.4,12.4,1);
  net.position.y = .12;
  return net;
}
