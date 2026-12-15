import {cameraName, cameraSources} from './camera-roster.js';

const limit = 200;
const histories = new Map();
const keyFor = ({id, seed, epoch}) => 'watchfloor.assessments.v1.' + JSON.stringify([id, seed, epoch]);

function assessment(row) {
  if (!row || !Number.isFinite(row.t) || row.t < 0 || typeof row.correct !== 'boolean') return null;
  const {alias, source, t, correct, answer, expected, cue, mode, quality} = row;
  if (![alias, source, answer, expected, cue].every(s => typeof s === 'string')) return null;
  const entry = {alias, source, t, correct, answer, expected, cue};
  if (typeof row.sourceId==='string' && row.sourceId) entry.sourceId=row.sourceId;
  if (row.photoRules === 2) entry.photoRules = 2;
  if (typeof row.pirId === 'string' && row.pirId) entry.pirId = row.pirId;
  if (typeof mode === 'string') entry.mode = mode;
  if (Number.isFinite(quality) && quality >= 0 && quality <= 1) entry.quality = quality;
  return entry;
}

function history(key) {
  if (histories.has(key)) return histories.get(key);
  let saved;
  try {
    saved = JSON.parse(globalThis.localStorage.getItem(key));
  } catch {
    // Storage may be blocked or contain invalid JSON.
  }
  const unique = new Map();
  if (Array.isArray(saved)) {
    for (const item of saved) {
      const row = assessment(item);
      if (row) unique.set(JSON.stringify(row), row);
    }
  }
  const rows = [...unique.values()].sort((a, b) => b.t - a.t).slice(0, limit);
  histories.set(key, rows);
  return rows;
}

export function saveAssessment(world, row) {
  const entry = assessment(row);
  if (!entry) return;
  // Only pre-migration records can use an assignment's retired subject list.
  // Stamp satellite photographs too, since they can support several requests.
  if (world.pirs?.some(pir => pir.originalPhotoAssets)) entry.photoRules = 2;
  const key = keyFor(world);
  const rows = history(key);
  const fields = Object.keys(entry);
  if (rows.some(previous => fields.length === Object.keys(previous).length &&
      fields.every(field => previous[field] === entry[field]))) return;
  const index = rows.findIndex(previous => previous.t <= entry.t);
  rows.splice(index < 0 ? rows.length : index, 0, entry);
  if (rows.length > limit) {
    // An incorrect replay attempt must not erase a previous match.
    const miss = rows.findLastIndex(row => !row.correct || row.answer !== row.expected);
    if (miss === -1) rows.pop();
    else rows.splice(miss, 1);
  }
  try {
    globalThis.localStorage.setItem(key, JSON.stringify(rows));
  } catch {
    // Keep the in-memory history if writes are blocked or the quota is full.
  }
}

export function assessmentsAt(world, t) {
  return history(keyFor(world)).filter(row => row.t <= t).map(row => ({...row}));
}

// A retired choice could be a distractor on a still-current subject. Check
// the whole response, including the selected feature embedded in the cue.
const earlierArt = /\b(?:onyx|ember|kestrel|morrow|sirocco|stratus|paint(?:ed|s|work|ing)?|emblems?|insignias?|diamonds?|ring and cross|chevrons?|badges?)\b/i;

// Presentation only. The original answer pairs still distinguish album entries.
export function presentAssessment(row) {
  if (![row.answer, row.expected, row.cue].some(text => earlierArt.test(text))) return {...row};
  return {...row, earlierArtwork:true, answer:'', expected:'Earlier artwork', cue:''};
}

// Keep archived keys intact for photo evidence. Only playable cameras count
// toward album points or appear in the watch review.
export function displayAssessmentsAt(world, t) {
  const sources = cameraSources(world);
  return assessmentsAt(world, t).filter(row => sources.has(row.source) && (!row.sourceId || sources.get(row.source).id===row.sourceId))
    .map(row => ({...row, source: cameraName(sources.get(row.source))}));
}
