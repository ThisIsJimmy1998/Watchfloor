// The reporting desk: one requirement, the imagery held on it, and the message as it will be
// filed. The form asks for what an imagery interpretation report carries; the message on the
// right is composed as the fields are filled. Nothing here says whether the report is right.
import {dtg} from './geo.js';
import {channelsAt, requirementState, canEscalate, delivered, reportsAt} from './game.js';
import {ACTIONS, READINGS, CERTAINTY, LIMITS, REFERENCES, compose, draftProblems, fileReport, precedence, reportType, sourceLine, findingLine} from './reporting.js';
import {TIER_TEXT} from './sensors.js';
import {thumbFor} from './library.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const drafts = new WeakMap();
function draftFor(game, pirId) {
  if (!drafts.has(game)) drafts.set(game, new Map());
  const all = drafts.get(game);
  if (!all.has(pirId)) all.set(pirId, {pir: pirId, action: '', reading: '', certainty: '', cites: [], limits: [], limitsText: '', comment: '', channel: ''});
  return all.get(pirId);
}

export function mountReportDesk(host, {world, game, pirId, clock, isReplay, onFiled, onOpenShot, onClose, cite}) {
  const draft = draftFor(game, pirId);
  if (cite && !draft.cites.includes(cite)) draft.cites.push(cite);
  host.classList.add('wf-desk');
  function render() {
    const t = clock.t, replay = isReplay(), state = requirementState(world, game, pirId, t), pir = state.pir;
    const filed = reportsAt(game, t, pirId), sent = filed.filter(r => r.action === 'DISSEMINATE' || r.action === 'QUALIFY');
    const [short, long] = reportType(sent.length + 1);
    const held = state.held, channels = channelsAt(world, game.sim, t), escalate = canEscalate(world, game, pirId, t);
    draft.cites = draft.cites.filter(id => held.some(s => s.id === id));
    const needs = draft.action === 'DISSEMINATE' || draft.action === 'QUALIFY';
    const closed = t >= pir.deadline;
    host.innerHTML = `
      <div class="desk-head"><b>${short}</b><span>${esc(long.toLowerCase())}</span><span>${esc(pir.id)} · ${esc(pir.sector_name)}</span>
        <span>precedence <b>${precedence(pir, t, world)}</b></span><span class="${closed ? 'late' : ''}">LTIOV ${dtg(pir.deadline)}${closed ? ' · passed' : ''}</span></div>
      <p class="desk-question">${esc(pir.question)} <small>Asks you to ${esc(pir.level)}: needs ${esc(TIER_TEXT[pir.min_res])} imagery, ${esc(world.meta.res_tiers[pir.min_res] || '')}.</small></p>
      ${replay ? '<p class="wf-notice">Reviewing the past. Return to the latest time to file a report.</p>' : ''}
      <div class="desk-grid"><form class="desk-form">
        <fieldset><legend>Action on this requirement</legend><div class="desk-choices">${Object.entries(ACTIONS).map(([id, a]) =>
          `<label title="${esc(a.help)}${id === 'ESCALATE' && !escalate.ok ? ' ' + esc(escalate.why) : ''}"><input type="radio" name="action" value="${id}" ${draft.action === id ? 'checked' : ''} ${id === 'ESCALATE' && !escalate.ok ? 'disabled' : ''}><span>${esc(a.label)}</span></label>`).join('')}</div>
          <small>${draft.action ? esc(ACTIONS[draft.action].help) : 'Report, report with caveats, withhold, or ask for the deadline to move.'}${draft.action === 'ESCALATE' && escalate.ok ? ` ${escalate.left} of ${world.meta.escalations} escalations left. The LTIOV would move to ${dtg(escalate.deadline)}.` : ''}</small></fieldset>
        <fieldset ${needs ? '' : 'hidden'}><legend>1 · Imagery and sources</legend>
          ${held.length ? `<div class="desk-sources">${held.map(s => `<label class="${s.finding ? '' : 'raw'}"><input type="checkbox" name="cite" value="${esc(s.id)}" ${draft.cites.includes(s.id) ? 'checked' : ''}>
            <img alt="" data-thumb="${esc(s.id)}"><span><b>${esc(sourceLine(world, s, t))}</b><small>${s.finding ? esc(findingLine(s)) : 'Not yet exploited.'}</small></span>
            <button type="button" data-open="${esc(s.id)}">${s.finding ? 'Review' : 'Exploit'}</button></label>`).join('')}</div>` : '<p class="wf-empty">No imagery is held on this requirement.</p>'}
          ${state.pending.length ? `<small>${state.pending.length} commercial order${state.pending.length > 1 ? 's' : ''} not yet delivered (${state.pending.map(s => dtg(s.availableAt)).join(', ')}).</small>` : ''}</fieldset>
        <fieldset ${needs ? '' : 'hidden'}><legend>2 · What the imagery shows about the question</legend><div class="desk-choices tall">${Object.entries(READINGS).map(([id, r]) =>
          `<label><input type="radio" name="reading" value="${id}" ${draft.reading === id ? 'checked' : ''}><span><b>${esc(r.label)}</b><small>${esc(r.summary)}</small></span></label>`).join('')}</div></fieldset>
        <fieldset ${needs ? '' : 'hidden'}><legend>3 · Certainty and limitations</legend><div class="desk-choices">${Object.entries(CERTAINTY).map(([id, c]) =>
          `<label title="${esc(c.means)}"><input type="radio" name="certainty" value="${id}" ${draft.certainty === id ? 'checked' : ''}><span><b>${id[0] + id.slice(1).toLowerCase()}</b><small>${esc(c.icd)}</small></span></label>`).join('')}</div>
          <div class="desk-limits">${Object.entries(LIMITS).map(([id, text]) => `<label><input type="checkbox" name="limit" value="${id}" ${draft.limits.includes(id) ? 'checked' : ''}><span>${esc(text)}</span></label>`).join('')}</div>
          <input type="text" name="limitsText" maxlength="240" placeholder="Any other limitation or gap" value="${esc(draft.limitsText)}" aria-label="Other limitation"></fieldset>
        <fieldset ${needs ? '' : 'hidden'}><legend>4 · Dissemination</legend><div class="desk-choices tall">${channels.map(c =>
          `<label class="${c.up ? '' : 'down'}"><input type="radio" name="channel" value="${c.id}" ${draft.channel === c.id ? 'checked' : ''}><span><b>${esc(c.name)}</b>
            <small>${c.up ? (c.delay ? `arrives ${dtg(t + c.delay)}${t + c.delay > pir.deadline ? ', after the LTIOV' : ''}` : 'arrives at once') : `DOWN until ${dtg(c.until)}${c.cause ? ' · ' + esc(c.cause) : ''}`} · ${esc(c.bearer)}</small></span></label>`).join('')}</div></fieldset>
        <fieldset ${draft.action ? '' : 'hidden'}><legend>${needs ? '5 · Analyst comment' : 'Reason'} <small>your judgment, kept apart from the observation</small></legend>
          <textarea name="comment" rows="4" maxlength="1200" placeholder="${needs ? 'Why you read it this way, and what would change your mind.' : 'Why this is the right call.'}">${esc(draft.comment)}</textarea></fieldset>
      </form>
      <div class="desk-side"><pre class="desk-message" aria-label="The message as it will be filed"></pre><ul class="desk-problems" role="status"></ul>
        <div class="desk-actions"><button type="button" class="wf-primary" data-file>File</button><button type="button" data-cancel>Close</button></div>
        ${filed.length ? `<details class="desk-filed"><summary>${filed.length} filed on this requirement</summary>${filed.map(r => `<article><header><b>${esc(r.id)} · ${esc(r.type || r.action)}</b>
          <span>${dtg(r.t)} · ${r.action === 'WITHHOLD' ? 'withheld' : r.action === 'ESCALATE' ? 'LTIOV extension granted' : r.delivery.status === 'delivered'
            ? (r.delivery.at > t ? 'in transit, arrives ' + dtg(r.delivery.at) : 'delivered ' + dtg(r.delivery.at)) : 'NOT DELIVERED: channel down'}</span></header><pre>${esc(r.text)}</pre></article>`).join('')}</details>` : ''}
        <details class="desk-refs"><summary>What this form follows</summary>${REFERENCES.map(r => `<p>${esc(r)}</p>`).join('')}</details></div></div>`;
    const form = host.querySelector('form'), message = host.querySelector('.desk-message'), problems = host.querySelector('.desk-problems'), file = host.querySelector('[data-file]');
    function refresh() {
      const now = clock.t, issues = draft.action ? draftProblems(world, game, draft, now) : ['Choose what to do with this requirement.'];
      message.textContent = draft.action ? compose(world, game, draft, now) : 'The message is composed here as you fill in the form.';
      problems.innerHTML = issues.map(x => `<li>${esc(x)}</li>`).join('');
      file.disabled = !!issues.length || isReplay();
      file.textContent = {DISSEMINATE: 'File and send', QUALIFY: 'File and send with caveats', WITHHOLD: 'Record the decision to withhold', ESCALATE: 'Send the request'}[draft.action] || 'File';
    }
    form.oninput = e => {
      const {name, value, checked, type} = e.target;
      if (type === 'checkbox') { const key = name === 'cite' ? 'cites' : 'limits'; draft[key] = checked ? [...new Set([...draft[key], value])] : draft[key].filter(x => x !== value); }
      else if (name) draft[name] = value;
      if (name === 'action') { render(); return; }
      refresh();
    };
    for (const b of host.querySelectorAll('[data-open]')) b.onclick = () => onOpenShot(b.dataset.open);
    for (const img of host.querySelectorAll('[data-thumb]')) thumbFor(world, img.dataset.thumb).then(src => { if (src && img.isConnected) img.src = src; });
    host.querySelector('[data-cancel]').onclick = onClose;
    file.onclick = () => {
      const result = fileReport(world, game, draft, clock.t);
      if (!result.ok) { refresh(); return; }
      drafts.get(game).delete(pirId);
      onFiled(result);
    };
    refresh();
  }
  render();
  return {refresh: render};
}
