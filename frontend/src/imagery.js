import {frameEdges, noseInFrame} from './photo-angle.js';
import './imagery.css';
import {redFlight} from './red-fleet.js';
import {vesselClass} from './vessel-class.js';
import { adjustPlayback, clamp, clockText, RATES } from './timeline.js';
import { captureCaption, captureConditions } from './photo-history.js';
import { downloadPrint, reviewTones } from './photo-print.js';

const vessels = [
  ['Survey vessel', 'A-frame and reel', 'The yellow frame spans the stern. A cable runs from a large reel up to the crossbar.'],
  ['Support vessel', 'Crane and crates', 'A single yellow crane reaches back over the work deck beside two rows of strapped crates.'],
  ['Floating transfer vessel', 'Parallel pipes', 'Long parallel pipes cross a rust-red deck between rows of circular fittings.'],
  ['Container ship', 'Two deck cranes', 'Two cranes stand on opposite sides of the cargo bays.'],
  ['Rescue vessel', 'Paired launches', 'Two small launches sit side by side behind the bridge.'],
  ['Research vessel', 'Domes and sample cage', 'Two white domes stand behind the bridge. A round sampling cage hangs from a tall lattice frame at the stern.'],
  ['Ship with enclosed deck', 'Closed boat shed', 'A broad roof and shutter doors enclose the space just forward of the stern.'],
  ['Ship carrying boats', 'Open boat deck', 'Two boats hang above the open deck, one on each side of a narrow walkway.'],
];

function airQuestion(t, orbital) {
  const {featureIndex,accepted} = noseInFrame(t,orbital);
  const subjects = ['Jet aircraft','Glider','Helicopter','Propeller aircraft'];
  const sides = accepted.map(i=>frameEdges[i].toLowerCase()).join(' and ');
  const cue = accepted.length > 1
    ? 'The main subject is a jet. Its nose points between the ' + sides + ' edges of the photo.'
    : 'The main subject is a jet. Its nose points toward the ' + sides + ' edge of the photo.';
  return {
    category:'description', index:0, featureIndex, accepted,
    prompt:'Where does the nose point?',
    options:subjects.map((label,i)=>[label,frameEdges[i],cue]),
  };
}

const shoreSites = [
  ['Shipyard', 'Gantry and cradle', 'A travelling gantry spans the slipway. Scaffolding surrounds a steel hull on blocks beside the ribbed fabrication halls.'],
  ['Solar farm', 'Rows of blue panels', 'The blue panels form parallel rows beside the service sheds. Look for the gaps between rows.'],
  ['Coastal wind farm', 'Three tall rotors', 'Three towers rise above the shore. Look for the long blades meeting at a hub on each tower.'],
  ['Greenhouses', 'Glass roof ridges'],
];

// Air-defence and counterspace sites share a second set. The launcher's
// chassis separates the two missile systems: a rigid truck or a semi-trailer.
const defenceSites = [
  ['HQ-9B surface-to-air missile battery', 'Canisters on rigid 8×8 trucks', 'Four launch vehicles stand around a flat-faced radar. Each is one rigid 8×8 truck that carries four long canisters and raises them at the rear.'],
  ['S-400 surface-to-air missile battery', 'Canisters on semi-trailers'],
  ['Laser dazzler site', 'Dome with an open slit', 'A white dome with an open slit stands on the flat roof of the main building. A smaller dome and a row of cooling fans stand beside it.'],
  ['Satellite ground station', 'Large dish antennas'],
];

const icon = path => `<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18"
  fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`;

