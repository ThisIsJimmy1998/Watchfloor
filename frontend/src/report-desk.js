// The reporting desk: one requirement, the imagery held on it, and the message as it will be
// filed. The form asks for what an imagery interpretation report carries; the message on the
// right is composed as the fields are filled. Nothing here says whether the report is right.
import {dtg} from './geo.js';
import {channelsAt, pirAt, requirementState, canEscalate, delivered, reportsAt} from './game.js';
import {ACTIONS, READINGS, CERTAINTY, LIMITS, REFERENCES, compose, draftProblems, fileReport, precedence, reportType, sourceLine, findingLine} from './reporting.js';
import {TIER_TEXT} from './sensors.js';
import {thumbFor} from './library.js';
import {deadlineUpdate, needsReport, reportLate} from './workflow.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const drafts = new WeakMap();
function draftFor(game, pirId) {
  if (!drafts.has(game)) drafts.set(game, new Map());
  const all = drafts.get(game);
  if (!all.has(pirId)) all.set(pirId, {pir: pirId, action: '', reading: '', certainty: '', cites: [], limits: [], limitsText: '', comment: '', channel: ''});
  return all.get(pirId);
}

function timeRemaining(seconds) {
  if (seconds <= 0) return 'passed';
  const minutes = Math.ceil(seconds / 60), hours = Math.floor(minutes / 60);
  return (hours ? hours + ' h ' : '') + (minutes % 60 || !hours ? (minutes % 60) + ' min ' : '') + 'left';
}

export function arrivalText(channel, t, deadline) {
  if (!channel.up) return 'Down until ' + dtg(channel.until) + (channel.cause ? ' · ' + channel.cause : '');
  const arrival = t + channel.delay;
  return (channel.delay ? 'Arrives ' + dtg(arrival) : 'Arrives immediately')
    + (arrival > deadline ? ' · after deadline' : '');
}

export function filedStatus(report, t, deadline) {
  const {action, delivery} = report;
  if (action === 'WITHHOLD') return 'withheld';
  if (action === 'ESCALATE') return 'LTIOV extension granted';
  if (delivery.status !== 'delivered') return 'not delivered · channel down';
  const when = (delivery.at > t ? 'in transit, arrives ' : 'delivered ') + dtg(delivery.at);
  const late = deadline == null ? delivery.onTime === false : delivery.at > deadline;
  return late ? when + ' · after deadline' : when;
}

// A reviewed copy is a fresh draft. Keep the evidence and the analyst's
// words, but never inherit the failed route, a receipt or a filing time.
export function copyForResend(report) {
  const {action, reading, certainty, comment, limitsText, limits, cites} = report;
  return {action, reading, certainty, comment, limitsText:limitsText || '',
    limits:[...(limits || [])], cites:[...cites], channel:''};
}

// For a two-part question, the analyst can see which part each citation
// supports without the desk judging the interpretation or requiring both.
export function sourceGroups(pir) {
  return pir.parts ? [[pir.of || pir.id, pir.parts.fixed.name], [pir.parts.moving.target, pir.parts.moving.name]]
    : [[pir.id, 'Sources']];
}

export function sourceCounts(held, cites, target) {
  let ready = 0, cited = 0, total = 0;
  for (const shot of held) {
    if (shot.pir !== target) continue;
    total++;
    if (shot.finding) {
      ready++;
      if (cites.includes(shot.id)) cited++;
    }
  }
  return total ? `${ready} of ${total} exploited · ${cited} cited` : 'No imagery held';
}

