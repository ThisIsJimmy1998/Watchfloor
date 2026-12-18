import {mountSaves} from './saves-ui.js';
import {clockText} from './timeline.js';
import './pause-menu.css';

// This dialog lives above the globe or the still-mounted sensor. Browser modal
// focus handling keeps the console inert and restores the last focused control.
export function openPauseMenu(shell, {clock, audio, saves, onClose, onMap, onRestart, onNewGame, initial = 'menu'}) {
  const dialog = document.createElement('dialog');
  shell.append(dialog);
  const titles = {menu: 'Game menu', save: 'Save game', load: 'Load game', audio: 'Audio', restart: 'Restart Game?', new: 'New Game?'};
  let page, saveView;
  function close(resume = true) {
    if (!dialog.isConnected) return;
    dialog.close();
    dialog.remove();
    onClose(resume);
  }
  function back() { if (page === 'menu') close(); else show('menu', page); }
  function show(next, focus) {
    if (page === 'audio') audio.stop();
    page = next; saveView = null;
    const files = page === 'save' || page === 'load';
    dialog.className = 'wf-modal wf-pause' + (files ? ' wf-saves' : '');
    dialog.setAttribute('aria-label', titles[page]);
    dialog.innerHTML = `<header>
      <div><small><span data-clock>${clockText(clock.t)}Z · ${clock.rate}×</span> &nbsp; / &nbsp; SEED ${Number(saves.world.seed)}</small><h2>${titles[page]}</h2></div>
      <button type="button" data-back>${page === 'menu' ? 'Close' : 'Back'} <kbd>Esc</kbd></button>
    </header>`;
    dialog.querySelector('[data-back]').onclick = back;
    if (files) {
      saveView = mountSaves(dialog, {...saves, loadOnly: page === 'load'});
    } else if (page === 'restart' || page === 'new') {
      const fresh = page === 'new';
      const body = document.createElement('div');
      body.className = 'wf-restart';
      body.innerHTML = `<p>${fresh
        ? 'Start a different seed with a new set of PIRs, issue times and weather.'
        : 'Replay seed ' + Number(saves.world.seed) + ' with the same PIRs, issue times and weather.'} The clock starts at 00:00 UTC at 1×.</p>
        <p>Your orders, exposures and reports will reset. Named saves and your last watch are available under <b>Load game</b>.</p>
        <div><button type="button" data-cancel>Cancel</button><button type="button" ${fresh ? 'data-new-game' : 'data-restart'}>${fresh ? 'New Game' : 'Restart Game'}</button></div>`;
      body.querySelector('[data-cancel]').onclick = back;
      body.querySelector('[data-restart], [data-new-game]').onclick = fresh ? onNewGame : onRestart;
      dialog.append(body);
    } else if (page === 'audio') {
      const body = document.createElement('div');
      body.className = 'wf-mixer';
      body.innerHTML = `<p>Hear tower calls near Blue airfields and Mandarin warnings during a J-20 intercept. Use 1× to follow a whole exchange.</p>
        <label>Radio calls <output></output><input type="range" min="0" max="100" data-level="radio" aria-label="Air traffic control volume"></label>
        <label>Fighter takeoffs <output></output><input type="range" min="0" max="100" data-level="jets" aria-label="Fighter takeoff volume"></label>
        <label>Ambience and effects <output></output><input type="range" min="0" max="100" data-level="ambient" aria-label="Ambience and effects volume"></label>
        <label><input type="checkbox" data-captions> Radio captions</label>
        <button type="button" class="wf-primary" data-test>Radio check</button>
        <p role="status"></p>`;
      dialog.append(body);
      const status = body.querySelector('[role=status]');
      function apply(key, value) {
        status.textContent = '';
        audio.set(key, value).catch(() => { status.textContent = 'Audio is unavailable. Radio captions still work.'; });
      }
      for (const slider of body.querySelectorAll('[data-level]')) {
        const key = slider.dataset.level, output = slider.parentNode.querySelector('output');
        const read = () => { output.value = +slider.value ? slider.value + '%' : 'Muted'; };
        slider.value = audio.settings[key]; read();
        slider.oninput = () => { read(); apply(key, slider.valueAsNumber); };
      }
      const captions = body.querySelector('[data-captions]');
      captions.checked = audio.settings.captions;
      captions.onchange = () => apply('captions', captions.checked);
      body.querySelector('[data-test]').onclick = () => {
        if (!audio.settings.radio) { status.textContent = 'Raise air traffic control volume to hear a radio check.'; return; }
        audio.check(text => { status.textContent = text; });
      };
    } else {
      const menu = document.createElement('div');
      menu.className = 'wf-pause-actions';
      function choice(key, name, hint, run) {
        const button = document.createElement('button');
        button.type = 'button'; button.dataset.choice = key; button.setAttribute('aria-label', name);
        button.innerHTML = `<span>${name}</span><small>${hint}</small>`;
        button.onclick = run; menu.append(button);
      }
      choice('resume', 'Return to game', '↵', () => close());
      choice('save', titles.save, 'Ctrl / ⌘ S', () => show('save'));
      choice('load', titles.load, '›', () => show('load'));
      choice('audio', titles.audio, '›', () => show('audio'));
      if (onMap) choice('map', 'Return to map', '↵', () => { close(); onMap(); });
      choice('new', 'New Game', 'New seed', () => show('new'));
      choice('restart', 'Restart Game', 'Same seed', () => show('restart'));
      dialog.append(menu);
    }
    dialog.scrollTop = 0;
    if (!dialog.open) dialog.showModal();
    const target = dialog.querySelector(`[data-choice="${focus || 'resume'}"], .wf-save-new input, [data-level], [data-cancel], .wf-save:not(.auto) button`);
    (target || dialog.querySelector('[data-back]')).focus({preventScroll: true});
  }
  dialog.addEventListener('cancel', e => { e.preventDefault(); back(); });
  dialog.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.preventDefault(); if (!e.repeat) back(); }
    e.stopPropagation();
  });
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) back();
  });
  show(initial);
  function updateTime() {
    const node = dialog.querySelector('[data-clock]');
    const label = clockText(clock.t) + 'Z · ' + (clock.playing ? clock.rate + '× live' : 'End');
    if (node && node.textContent !== label) node.textContent = label;
  }
  return {close, back, updateTime, refresh: () => saveView?.refresh()};
}