// Small sketches of the distinguishing features, in the same order as the choices.
const hull = 'M2 22h36l7-3-4 9H6zm29 0V11h9l-1 9m-8-5h8m-5-4V6m-2 0h4';
const decks = [
  'M5 22V9h21v13M2 9h27M12 22a4 4 0 1 1 8 0M16 18l10-9',
  'M3 22v-5h9v5m2 0v-5h8v5m2 0V11h4v11M26 11 8 5l-2 2 18 7M7 7v6',
  'M3 20V11h25v9M3 14h25M3 17h25M8 11V7h4v4m8 0V7h4v4',
  'M5 22V9h3v13M5 9l9-6M8 11l6-8m1 19V9h3v13m-3-13 9-6-6 8M20 22v-6h9v6M10 22v-6h3v6',
  'M3 20h11l-2-4H4zm13 0h12l-3-4h-8zM4 15h8m6 0h7M7 15v-3h3v3m11 0v-3h3v3M6 25h5',
  'M4 22V3h8v19M4 4l8 6-8 5 8 6M4 4H1v11m0 0h5v5H1zM24 22v-7h6v7M24 15a3 3 0 1 1 6 0m-8 0a3 3 0 1 0-6 0v7',
  'M3 22V9h21l4 5v8M6 22v-9h15v9M6 16h15M6 19h15',
  'M3 22V11h2v11M5 12h9M7 15h18l-4 5H10zM11 15l2-4h6l2 4',
].map(deck => hull + deck);
const shoreline = [
  // Rail-mounted gantry spanning the hull beside the assembly hall.
  'M2 28h44M4 28 6 7h2l1 21m17 0 1-21h2l2 21M2 3h30v4H2zM16 7v5l-2 2h4M10 18h15l-3 5h-9zM14 23v5m7-5v5M33 28V12l6-2 7 2v16m-10-1v-9h7v9m-7-6h7',
  // Two gridded banks of panels and a low sun.
  'M2 28h44M6 12h15l-3 11H3zM10 12 7 23m10-11-3 11M5 17h14M10 23v5M29 12h15l-3 11H26zM33 12l-3 11m10-11-3 11M28 17h14m-9 6v5M20 8a4 4 0 1 1 8 0m-12 0h-2m18 0h2M18 4l-2-2m14 2 2-2',
  // Three turbines with staggered hubs.
  'M2 28h44M8 28l1-13 1 13M9 15V8m0 7-6 4m6-4 6 4M23 28l1-17 1 17M24 11V2m0 9-8 5m8-5 8 5M38 28l1-13 1 13M39 15V8m0 7-6 4m6-4 6 4',
  // Adjoining glasshouses with a continuous line of panes.
  'M3 28V13l10-8 11 8 11-8 10 8v15zM3 13h42M3 20h42M8 9v19M13 5v23M18 9v19M24 13v15M30 9v19M35 5v23M40 9v19',
];

const wheel = x => `M${x-2} 26.5a2 2 0 1 0 4 0 2 2 0 1 0-4 0`;
const emplacements = [
  // Rigid launcher: cab, deck and four axles in one vehicle, canisters raised at the tail.
  'M2 29h44M3 28V4h6v24M6 4v24M10 24h31v-4H10zM33 20v-7h6l2 4v3' + [13,19,30,37].map(wheel).join(''),
  // Tractor and semi-trailer: a gap and a step between the two, canisters at the trailer's tail.
  'M2 29h44M3 28V3h6v25M6 3v25M10 22h21v-3h-4M35 24h9v-5l-2-5h-5v10m-6-2v2h4' + [13,18,34,39,43].map(wheel).join(''),
  // Flat-roofed building, slit dome and a beam; a smaller dome on a pier.
  'M2 29h44M5 29V18h28v11M12 18a8 8 0 0 1 16 0M19 11l2 7m2-8 4-8M9 22h4v4H9zm8 0h4v4h-4zM37 29v-6h7v6m-7-6a3.5 3.5 0 0 1 7 0',
  // Two steerable dishes on pedestals.
  'M2 29h44M13 29v-9M6 12a8 8 0 0 0 14 6zM13 15l4-5M35 29v-7M29 15a7 7 0 0 0 12 5zM35 18l3-4',
];

function questionFor(asset, t=0, orbital=false) {
  if (asset.kind === 'shore' && (asset.theme === 'sam' || asset.theme === 'laser')) {
    return {category:'shore site', options:defenceSites, sketches:emplacements, index:asset.theme === 'sam' ? 0 : 2};
  }
  if (asset.kind === 'shore') {
    return {category:'shore site', options:shoreSites, sketches:shoreline, index:{yard:0, solar:1, wind:2}[asset.theme]};
  }
  if (redFlight(asset)) return airQuestion(t, orbital);
  // Keep several deck arrangements in the same comparison set.
  const type = {survey:0,support:1,transfer:2,container:3,rescue:4,research:5,onyx:6,ember:7}[vesselClass(asset)];
  const even = Number(asset.id.split('-').at(-1)) % 2 === 0;
  const set = type>=6 || type===0 || type===1 ? [0,6,1,7]
    : type<4 ? (even ? [7,6,2,3] : [0,1,2,3])
    : even ? [4,5,6,7] : [0,6,4,5];
  return {category:'vessel', options:set.map(i=>vessels[i]), sketches:set.map(i=>decks[i]), index:set.indexOf(type)};
}

