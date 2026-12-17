// Painted activity is evaluated when a sensor draws a picture. Never add
// individual road users to the world clock or the player's saved log.
// Distances, radii and pixel sizes are ground metres throughout.
const RAD = Math.PI / 180;
const LIMIT = 4;  // a typical car has become a single sample
const within = (a,x,z,r) => (x-a.x)**2+(z-a.z)**2 <= (a.radius+r)**2;

export function planObservation(spot,pixel) {
  if (!(pixel > 0 && pixel <= LIMIT)) return null;
  return {x:spot.x,z:spot.z,radius:spot.radius+20,pixel,eye:null};
}

// A shallow sight can include a nearby apron and a distant point on a
// hillside. Use two small windows, not a disc spanning the whole valley.
export function gazeObservation(free,at,aim,pixel,run,width,height) {
  const sample = Math.max(free.ifov || 0,free.fov*RAD/width);
  const altitude = Math.max(.6,free.agl ?? free.alt);
  const forward = free.yaw*RAD;
  const edge = Math.min(Math.PI*.499,Math.atan(Math.tan(free.fov*RAD*.5)*height/width));
  const pitch = free.pitch * RAD;
  if (pitch-edge>.025) return null;
  const ground = altitude*sample;
  const shallow = -pitch < edge+.22;
  const seeNear = shallow && ground < LIMIT && altitude < 2500;
  const near = seeNear ? {x:at.x,z:at.z,pixel:Math.max(ground,Math.min(300*sample,.65)),
    radius:Math.min(3300,LIMIT/sample)} : null;
  // The free camera measures range to the sea-level plane. A close look
  // down at an elevated apron can nearly double that distance. Keep the
  // actual aim and crop, but estimate its sample on the aircraft's ground.
  const slant = Math.hypot(altitude,at.x-aim.x,at.z-aim.z);
  const adjust = !shallow && free.agl!=null && free.alt>altitude+1;
  const scale = adjust ? slant/Math.hypot(free.alt,at.x-aim.x,at.z-aim.z) : 1;
  const farPixel = Math.max(pixel*scale,slant*sample);
  const far = farPixel<=LIMIT && pitch<=edge;
  if (!far && !near) return null;
  const result = far ? {x:aim.x,z:aim.z,pixel:farPixel,radius:Math.min(6700,run*1.42+38),eye:near}
    : {...near,eye:null};
  // A view down has no blind arc on the ground. In a grazing view reject
  // streets behind the lens even if they are close to the aircraft.
  if (shallow) {
    const dx = Math.sin(forward), dz = -Math.cos(forward);
    const slope = Math.tan(Math.min(1.54,free.fov*RAD*.5+.018))/Math.max(.38,Math.cos(pitch));
    result.cone = {x:at.x,z:at.z,dx,dz,slope,pad:altitude*Math.max(0,-Math.sin(pitch)),
      alt:free.alt,sample};
  } else result.lens = {x:at.x,z:at.z,alt:free.alt,sample};
  return result;
}

// A steep photograph has no forward rejection cone, but its details
// still project according to their individual height beneath the lens.
export function observerLens(view) {
  const lens = view?.cone || view?.lens;
  return lens?.sample && lens.alt!=null ? lens : null;
}

// Keep the local-scene test cheap even when several large neighbours
// stand in the world for a single picture. The optional size argument
// covers actors grouped into a short strip of road, or a whole block.
export function inSight(view,x,z,size=0,limit=LIMIT) {
  if (!view) return false;
  if (!(view.pixel<=limit && within(view,x,z,size)) &&
      !(view.eye && view.eye.pixel<=limit && within(view.eye,x,z,size))) return false;
  if (!view.cone) return true;
  const c=view.cone, u=x-c.x,v=z-c.z;
  const along=u*c.dx+v*c.dz+c.pad;
  return along>=-size && Math.abs(u*c.dz-v*c.dx)<=Math.max(0,along)*c.slope+size*(1+c.slope);
}

export function localObservation(view,x,z,extent) {
  if (!view || !inSight(view,x,z,Math.max(180,extent || 0))) return null;
  const offset = p=>({...p,x:p.x-x,z:p.z-z});
  const local = {...offset(view),eye:view.eye ? offset(view.eye):null,cone:view.cone ? offset(view.cone):null};
  if (view.lens) local.lens=offset(view.lens);
  return local;
}
