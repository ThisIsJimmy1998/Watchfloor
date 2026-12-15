import * as THREE from 'three';
import {createSkyPair} from './flyby.js';
import {disruptions} from './interruptions.js';

// Pure story time. No state to undo when the playhead moves backwards.
// Two independently paced views of one story cue. The chart gives the
// player time to act, while the narrow view sees only the last instant.
const lead = 120;
export function passWindow(world, sourceId, t) {
  if (!Number.isFinite(t)) return null;
  const event = disruptions(world).find(e => e.kind === 'camera_pause' &&
    (!sourceId || e.asset === sourceId) && (e.setting === 'coast' || e.setting === 'offshore') &&
    t >= Math.max(e.start??0,e.t-lead) && t < e.t);
  return event ? {event, secondsLeft:event.t-t} : null;
}
export function skyPassAt(world, sourceId, t) {
  const cue = sourceId && passWindow(world, sourceId, t);
  return cue && cue.secondsLeft <= 1 && cue.secondsLeft > .1
    ? (1 - cue.secondsLeft) / .9 : null;
}
// Flat, unmarked counterparts of the red globe pins, nose along +X.
// Keep the old bounds and spacing in world units so zoom only changes projection.
function chartPair() {
  const side = [[.53,.057],[.29,.085],[-.155,.43],[-.232,.43],[-.19,.126],[-.5,.198]];
  const outline = [[.64,0], ...side, [-.383,0], ...side.slice().reverse().map(([x,z])=>[x,-z])];
  const shape = new THREE.BufferGeometry().setFromPoints(outline.map(([x,z])=>new THREE.Vector3(x,0,z)));
  const contour = outline.map(([x,z])=>new THREE.Vector2(x,z));
  shape.setIndex(THREE.ShapeUtils.triangulateShape(contour, []).flat());
  const pair = new THREE.Group();
  for (const color of [0xff7055, 0xff9272]) {
    pair.add(new THREE.Mesh(shape, new THREE.MeshBasicMaterial({
      color, side:THREE.DoubleSide, toneMapped:false
    })));
  }
  return pair;
}

export function createMapPass(scene) {
  let pair;
  const up=new THREE.Vector3(), across=new THREE.Vector3(), down=new THREE.Vector3();
  const basis=new THREE.Matrix4(), middle=new THREE.Vector3();
  const normal=new THREE.Vector3(), along=new THREE.Vector3(), wing=new THREE.Vector3();
  return (anchor, cue, range) => {
    if (!anchor || !cue || range < 3.5) {
      if (pair) pair.visible=false;
      return null;
    }
    if (!pair) {
      pair=chartPair();
      pair.name='Approach on the globe';
      scene.add(pair);
    }
    pair.visible=true;
    const s=cue.secondsLeft;
    const size=.68;
    const path=2.25*Math.sqrt(s)+.049*s;
    up.copy(anchor).normalize();
    across.set(up.z,0,-up.x).normalize();
    down.crossVectors(across,up);
    middle.set(0,0,0);
    for (const [i, mesh] of pair.children.entries()) {
      const shift=(i-.5)*size;
      mesh.position.copy(anchor).addScaledVector(across,-path-1.55*shift)
        .addScaledVector(down,.39*path+2.15*shift+.77*Math.sin(path*.22))
        .setLength(anchor.length()+.44*size);
      normal.copy(mesh.position).normalize();
      along.copy(across).projectOnPlane(normal).normalize();
      wing.crossVectors(along,normal);
      mesh.quaternion.setFromRotationMatrix(basis.makeBasis(along,normal,wing));
      mesh.rotateY(.38+.15*Math.cos(path*.22));
      mesh.scale.setScalar(size);
      middle.add(mesh.position);
    }
    return middle.multiplyScalar(.5);
  };
}

// The Earth camera can be over any hemisphere. Use the local vertical for
// reflected sky light and let the direct light disappear below the horizon.
export function createTransitLight(scene) {
  const key = new THREE.DirectionalLight(0xfff5e3,2.8);
  const fill = new THREE.HemisphereLight(0xe1efff,0x6c889f,1.6);
  const amber = new THREE.Color(0xff995e);
  const twilight = new THREE.Color(0x8daed3);
  scene.add(key,fill);
  return (camera,sun) => {
    fill.position.copy(camera.position).normalize();
    key.position.copy(sun).normalize();
    const elevation = key.position.dot(fill.position);
    const day = THREE.MathUtils.smoothstep(elevation,-.095,.15);
    const warm = 1 - THREE.MathUtils.smoothstep(elevation,.012,.32);
    key.color.setHex(0xfff5e3).lerp(amber,.82*warm);
    key.intensity = 2.8 * THREE.MathUtils.smoothstep(elevation,-.015,.16);
    fill.color.setHex(0xe1efff).lerp(twilight,1-day);
    fill.intensity = .15 + 1.45*day;
  };
}

// The shaded 3D artwork is exclusive to the live viewfinder.
export function createSkyStage(scene) {
  let pair;
  return (camera, phase, depth) => {
    if (phase == null || !Number.isFinite(phase) || phase < 0 || phase >= 1) {
      if (pair) pair.visible = false;
      return;
    }
    if (!pair) {
      pair = createSkyPair();
      pair.name = 'Silver and graphite';
      scene.add(pair);
    }
    pair.visible = true;
    camera.getWorldPosition(pair.position);
    camera.getWorldQuaternion(pair.quaternion);
    pair.translateZ(-depth);
    // Allow the foreground to grow in the lens without cropping both
    // subjects out of the entire crossing at the long end of the zoom.
    const zoom = Math.max(1,camera.zoom);
    const frame = depth * Math.tan(THREE.MathUtils.degToRad(camera.getEffectiveFOV()/2));
    const close = 1 - 1/zoom;
    pair.scale.setScalar(frame * (1 + .64*close));
    for (const [i, mesh] of pair.children.entries()) {
      const u = phase - i * .112;
      const a = u - .452;
      const bank = Math.exp(-19 * a*a);
      // Ease out of the distant haze, roll into the light and leave frame.
      const x = a * (5.9 + 7 * a*a + 140 * a**4);
      mesh.position.set(x * 1.47, .29 - .57 * i + a * .83, .27 - 3.05*a*a - .1*i);
      mesh.scale.setScalar(.22 * (1 + .19*close));
      mesh.rotation.set(.57 + (.57 - .31*i) * bank, Math.atan(2.6*a), .13 + .14*a, 'ZYX');
    }
  };
}
