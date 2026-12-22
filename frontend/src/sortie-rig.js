// The exercise gives the position of the aircraft at pavement level.
// Keep that track and rotate the model about the main tyre contacts.
import * as THREE from 'three';
import {sortieParts} from './target-vehicles.js';
import {sortieAttitude} from './sortie-attitude.js';
import {propellerBlur} from './aircraft-finish.js';

const rad=Math.PI/180, smooth=THREE.MathUtils.smoothstep;
const pivot=new THREE.Vector3(), rotation=new THREE.Euler(), shift=new THREE.Vector3();

// All parts, even the native ones, retain the parked model's origin.
// The small inboard travel seats the retracted wheels inside the belly.
function fold(matrix,part,jet,closed,native=false) {
  const side=part.startsWith('port') ? -1 : 1;
  const door=part.endsWith('_door');
  const amount=door ? smooth(closed,.60,1) : smooth(closed,0,.86);
  if (!amount) return matrix.identity();
  if (part==='nose_door') {
    // The Blender hatch hinges on the port side. The browser model's
    // narrow cover hinges on the other side of the fork.
    if (native) {
      pivot.set(4.903,1.827,-.227);
      rotation.set(-110.94*rad*amount,0,0);
    } else {
      pivot.set(5.838,1.918,.346);
      rotation.set(115.25*rad*amount,0,0);
    }
    shift.set(0,.23,0);
  } else if (door) {
    pivot.set(-.667,2.535,side*2.305);
    rotation.set(side*107.12*rad*amount,0,0);
    shift.set(0,.10,-side*.22);
  } else if (part==='nose') {
    if (jet) pivot.set(5.45,2.1,0);
    else pivot.set(3.55,1.3,0);
    rotation.set(0,0,-89*rad*amount);
    shift.set(0,jet ? .34 : .33,0);
  } else if (jet) {
    pivot.set(-.55,2.38,side*2.02);
    rotation.set(side*90*rad*amount,side*40*rad*amount,0,'YXZ');
    shift.set(-.05,.14,-side*.20);
  } else {
    // The splayed UAV legs first tuck in, then sweep aft.
    pivot.set(-.6,1.4,side*.45);
    rotation.set(side*42.65*rad*amount,0,-88*rad*amount,'ZXY');
    shift.set(0,.27,-side*.24);
  }
  matrix.makeRotationFromEuler(rotation);
  shift.multiplyScalar(smooth(amount,0,.92)).add(pivot);
  return matrix.setPosition(shift.sub(pivot.applyMatrix4(matrix)));
}

// A sun projection on the sea below the flight. Use the pitched and
// banked aircraft, including just the parts still outside its wheel bays.
function silhouette(plane,shadow,sun,seaY) {
  shadow.visible=plane.position.y>3 && sun.y>.06;
  if (!shadow.visible) return;
  const x=sun.x/sun.y, z=sun.z/sun.y;
  shadow.geometry=plane.geometry;
  shadow.matrixAutoUpdate=false;
  shadow.matrix.set(1,-x,0,x*seaY, 0,.001,0,seaY-.001*plane.position.y,
    0,-z,1,z*seaY, 0,0,0,1).multiply(plane.matrix);
  shadow.matrixWorldNeedsUpdate=true;
}

export const sortiePropeller=()=>propellerBlur(3,1.15,{sar:.5,ir:.5,tip:.9});

