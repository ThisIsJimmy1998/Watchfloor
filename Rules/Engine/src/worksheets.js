// Findings are edits to an exposure, not new exposures. Keep the latest value
// on the shot for existing saves and put superseded versions in the log only.
// A report's sequential ID is the cutoff even while the clock is paused. A
// worksheet written after RPT-009 has after >= 9 and cannot alter that filing.
import {worksheetFor, UNDETERMINED} from './target-data.js';
import {isMoving} from './tracks.js';

export const sequenceOf = id => Number(id?.match?.(/-(\d+)$/)?.[1] ?? Infinity);

export function recordFinding(log, shot, finding) {
  if (!Number.isFinite(finding?.t) || finding.t < shot.t || finding.t < shot.availableAt || shot.bumped)
    throw new Error('Exposure has not been delivered.');
  if (finding.t < shot.finding?.t) throw new Error('Return to the latest worksheet before recording findings.');
  const history = (log.worksheets ??= {})[shot.id] ??= {prior: []};
  if (shot.finding) history.prior.push({after: history.after, finding: shot.finding});
  history.after = log.seq;
  return {...finding, answers: finding.answers.map(a => ({...a}))};
}

// Older logs retained just the latest worksheet. A filed message still has
// the source IDs and observations in matching lettered paragraphs. Recover
// only explicit answers, never infer them from truth or a later worksheet.
// The filing time is the earliest defensible timestamp for this evidence.
function archivedFinding(world, report, id) {
  const pir = world.pirs.find(p => p.id === report.pir);
  if (!pir || !report.text) return;
  const sources = report.text.split('\n2. IMAGERY AND SOURCES.\n')[1];
  if (!sources) return;
  const [list, observations] = sources.split('\n3. OBSERVATION (what the imagery shows).\n');
  const labels = list.split('\n').filter(line => line.slice(6).startsWith(id + ' // '));
  if (!observations || labels.length !== 1) return;
  const prefix = labels[0].slice(0, 6);
  const matching = observations.split('\n4. ANALYST COMMENT')[0].split('\n').filter(line => line.startsWith(prefix));
  if (matching.length !== 1) return;
  let text = matching[0].slice(prefix.length);
  const answers = [];
  const spec = worksheetFor(pir, isMoving(world, pir));
  if (!spec) return;
  for (const {id, prompt, options} of spec.observables) {
    const label = prompt + ': ';
    if (!text.startsWith(label)) return;
    text = text.slice(label.length);
    const answer = [...options, UNDETERMINED].find(value => text === value || text.startsWith(value + '. '));
    if (!answer) return;
    answers.push({id, prompt, answer});
    text = text.slice(answer.length + 2);
  }
  return {answers, note: text, t: report.t, recoveredFrom: report.id};
}

export function shotAt(game, shot, t, cutoff) {
  const {finding} = shot, history = game.log.worksheets?.[shot.id];
  if (!finding || ((finding.t ?? shot.availableAt) <= t && (history?.after ?? -1) < cutoff)) return shot;
  const prior = history?.prior.findLast(v => v.finding.t <= t && (v.after ?? -1) < cutoff);
  if (prior) return {...shot, finding: prior.finding};
  const {finding: omitted, ...original} = shot;
  if (!history || history.prior[0]?.after === undefined && history.prior.length) {
    const report = game.log.reports.findLast(r => r.t <= t && sequenceOf(r.id) <= cutoff && r.cites?.includes(shot.id));
    const archived = report && archivedFinding(game.world, report, shot.id);
    if (archived) return {...original, finding: archived};
  }
  return original;
}

// A mark added or cleared later in the same paused second cannot change the
// evidence available for a recorded course or speed answer.
export function fixesAtFinding(game, shot) {
  const {finding} = shot, history = game.log.worksheets?.[shot.id];
  const prior = history?.prior.find(v => v.finding === finding);
  const through = finding?.recoveredFrom ? sequenceOf(finding.recoveredFrom) : prior ? prior.after : history?.after;
  return (game.log.fixes || []).filter(f => f.t <= (finding?.t ?? Infinity) && (through == null || sequenceOf(f.id) <= through));
}