export function mountReportDesk(host, {world, game, pirId, clock, isReplay, onFiled, onOpenShot, onClose, cite}) {
  const draft = draftFor(game, pirId);
  if (cite && !draft.cites.includes(cite)) draft.cites.push(cite);
  host.classList.add('wf-desk');
  let tick;
  function render() {
    const t = clock.t, replay = isReplay(), state = requirementState(world, game, pirId, t), pir = state.pir;
    const filed = reportsAt(game, t, pirId), sent = filed.filter(r => r.action === 'DISSEMINATE' || r.action === 'QUALIFY');
    const [short, long] = reportType(sent.length + 1);
    const held = state.held, channels = channelsAt(world, game.sim, t), escalate = canEscalate(world, game, pirId, t);
    draft.cites = draft.cites.filter(id => held.some(s => s.id === id));
    const needs = draft.action === 'DISSEMINATE' || draft.action === 'QUALIFY';
    const groups = sourceGroups(pir);
    const previous = state.latest;
    const retry = !replay && previous && needsReport(state) && t < pir.deadline;
    const pending = [...state.pending].sort((a,b) => a.availableAt - b.availableAt);
    host.innerHTML = `
      <div class="desk-head"><b>${short}</b><span>${esc(long.toLowerCase())}</span><span>${esc(pir.id)} · ${esc(pir.sector_name)}</span>
        <span>Precedence <b data-precedence></b></span><span data-due></span></div>
      <p class="desk-question">${esc(pir.question)} <small>Evidence needed · ${esc(pir.level)} · ${esc(world.meta.res_tiers[pir.min_res] || TIER_TEXT[pir.min_res])}</small></p>
      ${replay ? '<p class="wf-notice">Reviewing the past. Return to the latest time to file a report.</p>' : ''}
      ${retry ? `<div class="desk-retry">
        <div><b>${esc(previous.id)} · ${reportLate(state) ? 'Arrives ' + dtg(previous.delivery.at) + ' after the deadline' : 'Delivery failed'}</b>
        <span>Choose a working channel that can deliver by ${dtg(pir.deadline)}.</span></div>
        ${!draft.action && !draft.cites.length && !draft.comment && previous.cites?.length ? '<button type="button" data-reuse>Reuse report</button>' : ''}
      </div>` : ''}
      <div class="desk-grid"><form class="desk-form">
        <fieldset><legend>Action on this requirement</legend><div class="desk-choices">${Object.entries(ACTIONS).map(([id, a]) =>
          `<label title="${esc(a.help)}${id === 'ESCALATE' && !escalate.ok ? ' ' + esc(escalate.why) : ''}"><input type="radio" name="action" value="${id}" ${draft.action === id ? 'checked' : ''} ${id === 'ESCALATE' && !escalate.ok ? 'disabled' : ''}><span>${esc(a.label)}</span></label>`).join('')}</div>
          <small>${draft.action ? esc(ACTIONS[draft.action].help) : 'Report, report with caveats, withhold, or ask for the deadline to move.'}${draft.action === 'ESCALATE' && escalate.ok ? ` ${escalate.left} of ${world.meta.escalations} escalations left. The LTIOV would move to ${dtg(escalate.deadline)}.` : ''}</small><small data-extension></small></fieldset>
        <fieldset ${needs ? '' : 'hidden'}><legend>1 · Imagery and sources</legend>
          ${held.length ? `<div class="desk-counts" role="status">${groups.map(([,name]) =>
            `<div><b>${esc(name)}</b><span data-count></span></div>`).join('')}</div>` : ''}
          ${pending.length ? `<p class="desk-awaiting">Awaiting commercial imagery · ${pending.map(s => esc(s.id) + ' at ' + dtg(s.availableAt)).join(' · ')}</p>` : ''}
          ${held.length ? `<div class="desk-sources">${held.map(s => `<label class="${s.finding ? '' : 'raw'}"><input type="checkbox" name="cite" aria-label="Cite ${esc(s.id)}" value="${esc(s.id)}" ${draft.cites.includes(s.id) ? 'checked' : ''}>
            <img alt="" data-thumb="${esc(s.id)}"><span><b data-source></b><small>${s.finding ? esc(findingLine(s)) : 'Exploit this image before citing it.'}</small></span>
            <button type="button" data-open="${esc(s.id)}">${s.finding ? 'Review' : 'Exploit'}</button></label>`).join('')}</div>` : `<p class="wf-empty">${state.pending.length ? 'When the image arrives, exploit it here or in Imagery.' : 'No imagery is held on this requirement. Capture an exposure in Tasking &amp; Sensors, then record what it shows in Imagery.'}</p>`}</fieldset>
        <fieldset ${needs ? '' : 'hidden'}><legend>2 · What the imagery shows about the question</legend><div class="desk-choices tall">${Object.entries(READINGS).map(([id, r]) =>
          `<label><input type="radio" name="reading" value="${id}" ${draft.reading === id ? 'checked' : ''}><span><b>${esc(r.label)}</b><small>${esc(r.summary)}</small></span></label>`).join('')}</div></fieldset>
        <fieldset ${needs ? '' : 'hidden'}><legend>3 · Certainty and limitations</legend><div class="desk-choices">${Object.entries(CERTAINTY).map(([id, c]) =>
          `<label title="${esc(c.means)}"><input type="radio" name="certainty" value="${id}" ${draft.certainty === id ? 'checked' : ''}><span><b>${id[0] + id.slice(1).toLowerCase()}</b><small>${esc(c.icd)}</small></span></label>`).join('')}</div>
          <div class="desk-limits">${Object.entries(LIMITS).map(([id, text]) => `<label><input type="checkbox" name="limit" value="${id}" ${draft.limits.includes(id) ? 'checked' : ''}><span>${esc(text)}</span></label>`).join('')}</div>
          <input type="text" name="limitsText" maxlength="240" placeholder="Any other limitation or gap" value="${esc(draft.limitsText)}" aria-label="Other limitation"></fieldset>
        <fieldset ${needs ? '' : 'hidden'}><legend>4 · Dissemination</legend><div class="desk-choices tall">${channels.map(c =>
          `<label class="${c.up ? '' : 'down'}"><input type="radio" name="channel" value="${c.id}" ${draft.channel === c.id ? 'checked' : ''}><span><b>${esc(c.name)}</b>
            <small data-arrival></small></span></label>`).join('')}</div></fieldset>
        <fieldset ${draft.action ? '' : 'hidden'}><legend>${needs ? '5 · Analyst comment' : 'Reason'} <small>your judgment, kept apart from the observation</small></legend>
          <textarea name="comment" rows="4" maxlength="1200" placeholder="${needs ? 'Why you read it this way, and what would change your mind.' : 'Why this is the right call.'}">${esc(draft.comment)}</textarea></fieldset>
      </form>
      <div class="desk-side"><div class="desk-delivery" role="status" hidden></div><pre class="desk-message" aria-label="The message as it will be filed"></pre><ul class="desk-problems" role="status"></ul>
        <div class="desk-actions"><button type="button" class="wf-primary" data-file>File</button><button type="button" data-cancel>Close</button></div>
        ${filed.length ? `<details class="desk-filed"><summary>${filed.length} filed on this requirement</summary>${filed.map(r => `<article><header><b>${esc(r.id)} · ${esc(r.type || r.action)}</b>
          <span data-receipt></span></header><pre>${esc(r.text)}</pre></article>`).join('')}</details>` : ''}
        <details class="desk-refs"><summary>What this form follows</summary>${REFERENCES.map(r => `<p>${esc(r)}</p>`).join('')}</details></div></div>`;
    const form = host.querySelector('form'), message = host.querySelector('.desk-message'), problems = host.querySelector('.desk-problems'), file = host.querySelector('[data-file]');
    const due = host.querySelector('[data-due]'), delivery = host.querySelector('.desk-delivery');
    const extension = form.querySelector('[data-extension]'), ask = form.querySelector('[value="ESCALATE"]');
    const routes = [...form.querySelectorAll('input[name="channel"]')];
    const put = (node, text) => { if (node.textContent !== text) node.textContent = text; };
    const warning = host.querySelector('.desk-retry'), reuse = warning?.querySelector('[data-reuse]');
    if (reuse) reuse.onclick = () => {
      if (clock.t >= pir.deadline || isReplay()) return;
      Object.assign(draft,copyForResend(previous));
      render();
      const route = host.querySelector('input[name="channel"]');
      route.focus({preventScroll:true});
      route.closest('fieldset').scrollIntoView({block:'center'});
    };
    const counts = host.querySelectorAll('[data-count]');
    const sources = host.querySelectorAll('[data-source]'), receipts = host.querySelectorAll('[data-receipt]');
    // Source age and courier receipts change while the player is drafting.
    // Update only on a boundary, keeping form focus and expanded history intact.
    let nextLabel = -1;
    function updateLabels(now) {
      nextLabel = Infinity;
      sources.forEach((node, i) => {
        const shot = held[i];
        put(node, sourceLine(world, shot, now));
        nextLabel = Math.min(nextLabel, shot.t + (Math.floor((now - shot.t) / 3600) + 1) * 3600);
      });
      receipts.forEach((node, i) => {
        const report = filed[i];
        put(node, dtg(report.t) + ' · ' + filedStatus(report, now, pir.deadline));
        if (report.delivery.at > now) nextLabel = Math.min(nextLabel, report.delivery.at);
      });
    }
    const updateCounts = () => counts.forEach((node, i) => put(node, sourceCounts(held, draft.cites, groups[i][0])));
    updateCounts();
    let channelState = channels;
    function refresh() {
      const now = clock.t, issues = draft.action ? draftProblems(world, game, draft, now) : ['Choose what to do with this requirement.'];
      const selected = needs && channelState.find(c => c.id === draft.channel);
      delivery.hidden = !selected;
      if (selected) {
        const late = now + selected.delay > pir.deadline;
        delivery.classList.toggle('warning', !selected.up || late);
        put(delivery, selected.name + ' · ' + (selected.up ? arrivalText(selected,now,pir.deadline)
          : 'This channel is down. The report will be recorded but will not reach the Commander.'));
      }
      const text = draft.action ? compose(world, game, draft, now) : 'The message is composed here as you fill in the form.';
      if (text !== message.textContent) {
        const top = message.scrollTop;
        message.textContent = text;
        message.scrollTop = top;
      }
      const list = issues.map(x => `<li>${esc(x)}</li>`).join('');
      if (list !== problems.innerHTML) problems.innerHTML = list;
      file.disabled = !!issues.length || isReplay();
      file.textContent = {DISSEMINATE: 'File and send', QUALIFY: 'File and send with caveats', WITHHOLD: 'Record the decision to withhold', ESCALATE: 'Send the request'}[draft.action] || 'File';
    }
    form.oninput = e => {
      const {name, value, checked, type} = e.target;
      if (type === 'checkbox') { const key = name === 'cite' ? 'cites' : 'limits'; draft[key] = checked ? [...new Set([...draft[key], value])] : draft[key].filter(x => x !== value); }
      else if (name) draft[name] = value;
      if (name === 'cite') updateCounts();
      if (name === 'action') { render(); host.querySelector('input[name="action"]:checked')?.focus({preventScroll:true}); return; }
      refresh();
    };
    for (const b of host.querySelectorAll('[data-open]')) b.onclick = () => onOpenShot(b.dataset.open);
    for (const img of host.querySelectorAll('[data-thumb]')) thumbFor(world, img.dataset.thumb).then(src => { if (src && img.isConnected) img.src = src; });
    host.querySelector('[data-cancel]').onclick = onClose;
    file.onclick = () => {
      if (isReplay()) return;
      const result = fileReport(world, game, draft, clock.t);
      if (!result.ok) { refresh(); return; }
      drafts.get(game).delete(pirId);
      onFiled(result);
    };
    // Preserve the draft when new evidence, a revised deadline or
    // replay changes the form. The route warnings depend on this LTIOV.
    const revised = deadlineUpdate(pir, t);
    let last = -1;
    const arrival = pending[0]?.availableAt ?? Infinity;
    tick = () => {
      const now = clock.t, second = Math.floor(now);
      if (now >= arrival || replay !== isReplay() || pirAt(game.sim, pirId, now).deadline !== pir.deadline) {
        const active = form.contains(document.activeElement) ? document.activeElement : null;
        const name = active?.name, value = active?.value, cursor = active?.selectionStart, end = active?.selectionEnd;
        const modal = host.closest('.wf-modal'), top = modal?.scrollTop;
        const open = [...host.querySelectorAll('details[open]')].map(d => d.className);
        const scroll = message.scrollTop;
        render();
        for (const section of host.querySelectorAll('details')) section.open = open.includes(section.className);
        host.querySelector('.desk-message').scrollTop = scroll;
        if (name) {
          const control = [...host.querySelectorAll('[name]')].find(n => n.name === name && n.value === value);
          control?.focus({preventScroll:true});
          if (cursor != null) control?.setSelectionRange(cursor,end);
        }
        if (modal) modal.scrollTop = top;
        return;
      }
      if (now >= nextLabel || second < last) updateLabels(now);
      if (second === last) return;
      last = second;
      const late = now >= pir.deadline;
      put(host.querySelector('[data-precedence]'), precedence(pir,now,world));
      due.classList.toggle('late',late);
      if (warning) warning.hidden = late;
      put(due, 'Due ' + dtg(pir.deadline) + ' · ' + timeRemaining(pir.deadline-now) + (revised ? ' · ' + revised : ''));
      const ext = canEscalate(world,game,pirId,now);
      ask.disabled = !ext.ok;
      ask.closest('label').title = ACTIONS.ESCALATE.help + (ext.ok ? '' : ' ' + ext.why);
      put(extension, ext.ok ? '' : ext.why);
      channelState = channelsAt(world,game.sim,now);
      for (const [i,c] of channelState.entries()) {
        const label = routes[i].closest('label');
        label.classList.toggle('down', !c.up);
        label.classList.toggle('delayed', c.up && now + c.delay > pir.deadline);
        put(label.querySelector('[data-arrival]'), arrivalText(c,now,pir.deadline) + ' · ' + c.bearer);
      }
      refresh();
    };
    tick();
  }
  render();
  return {refresh: () => tick()};
}
