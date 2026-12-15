// Stable across a replay and shared by the 3D models, live camera and photo desk.
export function vesselClass(asset) {
  if (!asset.id?.startsWith('R-') || (asset.kind && !['ship','transport','logistics'].includes(asset.kind))) return null;
  switch (asset.id) {
    case 'R-SURF-01':
    case 'R-SURF-05':
      return 'onyx';
    case 'R-SOUTH-01':
    case 'R-SOUTH-04':
      return 'ember';
    case 'R-SURF-03':
      return 'rescue';
    case 'R-SURF-04':
    case 'R-SOUTH-03':
    case 'R-SURF-06':
      return 'research';
    default:
      return {SURF:'survey', SOUTH:'support', LOG:'transfer', CARGO:'container'}[asset.id.split('-')[1]] ?? null;
  }
}