function sketch(path) {
  return `<svg viewBox="0 0 48 32" width="52" height="35" stroke="currentColor" stroke-width="1.3"
    stroke-linejoin="round" stroke-linecap="round" fill="none" aria-hidden="true">
    <path d="${path}"/></svg>`;
}

// Sample once, then update the histogram without reading the full canvas on each adjustment.
function histogram(frame, path, describe) {
  const sample = document.createElement('canvas');
  sample.width = 112;
  sample.height = 72;
  const ctx = sample.getContext('2d');
  ctx.drawImage(frame, 0, 0, sample.width, sample.height);
  const {data} = ctx.getImageData(0, 0, sample.width, sample.height);
  return (gain, contrast) => {
    const bins = new Uint16Array(64);
    const tones = reviewTones(gain, contrast);
    for (let i = 0; i < data.length; i += 4) {
      const luma = .2126 * tones[data[i]] + .7152 * tones[data[i+1]] + .0722 * tones[data[i+2]];
      bins[Math.floor(luma / 4)]++;
    }
    // Diagnose the original photograph once, independent of review adjustments.
    if (describe) {
      const percentile = fraction => {
        let remaining = fraction * data.length / 4;
        return bins.findIndex(count => (remaining -= count) <= 0);
      };
      describe(percentile(.1), percentile(.5), percentile(.9));
      describe = null;
    }
    const peak = Math.max(...bins);
    path.setAttribute('d', Array.from(bins, (n, i) => `M${i} 32v-${Math.round(31 * Math.sqrt(n/peak))}`).join(''));
  };
}

// This guidance only sees the recorded conditions and sampled brightness.
function guidance(quality, {weather, interference, darkness, detail, framing} = {}, low, mid, high) {
  if (framing < .45) return 'Tight crop or off-center subject. Check the edges for missing features.';
  if (interference > .5) return 'Interference can break up outlines. Check that lines connect across the frame.';
  if (mid < 14 || darkness > .65) return 'Dark frame. Raise exposure to separate shapes in shadow.';
  if (mid > 51) return 'Bright frame. Lower exposure to check the highlights.';
  if (high - low < 10 || weather > .55) return 'Try more contrast to separate faint outlines from the background.';
  if (detail < .5 || quality < .6) return 'Fine details may be lost. Compare large shapes before deciding.';
  return 'Check the edges of the frame and the details in shadow.';
}

function setupTones(get, frame, describe) {
  const exposure = get('[data-exposure]'), contrast = get('[data-contrast]');
  const reset = get('[data-neutral]'), view = get('.im-view');
  const plot = histogram(frame, get('.im-histogram path'), describe);
  let tones;
  function adjust() {
    const ev = exposure.valueAsNumber, delta = contrast.valueAsNumber;
    const gain = 2 ** ev, slope = 1 + delta / 100;
    tones = {gain, contrast:slope};
    reset.disabled = !ev && !delta;
    view.style.setProperty('--tones', reset.disabled ? 'none' : `brightness(${gain}) contrast(${slope})`);
    get('[data-ev]').textContent = (ev > 0 ? '+' : '') + ev.toFixed(1) + ' EV';
    get('[data-percent]').textContent = (delta > 0 ? '+' : '') + delta + '%';
    plot(gain, slope);
  }
  reset.onclick = () => {
    exposure.value = contrast.value = '0';
    adjust();
    exposure.focus({preventScroll:true});
  };
  exposure.oninput = contrast.oninput = adjust;
  adjust();
  return () => tones;
}

