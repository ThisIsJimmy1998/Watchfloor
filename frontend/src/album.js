import { displayAssessmentsAt } from './assessments.js';

// Keep historical results distinct for scoring. Older designs do not
// necessarily show the features used to describe a current photograph.
const archivedTypes = new Map([
  ['Onyx destroyer', 'Archived ship'], ['Ember frigate', 'Archived ship'],
  ['Kestrel fighter', 'Archived jet'], ['Morrow fighter', 'Archived jet'],
]);
const silhouettes = new Set([
  'Survey vessel', 'Support vessel', 'Floating transfer vessel', 'Container ship', 'Twin-engine jet',
  'Rescue vessel', 'Research vessel', 'Ship with enclosed deck', 'Ship carrying boats',
  'Jet aircraft', ...archivedTypes.keys(),
]);
const shoreSites = new Set(['Shipyard', 'Solar farm', 'Coastal wind farm',
  'HQ-9B surface-to-air missile battery', 'Laser dazzler site']);
const clearAt = 85;
const escape = text => text.replace(/[&<>"']/g, c =>
  ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));

function typeList(types) {
  const counts = new Map();
  for (const type of types) {
    const label = archivedTypes.get(type) || type;
    counts.set(label, (counts.get(label) || 0) + 1);
  }
  return [...counts].map(([label,count]) =>
    `<span>${escape(label)}${count > 1 ? ' (' + count + ' types)' : ''}</span>`).join('');
}

const style = `<style>
.wf-album{margin:12px 0;color:#d4dfe6;border-block:1px solid #43535e;font:12px/1.45 system-ui,sans-serif;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.wf-album summary{cursor:pointer;padding:11px 0;color:#eef3f6;font-weight:550}
.wf-album summary:focus-visible{outline:2px solid #b3cbd8;outline-offset:2px}
.wf-album summary:hover{text-decoration:underline}
.wf-album .points{float:right;margin-left:8px;color:#c0ced7}
.wf-album ol{margin:0;padding:0;list-style:none}
.wf-album li{border-top:1px solid #2c3e49;padding:9px 0;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 10px}
.wf-album li>span{font-weight:550}
.wf-album li div,.wf-album .guide{grid-column:1/-1;color:#afc0ca}
.wf-album li div>span{display:block}
.wf-album .guide{border-top:1px solid #2c3e49;padding:9px 0;font-size:11px}
</style>`;

export function albumHTML(world, t) {
  const coastal = Boolean(world.coastStops?.length);
  const found = new Set(), sites = new Set(), contacts = new Map();
  let best = null;
  for (const row of displayAssessmentsAt(world, t)) {
    const {alias, answer, correct, expected, mode, quality} = row;
    if (!correct || answer !== expected || !alias.trim()) continue;
    const site = answer === 'Boat repair yard' ? 'Shipyard' : answer;
    if (coastal && shoreSites.has(site)) {
      sites.add(site);
    } else if (silhouettes.has(answer)) {
      found.add(answer);
      if (!contacts.has(alias)) contacts.set(alias, new Set());
      if (mode === 'EO' || mode === 'SAR' || mode === 'RADAR') contacts.get(alias).add(mode==='RADAR'?'SAR':mode);
    } else continue;
    // Match the whole percentage displayed during image review.
    if (quality != null) best = Math.max(best ?? 0, Math.round(quality * 100));
  }

  let filters = 0, subject = '';
  for (const [alias, modes] of contacts) {
    if (modes.size <= filters) continue;
    filters = modes.size;
    subject = escape(alias) + ' · ' + (filters === 2 ? 'EO + SAR' :
      modes.has('EO') ? 'EO recorded, SAR pending' : 'SAR recorded, EO pending');
  }
  const complete = found.size >= 5, paired = filters === 2, clear = best >= clearAt;
  const coastComplete = sites.size === shoreSites.size;
  const goals = Number(complete) + Number(paired) + Number(clear) + Number(coastComplete);
  const score = 10 * (found.size + sites.size) + 5 * contacts.size + (paired ? 10 : 0) + (clear ? 10 : 0);
  const guide = coastal
    ? 'Each distinct type or shore site counts for 10 points.'
    : 'Each distinct type counts for 10 points.';
  const row = (title, value, detail) => `<li>
    <span>${title}</span><span>${value}</span><div>${detail}</div></li>`;

  return `<details class="wf-album">
    <summary><span class="points">${score} pts</span>Photo album · ${goals}/${coastal ? 4 : 3} goals</summary>
    ${style}
    <ol>
      ${row('Vessel and aircraft types', Math.min(5,found.size) + '/5',
        typeList(found) || 'No confirmed matches.')}
      ${coastal ? row('Shore sites', sites.size + '/' + shoreSites.size,
        typeList(sites) || 'No confirmed sites.') : ''}
      ${row('One contact, two filters', filters + '/2',
        subject || 'Match the same contact in EO and SAR.')}
      ${row('Best photo quality', best == null ? '—' : best + '%',
        'Only confirmed matches count toward the ' + clearAt + '% threshold.')}
    </ol>
    <div class="guide">${guide} Each vessel or aircraft contact adds 5. The filter and quality goals add 10 each.</div>
  </details>`;
}
