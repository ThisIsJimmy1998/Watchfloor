// Fixed places on the operations map: the targets of open requirements, OPFOR air defences and
// counter-space sites with their reach, the cell's bases and its reporting stations. Each is a
// marker with a label; a site with reach gets a ring on the globe. A requirement whose subject is under way
// is drawn where the analyst's estimate puts it, with the area it could be out by, the dead-reckoned
// track from its datum (`path`), the last report, the analyst's own fixes, the contact an aircraft's crew holds
// and the pattern a crew is searching on (the part flown a solid line, the part to fly a dashed one).
import * as THREE from 'three';
import {destination} from './geo.js';

const TONES = {target: 0xf1d2a0, sam: 0xff6b55, patrol: 0xff9a55, laser: 0xff2f5b, jammer: 0xff8a1f, base: 0x75dcff, comms: 0x8fb7c9, report: 0xf1d2a0, fix: 0xfff3d6, contact: 0x75dcff, search: 0x75dcff};
const GLYPH = {target: '◎', sam: '▲', patrol: '✈', laser: '✦', jammer: '≋', base: '⌂', comms: '⇄', report: '△', fix: '✕', contact: '◆', search: '⌖'};

// Keep the actual cue at the estimate. Offset its clickable text when two
// estimates coincide, or when the tasking panel would cover it. All dimensions
// are CSS pixels. Never measure a label inside the frame loop.
export function cueLabel(x, y, title, sub, width, height, occupied) {
  const full = Math.ceil(16 + Math.max(title.length * 7.2, sub.length * 5.95));
  const edge = 5;
  let best, score = Infinity;
  for (const w of [full, Math.min(full, 142), Math.min(full, 94)]) {
    if (w > width - edge * 2) continue;
    for (const dy of [0, -39, 39, -78, 78, -117, 117]) {
      const cy = y + dy;
      if (cy < 19 || cy > height - 19) continue;
      for (const side of [1, -1]) {
        const left = x + (side === 1 ? 18 : -18 - w);
        if (left < edge || left + w > width - edge) continue;
        let cost = Math.abs(dy) + (side === 1 ? 0 : 8) + (w === full ? 0 : w >= 142 ? 56 : 110);
        if (cost >= score) continue;
        for (const r of occupied) {
          if (left < r.right + 4 && left + w > r.left - 4 && Math.abs(cy - r.cy) < 19 + (r.half ?? 13))
            cost += r.hud ? 10000 : r.target ? 2000 : 190;
        }
        if (cost < score) {
          best = {left, right:left + w, cy, half:16, target:true, side, compact:w < full};
          score = cost;
          if (!cost) return best;
        }
      }
    }
    if (score < 55) break;
  }
  return best;
}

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
    return {el, title:el.querySelector('b'), sub:el.querySelector('small'), ring, path, anchor: geodeticPosition(site.lat, site.lon, 2), key: signature(site)};
  }
  const signature = s => [s.kind, s.lat, s.lon, s.ringKm || 0, !!s.dashed, !!s.solid, ...(s.path || []).flatMap(p => [p.lat.toFixed(3), p.lon.toFixed(3)])].join();
  function drop(entry) {
    entry.el.remove();
    for (const line of [entry.ring, entry.path]) if (line) { group.remove(line); line.geometry.dispose(); line.material.dispose(); }
  }
  return function draw(sites = [], {project, visibleFromCamera, width, height, hidden, occupied = [], overlays = [], labels = true}) {
    const wanted = new Map(sites.map(s => [s.id, s]));
    for (const [id, entry] of live) if (!wanted.has(id) || entry.key !== signature(wanted.get(id))) { drop(entry); live.delete(id); }
    group.visible = !hidden;
    // targets are always labelled; another site keeps its label only where there is room for it
    const taken = [...occupied, ...overlays];
    for (const site of [...sites].sort((a, b) => (b.kind === 'target') - (a.kind === 'target') || !!b.alert - !!a.alert)) {
      let entry = live.get(site.id);
      if (!entry) live.set(site.id, entry = make(site));
      if (entry.ring) { entry.ring.visible = site.rings !== false; entry.ring.material.opacity = site.faint ? .22 : site.dashed ? .5 : .62; }
      const p = project(entry.anchor);
      const show = !hidden && p.z > -1 && p.z < 1 && p.x > 0 && p.x < width && p.y > 0 && p.y < height && visibleFromCamera(entry.anchor);
      entry.el.style.display = show ? 'flex' : 'none';
      if (!show) continue;
      const {title, sub} = entry;
      let label = site.label, detail = site.sub || '';
      entry.el.classList.toggle('alert', !!site.alert);
      const x = Math.round(p.x), y = Math.round(p.y);
      entry.el.style.transform = `translate(${x}px,${y}px)`;
      if (site.kind === 'target') {
        const rect = cueLabel(x, y, site.label, site.sub || '', width, height, taken);
        entry.el.classList.toggle('bare', !rect);
        if (rect) {
          if (rect.compact) {
            const brief = rect.right - rect.left < 120;
            label = site.id + (site.dashed && !brief ? ' · Estimate' : '');
            detail = site.alert ? 'In reach' : site.shortSub || site.sub || '';
            if (brief) detail = detail.replace('LTIOV ', '');
          }
          if (entry.el.title !== site.label + ' · ' + site.sub) entry.el.title = site.label + ' · ' + site.sub;
          const dy = rect.cy - y, dx = rect.side * 18, style = title.parentNode.style;
          style.left = 11 + rect.left - x + 'px';
          style.top = 11 + dy + 'px';
          style.width = rect.right - rect.left + 'px';
          entry.el.style.setProperty('--lead-length', Math.hypot(dx, dy) + 'px');
          entry.el.style.setProperty('--lead-angle', Math.atan2(dy, dx) + 'rad');
          taken.push(rect);
          occupied.push(rect);
        }
        taken.push({left:x-11, right:x+11, cy:y, target:true});
      } else {
        const right = x + 24 + Math.ceil(6.7 * Math.max(site.label.length, (site.sub || '').length * .9));
        const bare = !labels || !site.label || right > width || taken.some(r =>
          x+12 < r.right+3 && right > r.left-3 && Math.abs(y-r.cy) < (r.half ?? 12) + 16);
        entry.el.classList.toggle('bare', bare);
        taken.push({left:x-10, right:bare ? x+10 : right, cy:y});
      }
      if (title.textContent !== label) title.textContent = label;
      if (sub.textContent !== detail) sub.textContent = detail;
    }
  };
}
