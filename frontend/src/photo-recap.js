import {clockText} from './timeline.js';

const escape = value => String(value ?? '').replace(/[&<>"']/g, c =>
  ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[c]);

const style = `<style>
.wf-photo-recap{color:#bad1dc;font:13px/1.45 system-ui,sans-serif;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.wf-photo-recap header,.wf-photo-recap .pr-frame,.wf-photo-recap .pr-stats{display:flex;align-items:center;gap:12px}
.wf-photo-recap header{justify-content:space-between;flex-wrap:wrap;gap:4px 12px}
.wf-photo-recap h3{margin:0;font-size:16px;font-weight:550;color:#edf7fc}
.wf-photo-recap button{display:flex;align-items:center;gap:7px;color:#9de6e2;min-height:40px;padding:0 3px;background:none;border:0;font:inherit;cursor:pointer}
.wf-photo-recap button:hover{text-decoration:underline}
.wf-photo-recap button:focus-visible{outline:2px solid #9de6e2;outline-offset:2px}
.wf-photo-recap .pr-frame{gap:16px;background:linear-gradient(110deg,#153544,#102631 75%);border-radius:5px;padding:14px 16px}
.wf-photo-recap .pr-label{display:block;color:#efcd99;text-transform:uppercase;letter-spacing:1.25px;font-size:10px;font-weight:600}
.wf-photo-recap .pr-frame strong{display:block;color:#f1f8fb;font-size:18px;line-height:1.25;font-weight:500;margin:3px 0}
.wf-photo-recap .pr-score{position:relative;flex:none;display:grid;place-content:center;text-align:center;width:74px;height:74px;color:#a2f0e4}
.wf-photo-recap .pr-score svg{position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg)}
.wf-photo-recap .pr-score b{font-size:19px;font-weight:550;line-height:1.2}
.wf-photo-recap .pr-score span{font-size:11px;color:#cae2e8}
.wf-photo-recap .pr-stats{margin-top:8px;gap:4px 20px;flex-wrap:wrap}
.wf-photo-recap .pr-stats b{color:#edf7fc;font-weight:600}
.wf-photo-recap .pr-empty{margin:2px 0 10px;color:#bad1dc;font:inherit}
@media(max-width:520px){
  .wf-photo-recap .pr-frame{padding:11px;gap:11px}
  .wf-photo-recap .pr-frame strong{font-size:16px}
  .wf-photo-recap .pr-stats{font-size:12px;gap:4px 12px}
}
</style>`;

const matched = row => row.correct && typeof row.answer === 'string' &&
  row.answer.trim() && row.answer === row.expected;
const subject = row => row.answer === 'Boat repair yard' ? 'Shipyard' : row.answer;

function highlight(row) {
  const score = Math.round(row.quality * 100);
  const title = matched(row) ? subject(row) : row.alias;
  const details = [matched(row) ? row.alias : 'Identification missed', row.source,
    row.mode, clockText(row.t) + ' UTC'].filter(Boolean).map(escape).join(' · ');
  return `<div class="pr-frame">
    <div class="pr-score">
      <svg viewBox="0 0 80 80" fill="none" stroke-width="4" aria-hidden="true">
        <circle cx="40" cy="40" r="36" stroke="#335462"/>
        <circle cx="40" cy="40" r="36" pathLength="100" stroke="currentColor" stroke-dasharray="${score} 100"/>
      </svg>
      <b>${score}%</b><span>Clarity</span>
    </div>
    <div><span class="pr-label">Clearest frame</span><strong>${escape(title)}</strong>${details}</div>
  </div>`;
}

// Review is a snapshot of the player's checks. The roll may have evicted
// the clearest frame, so the button opens the roll without promising a file.
export function photoRecapHTML(world, t, assessments = []) {
  const until = Math.min(t, world.duration ?? Infinity);
  const rows = assessments.filter(row => Number.isFinite(row?.t) && row.t >= 0 &&
    row.t <= until && typeof row.correct === 'boolean');
  const hits = rows.filter(matched);
  const types = new Set(hits.map(subject)).size;
  const best = rows.reduce((top,row) => {
    if (!Number.isFinite(row.quality) || row.quality < 0 || row.quality > 1) return top;
    if (!top || row.quality > top.quality || (row.quality === top.quality && row.t > top.t)) return row;
    return top;
  }, null);
  const stats = rows.length ? `<div class="pr-stats">
    <span><b>${hits.length} of ${rows.length}</b> correct</span>
    <span><b>${types}</b> subject ${types === 1 ? 'type' : 'types'} identified</span>
  </div>` : '<p class="pr-empty">Check a photo match to see your highlights here.</p>';
  return `${style}<section class="wf-photo-recap" aria-label="Photo highlights">
    <header><h3>Photo highlights</h3>
      <button type="button" data-open-roll="true">Open photo roll
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" stroke="currentColor" stroke-width="1.5" fill="none"><path d="M1 8h13m-5-5 5 5-5 5"/></svg>
      </button>
    </header>
    ${best ? highlight(best) : ''}${stats}
  </section>`;
}
