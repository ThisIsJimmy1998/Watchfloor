import {rosterSensor} from './camera-roster.js';
export {rosterSensor};

// A newly opened camera has exactly one game filter. Saved frames keep
// their original labels, including filters from earlier releases.
export function modesFor(asset) {
  const mode = rosterSensor(asset);
  return mode ? [mode] : [];
}

// The two monochrome labels share the same illustrated finish.
export function renderMode(mode) {
  return mode === 'RADAR' ? 'SAR' : mode;
}

export function filterLabel(mode) {
  if (mode === 'EO') return 'EO (color)';
  if (renderMode(mode) === 'SAR') return mode + ' (monochrome)';
  return mode;
}

// Older photo briefs call their monochrome option SAR. Preserve an
// explicit RADAR-only brief and any non-photo rules as written.
export function acceptsMode(accepted, mode) {
  return Array.isArray(accepted) &&
    (accepted.includes(mode) || (mode === 'RADAR' && accepted.includes('SAR')));
}
