import {cameraName, cameraSources} from './camera-roster.js';
import {assessmentsAt, presentAssessment} from './assessments.js';
import {aliasFor} from './visibility.js';
import {flightStatus, isParked, isReturning} from './autopilot.js';
import {clockText} from './timeline.js';

import {acceptsMode} from './photo-modes.js';
const defaults = {EO: ['EO'], SAR: ['EO', 'SAR'], RF: ['RF']};
const filters = {EO: 'EO (color)', SAR: 'SAR or RADAR (monochrome)', RADAR:'RADAR (monochrome)'};

function indexFor(world) {
  const assets = world.assets || [];
  const contacts = new Map(assets.filter(a => a.side === 'red' && a.fictional !== false)
    .map(a => [aliasFor(world, a.id), a.id]));
  const cameras = cameraSources(world);
  const pirs = new Map((world.pirs || []).map(p => [p.id, p]));
  return {contacts, cameras, pirs};
}

// An exposure and a retask can happen at the same paused instant. Only
// older saves without a shutter-time assignment need the flight history.
function assignment(world, camera, row) {
  if (!camera || camera.kind === 'satellite') return null;
  if (row.pirId) return row.pirId;
  return camera.launchAt === undefined ? null : flightStatus(world, camera.id, row.t)?.pirId ?? null;
}

const utc = value => clockText(value).slice(0,5);
const windowLabel = ([start,end]) => utc(start)+'–'+utc(end);

function chapterFor(pir, t) {
  return pir.evidence_requirements?.windows?.findIndex(([start,end]) => t >= start && t < end);
}

// A null result means the photo qualifies. The same checks drive both
// player feedback and the ledger, including each comparison window.
function rejection(pir, camera, contact, row, archived=false) {
  if (!pir) return 'This assignment is no longer available.';
  if (row.sourceId && camera?.id!==row.sourceId) return 'The camera and the saved photo source do not match.';
  const {t, mode, quality} = row;
  if (isReturning(camera,t)) return 'This photo was taken after the pass ended.';
  if (isParked(camera,t)) return 'The camera was parked when this photo was taken.';
  if (!row.correct || !row.answer || row.answer !== row.expected) return 'Match both the subject and its feature.';
  // Some existing albums predate the narrower ship assignments. Only
  // previously saved, unversioned observations can retain that old credit.
  const legacy = archived && row.photoRules == null && pir.originalPhotoAssets?.includes(contact);
  if (!contact || !(pir.assets?.includes(contact) || legacy)) return 'This subject does not match the assignment.';
  if (!Number.isFinite(t) || t < (pir.issued ?? 0) || t >= pir.deadline)
    return 'This photo was taken outside the assignment period.';
  const rule = pir.evidence_requirements || {};
  const accepted = rule.accepted_sensors ?? defaults[pir.preferred_sensor] ?? ['EO', 'SAR'];
  const modes = accepted.filter(m => Object.hasOwn(filters, m));
  if (!modes.length) return 'This requirement cannot be answered with a photo.';
  if (!acceptsMode(modes,mode)) return 'Use ' + modes.map(m => filters[m]).join(' or ') + ' for this assignment.';
  if (chapterFor(pir,t) === -1) {
    return 'Take one photo in each window, ' +
      rule.windows.map(windowLabel).join(' and ') + ' UTC.';
  }
  const minimum = rule.minimum_confidence ?? .6;
  if (!Number.isFinite(quality) || quality <= 0 || quality > 1 || quality < minimum)
    return 'This assignment needs at least ' + Math.round(minimum * 100) + '% photo quality.';
  return null;
}

const chapterId = (pir, i) => `photo:${pir.id}:chapter:${i}`;

function evidenceId(pir, camera, row) {
  const chapter = chapterFor(pir,row.t);
  return chapter == null ? `photo:${pir.id}:${camera.id}:${row.t}:${row.alias}` : chapterId(pir,chapter);
}

function progress(world, index, pir, camera, row) {
  const {windows, minimum_observations:required = 1} = pir.evidence_requirements || {};
  if (!windows && required <= 1) return 'This photo qualifies for the assignment.';

  // The review may already have saved this row. Count distinct evidence
  // keys through the exposure time, including the current shot exactly once.
  const current = evidenceId(pir,camera,row);
  const ids = new Set([current]);
  let repeat = false;
  for (const prior of assessmentsAt(world,row.t)) {
    const source = index.cameras.get(prior.source);
    if (!source) continue;
    const assigned = assignment(world,source,prior);
    if (assigned ? assigned !== pir.id : source.launchAt !== undefined) continue;
    if (rejection(pir,source,index.contacts.get(prior.alias),prior,true)) continue;
    const id = evidenceId(pir,source,prior);
    ids.add(id);
    if (id === current && (prior.t < row.t || prior.source !== row.source ||
        prior.alias !== row.alias || prior.mode !== row.mode || prior.quality !== row.quality)) repeat = true;
  }

  const count = Math.min(ids.size,required) + ' of ' + required + ' photos credited.';
  if (!windows) return count + (repeat ? ' Retakes of this frame count once.' : '');
  const chapter = chapterFor(pir,row.t);
  const status = repeat ? 'Window ' + (chapter+1) + ' already filled. Only the clearest shot counts.' :
    'This photo qualifies for window ' + (chapter+1) + '.';
  if (ids.size >= required) return status + ' ' + count;
  const missing = windows.filter((_,i) => !ids.has(chapterId(pir,i)));
  const next = missing.find(([start]) => start > row.t);
  const hint = next ? 'Next window ' + windowLabel(next) + ' UTC.' :
    missing.length ? 'Rewind to ' + windowLabel(missing[0]) + ' UTC.' : '';
  return [status,count,hint].filter(Boolean).join(' ');
}

export function photoCredit(world, row) {
  const index = indexFor(world);
  const camera = index.cameras.get(row.source);
  const pirId = assignment(world, camera, row);
  if (!pirId) return null;
  const pir = index.pirs.get(pirId);
  const reason = rejection(pir, camera, index.contacts.get(row.alias), row);
  return {pirId, eligible: !reason, reason: reason ?? progress(world,index,pir,camera,row)};
}

// Project the player's local photos onto the exercise without changing its ledger.
export function photoEvidence(world, t) {
  const photos = assessmentsAt(world, t);
  if (!photos.length) return [];
  const {contacts,cameras,pirs} = indexFor(world);
  const jobs = new Map();
  for (const row of photos) {
    const {alias, source, t: time, mode, quality} = row;
    const contact = contacts.get(alias);
    const camera = cameras.get(source);
    if (!camera) continue;
    const asset = camera.id;
    const pirId = assignment(world, camera, row);
    if (camera.launchAt !== undefined && !pirId) continue;
    for (const pir of pirId ? [pirs.get(pirId)] : pirs.values()) {
      if (rejection(pir, camera, contact, row, true)) continue;
      // Keep the clearest qualifying attempt at a frame or in each chapter.
      const id = evidenceId(pir,camera,row);
      if (jobs.has(id) && jobs.get(id).result.confidence >= quality) continue;
      // Use the original response for credit, and the review label for display.
      const {expected} = presentAssessment(row);
      jobs.set(id, {
        id, t: time, completed_at: time, pir: pir.id, asset,
        result: {
          summary: `Photo of ${alias} · ${expected}`, sensor: mode, confidence: quality,
          explanation: `Captured via ${cameraName(camera)} · Photo quality ${Math.round(quality * 100)}%.`
        }
      });
    }
  }
  return [...jobs.values()];
}