// Integrate a smooth start and stop against watch time. A whole number
// of blade passages leaves the prop in exactly the parked orientation.
// Both meshes use the same hub. The authored blades are already clocked
// half a radian and have coordinates relative to the aircraft.
function pusher(plane,geometry) {
  const blades=new THREE.Mesh(geometry,plane.material);
  blades.name='prop';
  blades.castShadow=blades.receiveShadow=true;
  blades.matrixAutoUpdate=false;
  const blur=sortiePropeller();
  blur.position.set(-5.21,1.78,0);
  for (const m of [blades,blur]) {
    m.userData.sortiePart=true;
    plane.add(m);
  }
  return (flight,sortie,t)=>{
    blades.userData.flight=blur.userData.flight=flight;
    if (!flight) {
      blades.visible=blur.visible=false;
      return;
    }
    const ramp=4, period=2*Math.PI;
    const duration=sortie.in-sortie.taxi, span=duration-ramp;
    const speed=Math.round(span*41/period)*period/span;
    const elapsed=t-sortie.taxi, left=sortie.in-t;
    const edge=Math.min(elapsed,left);
    const u=edge/ramp;
    const run=edge<ramp ? ramp*u**3*(1-.5*u) : edge-ramp*.5;
    const angle=((elapsed<=left ? run : span-run)*speed)%period;
    blur.visible=edge>=1.2;
    blades.visible=!blur.visible;
    if (blur.visible) {
      blur.rotation.x=angle+.5;
      blur.updateMatrix();
    } else {
      pivot.copy(blur.position);
      blades.matrix.makeRotationX(angle);
      blades.matrix.setPosition(shift.copy(blur.position).sub(pivot.applyMatrix4(blades.matrix)));
      blades.matrixWorldNeedsUpdate=true;
    }
  };
}

export function sortieRig(plane,shadow,kind,seaY) {
  const jet=kind==='fighter', parked=plane.geometry;
  let split, hinges, spin;
  function assemble() {
    split=sortieParts(kind);
    hinges=[];
    for (const [name,geometry] of Object.entries(split)) {
      if (name==='body' || name==='prop') continue;
      const part=new THREE.Mesh(geometry,plane.material);
      part.name=name;
      part.castShadow=part.receiveShadow=true;
      part.matrixAutoUpdate=false;
      part.userData.sortiePart=true;
      if (jet) part.userData.unrealAsset='dragon_'+name;
      if (name==='nose_door') part.userData.nativePose=new THREE.Matrix4();
      plane.add(part);
      const flat=new THREE.Mesh(geometry,shadow.material);
      flat.matrixAutoUpdate=false;
      flat.renderOrder=shadow.renderOrder;
      shadow.add(flat);
      hinges.push({part,flat});
    }
    if (!jet) spin=pusher(plane,split.prop);
  }
  return (a,spot,sortie,t,yaw,sun)=>{
    const {pitch,bank,gear}=sortieAttitude(a,spot,sortie,t);
    const moving=jet ? ['air','roll','landing'].includes(a.phase) : a.phase!=='parked';
    if (moving && !hinges) assemble();
    plane.geometry=moving ? split.body : parked;
    if (jet) plane.userData.unrealAsset=moving ? 'dragon_body' : 'dragon';
    plane.userData.flight=a.phase==='parked' ? null : a;
    plane.userData.articulated=moving;
    spin?.(plane.userData.flight,sortie,t);
    // Lift the origin by the displacement of the axle, keeping a round
    // tyre on the runway as the nose rises and returns to the surface.
    const main=jet ? .9 : .7, radius=jet ? .52 : .26;
    const rise=gear*(main*Math.sin(pitch)+radius*(1-Math.cos(pitch)));
    plane.position.set(a.u,a.y+rise,a.v);
    plane.rotation.set(bank,yaw,pitch,'YZX');
    plane.updateMatrix();
    silhouette(plane,shadow,sun,seaY);
    if (!hinges) return;
    for (const {part,flat} of hinges) {
      part.visible=moving && gear>0;
      flat.visible=part.visible;
      part.userData.flight=plane.userData.flight;
      if (!part.visible) continue;
      fold(part.matrix,part.name,jet,1-gear);
      if (part.userData.nativePose) fold(part.userData.nativePose,part.name,jet,1-gear,true);
      part.matrixWorldNeedsUpdate=true;
      flat.matrix.copy(part.matrix);
      flat.matrixWorldNeedsUpdate=true;
    }
  };
}
