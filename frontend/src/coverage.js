import * as THREE from 'three';
import { positionAt } from './timeline.js';
import { reachOf } from './sensors.js';

// The ground a collector can image from where it is: a satellite's access circle at its minimum
// elevation, an aircraft's sensor reach on the profile it is flying.
export function rangeFor(asset, world) {
  if (asset.kind === 'satellite') {
    const e = (world?.meta?.rules?.satellite_min_elevation?.[asset.sensor] ?? 25) * Math.PI / 180, h = asset.route?.[0]?.alt || 550;
    return 6371.0088 * (Math.acos(6371.0088 / (6371.0088 + h) * Math.cos(e)) - e);
  }
  if (!asset.profiles) return 0;
  const p = asset.profiles[asset.profileAt?.(0) || Object.keys(asset.profiles)[0]];
  return reachOf(p);
}
const isParked = (asset, t) => !!asset.groundAt?.(t);
const isReturning = () => false;
const interruptionsAtTime = (world, t) => new Set((world.assets || []).filter(a => a.lostAt != null && t >= a.lostAt).map(a => a.id));

// Coverage is a chart annotation in the same 2D layer as the route labels.
// Construct the great-circle rim in Earth coordinates so it crosses the
// antimeridian and clips at the limb in exactly the same way as the trails.
export function createCoverage(scene, assets, geodeticPosition) {
  const rings = assets.filter(a => a.side === 'blue' && a.route?.length && rangeFor(a) > 0).map(asset => {
    const points = new THREE.BufferAttribute(new Float32Array(97 * 3), 3);
    const ring = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', points),
      new THREE.LineBasicMaterial({color:0x61d6ff, transparent:true, opacity:.38}));
    scene.add(ring);
    return {asset, ring, points};
  });
  const centre = new THREE.Vector3(), east = new THREE.Vector3(), north = new THREE.Vector3(), p = new THREE.Vector3();
  return function update(t, enabled, tracks, world) {
    scene.visible = enabled;
    if (!enabled) return;
    const missing = interruptionsAtTime(world, t);
    for (const entry of rings) {
      const {ring, points} = entry;
      const asset = tracks.get(entry.asset.id)?.asset ?? entry.asset;
      ring.visible = !isParked(asset,t) && !isReturning(asset,t) && !missing.has(asset.id);
      if (!ring.visible) continue;
      const {lat,lon} = positionAt(asset.route,t);
      const profile = asset.profiles?.[asset.profileAt?.(t)];
      const arc = (profile ? reachOf(profile) : rangeFor(asset,world)) / 6371.0088;
      geodeticPosition(lat,lon,2,centre);
      const radius = centre.length() * Math.sin(arc);
      geodeticPosition(0,lon+90,0,east).setLength(radius);
      north.crossVectors(centre,east).setLength(radius);
      centre.multiplyScalar(Math.cos(arc));
      for (let i=0; i<points.count; i++) {
        const theta = i * 2*Math.PI / (points.count-1);
        p.copy(centre).addScaledVector(east,Math.cos(theta)).addScaledVector(north,Math.sin(theta));
        points.setXYZ(i,p.x,p.y,p.z);
      }
    }
  };
}
