// The save and load dialog: name a save of the watch as it stands, go back to one, rename or delete one, and move
// one between browsers as a file or as text. Everything is asked and answered inside the page: a hosted page may
// not open a browser dialog or start a download, and its storage may refuse.
import {dtg} from './geo.js';
import {fits, toText, toFile, fromText, fileName, dateText, defaultName, downloads, SaveError, PREVIOUS} from './saves.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
const size = bytes => bytes < 1024 ? bytes + ' bytes' : Math.round(bytes / 1024) + ' KB';

// What a save's row says of the watch it holds: where the clock stood and how far the work had got.
export function progressText(save) {
  const s = save.summary || {}, parts = [];
  if (Number.isFinite(s.requirements)) parts.push(`${s.answered ?? 0} of ${plural(s.requirements, 'requirement')} answered`);
  if (Number.isFinite(s.exposures)) parts.push(`${plural(s.exposures, 'exposure')}${s.exposures ? `, ${s.exploited ?? 0} exploited` : ''}`);
  if (Number.isFinite(s.reports)) parts.push(plural(s.reports, 'report'));
  return parts.join(' · ');
}
export const whenText = save => `${dtg(save.high_water)}${Number.isFinite(save.summary?.left) ? ` · ${leftText(save.summary.left)} to the decision` : ''}`;
const leftText = s => { const m = Math.round(s / 60), h = Math.floor(m / 60); return h && m % 60 ? `${h} h ${m % 60} min` : h ? `${h} h` : `${m} min`; };
export const exerciseText = save => `${String(save.exercise.title || 'Watchfloor')} · seed ${save.exercise.seed}${save.exercise.load && save.exercise.load !== 'standard' ? ' · ' + save.exercise.load + ' load' : ''}`;

