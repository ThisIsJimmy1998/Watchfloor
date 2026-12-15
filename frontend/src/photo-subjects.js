import {redFlight} from './red-fleet.js';
import {vesselClass} from './vessel-class.js';

// Reorder only the frames already available to this camera. An assignment
// neither grants visibility nor changes what a satellite sees on its pass.
export function photoSubjects(world, visible, flight) {
  if (!flight?.arrived || visible.size < 2) return visible;
  const pir = world.pirs?.find(p => p.id === flight.pirId);
  const requested = new Set(pir?.assets);
  if (flight.subject) requested.add(flight.subject);
  const byID = new Map(world.assets.map(a => [a.id, a]));
  const service = new Set(['survey', 'support', 'research', 'rescue', 'onyx', 'ember', 'kestrel', 'morrow']);
  const rows = [];
  const repeats = new Map();
  for (const [id, frame] of visible) {
    const asset = byID.get(id);
    const type = asset && (redFlight(asset) || vesselClass(asset));
    // A freighter required for a cargo story still gets its turn. In an
    // unrelated scene, prefer the Red fleet over passing commercial traffic.
    const rank = id === flight.subject ? 0 : (requested.has(id) ? 1 : 3) + (service.has(type) ? 0 : 1);
    const group = rank + '/' + (type || asset?.kind);
    const seen = repeats.get(group) || 0;
    repeats.set(group, seen+1);
    rows.push({id,frame,rank,seen});
  }
  // Keep the input clarity order for ties. Cycle once through each silhouette
  // in a group before repeating a type, without losing any contacts.
  rows.sort((a,b)=>a.rank-b.rank || a.seen-b.seen);
  return new Map(rows.map(({id,frame})=>[id,frame]));
}