export function mountImagery(container, {asset, alias, source, mode, quality, conditions, t, orbital=false, frame, shotId, storage, onClose, onSubmit, previousShot, comparisons=[], loadComparison, onRetake, clock, onPlayback}) {
  conditions = captureConditions(conditions);
  const featureOrder = [2, 0, 3, 1];
  const previous = document.activeElement;
  const {category, options, sketches, index, accepted=[index], prompt='Which feature can you see?'} =
    questionFor(asset, t, orbital);
  const [expected, , cue] = options[index];
  const root = document.createElement('section');
  root.className = 'wf-imagery';
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  root.setAttribute('aria-label', 'Image review');
  root.innerHTML = `
    <header class="im-top">
      ${clock ? `<div class="im-watch" role="group" aria-label="Watch playback">
        <div><b></b><time aria-label="Watch time"></time></div>
        <button type="button" data-slower aria-label="Slower playback" title="Slower playback">${icon('M11 6l-8 6 8 6zM21 6l-8 6 8 6z')}</button>
        <button type="button" data-playback></button>
        <button type="button" data-faster aria-label="Faster playback" title="Faster playback">${icon('M3 6l8 6-8 6zM13 6l8 6-8 6z')}</button>
      </div>` : '<div class="im-title im-label">Image review</div>'}
      <div class="im-meta"><strong class="im-contact"></strong><span class="im-source"></span></div>
      <div class="im-readings"><div class="im-quality"></div><time aria-label="Capture time">Photo ${clockText(t)}Z</time></div>
      <button type="button" data-print aria-label="Save print as PNG" title="Save the full current photo with your adjustments as a framed PNG">${icon('M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5')}<span>Save print</span></button>
      <button type="button" data-retake hidden aria-label="Retake photo" title="Retake photo">${icon('M3 7h4l2-3h6l2 3h4v13H3zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0')}<span>Retake</span></button>
      <button type="button" data-close aria-label="Close image review" title="Close (Esc)">${icon('M6 6l12 12M6 18 18 6')}</button>
    </header>
    <div class="im-workspace">
      <div class="im-storage" id="im-storage" role="status"></div>
      <div class="im-view">
        <div class="im-film" role="img" aria-label="Captured image of the contact"></div>
        <div class="im-comparison" hidden>
          <div class="im-mask"><img class="im-film" draggable="false" alt="Previous photograph"></div>
          <span class="im-prior"></span>
          <span class="im-current"></span>
          <select class="im-picker" aria-label="Earlier photo to compare" hidden></select>
          <div class="im-divider" role="slider" aria-label="Comparison divider" tabindex="0" aria-valuemin="0" aria-valuemax="100">
            ${icon('M9 8l-4 4 4 4m6-8 4 4-4 4')}</div>
        </div>
        <div class="im-print-status" role="status" aria-atomic="true"></div>
      </div>
      <div class="im-tools" role="group" aria-label="Image controls">
        <div class="im-zoom">
          <button type="button" data-out aria-label="Zoom out" title="Zoom out (−)">${icon('M5 12h14')}</button>
          <output aria-label="Magnification" aria-live="off"></output>
          <button type="button" data-in aria-label="Zoom in" title="Zoom in (+)">${icon('M5 12h14M12 5v14')}</button>
          <button type="button" data-reset aria-label="Fit to view" title="Fit to view (0)">${icon('M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5')} Fit</button>
        </div>
        <button type="button" data-compare hidden aria-pressed="false" aria-label="Compare with previous photo">${icon('M10 5H3v14h7M14 5h7v14h-7M12 2v20')} Compare</button>
        <div class="im-tones">
          <svg class="im-histogram" aria-hidden="true" viewBox="0 0 64 32" preserveAspectRatio="none"><title>Current photo · brightness distribution</title><path/></svg>
          <label>Exposure <span data-ev></span><input type="range" aria-label="Exposure" data-exposure min="-2" max="2" step=".1" value="0"></label>
          <label>Contrast <span data-percent></span><input type="range" aria-label="Contrast" data-contrast min="-80" max="80" value="0"></label>
          <button type="button" data-neutral aria-label="Reset adjustments" title="Reset exposure and contrast">${icon('M3 11a9 9 0 1 1 2 7M3 5v6h6')}</button>
        </div>
      </div>
    </div>
    <div class="im-panel">
      <span class="im-step im-label">Visual identification</span>
      <div class="im-intro">
        <div class="im-mobile-heading">
          <span class="im-prompt">Zoom to 1.5× to inspect</span>
          <button type="button" class="im-details-toggle" aria-controls="im-details" aria-expanded="false">
            Image details ${icon('M6 9l6 6 6-6')}
          </button>
        </div>
        <div id="im-details">
          <h2>What’s in the frame?</h2>
          <p class="im-guidance"></p>
          <div class="im-capture">${captureCaption({quality, conditions})}</div>
        </div>
      </div>
      <div role="group" aria-label="Observed feature">
        <h3>${prompt} <span class="im-locked">Zoom to 1.5×</span></h3>
        <div class="im-features">${featureOrder.map((i,j) =>
          `<button type="button" class="im-feature" aria-pressed="false" disabled><b aria-hidden="true">${'ABCD'[j]}</b>${options[i][1]}</button>`).join('')}</div>
      </div>
      <div role="group" aria-label="Subject">
        <h3>Which ${category} fits?</h3>
        <div class="im-options">${options.map(([label], i) =>
          `<button type="button" class="im-option" aria-pressed="false" disabled><b aria-hidden="true">${i+1}</b><span>${label}</span>${sketches ? sketch(sketches[i]) : ''}</button>`).join('')}</div>
      </div>
      <div class="im-note">
        <div role="status" aria-atomic="true">
          <strong>Zoom to 1.5× to inspect the photo.</strong>
          <p>Scroll, pinch or press + to zoom. Drag to pan.</p>
          <div class="im-credit" hidden><strong></strong><p></p></div>
        </div>
        <div class="im-actions">
          <button type="button" data-skip>Leave unassessed</button>
          <button type="button" data-check disabled>Check match</button>
          <button hidden type="button" data-done>Back to globe ${icon('M3 12h18m-6-6 6 6-6 6')}</button>
        </div>
      </div>
    </div>`;
  const get = selector => root.querySelector(selector);
  // The capture timestamp and frame stay fixed even as the watch moves.
  function updateTime() {
    if (!clock) return;
    const {playing,rate,t:now} = clock;
    const state = !playing ? 'Paused' : rate < 0 ? 'Rewind' : 'Live';
    get('.im-watch b').textContent = state+' · '+Math.abs(rate)+'×';
    get('.im-watch time').textContent = clockText(now)+'Z';
    const toggle = get('[data-playback]');
    const title = playing ? 'Pause (P)' : 'Play (P)';
    if (toggle.title !== title) {
      toggle.title = title;
      toggle.setAttribute('aria-label',title);
      toggle.innerHTML = icon(playing ? 'M8 5v14M16 5v14' : 'M7 4l12 8-12 8z');
    }
    get('[data-slower]').disabled = Math.abs(rate) <= RATES[0];
    get('[data-faster]').disabled = Math.abs(rate) >= RATES.at(-1);
  }
  function playback(action) {
    adjustPlayback(clock,action);
    updateTime();
    onPlayback?.();
  }
  if (clock) {
    get('[data-playback]').onclick = () => playback('toggle');
    get('[data-slower]').onclick = () => playback('slower');
    get('[data-faster]').onclick = () => playback('faster');
    updateTime();
  }
  const view = get('.im-view'), film = get('.im-film'), done = get('[data-done]');
  const check = get('[data-check]'), skip = get('[data-skip]');
  const details = get('.im-details-toggle');
  let expanded = false;
  details.onclick = () => {
    expanded = !expanded;
    details.setAttribute('aria-expanded', String(expanded));
  };
  const features = [...root.querySelectorAll('.im-feature')];
  const choices = [...root.querySelectorAll('.im-option')];
  const zoomIn = get('[data-in]'), zoomOut = get('[data-out]');
  get('.im-contact').textContent = alias;
  get('.im-source').textContent = source?.name || (typeof source === 'string' ? source : 'Captured image');
  get('.im-quality').textContent = 'Quality ' + Math.round(clamp(quality,0,1)*100) + '%';
  const retake = get('[data-retake]');
  retake.hidden = !onRetake;
  retake.onclick = () => {
    if (closed || retake.hidden || !onRetake) return;
    cleanup();
    onRetake();
  };
  const tones = setupTones(get, frame, (low, mid, high) => {
    get('.im-guidance').textContent = guidance(quality, conditions, low, mid, high);
  });
  const print = get('[data-print]'), status = get('.im-print-status');
  const warning = {
    failed: 'Photo could not be saved. Use Save print before leaving this review.',
    session: 'Photo saved for this session only. Use Save print to keep a copy.',
    'outside-roll': 'The roll already holds 10 later photos. You can still check this match. Use Save print to keep a copy.'
  }[storage];
  if (warning) {
    get('.im-storage').textContent = warning;
    root.setAttribute('aria-describedby', 'im-storage');
    print.setAttribute('aria-describedby', 'im-storage');
  }
  let messageTimer, printing = false;
  print.onclick = async () => {
    if (closed || printing) return;
    printing = true;
    clearTimeout(messageTimer);
    print.setAttribute('aria-busy', 'true');
    status.textContent = 'Preparing print…';
    try {
      await downloadPrint(frame, {alias, mode, t, shotId, quality, conditions, ...tones()});
      status.textContent = 'PNG download started';
    } catch {
      status.textContent = 'Couldn’t save the print. Try again.';
    } finally {
      printing = false;
      print.setAttribute('aria-busy', 'false');
      if (!closed) messageTimer = setTimeout(() => { status.textContent = ''; }, 3500);
    }
  };
  film.append(frame);
  container.append(root);

  let zoom = 1, x = 0, y = 0, width = 0, height = 0;
  let panX = 0, panY = 0;
  let ready = false, answered = false, closed = false;
  const pointers = new Map();
  const comparison = get('.im-comparison'), prior = get('.im-mask img');
  const compare = get('[data-compare]'), divider = get('.im-divider'), picker = get('.im-picker');
  let split = 50;
  function reveal(percent) {
    split = clamp(Math.round(percent), 0, 100);
    comparison.style.setProperty('--split', split + '%');
    divider.setAttribute('aria-valuenow', split);
    divider.setAttribute('aria-valuetext', split + '% previous photo');
  }
  if (previousShot?.url) {
    get('.im-current').textContent = 'Current · ' + clockText(t) + 'Z\n' + alias;
    prior.onload = () => { compare.hidden = false; };
    const describe = row => [row.alias, row.source, row.mode, clockText(row.t)+'Z'].filter(Boolean).join(' · ');
    function showReference(row) {
      const description=describe(row);
      get('.im-prior').textContent = 'Previous · ' + clockText(row.t) + 'Z\n' + [row.alias,row.mode].filter(Boolean).join(' · ');
      prior.alt = 'Previous photograph · ' + description;
      compare.title = 'Compare with ' + description;
      prior.src = row.url;
    }
    showReference(previousShot);
    // Keep a single decoded reference in view. Never load the entire roll
    // into the comparison or let a slow decode override a newer selection.
    if(comparisons.length>1 && loadComparison) {
      let current=0, generation=0;
      for(const [i,row] of comparisons.entries()){
        const option=document.createElement('option');
        option.value=String(i);
        option.textContent=(i+1)+'  ·  '+describe(row);
        picker.append(option);
      }
      picker.hidden=false;
      picker.onchange=async()=>{
        const index=Number(picker.value), request=++generation;
        picker.setAttribute('aria-busy','true');
        let shot;
        try {shot=index===0 ? previousShot : await loadComparison(comparisons[index]);}
        catch { /* The previous frame remains available on a failed decode. */ }
        if(closed || request!==generation)return;
        picker.setAttribute('aria-busy','false');
        if(shot?.url) {
          current=index;
          showReference(shot);
        } else {
          picker.value=String(current);
          clearTimeout(messageTimer);
          status.textContent='Couldn’t open that photo. The previous photo is still shown.';
          messageTimer=setTimeout(()=>{status.textContent='';},3500);
        }
      };
    }
    compare.onclick = () => {
      comparison.hidden = !comparison.hidden;
      compare.setAttribute('aria-pressed', String(!comparison.hidden));
      reveal(50);
    };
    divider.onpointerdown = e => {
      if (e.button) return;
      divider.setPointerCapture(e.pointerId);
      divider.focus({preventScroll:true});
    };
    divider.onpointermove = e => {
      if (!divider.hasPointerCapture(e.pointerId)) return;
      const rect = view.getBoundingClientRect();
      reveal((e.clientX - rect.left) / rect.width * 100);
    };
  }
  function note(title, detail) {
    get('.im-note strong').textContent = title;
    get('.im-note p').textContent = detail;
  }
  function render() {
    const limitX = Math.max(0, (width * zoom - view.clientWidth) / 2);
    const limitY = Math.max(0, (height * zoom - view.clientHeight) / 2);
    x = clamp(x, -limitX, limitX);
    y = clamp(y, -limitY, limitY);
    view.style.setProperty('--position', `translate(${x}px,${y}px) scale(${zoom}) translate(-50%,-50%)`);
    get('output').value = (Math.floor(zoom*10)/10).toFixed(1) + '×';
    zoomOut.disabled = zoom <= 1;
    zoomIn.disabled = zoom >= 6;
    if (!ready && zoom >= 1.5) {
      ready = true;
      get('.im-locked').hidden = true;
      get('.im-prompt').textContent = 'Review photo';
      [...features, ...choices].forEach(button => button.disabled = false);
      note('Select a feature and a subject.', 'Use A–D and 1–4, or select above.');
    }
  }
  function resize() {
    const scale = Math.min(view.clientWidth / frame.width, view.clientHeight / frame.height);
    if (!scale) return;
    width = scale * frame.width;
    height = scale * frame.height;
    // A wider view can temporarily fit the entire image. Clamp the display
    // without forgetting where the user panned before rotating the phone.
    x = panX * width;
    y = panY * height;
    view.style.setProperty('--width', width + 'px');
    view.style.setProperty('--height', height + 'px');
    render();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(view);
  resize();

  // Preserve the image point under the cursor or midpoint of a pinch.
  function move(factor, anchorX = 0, anchorY = 0, dx = 0, dy = 0) {
    const next = clamp(zoom * factor, 1, 6);
    x = anchorX + (x - anchorX) * next / zoom + dx;
    y = anchorY + (y - anchorY) * next / zoom + dy;
    const zoomChanged = next !== zoom;
    zoom = next;
    render();
    if (width && (zoomChanged || dx)) panX = x / width;
    if (height && (zoomChanged || dy)) panY = y / height;
  }
  function reset() { zoom = 1; x = y = panX = panY = 0; render(); }
  zoomIn.onclick = () => move(1.5);
  zoomOut.onclick = () => move(1/1.5);
  get('[data-reset]').onclick = reset;
  view.addEventListener('wheel', e => {
    if(e.target===picker)return;
    e.preventDefault();
    const rect = view.getBoundingClientRect();
    const delta = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? rect.height : 1);
    move(Math.exp(-clamp(delta, -160, 160) * .0042), e.clientX - rect.left - rect.width/2, e.clientY - rect.top - rect.height/2);
  }, {passive:false});
  function gesture() {
    const [a, b = a] = pointers.values();
    return [(a.clientX+b.clientX)/2, (a.clientY+b.clientY)/2, Math.max(1, Math.hypot(a.clientX-b.clientX, a.clientY-b.clientY))];
  }
  view.onpointerdown = e => {
    if (e.button || pointers.size >= 2 || e.target===picker || divider.contains(e.target)) return;
    view.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, e);
  };
  view.onpointermove = e => {
    if (!pointers.has(e.pointerId)) return;
    const [ax, ay, distance] = gesture();
    pointers.set(e.pointerId, e);
    const [bx, by, next] = gesture(), rect = view.getBoundingClientRect();
    move(next/distance, ax-rect.left-rect.width/2, ay-rect.top-rect.height/2, bx-ax, by-ay);
  };
  view.onpointerup = view.onpointercancel = view.onlostpointercapture = e => pointers.delete(e.pointerId);

  let feature, subject;
  function select(group, i) {
    if (!ready || answered || closed) return;
    if (group === features) feature = featureOrder[i];
    else subject = i;
    group.forEach((button,j) => button.setAttribute('aria-pressed', String(i === j)));
    check.disabled = feature == null || subject == null;
    note(feature == null ? 'Select a feature.' : subject == null ? 'Select a subject.' : 'Ready to check.',
      [options[feature]?.[1], options[subject]?.[0]].filter(Boolean).join(' · '));
  }
  check.onclick = () => {
    if (!ready || answered || closed || feature == null || subject == null) return;
    answered = true;
    root.classList.add('im-reviewed');
    get('.im-prompt').textContent = 'Photo reviewed';
    retake.hidden = skip.hidden = check.hidden = true;
    const observedCorrect = accepted.includes(feature);
    const correct = subject === index && observedCorrect;
    const answer = options[subject][0], observed = options[feature][1];
    function mark(button, j, selected, valid) {
      button.disabled = true;
      if (!valid && j !== selected) return;
      button.classList.add(valid ? 'match' : 'miss');
      button.querySelector('b').innerHTML = icon(valid ? 'M5 12l4 4L19 6' : 'M6 6l12 12M6 18 18 6');
    }
    choices.forEach((button,j) => mark(button, j, subject, j === index));
    features.forEach((button,j) => mark(button, featureOrder[j], feature, accepted.includes(featureOrder[j])));
    const reason = correct ? 'Match' : subject === index ? 'Feature mismatch'
      : observedCorrect ? 'Subject mismatch' : 'No match';
    const explanation = (observedCorrect ? 'Feature confirmed' : 'Feature mismatch') +
      ' (“' + observed + '”). ' + cue;
    note(reason + ' · ' + expected, explanation);
    done.hidden = false;
    const credit = onSubmit({correct, answer, expected, cue:explanation, observed, ...(conditions ? {conditions} : {})});
    // Assessment and assignment credit are separate. Only the caller knows
    // whether this photo meets the requirements of the selected PIR.
    if (typeof credit?.pirId === 'string' && typeof credit.eligible === 'boolean' &&
        typeof credit.reason === 'string') {
      const status = get('.im-credit');
      get('.im-credit strong').textContent = credit.pirId + (credit.eligible ? ' · Qualifies' : ' · No credit');
      get('.im-credit p').textContent = credit.reason;
      status.classList.add(credit.eligible ? 'qualifies' : 'uncredited');
      status.hidden = false;
      if (correct && !credit.eligible && onRetake) {
        get('.im-actions').append(retake);
        retake.hidden = false;
      }
    }
    // A compact review places the outcome first. On a larger screen focus
    // still follows the bottom action when the findings need scrolling.
    get('.im-panel').scrollTop = 0;
    done.focus();
  };
  function cleanup() {
    if (closed) return;
    closed = true;
    clearTimeout(messageTimer);
    observer.disconnect();
    window.removeEventListener('keydown', key, true);
    root.remove();
    previous?.focus?.({preventScroll:true});
  }
  function close() {
    if (closed) return;
    cleanup();
    onClose();
  }
  function key(e) {
    if (e.altKey || e.metaKey || e.ctrlKey) return;
    e.stopPropagation();
    if (e.key === 'Tab') {
      const controls = [...root.querySelectorAll('button:enabled,input:enabled,select:enabled,[tabindex="0"]')].filter(el => !el.closest('[hidden]') && el.getClientRects().length);
      const at = controls.indexOf(document.activeElement);
      if (at < 0 || at === (e.shiftKey ? 0 : controls.length-1)) {
        e.preventDefault();
        controls[e.shiftKey ? controls.length-1 : 0].focus();
      }
      return;
    }
    if(e.target===picker)return;
    if(clock && e.key.toLowerCase()==='p'){
      e.preventDefault();
      if(!e.repeat)playback('toggle');
      return;
    }
    if (e.target === divider) {
      const position = {ArrowLeft:split-2, ArrowRight:split+2, Home:0, End:100}[e.key];
      if (Number.isFinite(position)) { e.preventDefault(); reveal(position); return; }
    }
    if (e.target.type === 'range' && e.key.startsWith('Arrow')) return;
    const actions = {
      Escape:close, '+':zoomIn.onclick, '=':zoomIn.onclick, '-':zoomOut.onclick, '0':reset,
      ArrowLeft:() => move(1,0,0,48,0), ArrowRight:() => move(1,0,0,-48,0),
      ArrowUp:() => move(1,0,0,0,48), ArrowDown:() => move(1,0,0,0,-48),
    };
    if (/^[1-4]$/.test(e.key)) select(choices, Number(e.key)-1);
    else if (/^[a-d]$/i.test(e.key)) select(features, 'abcd'.indexOf(e.key.toLowerCase()));
    else if (actions[e.key]) { e.preventDefault(); actions[e.key](); }
  }
  get('[data-close]').onclick = done.onclick = skip.onclick = close;
  for (const group of [features, choices]) {
    group.forEach((button,i) => button.onclick = () => select(group, i));
  }
  window.addEventListener('keydown', key, true);
  zoomIn.focus({preventScroll:true});
  return Object.assign(cleanup,{updateTime});
}