// ctx: world; store (saves.js); current() the watch in progress as a save; canStart, whether this host can start
// another exercise; save(name) -> {save, kept}; load(save); start(save); say(text, bad) for a word after the dialog closes.
export function mountSaves(dialog, ctx) {
  const {world, store} = ctx;
  const canStart = save => typeof ctx.canStart === 'function' ? ctx.canStart(save.exercise) : ctx.canStart;
  const body = document.createElement('div'); body.className = 'wf-saves-body'; dialog.append(body);
  let open = null;                                        // the one row that is showing its rename, delete or export, as {id, what}
  let note = null;                                        // the last thing that happened, said under the form
  let text = null;                                        // the export on show: {id, value, copied}
  const tell = (message, bad = false) => { note = {message, bad}; };
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const press = (label, fn, cls = '') => { const b = el('button', cls, esc(label)); b.type = 'button'; b.addEventListener('click', fn); return b; };

  function row(save, kind) {
    const fit = fits(save, world), auto = kind === 'auto', card = el('article', 'wf-save' + (auto ? ' auto' : '') + (fit.ok ? '' : ' other'));
    card.dataset.save = save.id;
    const title = auto ? 'Autosave' : save.name;
    card.innerHTML = `<header><b>${esc(title)}</b><div><span>${esc(exerciseText(save))}</span><em>${esc(whenText(save))}</em></div></header>
      <p>${esc(progressText(save))}</p>
      <small>${auto ? 'The watch in progress, kept by this browser as you play.' : 'Saved ' + esc(dateText(new Date(save.saved_at)))}${save.id === PREVIOUS ? ' · kept automatically when a save was loaded over it' : ''}</small>
      ${fit.ok ? '' : `<p class="wf-save-why">${esc(fit.why)}${fit.kind === 'exercise' && !canStart(save) ? ' It can be loaded only where that exercise is open.' : ''}</p>`}`;
    const actions = el('div', 'wf-save-actions'); card.append(actions);
    const toggle = what => () => { open = open?.id === save.id && open.what === what ? null : {id: save.id, what}; text = null; paint(); if (open?.what === 'export') exportOf(save); };
    if (!auto && fit.ok) actions.append(press('Load', () => ctx.load(save), 'wf-save-load'));
    if (!auto && !fit.ok && fit.kind === 'exercise' && canStart(save)) actions.append(press('Start that exercise and load', () => ctx.start(save)));
    if (!auto) actions.append(press('Rename', toggle('rename')));
    actions.append(press('Export', toggle('export')));
    if (!auto) actions.append(press('Delete', toggle('delete')));
    if (open?.id !== save.id) return card;
    const more = el('div', 'wf-save-more'); card.append(more);
    if (open.what === 'rename') {
      const form = el('form', 'wf-save-form', `<label><span>New name</span><input type="text" maxlength="80" value="${esc(save.name)}" aria-label="New name for this save"></label>`);
      const input = form.querySelector('input');
      form.append(press('Keep name', () => { open = null; paint(); }));
      const ok = el('button', 'wf-save-load', 'Rename'); ok.type = 'submit'; form.append(ok);
      form.addEventListener('submit', e => { e.preventDefault(); const next = store.rename(save.id, input.value); if (next) tell(`Renamed to “${next.name}”.`); open = null; paint(); });
      more.append(form);
      queueMicrotask(() => { input.focus(); input.select(); });
    } else if (open.what === 'delete') {
      more.append(el('p', 'wf-save-ask', `Delete <b>${esc(save.name)}</b>? It cannot be brought back.`));
      const bar = el('div', 'wf-save-actions');
      bar.append(press('Keep it', () => { open = null; paint(); }), press('Delete this save', () => { store.remove(save.id); tell(`Deleted “${save.name}”.`); open = null; paint(); }, 'wf-save-danger'));
      more.append(bar);
      queueMicrotask(() => bar.firstChild.focus());
    } else exportPanel(more, save);
    return card;
  }

  // A save going out. A file where the page can download one; always the text as well, to copy, because a hosted
  // page often cannot download and says nothing when it fails.
  function exportPanel(more, save) {
    const can = downloads(), ready = text?.id === save.id;
    more.append(el('p', 'wf-save-ask', can === 'no' ? 'This page cannot download files, so the save is given as text. Copy all of it and keep it somewhere safe; paste it under <b>Import a save</b>, here or in another browser, to bring it back.'
      : can === 'yes' ? 'Download the save as a file, or copy it as text. Either can be imported again, here or in another browser.'
        : 'Download the save as a file, or copy it as text. If no file appears, this page is not allowed to download: use the text.'));
    const area = el('textarea', 'wf-save-text'); area.readOnly = true; area.rows = 4; area.spellcheck = false; area.setAttribute('aria-label', 'This save as text');
    area.value = ready ? text.value : 'Preparing the text…';
    area.addEventListener('focus', () => area.select());
    more.append(area);
    const bar = el('div', 'wf-save-actions');
    const copy = press(ready && text.copied ? 'Copied' : 'Copy the text', async () => {
      if (!ready) return;
      let done = false;
      // (a frame that has not been given the clipboard is not asked for it: the browser would log the refusal)
      const allowed = !document.featurePolicy?.allowsFeature || document.featurePolicy.allowsFeature('clipboard-write');
      if (allowed) try { await navigator.clipboard.writeText(text.value); done = true; } catch { /* no clipboard access here */ }
      if (!done) { area.focus(); area.select(); try { done = document.execCommand('copy'); } catch { done = false; } }
      if (done) { text.copied = true; tell('The save is on the clipboard as text.'); paint(); }
      else { tell('This page cannot reach the clipboard. The text is selected: press Ctrl+C (Cmd+C on a Mac) to copy it.', true); paint(); queueMicrotask(() => { const a = body.querySelector('.wf-save-text'); a?.focus(); a?.select(); }); }
    }, can === 'no' ? 'wf-save-load' : '');
    copy.disabled = !ready;
    const file = press(can === 'no' ? 'Try a file anyway' : 'Download the file', () => {
      try {
        const url = URL.createObjectURL(new Blob([toFile(save)], {type: 'application/json'})), a = document.createElement('a');
        a.href = url; a.download = fileName(save); a.rel = 'noopener'; document.body.append(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 30000);
        tell(can === 'yes' ? `Download started: ${fileName(save)}.` : `A download of ${fileName(save)} was asked for. If no file appeared, this page is not allowed to download: copy the text instead.`);
      } catch { tell('This page could not make a file. Copy the text instead.', true); }
      paint();
    }, can === 'no' ? '' : 'wf-save-load');
    bar.append(...(can === 'no' ? [copy, file] : [file, copy]), el('span', 'wf-save-size', ready ? `${size(text.value.length)} as text` : ''));
    more.append(bar);
    if (ready && can === 'no') queueMicrotask(() => { area.focus(); area.select(); });
  }
  async function exportOf(save) {
    const value = await toText(save);
    if (open?.id !== save.id || open.what !== 'export') return;
    text = {id: save.id, value, copied: false};
    paint();
  }

  async function bring(source) {
    try {
      const save = await fromText(source), fit = fits(save, world);
      // a save of another exercise is taken only where that exercise can be started; a save of an exercise that has
      // since changed can be replayed nowhere
      if (!fit.ok && !(fit.kind === 'exercise' && canStart(save))) { tell(fit.why + (fit.kind === 'exercise' ? ' It was not imported.' : ''), true); paint(); return; }
      if (save.id === PREVIOUS) save.id = 'i' + Date.now().toString(36);
      const kept = store.put(save);
      open = null;
      tell(`Imported “${save.name}” (${whenText(save)}).${kept ? '' : ' This browser will not keep it: it is held until the page is closed.'} ${fit.ok ? 'Choose Load to go to it.' : fit.why}`);
      paint();
      body.querySelector(`[data-save="${CSS.escape(save.id)}"]`)?.scrollIntoView?.({block: 'nearest'});
    } catch (error) {
      if (!(error instanceof SaveError)) console.error('Import failed', error);
      tell(error instanceof SaveError ? error.message : 'That could not be read as a Watchfloor save.', true); paint();
    }
  }

  // The dialog is drawn again after every action. The keyboard's place is kept: the same button of the same row
  // where it is still there, otherwise the name of the new save.
  function placeOf(node) {
    if (!node || !body.contains(node)) return null;
    return {row: node.closest('[data-save]')?.dataset.save ?? null, label: node.tagName === 'BUTTON' ? node.textContent : null, cls: node.className};
  }
  function refocus(place) {
    if (!place || body.contains(document.activeElement) && document.activeElement !== document.body) return;
    const scope = place.row ? body.querySelector(`[data-save="${CSS.escape(place.row)}"]`) : body;
    const same = scope && [...scope.querySelectorAll('button')].find(b => b.textContent === place.label);
    (same || scope?.querySelector('button') || body.querySelector('.wf-save-new input'))?.focus({preventScroll: true});
  }
  function paint() {
    const keep = {name: body.querySelector('.wf-save-new input')?.value, paste: body.querySelector('.wf-save-paste')?.value, top: dialog.scrollTop, focus: placeOf(document.activeElement)};
    const now = ctx.current(), saves = store.list();
    body.replaceChildren();
    body.append(el('p', 'wf-explainer', 'Saved games keep the clock, orders, exposures, findings, fixes and reports. This browser keeps them across watches.'));
    if (!store.kept) body.append(el('p', 'wf-notice wf-save-warn', 'This browser is not keeping saves (its storage is blocked or full). A save you make now lasts until the page is closed: export it as text to keep it.'));
    const form = el('form', 'wf-save-new wf-save-form', `<label><span>Save the watch as it stands · ${esc(dtg(now.high_water))}</span><input type="text" maxlength="80" aria-label="Name of the new save"></label>`);
    form.querySelector('input').value = keep.name ?? defaultName(world, now.high_water);
    const go = el('button', 'wf-primary', 'SAVE THE WATCH'); go.type = 'submit'; form.append(go);
    form.addEventListener('submit', e => {
      e.preventDefault();
      const made = ctx.save(form.querySelector('input').value);
      tell(made.kept ? `Saved “${made.save.name}”.` : `Saved “${made.save.name}” for this visit only: this browser would not keep it. Export it as text to keep it.`, !made.kept);
      open = null; paint();
      body.querySelector('.wf-save-new input').value = defaultName(world, ctx.current().high_water);
    });
    if (!ctx.loadOnly) body.append(form);
    const status = el('p', 'wf-save-status' + (note?.bad ? ' bad' : ''), esc(note?.message || '')); status.setAttribute('role', 'status'); body.append(status);
    body.append(el('h3', 'wf-group-label', `Saved watches · ${saves.length} and the autosave`));
    const list = el('div', 'wf-save-list'); body.append(list);
    list.append(row(now, 'auto'), ...saves.map(s => row(s)));
    body.append(el('h3', 'wf-group-label', 'Import a save'));
    const bring_ = el('div', 'wf-save-import', `<p class="wf-save-ask">Choose a save's file, or paste the text of a save. It is checked before it is taken, and it joins the list above.</p>
      <textarea class="wf-save-paste wf-save-text" rows="3" spellcheck="false" placeholder="Paste the text of a save here: it begins WATCHFLOOR-SAVE" aria-label="Paste the text of a save"></textarea>`);
    bring_.querySelector('textarea').value = keep.paste || '';
    const picker = el('input'); picker.type = 'file'; picker.accept = '.json,.txt,application/json,text/plain'; picker.hidden = true;
    picker.addEventListener('change', async () => { const f = picker.files?.[0]; picker.value = ''; if (!f) return; let content = ''; try { content = await f.text(); } catch { tell('That file could not be read.', true); paint(); return; } bring(content); });
    const bar = el('div', 'wf-save-actions');
    bar.append(press('Import the pasted text', () => { const v = body.querySelector('.wf-save-paste').value; body.querySelector('.wf-save-paste').value = ''; bring(v); }, 'wf-save-load'), press('Choose a file…', () => picker.click()), picker);
    bring_.append(bar); body.append(bring_);
    dialog.scrollTop = keep.top;
    queueMicrotask(() => refocus(keep.focus));
  }
  paint();
  return {refresh: paint};
}
