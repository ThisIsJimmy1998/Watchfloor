// Fixed places on the operations map: the targets of open requirements, OPFOR air defences and
// counter-space sites with their reach, the cell's bases and its reporting stations. Each is a
// marker with a label; a site with reach gets a ring on the globe. A requirement whose subject is under way
// is drawn where the analyst's estimate puts it, with the area it could be out by, the dead-reckoned
// track from its datum (`path`), the last report, the analyst's own fixes, the contact an aircraft's crew holds
// and the pattern a crew is searching on (the part flown a solid line, the part to fly a dashed one).
import * as THREE from 'three';
import {destination} from './geo.js';

const TONES = {target: 0xf1d2a0, sam: 0xff6b55, patrol: 0xff9a55, laser: 0x9dff7a, jammer: 0xc79bff, base: 0x75dcff, comms: 0x8fb7c9, report: 0xf1d2a0, fix: 0xfff3d6, contact: 0x75dcff, search: 0x75dcff};
const GLYPH = {target: '◎', sam: '▲', patrol: '✈', laser: '✦', jammer: '≋', base: '⌂', comms: '⇄', report: '△', fix: '✕', contact: '◆', search: '⌖'};

export function createSites(scene, labelLayer, geodeticPosition, onSite) {
  const group = new THREE.Group();
  group.name = 'Sites';
  scene.add(group);
  const live = new Map();
  function make(site) {
    const el = document.createElement(site.kind === 'target' ? 'button' : 'div');
    el.className = 'wf-site ' + site.kind;
    if (site.kind === 'target') { el.type = 'button'; el.onclick = () => onSite?.(site.id); }
    el.style.cssText = 'position:absolute;left:0;top:0;display:none;pointer-events:' + (site.kind === 'target' ? 'auto' : 'none');
    el.innerHTML = '<i></i><span><b></b><small></small></span>';
    el.firstChild.textContent = GLYPH[site.kind] || '•';
    labelLayer.appendChild(el);
    let ring = null;
    if (site.ringKm > 0) {
      const points = Array.from({length: 97}, (_, i) => { const p = destination(site, i * 3.75, site.ringKm); return geodeticPosition(p.lat, p.lon, 3); });
      ring = new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), site.dashed
        ? new THREE.LineDashedMaterial({color: TONES[site.kind], transparent: true, opacity: .55, dashSize: .35, gapSize: .28, depthWrite: false})
        : new THREE.LineBasicMaterial({color: TONES[site.kind], transparent: true, opacity: .6, depthWrite: false}));
      if (site.dashed) ring.computeLineDistances();
      ring.frustumCulled = false;
      group.add(ring);
    }
    let path = null;
    if (site.path?.length > 1) {
      path = new THREE.Line(new THREE.BufferGeometry().setFromPoints(site.path.map(p => geodeticPosition(p.lat, p.lon, 3))),
        site.solid ? new THREE.LineBasicMaterial({color: TONES[site.kind], transparent: true, opacity: .75, depthWrite: false})
          : new THREE.LineDashedMaterial({color: TONES[site.kind], transparent: true, opacity: .8, dashSize: .12, gapSize: .08, depthWrite: false}));
      if (!site.solid) path.computeLineDistances();
      path.frustumCulled = false;
      group.add(path);
    }
    return {el, ring, path, anchor: geodeticPosition(site.lat, site.lon, 2), key: signature(site)};
  }
  const signature = s => [s.kind, s.lat, s.lon, s.ringKm || 0, !!s.dashed, !!s.solid, ...(s.path || []).flatMap(p => [p.lat.toFixed(3), p.lon.toFixed(3)])].join();
  function drop(entry) {
    entry.el.remove();
    for (const line of [entry.ring, entry.path]) if (line) { group.remove(line); line.geometry.dispose(); line.material.dispose(); }
  }
  return function draw(sites = [], {project, visibleFromCamera, width, height, hidden, occupied = [], labels = true}) {
    const wanted = new Map(sites.map(s => [s.id, s]));
    for (const [id, entry] of live) if (!wanted.has(id) || entry.key !== signature(wanted.get(id))) { drop(entry); live.delete(id); }
    group.visible = !hidden;
    // targets are always labelled; another site keeps its label only where there is room for it
    const taken = [], clash = (x, y, w) => taken.some(r => x < r.x + r.w && x + w > r.x && Math.abs(y - r.y) < 26);
    for (const site of [...sites].sort((a, b) => (b.kind === 'target') - (a.kind === 'target') || !!b.alert - !!a.alert)) {
      let entry = live.get(site.id);
      if (!entry) live.set(site.id, entry = make(site));
      if (entry.ring) { entry.ring.visible = site.rings !== false; entry.ring.material.opacity = site.faint ? .22 : site.dashed ? .5 : .62; }
      const p = project(entry.anchor);
      const show = !hidden && p.z > -1 && p.z < 1 && p.x > 0 && p.x < width && p.y > 0 && p.y < height && visibleFromCamera(entry.anchor);
      entry.el.style.display = show ? 'flex' : 'none';
      if (!show) continue;
      const [title, sub] = [entry.el.querySelector('b'), entry.el.querySelector('small')];
      if (title.textContent !== site.label) title.textContent = site.label;
      if (sub.textContent !== (site.sub || '')) sub.textContent = site.sub || '';
      entry.el.classList.toggle('alert', !!site.alert);
      const wide = 34 + 6.6 * Math.max(site.label.length, (site.sub || '').length * .9);
      const bare = site.kind !== 'target' && (!labels || clash(p.x - 12, p.y, wide));
      entry.el.classList.toggle('bare', bare);
      taken.push({x: p.x - 12, y: p.y, w: bare ? 24 : wide});
      entry.el.style.transform = `translate(${Math.round(p.x)}px,${Math.round(p.y)}px)`;
      if (site.kind === 'target') occupied.push({left: p.x - 8, right: p.x + 150, cy: p.y});
    }
  };
}
