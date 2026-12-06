/* tacmap.js: operations map view for the GEOINT wargame (PLAN + REPLAY modes, Theatre + Globe projections).
   One file, no libraries, no network. Registers window.CA.views.tacmap and window.CA.test. */
(function () {
  'use strict';

  var CA = window.CA = window.CA || {};
  CA.views = CA.views || {};

  var D2R = Math.PI / 180, R2D = 180 / Math.PI, RE = 6371, KM_DEG = 111.32, TAU = Math.PI * 2;
  var FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
  var C = {
    bg: '#0e1117', land: '#1d2b2a', landEdge: '#3d524c', grid: 'rgba(140,170,200,.13)',
    text: '#e6edf3', dim: '#9fb0c3', accent: '#4fc3f7', ok: '#3fb950', risk: '#f0b429', no: '#7d8590',
    red: '#ff5252', good: '#3fb950', warn: '#f0b429', bad: '#ff5252', info: '#6cc6ff',
    redteam: '#ff7ab6', halo: 'rgba(6,10,16,.9)', friend: '#e3f2ff', ink: '#0b1118'
  };
  var TONE = { info: C.info, good: C.good, warn: C.warn, bad: C.bad, red: C.redteam };
  var EFF = 2200;          // nominal length of an effect in game seconds (about 2.5 s of wall time at 1x)
  var LAP = 2400;          // game seconds per lap of a holding orbit
  var PLAY_SECONDS = 25;   // wall seconds per turn at 1x
  var CARD_MS = 1500;      // wall time a 'TURN n' title card stays up
  var S = null;            // the single module-level view state

  /* ---------- small utilities ---------- */
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, f) { return a + (b - a) * f; }
  function arr(v) { return Array.isArray(v) ? v : []; }
  function fin(v) { return typeof v === 'number' && isFinite(v); }
  function num(v, d) { if (v === null || v === undefined || v === '') return d; v = +v; return isFinite(v) ? v : d; }
  function str(v) { return v === null || v === undefined ? '' : String(v); }
  function pad2(n) { n = Math.floor(n); return (n < 10 ? '0' : '') + n; }
  function wrap180(d) { return ((d + 540) % 360 + 360) % 360 - 180; }
  function smooth(f) { f = clamp(f, 0, 1); return f * f * (3 - 2 * f); }
  function fade(f, a, b) { return f < a ? f / a : (f > b ? Math.max(0, (1 - f) / (1 - b)) : 1); }
  function rgba(hex, a) {
    var m = /^#?([0-9a-f]{6})$/i.exec(str(hex)), h;
    if (m) h = m[1];
    else { m = /^#?([0-9a-f])([0-9a-f])([0-9a-f])$/i.exec(str(hex)); if (!m) return 'rgba(160,200,255,' + a + ')'; h = m[1] + m[1] + m[2] + m[2] + m[3] + m[3]; }
    var n = parseInt(h, 16);
    return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')';
  }
  function okColor(c, d) { return /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(str(c)) ? c : d; }
  function el(tag, cls, attrs, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (attrs) Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (text !== undefined && text !== null) e.textContent = text;
    return e;
  }
  function setText(e, t) { t = str(t); if (e && e.textContent !== t) e.textContent = t; }
  function setAttr(e, k, v) { v = str(v); if (e && e.getAttribute(k) !== v) e.setAttribute(k, v); }
  function setShown(e, on) { on = !!on; if (e && e.hidden === on) e.hidden = !on; }
  function setClass(e, c, on) { on = !!on; if (e && e.classList.contains(c) !== on) e.classList.toggle(c, on); }
  function byId(list, id) { list = arr(list); for (var i = 0; i < list.length; i++) if (list[i] && list[i].id === id) return list[i]; return null; }

  /* ---------- geodesy ---------- */
  function destPoint(lat, lon, brgDeg, km) {
    var d = km / RE, b = brgDeg * D2R, p1 = lat * D2R, l1 = lon * D2R;
    var p2 = Math.asin(clamp(Math.sin(p1) * Math.cos(d) + Math.cos(p1) * Math.sin(d) * Math.cos(b), -1, 1));
    var l2 = l1 + Math.atan2(Math.sin(b) * Math.sin(d) * Math.cos(p1), Math.cos(d) - Math.sin(p1) * Math.sin(p2));
    return [p2 * R2D, wrap180(l2 * R2D)];
  }
  function bearing(lat1, lon1, lat2, lon2) {
    var p1 = lat1 * D2R, p2 = lat2 * D2R, dl = (lon2 - lon1) * D2R;
    return Math.atan2(Math.sin(dl) * Math.cos(p2), Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl)) * R2D;
  }
  function ringPts(lat, lon, km, n) {
    var out = [];
    for (var i = 0; i <= n; i++) out.push(destPoint(lat, lon, i * 360 / n, km));
    return out;
  }
  function linePts(lat1, lon1, lat2, lon2, n) {
    var out = [], dl = wrap180(lon2 - lon1);
    for (var i = 0; i <= n; i++) out.push([lerp(lat1, lat2, i / n), lon1 + dl * i / n]);
    return out;
  }

  /* ---------- clock ---------- */
  function parseClock(s) {
    var m = /D\s*(\d+)\s+(\d{2})(\d{2})/i.exec(str(s));
    return m ? { d: +m[1], m: (+m[2]) * 60 + (+m[3]) } : null;
  }
  function clockAt(sc, t) {
    sc = sc || {};
    var b = parseClock(sc.clock0);
    if (!b) { var off = num(sc.turn_offset_s, 0); b = { d: Math.floor(off / 86400) + 1, m: Math.floor((off % 86400) / 60) }; }
    var tot = b.m + Math.floor(num(t, 0) / 60), d = b.d + Math.floor(tot / 1440), m = ((tot % 1440) + 1440) % 1440;
    return 'D' + d + ' ' + pad2(m / 60) + pad2(m % 60) + 'Z';
  }

  /* ---------- satellite tracks ---------- */
  var trackCache = typeof WeakMap === 'function' ? new WeakMap() : null;
  function prepTrack(sat) {
    var tr = sat && sat.track;
    if (!Array.isArray(tr)) return { segs: [] };
    var c = trackCache && trackCache.get(tr);
    if (c) return c;
    var segs = [], cur = null, prev = null;
    for (var i = 0; i < tr.length; i++) {
      var q = tr[i];
      if (!Array.isArray(q) || !fin(q[0]) || !fin(q[1]) || !fin(q[2])) { cur = null; prev = null; continue; }
      if (!cur || (prev && (q[0] - prev[0] > 200 || q[0] <= prev[0]))) { cur = []; segs.push(cur); }
      cur.push(q); prev = q;
    }
    c = { segs: segs };
    if (trackCache) trackCache.set(tr, c);
    return c;
  }
  function satPos(sat, t) {
    var segs = prepTrack(sat).segs;
    for (var k = 0; k < segs.length; k++) {
      var s = segs[k], n = s.length;
      if (t < s[0][0] || t > s[n - 1][0]) continue;
      if (n === 1) return { lat: s[0][1], lon: s[0][2] };
      var lo = 0, hi = n - 1;
      while (hi - lo > 1) { var mid = (lo + hi) >> 1; if (s[mid][0] <= t) lo = mid; else hi = mid; }
      var a = s[lo], b = s[hi], f = b[0] > a[0] ? (t - a[0]) / (b[0] - a[0]) : 0;
      return { lat: lerp(a[1], b[1], f), lon: wrap180(a[2] + wrap180(b[2] - a[2]) * f) };
    }
    return null;
  }
  // [lat, lon] points (null = gap) of the track between t0 and t1
  function trackSlice(sat, t0, t1) {
    var out = [], segs = prepTrack(sat).segs;
    for (var k = 0; k < segs.length; k++) {
      var s = segs[k];
      if (t1 < s[0][0] || t0 > s[s.length - 1][0]) continue;
      var a = satPos(sat, Math.max(t0, s[0][0])); if (a) out.push([a.lat, a.lon]);
      for (var i = 0; i < s.length; i++) if (s[i][0] > t0 && s[i][0] < t1) out.push([s[i][1], s[i][2]]);
      var b = satPos(sat, Math.min(t1, s[s.length - 1][0])); if (b) out.push([b.lat, b.lon]);
      out.push(null);
    }
    return out;
  }
  function satAlt(sat) { return Math.max(0, num(sat && sat.alt_km, 600)); }

  /* ---------- sorties ---------- */
  var keyCache = typeof WeakMap === 'function' ? new WeakMap() : null;
  function sortieKeys(s) {
    var ks = s && s.keys;
    if (!Array.isArray(ks)) return [];
    var c = keyCache && keyCache.get(ks);
    if (c) return c;
    c = ks.filter(function (q) { return Array.isArray(q) && fin(q[0]) && fin(q[1]) && fin(q[2]); }).slice().sort(function (a, b) { return a[0] - b[0]; });
    if (keyCache) keyCache.set(ks, c);
    return c;
  }
  function goneAt(s) { return s && fin(s.gone_after) ? s.gone_after : null; }
  function sortieOrbit(s) {
    var o = s && s.orbit;
    return (o && fin(o.lat) && fin(o.lon) && fin(o.t0) && fin(o.t1) && o.t1 > o.t0) ? o : null;
  }
  function sortieEnd(s) {
    var k = sortieKeys(s); if (!k.length) return -1;
    var end = k[k.length - 1][0], o = sortieOrbit(s), g = goneAt(s);
    if (o && o.t1 > end) end = o.t1;
    if (g !== null) end = g;
    return end;
  }
  // Position of the aircraft at turn time tt, or null while it is on the ground or after it is destroyed.
  function sortiePos(s, tt) {
    var k = sortieKeys(s);
    if (!k.length || tt < k[0][0] || tt > sortieEnd(s)) return null;
    var o = sortieOrbit(s);
    if (o && tt >= o.t0 && tt <= o.t1) {
      var prev = k[0];
      for (var i = 0; i < k.length; i++) if (k[i][0] < o.t0 - 1) prev = k[i];
      var a0 = bearing(o.lat, o.lon, prev[1], prev[2]);
      if (!isFinite(a0)) a0 = 0;
      var ramp = Math.min(1, (tt - o.t0) / 400);
      if (goneAt(s) === null) ramp = Math.min(ramp, (o.t1 - tt) / 400);
      var p = destPoint(o.lat, o.lon, a0 + 360 * (tt - o.t0) / LAP, Math.max(0, num(o.r_km, 30)) * smooth(ramp));
      return { lat: p[0], lon: p[1], orbiting: true };
    }
    var last = k[k.length - 1];
    if (tt >= last[0]) return { lat: last[1], lon: last[2] };
    for (var j = 1; j < k.length; j++) {
      if (tt <= k[j][0]) {
        var a = k[j - 1], b = k[j], f = b[0] > a[0] ? (tt - a[0]) / (b[0] - a[0]) : 0;
        return { lat: lerp(a[1], b[1], f), lon: a[2] + wrap180(b[2] - a[2]) * f };
      }
    }
    return { lat: last[1], lon: last[2] };
  }

  /* ---------- canvas helpers ---------- */
  function label(ctx, s, x, y, o) {
    o = o || {};
    ctx.font = (o.bold ? '700 ' : (o.semi ? '600 ' : '')) + (o.size || 11) + 'px ' + FONT;
    ctx.textAlign = o.align || 'left'; ctx.textBaseline = o.base || 'middle';
    if (o.halo !== false) { ctx.lineJoin = 'round'; ctx.lineWidth = o.haloW || 3; ctx.strokeStyle = o.haloColor || C.halo; ctx.setLineDash([]); ctx.strokeText(s, x, y); }
    ctx.fillStyle = o.color || C.text; ctx.fillText(s, x, y);
    if (S && S.lbl && o.track !== false) {      // remember where map text went, so later labels can avoid it (and tests can check overlaps)
      var w = ctx.measureText(s).width, h = (o.size || 11), al = o.align || 'left';
      S.lbl.push({ s: s, x: al === 'center' ? x - w / 2 : (al === 'right' ? x - w : x), y: (o.base || 'middle') === 'middle' ? y - h / 2 : y - h, w: w, h: h });
    }
  }
  // Draw a label at the first candidate position [x, y, align] that does not collide with text already on the map.
  function freeLabel(ctx, s, cands, o) {
    var w = textW(ctx, s, o.size || 11, o.bold || o.semi), h = (o.size || 11) + 2, best = cands[0], bc = 1e9, n0 = cands.length;
    if (S.insNow && S.insNow.length && !S.inInset) for (var q5 = 0; q5 < S.insNow.length; q5++) if (inRect(S.insNow[q5], cands[0][0], cands[0][1], 0)) return;   // its anchor is hidden under an inset map
    cands = cands.slice();
    [14, -14, 28, -28, 42, -42].forEach(function (dy) { for (var j = 0; j < n0; j++) cands.push([cands[j][0], cands[j][1] + dy, cands[j][2]]); });   // fall-backs further out
    if (S.wide) {                                 // the wide theatre is denser: more places further out, and to either side
      [56, -56, 70, -70].forEach(function (dy) { for (var j = 0; j < n0; j++) cands.push([cands[j][0], cands[j][1] + dy, cands[j][2]]); });
      [w * 0.5 + 26, -w * 0.5 - 26, w + 40, -w - 40].forEach(function (dx) { [0, 14, -14, 28, -28].forEach(function (dy) { for (var j = 0; j < n0; j++) cands.push([cands[j][0] + dx, cands[j][1] + dy, cands[j][2]]); }); });
    }
    for (var i = 0; i < cands.length && bc > 0; i++) {
      var c = cands[i], al = c[2] || 'left', x = al === 'center' ? c[0] - w / 2 : (al === 'right' ? c[0] - w : c[0]), y = c[1] - h / 2, cost = i * 0.01 + (i >= n0 ? 2 : 0);
      if (x < 2 || x + w > S.W - 2 || y < 2 || y + h > S.H - 2) cost += S.wide ? 1e5 : 500;     // wide theatre: never off the canvas, whatever it overlaps instead
      if (S.wide && o.anchor && !S.inInset) cost += leaderCost(o.anchor, x, y, w, h);
      var obs = S.lbl.concat(S.blk || []), nl5 = S.wide ? S.lbl.length : 0;
      for (var k = 0; k < obs.length; k++) {
        var b = obs[k], ow = Math.min(x + w, b.x + b.w) - Math.max(x, b.x) + 4, oh = Math.min(y + h, b.y + b.h) - Math.max(y, b.y) + 2;
        if (ow > 0 && oh > 0) cost += ow * oh * (k < nl5 || (S.wide && b.text) ? 4 : (S.wide && b.line ? 6 : 1));      // wide theatre: text on text is the worst outcome; a comms line through text is next
      }
      if (cost < bc) { bc = cost; best = c; }
    }
    if (S.insNow && S.insNow.length && !S.inInset) {          // never half under an inset map: such a label is left out
      var al5 = best[2] || 'left', bx5 = al5 === 'center' ? best[0] - w / 2 : (al5 === 'right' ? best[0] - w : best[0]);
      for (var q6 = 0; q6 < S.insNow.length; q6++) if (overlap({ x: bx5, y: best[1] - h / 2, w: w, h: h }, S.insNow[q6]) > 0) return;
    }
    if (S.wide && o.anchor && !S.inInset) leaderLine(ctx, s, o.anchor, (best[2] || 'left') === 'center' ? best[0] - w / 2 : (best[2] === 'right' ? best[0] - w : best[0]), best[1] - h / 2, w, h, o.color);
    o.align = best[2] || 'left';
    label(ctx, s, best[0], best[1], o);
  }
  // A label that had to step well away from its icon gets a thin leader line back to it, so it is not read as its neighbour's name.
  function leaderLine(ctx, s, an, x, y, w, h, col) {
    var nx = clamp(an.x, x, x + w), ny = clamp(an.y, y, y + h), dx = nx - an.x, dy = ny - an.y, d = Math.sqrt(dx * dx + dy * dy), r = an.r || 0;
    if (d - r < 13 || d < 1) return;
    var x0 = an.x + dx / d * (r + 1.5), y0 = an.y + dy / d * (r + 1.5), x1 = nx - dx / d * 2.5, y1 = ny - dy / d * 2.5;
    ctx.save(); ctx.setLineDash([]); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1);
    ctx.strokeStyle = C.halo; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = col || C.text; ctx.globalAlpha = 0.75; ctx.lineWidth = 1; ctx.stroke();
    ctx.restore();
    var n5 = Math.max(2, Math.round(d / 5));
    for (var f = 1; f < n5; f++) S.blk.push({ x: lerp(x0, x1, f / n5) - 1.5, y: lerp(y0, y1, f / n5) - 1.5, w: 3, h: 3, line: 1 });
    if (S.dbg && S.dbg.leaders) S.dbg.leaders.push({ s: s, pts: [[x0, y0], [x1, y1]] });
  }
  function leaderCost(an, x, y, w, h) {                  // would the leader line of a label placed here run through text that is already down?
    var nx = clamp(an.x, x, x + w), ny = clamp(an.y, y, y + h), dx = nx - an.x, dy = ny - an.y, d = Math.sqrt(dx * dx + dy * dy), r = an.r || 0, cost = 0;
    if (d - r < 13 || d < 1) return 0;
    cost = (d - r) * 0.15;                                 // and a near place is better than a far one
    for (var k = 0; k < S.lbl.length; k++) {
      var b = S.lbl[k];
      for (var q = r + 2; q < d - 1; q += 2) { var px = an.x + dx / d * q, py = an.y + dy / d * q; if (px > b.x && px < b.x + b.w && py > b.y - 1 && py < b.y + b.h + 1) { cost += 400; break; } }
    }
    return cost;
  }
  function textW(ctx, s, size, bold) { ctx.font = (bold ? '700 ' : '') + size + 'px ' + FONT; return ctx.measureText(s).width; }
  function roundRect(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.arcTo(x + w, y, x + w, y + r, r);
    ctx.lineTo(x + w, y + h - r); ctx.arcTo(x + w, y + h, x + w - r, y + h, r); ctx.lineTo(x + r, y + h);
    ctx.arcTo(x, y + h, x, y + h - r, r); ctx.lineTo(x, y + r); ctx.arcTo(x, y, x + r, y, r); ctx.closePath();
  }
  function poly(ctx, s, pts) {
    ctx.beginPath();
    for (var i = 0; i < pts.length; i++) { if (i) ctx.lineTo(pts[i][0] * s, pts[i][1] * s); else ctx.moveTo(pts[i][0] * s, pts[i][1] * s); }
    ctx.closePath();
  }
  function mir(pts) { return pts.map(function (p) { return [-p[0], p[1]]; }); }
  function fs(ctx, o) { ctx.fillStyle = o.fill; ctx.fill(); if (o.stroke) { ctx.strokeStyle = o.stroke; ctx.lineWidth = o.lw || 1; ctx.stroke(); } }
  function arrowHead(ctx, x, y, ang, size, color) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-size, -size * 0.45); ctx.lineTo(-size * 0.7, 0); ctx.lineTo(-size, size * 0.45); ctx.closePath();
    ctx.fillStyle = color; ctx.fill(); ctx.restore();
  }

  /* ---------- vector icons (unit box centred on 0,0; aircraft are drawn nose up) ---------- */
  /* Aircraft silhouettes are built from parts and outlined as one shape: every part is stroked first, then every
     part is filled, so no outline shows where a wing meets the fuselage. */
  function silhouette(ctx, s, o, parts) {
    var i;
    if (o.stroke) {
      ctx.strokeStyle = o.stroke; ctx.lineWidth = (o.lw || 1) * 2; ctx.lineJoin = 'round';
      for (i = 0; i < parts.length; i++) { parts[i](); ctx.stroke(); }
    }
    ctx.fillStyle = o.fill;
    for (i = 0; i < parts.length; i++) { parts[i](); ctx.fill(); }
  }
  /* A pair of mirrored tapered surfaces (wing or tail): half-span, leading and trailing edge at the tip, then the
     root station and its leading and trailing edge. Tips are cut square with a small chamfer. */
  function tapered(ctx, s, span, tipLE, tipTE, rootX, rootLE, rootTE) {
    ctx.beginPath();
    [1, -1].forEach(function (k) {
      var c = (tipTE - tipLE) * 0.35;
      ctx.moveTo(k * rootX * s, rootLE * s); ctx.lineTo(k * (span - c) * s, tipLE * s);
      ctx.lineTo(k * span * s, (tipLE + c) * s); ctx.lineTo(k * span * s, tipTE * s);
      ctx.lineTo(k * rootX * s, rootTE * s); ctx.closePath();
    });
  }
  /* A fuselage from stations [y, half-width] nose to tail, drawn as a smooth symmetric outline: an ogive nose
     that comes to a point, not a circle. */
  function hull(ctx, s, st) {
    var n = st.length, i, a, b;
    ctx.beginPath(); ctx.moveTo(st[0][1] * s, st[0][0] * s);
    for (i = 1; i < n; i++) { a = st[i - 1]; b = st[i]; ctx.quadraticCurveTo(a[1] * s, a[0] * s, (a[1] + b[1]) / 2 * s, (a[0] + b[0]) / 2 * s); }
    ctx.lineTo(st[n - 1][1] * s, st[n - 1][0] * s); ctx.lineTo(-st[n - 1][1] * s, st[n - 1][0] * s);
    for (i = n - 1; i >= 1; i--) { a = st[i]; b = st[i - 1]; ctx.quadraticCurveTo(-a[1] * s, a[0] * s, -(a[1] + b[1]) / 2 * s, (a[0] + b[0]) / 2 * s); }
    ctx.lineTo(-st[0][1] * s, st[0][0] * s); ctx.closePath();
  }
  function pill(ctx, x, y, w, h, r) {
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  var ICON = {
    sat: function (ctx, s, o) {       // bus + two solar panels; SAR adds a dish, EO a lens
      ctx.rotate(-0.42);
      var lw = Math.max(1, s * 0.05);
      ctx.strokeStyle = o.fill; ctx.lineWidth = lw;
      ctx.beginPath(); ctx.moveTo(-0.2 * s, 0); ctx.lineTo(0.2 * s, 0); ctx.stroke();
      [-0.5, 0.17].forEach(function (x) {
        ctx.beginPath(); ctx.rect(x * s, -0.13 * s, 0.33 * s, 0.26 * s); fs(ctx, { fill: o.panel || '#1d4666', stroke: o.fill, lw: lw });
        ctx.beginPath(); ctx.moveTo((x + 0.11) * s, -0.13 * s); ctx.lineTo((x + 0.11) * s, 0.13 * s); ctx.moveTo((x + 0.22) * s, -0.13 * s); ctx.lineTo((x + 0.22) * s, 0.13 * s);
        ctx.strokeStyle = o.fill; ctx.lineWidth = Math.max(0.6, s * 0.025); ctx.stroke();
      });
      ctx.beginPath(); ctx.rect(-0.13 * s, -0.19 * s, 0.26 * s, 0.38 * s); fs(ctx, o);
      if (o.sar) {
        ctx.beginPath(); ctx.moveTo(0, 0.19 * s); ctx.lineTo(0, 0.3 * s); ctx.strokeStyle = o.fill; ctx.lineWidth = lw; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-0.19 * s, 0.3 * s); ctx.quadraticCurveTo(0, 0.6 * s, 0.19 * s, 0.3 * s); ctx.closePath(); fs(ctx, o);
      } else {
        ctx.beginPath(); ctx.arc(0, 0.25 * s, 0.085 * s, 0, TAU); fs(ctx, { fill: C.ink, stroke: o.fill, lw: lw });
      }
    },
    male: function (ctx, s, o) {      // MQ-9A Reaper planform (span 20 m, length 11 m): radome nose, straight tapered wing, V-tail, pusher prop
      silhouette(ctx, s, o, [
        function () { tapered(ctx, s, 0.5, -0.006, 0.016, 0.028, -0.046, 0.04); },                 // wing
        function () { tapered(ctx, s, 0.15, 0.262, 0.292, 0.012, 0.185, 0.252); },                 // V-tail
        function () { hull(ctx, s, [[-0.335, 0], [-0.3, 0.03], [-0.235, 0.043], [-0.15, 0.036], [-0.05, 0.03], [0.17, 0.028], [0.25, 0.018], [0.292, 0.012]]); }
      ]);
      ctx.beginPath(); ctx.moveTo(-0.062 * s, 0.3 * s); ctx.lineTo(0.062 * s, 0.3 * s);                // propeller disc, edge on
      ctx.strokeStyle = o.fill; ctx.lineWidth = Math.max(0.8, s * 0.016); ctx.lineCap = 'round'; ctx.stroke();
    },
    hale: function (ctx, s, o) {      // RQ-4B Global Hawk / MQ-4C Triton planform (span 40 m, length 14.5 m): very long thin wing, dorsal engine, V-tail
      silhouette(ctx, s, o, [
        function () { tapered(ctx, s, 0.5, 0.034, 0.052, 0.03, -0.034, 0.036); },                  // wing, slight sweep
        function () { tapered(ctx, s, 0.108, 0.176, 0.2, 0.012, 0.108, 0.166); },                  // V-tail
        function () { hull(ctx, s, [[-0.215, 0], [-0.19, 0.027], [-0.135, 0.044], [-0.07, 0.04], [0.0, 0.033], [0.1, 0.03], [0.17, 0.02], [0.2, 0.012]]); }
      ]);
      ctx.beginPath(); pill(ctx, -0.019 * s, 0.035 * s, 0.038 * s, 0.135 * s, 0.019 * s);            // engine nacelle on the spine
      fs(ctx, { fill: o.stroke || C.ink, stroke: o.fill, lw: Math.max(0.7, s * 0.022) });
    },
    archive: function (ctx, s, o) { gArchive(ctx, s, o); },
    mpa: function (ctx, s, o) {       // P-8 planform (exercises saved under the earlier rules): swept wings, two engine pods
      var w = [[-0.05, -0.12], [-0.5, 0.13], [-0.5, 0.2], [-0.05, 0.08]];
      poly(ctx, s, w); fs(ctx, o); poly(ctx, s, mir(w)); fs(ctx, o);
      var t = [[-0.03, 0.31], [-0.2, 0.43], [-0.2, 0.475], [-0.03, 0.42]];
      poly(ctx, s, t); fs(ctx, o); poly(ctx, s, mir(t)); fs(ctx, o);
      [-0.21, 0.21].forEach(function (x) { ctx.beginPath(); ctx.ellipse(x * s, -0.045 * s, 0.045 * s, 0.1 * s, 0, 0, TAU); fs(ctx, o); });
      ctx.beginPath(); ctx.ellipse(0, 0, 0.068 * s, 0.48 * s, 0, 0, TAU); fs(ctx, o);
    },
    fighter: function (ctx, s, o) { poly(ctx, s, [[0, -0.5], [0.34, 0.42], [0, 0.2], [-0.34, 0.42]]); fs(ctx, o); },
    ship: function (ctx, s, o) {      // amphibious ship, side view: long flat deck, island, mast
      poly(ctx, s, [[-0.5, -0.02], [0.5, -0.02], [0.4, 0.17], [-0.44, 0.17]]); fs(ctx, o);
      ctx.beginPath(); ctx.rect(0, -0.2 * s, 0.2 * s, 0.18 * s); fs(ctx, o);
      ctx.beginPath(); ctx.rect(0.06 * s, -0.3 * s, 0.07 * s, 0.1 * s); fs(ctx, o);
      ctx.beginPath(); ctx.moveTo(0.095 * s, -0.3 * s); ctx.lineTo(0.095 * s, -0.42 * s); ctx.strokeStyle = o.fill; ctx.lineWidth = Math.max(1, s * 0.04); ctx.stroke();
    },
    warship: function (ctx, s, o) {   // surface combatant, side view: raked bow, stepped superstructure, mast, gun
      poly(ctx, s, [[-0.46, 0.0], [0.3, 0.0], [0.5, -0.07], [0.38, 0.17], [-0.42, 0.17]]); fs(ctx, o);
      ctx.beginPath(); ctx.rect(-0.26 * s, -0.12 * s, 0.36 * s, 0.12 * s); fs(ctx, o);
      ctx.beginPath(); ctx.rect(-0.12 * s, -0.24 * s, 0.15 * s, 0.12 * s); fs(ctx, o);
      ctx.strokeStyle = o.fill; ctx.lineWidth = Math.max(1, s * 0.045);
      ctx.beginPath(); ctx.moveTo(-0.045 * s, -0.24 * s); ctx.lineTo(-0.045 * s, -0.44 * s); ctx.moveTo(-0.11 * s, -0.36 * s); ctx.lineTo(0.02 * s, -0.36 * s);
      ctx.moveTo(0.2 * s, -0.04 * s); ctx.lineTo(0.36 * s, -0.1 * s); ctx.stroke();
      ctx.beginPath(); ctx.rect(0.15 * s, -0.07 * s, 0.09 * s, 0.07 * s); fs(ctx, o);
    },
    boats: function (ctx, s, o) {     // cluster of small craft, top view
      [[-0.2, -0.24, 0.42], [0.16, 0.0, 0.5], [-0.18, 0.24, 0.42]].forEach(function (b) {
        var x = b[0], y = b[1], l = b[2];
        poly(ctx, s, [[x - l / 2, y + 0.085], [x + l / 5, y + 0.085], [x + l / 2, y], [x + l / 5, y - 0.085], [x - l / 2, y - 0.085]]); fs(ctx, o);
      });
    },
    radar: function (ctx, s, o) {     // radar site: mast, tilted dish, emission arcs
      poly(ctx, s, [[-0.22, 0.44], [0.22, 0.44], [0.07, 0.08], [-0.07, 0.08]]); fs(ctx, o);
      ctx.save(); ctx.translate(0, -0.08 * s); ctx.rotate(-0.6);
      ctx.beginPath(); ctx.moveTo(-0.32 * s, -0.02 * s); ctx.quadraticCurveTo(0, 0.34 * s, 0.32 * s, -0.02 * s); ctx.closePath(); fs(ctx, o);
      ctx.beginPath(); ctx.moveTo(0, 0.1 * s); ctx.lineTo(0, -0.2 * s); ctx.strokeStyle = o.fill; ctx.lineWidth = Math.max(1, s * 0.05); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -0.22 * s, 0.045 * s, 0, TAU); ctx.fillStyle = o.fill; ctx.fill();
      ctx.restore();
      ctx.strokeStyle = o.fill; ctx.lineWidth = Math.max(1, s * 0.04);
      ctx.beginPath(); ctx.arc(0.1 * s, -0.22 * s, 0.26 * s, -1.25, -0.25); ctx.stroke();
      ctx.beginPath(); ctx.arc(0.1 * s, -0.22 * s, 0.38 * s, -1.2, -0.3); ctx.stroke();
    },
    sam: function (ctx, s, o) {       // air-defence site: launcher vehicle with raised missiles
      ctx.beginPath(); ctx.rect(-0.42 * s, 0.2 * s, 0.84 * s, 0.13 * s); fs(ctx, o);
      [-0.27, 0, 0.27].forEach(function (x) { ctx.beginPath(); ctx.arc(x * s, 0.38 * s, 0.065 * s, 0, TAU); fs(ctx, o); });
      [-0.2, 0.02, 0.24].forEach(function (x) {
        ctx.save(); ctx.translate(x * s, 0.2 * s); ctx.rotate(0.5);
        poly(ctx, s, [[-0.05, 0], [0.05, 0], [0.05, -0.42], [0, -0.56], [-0.05, -0.42]]); fs(ctx, o);
        ctx.restore();
      });
    },
    base: function (ctx, s, o) {      // airbase: field boundary with crossing runways
      var bg = o.bg || '#0f2233';
      ctx.beginPath(); ctx.arc(0, 0, 0.46 * s, 0, TAU); fs(ctx, { fill: bg, stroke: o.fill, lw: Math.max(1.5, s * 0.07) });
      ctx.save(); ctx.rotate(-0.6);
      ctx.beginPath(); ctx.rect(-0.36 * s, -0.07 * s, 0.72 * s, 0.14 * s); ctx.fillStyle = o.fill; ctx.fill();
      ctx.setLineDash([s * 0.08, s * 0.07]); ctx.beginPath(); ctx.moveTo(-0.3 * s, 0); ctx.lineTo(0.3 * s, 0); ctx.strokeStyle = bg; ctx.lineWidth = Math.max(1, s * 0.04); ctx.stroke(); ctx.setLineDash([]);
      ctx.restore();
      ctx.save(); ctx.rotate(0.75);
      ctx.beginPath(); ctx.rect(-0.26 * s, -0.045 * s, 0.52 * s, 0.09 * s); ctx.fillStyle = o.fill; ctx.fill();
      ctx.restore();
    },
    cloud: function (ctx, s, o) {
      ctx.beginPath();
      ctx.arc(-0.24 * s, 0.06 * s, 0.2 * s, 0, TAU); ctx.arc(0.02 * s, -0.1 * s, 0.27 * s, 0, TAU); ctx.arc(0.27 * s, 0.05 * s, 0.2 * s, 0, TAU);
      ctx.rect(-0.26 * s, 0.04 * s, 0.54 * s, 0.22 * s);
      ctx.fillStyle = o.fill; ctx.fill();
    },
    wreck: function (ctx, s, o) {
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-0.34 * s, -0.34 * s); ctx.lineTo(0.34 * s, 0.34 * s); ctx.moveTo(0.34 * s, -0.34 * s); ctx.lineTo(-0.34 * s, 0.34 * s);
      ctx.strokeStyle = '#1a0606'; ctx.lineWidth = Math.max(4, s * 0.32); ctx.stroke();
      ctx.strokeStyle = o.fill; ctx.lineWidth = Math.max(2, s * 0.16); ctx.stroke();
    },
    target: function (ctx, s, o) {
      ctx.strokeStyle = o.fill; ctx.lineWidth = Math.max(1.2, s * 0.07);
      ctx.beginPath(); ctx.arc(0, 0, 0.3 * s, 0, TAU);
      [[0, -1], [0, 1], [-1, 0], [1, 0]].forEach(function (d) { ctx.moveTo(d[0] * 0.18 * s, d[1] * 0.18 * s); ctx.lineTo(d[0] * 0.48 * s, d[1] * 0.48 * s); });
      ctx.stroke();
    },
    noentry: function (ctx, s, o) {
      ctx.beginPath(); ctx.arc(0, 0, 0.42 * s, 0, TAU); fs(ctx, { fill: o.fill, stroke: C.ink, lw: 1 });
      ctx.beginPath(); ctx.rect(-0.27 * s, -0.08 * s, 0.54 * s, 0.16 * s); ctx.fillStyle = '#fff'; ctx.fill();
    }
  };
  function drawIcon(ctx, name, x, y, size, rot, o) {
    var f = ICON[name]; if (!f) return;
    ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot);
    ctx.lineJoin = 'round'; ctx.lineCap = 'butt'; ctx.setLineDash([]);
    f(ctx, size, o || { fill: C.text });
    ctx.restore();
  }
  function mark(ctx, kind, x, y, s, color) {   // 'tick' or 'cross' with a dark halo
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.setLineDash([]);
    ctx.beginPath();
    if (kind === 'tick') { ctx.moveTo(x - 0.32 * s, y + 0.02 * s); ctx.lineTo(x - 0.08 * s, y + 0.26 * s); ctx.lineTo(x + 0.36 * s, y - 0.26 * s); }
    else { ctx.moveTo(x - 0.28 * s, y - 0.28 * s); ctx.lineTo(x + 0.28 * s, y + 0.28 * s); ctx.moveTo(x + 0.28 * s, y - 0.28 * s); ctx.lineTo(x - 0.28 * s, y + 0.28 * s); }
    ctx.strokeStyle = C.halo; ctx.lineWidth = Math.max(4, s * 0.36); ctx.stroke();
    ctx.strokeStyle = color; ctx.lineWidth = Math.max(2, s * 0.18); ctx.stroke(); ctx.restore();
  }
  var AC_SIZE = { male: 1.0, hale: 1.2, mpa: 1.08 };
  function acIcon(name) { return AC_SIZE[name] ? name : 'male'; }

  /* ---------- small glyphs for the status, comms and interference layers (all hoisted functions, no load-order needs) ---------- */
  function gArchive(ctx, s, o) {      // a stack of photographs: an off-the-shelf archive image
    var lw = Math.max(1, s * 0.06), f = o.fill || C.text;
    ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.rect(-0.26 * s, -0.4 * s, 0.7 * s, 0.52 * s); fs(ctx, { fill: 'rgba(8,13,20,.9)', stroke: f, lw: lw });
    ctx.beginPath(); ctx.rect(-0.44 * s, -0.22 * s, 0.74 * s, 0.56 * s); fs(ctx, { fill: o.panel || '#22384c', stroke: f, lw: lw });
    ctx.beginPath(); ctx.moveTo(-0.38 * s, 0.28 * s); ctx.lineTo(-0.16 * s, 0); ctx.lineTo(-0.02 * s, 0.16 * s); ctx.lineTo(0.08 * s, 0.06 * s); ctx.lineTo(0.24 * s, 0.28 * s); ctx.closePath(); ctx.fillStyle = f; ctx.fill();
    ctx.beginPath(); ctx.arc(0.14 * s, -0.08 * s, 0.06 * s, 0, TAU); ctx.fill();
  }
  function disc(ctx, x, y, r, fill, stroke, lw) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = fill; ctx.fill();
    if (stroke) { ctx.setLineDash([]); ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1.2; ctx.stroke(); }
  }
  // kind: clock | wrench | arrow | padlock | brokenlink | cell | hq | dish | jammer.  s = box size in px.
  function glyph(ctx, kind, x, y, s, col) {
    var h = s / 2, i;
    ctx.save(); ctx.translate(x, y); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.setLineDash([]);
    ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = Math.max(1.1, s * 0.13);
    if (kind === 'clock') {
      ctx.beginPath(); ctx.arc(0, 0, h * 0.82, 0, TAU); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -h * 0.5); ctx.lineTo(0, 0); ctx.lineTo(h * 0.38, h * 0.22); ctx.stroke();
    } else if (kind === 'wrench') {
      ctx.rotate(0.78); ctx.lineWidth = Math.max(1.6, s * 0.2);
      ctx.beginPath(); ctx.moveTo(0, -h * 0.1); ctx.lineTo(0, h * 0.85); ctx.stroke();
      ctx.lineWidth = Math.max(1.3, s * 0.16); ctx.beginPath(); ctx.arc(0, -h * 0.45, h * 0.36, -Math.PI / 2 + 0.75, Math.PI * 1.5 - 0.75); ctx.stroke();
    } else if (kind === 'arrow') {
      ctx.beginPath(); ctx.moveTo(-h * 0.75, 0); ctx.lineTo(h * 0.7, 0); ctx.moveTo(h * 0.15, -h * 0.5); ctx.lineTo(h * 0.7, 0); ctx.lineTo(h * 0.15, h * 0.5); ctx.stroke();
    } else if (kind === 'padlock') {
      ctx.beginPath(); ctx.arc(0, -h * 0.12, h * 0.42, Math.PI, 0); ctx.stroke();
      ctx.beginPath(); ctx.rect(-h * 0.66, -h * 0.12, h * 1.32, h * 0.95); ctx.fill();
    } else if (kind === 'brokenlink') {
      ctx.rotate(-0.5);
      ctx.beginPath(); ctx.ellipse(-h * 0.52, 0, h * 0.42, h * 0.26, 0, 0.7, TAU - 0.7); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(h * 0.52, 0, h * 0.42, h * 0.26, 0, Math.PI + 0.7, Math.PI * 3 - 0.7); ctx.stroke();
      ctx.lineWidth = Math.max(1, s * 0.09);
      ctx.beginPath(); ctx.moveTo(-h * 0.12, -h * 0.75); ctx.lineTo(-h * 0.04, -h * 0.38); ctx.moveTo(h * 0.12, h * 0.75); ctx.lineTo(h * 0.04, h * 0.38); ctx.stroke();
    } else if (kind === 'cell') {            // forward cell: a mast with radio waves over a tent
      ctx.beginPath(); ctx.moveTo(-h * 0.7, h * 0.72); ctx.lineTo(0, -h * 0.05); ctx.lineTo(h * 0.7, h * 0.72); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -h * 0.55); ctx.stroke();
      ctx.lineWidth = Math.max(1, s * 0.09);
      ctx.beginPath(); ctx.arc(0, -h * 0.55, h * 0.36, -2.5, -0.64); ctx.stroke();
    } else if (kind === 'hq') {              // theatre centre: a star
      ctx.beginPath();
      for (i = 0; i < 10; i++) { var r = i % 2 ? h * 0.38 : h * 0.9, an = -Math.PI / 2 + i * Math.PI / 5; if (i) ctx.lineTo(Math.cos(an) * r, Math.sin(an) * r); else ctx.moveTo(Math.cos(an) * r, Math.sin(an) * r); }
      ctx.closePath(); ctx.fill();
    } else if (kind === 'dish') {            // ground station: a dish on a tripod
      ctx.beginPath(); ctx.moveTo(-h * 0.5, h * 0.8); ctx.lineTo(0, h * 0.1); ctx.lineTo(h * 0.5, h * 0.8); ctx.stroke();
      ctx.save(); ctx.translate(0, -h * 0.1); ctx.rotate(-0.7);
      ctx.beginPath(); ctx.moveTo(-h * 0.7, -h * 0.05); ctx.quadraticCurveTo(0, h * 0.75, h * 0.7, -h * 0.05); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(0, h * 0.1); ctx.lineTo(0, -h * 0.5); ctx.stroke(); ctx.restore();
    } else if (kind === 'jammer') {          // a jammer: a triangle emitter
      ctx.beginPath(); ctx.moveTo(0, -h * 0.8); ctx.lineTo(h * 0.75, h * 0.6); ctx.lineTo(-h * 0.75, h * 0.6); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
  // a small status badge (dark disc, coloured rim, glyph) pinned to the corner of another icon
  function stBadge(ctx, kind, x, y, col) { ctx.save(); disc(ctx, x, y, 6.2, 'rgba(8,13,20,.95)', col, 1.1); glyph(ctx, kind, x, y, 8.4, col); ctx.restore(); }
  function envelope(ctx, x, y, s, col) {     // a report in transit
    var w = s, h = s * 0.68;
    ctx.save(); ctx.setLineDash([]); ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.rect(x - w / 2, y - h / 2, w, h); ctx.fillStyle = 'rgba(8,13,20,.95)'; ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - w / 2, y - h / 2); ctx.lineTo(x, y + h * 0.08); ctx.lineTo(x + w / 2, y - h / 2); ctx.stroke();
    ctx.restore();
  }
  function zigzag(ctx, x0, y0, x1, y1, amp, n) {   // noise line between two points (path only)
    var dx = x1 - x0, dy = y1 - y0, d = Math.sqrt(dx * dx + dy * dy) || 1, nx = -dy / d, ny = dx / d;
    ctx.moveTo(x0, y0);
    for (var i = 1; i < n; i++) { var f = i / n, s = i % 2 ? amp : -amp; ctx.lineTo(x0 + dx * f + nx * s, y0 + dy * f + ny * s); }
    ctx.lineTo(x1, y1);
  }
  function hatchBox(ctx, x, y, w, h, ang, col) {   // hatched closed area (no-fly box)
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w, h); ctx.fillStyle = rgba(col, 0.16); ctx.fill();
    ctx.save(); ctx.clip(); ctx.beginPath();
    for (var d = -w; d <= w; d += 7) { ctx.moveTo(d - h, h); ctx.lineTo(d + h, -h); }
    ctx.strokeStyle = rgba(col, 0.6); ctx.lineWidth = 1.3; ctx.setLineDash([]); ctx.stroke(); ctx.restore();
    ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w, h); ctx.setLineDash([6, 4]); ctx.strokeStyle = col; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.restore();
  }

  /* ---------- projections: both return {x, y, v} with v = 2 front, 1 behind the globe but beyond its limb, 0 hidden ---------- */
  function extentOf(P) {
    var e = (P && P.extent) || {}, lo = arr(e.lon), la = arr(e.lat);
    var w = num(lo[0], 104), ea = num(lo[1], 128), s = num(la[0], 4), n = num(la[1], 26);
    if (ea <= w) ea = w + 1; if (n <= s) n = s + 1;
    return { w: w, e: ea, s: s, n: n, lonC: (w + ea) / 2, latC: (s + n) / 2 };
  }
  /* The theatre map is a fixed box of ground: the operating area (S.ext) and a margin round it (S.box, the payload's
     "frame"). The view never leaves the box, and the weather is drawn for the box and nowhere else, so on the
     theatre map the cloud picture always runs edge to edge.
       At zoom 1 the box fills the canvas ("cover"): where the canvas is not the box's shape, a little of the box is
     off one pair of edges. It is never zoomed so far that the operating area itself (and half a degree round it)
     is cut, so on a canvas much taller or wider than the box the box is shown whole and the canvas is shortened to
     it (layout), or the strip beyond it is left blank (drawBase). */
  function boxOf(P) {
    var ex = extentOf(P), f = (P && P.frame) || {}, lo = arr(f.lon), la = arr(f.lat);
    var w = Math.min(ex.w, num(lo[0], ex.w)), e = Math.max(ex.e, num(lo[1], ex.e)), s = Math.min(ex.s, num(la[0], ex.s)), n = Math.max(ex.n, num(la[1], ex.n));
    return { w: w, e: e, s: s, n: n, lonC: (w + e) / 2, latC: (s + n) / 2 };
  }
  function fitK(W, H) {                     // pixels per degree of latitude at zoom 1
    var b = S.box, ex = S.ext, cosm = Math.cos(b.latC * D2R) || 1, m = 0.5;
    var cover = Math.max(W / ((b.e - b.w) * cosm), H / (b.n - b.s));
    var whole = Math.min(W / ((Math.min(b.e, ex.e + m) - Math.max(b.w, ex.w - m)) * cosm), H / (Math.min(b.n, ex.n + m) - Math.max(b.s, ex.s - m)));
    return Math.min(cover, whole);
  }
  function makeView() {
    var W = S.W, H = S.H, ex = S.ext, V = { W: W, H: H, globe: S.proj === 'globe' };
    if (!V.globe) {
      var cosm = Math.cos(S.box.latC * D2R) || 1, k0 = fitK(W, H);
      var k = k0 * S.th.zoom, kx = k * cosm, c = S.th;
      V.k = k; V.kx = kx; V.kmPx = k / KM_DEG; V.u = S.wide ? clamp(k0 / 19, 0.85, 1) : 1;      // u: icon scale (the wide theatre is denser on a narrow canvas)
      V.p = function (lat, lon) { return { x: W / 2 + wrap180(lon - c.lon) * kx, y: H / 2 - (lat - c.lat) * k, v: 2 }; };
      V.inv = function (x, y) { return { lat: c.lat - (y - H / 2) / k, lon: c.lon + (x - W / 2) / kx }; };
      V.dl = function (lon) { return wrap180(lon - c.lon); };
    } else {
      var g = S.gl, R = Math.min(W, H) * 0.43 * g.zoom, p0 = g.lat * D2R, s0 = Math.sin(p0), c0 = Math.cos(p0);
      V.R = R; V.cx = W / 2; V.cy = H / 2; V.kmPx = R / RE; V.u = 1;
      V.p = function (lat, lon, alt) {
        var p = lat * D2R, dl = (lon - g.lon) * D2R, cp = Math.cos(p), sp = Math.sin(p), cl = Math.cos(dl);
        var X = cp * Math.sin(dl), Y = c0 * sp - s0 * cp * cl, Z = s0 * sp + c0 * cp * cl, rr = alt ? 1 + alt / RE : 1;
        return { x: W / 2 + R * rr * X, y: H / 2 - R * rr * Y, v: Z >= 0 ? 2 : ((X * X + Y * Y) * rr * rr > 1.0004 ? 1 : 0), X: X, Y: Y, z: Z };
      };
    }
    return V;
  }
  function clampView() {
    var b = S.box, t = S.th, g = S.gl;
    t.zoom = clamp(t.zoom, 1, 10);            // zoom 1 is the whole box; there is nothing to show beyond it
    if (S.W && S.H) {                         // the centre can move only as far as keeps the view inside the box
      var k = fitK(S.W, S.H) * t.zoom, hx = S.W / 2 / (k * (Math.cos(b.latC * D2R) || 1)), hy = S.H / 2 / k;
      t.lon = b.e - b.w > 2 * hx ? clamp(t.lon, b.w + hx, b.e - hx) : b.lonC;
      t.lat = b.n - b.s > 2 * hy ? clamp(t.lat, b.s + hy, b.n - hy) : b.latC;
    } else { t.lat = clamp(t.lat, b.s, b.n); t.lon = clamp(t.lon, b.w, b.e); }
    g.zoom = clamp(g.zoom, 0.55, 7); g.lat = clamp(g.lat, -85, 85); g.lon = wrap180(g.lon);
  }
  function resetView(which) {
    var ex = S.box;
    if (!which || which === 'theatre') S.th = { lat: ex.latC, lon: ex.lonC, zoom: 1 };
    if (!which || which === 'globe') S.gl = { lat: ex.latC, lon: ex.lonC, zoom: 1 };
    S.layoutKey = '';
  }
  function viewIsDefault() {
    var ex = S.box, v = S.proj === 'globe' ? S.gl : S.th;
    return Math.abs(v.zoom - 1) < 1e-6 && Math.abs(v.lat - ex.latC) < 1e-6 && Math.abs(v.lon - ex.lonC) < 1e-6;
  }

  /* Stroke a geographic polyline. pts = [[lat, lon] | null, ...]. o = {color, width, dash, alpha, alt, far (alpha multiplier for the
     far-side-but-visible part on the globe, 0 = hide)}. Breaks at nulls, at the +/-180 seam (flat map) and at the limb (globe). */
  function strokeGeo(ctx, V, pts, o) {
    o = o || {};
    var alt = o.alt || 0, far = o.far || 0, i, q, a;
    ctx.save();
    ctx.lineWidth = o.width || 1; ctx.strokeStyle = o.color || C.text; ctx.lineJoin = 'round'; ctx.lineCap = o.cap || 'butt';
    ctx.setLineDash(o.dash || []);
    if (o.dashOffset) ctx.lineDashOffset = o.dashOffset;
    var baseA = o.alpha === undefined ? 1 : o.alpha;
    if (!V.globe) {
      var prevDl = null, open = false;
      ctx.globalAlpha = baseA; ctx.beginPath();
      for (i = 0; i < pts.length; i++) {
        q = pts[i];
        if (!q) { open = false; prevDl = null; continue; }
        var dl = V.dl(q[1]); a = V.p(q[0], q[1]);
        if (open && prevDl !== null && Math.abs(dl - prevDl) > 180) open = false;
        if (open) ctx.lineTo(a.x, a.y); else { ctx.moveTo(a.x, a.y); open = true; }
        prevDl = dl;
      }
      ctx.stroke();
    } else {
      for (var pass = 2; pass >= 1; pass--) {          // 2 = front, 1 = behind the limb (dimmed)
        if (pass === 1 && !(far > 0 && alt > 0)) break;
        ctx.globalAlpha = baseA * (pass === 2 ? 1 : far); ctx.beginPath();
        var on = false, prev = null;
        for (i = 0; i < pts.length; i++) {
          q = pts[i];
          if (!q) { on = false; prev = null; continue; }
          a = V.p(q[0], q[1], alt);
          if (a.v === pass) {
            if (on) ctx.lineTo(a.x, a.y);
            else { if (prev && prev.v !== 0 || (prev && pass === 2)) { ctx.moveTo(prev.x, prev.y); ctx.lineTo(a.x, a.y); } else ctx.moveTo(a.x, a.y); on = true; }
          } else on = false;
          prev = a;
        }
        ctx.stroke();
      }
    }
    ctx.restore();
  }
  /* Fill (and optionally stroke) a closed geographic ring given as [[lon, lat], ...] (geo.js order) or [[lat, lon], ...] (latFirst). */
  function ringPath(ctx, V, ring, latFirst) {
    var n = ring.length, i, a, any = false, pr = [];
    for (i = 0; i < n; i++) {
      a = latFirst ? V.p(ring[i][0], ring[i][1]) : V.p(ring[i][1], ring[i][0]);
      if (a.v === 2) any = true;
      pr.push(a);
    }
    if (!any) return false;
    if (!V.globe) {
      var minx = 1e9, maxx = -1e9, miny = 1e9, maxy = -1e9;
      for (i = 0; i < n; i++) { a = pr[i]; if (a.x < minx) minx = a.x; if (a.x > maxx) maxx = a.x; if (a.y < miny) miny = a.y; if (a.y > maxy) maxy = a.y; }
      if (maxx < -20 || minx > V.W + 20 || maxy < -20 || miny > V.H + 20) return false;
    }
    for (i = 0; i < n; i++) {
      a = pr[i];
      var x = a.x, y = a.y;
      if (V.globe && a.v !== 2) { var m = Math.sqrt(a.X * a.X + a.Y * a.Y) || 1; x = V.cx + V.R * a.X / m; y = V.cy - V.R * a.Y / m; }   // clamp far-side points to the limb
      if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
    }
    ctx.closePath();
    return true;
  }
  function niceStep(span, target) {
    var steps = [0.5, 1, 2, 5, 10, 15, 30, 45], raw = span / target;
    for (var i = 0; i < steps.length; i++) if (steps[i] >= raw) return steps[i];
    return 45;
  }
  function fmtDeg(v, pos, neg) { var a = Math.abs(v); return (Math.round(a * 10) / 10) + '\u00b0' + (v < 0 ? neg : pos); }

  /* ---------- base map ---------- */
  function drawBase(ctx, V) {
    var W = V.W, H = V.H, G = window.CA_GEO || {}, land = arr(G.land50), coast = arr(G.coast110), i, a, b;
    ctx.save();
    if (!V.globe) {
      var g1 = ctx.createLinearGradient(0, 0, 0, H); g1.addColorStop(0, '#0d1d2c'); g1.addColorStop(1, '#0a1622');
      ctx.fillStyle = g1; ctx.fillRect(0, 0, W, H);
      ctx.beginPath();
      for (i = 0; i < land.length; i++) if (arr(land[i]).length > 2) ringPath(ctx, V, land[i], false);
      ctx.fillStyle = C.land; ctx.fill(); ctx.strokeStyle = C.landEdge; ctx.lineWidth = 1; ctx.stroke();
      // graticule with degree labels
      var tl = V.inv(0, 0), br = V.inv(W, H), step = niceStep(tl.lat - br.lat, 5), v;
      ctx.strokeStyle = C.grid; ctx.lineWidth = 1; ctx.beginPath();
      for (v = Math.ceil(br.lat / step) * step; v <= tl.lat; v += step) { a = V.p(v, S.th.lon); ctx.moveTo(0, Math.round(a.y) + 0.5); ctx.lineTo(W, Math.round(a.y) + 0.5); }
      for (v = Math.ceil(tl.lon / step) * step; v <= br.lon; v += step) { a = V.p(S.th.lat, v); ctx.moveTo(Math.round(a.x) + 0.5, 0); ctx.lineTo(Math.round(a.x) + 0.5, H); }
      ctx.stroke();
      for (v = Math.ceil(br.lat / step) * step; v <= tl.lat; v += step) { a = V.p(v, S.th.lon); if (a.y > 34 && a.y < H - 44 && !under(V, W - 20, a.y - 7)) label(ctx, fmtDeg(v, 'N', 'S'), W - 5, a.y - 7, { size: 10, color: 'rgba(159,176,195,.75)', align: 'right' }); }
      for (v = Math.ceil(tl.lon / step) * step; v <= br.lon; v += step) { a = V.p(S.th.lat, v); if (a.x > 150 && a.x < W - 50) label(ctx, fmtDeg(wrap180(v), 'E', 'W'), a.x + 4, H - 8, { size: 10, color: 'rgba(159,176,195,.75)' }); }
      // the operating area's nominal bounds
      a = V.p(S.ext.n, S.ext.w); b = V.p(S.ext.s, S.ext.e);
      ctx.setLineDash([2, 5]); ctx.strokeStyle = 'rgba(140,170,200,.28)'; ctx.strokeRect(a.x, a.y, b.x - a.x, b.y - a.y); ctx.setLineDash([]);
      // anything beyond the map box is not part of the map
      a = V.p(S.box.n, S.box.w); b = V.p(S.box.s, S.box.e); ctx.fillStyle = '#070b11';
      if (a.x > 0.5) ctx.fillRect(0, 0, a.x, H); if (b.x < W - 0.5) ctx.fillRect(b.x, 0, W - b.x, H);
      if (a.y > 0.5) ctx.fillRect(0, 0, W, a.y); if (b.y < H - 0.5) ctx.fillRect(0, b.y, W, H - b.y);
    } else {
      ctx.fillStyle = '#070b11'; ctx.fillRect(0, 0, W, H);
      var R = V.R, cx = V.cx, cy = V.cy;
      var halo = ctx.createRadialGradient(cx, cy, R * 0.97, cx, cy, R * 1.09);
      halo.addColorStop(0, 'rgba(79,195,247,.30)'); halo.addColorStop(1, 'rgba(79,195,247,0)');
      ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(cx, cy, R * 1.09, 0, TAU); ctx.fill();
      var sph = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.35, R * 0.1, cx, cy, R);
      sph.addColorStop(0, '#12293d'); sph.addColorStop(0.7, '#0c1c2b'); sph.addColorStop(1, '#07111b');
      ctx.fillStyle = sph; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fill();
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.clip();
      ctx.beginPath();
      for (i = 0; i < coast.length; i++) { var c = arr(coast[i]); if (c.length > 3 && c[0][0] === c[c.length - 1][0] && c[0][1] === c[c.length - 1][1]) ringPath(ctx, V, c, false); }
      for (i = 0; i < land.length; i++) if (arr(land[i]).length > 2) ringPath(ctx, V, land[i], false);
      ctx.fillStyle = C.land; ctx.fill();
      ctx.restore();
      var gl = [], la, lo;
      for (la = -60; la <= 60; la += 30) { for (lo = -180; lo <= 180; lo += 5) gl.push([la, lo]); gl.push(null); }
      for (lo = -180; lo < 180; lo += 30) { for (la = -85; la <= 85; la += 5) gl.push([la, lo]); gl.push(null); }
      strokeGeo(ctx, V, gl, { color: 'rgba(140,170,200,.12)', width: 1 });
      for (i = 0; i < coast.length; i++) {
        var line = arr(coast[i]), pts = [];
        for (var j = 0; j < line.length; j++) pts.push([line[j][1], line[j][0]]);
        strokeGeo(ctx, V, pts, { color: '#5b7a72', width: 1 });
      }
      if (S.gl.zoom > 2.2) for (i = 0; i < land.length; i++) {
        var l2 = arr(land[i]), p2 = [];
        if (l2.length > 400) continue;
        for (var k2 = 0; k2 < l2.length; k2++) p2.push([l2[k2][1], l2[k2][0]]);
        strokeGeo(ctx, V, p2, { color: C.landEdge, width: 1 });
      }
      ctx.strokeStyle = 'rgba(120,190,235,.55)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke();
      // outline of the theatre map's box so the trainee can find it on the sphere
      var ex = S.box, box = linePts(ex.s, ex.w, ex.s, ex.e, 12).concat(linePts(ex.s, ex.e, ex.n, ex.e, 12), linePts(ex.n, ex.e, ex.n, ex.w, 12), linePts(ex.n, ex.w, ex.s, ex.w, 12));
      strokeGeo(ctx, V, box, { color: 'rgba(79,195,247,.45)', width: 1, dash: [3, 4] });
    }
    ctx.restore();
  }
  function drawScale(ctx, V) {
    var kmPx = V.kmPx, maxKm = 130 / kmPx, steps = [10, 20, 50, 100, 200, 500, 1000, 2000, 5000], km = steps[0];
    for (var i = 0; i < steps.length; i++) if (steps[i] <= maxKm) km = steps[i];
    var w = km * kmPx, x = 14, y = V.H - 26;
    ctx.save();
    ctx.fillStyle = 'rgba(8,13,20,.72)'; roundRect(ctx, x - 7, y - 17, Math.max(w, 60) + 14, 27, 5); ctx.fill();
    if (S) S.scaleRect = { x: x - 7, y: y - 17, w: Math.max(w, 60) + 14, h: 27 };
    ctx.strokeStyle = C.text; ctx.lineWidth = 1.5; ctx.beginPath();
    ctx.moveTo(x, y - 4); ctx.lineTo(x, y + 2); ctx.lineTo(x + w, y + 2); ctx.lineTo(x + w, y - 4); ctx.moveTo(x + w / 2, y - 1); ctx.lineTo(x + w / 2, y + 2); ctx.stroke();
    label(ctx, km + ' km' + (V.globe ? ' (at centre)' : ''), x, y - 9, { size: 10, color: C.dim, halo: false });
    ctx.restore();
  }

  /* ---------- version 5: the wide theatre and its inset maps (flat map only; the globe shows everything at its true place) ---------- */
  var FOCUSC = '#ffe066';
  // true for the wide (Guam) theatre: about twice as wide as it is tall. Older saves send a near-square extent and keep every old rule.
  function isWide(ex) { ex = ex || S.ext; return (ex.e - ex.w) * Math.cos(ex.latC * D2R) / (ex.n - ex.s) > 1.6; }
  function fmtKm(v) { var s = String(Math.round(num(v, 0))), out = ''; while (s.length > 3) { out = ',' + s.slice(-3) + out; s = s.slice(0, -3); } return s + out + ' km'; }
  function insetSig() { return arr(S.P && S.P.insets).map(function (d) { return d ? [d.id, arr(d.lon).join(':'), arr(d.lat).join(':')].join('/') : ''; }).join(';'); }
  /* The insets are fixed furniture stacked down the top-right corner of the canvas: they do not move when the main map is panned or
     zoomed. Each has its own projection p(lat, lon) -> canvas pixels. Returns [] on the globe and for payloads without insets. */
  function insetList(V) {
    if (!S || !V || V.globe || !layerOn('comms')) return [];      // the inset map exists only to carry the comms routes
    var defs = arr(S.P && S.P.insets);
    if (!defs.length) return [];
    var key = V.W + '|' + V.H + '|' + (S.ctx ? 1 : 0) + '|' + str(S.P && S.P.label).length + '|' + insetSig();
    if (S.insC && S.insC.key === key) return S.insC.list;
    var list = [], y0 = 8, lab = str(S.P && S.P.label);
    if (lab && S.ctx && 6 + textW(S.ctx, lab, V.W < 820 ? 9 : 10, false) + 12 > V.W - Math.round(clamp(V.W * 0.215, 168, 230)) - 14) y0 = 28;      // keep clear of a long banner
    defs.forEach(function (d) {
      if (!d || d.id === undefined || d.id === null) return;
      var lo = arr(d.lon), la = arr(d.lat);
      if (!fin(lo[0]) || !fin(lo[1]) || !fin(la[0]) || !fin(la[1]) || la[1] <= la[0]) return;
      var span = wrap180(lo[1] - lo[0]); if (span <= 0) span += 360;
      var ls = la[1] - la[0], asp = span * Math.cos((la[0] + la[1]) / 2 * D2R) / ls, hd = 17;
      var w = Math.round(clamp(V.W * 0.215, 168, 230)), mh = Math.round(w / asp);
      if (mh + hd > V.H * 0.42) { mh = Math.round(V.H * 0.42 - hd); w = Math.round(mh * asp); }
      if (w < 60 || mh < 40 || y0 + mh + hd > V.H - 60) return;                 // no room: leave it out rather than cover the map
      var I = { id: d.id, def: d, blk: null, x: V.W - w - 8, y: y0, w: w, h: mh + hd, hd: hd, mx: V.W - w - 8, my: y0 + hd, mw: w, mh: mh, kx: w / span, ky: mh / ls, kmPx: mh / ls / KM_DEG };
      I.p = function (lat, lon) { return { x: I.mx + wrap180(lon - lo[0]) * I.kx, y: I.my + (la[1] - lat) * I.ky, v: 2, inset: I.id }; };
      I.has = function (lat, lon) { var dl = wrap180(lon - lo[0]); return dl >= -0.3 && dl <= span + 0.3 && lat >= la[0] - 0.3 && lat <= la[1] + 0.3; };
      I.blk = { x: I.x - 3, y: I.y - 3, w: I.w + 6, h: I.h + 6 };
      list.push(I); y0 += mh + hd + 8;
    });
    S.insC = { key: key, list: list };
    return list;
  }
  function insetRings(I) {                                 // the land polygons that show in this inset (looked up once)
    if (I.rings) return I.rings;
    var land = arr((window.CA_GEO || {}).land50), out = [];
    for (var i = 0; i < land.length; i++) {
      var r = arr(land[i]); if (r.length < 3) continue;
      for (var j = 0; j < r.length; j++) if (I.has(r[j][1], r[j][0])) { out.push(r); break; }
    }
    I.rings = out;
    return out;
  }
  function inRect(R, x, y, m) { m = m || 0; return x >= R.x - m && x <= R.x + R.w + m && y >= R.y - m && y <= R.y + R.h + m; }
  // Where the segment from a (outside the inset) to b (inside it) crosses the inset frame: {x, y, edge: 0 left | 1 top | 2 right | 3 bottom}
  function frameCross(I, a, b) {
    if (inRect(I, a.x, a.y) || !inRect(I, b.x, b.y)) return null;
    var dx = b.x - a.x, dy = b.y - a.y, best = null;
    function tryEdge(t, edge) {
      if (!(t >= 0 && t <= 1)) return;
      var x = a.x + dx * t, y = a.y + dy * t;
      if (!inRect(I, x, y, 0.01)) return;
      if (!best || t < best.t) best = { t: t, x: x, y: y, edge: edge };
    }
    if (dx) { tryEdge((I.x - a.x) / dx, 0); tryEdge((I.x + I.w - a.x) / dx, 2); }
    if (dy) { tryEdge((I.y - a.y) / dy, 1); tryEdge((I.y + I.h - a.y) / dy, 3); }
    return best;
  }
  /* Each link that runs into an inset crosses its frame at a "port". Links that would cross the same edge within a few pixels of one
     another are spread apart along that edge (keeping their order, so they never cross): the last leg is a schematic, not a route. */
  function computePorts(V, sc) {
    var out = {}, net = layerOn('comms') ? commsNet(sc) : null, ins = insetList(V), groups = {};
    if (!net || !ins.length) return out;
    arr(net.links).forEach(function (l) {
      if (!l || l.to_inset === undefined || l.to_inset === null) return;
      var I = byId(ins, l.to_inset); if (!I) return;
      var m = linkMain(V, sc, net, l, I); if (!m || m.length < 2) return;
      var c = frameCross(I, m[m.length - 2], m[m.length - 1]); if (!c) return;
      var k = I.id + '|' + c.edge;
      (groups[k] = groups[k] || { I: I, edge: c.edge, list: [] }).list.push({ ch: l.channel, c: c });
    });
    Object.keys(groups).forEach(function (k) {
      var g = groups[k], I = g.I, vert = g.edge === 0 || g.edge === 2, lo = (vert ? I.y : I.x) + 10, hi = (vert ? I.y + I.h : I.x + I.w) - 10, n = g.list.length, i;
      g.list.sort(function (p, q) { return vert ? p.c.y - q.c.y : p.c.x - q.c.x; });
      var pos = g.list.map(function (q) { return vert ? q.c.y : q.c.x; }), gap = n > 1 ? Math.min(24, (hi - lo) / (n - 1)) : 0, push = 0;
      for (i = 1; i < n; i++) if (pos[i] < pos[i - 1] + gap) { push += pos[i - 1] + gap - pos[i]; pos[i] = pos[i - 1] + gap; }
      for (i = 0; i < n; i++) pos[i] -= push / 2;
      for (i = 0; i < n; i++) pos[i] = Math.max(pos[i], lo + i * gap);
      for (i = n - 1; i >= 0; i--) pos[i] = Math.min(pos[i], hi - (n - 1 - i) * gap);
      g.list.forEach(function (q, j) { out[q.ch] = vert ? { x: q.c.x, y: pos[j], edge: g.edge } : { x: pos[j], y: q.c.y, edge: g.edge }; });
    });
    return out;
  }
  function breakMark(ctx, x, y, ang, col) {                // '//' across a line: the leg beyond it is not drawn to scale
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.lineCap = 'round'; ctx.setLineDash([]);
    ctx.beginPath();
    [-2.6, 2.6].forEach(function (d) { ctx.moveTo(d - 2.4, 6.5); ctx.lineTo(d + 2.4, -6.5); });
    ctx.strokeStyle = 'rgba(6,10,16,.95)'; ctx.lineWidth = 4.6; ctx.stroke();
    ctx.strokeStyle = col || '#ffffff'; ctx.lineWidth = 1.9; ctx.stroke();
    ctx.restore();
  }
  // A label kept inside the inset's map area: the first of a few places around (cx, cy) that is free of other text and of the links.
  function insetLabel(ctx, I, s, cx, cy, r, o) {
    var w = textW(ctx, s, o.size, o.bold || o.semi), h = o.size + 2, best = null, bc = 1e12;
    var obs = S.lbl.concat(S.blk.filter(function (b) { return b !== I.blk; }));
    [[0, -r - 8], [0, r + 9], [r + 5 + w / 2, 0], [-r - 5 - w / 2, 0], [0, -r - 21], [0, r + 22], [r + 5 + w / 2, 14], [-r - 5 - w / 2, 14], [r + 5 + w / 2, -14], [-r - 5 - w / 2, -14], [0, r + 35], [0, -r - 34]].forEach(function (c, i) {
      var x = clamp(cx + c[0], I.mx + w / 2 + 3, I.mx + I.mw - w / 2 - 3), y = clamp(cy + c[1], I.my + h / 2 + 2, I.my + I.mh - h / 2 - 2), cost = i * 0.01 + (Math.abs(x - cx - c[0]) + Math.abs(y - cy - c[1])) * 0.5;
      if (Math.abs(x - cx) < w / 2 + r && Math.abs(y - cy) < h / 2 + r) cost += 400;                       // it would sit on the icon itself
      for (var k = 0; k < obs.length; k++) { var b = obs[k], ow = Math.min(x + w / 2, b.x + b.w) - Math.max(x - w / 2, b.x) + 3, oh = Math.min(y + h / 2, b.y + b.h) - Math.max(y - h / 2, b.y) + 2; if (ow > 0 && oh > 0) cost += ow * oh * (b.w <= 6 ? 8 : 1); }      // small blockers are points on a link line
      if (cost < bc) { bc = cost; best = [x, y]; }
    });
    o.align = 'center';
    label(ctx, s, best[0], best[1], o);
  }
  function drawInsetBox(ctx, V, I) {
    var d = I.def, rings = insetRings(I), i, j, a;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.75)'; ctx.shadowBlur = 10; ctx.fillStyle = '#0c1b2a'; ctx.fillRect(I.x, I.y, I.w, I.h); ctx.shadowBlur = 0; ctx.shadowColor = 'transparent';
    ctx.save(); ctx.beginPath(); ctx.rect(I.mx, I.my, I.mw, I.mh); ctx.clip();
    var g1 = ctx.createLinearGradient(0, I.my, 0, I.my + I.mh); g1.addColorStop(0, '#102437'); g1.addColorStop(1, '#0c1b2a');
    ctx.fillStyle = g1; ctx.fillRect(I.mx, I.my, I.mw, I.mh);
    var lo = arr(d.lon), la = arr(d.lat), v;
    ctx.strokeStyle = C.grid; ctx.lineWidth = 1; ctx.beginPath();
    for (v = Math.ceil(la[0] / 2) * 2; v <= la[1]; v += 2) { a = I.p(v, lo[0]); ctx.moveTo(I.mx, Math.round(a.y) + 0.5); ctx.lineTo(I.mx + I.mw, Math.round(a.y) + 0.5); }
    for (v = Math.ceil(lo[0] / 2) * 2; v <= lo[0] + I.mw / I.kx; v += 2) { a = I.p(la[0], v); ctx.moveTo(Math.round(a.x) + 0.5, I.my); ctx.lineTo(Math.round(a.x) + 0.5, I.my + I.mh); }
    ctx.stroke();
    ctx.beginPath();
    for (i = 0; i < rings.length; i++) { for (j = 0; j < rings[i].length; j++) { a = I.p(rings[i][j][1], rings[i][j][0]); if (j) ctx.lineTo(a.x, a.y); else ctx.moveTo(a.x, a.y); } ctx.closePath(); }
    ctx.fillStyle = '#263a36'; ctx.fill(); ctx.strokeStyle = '#5b7a72'; ctx.lineWidth = 1; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#16293b'; ctx.fillRect(I.x, I.y, I.w, I.hd);
    ctx.strokeStyle = 'rgba(170,205,232,.9)'; ctx.lineWidth = 1.3; ctx.setLineDash([]); ctx.strokeRect(I.x + 0.5, I.y + 0.5, I.w - 1, I.h - 1);
    ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(170,205,232,.45)'; ctx.beginPath(); ctx.moveTo(I.x, I.y + I.hd + 0.5); ctx.lineTo(I.x + I.w, I.y + I.hd + 0.5); ctx.stroke();
    var title = str(d.title || d.id), brg = bearing(S.ext.latC, S.ext.lonC, (la[0] + la[1]) / 2, lo[0]), dir = ['north', 'east', 'south', 'west'][((Math.round(brg / 90) % 4) + 4) % 4];
    var notes = ['far ' + dir + ' of this map \u00b7 own scale', 'far ' + dir + ' \u00b7 own scale', 'own scale'], note = notes[2];
    label(ctx, title, I.x + 6, I.y + I.hd / 2 + 0.5, { size: 10, bold: true, color: '#e6edf3', halo: false });
    for (i = notes.length - 1; i >= 0; i--) if (textW(ctx, title, 10, true) + textW(ctx, notes[i], 8.5, false) + 20 <= I.w) note = notes[i];
    label(ctx, note, I.x + I.w - 6, I.y + I.hd / 2 + 0.5, { size: 8.5, color: '#a9bccf', align: 'right', halo: false });
    // the inset's own scale bar
    var steps = [20, 50, 100, 200, 500, 1000], km = steps[0];
    for (i = 0; i < steps.length; i++) if (steps[i] * I.kmPx <= I.mw * 0.22) km = steps[i];
    var bw = km * I.kmPx, bx = I.mx + 6, by = I.my + I.mh - 6;
    ctx.strokeStyle = '#c6d2df'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(bx, by - 4); ctx.lineTo(bx, by); ctx.lineTo(bx + bw, by); ctx.lineTo(bx + bw, by - 4); ctx.stroke();
    label(ctx, km + ' km', bx, by - 10, { size: 8.5, color: '#a9bccf', haloW: 2 });
    ctx.restore();
  }
  /* Drawn after everything on the main map, so the box covers whatever slid under it; then the part of each link that runs inside the
     box is drawn again on top, with its break mark where it crosses the frame, and the nodes that live in the inset. */
  function drawInsets(ctx, V, sc) {
    var ins = insetList(V);
    S.dbg.insets = [];
    if (!ins.length) return;
    ins.forEach(function (I) {
      // anything that ended up under the box is no longer on screen: drop it from the label and hit registries (partly covered text is flagged)
      S.lbl = S.lbl.filter(function (b) {
        if (b.x >= I.x && b.y >= I.y && b.x + b.w <= I.x + I.w && b.y + b.h <= I.y + I.h) return false;
        if (overlap(b, I) > 4) b.covered = I.id;
        return true;
      });
      S.hits = S.hits.filter(function (h) { return !inRect(I, h.x, h.y); });
      var n0 = S.lbl.length;
      drawInsetBox(ctx, V, I);
      var net = layerOn('comms') ? commsNet(sc) : null;
      if (net) {
        arr(S.insLinks).forEach(function (q) {
          if (!q.L.port || q.L.inset !== I.id) return;
          ctx.save(); ctx.beginPath(); ctx.rect(I.x + 1, I.y + 1, I.w - 2, I.h - 2); ctx.clip();
          linkStroke(ctx, q.l, q.L, q.down, q.f, q.gap, q.ph, false);
          if (q.down && inRect(I, q.cross.x, q.cross.y)) mark(ctx, 'cross', q.cross.x, q.cross.y, 13, C.red);
          ctx.restore();
          breakMark(ctx, q.L.port.x, q.L.port.y, q.L.port.ang, q.down ? '#ff9c9c' : '#ffffff');
        });
        arr(net.nodes).forEach(function (nd) {
          if (!nd || nd.inset !== I.id || !fin(nd.lat) || !fin(nd.lon)) return;
          var a = I.p(nd.lat, nd.lon), col = NODEC[nd.kind] || '#c5e1a5', r = 9.5;
          if (!inRect({ x: I.mx, y: I.my, w: I.mw, h: I.mh }, a.x, a.y)) return;
          disc(ctx, a.x, a.y, r, 'rgba(8,13,20,.92)', col, 1.5);
          glyph(ctx, NODEG[nd.kind] || 'cell', a.x, a.y + (nd.kind === 'hq' ? 0.5 : 0), 12.5, col);
          addHit(a.x, a.y, r + 2, 'node', nd);
          var nm = str(nd.name || nd.id);
          if (textW(ctx, nm, 9.5, true) > I.mw - 10) nm = nm.replace(/\s*\([^)]*\)\s*$/, '');      // too long for a small inset: its title already says where this is
          insetLabel(ctx, I, nm, a.x, a.y, r, { size: 9.5, semi: true, color: col });
        });
      }
      if (net) {
        var keepB = S.blk; S.blk = keepB.filter(function (b) { return b !== I.blk; }); S.inInset = I;
        try { arr(S.insFx).forEach(function (q) { if (q.inset === I.id) drawCommsFx(ctx, V, sc, q.net, q.x, q.idx, q.ph, false, q.paths); }); } finally { S.blk = keepB; S.inInset = false; }
      }
      for (var k = n0; k < S.lbl.length; k++) S.lbl[k].inset = I.id;
      S.dbg.insets.push(I.id);
    });
  }
  // Names of sea and island groups on the wide theatre map, so the eye can find Guam in all that water.
  function drawGeoNames(ctx, V, sc) {
    if (V.globe || !S.wide) return;
    var guam = null;
    arr(sc.bases).forEach(function (b) { if (b && fin(b.lat) && fin(b.lon) && Math.abs(b.lat - 13.5) < 0.6 && Math.abs(b.lon - 144.8) < 0.6) guam = b; });
    var a = guam ? V.p(guam.lat, guam.lon) : V.p(13.45, 144.8), o = { size: 9, color: 'rgba(170,200,224,.82)', haloW: 2.5 };
    if (S.ext.e > 145 && onCanvas(V, a, -24)) freeLabel(ctx, 'MARIANA ISLANDS', [[a.x, a.y + 40, 'center'], [a.x - 8, a.y + 54, 'center'], [a.x - 20, a.y - 34, 'center'], [a.x - 30, a.y + 68, 'center']], o);
    var b = V.p(10.6, 134.5);
    if (S.ext.e > 140 && onCanvas(V, b, -40)) freeLabel(ctx, 'PHILIPPINE SEA', [[b.x, b.y, 'center'], [b.x + 60, b.y + 10, 'center'], [b.x - 60, b.y + 10, 'center']], { size: 10, color: 'rgba(140,170,200,.55)', haloW: 2 });
  }
  // great-circle point a fraction f of the way from p to q ([lat, lon])
  function gcPoint(p, q, f) {
    var a1 = p[0] * D2R, b1 = p[1] * D2R, a2 = q[0] * D2R, b2 = q[1] * D2R;
    var x1 = Math.cos(a1) * Math.cos(b1), y1 = Math.cos(a1) * Math.sin(b1), z1 = Math.sin(a1), x2 = Math.cos(a2) * Math.cos(b2), y2 = Math.cos(a2) * Math.sin(b2), z2 = Math.sin(a2);
    var w = Math.acos(clamp(x1 * x2 + y1 * y2 + z1 * z2, -1, 1)), s = Math.sin(w);
    if (s < 1e-9) return [p[0], p[1]];
    var k1 = Math.sin((1 - f) * w) / s, k2 = Math.sin(f * w) / s, x = k1 * x1 + k2 * x2, y = k1 * y1 + k2 * y2, z = k1 * z1 + k2 * z2;
    return [Math.atan2(z, Math.sqrt(x * x + y * y)) * R2D, Math.atan2(y, x) * R2D];
  }

  /* ---------- scene layers shared by both modes ---------- */
  function scene() {
    var P = S.P || {};
    if (S.mode === 'replay') return arr(P.turns)[S.ti] || {};
    return P;
  }
  function turnSeconds() { return Math.max(60, num(S.P && S.P.turn_seconds, 21600)); }
  function addHit(x, y, r, type, ref, extra) { S.hits.push({ x: x, y: y, r: r, type: type, ref: ref, extra: extra }); }
  function onCanvas(V, a, m) { m = m || 0; return a.x >= -m && a.x <= V.W + m && a.y >= -m && a.y <= V.H + m; }

  function drawSectors(ctx, V, sc, pulse, t) {
    var secs = arr(sc.sectors), i, s, a;
    S.flour = [];
    for (i = 0; i < secs.length; i++) {            // rings first, so icons and names stay on top
      s = secs[i]; if (!s || !fin(s.lat) || !fin(s.lon)) continue;
      var km = num(s.ring_km, 0);
      if (km <= 0) continue;
      var ring = ringPts(s.lat, s.lon, km, 72), denied = !!s.denied;
      ctx.save();
      ctx.beginPath();
      if (ringPath(ctx, V, ring, true)) {
        ctx.fillStyle = denied ? 'rgba(255,60,60,.17)' : 'rgba(255,82,82,.07)'; ctx.fill();
        if (denied) {                               // closed airspace: hatched and bright
          ctx.save(); ctx.clip();
          var c = V.p(s.lat, s.lon), rp = km * V.kmPx + 6;
          ctx.strokeStyle = 'rgba(255,82,82,.38)'; ctx.lineWidth = 1.5; ctx.beginPath();
          for (var d = -2 * rp; d <= 2 * rp; d += 9) { ctx.moveTo(c.x + d - rp, c.y + rp); ctx.lineTo(c.x + d + rp, c.y - rp); }
          ctx.stroke(); ctx.restore();
        }
      }
      ctx.restore();
      strokeGeo(ctx, V, ring, denied ? { color: '#ff5252', width: 2.5, dash: [9, 5], dashOffset: -(pulse || 0) * 14 } : { color: 'rgba(255,110,110,.6)', width: 1.2, dash: [4, 4] });
    }
    for (i = 0; i < secs.length; i++) {
      s = secs[i]; if (!s || !fin(s.lat) || !fin(s.lon)) continue;
      a = V.p(s.lat, s.lon);
      if (a.v !== 2 || !onCanvas(V, a, 30)) continue;
      var small = V.globe && V.R < 420, isz = small ? 15 : Math.round(22 * V.u);
      S.blk.push({ x: a.x - isz / 2, y: a.y - isz / 2, w: isz, h: isz });
      if (s.a2ad) drawIcon(ctx, ICON[s.pin_icon] ? s.pin_icon : 'sam', a.x, a.y - 1, isz, 0, { fill: '#ff6b6b', stroke: '#2a0808', lw: 1 });
      else drawIcon(ctx, 'target', a.x, a.y, isz, 0, { fill: '#ffd166' });
      addHit(a.x, a.y, 13, 'sector', s);
      var feats = arr(s.features), fx = a.x + isz * 0.5 + 4;
      for (var f = 0; f < feats.length; f++) {
        var ft = feats[f]; if (!ft) continue;
        var fv = featView(ft, t);
        S.dbg.feats.push({ sector: s.id, pir: ft.pir, state: fv.state, label: fv.label, drawn: !small });
        if (small) continue;                        // too small to tell apart on the whole-earth globe: zoom in to see them
        var fsz = Math.round(22 * V.u), cx = fx + fsz / 2 + f * (fsz + 12) + (CA.shipIconKeys[ft.icon] ? fsz * 0.45 : 0);   // a ship profile is longer than its box
        drawFeature(ctx, V, ft, fv, cx, a.y, fsz);
        addHit(cx, a.y, 13, 'feature', ft, s); S.blk.push({ x: cx - 11, y: a.y - 17, w: 32, h: 28 });
      }
    }
    drawFocus(ctx, V, sc);                           // brackets round the sector of the requirement in focus: down before the names, which keep off them
    for (i = 0; i < secs.length; i++) {              // names last, once every icon and '?' is down, so a name can step aside on a crowded view
      s = secs[i]; if (!s || !fin(s.lat) || !fin(s.lon)) continue;
      a = V.p(s.lat, s.lon);
      if (a.v !== 2 || !onCanvas(V, a, 30)) continue;
      small = V.globe && V.R < 420; isz = small ? 15 : Math.round(22 * V.u);
      var name = str(s.id) + (s.name && !small ? ' \u00b7 ' + s.name : ''), nw = textW(ctx, name, small ? 10 : 11, true) / 2;
      freeLabel(ctx, name, [[a.x, a.y + isz / 2 + 9, 'center'], [a.x - nw - 4, a.y + isz / 2 + 9, 'center'], [a.x, a.y - isz / 2 - 10, 'center'], [a.x - isz / 2 - 5, a.y, 'right']], { size: small ? 10 : 11, bold: true, color: s.denied ? '#ffb3b3' : C.text, anchor: { x: a.x, y: a.y, r: isz / 2 } });
      if (s.denied && !small) {                     // the closed-airspace badge hangs under the sector name, so it cannot hit another sector's label
        var txt = small ? 'DENIED' : 'AIRSPACE DENIED', tw = textW(ctx, txt, 10, true) + 26, ty = a.y + isz / 2 + 27, tx = clamp(a.x, tw / 2 + 4, V.W - tw / 2 - 4);
        if (S.wide) {                               // denser map: the badge takes the first free place around the sector
          var bc5 = 1e12, obs5 = S.lbl.concat(S.blk), nl = S.lbl[S.lbl.length - 1];
          [[a.x, ty], [a.x, a.y - isz / 2 - 24], [a.x - tw / 2 - isz / 2 - 6, a.y - 20], [a.x - tw / 2 - isz / 2 - 6, a.y + 22], [a.x, ty + 16], [a.x, a.y - isz / 2 - 40]].forEach(function (c, ci) {
            var cx5 = clamp(c[0], tw / 2 + 4, V.W - tw / 2 - 4), r5 = { x: cx5 - tw / 2 - 2, y: c[1] - 11, w: tw + 4, h: 22 }, cost = ci * 0.01;
            if (r5.y < 26 || r5.y + r5.h > V.H - 4) cost += 1e6;
            for (var k5 = 0; k5 < obs5.length; k5++) if (obs5[k5] !== nl || ci) cost += overlap(r5, obs5[k5]);
            if (cost < bc5) { bc5 = cost; tx = cx5; ty = c[1]; }
          });
          S.blk.push({ x: tx - tw / 2, y: ty - 9, w: tw, h: 18 });
        }
        ctx.fillStyle = 'rgba(60,8,8,.94)'; roundRect(ctx, tx - tw / 2, ty - 9, tw, 18, 9); ctx.fill();
        ctx.strokeStyle = '#ff5252'; ctx.lineWidth = 1; ctx.stroke();
        drawIcon(ctx, 'noentry', tx - tw / 2 + 10, ty, 13, 0, { fill: '#ff5252' });
        label(ctx, txt, tx + 7, ty + 0.5, { size: 10, bold: true, color: '#ffb3b3', align: 'center', halo: false });
      }
    }
    drawFlourishes(ctx, V);
  }

  function basePoint(V, b) {
    // Off-map bases are pinned inside the canvas edge in their true direction.
    var a = V.p(b.lat, b.lon), pin = false;
    if (!V.globe && (b.offmap || !onCanvas(V, a, -20))) {
      var x = clamp(a.x, 46, V.W - 46), y = clamp(a.y, 56, V.H - 64);
      if (b.offmap || x !== a.x || y !== a.y) pin = true;
      a = { x: x, y: y, v: 2 };
    }
    a.pin = pin;
    return a;
  }
  function drawBases(ctx, V, sc, t) {
    var bases = arr(sc.bases), away = S.mode === 'replay' ? airborneNow(sc, t) : { st: {}, at: {} };
    for (var i = 0; i < bases.length; i++) {
      var b = bases[i]; if (!b || !fin(b.lat) || !fin(b.lon)) continue;
      var a = basePoint(V, b);
      if (a.v !== 2 || (V.globe && !onCanvas(V, a, 20))) continue;
      var small = V.globe && V.R < 420, sz = small ? 15 : Math.round(24 * V.u), left = baseSide(ctx, V, sc, b, a, away);
      if (b.offmap || a.pin) {                      // arrow pointing off the map, towards where the base really is
        var c0 = V.globe ? { x: V.cx, y: V.cy } : V.p(S.ext.latC, S.ext.lonC), ang = Math.atan2(a.y - c0.y, a.x - c0.x);
        if (V.globe) ang = (90 - bearing(S.ext.latC, S.ext.lonC, b.lat, b.lon)) * -D2R;
        var ax = a.x + Math.cos(ang) * (sz * 0.5 + 15), ay = a.y + Math.sin(ang) * (sz * 0.5 + 15);
        ctx.strokeStyle = C.accent; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(a.x + Math.cos(ang) * sz * 0.5, a.y + Math.sin(ang) * sz * 0.5); ctx.lineTo(ax, ay); ctx.stroke();
        arrowHead(ctx, ax + Math.cos(ang) * 4, ay + Math.sin(ang) * 4, ang, 10, C.accent);
      }
      drawIcon(ctx, 'base', a.x, a.y, sz, 0, { fill: C.accent });
      addHit(a.x, a.y, 14, 'base', b); block(a.x, a.y, sz / 2);
      var nm = str(b.name || b.id).replace(/\s*\(off map\)\s*/i, '') + (b.offmap ? ' \u2197 off map' : '');
      if (small) nm = str(b.id);
      var lx = left ? a.x - sz / 2 - 5 : a.x + sz / 2 + 5, la = left ? 'right' : 'left';
      freeLabel(ctx, nm, [[lx, a.y - (small ? 0 : 6), la], [lx, a.y - 19, la], [a.x, a.y - sz / 2 - 9, 'center'], [left ? a.x + sz / 2 + 5 : a.x - sz / 2 - 5, a.y - 6, left ? 'left' : 'right'], [a.x, a.y + sz / 2 + 24, 'center']], { size: small ? 9 : 11, semi: true, color: '#bfe6ff', anchor: { x: a.x, y: a.y, r: sz / 2 } });
      if (small) continue;
      drawParked(ctx, sc, b, a, sz, left, away);
    }
  }

  function drawSatellites(ctx, V, sc, t, hi) {
    var sats = arr(sc.satellites), T = turnSeconds(), i, sat, col, a;
    for (i = 0; i < sats.length; i++) {
      sat = sats[i]; if (!sat) continue;
      col = okColor(sat.color, C.accent);
      var segs = prepTrack(sat).segs, all = [];
      for (var k = 0; k < segs.length; k++) { for (var j = 0; j < segs[k].length; j++) all.push([segs[k][j][1], segs[k][j][2]]); all.push(null); }
      var em = hi && hi[sat.id] ? 1.6 : 1;
      if (V.globe) {
        // every revolution of the turn, faint; the revolution the satellite is flying now, bright, with its ground track
        var alt = satAlt(sat), rev = 5560 * Math.pow((RE + alt) / (RE + 600), 1.5) / 2, nowRev = trackSlice(sat, t - rev, t + rev);
        strokeGeo(ctx, V, all, { color: col, width: 1.2, alpha: Math.min(1, 0.4 * em), alt: alt, far: 0.35 });
        strokeGeo(ctx, V, nowRev, { color: col, width: 1, alpha: 0.5, dash: [2, 4] });
        strokeGeo(ctx, V, nowRev, { color: col, width: 2.2, alpha: 0.95, alt: alt, far: 0.3 });
        strokeGeo(ctx, V, trackSlice(sat, t - 900, t), { color: '#ffffff', width: 3, alpha: 0.85, alt: alt, far: 0.3, cap: 'round' });
      } else {
        strokeGeo(ctx, V, all, { color: col, width: 1.2, alpha: Math.min(1, 0.34 * em) });
        strokeGeo(ctx, V, trackSlice(sat, t - 600, t), { color: col, width: 2.6, alpha: 0.9, cap: 'round' });
        if (S.mode === 'plan') passLabels(ctx, V, sc, sat, segs, col);
      }
    }
    for (i = 0; i < sats.length; i++) {           // the spacecraft on top of every track
      sat = sats[i]; if (!sat) continue;
      var p = satPos(sat, clamp(t, 0, T));
      if (!p) continue;
      col = okColor(sat.color, C.accent);
      a = V.p(p.lat, p.lon, V.globe ? satAlt(sat) : 0);
      if (a.v === 0 || !onCanvas(V, a, 24)) continue;
      var rdy = satReady(sat);
      ctx.save();
      if (a.v === 1) ctx.globalAlpha = 0.45;
      if (!rdy) ctx.globalAlpha *= 0.5;                 // retasked or offline this turn: dimmed
      if (V.globe) {
        var g = V.p(p.lat, p.lon, 0);
        if (g.v === 2) { ctx.strokeStyle = rgba(col, 0.55); ctx.lineWidth = 1; ctx.setLineDash([2, 3]); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(g.x, g.y); ctx.stroke(); ctx.setLineDash([]); ctx.beginPath(); ctx.arc(g.x, g.y, 2.2, 0, TAU); ctx.fillStyle = col; ctx.fill(); }
      }
      var sz = V.globe ? 24 : 28;
      ctx.beginPath(); ctx.arc(a.x, a.y, sz * 0.62, 0, TAU); ctx.fillStyle = 'rgba(8,13,20,.72)'; ctx.fill(); ctx.strokeStyle = rgba(col, 0.5); ctx.lineWidth = 1; ctx.stroke();
      drawIcon(ctx, 'sat', a.x, a.y, sz, 0, { fill: col, stroke: C.ink, lw: 0.8, sar: sat.sensor === 'SAR' });
      satTags(ctx, sat, a.x, a.y, sz, col);
      ctx.restore();
      addHit(a.x, a.y, sz * 0.62, 'sat', sat);
      var sl = str(sat.id) + (rdy ? '' : ' \u00b7 ' + satStateText(sat));
      if (!onCanvas(V, a, -6)) continue;             // half off the map: the icon is enough, a label would be clipped
      freeLabel(ctx, sl, [[a.x, a.y - sz * 0.62 - 7, 'center'], [a.x, a.y + sz * 0.62 + 10, 'center'], [a.x + sz * 0.62 + 4, a.y, 'left'], [a.x - sz * 0.62 - 4, a.y, 'right']], { size: 10, bold: true, color: rdy ? col : '#aab4c0' });
    }
  }
  // Plan mode, flat map: mark each satellite pass option on its ground track with the pass time.
  function passLabels(ctx, V, sc, sat, segs, col) {
    var opts = arr(sc.options), seen = {};
    for (var i = 0; i < opts.length; i++) {
      var o = opts[i];
      if (!o || o.kind !== 'sat' || o.asset !== sat.id || !fin(o.tsec)) continue;
      var key = Math.round(o.tsec / 240);
      if (seen[key]) continue; seen[key] = 1;
      var p = satPos(sat, o.tsec); if (!p) continue;
      var a = V.p(p.lat, p.lon);
      if (!onCanvas(V, a, 0)) continue;
      ctx.beginPath(); ctx.arc(a.x, a.y, 3, 0, TAU); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 1; ctx.stroke();
    }
  }

  /* ---------- satellite coverage footprints and imaging swaths ---------- */
  function distKm(lat1, lon1, lat2, lon2) {
    var p1 = lat1 * D2R, p2 = lat2 * D2R, dp = p2 - p1, dl = (lon2 - lon1) * D2R;
    var a = Math.sin(dp / 2) * Math.sin(dp / 2) + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) * Math.sin(dl / 2);
    return 2 * RE * Math.asin(Math.min(1, Math.sqrt(a)));
  }
  function layerOn(name) { return !S.layers || S.layers[name] !== false; }
  function animPhase() { return S.playing ? (S.wall || 0) / 1000 : 0; }     // 0 while idle, so an idle map never needs a redraw
  function satReady(sat) { var s = str(sat && sat.state); return s === '' || s === 'ready'; }
  function satStateText(sat) {
    if (satReady(sat)) return '';
    return str(sat.state_text || sat.state) + (fin(sat.ready_turn) ? ', ready turn ' + sat.ready_turn : '');
  }
  function satHeading(sat, t) {
    var a = satPos(sat, t - 5) || satPos(sat, t), b = satPos(sat, t + 5) || satPos(sat, t);
    if (!a || !b) return 0;
    var h = bearing(a.lat, a.lon, b.lat, b.lon);
    return isFinite(h) ? h : 0;
  }
  /* Path of a closed ground area [[lat, lon], ...] centred near longitude cLon. Flat map: longitudes are unwrapped around cLon, so an
     area far from the theatre can never smear across it. Globe: far-side points are pulled to the limb. Returns false when nothing shows. */
  function areaPath(ctx, V, pts, cLon) {
    if (V.globe) return ringPath(ctx, V, pts, true);
    var n = pts.length, i, xs = [], ys = [], minx = 1e9, maxx = -1e9, miny = 1e9, maxy = -1e9, base = V.dl(cLon);
    for (i = 0; i < n; i++) {
      var x = V.W / 2 + (base + wrap180(pts[i][1] - cLon)) * V.kx, y = V.p(pts[i][0], cLon).y;
      xs.push(x); ys.push(y);
      if (x < minx) minx = x; if (x > maxx) maxx = x; if (y < miny) miny = y; if (y > maxy) maxy = y;
    }
    if (maxx < 0 || minx > V.W || maxy < 0 || miny > V.H) return false;
    for (i = 0; i < n; i++) { if (i) ctx.lineTo(xs[i], ys[i]); else ctx.moveTo(xs[i], ys[i]); }
    ctx.closePath();
    return true;
  }
  function globeClip(ctx, V) { if (V.globe) { ctx.beginPath(); ctx.arc(V.cx, V.cy, V.R, 0, TAU); ctx.clip(); } }
  // is this satellite imaging right now (replay), or is one of its passes selected / hovered (plan)?
  function satBusy(sc, sat, t, hi) {
    if (S.hover && S.hover.type === 'sat' && S.hover.ref === sat) return true;
    if (S.mode === 'plan') return !!(hi && hi[sat.id]);
    var ps = arr(sc.passes);
    for (var i = 0; i < ps.length; i++) { var p = ps[i]; if (p && !p.archive && p.asset === sat.id && p.kind === 'collect' && fin(p.t) && Math.abs(t - p.t) <= 240) return true; }
    return false;
  }
  function drawFootprints(ctx, V, sc, t, hi) {
    if (!layerOn('footprints')) return;
    var sats = arr(sc.satellites), T = turnSeconds();
    for (var i = 0; i < sats.length; i++) {
      var sat = sats[i]; if (!sat) continue;
      var p = satPos(sat, clamp(t, 0, T)), km = num(sat.access_km, 0);
      if (!p || km <= 0) continue;
      S.dbg.fp++;
      var col = okColor(sat.color, C.accent), ready = satReady(sat), busy = ready && satBusy(sc, sat, t, hi), ring = ringPts(p.lat, p.lon, km, 72);
      ctx.save(); globeClip(ctx, V);
      ctx.beginPath();
      if (areaPath(ctx, V, ring, p.lon)) {
        S.dbg.fpVis++;
        ctx.fillStyle = rgba(ready ? col : '#8b96a3', busy ? 0.15 : (ready ? 0.05 : 0.025)); ctx.fill();
        // the edge: thin; dashed for a commercial satellite, dotted grey for one that is not available
        ctx.setLineDash(!ready ? [2, 5] : (sat.commercial ? [7, 5] : []));
        ctx.strokeStyle = rgba(ready ? col : '#8b96a3', busy ? 0.95 : (ready ? 0.42 : 0.3)); ctx.lineWidth = busy ? 1.8 : 1; ctx.stroke();
      }
      ctx.restore();
    }
  }
  // The strip a satellite images at time tc: swath_km wide, parallel to its ground track, through the target.
  function swathStrip(sat, tc, lat, lon, half) {
    var p0 = satPos(sat, tc); if (!p0) return null;
    var w = Math.max(1, num(sat.swath_km, 60)), d0 = distKm(p0.lat, p0.lon, lat, lon), b0 = bearing(p0.lat, p0.lon, lat, lon), h0 = satHeading(sat, tc), L = [], R = [];
    if (!isFinite(b0)) b0 = 0;
    for (var k = -6; k <= 6; k++) {
      var tt = tc + k * half / 6, p = satPos(sat, tt); if (!p) continue;
      var h = satHeading(sat, tt), c = d0 > 0.5 ? destPoint(p.lat, p.lon, b0 + (h - h0), d0) : [p.lat, p.lon];
      L.push(destPoint(c[0], c[1], h - 90, w / 2)); R.push(destPoint(c[0], c[1], h + 90, w / 2));
    }
    if (L.length < 2) return null;
    return L.concat(R.reverse());
  }
  function drawSwath(ctx, V, sat, tc, lat, lon, col, al) {
    var strip = swathStrip(sat, tc, lat, lon, 50); if (!strip) return false;      // about 370 km either side of the target
    ctx.save(); globeClip(ctx, V);
    ctx.beginPath();
    var ok = areaPath(ctx, V, strip, lon);
    if (ok) {
      ctx.fillStyle = rgba(col, 0.26 * al); ctx.fill();
      ctx.setLineDash([]); ctx.strokeStyle = rgba(col, 0.9 * al); ctx.lineWidth = 1.2; ctx.stroke();
    }
    ctx.restore();
    return ok;
  }
  // decorations on a satellite icon: 'C' tag for commercial, state text when it is not available
  function satTags(ctx, sat, x, y, sz, col) {
    if (sat.commercial) {
      var bx = x + sz * 0.52, by = y + sz * 0.5;
      disc(ctx, bx, by, 6, 'rgba(8,13,20,.95)', col, 1);
      label(ctx, 'C', bx, by + 0.5, { size: 8.5, bold: true, color: col, align: 'center', halo: false, track: false });
    }
    if (!satReady(sat)) { ctx.save(); ctx.globalAlpha = 1; stBadge(ctx, 'clock', x - sz * 0.52, y + sz * 0.5, C.warn); ctx.restore(); }
  }

  /* ---------- suspected targets and their identification; aircraft parked at the bases ---------- */
  var FEAT = {
    suspected: { fill: '#ffb4a2', stroke: '#2a0808', tag: '?', tagCol: '#ffd166', word: 'Suspected, not confirmed', cls: 'tm-warn' },
    confirmed: { fill: '#ff4d4d', stroke: '#2a0303', tag: '', tagCol: '#ff5252', word: 'CONFIRMED threat', cls: 'tm-bad' },
    benign: { fill: '#8fb8a0', stroke: '#0c1a12', tag: 'tick', tagCol: '#3fb950', word: 'Identified: not a threat', cls: 'tm-good' },
    other: { fill: '#f0b429', stroke: '#2a1c03', tag: '!', tagCol: '#f0b429', word: 'Identified: a different threat', cls: 'tm-warn' }
  };
  // What a feature looks like at turn-time t: suspected until its reveal time, then the revealed state and label.
  function featView(ft, t) {
    var st = FEAT[ft.state] ? ft.state : 'suspected', rv = ft.reveal, out = { state: st, label: str(ft.label), age: null };
    if (S.mode === 'replay' && rv && fin(rv.t)) {
      if (t >= rv.t) { out.state = FEAT[rv.state] ? rv.state : st; out.label = str(rv.label || ft.label); out.age = t - rv.t; }
      else out.state = 'suspected';
    }
    return out;
  }
  function drawFeature(ctx, V, ft, fv, x, y, sz) {
    var F = FEAT[fv.state], nm = ICON[ft.icon] ? ft.icon : 'target';
    ctx.save();
    if (fv.state === 'confirmed') { ctx.beginPath(); ctx.arc(x, y, sz * 0.64, 0, TAU); ctx.fillStyle = 'rgba(255,60,60,.2)'; ctx.fill(); ctx.strokeStyle = '#ff5252'; ctx.lineWidth = 1.6; ctx.setLineDash([]); ctx.stroke(); }
    else if (fv.state === 'other') { ctx.beginPath(); ctx.arc(x, y, sz * 0.64, 0, TAU); ctx.strokeStyle = 'rgba(240,180,41,.8)'; ctx.lineWidth = 1.3; ctx.setLineDash([3, 3]); ctx.stroke(); ctx.setLineDash([]); }
    drawIcon(ctx, nm, x, y, sz, 0, { fill: F.fill, stroke: F.stroke, lw: 1 });
    var tx = x + sz / 2 + 1, ty = y - sz / 2 + 2, hid = false;
    if (S.insNow && !S.inInset) for (var q7 = 0; q7 < S.insNow.length; q7++) if (overlap({ x: tx - 5, y: ty - 8, w: 12, h: 14 }, S.insNow[q7]) > 0) hid = true;   // a tag the inset map would half cover is left out
    if (hid) { /* the inset sits over it */ }
    else if (F.tag === 'tick') mark(ctx, 'tick', tx, ty, 10, F.tagCol);
    else if (F.tag) label(ctx, F.tag, tx, ty, { size: 12, bold: true, color: F.tagCol });
    if (fv.age !== null && fv.age < EFF) { pulseRings(ctx, x, y, fv.age / EFF, F.tagCol, 34); S.flour.push({ x: x, y: y, fv: fv, col: F.tagCol }); }   // the moment of identification
    ctx.restore();
  }
  function drawFlourishes(ctx, V) {                      // after every sector name is down, so the tags can keep clear of them
    S.flour.forEach(function (q) { flashTag(ctx, V, q.x, q.y - 34, 'IDENTIFIED \u00b7 ' + q.fv.label, q.col, q.fv.age / EFF); });
    S.flour = [];
  }

  // Where every airframe of this turn's sorties is right now (replay).
  //   st[id] = 'air' | 'lost' | 'repair' (landed after being hit) | 'moved' (landed at a new base);  at[id] = base id it is parked at now
  function airborneNow(sc, t) {
    var out = { st: {}, at: {} }, so = arr(sc.sorties);
    for (var i = 0; i < so.length; i++) {
      var s = so[i]; if (!s) continue;
      var g = goneAt(s), k = sortieKeys(s);
      if (g !== null && t >= g) out.st[s.asset] = 'lost';
      else if (sortiePos(s, t)) out.st[s.asset] = 'air';
      else if (k.length && t > sortieEnd(s)) {
        if (s.ferry && s.to_base) { out.st[s.asset] = 'moved'; out.at[s.asset] = s.to_base; }
        else if (isDamaged(s)) out.st[s.asset] = 'repair';
      }
    }
    var prev = S.mode === 'replay' && S.ti > 0 ? arr((turns()[S.ti - 1] || {}).sorties) : [], T = turnSeconds();
    prev.forEach(function (p) { if (p && !out.st[p.asset] && goneAt(p) === null && sortiePos(p, T + t)) out.st[p.asset] = 'air'; });   // still flying home from last turn
    var next = S.mode === 'replay' ? arr((turns()[S.ti + 1] || {}).sorties) : [];
    next.forEach(function (p) { if (p && p.launched_ahead && !out.st[p.asset] && sortiePos(p, t - T)) out.st[p.asset] = 'air'; });      // already on its way out for the next turn
    return out;
  }
  function isDamaged(s) { return !!s && str(s.cause) === 'DAMAGED' && fin(s.damaged_after); }
  var PARK = {
    ready: { col: C.friend }, turnaround: { col: '#6f7b89', badge: 'clock', bcol: '#b7c2cf' }, repair: { col: '#b98a2e', badge: 'wrench', bcol: C.warn },
    relocating: { col: '#7fb6d6', badge: 'arrow', bcol: C.accent }, moved: { col: '#7fb6d6', badge: 'arrow', bcol: C.accent }, lost: { col: '#5d6875' }
  };
  function parkedList(sc, b, away) {     // the aircraft standing at base b right now, with the status to draw
    var out = [], acs = arr(b.aircraft), i;
    for (i = 0; i < acs.length; i++) {
      var ac = acs[i]; if (!ac) continue;
      if (away.at[ac.id] && away.at[ac.id] !== b.id) continue;                   // it has flown to another base
      var st = away.st[ac.id] || str(ac.status || 'ready');
      out.push({ ac: ac, st: PARK[st] || st === 'air' ? st : 'ready', home: b });
    }
    arr(sc.bases).forEach(function (ob) {                                         // arrivals from other bases
      if (!ob || ob === b) return;
      arr(ob.aircraft).forEach(function (ac) { if (ac && away.at[ac.id] === b.id) out.push({ ac: ac, st: 'moved', home: b }); });
    });
    return out;
  }
  function parkText(p) {
    var rt = p.ac.ready_turn;
    if (p.st === 'moved') return 're-based';
    if (p.st === 'repair' && !fin(rt)) return 'repair';
    if ((p.st === 'turnaround' || p.st === 'repair' || p.st === 'relocating') && fin(rt)) return 'ready T' + rt;
    return '';
  }
  function parkWidth(ctx, list) { var w = 0; list.forEach(function (p) { var t = p.st === 'air' ? '' : parkText(p); w += t ? Math.max(21, textW(ctx, t, 9, false) + 8) : 21; }); return w; }
  // true = the name and the parked aircraft go to the left of the base icon
  function baseSide(ctx, V, sc, b, a, away) {
    var w = Math.max(parkWidth(ctx, parkedList(sc, b, away)) + 8, 96), def = a.x > V.W * 0.62, cost = [0, 0];
    for (var side = 0; side < 2; side++) {
      var r = side ? { x: a.x - 16 - w, y: a.y - 14, w: w, h: 46 } : { x: a.x + 16, y: a.y - 14, w: w, h: 46 };
      cost[side] = (side === (def ? 1 : 0) ? 0 : 40) + Math.max(0, 4 - r.x) * 50 + Math.max(0, r.x + r.w - (V.W - 4)) * 50;
      arr(sc.sectors).forEach(function (s) {
        if (!s || !fin(s.lat) || !fin(s.lon)) return;
        var q = V.p(s.lat, s.lon); if (q.v !== 2) return;
        cost[side] += overlap(r, { x: q.x - 50, y: q.y - 16, w: 66 + arr(s.features).length * 34, h: 44 });
      });
    }
    if (S.wide && !V.globe) {                             // the denser wide theatre: also keep the row of parked aircraft off the comms nodes
      var net = layerOn('comms') ? commsNet(sc) : null;
      for (side = 0; side < 2; side++) {
        var r2 = side ? { x: a.x - 16 - w, y: a.y - 2, w: w, h: 34 } : { x: a.x + 16, y: a.y - 2, w: w, h: 34 };
        arr(net && net.nodes).forEach(function (nd) { if (!nd || !fin(nd.lat) || !fin(nd.lon) || nodeInset(V, nd)) return; var q = nodePoint0(V, sc, nd); cost[side] += overlap(r2, { x: q.x - 12, y: q.y - 12, w: 24, h: 24 }) * 4; });
      }
    }
    return cost[1] < cost[0];
  }
  /* Wide theatre: the rows of parked aircraft are fixed furniture. Their rectangles are worked out once per frame, before any text is
     placed, so that names keep off them and a comms node that would sit under a row steps just clear of it (see nodePoint). */
  function parkRows(ctx, V, sc, away) {
    var out = [];
    if (!S.wide || (V.globe && V.R < 420)) return out;
    arr(sc.bases).forEach(function (b) {
      if (!b || !fin(b.lat) || !fin(b.lon)) return;
      var a = basePoint(V, b); if (a.v !== 2) return;
      var sz = Math.round(24 * V.u), left = baseSide(ctx, V, sc, b, a, away), list = parkedList(sc, b, away), off = sz / 2 + 14, dir = left ? -1 : 1, x0 = 1e9, x1 = -1e9, tall = false;
      for (var j = 0; j < list.length; j++) {
        var p = list[j], txt = p.st === 'air' ? '' : parkText(p), wdt = txt ? Math.max(21, textW(ctx, txt, 9, false) + 8) : 21, px = a.x + dir * (off + wdt / 2 - 10.5);
        off += wdt;
        if (p.st === 'air') continue;
        x0 = Math.min(x0, px - wdt / 2); x1 = Math.max(x1, px + wdt / 2); if (txt) tall = true;
      }
      if (x1 > x0) out.push({ x: x0, y: a.y, w: x1 - x0, h: tall ? 32 : 20 });
    });
    return out;
  }
  function drawParked(ctx, sc, b, a, sz, left, away) {
    var list = parkedList(sc, b, away), off = sz / 2 + 14, dir = left ? -1 : 1;
    for (var j = 0; j < list.length; j++) {
      var p = list[j], txt = p.st === 'air' ? '' : parkText(p), wdt = txt ? Math.max(21, textW(ctx, txt, 9, false) + 8) : 21;
      var px = a.x + dir * (off + wdt / 2 - 10.5), py = a.y + 10;
      off += wdt;
      if (p.st === 'air') continue;                                               // its parking spot stays empty while it is flying
      var K = PARK[p.st] || PARK.ready, nm = acIcon(p.ac.icon);
      S.dbg.parked.push({ id: p.ac.id, base: b.id, status: p.st, text: txt });
      ctx.save();
      if (p.st === 'turnaround' || p.st === 'lost') ctx.globalAlpha = 0.6;
      drawIcon(ctx, nm, px, py, 17 * (AC_SIZE[nm] || 1), 0, { fill: K.col, stroke: C.ink, lw: 0.8 });
      ctx.restore();
      if (p.st === 'lost') mark(ctx, 'cross', px, py, 15, C.red);
      if (K.badge) stBadge(ctx, K.badge, px + 8, py - 8, K.bcol);
      if (txt) label(ctx, txt, px, py + 16, { size: 9, color: K.bcol || C.dim, align: 'center' });
      addHit(px, py, 10, 'aircraft', p.ac, { base: b, status: p.st }); block(px, py, 9);
    }
  }

  /* ---------- communications network: geometry, nodes and the three report channels ---------- */
  var LINKC = { cable: '#4dd0e1', satcom: '#b39ddb', courier: '#e6c07b' }, NODEC = { cell: '#c5e1a5', hq: '#ffd54f', ground_station: '#c5e1a5' };
  var NODEG = { cell: 'cell', hq: 'hq', ground_station: 'dish' }, RELAY_ALT = 900;
  function commsNet(sc) { var n = sc && sc.comms_net; return n && typeof n === 'object' ? n : null; }
  /* ---------- reporting path panel ----------
     The three channels are bearers between two fixed places (the forward cell and the consumer), not things on the
     operating map: what matters is which are up, how long each takes, and what a report did. So they are shown as
     a small status board, one row a channel, with the report travelling along its row in the replay. The
     geographic routes are still available as the 'Routes' layer. */
  var PACE = { PRIMARY: 'P', ALTERNATE: 'A', COURIER: 'C' };
  var BEARER = { cable: 'undersea cable', satcom: 'satellite relay', courier: 'courier aircraft' };
  function commsPanelRect(V) {
    var net = commsNet(scene()) || commsNet(S.P); if (!net || layerOn('comms') || !arr(net.links).length) return null;
    var w = Math.min(338, V.W - 16), h = 27 + 21 * arr(net.links).length + 5;
    return { x: V.W - w - 8, y: 8, w: w, h: h, net: net };
  }
  function drawCommsPanel(ctx, V, sc, t) {
    var R = commsPanelRect(V); S.dbg.commsPanel = null; if (!R) return;
    var net = R.net, links = arr(net.links), cell = byId(net.nodes, 'cell') || {}, hq = byId(net.nodes, 'hq') || {}, fxs = arr(net.fx);
    ctx.save(); ctx.setLineDash([]);
    roundRect(ctx, R.x, R.y, R.w, R.h, 7); ctx.fillStyle = 'rgba(9,15,23,.9)'; ctx.fill(); ctx.strokeStyle = 'rgba(120,150,180,.45)'; ctx.lineWidth = 1; ctx.stroke();
    label(ctx, 'REPORTING PATH', R.x + 9, R.y + 12, { size: 9.5, bold: true, color: '#9fb0c3', halo: false, track: false });
    var route = str(cell.name || 'Forward cell').replace(/\s*\(.*\)/, '') + ' → ' + str(hq.name || 'Consumer').replace(/\s*\(.*\)/, '');
    label(ctx, route, R.x + R.w - 9, R.y + 12, { size: 9.5, color: '#c9d6e3', align: 'right', halo: false, track: false });
    var rows = [];
    links.forEach(function (l, i) {
      if (!l) return;
      var y = R.y + 27 + i * 21 + 8, down = linkDown(l, t), col = down ? C.bad : (LINKC[l.kind] || C.accent), fx = null;
      fxs.forEach(function (x) { if (x && x.channel === l.channel && cfxActive(x, t)) fx = x; });
      if (down) { ctx.fillStyle = 'rgba(120,20,20,.28)'; ctx.fillRect(R.x + 3, y - 10, R.w - 6, 20); }
      disc(ctx, R.x + 16, y, 7.5, down ? 'rgba(70,10,10,.95)' : 'rgba(12,24,36,.95)', col, 1.4);
      label(ctx, PACE[l.channel] || str(l.channel).charAt(0), R.x + 16, y + 0.5, { size: 9.5, bold: true, color: col, align: 'center', halo: false, track: false });
      label(ctx, str(l.channel), R.x + 29, y + 0.5, { size: 10, bold: true, color: down ? '#ffb3b3' : '#e6edf3', halo: false, track: false });
      var x0 = R.x + 104, x1 = R.x + R.w - 64;                                   // the row's track: cell on the left, consumer on the right
      ctx.strokeStyle = rgba(col, down ? 0.75 : 0.6); ctx.lineWidth = 1.6; ctx.setLineDash(l.kind === 'satcom' ? [2, 3] : (l.kind === 'courier' ? [7, 4] : []));
      ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); ctx.setLineDash([]);
      disc(ctx, x0, y, 2.6, col, null); disc(ctx, x1, y, 2.6, col, null);
      if (down) mark(ctx, 'cross', (x0 + x1) / 2, y, 9, C.bad);
      var note = down ? str((fx && (fx.label || fx.fx)) || 'down').toUpperCase() : (BEARER[l.kind] || str(l.kind)) + (num(l.delay, 0) > 0 ? ' · +' + l.delay + ' period' : '');
      label(ctx, note, (x0 + x1) / 2, y - 6.5, { size: 8.5, color: down ? '#ffb3b3' : '#8fa3b8', align: 'center', halo: false, track: false });
      label(ctx, down ? 'DOWN' : 'UP', R.x + R.w - 10, y + 0.5, { size: 10, bold: true, color: down ? C.bad : C.good, align: 'right', halo: false, track: false });
      addHit(R.x + R.w / 2, y, 11, 'link', l, { down: down });
      rows.push({ channel: l.channel, down: down, y: y, x0: x0, x1: x1 });
    });
    var sent = [];
    if (S.mode === 'replay') arr(sc.reports).forEach(function (r) {              // a report travels along its channel's row, then shows whether it arrived
      if (!r || !fin(r.t) || t < r.t) return;
      var row = null; rows.forEach(function (q) { if (q.channel === r.channel) row = q; }); if (!row) return;
      var f = clamp((t - r.t) / reportTravel(r), 0, 1), ok = r.ok !== false, stop = ok ? 1 : 0.5, x = row.x0 + (row.x1 - row.x0) * Math.min(f, stop);
      envelope(ctx, x, row.y, 11, ok ? (r.late ? C.warn : C.good) : C.bad);
      if (f >= stop) mark(ctx, ok ? 'tick' : 'cross', x + 8, row.y - 5, 8, ok ? (r.late ? C.warn : C.good) : C.bad);
      addHit(x, row.y, 9, 'report', r);
      sent.push({ pir: r.pir, channel: r.channel, ok: ok, f: f });
    });
    ctx.restore();
    S.dbg.commsPanel = { x: R.x, y: R.y, w: R.w, h: R.h, rows: rows.map(function (q) { return { channel: q.channel, down: q.down }; }), reports: sent };
  }
  // Plan: down for the whole turn when up is false. Replay: up until down_from (0 = all turn, null = never).
  function linkDown(l, t) {
    if (!l) return false;
    if (S.mode !== 'replay') return l.up === false;
    if (fin(l.down_from)) return t >= l.down_from;
    return l.down_from === undefined && l.up === false;
  }
  function linksDownNow(sc, t) {
    var out = [];
    arr((commsNet(sc) || {}).links).forEach(function (l) { if (l && linkDown(l, t)) out.push(str(l.channel)); });
    return out;
  }
  function cfxActive(x, t) { return !!x && (S.mode !== 'replay' || t >= num(x.t0, 0)); }
  // Screen position of a node. Off-map nodes are pinned inside the map edge like off-map bases; a node that would sit on top of a
  // base icon is moved just clear of it (the network is a schematic, the bases are not).
  function nodePoint(V, sc, nd) {
    var a = nodePoint0(V, sc, nd), rows = arr(S.parkR);
    if (a.inset !== undefined || a.pin) return a;
    for (var i = 0; i < rows.length; i++) {               // wide theatre: step out from under a row of parked aircraft
      var R = rows[i], m = 13;
      if (a.x < R.x - m || a.x > R.x + R.w + m || a.y < R.y - m || a.y > R.y + R.h + m) continue;
      a.y = (a.y - (R.y - m) < (R.y + R.h + m) - a.y) ? R.y - m : R.y + R.h + m;
    }
    return a;
  }
  function nodePoint0(V, sc, nd) {
    var I = nodeInset(V, nd);
    if (I) { var ip = I.p(nd.lat, nd.lon); ip.pin = false; return ip; }      // a node that lives in an inset map is drawn there, at its true place
    var a = basePoint(V, nd), bases = arr(sc.bases), sep = V.globe && V.R < 420 ? 0 : 27;
    for (var i = 0; i < bases.length && sep; i++) {
      var b = bases[i]; if (!b || !fin(b.lat) || !fin(b.lon)) continue;
      var p = basePoint(V, b), dx = a.x - p.x, dy = a.y - p.y, d = Math.sqrt(dx * dx + dy * dy);
      if (d >= sep) continue;
      if (d < 0.5) { dx = 0.4; dy = 1; d = Math.sqrt(1.16); }
      if (p.pin) { dx = 0; dy = 1; d = 1; }                       // under a pinned base, so both stay inside the map edge
      a.x = p.x + dx / d * sep; a.y = p.y + dy / d * sep;
    }
    return a;
  }
  function netPoint(V, sc, net, lat, lon, alt) {          // a place on the network: a node's (possibly moved) position when it is one
    var nodes = arr(net.nodes);
    for (var k = 0; k < nodes.length; k++) { var nd = nodes[k]; if (nd && fin(nd.lat) && fin(nd.lon) && Math.abs(nd.lat - lat) < 0.02 && Math.abs(nd.lon - lon) < 0.02) return nodePoint(V, sc, nd); }
    var ins = insetList(V);
    for (k = 0; k < ins.length; k++) if (ins[k].has(lat, lon)) return ins[k].p(lat, lon);      // a place inside an inset map
    return V.p(lat, lon, alt && V.globe ? alt : 0);
  }
  // The link as a screen polyline {pts, len[], total}, or null when part of it is behind the globe. Satcom runs via its relay.
  function linkPath(V, sc, net, l) {
    if (l.to_inset !== undefined && l.to_inset !== null) { var L5 = linkPath5(V, sc, net, l); if (L5 !== undefined) return L5; }   // version 5: a link that ends in an inset
    var path = arr(l.path).filter(function (q) { return Array.isArray(q) && fin(q[0]) && fin(q[1]); }), pts = [], len = [0], i;
    if (l.kind === 'satcom' && l.relay && fin(l.relay.lat) && fin(l.relay.lon) && path.length >= 2) path = [path[0], [l.relay.lat, l.relay.lon, 1], path[path.length - 1]];
    for (i = 0; i < path.length; i++) {
      var q = path[i], a = netPoint(V, sc, net, q[0], q[1], q[2] ? RELAY_ALT : 0);
      if (a.v !== 2 && !(q[2] && a.v === 1)) return null;
      pts.push({ x: a.x, y: a.y, relay: !!q[2] });
      if (i) len.push(len[i - 1] + Math.sqrt((pts[i].x - pts[i - 1].x) * (pts[i].x - pts[i - 1].x) + (pts[i].y - pts[i - 1].y) * (pts[i].y - pts[i - 1].y)));
    }
    if (pts.length < 2 || len[len.length - 1] < 1) return null;
    var L = { pts: pts, len: len, total: len[len.length - 1] };
    if (l.kind !== 'courier') return L;
    // bow the courier route to the side that takes it away from the other channels
    var others = [], best = null, bd = -1;
    arr(net.links).forEach(function (o) { if (o && o !== l && o.kind !== 'courier') { var Lo = linkPath(V, sc, net, o); if (Lo) others.push(along(Lo, 0.5)); } });
    [16, -16].forEach(function (px) {
      var B = bowed(L, px), m = along(B, 0.5), d = 1e9;
      others.forEach(function (q) { d = Math.min(d, Math.sqrt((q.x - m.x) * (q.x - m.x) + (q.y - m.y) * (q.y - m.y))); });
      if (d > bd) { bd = d; best = B; }
    });
    return best;
  }
  // The cable and the courier route run almost on top of each other, so the courier route is drawn bowed a few pixels to one side
  // (same end points). The network is a schematic: the bow only keeps the two lines apart on screen.
  function bowed(L, px) {
    var a = L.pts[0], b = L.pts[L.pts.length - 1], dx = b.x - a.x, dy = b.y - a.y, d = Math.sqrt(dx * dx + dy * dy) || 1, nx = -dy / d, ny = dx / d, pts = [], len = [0], n = 24;
    for (var i = 0; i <= n; i++) {
      var q = along(L, i / n), k = px * Math.sin(Math.PI * i / n);
      pts.push({ x: q.x + nx * k, y: q.y + ny * k });
      if (i) len.push(len[i - 1] + Math.sqrt((pts[i].x - pts[i - 1].x) * (pts[i].x - pts[i - 1].x) + (pts[i].y - pts[i - 1].y) * (pts[i].y - pts[i - 1].y)));
    }
    return { pts: pts, len: len, total: len[n] };
  }
  function block(x, y, r) { S.blk.push({ x: x - r, y: y - r, w: 2 * r, h: 2 * r }); }
  // Icons of the network are registered before any text is placed, so base, satellite and aircraft labels keep off them.
  function commsBlockers(V, sc) {
    var net = layerOn('comms') ? commsNet(sc) : null; if (!net) return;
    var small = V.globe && V.R < 420;
    arr(net.nodes).forEach(function (nd) { if (nd && fin(nd.lat) && fin(nd.lon)) { var a = nodePoint(V, sc, nd); if (a.v === 2) block(a.x, a.y, small ? 4 : 11); } });
    if (!small) arr(net.fx).forEach(function (x) { if (x && fin(x.lat) && fin(x.lon) && cfxActive(x, S.t)) { var a = netPoint(V, sc, net, x.lat, x.lon, 0); if (a.v === 2) block(a.x, a.y, x.fx === 'cut' ? 13 : 9); } });
    arr(net.links).forEach(function (l) { if (l && l.kind === 'satcom' && l.relay && fin(l.relay.lat)) { var a = V.p(l.relay.lat, l.relay.lon, V.globe ? RELAY_ALT : 0); if (a.v !== 0) block(a.x, a.y, small ? 7 : 11); } });
    arr(net.links).forEach(function (l) {             // and off the lines themselves: a blocker every few pixels along each link
      var L = l ? linkPath(V, sc, net, l) : null; if (!L) return;
      for (var d = 0; d <= L.total; d += 7) { var q = along(L, d / L.total); block(q.x, q.y, 2.5); S.blk[S.blk.length - 1].line = 1; }
    });
  }
  function along(L, f) {
    var d = clamp(f, 0, 1) * L.total, n = L.pts.length;
    for (var i = 1; i < n; i++) {
      if (d <= L.len[i] || i === n - 1) {
        var seg = L.len[i] - L.len[i - 1], u = seg > 0 ? clamp((d - L.len[i - 1]) / seg, 0, 1) : 0, a = L.pts[i - 1], b = L.pts[i];
        return { x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), ang: Math.atan2(b.y - a.y, b.x - a.x) };
      }
    }
    return { x: L.pts[0].x, y: L.pts[0].y, ang: 0 };
  }
  function nearestFrac(L, x, y) {
    var best = 0, bd = 1e18;
    for (var i = 1; i < L.pts.length; i++) {
      var a = L.pts[i - 1], b = L.pts[i], dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy, u = l2 > 0 ? clamp(((x - a.x) * dx + (y - a.y) * dy) / l2, 0, 1) : 0;
      var px = a.x + dx * u, py = a.y + dy * u, d = (px - x) * (px - x) + (py - y) * (py - y);
      if (d < bd) { bd = d; best = (L.len[i - 1] + Math.sqrt(l2) * u) / L.total; }
    }
    return best;
  }
  function partPath(ctx, L, f0, f1) {                      // add the piece of the link between two fractions to the current path
    if (f1 <= f0) return;
    var a = along(L, f0), b = along(L, f1);
    ctx.moveTo(a.x, a.y);
    for (var i = 1; i < L.pts.length - 1; i++) { var fi = L.len[i] / L.total; if (fi > f0 && fi < f1) ctx.lineTo(L.pts[i].x, L.pts[i].y); }
    ctx.lineTo(b.x, b.y);
  }
  function linkStroke(ctx, l, L, down, f, gap, ph, small) {  // the line itself: halo, colour and dash by kind, and the crawling traffic dashes
    var col = down ? C.red : (LINKC[l.kind] || C.accent), w = small ? 1.1 : (l.kind === 'cable' ? 2.4 : 1.8);
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'butt';
    ctx.beginPath();
    if (down) { partPath(ctx, L, 0, f - gap); partPath(ctx, L, f + gap, 1); } else partPath(ctx, L, 0, 1);
    ctx.setLineDash([]); ctx.strokeStyle = C.halo; ctx.lineWidth = w + 2.4; ctx.globalAlpha = 0.7; ctx.stroke();
    ctx.setLineDash(down ? [5, 4] : (l.kind === 'courier' ? [8, 5] : (l.kind === 'satcom' ? [2, 3] : [])));
    ctx.strokeStyle = col; ctx.lineWidth = w; ctx.globalAlpha = down ? 0.9 : 0.85; ctx.stroke();
    if (!down) {                                           // traffic: bright dashes that crawl towards the theatre centre while the map is animating
      ctx.setLineDash([3, 17]); ctx.lineDashOffset = -ph * 26; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = w + 0.4; ctx.globalAlpha = 0.9; ctx.stroke();
    }
    ctx.restore();
  }
  function drawLink(ctx, V, l, L, down, brk, ph, small) {
    var col = down ? C.red : (LINKC[l.kind] || C.accent);
    var gap = down ? Math.min(0.2, 8 / L.total) : 0, f = clamp(brk, gap, 1 - gap), fm = L.portF || 1;   // fm: the share of the line that is on the main map
    linkStroke(ctx, l, L, down, f, gap, ph, small);
    if (L.inset !== undefined && S.insLinks) S.insLinks.push({ l: l, L: L, down: down, f: f, gap: gap, ph: ph, cross: along(L, f) });
    for (var i = 0; i < L.pts.length; i++) if (L.pts[i].relay) {      // the relay satellite
      var r = L.pts[i], rs = small ? 11 : 17;
      disc(ctx, r.x, r.y, rs * 0.62, 'rgba(8,13,20,.8)', rgba(col, 0.6), 1);
      drawIcon(ctx, 'sat', r.x, r.y, rs, 0, { fill: col, stroke: C.ink, lw: 0.6, panel: down ? '#4a1515' : '#3a2f5c' });
    }
    for (i = 0; i < L.pts.length && !small; i++) if (L.pts[i].land) disc(ctx, L.pts[i].x, L.pts[i].y, 3.2, 'rgba(8,13,20,.95)', col, 1.6);   // where the cable comes ashore
    if (l.kind === 'courier' && !small) {                  // the liaison aircraft on its route
      var c = along(L, 0.42 * fm);
      ctx.save(); if (down) ctx.globalAlpha = 0.55;
      drawIcon(ctx, 'male', c.x, c.y, 15, c.ang + Math.PI / 2, { fill: col, stroke: C.ink, lw: 0.8 }); ctx.restore();
    }
    if (down) { var b = along(L, f); mark(ctx, 'cross', b.x, b.y, small ? 8 : 13, C.red); }
    if (small) return;
    if (L.port && fin(l.far_km)) farLabel(ctx, l, L, down ? '#ff9c9c' : col);
    var m = along(L, (l.kind === 'satcom' ? 0.24 : (l.kind === 'courier' ? 0.7 : 0.56)) * fm), nx = -Math.sin(m.ang), ny = Math.cos(m.ang), txt = str(l.channel) + (down ? ' DOWN' : '');
    freeLabel(ctx, txt, [[m.x + nx * 9 + 3, m.y + ny * 9, 'left'], [m.x - nx * 9 - 3, m.y - ny * 9, 'right'], [m.x + nx * 20 + 3, m.y + ny * 20, 'left'], [m.x - nx * 20 - 3, m.y - ny * 20, 'right']], { size: 9, bold: true, color: down ? '#ff9c9c' : col });
    var hm = along(L, (l.kind === 'satcom' ? 0.62 : 0.5) * fm); addHit(hm.x, hm.y, 9, 'link', l, { down: down });
  }
  function drawNode(ctx, V, sc, nd, small) {
    if (nodeInset(V, nd)) return;                          // drawn with its inset, on top of the inset box
    var a = nodePoint(V, sc, nd); if (a.v !== 2 || !onCanvas(V, a, 0)) return;
    var col = NODEC[nd.kind] || '#c5e1a5', r = small ? 4 : 9.5;
    if (small) { disc(ctx, a.x, a.y, 2.6, col, C.ink, 0.8); return; }
    if (a.pin) {                                           // arrow pointing off the map, like an off-map base
      var c0 = V.p(S.ext.latC, S.ext.lonC), ang = Math.atan2(a.y - c0.y, a.x - c0.x);
      ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.setLineDash([]); ctx.beginPath(); ctx.moveTo(a.x + Math.cos(ang) * r, a.y + Math.sin(ang) * r); ctx.lineTo(a.x + Math.cos(ang) * (r + 11), a.y + Math.sin(ang) * (r + 11)); ctx.stroke();
      arrowHead(ctx, a.x + Math.cos(ang) * (r + 15), a.y + Math.sin(ang) * (r + 15), ang, 8, col);
    }
    disc(ctx, a.x, a.y, r, 'rgba(8,13,20,.92)', col, 1.5);
    glyph(ctx, NODEG[nd.kind] || 'cell', a.x, a.y + (nd.kind === 'hq' ? 0.5 : 0), 12.5, col);
    addHit(a.x, a.y, r + 2, 'node', nd);
    var nm = str(nd.name || nd.id).replace(/\s*\(off map\)\s*/i, '') + (nd.offmap ? ' \u2197 off map' : '');
    freeLabel(ctx, nm, [[a.x + r + 4, a.y - 1, 'left'], [a.x - r - 4, a.y - 1, 'right'], [a.x, a.y + r + 8, 'center'], [a.x, a.y - r - 8, 'center'], [a.x + r + 4, a.y + 13, 'left'], [a.x - r - 4, a.y + 13, 'right'], [a.x - r - 16, a.y + 15, 'right'], [a.x - r - 30, a.y + 17, 'right'], [a.x + r + 16, a.y + 15, 'left'], [a.x - r - 16, a.y - 15, 'right']], { size: 9.5, semi: true, color: col, anchor: { x: a.x, y: a.y, r: r } });
  }

  /* ---------- communications: disruptions and reports in transit ---------- */
  function breakFrac(net, l, L, V, sc, t) {               // where along the link it is broken: at its active disruption, else the middle
    var fx = arr(net.fx), f = 0.5;
    for (var i = 0; i < fx.length; i++) {
      var x = fx[i]; if (!x || x.channel !== l.channel || !fin(x.lat) || !fin(x.lon) || !cfxActive(x, t)) continue;
      var a = netPoint(V, sc, net, x.lat, x.lon, 0);
      f = nearestFrac(L, a.x, a.y); break;
    }
    var m = (L.inset !== undefined || L.cut !== undefined) ? Math.min(0.14, 12 / L.total) : 0.14;      // long version-5 links: keep the break at the disruption, not 14% along
    return clamp(f, m, 1 - m);
  }
  function fxLabel(ctx, txt, x, y, r, col) {
    if (S.inInset) { insetLabel(ctx, S.inInset, txt, x, y, r, { size: 10, bold: true, color: col || '#ff9c9c' }); return; }
    freeLabel(ctx, txt, [[x + r + 4, y, 'left'], [x - r - 4, y, 'right'], [x, y + r + 9, 'center'], [x, y - r - 9, 'center'], [x + r + 4, y + 14, 'left'], [x - r - 4, y - 14, 'right'], [x + r + 4, y - 14, 'left'], [x - r - 4, y + 14, 'right'], [x + r + 18, y + 26, 'left'], [x - r - 18, y - 26, 'right'], [x - r - 18, y + 26, 'right'], [x + r + 18, y - 26, 'left']], { size: 10, bold: true, color: col || '#ff9c9c', anchor: { x: x, y: y, r: r } });
  }
  function drawCommsFx(ctx, V, sc, net, x, idx, ph, small, paths) {
    var a = netPoint(V, sc, net, x.lat, x.lon, 0), k = str(x.fx), s = small ? 0.6 : 1, i;
    if (a.v !== 2 || !onCanvas(V, a, 10)) return;
    var px = a.x, py = a.y, txt = str(x.label || x.title || k), r = 14 * s;
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.setLineDash([]);
    if (k === 'cut') {                                     // severed cable: a spark at the break and the ship that did it
      ctx.strokeStyle = '#ffe082'; ctx.lineWidth = 1.6 * s;
      ctx.beginPath();
      for (i = 0; i < 8; i++) { var an = i * TAU / 8 + 0.2 + ph * 2, r0 = 7 * s, r1 = (11 + 4 * ((i + Math.floor(ph * 6)) % 2)) * s; ctx.moveTo(px + Math.cos(an) * r0, py + Math.sin(an) * r0); ctx.lineTo(px + Math.cos(an) * r1, py + Math.sin(an) * r1); }
      ctx.stroke();
      var sx = px + 20 * s, sy = py - 13 * s;
      drawIcon(ctx, 'warship', sx, sy, 20 * s, 0, { fill: '#ff8a80', stroke: '#2a0808', lw: 0.8 });
      ctx.strokeStyle = 'rgba(255,138,128,.8)'; ctx.lineWidth = 1; ctx.setLineDash([2, 2]); ctx.beginPath(); ctx.moveTo(sx - 4 * s, sy + 4 * s); ctx.lineTo(px + 3 * s, py - 3 * s); ctx.stroke();
      r = 16 * s; py = a.y + 2;
    } else if (k === 'jam') {                              // jammer: an emitter with pulsing arcs
      glyph(ctx, 'jammer', px, py, 13 * s, C.red);
      for (i = 0; i < 3; i++) { var ff = (ph * 0.8 + i / 3) % 1, rr = (9 + 22 * ff) * s; ctx.strokeStyle = rgba(C.red, 0.95 - 0.75 * ff); ctx.lineWidth = 1.8 * s; ctx.beginPath(); ctx.arc(px, py, rr, -2.4, -0.75); ctx.stroke(); ctx.beginPath(); ctx.arc(px, py, rr, 0.75, 2.4); ctx.stroke(); }
      r = 30 * s;
    } else if (k === 'cyber') {                            // network intrusion: a padlock on the node
      px += (idx ? 1 : -1) * 15 * s; py -= 15 * s;
      disc(ctx, px, py, 8.5 * s, 'rgba(60,8,8,.96)', C.red, 1.3); glyph(ctx, 'padlock', px, py + 1, 10.5 * s, '#ffb3b3');
      r = 9 * s;
    } else if (k === 'spoof') {                            // false position: a ghost ring that wobbles around the true one
      var wx = Math.cos(ph * 2.6) * 5 * s, wy = Math.sin(ph * 3.4) * 4 * s, gx = px + 13 * s + wx, gy = py + 10 * s + wy;
      ctx.strokeStyle = rgba(C.redteam, 0.95); ctx.lineWidth = 1.5 * s; ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.arc(gx, gy, 10 * s, 0, TAU); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(gx, gy); ctx.stroke(); ctx.setLineDash([]);
      ctx.beginPath(); ctx.moveTo(gx - 4 * s, gy); ctx.lineTo(gx + 4 * s, gy); ctx.moveTo(gx, gy - 4 * s); ctx.lineTo(gx, gy + 4 * s); ctx.stroke();
      px = gx; py = gy; r = 11 * s;
    } else if (k === 'closure') {                          // closed air route: a hatched no-fly box across the courier route
      var L = paths[x.channel], ang = L ? along(L, nearestFrac(L, px, py)).ang : 0;
      hatchBox(ctx, px, py, 46 * s, 26 * s, ang, C.red); r = 22 * s;
    } else { disc(ctx, px, py, 6 * s, 'rgba(60,8,8,.96)', C.red, 1.3); r = 7 * s; }
    ctx.restore();
    fxLabel(ctx, txt, px, py, r, k === 'spoof' ? '#ffb0d2' : '#ff9c9c');
    addHit(px, py, Math.max(9, r * 0.8), 'cfx', x);
  }
  function reportTravel(r) { return Math.min(900, Math.max(120, (turnSeconds() - num(r.t, 0)) * 0.8)); }
  function pathsCrossBox(paths, x0, y0, x1, y1) {          // does any link line pass through this box? (sampled every 3 px)
    for (var ch in paths) {
      var pts = paths[ch] && paths[ch].pts; if (!pts) continue;
      for (var i = 1; i < pts.length; i++) {
        var a = pts[i - 1], b = pts[i], n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 3));
        for (var k = 0; k <= n; k++) { var x = a.x + (b.x - a.x) * k / n, y = a.y + (b.y - a.y) * k / n; if (x >= x0 && x <= x1 && y >= y0 && y <= y1) return true; }
      }
    }
    return false;
  }
  function drawReport(ctx, V, sc, net, r, age, paths, brk, slot) {
    var L = paths[r.channel], ok = r.ok !== false, dur = reportTravel(r), f = clamp(age / dur, 0, 1), done = f >= 1;
    var rec = { pir: r.pir, ok: ok, channel: r.channel, late: !!r.late, phase: done ? (ok ? 'delivered' : 'blocked') : 'transit', x: null, y: null };
    S.dbg.reports.push(rec);
    if (!L) return;
    var stop = ok ? 1 : (brk[r.channel] === undefined ? 0.5 : brk[r.channel]), p = along(L, smooth(f) * stop), col = ok ? (r.late ? C.warn : C.good) : C.red;
    rec.x = p.x; rec.y = p.y;
    if (!done) {                                           // the packet on its way, with a short tail
      ctx.save(); ctx.beginPath(); partPath(ctx, L, Math.max(0, smooth(f) * stop - 0.12), smooth(f) * stop);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.setLineDash([]); ctx.globalAlpha = 0.8; ctx.stroke(); ctx.restore();
      envelope(ctx, p.x, p.y, 15, '#ffffff');
      var I5 = insetAt(V, p.x, p.y);
      if (!I5) freeLabel(ctx, str(r.pir) + ' report', [[p.x + 11, p.y - 11, 'left'], [p.x - 11, p.y - 11, 'right'], [p.x + 11, p.y + 12, 'left'], [p.x - 11, p.y + 12, 'right'], [p.x + 24, p.y + 1, 'left'], [p.x - 24, p.y + 1, 'right'], [p.x, p.y + 22, 'center'], [p.x, p.y - 22, 'center']].concat(S.wide ? [[p.x + 40, p.y - 24, 'left'], [p.x - 40, p.y - 24, 'right'], [p.x + 40, p.y + 26, 'left'], [p.x - 40, p.y + 26, 'right'], [p.x, p.y + 36, 'center'], [p.x, p.y - 36, 'center']] : []), { size: 9.5, bold: true, color: '#ffffff' });
      return;
    }
    var ex = p.x + (ok ? -16 - slot * 4 : 0), ey = p.y + (ok ? 20 + slot * 21 : 16), I6 = insetAt(V, p.x, p.y);
    if (I6) { ex = clamp(ex, I6.mx + 12, I6.mx + I6.mw - 16); ey = clamp(ey, I6.my + 11, I6.my + I6.mh - 11); }      // it ended inside an inset map: the envelope stays inside it
    envelope(ctx, ex, ey, 15, col);
    mark(ctx, ok ? 'tick' : 'cross', ex + 9, ey - 6, 11, col);
    if (age - dur < EFF * 0.5) pulseRings(ctx, ex, ey, clamp((age - dur) / (EFF * 0.5), 0, 1), col, 20);
    var txt = str(r.pir) + (ok ? (r.late ? ' DELIVERED LATE' : ' DELIVERED') : ' NOT DELIVERED');
    var tw = textW(ctx, txt, 12, true) / 2 + 20, cands = [];
    [24, 2, -24, 46, -46, 68, 90, -68, 112, -90].forEach(function (dy) { [0, -tw, tw, -tw - 50, tw + 50, -tw - 110, tw + 110].forEach(function (dx) { if (dx || Math.abs(dy) > 20) cands.push([ex + dx, ey + dy]); }); });
    if (I6) {                                              // the result is captioned under the inset, clear of its little map
      cands = [];
      [14, 38, 62, 86, 110].forEach(function (dy) { [I6.x + I6.w / 2, I6.x + I6.w - tw + 16, I6.x + tw - 16, I6.x - tw].forEach(function (cx) { cands.push([cx, I6.y + I6.h + dy]); }); });
      [14, 38, 62].forEach(function (dy) { [18, 36, 54, 72, 90, 108, 126].forEach(function (dx) { cands.push([I6.x + tw - 16 - dx, I6.y + I6.h + dy]); }); });   // slid left along its lower edge
      [14, 38, 62, 86].forEach(function (dy) { cands.push([I6.x - tw, I6.y + dy]); });                 // or beside it, still touching the inset
      [14, 38, 62, 86, 110, 134, 158].forEach(function (dy) { [I6.x - tw - 70, I6.x - tw - 140].forEach(function (cx) { cands.push([cx, I6.y + I6.h + dy]); }); });   // last resort: further off
      var hw6 = tw - 12, clear6 = cands.filter(function (c) {  // and clear of the link lines, which converge on the inset
        var cx = clamp(c[0], hw6 + 4, V.W - hw6 - 4), cy = clamp(c[1], 14, V.H - 14);
        return !pathsCrossBox(paths, cx - hw6 - 3, cy - 14, cx + hw6 + 3, cy + 14);
      });
      if (clear6.length) cands = clear6;
    }
    flashTag(ctx, V, ex, ey + 24, txt, col, 0.3, cands);
    addHit(ex, ey, 10, 'report', r);
  }
  function drawComms(ctx, V, sc, t) {
    var net = commsNet(sc); if (!net) return;
    S.dbg.linksDown = linksDownNow(sc, t);
    if (!layerOn('comms')) return;
    var small = V.globe && V.R < 420, ph = animPhase(), links = arr(net.links), paths = {}, brk = {}, i;
    for (i = 0; i < links.length; i++) {
      var l = links[i]; if (!l) continue;
      var L = linkPath(V, sc, net, l); if (!L) continue;
      var down = linkDown(l, t);
      paths[l.channel] = L; brk[l.channel] = breakFrac(net, l, L, V, sc, t);
      drawLink(ctx, V, l, L, down, brk[l.channel], ph, small);
      var e0 = along(L, 0), e1 = along(L, 1), bk = along(L, brk[l.channel]);
      S.dbg.net.links.push({ channel: l.channel, kind: l.kind, down: down, from: [e0.x, e0.y], to: [e1.x, e1.y], brk: [bk.x, bk.y], length: L.total, pts: L.pts.map(function (q) { return [q.x, q.y]; }), inset: L.inset === undefined ? null : L.inset, port: L.port ? [L.port.x, L.port.y] : null, cut: !!L.cut });
    }
    arr(net.nodes).forEach(function (nd) { if (nd && fin(nd.lat) && fin(nd.lon)) drawNode(ctx, V, sc, nd, small); });
    var seen = {};
    arr(net.fx).forEach(function (x) {
      if (!x || !fin(x.lat) || !fin(x.lon) || !cfxActive(x, t)) return;
      var key = x.lat + ',' + x.lon; seen[key] = (seen[key] || 0);
      S.dbg.fx.push(str(x.fx));
      var a5 = netPoint(V, sc, net, x.lat, x.lon, 0);
      if (a5.inset !== undefined) { S.insFx.push({ x: x, idx: seen[key]++, ph: ph, paths: paths, net: net, inset: a5.inset }); return; }   // inside an inset: drawn on top of its box
      drawCommsFx(ctx, V, sc, net, x, seen[key]++, ph, small, paths);
    });
    S.netGeo = { net: net, paths: paths, brk: brk };
  }
  // Reports are drawn after the aircraft, so their tags (which have many places to go) step around the aircraft labels, not the reverse.
  function drawReports(ctx, V, sc, t) {
    var g = S.netGeo, slot = 0; S.netGeo = null;
    if (!g || S.mode !== 'replay') return;
    arr(sc.reports).forEach(function (r) { if (r && fin(r.t) && t >= r.t) drawReport(ctx, V, sc, g.net, r, t - r.t, g.paths, g.brk, slot++); });
  }

  /* ---------- version 5: links that end in an inset map (flat map) or far around the globe; aircraft trails; focus requirement ---------- */
  function nodeInset(V, nd) { return (!nd || nd.inset === undefined || nd.inset === null || !V || V.globe) ? null : byId(insetList(V), nd.inset); }
  function under(V, x, y) {                               // is this canvas point hidden under an inset box?
    var ins = insetList(V);
    for (var i = 0; i < ins.length; i++) if (inRect(ins[i], x, y, 2)) return true;
    return false;
  }
  function linkGeo(l) {                                    // [[lat, lon, isRelay], ...]: satcom runs cell -> relay -> far end
    var path = arr(l.path).filter(function (q) { return Array.isArray(q) && fin(q[0]) && fin(q[1]); }).map(function (q) { return [q[0], q[1], 0]; });
    if (l.kind === 'satcom' && l.relay && fin(l.relay.lat) && fin(l.relay.lon) && path.length >= 2) path = [path[0], [l.relay.lat, l.relay.lon, 1], path[path.length - 1]];
    return path;
  }
  function withLen(pts) {
    var len = [0];
    for (var i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.sqrt((pts[i].x - pts[i - 1].x) * (pts[i].x - pts[i - 1].x) + (pts[i].y - pts[i - 1].y) * (pts[i].y - pts[i - 1].y)));
    return { pts: pts, len: len, total: len[len.length - 1] };
  }
  // Screen points of the link on the flat map: every path point on the main map, and the last one inside inset I.
  function linkMain(V, sc, net, l, I) {
    var path = linkGeo(l), pts = [], n = path.length, bases = arr(sc.bases);
    if (n < 2) return null;
    for (var i = 0; i < n - 1; i++) {
      var q = path[i], a = netPoint(V, sc, net, q[0], q[1], 0), p = { x: a.x, y: a.y, relay: !!q[2] };
      if (i > 0 && !q[2]) for (var k = 0; k < bases.length; k++) {      // a waypoint beside a base (the cable landing near Guam) is kept clear of the base icon
        var b = bases[k]; if (!b || !fin(b.lat) || !fin(b.lon) || distKm(b.lat, b.lon, q[0], q[1]) > 90) continue;
        var bp = basePoint(V, b), dx = p.x - bp.x, dy = p.y - bp.y, d = Math.sqrt(dx * dx + dy * dy), R = 12 * V.u + 8;
        if (d < 0.5) { dx = -0.8; dy = -0.6; d = 1; }
        if (d < R) { p.x = bp.x + dx / d * R; p.y = bp.y + dy / d * R; }
        p.land = true;
      }
      pts.push(p);
    }
    var h = I.p(path[n - 1][0], path[n - 1][1]);
    pts.push({ x: h.x, y: h.y });
    return pts;
  }
  function portsFor(V, sc) {
    var key = [V.W, V.H, S.th.zoom, S.th.lat, S.th.lon, S.P && S.P.id, S.mode, S.ti, layerOn('comms') ? 1 : 0, insetSig()].join('|');
    if (!S.portC || S.portC.key !== key || S.portC.sc !== sc) S.portC = { key: key, sc: sc, ports: computePorts(V, sc) };
    return S.portC.ports;
  }
  function bowPick(V, sc, net, l, L) {                     // bow the courier route to the side that takes it away from the other channels
    var others = [], best = null, bd = -1;
    arr(net.links).forEach(function (o) { if (o && o !== l && o.kind !== 'courier') { var Lo = linkPath(V, sc, net, o); if (Lo) others.push(along(Lo, 0.5 * (Lo.portF || 1))); } });
    [16, -16].forEach(function (px) {
      var B = bowed(L, px), m = along(B, 0.5), d = 1e9;
      others.forEach(function (q) { d = Math.min(d, Math.sqrt((q.x - m.x) * (q.x - m.x) + (q.y - m.y) * (q.y - m.y))); });
      if (d > bd) { bd = d; best = B; }
    });
    return best;
  }
  /* A link whose far end is in an inset. Flat map: along the path on the main map, across the inset frame at its port and on to the
     node inside the inset. Globe: along great circles as far as it can be seen (it stops at the limb when the far end is behind the earth).
     Returns undefined when the inset is not drawn (the caller then falls back to the old rule). */
  function linkPath5(V, sc, net, l) {
    if (V.globe) return globeLink(V, sc, net, l);
    var I = byId(insetList(V), l.to_inset); if (!I) return undefined;
    var m = linkMain(V, sc, net, l, I); if (!m) return null;
    var port = portsFor(V, sc)[l.channel], hq = m[m.length - 1], main = m.slice(0, m.length - 1), L;
    if (!port) { L = withLen(m); if (L.total < 1) return null; L.inset = I.id; return L; }       // the main-map end is itself under the inset (panned there)
    main.push({ x: port.x, y: port.y });
    var Lm = withLen(main);
    if (Lm.total < 1) return null;
    if (l.kind === 'courier') Lm = bowPick(V, sc, net, l, Lm);
    L = withLen(Lm.pts.concat([{ x: hq.x, y: hq.y }]));
    var prev = Lm.pts[Lm.pts.length - 2];
    L.inset = I.id; L.portI = Lm.pts.length - 1; L.portF = L.len[L.portI] / L.total;
    L.port = { x: port.x, y: port.y, edge: port.edge, ang: Math.atan2(hq.y - prev.y, hq.x - prev.x) };
    return L;
  }
  function globeLink(V, sc, net, l) {
    var path = linkGeo(l), pts = [], n = path.length, cut = false;
    if (n < 2) return null;
    function at(i, f) {
      var p = path[i], q = path[i + 1], g = gcPoint(p, q, f), alt = lerp(p[2] ? RELAY_ALT : 0, q[2] ? RELAY_ALT : 0, f), a;
      if (f === 0 && !p[2]) a = netPoint(V, sc, net, p[0], p[1], 0); else if (f === 1 && !q[2]) a = netPoint(V, sc, net, q[0], q[1], 0); else a = V.p(g[0], g[1], alt);
      return { x: a.x, y: a.y, ok: a.v === 2 || (alt > 0 && a.v === 1), relay: (f === 0 && !!p[2]) || (f === 1 && !!q[2]) };
    }
    for (var i = 0; i < n - 1 && !cut; i++) {
      for (var j = i ? 1 : 0; j <= 16; j++) {
        var a = at(i, j / 16);
        if (a.ok) { pts.push(a); continue; }
        if (!pts.length) return null;                      // the near end is behind the earth: nothing to draw
        var lo = (j - 1) / 16, hi = j / 16;
        for (var k = 0; k < 10 && j > 0; k++) { var mid = (lo + hi) / 2; if (at(i, mid).ok) lo = mid; else hi = mid; }
        if (j > 0 && lo > (j - 1) / 16) pts.push(at(i, lo));
        cut = true; break;
      }
    }
    if (pts.length < 2) return null;
    var L = withLen(pts);
    if (L.total < 1) return null;
    if (l.kind === 'courier') L = bowPick(V, sc, net, l, L);
    L.cut = cut;
    return L;
  }
  // The length of the long leg, written once beside it just before the break mark, so nobody reads the leg as true scale.
  function farLabel(ctx, l, L, col) {
    var i = L.portI, leg = L.len[i], d = Math.min(46, leg * 0.4), q = along(L, (L.len[i] - d) / L.total), nx = -Math.sin(q.ang), ny = Math.cos(q.ang), txt = fmtKm(l.far_km);
    var q2 = along(L, (L.len[i] - Math.min(92, leg * 0.7)) / L.total), c = [];
    [q, q2].forEach(function (p) { c.push([p.x + nx * 9 + 3, p.y + ny * 9, nx > 0.3 ? 'left' : (nx < -0.3 ? 'right' : 'center')], [p.x - nx * 9 - 3, p.y - ny * 9, nx > 0.3 ? 'right' : (nx < -0.3 ? 'left' : 'center')]); });
    freeLabel(ctx, txt, c, { size: 9, bold: true, color: col });
    S.dbg.far.push({ channel: l.channel, text: txt });
  }
  // A sortie that left before the turn opened: the leg flown before t = 0, as a faint trail back to its base.
  function drawAheadTrail(ctx, V, s, keys, rc, tt) {
    var t0 = Math.min(0, tt), p0 = sortiePos(s, t0), pts = [], i;
    if (!p0) return;
    for (i = 0; i < keys.length && keys[i][0] <= t0; i++) pts.push([keys[i][1], keys[i][2]]);
    pts.push([p0.lat, p0.lon]);
    var dense = [];
    for (i = 1; i < pts.length; i++) dense = dense.concat(linePts(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], 12));
    strokeGeo(ctx, V, dense, { color: rc, width: 1.4, alpha: 0.62, dash: [2, 5], cap: 'round' });
    var a = V.p(pts[0][0], pts[0][1]), b = V.p(p0.lat, p0.lon);
    S.dbg.trails.push({ asset: s.asset, from: [a.x, a.y], to: [b.x, b.y] });
  }
  /* ---------- the requirement in focus (plan mode) ---------- */
  function focusPir() { var f = S && S.mode === 'plan' && S.P ? S.P.focus_pir : null; return f === undefined || f === null || f === '' ? null : f; }
  function sectorHasPir(s, pir) {
    if (byId(arr(s.pirs), pir)) return true;
    var ft = arr(s.features);
    for (var i = 0; i < ft.length; i++) if (ft[i] && ft[i].pir === pir) return true;
    var o = arr(S.P.options);
    for (i = 0; i < o.length; i++) if (o[i] && o[i].pir === pir && o[i].sector === s.id) return true;
    return false;
  }
  function drawFocus(ctx, V, sc) {                         // corner brackets round the sector of the requirement in focus, and its tag
    var f = focusPir(); S.dbg.focus = [];
    if (!f) return;
    arr(sc.sectors).forEach(function (s) {
      if (!s || !fin(s.lat) || !fin(s.lon) || !sectorHasPir(s, f)) return;
      var a = V.p(s.lat, s.lon); if (a.v !== 2 || !onCanvas(V, a, 0) || under(V, a.x, a.y)) return;
      var small = V.globe && V.R < 420, isz = small ? 15 : Math.round(22 * V.u), nf = small ? 0 : arr(s.features).length;
      var x0 = a.x - isz / 2 - 7, x1 = a.x + isz / 2 + 7 + nf * (isz + 12) + (nf ? 4 : 0), y0 = a.y - isz / 2 - 8, y1 = a.y + isz / 2 + 8, c = 8;
      ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(x0, y0 + c); ctx.lineTo(x0, y0); ctx.lineTo(x0 + c, y0); ctx.moveTo(x1 - c, y0); ctx.lineTo(x1, y0); ctx.lineTo(x1, y0 + c);
      ctx.moveTo(x1, y1 - c); ctx.lineTo(x1, y1); ctx.lineTo(x1 - c, y1); ctx.moveTo(x0 + c, y1); ctx.lineTo(x0, y1); ctx.lineTo(x0, y1 - c);
      ctx.strokeStyle = 'rgba(6,10,16,.9)'; ctx.lineWidth = 4.5; ctx.stroke();
      ctx.strokeStyle = FOCUSC; ctx.lineWidth = 2.2; ctx.stroke();
      ctx.restore();
      S.blk.push({ x: x0 - 2, y: y0 - 2, w: 4, h: y1 - y0 + 4 }, { x: x1 - 2, y: y0 - 2, w: 4, h: y1 - y0 + 4 });
      S.dbg.focus.push({ sector: s.id, x: x0, y: y0, w: x1 - x0, h: y1 - y0 });
      S.focusTags.push({ x0: x0, x1: x1, y0: y0, y1: y1, txt: str(f) });
    });
  }
  function drawFocusTags(ctx) {                            // after the sector and base names are down, so the tag takes a free place
    arr(S.focusTags).forEach(function (q) {
      var w = textW(ctx, q.txt, 10, true) + 12, cands = [[(q.x0 + q.x1) / 2, q.y0 - 11], [q.x1 + w / 2 + 4, q.y0 + 4], [q.x0 - w / 2 - 4, q.y0 + 4], [q.x1 + w / 2 + 4, q.y1 - 4], [q.x0 - w / 2 - 4, q.y1 - 4], [(q.x0 + q.x1) / 2, q.y1 + 26], [(q.x0 + q.x1) / 2, q.y0 - 27], [q.x1 + w / 2 + 4, q.y0 - 12], [q.x0 - w / 2 - 4, q.y0 - 12], [q.x1 + w / 2 + 4, q.y1 + 12], [q.x0 - w / 2 - 4, q.y1 + 12], [(q.x0 + q.x1) / 2, q.y1 + 42]], best = cands[0], bc = 1e12;
      var obs = S.lbl.concat(S.blk);
      cands.forEach(function (c, i) {
        var r = { x: c[0] - w / 2 - 2, y: c[1] - 9, w: w + 4, h: 18 }, cost = i * 0.01;
        if (r.x < 2 || r.x + r.w > S.W - 2 || r.y < 2 || r.y + r.h > S.H - 2) cost += 1e6;
        for (var k = 0; k < obs.length; k++) cost += overlap(r, obs[k]);
        if (cost < bc) { bc = cost; best = c; }
      });
      S.blk.push({ x: best[0] - w / 2, y: best[1] - 8, w: w, h: 16 });
      S.focusPills.push({ x: best[0], y: best[1], w: w, txt: q.txt });
    });
    S.focusTags = [];
  }
  function drawFocusPills(ctx) {                           // drawn after the routes of the plan, so nothing covers the tag
    arr(S.focusPills).forEach(function (q) {
      ctx.save();
      roundRect(ctx, q.x - q.w / 2, q.y - 8, q.w, 16, 8); ctx.fillStyle = FOCUSC; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 1; ctx.stroke();
      label(ctx, q.txt, q.x, q.y + 0.5, { size: 10, bold: true, color: '#1b1500', align: 'center', halo: false });
      ctx.restore();
    });
    S.focusPills = [];
  }
  function insetAt(V, x, y) { var ins = insetList(V); for (var i = 0; i < ins.length; i++) if (inRect(ins[i], x, y, 0)) return ins[i]; return null; }

  /* ---------- White Cell modifiers (weather and threat events for this turn) ---------- */
  // Each modifier sits on its sector: a soft disc at true scale (rain shaded blue, fighter patrol amber) with a
  // small icon and a short tag. The rain band drifts and the fighter orbit turns while a replay plays, so the
  // map reads 'something is happening here', and the tooltip says exactly what it changes.
  ICON.rain = function (ctx, s, o) {
    ctx.beginPath();                                   // cloud
    ctx.arc(-0.16 * s, -0.06 * s, 0.2 * s, Math.PI * 0.9, Math.PI * 1.95);
    ctx.arc(0.08 * s, -0.16 * s, 0.24 * s, Math.PI * 1.1, Math.PI * 1.95);
    ctx.arc(0.26 * s, 0.0, 0.16 * s, Math.PI * 1.4, Math.PI * 0.5);
    ctx.lineTo(-0.32 * s, 0.16 * s);
    ctx.arc(-0.32 * s, 0.03 * s, 0.13 * s, Math.PI * 0.5, Math.PI * 1.3);
    ctx.closePath(); fs(ctx, { fill: o.fill || '#90caf9', stroke: o.stroke || C.ink, lw: o.lw || 1 });
    ctx.strokeStyle = o.fill || '#90caf9'; ctx.lineWidth = Math.max(1.4, 0.07 * s); ctx.lineCap = 'round';
    ctx.beginPath();                                   // rain streaks
    for (var i = -1; i <= 1; i++) { ctx.moveTo(i * 0.18 * s, 0.26 * s); ctx.lineTo(i * 0.18 * s - 0.08 * s, 0.46 * s); }
    ctx.stroke();
  };
  ICON.fighterOld = function (ctx, s, o) {           // swept-wing jet, nose up (replaced by the J-20 in v12)
    ctx.beginPath();
    ctx.moveTo(0, -0.48 * s); ctx.lineTo(0.07 * s, -0.22 * s); ctx.lineTo(0.44 * s, 0.12 * s); ctx.lineTo(0.44 * s, 0.2 * s);
    ctx.lineTo(0.08 * s, 0.08 * s); ctx.lineTo(0.1 * s, 0.32 * s); ctx.lineTo(0.22 * s, 0.44 * s); ctx.lineTo(0, 0.38 * s);
    ctx.lineTo(-0.22 * s, 0.44 * s); ctx.lineTo(-0.1 * s, 0.32 * s); ctx.lineTo(-0.08 * s, 0.08 * s); ctx.lineTo(-0.44 * s, 0.2 * s);
    ctx.lineTo(-0.44 * s, 0.12 * s); ctx.lineTo(-0.07 * s, -0.22 * s); ctx.closePath();
    fs(ctx, { fill: o.fill || '#ffb74d', stroke: o.stroke || C.ink, lw: o.lw || 1 });
  };
  var MOD = {
    weather: { col: '#64b5f6', fill: 'rgba(100,181,246,.16)', icon: 'rain', tag: 'RAIN' },
    threat: { col: '#ffa726', fill: 'rgba(255,167,38,.12)', icon: 'fighter', tag: 'FIGHTERS' }
  };
  function modStyle(m) { return MOD[m && m.kind] || MOD.threat; }
  // the scenario's six event types share two looks; the icon and tag say which one it is
  var MOD_ICON = { rain: 'rain', storm: 'rain', haze: 'rain', fighters: 'fighter', sam: 'sam', ship_sam: 'warship' };
  var MOD_TAG = { rain: 'RAIN', storm: 'STORM', haze: 'HAZE', fighters: 'FIGHTER CAP', sam: 'SAM MOVED', ship_sam: 'DESTROYER PICKET' };
  function drawModifiers(ctx, V, sc, t) {
    var mods = arr(sc.modifiers), anim = S.playing ? (S.wall / 1000) : 0;
    S.dbg.mods = []; S.modTags = [];
    mods.forEach(function (m, idx) {
      if (!m || !fin(m.lat) || !fin(m.lon)) return;
      if (m.kind === 'counter_recon') {                      // a reconnaissance UAS holding an orbit off one of the trainee's airfields
        var u0 = V.p(m.lat + 0.9, m.lon - 1.1);
        if (u0.v !== 2 || !onCanvas(V, u0, 20)) return;
        var ur = Math.round(15 * V.u), ua = anim * 0.8 + idx, ux = u0.x + Math.cos(ua) * ur, uy = u0.y + Math.sin(ua) * ur;
        ctx.save(); ctx.strokeStyle = 'rgba(255,122,182,.7)'; ctx.lineWidth = 1.2; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.arc(u0.x, u0.y, ur, 0, TAU); ctx.stroke(); ctx.restore();
        drawIcon(ctx, 'hale', ux, uy, Math.round(20 * V.u), ua + Math.PI, { fill: C.redteam, stroke: C.ink, lw: 1 });
        addHit(u0.x, u0.y, ur + 8, 'mod', m);
        S.blk.push({ x: u0.x - ur - 6, y: u0.y - ur - 6, w: 2 * ur + 12, h: 2 * ur + 12 });
        S.modTags.push({ tag: str(m.tag || 'UAS'), x: u0.x, y: u0.y, r: ur, isz: 12, col: C.redteam });
        S.dbg.mods.push({ id: m.id, kind: m.kind, sector: m.sector, drawn: true, x: u0.x, y: u0.y });
        return;
      }
      if (m.kind !== 'weather' && m.kind !== 'threat') {     // a restriction on the sector (stand-off only, for instance): a badge by the pin
        var q0 = V.p(m.lat, m.lon);
        if (q0.v !== 2 || !onCanvas(V, q0, 20)) return;
        var bx0 = q0.x - Math.round(22 * V.u), by0 = q0.y - Math.round(20 * V.u);
        disc(ctx, bx0, by0, 9, 'rgba(46,32,4,.95)', C.risk, 1.4); glyph(ctx, 'padlock', bx0, by0 + 0.5, 11, '#ffd98a');
        addHit(bx0, by0, 12, 'mod', m);
        S.blk.push({ x: bx0 - 9, y: by0 - 9, w: 18, h: 18 });
        S.modTags.push({ tag: str(m.tag || 'RESTRICTION').toUpperCase() + ' \u00b7 ' + str(m.sector), x: bx0, y: by0, r: 0, isz: 16, col: C.risk });
        S.dbg.mods.push({ id: m.id, kind: m.kind, sector: m.sector, drawn: true, x: bx0, y: by0 });
        return;
      }
      var K = modStyle(m), km = num(m.radius_km, 180);
      // offset the disc a little from the sector pin so the target icon stays readable
      var lat = m.lat + (m.kind === 'weather' ? 0.25 : -0.25), lon = m.lon + (m.kind === 'weather' ? -0.35 : 0.35);
      var ring = ringPts(lat, lon, km, 64);
      ctx.save(); ctx.beginPath();
      if (ringPath(ctx, V, ring, true)) {
        ctx.fillStyle = K.fill; ctx.fill();
        if (m.kind === 'weather') {                   // diagonal rain hatching, drifting slowly while playing
          ctx.save(); ctx.clip();
          var c0 = V.p(lat, lon), rp = km * V.kmPx + 4, off = (anim * 9) % 12;
          ctx.strokeStyle = 'rgba(144,202,249,.32)'; ctx.lineWidth = 1.1; ctx.beginPath();
          for (var d = -2 * rp; d <= 2 * rp; d += 12) { ctx.moveTo(c0.x + d + off - rp * 0.35, c0.y - rp); ctx.lineTo(c0.x + d + off + rp * 0.35, c0.y + rp); }
          ctx.stroke(); ctx.restore();
        }
      }
      ctx.restore();
      strokeGeo(ctx, V, ring, { color: K.col, width: 1.6, dash: m.kind === 'weather' ? [2, 4] : [7, 4], dashOffset: -(anim * 10) % 100 });
      var a = V.p(lat, lon);
      if (a.v !== 2 || !onCanvas(V, a, 20)) { S.dbg.mods.push({ id: m.id, kind: m.kind, sector: m.sector, drawn: false }); return; }
      var r = Math.max(14, Math.min(km * V.kmPx * 0.55, 40)), isz = Math.round(20 * V.u);
      var ix = a.x, iy = a.y;
      var ic = MOD_ICON[m.icon] || K.icon;
      if (ic === 'sam' || ic === 'warship') drawIcon(ctx, ic, ix, iy, Math.round(isz * 1.15), 0, { fill: K.col, stroke: C.ink, lw: 1 });
      else if (m.kind === 'threat') {                 // the patrol: an orbit with the jet riding round it
        ctx.save(); ctx.strokeStyle = rgba(K.col, 0.7); ctx.lineWidth = 1.2; ctx.setLineDash([3, 3]);
        ctx.beginPath(); ctx.arc(a.x, a.y, r, 0, TAU); ctx.stroke(); ctx.restore();
        var ang = anim * 0.9 + idx; ix = a.x + Math.cos(ang) * r; iy = a.y + Math.sin(ang) * r;
        drawIcon(ctx, 'fighter', ix, iy, isz, ang + Math.PI, { fill: K.col, stroke: C.ink, lw: 1 });
      } else drawIcon(ctx, 'rain', ix, iy + Math.sin(anim * 1.5) * 1.5, isz, 0, { fill: '#90caf9', stroke: C.ink, lw: 1 });
      addHit(ix, iy, 14, 'mod', m);
      addHit(a.x, a.y, Math.min(r, 26), 'mod', m);
      var orb = ic === 'fighter';
      S.modTags.push({ tag: (MOD_TAG[m.icon] || K.tag) + ' \u00b7 ' + str(m.sector), x: a.x, y: a.y, r: orb ? r : 0, isz: isz, col: K.col });
      S.blk.push({ x: ix - isz / 2, y: iy - isz / 2, w: isz, h: isz });
      S.dbg.mods.push({ id: m.id, kind: m.kind, sector: m.sector, drawn: true, x: ix, y: iy });
    });
  }

  // Tags go down after the sector pins, the bases and the comms lines are registered, so they step around them.
  function drawModifierTags(ctx) {
    (S.modTags || []).forEach(function (g) {
      var dy = g.r + g.isz * 0.5 + 12;
      freeLabel(ctx, g.tag, [[g.x, g.y + dy, 'center'], [g.x, g.y - dy, 'center'], [g.x + g.isz + 6, g.y, 'left'], [g.x - g.isz - 6, g.y, 'right']],
        { size: 10, bold: true, color: g.col });
    });
    S.modTags = [];
  }
  // Base icons are reserved before the sector names are placed, so a name never lands on an airfield.
  function reserveBases(V, sc) {
    if (!S.wide) return;                             // payloads from before version 5 keep their exact old layout
    arr(sc.bases).forEach(function (b) {
      if (!b || !fin(b.lat) || !fin(b.lon)) return;
      var a = basePoint(V, b); if (a.v !== 2) return;
      var sz = (V.globe && V.R < 420) ? 15 : Math.round(24 * V.u);
      S.blk.push({ x: a.x - sz / 2 - 1, y: a.y - sz / 2 - 1, w: sz + 2, h: sz + 2 });
    });
  }
/* ---------- v12: mainland air defences and anti-satellite sites ---------- */
  // Chengdu J-20, top view: long chined fuselage, canards, cropped delta wing, twin canted fins, twin nozzles.
  ICON.j20 = function (ctx, s, o) {
    ctx.beginPath();
    var P = [[0, -0.5], [0.05, -0.38], [0.075, -0.24], [0.2, -0.17], [0.21, -0.13], [0.085, -0.12],      // nose, chine, canard
      [0.11, 0.0], [0.46, 0.2], [0.46, 0.27], [0.15, 0.3], [0.22, 0.42], [0.21, 0.47], [0.1, 0.4],       // wing, fin root, fin
      [0.075, 0.5], [-0.075, 0.5], [-0.1, 0.4], [-0.21, 0.47], [-0.22, 0.42], [-0.15, 0.3], [-0.46, 0.27],
      [-0.46, 0.2], [-0.11, 0.0], [-0.085, -0.12], [-0.21, -0.13], [-0.2, -0.17], [-0.075, -0.24], [-0.05, -0.38]];
    ctx.moveTo(P[0][0] * s, P[0][1] * s);
    for (var i = 1; i < P.length; i++) ctx.lineTo(P[i][0] * s, P[i][1] * s);
    ctx.closePath(); fs(ctx, { fill: o.fill || '#ffa726', stroke: o.stroke || C.ink, lw: o.lw || 1 });
    ctx.beginPath(); ctx.ellipse(0, -0.27 * s, 0.032 * s, 0.07 * s, 0, 0, TAU);                       // canopy
    ctx.fillStyle = 'rgba(10,16,24,.75)'; ctx.fill();
  };
  ICON.fighter = ICON.j20;            // the White Cell's fighter patrol is a pair of J-20s
  // ground-based laser: a dish on a mount throwing a beam up
  ICON.laser = function (ctx, s, o) {
    ctx.beginPath(); ctx.rect(-0.3 * s, 0.24 * s, 0.6 * s, 0.16 * s); fs(ctx, o);
    ctx.beginPath(); ctx.moveTo(-0.12 * s, 0.24 * s); ctx.lineTo(0.12 * s, 0.24 * s); ctx.lineTo(0.06 * s, 0.02 * s); ctx.lineTo(-0.06 * s, 0.02 * s); ctx.closePath(); fs(ctx, o);
    ctx.save(); ctx.translate(0, 0.0); ctx.rotate(-0.55);
    ctx.beginPath(); ctx.ellipse(0, -0.1 * s, 0.22 * s, 0.1 * s, 0, 0, TAU); fs(ctx, o); ctx.restore();
    ctx.strokeStyle = '#ffd180'; ctx.lineWidth = Math.max(1.2, s * 0.06);
    ctx.beginPath(); ctx.moveTo(0.06 * s, -0.16 * s); ctx.lineTo(0.42 * s, -0.5 * s); ctx.stroke();
  };
  // jamming site: a truck with a mast and noise arcs
  ICON.jammer = function (ctx, s, o) {
    ctx.beginPath(); ctx.rect(-0.38 * s, 0.14 * s, 0.76 * s, 0.18 * s); fs(ctx, o);
    [-0.24, 0.24].forEach(function (x) { ctx.beginPath(); ctx.arc(x * s, 0.36 * s, 0.07 * s, 0, TAU); fs(ctx, o); });
    ctx.strokeStyle = o.fill; ctx.lineWidth = Math.max(1.2, s * 0.06);
    ctx.beginPath(); ctx.moveTo(0, 0.14 * s); ctx.lineTo(0, -0.24 * s); ctx.stroke();
    ctx.lineWidth = Math.max(1, s * 0.045);
    [0.16, 0.28, 0.4].forEach(function (r) { ctx.beginPath(); ctx.arc(0, -0.24 * s, r * s, -2.4, -0.74); ctx.stroke(); });
  };
  var THREAT_STYLE = {
    sam: { col: '#ff5252', icon: 'sam', ring: 'rgba(255,82,82,.07)', dash: [8, 5], tag: 'SAM' },
    asat_laser: { col: '#ff7a1a', icon: 'laser', ring: 'rgba(255,122,26,.035)', dash: [2, 6], tag: 'ASAT LASER' },
    asat_jammer: { col: '#ff9e7a', icon: 'jammer', ring: 'rgba(255,158,122,.035)', dash: [2, 6], tag: 'ASAT JAMMER' }
  };
  function drawThreats(ctx, V, sc) {
    var list = arr(sc.threats); S.dbg.threats = [];
    if (!list.length) return;
    list.forEach(function (x) {
      if (!x || !fin(x.lat) || !fin(x.lon)) return;
      var K = THREAT_STYLE[x.kind] || THREAT_STYLE.sam, ring = ringPts(x.lat, x.lon, num(x.range_km, 200), 72);
      ctx.save(); ctx.beginPath();
      if (x.kind === 'sam' && ringPath(ctx, V, ring, true)) { ctx.fillStyle = K.ring; ctx.fill(); }
      ctx.restore();
      strokeGeo(ctx, V, ring, { color: rgba(K.col, x.kind === 'sam' ? 0.55 : 0.38), width: 1.2, dash: K.dash });
      var a = V.p(x.lat, x.lon);
      if (a.v !== 2 || !onCanvas(V, a, 10)) { S.dbg.threats.push({ id: x.id, drawn: false }); return; }
      var sz = Math.round(18 * V.u);
      disc(ctx, a.x, a.y, sz * 0.62, 'rgba(40,6,6,.88)', K.col, 1.3);
      drawIcon(ctx, K.icon, a.x, a.y, sz * 0.92, 0, { fill: K.col, stroke: C.ink, lw: 0.8 });
      addHit(a.x, a.y, 13, 'threat', x);
      S.blk.push({ x: a.x - sz * 0.62, y: a.y - sz * 0.62, w: sz * 1.24, h: sz * 1.24 });
      S.dbg.threats.push({ id: x.id, kind: x.kind, drawn: true, x: a.x, y: a.y });
      S.threatTags.push({ tag: str(x.short), x: a.x, y: a.y, r: sz * 0.62, col: K.col });
    });
  }
  function drawThreatTags(ctx) {
    (S.threatTags || []).forEach(function (g) {
      var d = g.r + 10;
      freeLabel(ctx, g.tag, [[g.x, g.y + d + 2, 'center'], [g.x, g.y - d, 'center'], [g.x + d, g.y, 'left'], [g.x - d, g.y, 'right']],
        { size: g.big ? 11 : 9.5, bold: true, color: g.col });
    });
    S.threatTags = [];
  }

  /* ---------- v2: OPFOR order of battle. Each icon is built from parts and outlined as one shape, like the Blue aircraft.
     Ships and vehicles are side views (bow or cab to the right or left as noted); aircraft and boats are top views. ---------- */
  function rectP(ctx, s, x0, y0, x1, y1) { ctx.beginPath(); ctx.rect(x0 * s, y0 * s, (x1 - x0) * s, (y1 - y0) * s); }
  function discP(ctx, s, x, y, r) { ctx.beginPath(); ctx.arc(x * s, y * s, r * s, 0, TAU); }
  function strokeP(ctx, s, col, pts, w) {            // an open detail line (mast, barrel, panel line)
    ctx.beginPath();
    for (var i = 0; i < pts.length; i++) { if (i) ctx.lineTo(pts[i][0] * s, pts[i][1] * s); else ctx.moveTo(pts[i][0] * s, pts[i][1] * s); }
    ctx.strokeStyle = col; ctx.lineWidth = Math.max(0.8, s * (w || 0.035)); ctx.lineCap = 'butt'; ctx.stroke();
  }
  function redO(o, dflt) { return { fill: o.fill || dflt || '#ff6b6b', stroke: o.stroke || C.ink, lw: o.lw || 1 }; }
  ICON.sam = function (ctx, s, o) {       // HQ-9 transporter-erector-launcher: 8x8 truck, cab left, four canisters raised at the rear
    o = redO(o);
    silhouette(ctx, s, o, [
      function () { rectP(ctx, s, -0.47, 0.17, 0.46, 0.28); },                                                       // chassis
      function () { poly(ctx, s, [[-0.47, 0.17], [-0.47, 0.03], [-0.42, -0.06], [-0.29, -0.06], [-0.29, 0.17]]); },    // cab
      function () { rectP(ctx, s, -0.24, 0.07, 0.08, 0.17); },                                                       // power pack
      function () { poly(ctx, s, [[0.0, 0.17], [0.2, -0.16], [0.2, -0.06], [0.07, 0.17]]); },                         // erecting strut
      function () { rectP(ctx, s, 0.2, -0.47, 0.4, 0.17); },                                                         // canisters, erected
      function () { discP(ctx, s, -0.36, 0.34, 0.07); }, function () { discP(ctx, s, -0.17, 0.34, 0.07); },
      function () { discP(ctx, s, 0.12, 0.34, 0.07); }, function () { discP(ctx, s, 0.31, 0.34, 0.07); }
    ]);
    strokeP(ctx, s, o.stroke, [[0.3, -0.47], [0.3, 0.17]], 0.03);
    strokeP(ctx, s, o.stroke, [[0.2, -0.38], [0.4, -0.38]], 0.03);
  };
  ICON.j20 = function (ctx, s, o) {       // Chengdu J-20, top view (21 m long, 13 m span): chined nose, canards, cropped delta, canted fins, twin nozzles
    o = redO(o, '#ffa726');
    var wing = [[0.085, -0.1], [0.12, 0.03], [0.31, 0.25], [0.31, 0.31], [0.09, 0.35]], can = [[0.07, -0.21], [0.2, -0.105], [0.2, -0.065], [0.08, -0.1]],
      fin = [[0.1, 0.31], [0.21, 0.43], [0.21, 0.475], [0.09, 0.44]];
    silhouette(ctx, s, o, [
      function () { poly(ctx, s, wing.concat(mir(wing).reverse())); },
      function () { poly(ctx, s, can); }, function () { poly(ctx, s, mir(can)); },
      function () { poly(ctx, s, fin); }, function () { poly(ctx, s, mir(fin)); },
      function () { rectP(ctx, s, 0.012, 0.42, 0.072, 0.5); }, function () { rectP(ctx, s, -0.072, 0.42, -0.012, 0.5); },   // nozzles
      function () { hull(ctx, s, [[-0.5, 0], [-0.45, 0.02], [-0.36, 0.04], [-0.26, 0.062], [-0.12, 0.09], [0.1, 0.095], [0.34, 0.09], [0.45, 0.075]]); }
    ]);
    ctx.beginPath(); ctx.ellipse(0, -0.3 * s, 0.03 * s, 0.075 * s, 0, 0, TAU); ctx.fillStyle = 'rgba(10,16,24,.75)'; ctx.fill();   // canopy
  };
  ICON.fighter = ICON.j20;
  /* ---------- OPFOR surface combatants: side profiles drawn to scale from public dimensions and photographs ----------
     Each ship is a list of closed outlines in metres: x from the stern, h above the waterline. They are drawn at
     1.75 icon-widths long with the height stretched 1.3 times so the masts read at map size. Bow to the right. */
  var SHIPS = {
    ddg055: { L: 180, name: 'Type 055 (Renhai) destroyer', parts: [                      // 180 m: enclosed bow, one large deckhouse, enclosed integrated mast, twin hangar
      [[0, 0], [0, 6.5], [118, 6.5], [150, 8], [180, 11], [172, 0]],                     // hull, rising to a flared bow
      [[36, 6.5], [38, 13.5], [62, 13.5], [62, 6.5]],                                    // twin helicopter hangar
      [[62, 6.5], [62, 9.5], [80, 9.5], [80, 6.5]],                                      // aft missile deck (48 cells)
      [[78, 6.5], [82, 21], [96, 21], [101, 6.5]],                                       // funnel block
      [[100, 6.5], [100, 11.5], [110, 11.5], [110, 6.5]],                                // waist
      [[108, 6.5], [110, 19.5], [132, 19.5], [139, 6.5]],                                // deckhouse and bridge, sloped faces carry the radar arrays
      [[115, 19.5], [119, 36], [125, 36], [129, 19.5]],                                  // integrated mast
      [[158, 9], [158.5, 12], [164, 12], [165, 9.6]],                                    // 130 mm gun
      [[141, 7.5], [141, 10.5], [144, 10.5], [144, 7.6]]                                 // close-in weapon
    ], lines: [[[121.5, 36], [121.5, 41]], [[164, 11.2], [172.5, 12.4]]] },
    ddg052d: { L: 157, name: 'Type 052D (Luyang III) destroyer', parts: [                // 157 m: bridge with array faces, tapered mast, single funnel, aft radar mast, hangar
      [[0, 0], [0, 5.5], [96, 5.5], [128, 7.5], [157, 10], [150, 0]],
      [[27, 5.5], [29, 11.5], [50, 11.5], [50, 5.5]],                                    // hangar
      [[33, 11.5], [33, 14], [38, 14], [38, 11.5]],                                      // missile mount on the hangar roof
      [[50, 5.5], [50, 9], [60, 9], [60, 5.5]],
      [[52, 9], [53.5, 24], [56.5, 24], [58, 9]],                                        // aft mast for the long-range radar
      [[60, 5.5], [60, 8.5], [72, 8.5], [72, 5.5]],                                      // aft missile deck (32 cells)
      [[71, 5.5], [74.5, 18.5], [84, 18.5], [87, 5.5]],                                  // funnel
      [[86, 5.5], [86, 9.5], [94, 9.5], [94, 5.5]],                                      // boat deck
      [[92, 5.5], [94, 17], [111, 17], [117, 6.9]],                                      // bridge
      [[98, 17], [101.5, 27.5], [105.5, 27.5], [109, 17]],                               // main mast
      [[134, 7.9], [134.5, 11], [139, 11], [140, 8.4]],                                  // 130 mm gun
      [[118, 6.9], [118, 10], [121, 10], [121, 7.1]]
    ], lines: [[[103.5, 27.5], [103.5, 34]], [[100, 30], [107, 30]], [[49, 24.6], [61, 24.6]], [[139, 10.2], [146.5, 11.3]]] },
    ffg054b: { L: 147, name: 'Type 054B frigate', parts: [                               // 147 m: enclosed bow, rotating two-faced radar on the fore mast, second mast amidships
      [[0, 0], [0, 5.2], [92, 5.2], [122, 7], [147, 9.2], [141, 0]],
      [[25, 5.2], [27, 11], [46, 11], [46, 5.2]],                                        // hangar
      [[46, 5.2], [46, 8.5], [62, 8.5], [62, 5.2]],
      [[51, 8.5], [53.5, 20], [57.5, 20], [60, 8.5]],                                    // second integrated mast
      [[62, 5.2], [64.5, 16], [72, 16], [75, 5.2]],                                      // funnel
      [[74, 5.2], [74, 8.5], [82, 8.5], [82, 5.2]],
      [[80, 5.2], [82, 15.5], [99, 15.5], [105, 6]],                                     // bridge
      [[86, 15.5], [88.5, 24], [93.5, 24], [96, 15.5]],                                  // fore mast
      [[87.5, 24.6], [87.5, 28.5], [94.5, 28.5], [94.5, 24.6]],                          // rotating active array, both faces
      [[121, 7], [121.5, 10], [125.5, 10], [126.5, 7.3]]                                 // 100 mm gun
    ], lines: [[[55.5, 20], [55.5, 23.5]], [[125.5, 9.2], [132, 10.1]]] },
    lpd071: { L: 210, name: 'Type 071 (Yuzhao) amphibious transport dock', parts: [      // 210 m: high slab sides over the well dock, long flight deck aft, block superstructure
      [[0, 0], [0, 9.5], [178, 9.5], [210, 13], [203, 0]],
      [[76, 9.5], [78, 20], [102, 20], [102, 9.5]],                                      // hangar
      [[100, 9.5], [100, 24], [146, 24], [152, 9.5]],                                    // superstructure and bridge
      [[104, 24], [105, 29], [113, 29], [114, 24]],                                      // funnels
      [[124, 24], [126.5, 38], [129.5, 38], [132, 24]],                                  // main mast
      [[168, 9.9], [168.5, 13], [173, 13], [174, 10.5]]                                  // 76 mm gun
    ], lines: [[[128, 38], [128, 44]], [[123, 40.5], [133, 40.5]], [[94, 20], [94, 31]], [[173, 12.2], [178, 13]]] },
    ssn093: { L: 110, name: 'Type 093 (Shang) nuclear attack submarine', parts: [        // 110 m, on the surface: only the top of the hull, the sail and the rudder show
      [[5, 0], [9, 1.8], [22, 2.7], [90, 2.7], [101, 1.7], [107, 0]],
      [[66, 2.7], [67, 10], [77.5, 10], [79.5, 2.7]],                                    // sail, forward of amidships
      [[1.5, 0], [2.5, 5.5], [6.5, 5.5], [9, 0.8]]                                       // upper rudder
    ], lines: [[[71, 10], [71, 15.5]], [[74, 10], [74, 13.5]]] }
  };
  CA.shipProfiles = SHIPS;
  var SHIP_W = 1.75, SHIP_V = 1.3, SHIP_WL = 0.17;
  function shipXY(S0, p) { return [(p[0] / S0.L - 0.5) * SHIP_W, SHIP_WL - SHIP_V * p[1] / S0.L * SHIP_W]; }
  function shipIcon(key) {
    return function (ctx, s, o) {
      var S0 = SHIPS[key]; o = redO(o);
      silhouette(ctx, s, o, S0.parts.map(function (pp) { return function () { poly(ctx, s, pp.map(function (p) { return shipXY(S0, p); })); }; }));
      S0.lines.forEach(function (ln) { strokeP(ctx, s, o.fill, ln.map(function (p) { return shipXY(S0, p); }), 0.026); });
    };
  }
  ICON.cruiser = shipIcon('ddg055'); ICON.warship = shipIcon('ddg052d'); ICON.frigate = shipIcon('ffg054b'); ICON.ship = shipIcon('lpd071'); ICON.sub = shipIcon('ssn093');
  CA.shipIconKeys = { cruiser: 'ddg055', warship: 'ddg052d', frigate: 'ffg054b', ship: 'lpd071', sub: 'ssn093' };
  ICON.boats = function (ctx, s, o) {     // steel-hulled trawlers, top view, bow right: pointed bow, pilot house aft
    o = redO(o);
    var B = [[-0.2, -0.25, 0.44], [0.14, 0.0, 0.52], [-0.2, 0.25, 0.44]];
    silhouette(ctx, s, o, B.map(function (b) {
      var x = b[0], y = b[1], l = b[2];
      return function () {
        ctx.beginPath(); ctx.moveTo((x - l / 2) * s, (y - 0.075) * s); ctx.lineTo((x + l * 0.15) * s, (y - 0.085) * s);
        ctx.quadraticCurveTo((x + l * 0.42) * s, (y - 0.07) * s, (x + l / 2) * s, y * s);
        ctx.quadraticCurveTo((x + l * 0.42) * s, (y + 0.07) * s, (x + l * 0.15) * s, (y + 0.085) * s);
        ctx.lineTo((x - l / 2) * s, (y + 0.075) * s); ctx.closePath();
      };
    }));
    ctx.fillStyle = 'rgba(10,16,24,.6)';
    B.forEach(function (b) { ctx.fillRect((b[0] - b[2] * 0.32) * s, (b[1] - 0.045) * s, b[2] * 0.26 * s, 0.09 * s); });
  };
  ICON.radar = function (ctx, s, o) {     // air-search radar: a planar array on a mast, with its emissions
    o = redO(o);
    silhouette(ctx, s, o, [
      function () { poly(ctx, s, [[-0.26, 0.45], [0.22, 0.45], [0.15, 0.31], [-0.19, 0.31]]); },
      function () { rectP(ctx, s, -0.055, 0.0, 0.015, 0.31); },
      function () { poly(ctx, s, [[-0.4, -0.3], [0.1, -0.37], [0.15, 0.0], [-0.35, 0.07]]); }
    ]);
    strokeP(ctx, s, o.stroke, [[-0.235, -0.325], [-0.185, 0.045]], 0.028); strokeP(ctx, s, o.stroke, [[-0.07, -0.35], [-0.02, 0.022]], 0.028);
    strokeP(ctx, s, o.stroke, [[-0.375, -0.115], [0.125, -0.185]], 0.028);
    ctx.strokeStyle = o.fill; ctx.lineWidth = Math.max(1, s * 0.04);
    ctx.beginPath(); ctx.arc(0.18 * s, -0.19 * s, 0.14 * s, -1.05, 0.6); ctx.stroke();
    ctx.beginPath(); ctx.arc(0.18 * s, -0.19 * s, 0.27 * s, -0.95, 0.5); ctx.stroke();
  };
  ICON.laser = function (ctx, s, o) {     // ground-based laser: a domed beam director on its building, beam going up
    o = redO(o, '#ff7a1a');
    silhouette(ctx, s, o, [
      function () { rectP(ctx, s, -0.36, 0.2, 0.36, 0.44); },
      function () { ctx.beginPath(); ctx.arc(0, 0.2 * s, 0.27 * s, Math.PI, 0); ctx.closePath(); }
    ]);
    poly(ctx, s, [[-0.03, 0.2], [0.02, -0.065], [0.1, -0.05], [0.1, 0.2]]); ctx.fillStyle = 'rgba(10,16,24,.7)'; ctx.fill();   // dome slit
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0.06 * s, 0.02 * s); ctx.lineTo(0.42 * s, -0.5 * s);
    ctx.strokeStyle = 'rgba(255,209,128,.35)'; ctx.lineWidth = Math.max(2.4, s * 0.15); ctx.stroke();
    ctx.strokeStyle = '#ffe9b8'; ctx.lineWidth = Math.max(1, s * 0.05); ctx.stroke();
  };
  ICON.jammer = function (ctx, s, o) {    // jamming vehicle: truck with a shelter and a log-periodic antenna on a mast
    o = redO(o, '#ff9e7a');
    silhouette(ctx, s, o, [
      function () { rectP(ctx, s, -0.46, 0.2, 0.44, 0.3); },
      function () { poly(ctx, s, [[-0.46, 0.2], [-0.46, 0.08], [-0.41, 0.0], [-0.28, 0.0], [-0.28, 0.2]]); },
      function () { rectP(ctx, s, -0.2, -0.02, 0.42, 0.2); },
      function () { rectP(ctx, s, 0.085, -0.48, 0.125, -0.02); },
      function () { discP(ctx, s, -0.34, 0.35, 0.07); }, function () { discP(ctx, s, 0.04, 0.35, 0.07); }, function () { discP(ctx, s, 0.3, 0.35, 0.07); }
    ]);
    [[-0.2, 0.17], [-0.28, 0.13], [-0.36, 0.095], [-0.44, 0.06]].forEach(function (e) { strokeP(ctx, s, o.fill, [[0.105 - e[1], e[0]], [0.105 + e[1], e[0]]], 0.04); });
  };
  ICON.dredger = function (ctx, s, o) {   // cutter-suction dredger, working end right: pontoon, deck house, spuds aft, ladder and A-frame forward
    o = redO(o);
    silhouette(ctx, s, o, [
      function () { rectP(ctx, s, -0.42, 0.06, 0.3, 0.22); },
      function () { rectP(ctx, s, -0.2, -0.12, 0.06, 0.06); },
      function () { rectP(ctx, s, -0.14, -0.22, -0.01, -0.12); },
      function () { rectP(ctx, s, -0.385, -0.44, -0.345, 0.34); }, function () { rectP(ctx, s, -0.3, -0.44, -0.26, 0.34); },   // spuds
      function () { poly(ctx, s, [[0.28, 0.08], [0.5, 0.3], [0.46, 0.36], [0.24, 0.16]]); },                                    // cutter ladder
      function () { discP(ctx, s, 0.47, 0.34, 0.055); }
    ]);
    strokeP(ctx, s, o.fill, [[0.14, 0.06], [0.36, -0.26], [0.3, 0.06]], 0.04); strokeP(ctx, s, o.fill, [[0.36, -0.26], [0.46, 0.28]], 0.022);
  };
  ICON.cyclone = function (ctx, s, o) {   // tropical-cyclone symbol: an eye with two spiral arms (northern hemisphere, anticlockwise)
    ctx.strokeStyle = o.fill; ctx.lineWidth = Math.max(1.6, s * 0.11); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, 0, 0.19 * s, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-0.19 * s, 0); ctx.bezierCurveTo(-0.19 * s, -0.32 * s, 0.1 * s, -0.46 * s, 0.36 * s, -0.4 * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0.19 * s, 0); ctx.bezierCurveTo(0.19 * s, 0.32 * s, -0.1 * s, 0.46 * s, -0.36 * s, 0.4 * s); ctx.stroke();
  };
  THREAT_STYLE.fighters = { col: '#ff8a65', icon: 'j20', ring: 'rgba(255,138,101,.03)', dash: [12, 7], tag: 'FIGHTER ALERT' };
  THREAT_STYLE.ship_sam = { col: '#ff5252', icon: 'frigate', ring: 'rgba(255,82,82,.07)', dash: [8, 5], tag: 'FRIGATE' };
  // Sector defences that do not sit on the sector pin itself (a fighter alert at a nearby airfield, for instance).
  function drawDefences(ctx, V, sc) {
    arr(sc.defences || (S.P && S.P.defences)).forEach(function (x) {
      if (!x || x.at_pin || !fin(x.lat) || !fin(x.lon)) return;
      var K = THREAT_STYLE[x.kind] || THREAT_STYLE.sam, a = V.p(x.lat, x.lon);
      if (a.v !== 2 || !onCanvas(V, a, 10)) return;
      var sz = Math.round(17 * V.u);
      disc(ctx, a.x, a.y, sz * 0.62, 'rgba(40,6,6,.88)', K.col, 1.3);
      drawIcon(ctx, K.icon, a.x, a.y, sz * 0.95, 0, { fill: K.col, stroke: C.ink, lw: 0.8 });
      addHit(a.x, a.y, 12, 'threat', x);
      S.blk.push({ x: a.x - sz * 0.62, y: a.y - sz * 0.62, w: sz * 1.24, h: sz * 1.24 });
      S.threatTags.push({ tag: str(x.short || K.tag), x: a.x, y: a.y, r: sz * 0.62, col: K.col });
      S.dbg.threats.push({ id: x.id, kind: x.kind, drawn: true, x: a.x, y: a.y, defence: true });
    });
  }

  /* ---------- weather: the cloud field as a moving picture, the way a weather radar app shows it ----------
     The payload carries the field every half hour on a grid over the theatre map's box (weather.frames): the
     weather belongs to the box, and there is none anywhere else. The map blends between the
     frames, adds fine texture so the edges are ragged like real cloud, and colours it: grey-white for cloud that
     blocks optical imagery, green to yellow for rain, orange to magenta for severe convection that grounds aircraft. */
  var WXU = 6;                              // picture cells per grid cell
  var WX_BAND = 2.5;                        // grid cells over which the picture fades out at the box's edge on the globe
  var WX_CLEAR = 0.085;                     // below this the texture cannot lift a cell to the first visible shade (0.12)
  var WX_STOPS = [[0.12, 150, 168, 190, 0], [0.3, 178, 194, 214, 0.2], [0.48, 214, 224, 236, 0.38], [0.64, 240, 244, 250, 0.54],
    [0.71, 92, 200, 128, 0.6], [0.8, 240, 216, 76, 0.68], [0.855, 244, 170, 60, 0.74], [0.87, 236, 84, 60, 0.8], [0.94, 226, 52, 72, 0.84], [1.0, 204, 70, 200, 0.88]];
  var WX_LUT = null;
  function wxLut() {
    if (WX_LUT) return WX_LUT;
    WX_LUT = new Uint8Array(256 * 4);
    for (var i = 0; i < 256; i++) {
      var d = i / 255, k = 0, a, b, f;
      while (k < WX_STOPS.length - 2 && d > WX_STOPS[k + 1][0]) k++;
      a = WX_STOPS[k]; b = WX_STOPS[k + 1]; f = clamp((d - a[0]) / (b[0] - a[0]), 0, 1);
      for (var c = 1; c <= 3; c++) WX_LUT[i * 4 + c - 1] = Math.round(a[c] + (b[c] - a[c]) * f);
      WX_LUT[i * 4 + 3] = Math.round(255 * (a[4] + (b[4] - a[4]) * f));
    }
    return WX_LUT;
  }
  function wxOf(sc) {
    var w = (sc && sc.weather) || (S.P && S.P.weather);
    return w && arr(w.frames).length && num(w.nx, 0) > 1 && num(w.ny, 0) > 1 ? w : null;
  }
  function wxFrame(w, i) {
    w._f = w._f || [];
    if (!w._f[i]) {
      var s = str(w.frames[i]), n = w.nx * w.ny, a = new Float32Array(n);
      for (var k = 0; k < n; k++) { var c = s.charCodeAt(k); c = c <= 57 ? c - 48 : c - 87; a[k] = c >= 0 && c <= 35 ? c / 35 : 0; }   // base 36, thirty-fifths
      w._f[i] = a;
    }
    return w._f[i];
  }
  function wxHash(x, y) { var v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); }
  function wxNoise(x, y) {
    var xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    var a = wxHash(xi, yi), b = wxHash(xi + 1, yi), c = wxHash(xi, yi + 1), d = wxHash(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  function wxPos(w, th) {                   // where we are between the stored frames
    var nf = w.frames.length, f = clamp((th - num(w.t0, 0)) / (num(w.dt, 1) || 1), 0, nf - 1), i0 = Math.min(nf - 1, Math.floor(f));
    return { f: f, i0: i0, i1: Math.min(nf - 1, i0 + 1), k: f - i0, bucket: Math.round(th * 12) };   // a new picture every five minutes of exercise time
  }
  function wxSample(F, nx, ny, x, y) {      // the field at a fractional grid position, held at the edge
    x = x < 0 ? 0 : (x > nx - 1.001 ? nx - 1.001 : x); y = y < 0 ? 0 : (y > ny - 1.001 ? ny - 1.001 : y);
    var x0 = x | 0, y0 = y | 0, fx = x - x0, fy = y - y0, r0 = y0 * nx + x0, r1 = r0 + nx;
    return (F[r0] * (1 - fx) + F[r0 + 1] * fx) * (1 - fy) + (F[r1] * (1 - fx) + F[r1 + 1] * fx) * fy;
  }
  /* Between two stored frames the cloud is carried by the wind, not cross-faded: the earlier frame is moved
     downwind by the distance the wind covers in the time since it, the later frame upwind by the time still to
     go, and the two are blended. A cloud therefore keeps its shape and travels across the map. */
  function wxBlend(G, w, th) {              // how to read grid G (the fine grid, or the far one) at time th
    var q = wxPos(G, th), gs = num(G.step, 0.5) || 0.5, dt = num(G.dt, 1) || 1, fl = w.flow || {}, k = q.k;
    var Dx = num(fl.u, 0) * dt / gs, Dy = -num(fl.v, 0) * dt / gs;           // grid cells the wind covers between two frames (rows run north to south)
    return { A: wxFrame(G, q.i0), B: wxFrame(G, q.i1), nx: G.nx, ny: G.ny, k: k, ax: -k * Dx, ay: -k * Dy, bx: (1 - k) * Dx, by: (1 - k) * Dy };
  }
  function wxRead(b, x, y) { return wxSample(b.A, b.nx, b.ny, x + b.ax, y + b.ay) * (1 - b.k) + wxSample(b.B, b.nx, b.ny, x + b.bx, y + b.by) * b.k; }
  function wxShade(d, n) {                  // density and texture to a shade: texture everywhere, but a cell is drawn severe exactly when the engine has it severe
    var raw = d;
    d += (n - 0.5) * 0.26 * Math.min(1, d * 3);
    if (raw < 0.86) { if (d > 0.852) d = 0.852; } else if (d < 0.862) d = 0.862;
    return (d <= 0 ? 0 : d >= 1 ? 255 : (d * 255) | 0) * 4;
  }
  function wxEdge(w, gx, gy) {              // 0 outside the grid, 1 from WX_BAND cells inside it
    var e = Math.min(gx, w.nx - 1 - gx, gy, w.ny - 1 - gy) / WX_BAND;
    return e <= 0 ? 0 : e >= 1 ? 1 : e * e * (3 - 2 * e);
  }
  /* The theatre map: the grid as a picture, WXU picture cells to a grid cell, drawn in one piece so that dragging
     and zooming cost nothing. The grid is the map's box, and the view cannot leave the box, so the picture runs to
     the edges of the map with no fade. Only the part in view, and a margin round it, is worked out, and the rest
     when the view moves there. */
  function wxTexture(w, th, V) {
    var q = wxPos(w, th), TW = (w.nx - 1) * WXU, TH = (w.ny - 1) * WXU, step = num(w.step, 0.5) || 0.5;
    var a = V.inv(0, 0), b = V.inv(V.W, V.H);
    var want = [Math.max(0, Math.floor(((a.lon - w.lon0) / step - 2) * WXU)), Math.min(TW, Math.ceil(((b.lon - w.lon0) / step + 2) * WXU)),
      Math.max(0, Math.floor(((w.lat0 - a.lat) / step - 2) * WXU)), Math.min(TH, Math.ceil(((w.lat0 - b.lat) / step + 2) * WXU))];
    var have = w._rect;
    if (w._tex && w._bucket === q.bucket && have && want[0] >= have[0] && want[1] <= have[1] && want[2] >= have[2] && want[3] <= have[3]) return w._tex;
    if (w._bucket === q.bucket && have) {     // the view has moved past what was worked out: take in more than asked, so a drag does not do this at every step
      var m = 8 * WXU;
      want = [Math.max(0, Math.min(want[0], have[0]) - m), Math.min(TW, Math.max(want[1], have[1]) + m), Math.max(0, Math.min(want[2], have[2]) - m), Math.min(TH, Math.max(want[3], have[3]) + m)];
    }
    var cv = w._tex || document.createElement('canvas');
    if (cv.width !== TW || cv.height !== TH) { cv.width = TW; cv.height = TH; }
    var cx = cv.getContext('2d'); if (!cx) return null;
    var img = w._img || (w._img = cx.createImageData(TW, TH)), px = img.data, L = wxLut(), bl = wxBlend(w, w, th), fl = w.flow || {};
    var sx = th * num(fl.u, 0) / step, sy = -th * num(fl.v, 0) / step;        // how far the fine texture has travelled since the start
    px.fill(0);
    for (var j = want[2]; j < want[3]; j++) {
      var gy = j / WXU, o = (j * TW + want[0]) * 4;
      for (var i = want[0]; i < want[1]; i++, o += 4) {
        var gx = i / WXU, d = wxRead(bl, gx, gy);
        if (d < WX_CLEAR) continue;           // clear sky stays clear whatever the texture adds: skip the work
        var li = wxShade(d, wxNoise((gx - sx) * 1.9, (gy - sy) * 1.9) * 0.6 + wxNoise((gx - sx) * 4.3, (gy - sy) * 4.3 + 7) * 0.4);
        px[o] = L[li]; px[o + 1] = L[li + 1]; px[o + 2] = L[li + 2]; px[o + 3] = L[li + 3];
      }
    }
    cx.putImageData(img, 0, 0);
    w._tex = cv; w._bucket = q.bucket; w._rect = want;
    return cv;
  }
  /* The globe: the same box, seen on the sphere. The picture is worked out for the screen as it stands, at a third
     of the screen resolution: each point is traced back to its place on the Earth and, if that is inside the box,
     the field is read there. Here the box has an edge in view, so the picture fades out over its last few cells. */
  function wxGlobe(w, V, th) {
    var q = wxPos(w, th), g = S.gl, key = [q.bucket, g.lat, g.lon, g.zoom, V.W, V.H].join('|');
    if (w._gl && w._glKey === key) return w._gl;
    var Q = 3, GW = Math.ceil(V.W / Q), GH = Math.ceil(V.H / Q), cv = w._gl || document.createElement('canvas');
    if (cv.width !== GW || cv.height !== GH) { cv.width = GW; cv.height = GH; }
    var cx = cv.getContext('2d'); if (!cx) return null;
    var out = cx.createImageData(GW, GH), po = out.data, L = wxLut(), bl = wxBlend(w, w, th), step = num(w.step, 0.5) || 0.5, fl = w.flow || {};
    var sx = th * num(fl.u, 0) / step, sy = -th * num(fl.v, 0) / step;
    var p0 = g.lat * D2R, s0 = Math.sin(p0), c0 = Math.cos(p0);
    for (var j = 0; j < GH; j++) {
      var Y = (V.cy - (j + 0.5) * Q) / V.R;
      for (var i = 0; i < GW; i++) {
        var X = ((i + 0.5) * Q - V.cx) / V.R, r2 = X * X + Y * Y; if (r2 >= 1) continue;
        var Z = Math.sqrt(1 - r2), lat = Math.asin(Y * c0 + Z * s0) / D2R, lon = g.lon + Math.atan2(X, Z * c0 - Y * s0) / D2R;
        var gx = wrap180(lon - w.lon0) / step, gy = (w.lat0 - lat) / step, e = wxEdge(w, gx, gy); if (e <= 0) continue;
        var d = wxRead(bl, gx, gy); if (d < WX_CLEAR) continue;
        var li = wxShade(d, wxNoise((gx - sx) * 1.9, (gy - sy) * 1.9) * 0.6 + wxNoise((gx - sx) * 4.3, (gy - sy) * 4.3 + 7) * 0.4), di = (j * GW + i) * 4;
        po[di] = L[li]; po[di + 1] = L[li + 1]; po[di + 2] = L[li + 2]; po[di + 3] = Math.round(L[li + 3] * e);
      }
    }
    cx.putImageData(out, 0, 0);
    w._gl = cv; w._glKey = key;
    return cv;
  }
  function wxTrackAt(ft, q) {               // a named system's centre between the hourly fixes
    var tr = arr(ft.track);
    if (tr.length < 2) return fin(ft.lat) && fin(ft.lon) ? [ft.lat, ft.lon] : null;
    var a = tr[Math.min(tr.length - 1, q.i0)], b = tr[Math.min(tr.length - 1, q.i1)];
    return [a[0] + (b[0] - a[0]) * q.k, a[1] + (b[1] - a[1]) * q.k];
  }
  function drawWeather(ctx, V, sc, t) {
    S.dbg.wx = null; S.wxTags = [];
    var w = wxOf(sc); if (!w || !layerOn('weather')) return;
    var th = num(w.t0, 0) + t / 3600, q = wxPos(w, th), tex = V.globe ? wxGlobe(w, V, th) : wxTexture(w, th, V);
    if (!tex) return;
    ctx.save(); ctx.imageSmoothingEnabled = true; if (ctx.imageSmoothingQuality) ctx.imageSmoothingQuality = 'high';
    if (V.globe) ctx.drawImage(tex, 0, 0, tex.width * 3, tex.height * 3);
    else {
      var step = num(w.step, 0.5), a = V.p(w.lat0, w.lon0), b = V.p(w.lat0 - (w.ny - 1) * step, w.lon0 + (w.nx - 1) * step);
      ctx.drawImage(tex, a.x, a.y, b.x - a.x, b.y - a.y);
    }
    ctx.restore();
    S.dbg.wx = { bucket: q.bucket, frame: q.i0, globe: !!V.globe, w: (w.nx - 1) * WXU, h: (w.ny - 1) * WXU, features: [],
      grid: [w.lon0, w.lat0, w.nx, w.ny], rect: V.globe ? null : w._rect, box: [S.box.w, S.box.e, S.box.s, S.box.n] };
    arr(w.features).forEach(function (ft) {
      if (!ft || ft.kind !== 'typhoon') return;
      var c = wxTrackAt(ft, q); if (!c) return;
      var fc = arr(ft.forecast);
      if (fc.length) {                       // forecast track: where the centre is expected over the next day
        strokeGeo(ctx, V, [[c[0], c[1]]].concat(fc.map(function (p) { return [p[0], p[1]]; })), { color: 'rgba(255,255,255,.75)', width: 1.4, dash: [5, 4] });
        fc.forEach(function (p) { var e = V.p(p[0], p[1]); if (e.v === 2 && onCanvas(V, e, 4)) disc(ctx, e.x, e.y, 2.6, '#ffffff', C.ink, 0.8); });
      }
      var a2 = V.p(c[0], c[1]); if (a2.v !== 2 || !onCanvas(V, a2, 20)) return;
      var sz = Math.round(26 * V.u);
      disc(ctx, a2.x, a2.y, sz * 0.2, 'rgba(8,13,20,.55)', null);
      drawIcon(ctx, 'cyclone', a2.x, a2.y, sz, 0, { fill: '#ffffff' });
      addHit(a2.x, a2.y, 15, 'wx', ft);
      S.blk.push({ x: a2.x - sz / 2, y: a2.y - sz / 2, w: sz, h: sz });
      S.wxTags.push({ tag: str(ft.label || ft.name).toUpperCase(), x: a2.x, y: a2.y, r: sz / 2 });
      S.dbg.wx.features.push({ name: ft.name, lat: c[0], lon: c[1], x: a2.x, y: a2.y });
    });
  }
  function drawWeatherTags(ctx) {
    (S.wxTags || []).forEach(function (g) {
      freeLabel(ctx, g.tag, [[g.x, g.y - g.r - 9, 'center'], [g.x, g.y + g.r + 10, 'center'], [g.x + g.r + 6, g.y, 'left'], [g.x - g.r - 6, g.y, 'right']], { size: 11, bold: true, color: '#ffffff' });
    });
    S.wxTags = [];
  }
  // First-turn guide: ring the option icons the trainee is being pointed at, with one line saying what to do.
  function drawTutorial(ctx, V) {
    var tu = S.P && S.P.tutorial; S.dbg.tutorial = [];
    if (!tu || S.mode !== 'plan' || selectedKeys().length) return;
    var keys = arr(tu.keys), trays = ensureLayout(V), first = null;
    trays.forEach(function (t) {
      t.items.forEach(function (it) {
        if (keys.indexOf(it.o.key) < 0) return;
        var r = t.g.cell * 0.39 + 6;
        ctx.save(); ctx.setLineDash([]);
        ctx.beginPath(); ctx.arc(it.x, it.y, r + 3, 0, TAU); ctx.strokeStyle = 'rgba(79,195,247,.35)'; ctx.lineWidth = 6; ctx.stroke();
        ctx.beginPath(); ctx.arc(it.x, it.y, r, 0, TAU); ctx.strokeStyle = '#7fd4fb'; ctx.lineWidth = 2.2; ctx.stroke();
        ctx.restore();
        S.dbg.tutorial.push(it.o.key);
        if (!first || it.y < first.y) first = { x: it.x, y: it.y, r: r, top: t.y, bot: t.y + t.h };
      });
    });
    if (!first || !tu.text) return;
    var txt = str(tu.text), tw = textW(ctx, txt, 11.5, true) + 18, bx = clamp(first.x - tw / 2, 6, V.W - tw - 6), by = Math.min(first.y - first.r - 34, first.top - 31); if (by < 30) by = first.bot + 9;
    ctx.save(); ctx.setLineDash([]);
    roundRect(ctx, bx, by, tw, 22, 6); ctx.fillStyle = '#0c2a3d'; ctx.fill(); ctx.strokeStyle = '#7fd4fb'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.beginPath(); if (by > first.y) { ctx.moveTo(first.x, by); ctx.lineTo(first.x, first.y + first.r + 2); } else { ctx.moveTo(first.x, by + 22); ctx.lineTo(first.x, first.y - first.r - 2); } ctx.strokeStyle = '#7fd4fb'; ctx.lineWidth = 1.6; ctx.stroke();
    label(ctx, txt, bx + tw / 2, by + 11.5, { size: 11.5, bold: true, color: '#ffffff', align: 'center', halo: false });
    ctx.restore();
  }

  /* ---------- PLAN mode: option icons grouped by requirement around their sector ---------- */
  var STATUS_COL = { ok: C.ok, risk: C.risk, no: C.no, bad: '#ff5252' };
  // v11: the outline says how the option meets its requirement (green no risk, yellow at risk, red cannot meet it,
  // grey unavailable). Payloads from earlier versions carry no match and keep the old available / at risk colours.
  var MATCH_ST = { green: 'ok', yellow: 'risk', red: 'bad', grey: 'no' };
  function optStatus(o) {
    if (o && o.status === 'no') return 'no';
    if (o && MATCH_ST[o.match]) return MATCH_ST[o.match];
    return STATUS_COL[o && o.status] ? o.status : 'ok';
  }
  function isSelected(o) {
    if (!o) return false;
    if (S.optim && S.optim.hasOwnProperty(o.key)) return S.optim[o.key];
    if (typeof o.selected === 'boolean') return o.selected;
    return arr(S.P && S.P.selected).indexOf(o.key) >= 0;
  }
  function selectedKeys() {
    if (S.mode !== 'plan') return [];
    return arr(S.P.options).filter(function (o) { return o && isSelected(o); }).map(function (o) { return o.key; });
  }
  function overlap(a, b) {
    var w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
    return w > 0 && h > 0 ? w * h : 0;
  }
  function layoutKey(V) {
    var v = V.globe ? S.gl : S.th;
    return [S.proj, V.W, V.H, v.zoom.toFixed(3), v.lat.toFixed(3), v.lon.toFixed(3), arr(S.P.options).length, S.P.id, layerOn('comms') ? 1 : 0].join('|');
  }
  // Greedy placement of one tray per (sector, requirement). Offsets are stored relative to the sector so trays follow a pan.
  function layoutOptions(V) {
    var P = S.P, opts = arr(P.options), secs = arr(P.sectors), groups = [], idx = {}, i;
    for (i = 0; i < opts.length; i++) {
      var o = opts[i]; if (!o || o.key === undefined) continue;
      var gk = str(o.sector) + '|' + str(o.pir);
      if (!idx[gk]) { idx[gk] = { sector: byId(secs, o.sector), sid: o.sector, pir: o.pir, opts: [] }; groups.push(idx[gk]); }
      idx[gk].opts.push(o);
    }
    var cell = V.W < 820 ? 33 : 36, obstacles = [], placed = [];
    secs.forEach(function (s) {
      if (!s || !fin(s.lat)) return;
      var a = V.p(s.lat, s.lon); if (a.v !== 2) return;
      if (S.wide) obstacles.push({ x: a.x - 15, y: a.y - 15, w: 30 + arr(s.features).length * 34, h: 30, icon: 1 });
      var nw = Math.max(52, textW(S.ctx, str(s.id) + ' \u00b7 ' + str(s.name), 11, true) / 2 + 6);
      obstacles.push({ x: a.x - nw, y: a.y - 18, w: nw + Math.max(nw, 30 + arr(s.features).length * 36), h: s.denied ? 66 : 46 });
    });
    arr(P.bases).forEach(function (b) {
      if (!b || !fin(b.lat)) return;
      var a = basePoint(V, b); if (a.v !== 2) return;
      var left = baseSide(S.ctx, V, P, b, a, { st: {}, at: {} }), pw = Math.max(118, parkWidth(S.ctx, parkedList(P, b, { st: {}, at: {} })) + 30);
      obstacles.push({ x: left ? a.x - pw : a.x - 18, y: a.y - 22, w: pw + 18, h: 52 });
      if (S.wide) { var pk5 = parkWidth(S.ctx, parkedList(P, b, { st: {}, at: {} })); obstacles.push({ x: left ? a.x - 30 - pk5 : a.x - 16, y: a.y - 16, w: pk5 + 46, h: 40, icon: 1 }); }      // the icon and its parked aircraft themselves
    });
    obstacles.push({ x: 0, y: V.H - 48, w: 170, h: 48 }, { x: 0, y: 0, w: 330, h: 24 }, { x: V.W - 150, y: 0, w: 150, h: 30 });
    arr(P.threats).forEach(function (x) {           // v12: keep the trays off the mainland sites and their names
      if (!x || !fin(x.lat)) return; var a = V.p(x.lat, x.lon); if (a.v !== 2) return;
      obstacles.push({ x: a.x - 22, y: a.y - 18, w: 44, h: 46, icon: 1 });
    });
    var net = layerOn('comms') ? commsNet(P) : null;      // keep the trays off the comms network's nodes
    arr(net && net.nodes).forEach(function (nd) { if (!nd || !fin(nd.lat) || !fin(nd.lon)) return; var a = nodePoint(V, P, nd); if (a.v === 2) obstacles.push({ x: a.x - 60, y: a.y - 14, w: 120, h: 28 }); });
    if (S.wide && net) arr(net.links).forEach(function (l) {
      var L = l ? linkPath(V, P, net, l) : null; if (!L) return;
      for (var d = 0; d <= L.total; d += 9) { var q = along(L, d / L.total); obstacles.push({ x: q.x - 5, y: q.y - 5, w: 10, h: 10, line: 1 }); }
    });
    if (S.dom.comms.children.length) obstacles.push({ x: 0, y: 24, w: 330, h: 6 + 26 * S.dom.comms.children.length });
    var cpo = commsPanelRect(V); if (cpo) obstacles.push({ x: cpo.x - 6, y: cpo.y - 6, w: cpo.w + 12, h: cpo.h + 12, hard: 1 });
    insetList(V).forEach(function (I) { obstacles.push({ x: I.x - 6, y: I.y - 6, w: I.w + 12, h: I.h + 12, hard: 1 }); });
    var mid = V.globe ? { x: V.cx, y: V.cy } : V.p(S.ext.latC, S.ext.lonC);
    if (S.wide && !V.globe) {                             // the operating area is the western third: 'the middle' is the middle of the sectors
      var sx = 0, sy = 0, sn = 0;
      secs.forEach(function (s) { if (s && fin(s.lat) && fin(s.lon)) { var q = V.p(s.lat, s.lon); sx += q.x; sy += q.y; sn++; } });
      if (sn) mid = { x: sx / sn, y: sy / sn };
    }
    groups.forEach(function (g) {
      var n = g.opts.length, cols = n <= 4 ? n : Math.ceil(n / 2), rows = Math.ceil(n / cols);
      g.cols = cols; g.cell = cell; g.w = Math.max(cols * cell + 10, 92); g.h = rows * cell + 24; g.hidden = true;
      var s = g.sector; if (!s || !fin(s.lat) || !fin(s.lon)) return;
      var a = V.p(s.lat, s.lon); if (a.v !== 2) return;
      g.hidden = false;
      var best = null, ringPx = num(s.ring_km, 0) * V.kmPx, d0 = Math.max(74, Math.min(ringPx * 0.7, 120));
      var nA = S.wide && !V.globe ? 24 : 16;
      for (var di = 0; di < (V.globe ? 9 : (S.wide ? 8 : 5)); di++) for (var ai = 0; ai < nA; ai++) {
        var ang = ai * TAU / nA, d = d0 + di * (S.wide && !V.globe ? 30 : 46);
        var cx = a.x + Math.cos(ang) * (d + g.w * 0.32), cy = a.y + Math.sin(ang) * (d * 0.86 + g.h * 0.2);
        var r = { x: cx - g.w / 2, y: cy - g.h / 2, w: g.w, h: g.h }, cost = d * 0.9;
        var off = Math.max(0, 6 - r.x) + Math.max(0, r.x + r.w - (V.W - 6)) + Math.max(0, 28 - r.y) + Math.max(0, r.y + r.h - (V.H - 6));
        cost += off * (S.wide ? 6000 : 60);          // wide theatre: a tray is never pushed off the canvas to clear something else
        if (V.globe && V.R * 2 < V.W - 2 * g.w) {      // room beside the globe: keep the trays off the sphere so the orbits stay visible
          var nx = clamp(V.cx, r.x, r.x + r.w) - V.cx, ny = clamp(V.cy, r.y, r.y + r.h) - V.cy, inside = V.R * 1.12 - Math.sqrt(nx * nx + ny * ny);
          if (inside > 0) cost += inside * 6;
        }
        for (var k = 0; k < obstacles.length; k++) cost += overlap(r, obstacles[k]) * (obstacles[k].hard ? 60 : (obstacles[k].icon ? 12 : (obstacles[k].line ? 9 : 0.5)));
        var grown = { x: r.x - 8, y: r.y - 8, w: r.w + 16, h: r.h + 16 };
        for (k = 0; k < placed.length; k++) cost += overlap(grown, placed[k]) * 3;
        // prefer trays on the outside of the theatre, away from the crowded middle
        cost -= ((cx - a.x) * (a.x - mid.x) + (cy - a.y) * (a.y - mid.y)) / (Math.sqrt((a.x - mid.x) * (a.x - mid.x) + (a.y - mid.y) * (a.y - mid.y)) + 40) * 0.35;
        if (!best || cost < best.cost) best = { cost: cost, r: r };
      }
      g.dx = best.r.x - a.x; g.dy = best.r.y - a.y;
      placed.push(best.r);
    });
    S.layout = { key: layoutKey(V), groups: groups };
  }
  function ensureLayout(V) {
    if (!S.layout || (S.layout.key !== layoutKey(V) && !S.drag)) layoutOptions(V);
    var out = [];
    S.layout.groups.forEach(function (g) {
      var s = g.sector; if (!s || !fin(s.lat) || !fin(s.lon)) return;
      var a = V.p(s.lat, s.lon); if (a.v !== 2 || g.dx === undefined) return;
      var x = a.x + g.dx, y = a.y + g.dy, items = [];
      for (var i = 0; i < g.opts.length; i++) items.push({ o: g.opts[i], x: x + 5 + (i % g.cols) * g.cell + g.cell / 2 + (g.w - 10 - g.cols * g.cell) / 2, y: y + 19 + Math.floor(i / g.cols) * g.cell + g.cell / 2 });
      out.push({ g: g, x: x, y: y, w: g.w, h: g.h, ax: a.x, ay: a.y, items: items });
    });
    return out;
  }
  function pirInfo(sec, pirId) {
    var p = byId(arr(sec && sec.pirs), pirId);
    return p || null;
  }
  function dueText(o, sec) {
    var p = pirInfo(sec, o.pir), d = fin(o.due) ? o.due : (p && fin(p.deadline) ? p.deadline : null);
    if (d === null) return '';
    return (p && p.due) || d === S.P.turn ? 'due THIS turn' : 'due turn ' + d;
  }
  function isTaken(o) {                 // the asset is already in the plan for another requirement it cannot also serve
    if (!o || !o.taken || isSelected(o)) return false;
    if (S.optim) for (var k in S.optim) if (S.optim.hasOwnProperty(k) && !S.optim[k] && k !== o.key) {
      var x = byKey(k); if (x && x.asset === o.asset) return false;      // the holder was just clicked off: free again
    }
    return true;
  }
  // a small camera on a dark disc, top-left of an option icon: this option is a close camera look
  function camBadge(ctx, x, y, no) {
    ctx.save();
    ctx.beginPath(); ctx.arc(x, y, 7.2, 0, TAU); ctx.fillStyle = no ? '#2a3038' : '#0b1118'; ctx.fill();
    ctx.lineWidth = 1.2; ctx.strokeStyle = no ? '#6b7480' : '#e6edf3'; ctx.stroke();
    ctx.fillStyle = no ? '#6b7480' : '#e6edf3';
    roundRect(ctx, x - 4.2, y - 2.4, 8.4, 5.6, 1.2); ctx.fill();
    ctx.fillRect(x - 1.6, y - 3.8, 3.2, 1.6);
    ctx.beginPath(); ctx.arc(x, y + 0.4, 1.7, 0, TAU); ctx.fillStyle = no ? '#2a3038' : '#0b1118'; ctx.fill();
    ctx.restore();
  }
  function byKey(k) { var a = arr(S.P && S.P.options); for (var i = 0; i < a.length; i++) if (a[i] && a[i].key === k) return a[i]; return null; }
  function drawOption(ctx, o, x, y, r, hover) {
    var st = optStatus(o), col = STATUS_COL[st], sel = isSelected(o), no = st === 'no' || isTaken(o);
    ctx.save();
    if (S.dimOpt && !hover) ctx.globalAlpha = sel ? 0.62 : 0.34;      // serves a requirement other than the one in focus
    if (sel) {
      ctx.beginPath(); ctx.arc(x, y, r + 6, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fill();
      ctx.beginPath(); ctx.arc(x, y, r + 3.5, 0, TAU); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.6; ctx.stroke();
    } else if (hover) { ctx.beginPath(); ctx.arc(x, y, r + 3.5, 0, TAU); ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1.5; ctx.stroke(); }
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU);
    ctx.fillStyle = no ? '#171c23' : (sel ? rgba(col, 0.42) : '#101924'); ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = no ? 1.3 : 2.2; if (no) ctx.setLineDash([3, 3]); ctx.stroke(); ctx.setLineDash([]);
    var nm = o.kind === 'archive' || o.icon === 'archive' ? 'archive' : (o.icon === 'sat' || o.kind === 'sat' ? 'sat' : acIcon(o.icon)), g = no ? '#6b7480' : '#eef4fa';
    var ga = ctx.globalAlpha;
    if (no) ctx.globalAlpha = ga * 0.6;
    drawIcon(ctx, nm, x, y - 1, nm === 'sat' ? r * 1.36 : (nm === 'archive' ? r * 1.2 : r * 1.42 * (AC_SIZE[nm] || 1) / 1.1), 0, { fill: g, stroke: C.ink, lw: 0.7, sar: o.sensor === 'SAR', panel: no ? '#2a3038' : rgba(okColor(o.color, '#4fc3f7'), 0.75) });
    ctx.globalAlpha = ga;
    if (no) { ctx.beginPath(); ctx.moveTo(x - r * 0.72, y + r * 0.72); ctx.lineTo(x + r * 0.72, y - r * 0.72); ctx.strokeStyle = '#8b949e'; ctx.lineWidth = 2; ctx.stroke(); }
    if (o.close_look) camBadge(ctx, x - r * 0.78, y - r * 0.74, no);      // v12: the Triton's close camera look
    var t = str(o.n === undefined || o.n === null ? '' : o.n);
    if (t) {
      var bw = Math.max(15, textW(ctx, t, 10, true) + 7), bx = x + r * 0.74, by = y + r * 0.74;
      roundRect(ctx, bx - bw / 2, by - 7.5, bw, 15, 7.5); ctx.fillStyle = no ? '#3a424d' : col; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 1; ctx.stroke();
      label(ctx, t, bx, by + 0.5, { size: 10, bold: true, color: no ? '#c3cad3' : '#06110a', align: 'center', halo: false });
    }
    if (sel) mark(ctx, 'tick', x - r * 0.78, y - r * 0.78, 11, '#ffffff');
    ctx.restore();
  }
  function standoffPoint(sec, base) {
    var km = num(sec.ring_km, 0) * 1.16 + 10, b = bearing(sec.lat, sec.lon, base.lat, base.lon);
    return destPoint(sec.lat, sec.lon, isFinite(b) ? b : 0, km);
  }
  // Draw what an option means on the map: an aircraft route or a satellite pass.
  function drawOptionPlan(ctx, V, o, alpha) {
    var P = S.P, sec = byId(P.sectors, o.sector);
    if (!sec || !fin(sec.lat) || !fin(sec.lon)) return;
    var col = STATUS_COL[optStatus(o)];
    ctx.save(); ctx.globalAlpha = alpha;
    if (o.kind === 'archive') {                           // an off-the-shelf image: a photo over the sector, no route and no pass
      var q = V.p(sec.lat, sec.lon);
      if (q.v === 2 && onCanvas(V, q, 0)) {
        disc(ctx, q.x, q.y - 32, 15, 'rgba(8,13,20,.9)', col, 1.6);
        drawIcon(ctx, 'archive', q.x, q.y - 32, 19, 0, { fill: '#f3e2b3' });
        freeLabel(ctx, (S.W < 820 ? 'Archive \u00b7 ' : 'Archive image \u00b7 sector ') + str(sec.id), [[q.x + 19, q.y - 34], [q.x - 19, q.y - 34, 'right'], [q.x, q.y - 55, 'center'], [q.x + 60, q.y - 55], [q.x - 60, q.y - 55, 'right'], [q.x + 90, q.y - 20], [q.x - 90, q.y - 20, 'right'], [q.x, q.y + 62, 'center']], { size: 10, semi: true, color: '#f3e2b3', far: true });
      }
    } else if (o.kind === 'air' || (o.kind !== 'sat' && o.base)) {
      var base = byId(P.bases, o.base);
      if (base && fin(base.lat) && fin(base.lon)) {
        var end = o.standoff && num(sec.ring_km, 0) > 0 ? standoffPoint(sec, base) : [sec.lat, sec.lon];
        var pts = linePts(base.lat, base.lon, end[0], end[1], 24);
        strokeGeo(ctx, V, pts, { color: C.ink, width: 5, alpha: 0.55 });
        strokeGeo(ctx, V, pts, { color: '#ffffff', width: 2.2, dash: [8, 5] });
        var a = V.p(end[0], end[1]), b = V.p(pts[20][0], pts[20][1]), m = V.p(pts[12][0], pts[12][1]), m0 = V.p(pts[11][0], pts[11][1]);
        if (m.v === 2 && m0.v === 2) drawIcon(ctx, acIcon(o.icon), m.x, m.y, 22 * (AC_SIZE[acIcon(o.icon)] || 1), Math.atan2(m.x - m0.x, -(m.y - m0.y)), { fill: '#ffffff', stroke: C.ink, lw: 1 });
        if (a.v === 2) {
          arrowHead(ctx, a.x, a.y, Math.atan2(a.y - b.y, a.x - b.x), 11, '#ffffff');
          strokeGeo(ctx, V, ringPts(end[0], end[1], 35, 28), { color: col, width: 2 });
          S.routeLbl.push({ x: a.x, y: a.y, asset: str(o.asset), so: !!o.standoff, alpha: alpha });
        }
      }
    } else if (fin(o.tsec)) {
      var sat = byId(P.satellites, o.asset), sc = okColor((sat && sat.color) || o.color, C.accent);
      if (sat) {
        var alt = V.globe ? satAlt(sat) : 0, p = satPos(sat, o.tsec);
        strokeGeo(ctx, V, trackSlice(sat, o.tsec - 420, o.tsec + 420), { color: sc, width: 4, alt: alt, far: 0.3, cap: 'round' });
        if (p && layerOn('footprints')) {                 // what it can reach at the moment of the pass, and the strip it would image
          if (num(sat.access_km, 0) > 0) strokeGeo(ctx, V, ringPts(p.lat, p.lon, sat.access_km, 72), { color: sc, width: 1.2, alpha: 0.75, dash: sat.commercial ? [7, 5] : [] });
          drawSwath(ctx, V, sat, o.tsec, sec.lat, sec.lon, sc, 1);
        }
        if (p) {
          var sp = V.p(p.lat, p.lon, alt), tp = V.p(sec.lat, sec.lon);
          if (sp.v === 2 && tp.v === 2) {
            var ang = Math.atan2(tp.y - sp.y, tp.x - sp.x), wv = 9;
            ctx.beginPath(); ctx.moveTo(sp.x, sp.y); ctx.lineTo(tp.x - Math.sin(ang) * wv, tp.y + Math.cos(ang) * wv); ctx.lineTo(tp.x + Math.sin(ang) * wv, tp.y - Math.cos(ang) * wv); ctx.closePath();
            ctx.fillStyle = rgba(sc, 0.3); ctx.fill(); ctx.strokeStyle = rgba(sc, 0.9); ctx.lineWidth = 1; ctx.stroke();
            ctx.beginPath(); ctx.arc(sp.x, sp.y, 5, 0, TAU); ctx.fillStyle = sc; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();
            var pt = str(o.asset) + (S.W < 820 ? ' ' : ' pass ') + clockAt(P, o.tsec).replace(/^D\d+\s/, '');
            freeLabel(ctx, pt, [[sp.x + 9, sp.y - 9], [sp.x - 9, sp.y - 9, 'right'], [sp.x + 9, sp.y + 11], [sp.x - 9, sp.y + 11, 'right'], [sp.x, sp.y - 22, 'center'], [sp.x, sp.y + 24, 'center'], [sp.x + 9, sp.y - 34], [sp.x - 9, sp.y + 36, 'right'], [sp.x + 30, sp.y - 48], [sp.x - 30, sp.y - 48, 'right'], [sp.x + 30, sp.y + 50], [sp.x - 30, sp.y + 50, 'right']], { size: 10, bold: true, color: sc, far: true });
          }
        }
      }
    }
    ctx.restore();
  }
  // One label per orbit point: several aircraft tasked to the same place share it ("MQ9-1, RQ4-1 on-station orbit").
  function drawRouteLabels(ctx) {
    var groups = [];
    S.routeLbl.forEach(function (r) {
      var g = null;
      groups.forEach(function (q) { if (q.so === r.so && Math.abs(q.x - r.x) < 3 && Math.abs(q.y - r.y) < 3) g = q; });
      if (!g) { g = { x: r.x, y: r.y, so: r.so, names: [], alpha: 0 }; groups.push(g); }
      if (g.names.indexOf(r.asset) < 0) g.names.push(r.asset);
      g.alpha = Math.max(g.alpha, r.alpha);
    });
    groups.forEach(function (g) {
      var n = g.names.length, keep = S.W < 820 ? 1 : 2, txt = (n > keep + 1 ? g.names.slice(0, keep).join(', ') + ' +' + (n - keep) : g.names.join(', ')) + (S.W < 820 ? (g.so ? ' stand-off' : ' orbit') : (g.so ? ' stand-off orbit' : ' on-station orbit')), x = g.x, y = g.y;
      ctx.save(); ctx.globalAlpha = g.alpha;
      freeLabel(ctx, txt, [[x + 12, y - 14], [x - 12, y - 14, 'right'], [x + 12, y + 16], [x - 12, y + 16, 'right'], [x, y - 30, 'center'], [x, y + 44, 'center'], [x + 12, y - 44], [x - 12, y - 44, 'right'], [x, y + 60, 'center'], [x + 40, y - 58], [x - 40, y - 58, 'right'], [x + 40, y + 74], [x - 40, y + 74, 'right'], [x - 70, y - 30, 'right'], [x - 70, y + 32, 'right'], [x + 70, y + 32], [x, y + 90, 'center'], [x, y - 74, 'center']], { size: 10, semi: true, color: '#ffffff', far: true });
      ctx.restore();
    });
    S.routeLbl = [];
  }
  function drawPlan(ctx, V) {
    var P = S.P, trays = ensureLayout(V), hov = S.hover && S.hover.type === 'option' ? S.hover.ref : null, i, j;
    var opts = arr(P.options);
    S.routeLbl = [];
    for (i = 0; i < opts.length; i++) if (opts[i] && isSelected(opts[i])) drawOptionPlan(ctx, V, opts[i], 1);
    if (hov && !isSelected(hov)) drawOptionPlan(ctx, V, hov, optStatus(hov) === 'no' ? 0.4 : 0.7);
    drawRouteLabels(ctx);
    for (i = 0; i < trays.length; i++) {
      var t = trays[i], g = t.g, sec = g.sector || {};
      // leader line from the tray edge to the sector
      var ex = clamp(t.ax, t.x, t.x + t.w), ey = clamp(t.ay, t.y, t.y + t.h);
      ctx.save();
      var fp = focusPir(), isF = fp !== null && g.pir === fp, dim = fp !== null && !isF;
      if (dim) ctx.globalAlpha = 0.5;
      ctx.strokeStyle = isF ? rgba(FOCUSC, 0.85) : 'rgba(200,220,240,.6)'; ctx.lineWidth = isF ? 1.6 : 1.2; ctx.setLineDash([]);
      ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(t.ax, t.ay); ctx.stroke();
      ctx.beginPath(); ctx.arc(t.ax, t.ay, 2.5, 0, TAU); ctx.fillStyle = isF ? FOCUSC : 'rgba(200,220,240,.9)'; ctx.fill();
      roundRect(ctx, t.x, t.y, t.w, t.h, 8); ctx.fillStyle = 'rgba(10,16,24,.86)'; ctx.fill();
      var pi = pirInfo(sec, g.pir), hot = (pi && pi.due);
      ctx.strokeStyle = isF ? FOCUSC : (hot ? 'rgba(240,180,41,.8)' : 'rgba(120,150,180,.5)'); ctx.lineWidth = isF ? 2 : 1; ctx.stroke();
      var due = g.opts.length ? dueText(g.opts[0], sec) : '';
      label(ctx, str(g.pir || 'Options'), t.x + 7, t.y + 11, { size: 10, bold: true, color: isF ? FOCUSC : '#dbe7f3', halo: false });
      if (due && t.w > 100) label(ctx, due.replace('THIS turn', 'now'), t.x + t.w - 7, t.y + 11, { size: 9.5, color: hot ? C.risk : C.dim, align: 'right', halo: false });
      ctx.restore();
      for (j = 0; j < t.items.length; j++) {
        var it = t.items[j], r = g.cell * 0.39;
        S.dimOpt = dim;
        if (dim) S.dbg.dimmed.push(it.o.key);
        drawOption(ctx, it.o, it.x, it.y, r, hov === it.o);
        S.dimOpt = false;
        addHit(it.x, it.y, g.cell / 2, 'option', it.o);
      }
    }
  }
  function optionPoint(key) {       // canvas coordinates of an option icon, or null when it is not on the canvas
    if (!S || S.mode !== 'plan' || !S.W) return null;
    var V = makeView(), trays = ensureLayout(V);
    for (var i = 0; i < trays.length; i++) for (var j = 0; j < trays[i].items.length; j++) {
      var it = trays[i].items[j];
      if (it.o.key === key) return (it.x >= 0 && it.x <= V.W && it.y >= 0 && it.y <= V.H) ? { x: it.x, y: it.y } : null;
    }
    return null;
  }

  /* ---------- REPLAY mode: everything is a pure function of (turn index, t), so seeking and pausing just work ---------- */
  function turns() { return arr(S.P && S.P.turns); }
  function acHeading(V, s, tt) {
    var a = sortiePos(s, tt), b = sortiePos(s, tt + 30), back = false;
    if (!b || !a || (Math.abs(b.lat - a.lat) < 1e-7 && Math.abs(b.lon - a.lon) < 1e-7)) { b = a; a = sortiePos(s, tt - 30); back = true; }
    if (!a || !b) return 0;
    var pa = V.p(a.lat, a.lon), pb = V.p(b.lat, b.lon);
    if (Math.abs(pb.x - pa.x) + Math.abs(pb.y - pa.y) < 1e-6) return S.lastHead[s.asset] || 0;
    var h = Math.atan2(pb.x - pa.x, -(pb.y - pa.y));
    S.lastHead[s.asset] = h;
    return h;
  }
  function samOf(sc, s) { var sec = byId(sc.sectors, s.sector); return sec && fin(sec.lat) && fin(sec.lon) ? sec : null; }
  function drawWreck(ctx, V, lat, lon, name, old) {
    var a = V.p(lat, lon); if (a.v !== 2 || !onCanvas(V, a, 10)) return;
    ctx.save(); if (old) ctx.globalAlpha = 0.75;
    drawIcon(ctx, 'wreck', a.x, a.y, 20, 0, { fill: C.red });
    freeLabel(ctx, str(name) + ' lost', [[a.x + 12, a.y + 11], [a.x - 12, a.y + 11, 'right'], [a.x + 12, a.y - 11], [a.x - 12, a.y - 11, 'right'], [a.x, a.y + 20, 'center'], [a.x, a.y - 20, 'center']], { size: 10, semi: true, color: '#ff9c9c' });
    ctx.restore();
    addHit(a.x, a.y, 11, 'wreck', { asset: name });
  }
  function explosion(ctx, x, y, f) {
    ctx.save();
    var r = 8 + 34 * smooth(f), al = 1 - f;
    var g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(255,255,220,' + al + ')'); g.addColorStop(0.35, 'rgba(255,170,40,' + al * 0.9 + ')'); g.addColorStop(1, 'rgba(255,40,20,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,200,120,' + al + ')'; ctx.lineWidth = 2;
    for (var i = 0; i < 9; i++) { var an = i * TAU / 9 + 0.3; ctx.beginPath(); ctx.moveTo(x + Math.cos(an) * r * 0.5, y + Math.sin(an) * r * 0.5); ctx.lineTo(x + Math.cos(an) * r * (0.8 + 0.5 * f), y + Math.sin(an) * r * (0.8 + 0.5 * f)); ctx.stroke(); }
    ctx.restore();
  }
  function flashTag(ctx, V, x, y, text, color, f, cands) {
    var w = textW(ctx, text, 12, true) + 16; x = clamp(x, w / 2 + 4, V.W - w / 2 - 4); y = clamp(y, 14, V.H - 14);
    var tries = cands || [[x, y], [x, y - 22], [x, y + 96], [x + w / 2 + 40, y + 20], [x - w / 2 - 40, y + 20], [x, y - 44], [x, y + 120], [x + w / 2 + 40, y - 22], [x - w / 2 - 40, y - 22], [x, y - 66], [x + w / 2 + 60, y + 44], [x - w / 2 - 60, y + 44], [x, y + 144]], obs = S.lbl.concat(S.blk || []), nL = S.lbl.length, bestC = 1e9, bx = x, by = y;
    if (S.wide && !cands) [[w / 2 + 70, -44], [-w / 2 - 70, -44], [w / 2 + 90, 0], [-w / 2 - 90, 0], [0, -88], [w / 2 + 70, 66], [-w / 2 - 70, 66], [0, 168], [0, -110], [w + 60, 22], [-w - 60, 22]].forEach(function (d) { tries.push([x + d[0], y + d[1]]); });
    for (var i = 0; i < tries.length && bestC > 0; i++) {
      var qx = clamp(tries[i][0], w / 2 + 4, V.W - w / 2 - 4), qy = clamp(tries[i][1], 14, V.H - 14), cost = i * 0.01;
      for (var k = 0; k < obs.length; k++) { var b = obs[k], ow = Math.min(qx + w / 2, b.x + b.w) - Math.max(qx - w / 2, b.x) + 4, oh = Math.min(qy + 11, b.y + b.h) - Math.max(qy - 11, b.y) + 2; var wt = S.wide ? (k < nL ? 4 : (b.line ? 6 : 1)) : 1; if (ow > 0 && oh > 0) cost += wt * ow * oh; }
      if (cost < bestC) { bestC = cost; bx = qx; by = qy; }
    }
    x = bx; y = by;
    ctx.save(); ctx.globalAlpha = fade(f, 0.08, 0.75);
    roundRect(ctx, x - w / 2, y - 11, w, 22, 5); ctx.fillStyle = 'rgba(20,6,6,.92)'; ctx.fill(); ctx.strokeStyle = color; ctx.lineWidth = 1.5; ctx.stroke();
    label(ctx, text, x, y + 0.5, { size: 12, bold: true, color: color, align: 'center', halo: false });
    ctx.restore();
  }
  function pulseRings(ctx, x, y, f, color, rmax) {
    ctx.save();
    for (var i = 0; i < 2; i++) {
      var ff = (f * 2 + i * 0.5) % 1;
      ctx.beginPath(); ctx.arc(x, y, 5 + rmax * ff, 0, TAU); ctx.strokeStyle = rgba(color, (1 - ff) * fade(f, 0.05, 0.7)); ctx.lineWidth = 2; ctx.stroke();
    }
    ctx.restore();
  }
  function beam(ctx, sx, sy, tx, ty, half, color, al) {
    var ang = Math.atan2(ty - sy, tx - sx);
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(tx - Math.sin(ang) * half, ty + Math.cos(ang) * half); ctx.lineTo(tx + Math.sin(ang) * half, ty - Math.cos(ang) * half); ctx.closePath();
    var g = ctx.createLinearGradient(sx, sy, tx, ty); g.addColorStop(0, rgba(color, 0.75 * al)); g.addColorStop(1, rgba(color, 0.2 * al));
    ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = rgba(color, 0.9 * al); ctx.lineWidth = 1; ctx.stroke();
  }
  function cloudAt(ctx, x, y, f) {
    ctx.save(); ctx.globalAlpha = fade(f, 0.15, 0.8);
    drawIcon(ctx, 'cloud', x + 2, y + 2, 50, 0, { fill: 'rgba(10,14,20,.6)' });
    drawIcon(ctx, 'cloud', x, y, 50, 0, { fill: '#c9d3de' });
    drawIcon(ctx, 'cloud', x + 13, y + 9, 32, 0, { fill: '#9aa7b5' });
    ctx.restore();
  }
  function staticBurst(ctx, x, y, f, t) {
    ctx.save(); ctx.globalAlpha = fade(f, 0.05, 0.8); ctx.strokeStyle = '#ff7ab6'; ctx.lineWidth = 1.6;
    for (var i = 0; i < 7; i++) {
      var an = i * TAU / 7, seed = Math.floor(t / 90) * 7 + i; ctx.beginPath();
      for (var j = 0; j <= 5; j++) {
        var r = 8 + j * 6, jit = (((seed * 9301 + j * 49297) % 233280) / 233280 - 0.5) * 0.5;
        var px = x + Math.cos(an + jit) * r, py = y + Math.sin(an + jit) * r;
        if (j) ctx.lineTo(px, py); else ctx.moveTo(px, py);
      }
      ctx.stroke();
    }
    ctx.restore();
  }
  // small permanent result marks left at a place once its effect is over
  function resultMark(ctx, V, lat, lon, kind, slot) {
    var a = V.p(lat, lon); if (a.v !== 2 || !onCanvas(V, a, 0)) return;
    var x = a.x - 20 - slot * 17, y = a.y - 17;
    ctx.save();
    ctx.beginPath(); ctx.arc(x, y, 8, 0, TAU); ctx.fillStyle = 'rgba(8,13,20,.9)'; ctx.fill();
    ctx.strokeStyle = kind === 'good' ? C.good : (kind === 'warn' ? C.warn : C.bad); ctx.lineWidth = 1.5; ctx.stroke();
    if (kind === 'archive') { ctx.strokeStyle = C.warn; ctx.stroke(); drawIcon(ctx, 'archive', x, y, 11, 0, { fill: '#f3e2b3' }); }
    else if (kind === 'cloud') drawIcon(ctx, 'cloud', x, y, 12, 0, { fill: '#c9d3de' });
    else mark(ctx, kind === 'bad' ? 'cross' : 'tick', x, y, 9, kind === 'good' ? C.good : (kind === 'warn' ? C.warn : C.bad));
    ctx.restore();
  }

  function drawPasses(ctx, V, sc, t, marks) {
    var ps = arr(sc.passes);
    for (var i = 0; i < ps.length; i++) {
      var p = ps[i]; if (!p || !fin(p.t) || !fin(p.lat) || !fin(p.lon)) continue;
      if (p.archive || p.kind === 'archive') { drawArchive(ctx, V, p, t, marks); continue; }
      var age = t - p.t, sat = byId(sc.satellites, p.asset), col = okColor(p.color || (sat && sat.color), C.accent);
      var kind = p.kind === 'clouded' || p.kind === 'jammed' || p.kind === 'bumped' ? p.kind : 'collect', tone = TONE[p.tone] || (kind === 'collect' ? C.good : C.bad);
      var slotKey = p.lat + ',' + p.lon;
      if (age >= EFF) { marks[slotKey] = (marks[slotKey] || 0); resultMark(ctx, V, p.lat, p.lon, kind === 'clouded' ? 'cloud' : (kind === 'jammed' ? 'bad' : (kind === 'bumped' || p.tone === 'warn' ? 'warn' : 'good')), marks[slotKey]++); continue; }
      if (age < -EFF * 0.35) continue;
      var f = (age + EFF * 0.35) / (EFF * 1.35), tp = V.p(p.lat, p.lon);
      if (tp.v !== 2) continue;
      if (kind === 'bumped') { drawBumped(ctx, V, tp, f, age); continue; }      // the vendor never flew the order: no beam, no swath
      // the satellite crosses the theatre in a fraction of a second of wall time, so the beam follows it only near the pass
      var sp0 = sat ? satPos(sat, clamp(t, p.t - 140, p.t + 140)) : null, sp = sp0 ? V.p(sp0.lat, sp0.lon, V.globe && sat ? satAlt(sat) : 0) : null;
      var al = fade(f, 0.1, 0.75), safe = p.fx === 'uplink_jam';
      if (sat) strokeGeo(ctx, V, trackSlice(sat, p.t - 400, p.t + 400), { color: col, width: 4, alt: V.globe ? satAlt(sat) : 0, far: 0.3, alpha: fade(f, 0.1, 0.8) * (safe ? 0.4 : 1), cap: 'round' });
      ctx.save();
      if (kind === 'collect' && sp0 && layerOn('footprints') && num(sat.access_km, 0) > 0) {     // the footprint it imaged from, held while the effect plays
        ctx.save(); globeClip(ctx, V); ctx.beginPath();
        if (areaPath(ctx, V, ringPts(sp0.lat, sp0.lon, sat.access_km, 72), sp0.lon)) { ctx.fillStyle = rgba(col, 0.1 * al); ctx.fill(); ctx.setLineDash(sat.commercial ? [7, 5] : []); ctx.strokeStyle = rgba(col, 0.9 * al); ctx.lineWidth = 1.6; ctx.stroke(); }
        ctx.restore();
      }
      if (sp && sp.v === 2 && !safe) {
        beam(ctx, sp.x, sp.y, tp.x, tp.y, kind === 'collect' ? 13 : 7, kind === 'collect' ? col : '#9aa7b5', al * (kind === 'collect' ? 1 : 0.6));
        ctx.globalAlpha = al; drawIcon(ctx, 'sat', sp.x, sp.y, 24, 0, { fill: col, stroke: C.ink, lw: 0.8, sar: p.sensor === 'SAR' }); ctx.globalAlpha = 1;
      }
      if (kind === 'collect') {
        var grow = smooth(Math.min(1, f * 3));
        if (!(sat && drawSwath(ctx, V, sat, p.t, p.lat, p.lon, col, al * grow))) {         // no orbit for this collector: a schematic frame
          var fw = 30 * grow;
          ctx.globalAlpha = al; ctx.save(); ctx.translate(tp.x, tp.y); ctx.rotate(-0.25);
          ctx.fillStyle = rgba(col, 0.28); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.fillRect(-fw, -fw * 0.62, fw * 2, fw * 1.24); ctx.strokeRect(-fw, -fw * 0.62, fw * 2, fw * 1.24);
          ctx.restore(); ctx.globalAlpha = 1;
        } else S.dbg.swaths++;
        pulseRings(ctx, tp.x, tp.y, f, col, 44);
        if (age > 0) mark(ctx, 'tick', tp.x, tp.y - 30, 20, tone);
        if (age > 0 && p.late) flashTag(ctx, V, tp.x, tp.y - 54, 'IMAGED \u00b7 DELIVERY LATE', C.warn, f);
        else if (age > 0) flashTag(ctx, V, tp.x, tp.y - 54, 'IMAGED', C.good, f);
      } else if (kind === 'clouded') {
        cloudAt(ctx, tp.x, tp.y - 6, f);
        if (age > 0) flashTag(ctx, V, tp.x, tp.y - 46, 'CLOUD: NO IMAGE', C.bad, f);
      } else {
        if (!safe) staticBurst(ctx, tp.x, tp.y, f, t);
        if (age > 0) { mark(ctx, 'cross', tp.x, tp.y - 30, 20, C.bad); flashTag(ctx, V, tp.x, tp.y - 54, LOSTWHY[p.fx] || 'JAMMED', C.bad, f); }
      }
      ctx.restore();
    }
  }

  function drawSortieEvents(ctx, V, sc, s, tt, marks) {
    var evs = arr(s.events), pos = sortiePos(s, tt);
    for (var i = 0; i < evs.length; i++) {
      var e = evs[i]; if (!e || !fin(e.t)) continue;
      var age = tt - e.t, has = fin(e.lat) && fin(e.lon), a = has ? V.p(e.lat, e.lon) : null, f = age / EFF, k = e.kind;
      if (k === 'shot_down' || k === 'damaged') {
        var at = sortiePos(s, e.t - 0.01) || (has ? { lat: e.lat, lon: e.lon } : null), sec = samOf(sc, s), dmg = k === 'damaged';
        if (!at) continue;
        var ap = V.p(at.lat, at.lon);
        if (age < 0 && age > -EFF * 0.7 && sec && ap.v === 2) {             // missile climbing from the SAM site to the aircraft
          var mf = 1 + age / (EFF * 0.7), sp = V.p(sec.lat, sec.lon), now = pos ? V.p(pos.lat, pos.lon) : ap;
          var mx = lerp(sp.x, now.x, mf), my = lerp(sp.y, now.y, mf), g = ctx.createLinearGradient(sp.x, sp.y, mx, my);
          g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,235,200,.95)');
          ctx.save(); ctx.strokeStyle = g; ctx.lineWidth = 2.5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(sp.x, sp.y); ctx.lineTo(mx, my); ctx.stroke();
          ctx.beginPath(); ctx.arc(mx, my, 3.5, 0, TAU); ctx.fillStyle = '#fff3c4'; ctx.fill(); ctx.strokeStyle = '#ff5252'; ctx.lineWidth = 1.5; ctx.stroke();
          ctx.restore();
          flashTag(ctx, V, sp.x, sp.y - 26, 'SAM LAUNCH', C.red, 0.3);
        }
        if (age >= 0 && age < EFF && ap.v === 2) {
          if (dmg) { hitFlash(ctx, ap.x, ap.y, f); flashTag(ctx, V, ap.x, ap.y - 40, 'HIT \u00b7 DAMAGED', C.warn, f); }
          else { explosion(ctx, ap.x, ap.y, f); flashTag(ctx, V, ap.x, ap.y - 40, 'SHOT DOWN', C.red, f); }
        }
        if (dmg && age >= EFF && has && a.v === 2) { var dk = e.lat + ',' + e.lon; marks[dk] = marks[dk] || 0; resultMark(ctx, V, e.lat, e.lon, 'bad', marks[dk]++); }
        continue;
      }
      if (k === 'intercepted') {         // earlier-rules saves only: a crewed aircraft met by fighters and turned away
        var ip = pos ? V.p(pos.lat, pos.lon) : a;
        if (ip && ip.v === 2 && age > -EFF * 0.8 && age < EFF) {
          var sm = samOf(sc, s);
          var from = Array.isArray(e.from) && fin(e.from[0]) ? V.p(e.from[0], e.from[1]) : (sm ? V.p(sm.lat, sm.lon) : { x: ip.x - 80, y: ip.y });
          var ang = Math.atan2(ip.y - from.y, ip.x - from.x), cf = smooth(clamp(1 + age / (EFF * 0.8), 0, 1)), dist = lerp(120, 26, cf);
          if (!isFinite(ang) || (Math.abs(ip.x - from.x) + Math.abs(ip.y - from.y)) < 2) ang = 0;
          for (var w = -1; w <= 1; w += 2) {
            var an = ang + w * 0.42, fx = ip.x - Math.cos(an) * dist, fy = ip.y - Math.sin(an) * dist;
            ctx.save(); ctx.strokeStyle = 'rgba(255,82,82,.5)'; ctx.setLineDash([3, 4]); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(fx - Math.cos(an) * 40, fy - Math.sin(an) * 40); ctx.lineTo(fx, fy); ctx.stroke(); ctx.restore();
            drawIcon(ctx, 'fighter', fx, fy, 20, an + Math.PI / 2, { fill: C.red, stroke: '#2a0808', lw: 1 });
          }
          if (age >= 0) flashTag(ctx, V, ip.x, ip.y - 40, 'INTERCEPTED', C.red, f);
        }
        continue;
      }
      if (k === 'landed') {
        if (age >= 0 && age < EFF && a && a.v === 2) { pulseRings(ctx, a.x, a.y, f, C.good, 30); flashTag(ctx, V, a.x, a.y - 44, s.ferry ? 'LANDED \u00b7 RE-BASED' : 'LANDED', C.good, f); }
        continue;
      }
      if (age < 0) continue;
      if (k === 'launch') {
        if (age < EFF * 0.6 && !s.launched_ahead) { var k0 = sortieKeys(s)[0], lp = k0 ? V.p(k0[1], k0[2]) : null; if (lp && lp.v === 2) { pulseRings(ctx, clamp(lp.x, 20, V.W - 20), clamp(lp.y, 20, V.H - 20), age / (EFF * 0.6), C.info, 26); S.dbg.pulses.push(str(s.asset)); } }
        continue;
      }
      if (!a || a.v !== 2) continue;
      var slotKey = e.lat + ',' + e.lon, tone = TONE[e.tone] || C.info;
      if (age >= EFF) {
        if (k === 'collect' || k === 'clouded' || k === 'failed' || k === 'denied') { marks[slotKey] = marks[slotKey] || 0; resultMark(ctx, V, e.lat, e.lon, k === 'collect' ? (e.tone === 'warn' ? 'warn' : 'good') : (k === 'clouded' ? 'cloud' : 'bad'), marks[slotKey]++); }
        continue;
      }
      if (k === 'collect') {
        var cp = pos ? V.p(pos.lat, pos.lon) : null;
        if (cp && cp.v === 2) { ctx.save(); beam(ctx, cp.x, cp.y, a.x, a.y, 12, C.good, fade(f, 0.1, 0.7)); ctx.restore(); }
        pulseRings(ctx, a.x, a.y, f, C.good, 40);
        mark(ctx, 'tick', a.x, a.y - 30, 20, tone); flashTag(ctx, V, a.x, a.y - 54, 'COLLECTED' + (e.sensor ? ' \u00b7 ' + e.sensor : ''), tone, f);
      } else if (k === 'denied') {
        pulseRings(ctx, a.x, a.y, f, C.red, 36); drawIcon(ctx, 'noentry', a.x, a.y - 28, 22, 0, { fill: C.red });
        flashTag(ctx, V, a.x, a.y - 54, 'DENIED', C.red, f);
      } else if (k === 'clouded') { cloudAt(ctx, a.x, a.y - 6, f); flashTag(ctx, V, a.x, a.y - 46, 'CLOUD: NO IMAGE', C.bad, f); }
      else if (k === 'failed') { mark(ctx, 'cross', a.x, a.y - 28, 20, C.bad); flashTag(ctx, V, a.x, a.y - 52, 'FAILED', C.bad, f); }
      else pulseRings(ctx, a.x, a.y, f, tone, 30);
    }
  }
  function drawSortie(ctx, V, sc, s, tt, marks) {
    var keys = sortieKeys(s); if (!keys.length) return;
    var pos = sortiePos(s, tt), g = goneAt(s), i, hurt = isDamaged(s) && tt >= s.damaged_after, ferry = !!s.ferry;
    var rc = ferry ? '#8fd3ff' : (hurt ? '#f0b429' : '#dfeeff');
    if (ferry && tt < sortieEnd(s)) {                   // a re-basing flight shows where it is going
      var plan = [];
      for (i = 1; i < keys.length; i++) plan = plan.concat(linePts(keys[i - 1][1], keys[i - 1][2], keys[i][1], keys[i][2], 12));
      strokeGeo(ctx, V, plan, { color: rc, width: 1.2, alpha: 0.5, dash: [2, 6] });
    }
    var ahead = !!s.launched_ahead && keys[0][0] < 0;   // it left before the turn opened: the leg flown before t = 0 is only a faint trail
    if (ahead && (pos || g !== null)) drawAheadTrail(ctx, V, s, keys, rc, tt);
    if (tt >= keys[0][0] && !(ahead && tt <= 0)) {
      var flown = [], p00 = ahead ? sortiePos(s, 0) : null;   // the path flown so far (this turn)
      if (p00) flown.push([p00.lat, p00.lon]);
      for (i = 0; i < keys.length && keys[i][0] <= tt; i++) if (!ahead || keys[i][0] > 0) flown.push([keys[i][1], keys[i][2]]);
      if (pos && !pos.orbiting) flown.push([pos.lat, pos.lon]);
      var dense = [];
      for (i = 1; i < flown.length; i++) dense = dense.concat(linePts(flown[i - 1][0], flown[i - 1][1], flown[i][0], flown[i][1], 12));
      strokeGeo(ctx, V, dense, { color: rc, width: ferry ? 2 : 1.6, alpha: pos ? 0.75 : 0.3, dash: ferry ? [10, 4, 2, 4] : [6, 4] });
      var o = sortieOrbit(s);
      if (o && tt >= o.t0 && (pos || g !== null)) strokeGeo(ctx, V, ringPts(o.lat, o.lon, Math.max(1, num(o.r_km, 30)), 28), { color: '#dfeeff', width: 1, alpha: pos ? 0.6 : 0.25 });
    }
    if (!(ahead && tt < 0)) drawSortieEvents(ctx, V, sc, s, tt, marks);
    if (g !== null && tt >= g) { var w = sortiePos(s, g - 0.01) || { lat: keys[keys.length - 1][1], lon: keys[keys.length - 1][2] }; if (tt >= g + EFF * 0.5) drawWreck(ctx, V, w.lat, w.lon, s.asset, false); return; }
    if (!pos) return;
    var a = V.p(pos.lat, pos.lon); if (a.v !== 2) return;
    var nm = acIcon(s.icon), sz = (V.globe && V.R < 420 ? 22 : 32) * (AC_SIZE[nm] || 1);
    a.x = clamp(a.x, 16, V.W - 16); a.y = clamp(a.y, 16, V.H - 16);
    if (hurt) smokeTrail(ctx, V, s, tt);
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.8)'; ctx.shadowBlur = 6;
    drawIcon(ctx, nm, a.x, a.y, sz, acHeading(V, s, tt), { fill: hurt ? '#f0b429' : (ferry ? '#bfe6ff' : '#ffffff'), stroke: C.ink, lw: 1 });
    ctx.restore();
    var h2 = sz * 0.5 + 4, txt = str(s.asset) + (hurt ? ' \u00b7 DAMAGED' : (ferry ? ' \u00b7 RE-BASING' : ''));
    if (under(V, a.x, a.y)) return;                     // hidden under an inset map
    freeLabel(ctx, txt, [[a.x + h2, a.y + sz * 0.42], [a.x - h2, a.y + sz * 0.42, 'right'], [a.x + h2, a.y - sz * 0.42], [a.x - h2, a.y - sz * 0.42, 'right'], [a.x, a.y + h2 + 8, 'center'], [a.x, a.y - h2 - 8, 'center'], [a.x + h2 + 30, a.y + sz], [a.x - h2 - 30, a.y - sz, 'right']], { size: 10, bold: true, color: hurt ? '#ffd27a' : (ferry ? '#bfe6ff' : '#ffffff'), anchor: { x: a.x, y: a.y, r: sz * 0.42 } });
    addHit(a.x, a.y, sz * 0.55, 'sortie', s, { damaged: hurt, ferry: ferry });
    S.dbg.air.push({ asset: s.asset, x: a.x, y: a.y, lat: pos.lat, lon: pos.lon, ahead: ahead, damaged: hurt, carried: sc !== scene() ? (tt < 0 ? 'next' : 'prev') : '' });
  }
  function drawReplay(ctx, V, sc, t) {
    var T = turnSeconds(), all = turns(), marks = {}, i, j, s;
    for (i = 0; i < S.ti; i++) {                       // wrecks from earlier turns persist
      var so = arr((all[i] || {}).sorties);
      for (j = 0; j < so.length; j++) { s = so[j]; var g = goneAt(s); if (s && g !== null) { var w = sortiePos(s, g - 0.01); if (w) drawWreck(ctx, V, w.lat, w.lon, s.asset, true); } }
    }
    drawSatFx(ctx, V, sc, t);
    drawPasses(ctx, V, sc, t, marks);
    var prev = S.ti > 0 ? arr((all[S.ti - 1] || {}).sorties) : [];
    var cur = arr(sc.sorties), up = {};
    for (j = 0; j < cur.length; j++) if (cur[j] && sortiePos(cur[j], t)) up[cur[j].asset] = cur[j].launched_ahead ? 2 : 1;
    for (j = 0; j < prev.length; j++) { s = prev[j]; if (s && up[s.asset] !== 2 && goneAt(s) === null && sortieEnd(s) > T + t) { up[s.asset] = up[s.asset] || 1; drawSortie(ctx, V, all[S.ti - 1], s, T + t, marks); } }   // still flying home from last turn
    var next = arr((all[S.ti + 1] || {}).sorties);
    for (j = 0; j < next.length; j++) { s = next[j]; if (s && s.launched_ahead && !up[s.asset] && sortiePos(s, t - T)) drawSortie(ctx, V, all[S.ti + 1], s, t - T, marks); }   // already on its way out for the next turn
    for (j = 0; j < cur.length; j++) if (cur[j]) drawSortie(ctx, V, sc, cur[j], t, marks);
  }

  /* ---------- REPLAY: interference with satellites, archive images, bumped orders ---------- */
  var SATFX = { dazzle: 1, jam: 1, uplink_jam: 1, downlink_jam: 1, camouflage: 1 };
  function netting(ctx, x, y, r, al) {                     // camouflage: netting and smoke over the target
    ctx.save(); ctx.globalAlpha = al;
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = 'rgba(86,104,58,.5)'; ctx.fill();
    ctx.save(); ctx.clip(); ctx.beginPath();
    for (var d = -2 * r; d <= 2 * r; d += 6) { ctx.moveTo(x + d - r, y + r); ctx.lineTo(x + d + r, y - r); ctx.moveTo(x + d - r, y - r); ctx.lineTo(x + d + r, y + r); }
    ctx.strokeStyle = 'rgba(190,214,140,.85)'; ctx.lineWidth = 1; ctx.setLineDash([]); ctx.stroke(); ctx.restore();
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.setLineDash([4, 3]); ctx.strokeStyle = '#c5e1a5'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.restore();
  }
  function flare(ctx, x, y, r, al) {                       // a dazzled sensor
    ctx.save();
    var g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(255,255,255,' + al + ')'); g.addColorStop(0.3, 'rgba(255,200,140,' + 0.8 * al + ')'); g.addColorStop(1, 'rgba(255,122,26,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(235,255,235,' + al + ')'; ctx.lineWidth = 1.4; ctx.setLineDash([]); ctx.beginPath();
    for (var i = 0; i < 8; i++) { var an = i * TAU / 8, r1 = r * (i % 2 ? 0.75 : 1.25); ctx.moveTo(x + Math.cos(an) * r * 0.3, y + Math.sin(an) * r * 0.3); ctx.lineTo(x + Math.cos(an) * r1, y + Math.sin(an) * r1); }
    ctx.stroke(); ctx.restore();
  }
  function noiseArcs(ctx, x, y, ang, t, n, r0, step) {     // red noise radiating in one direction
    ctx.save(); ctx.setLineDash([]); ctx.lineCap = 'round';
    for (var i = 0; i < n; i++) {
      var ff = ((t / 160) + i / n) % 1, rr = r0 + step * n * ff;
      ctx.strokeStyle = rgba(C.red, 0.95 - 0.8 * ff); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, rr, ang - 0.55, ang + 0.55); ctx.stroke();
    }
    ctx.restore();
  }
  function drawSatFx(ctx, V, sc, t) {
    var list = arr(sc.fx);
    for (var i = 0; i < list.length; i++) {
      var x = list[i]; if (!x || !SATFX[x.kind] || !fin(x.t0)) continue;
      var t1 = fin(x.t1) ? x.t1 : x.t0 + 480, on = t >= x.t0 && t <= t1, linger = !on && t > t1 && t < t1 + EFF;
      if (on) S.dbg.fx.push(str(x.kind));
      if (!on && !linger) continue;
      var k = x.kind, has = fin(x.lat) && fin(x.lon), gp = has ? V.p(x.lat, x.lon) : null, gv = !!gp && gp.v === 2 && onCanvas(V, gp, 20);
      var sat = byId(sc.satellites, x.sat), sp0 = sat ? satPos(sat, clamp(t, x.t0, t1)) : null, sp = sp0 ? V.p(sp0.lat, sp0.lon, V.globe ? satAlt(sat) : 0) : null;
      var sv = !!sp && sp.v === 2 && onCanvas(V, sp, 30), al = on ? 1 : 0.55 * (1 - (t - t1) / EFF), ang = -Math.PI / 2, txt = str(x.label || k.replace('_', ' '));
      var jx = gv ? gp.x - 30 : 0, jy = gv ? gp.y + 2 : 0;                 // a jammer stands beside the target, clear of its icon and name
      if (gv && sp && sp.v !== 0) ang = Math.atan2(sp.y - jy, sp.x - jx);
      ctx.save(); ctx.globalAlpha = al; ctx.lineCap = 'round';
      if (on && k === 'dazzle' && gv) {                    // laser from the ground up to the satellite, flare on its sensor
        var ex = sv ? sp.x : gp.x + Math.cos(ang) * 90, ey = sv ? sp.y : gp.y + Math.sin(ang) * 90, g = ctx.createLinearGradient(gp.x, gp.y, ex, ey);
        g.addColorStop(0, 'rgba(255,122,26,.95)'); g.addColorStop(1, sv ? 'rgba(255,224,178,.95)' : 'rgba(255,122,26,0)');
        ctx.strokeStyle = 'rgba(255,110,20,.25)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(gp.x, gp.y); ctx.lineTo(ex, ey); ctx.stroke();
        ctx.strokeStyle = g; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(gp.x, gp.y); ctx.lineTo(ex, ey); ctx.stroke();
        disc(ctx, gp.x, gp.y, 4, '#ff7a1a', C.ink, 1);
        if (sv) flare(ctx, sp.x, sp.y, 22 + 4 * Math.sin(t / 40), 0.95);
      } else if (on && k === 'jam' && gv) {                // radar jammer: noise thrown up at the satellite
        glyph(ctx, 'jammer', jx, jy, 13, C.red); noiseArcs(ctx, jx, jy, ang, t, 4, 10, 9);
        if (sv) { ctx.strokeStyle = rgba(C.red, 0.7); ctx.lineWidth = 1.3; ctx.beginPath(); zigzag(ctx, jx + Math.cos(ang) * 46, jy + Math.sin(ang) * 46, sp.x, sp.y, 4, Math.max(6, Math.round(Math.sqrt((sp.x - jx) * (sp.x - jx) + (sp.y - jy) * (sp.y - jy)) / 9))); ctx.stroke(); staticBurst(ctx, sp.x, sp.y, 0.4, t); }
      } else if (on && k === 'uplink_jam') {               // command link jammed: the satellite drops into safe mode
        if (gv) { glyph(ctx, 'jammer', jx, jy, 13, C.red); noiseArcs(ctx, jx, jy, ang, t, 3, 9, 8); }
        if (sv) {
          disc(ctx, sp.x + 17, sp.y - 15, 9, 'rgba(60,8,8,.96)', C.red, 1.4); glyph(ctx, 'brokenlink', sp.x + 17, sp.y - 15, 12, '#ffb3b3');
          freeLabel(ctx, 'SAFE MODE', [[sp.x + 29, sp.y - 15, 'left'], [sp.x - 22, sp.y - 15, 'right'], [sp.x, sp.y + 30, 'center']], { size: 10, bold: true, color: '#ff9c9c' });
        }
      } else if (on && k === 'downlink_jam') {             // noise at the ground station, the downlink broken
        if (gv) { staticBurst(ctx, gp.x, gp.y, 0.4, t); noiseArcs(ctx, gp.x, gp.y, ang, t, 3, 12, 8); }
        if (gv && sv) {
          var mx = (gp.x + sp.x) / 2, my = (gp.y + sp.y) / 2, u = 0.44;
          ctx.strokeStyle = rgba(C.red, 0.9); ctx.lineWidth = 1.8; ctx.setLineDash([6, 5]); ctx.beginPath();
          ctx.moveTo(sp.x, sp.y); ctx.lineTo(lerp(sp.x, gp.x, u), lerp(sp.y, gp.y, u)); ctx.moveTo(lerp(sp.x, gp.x, 1 - u), lerp(sp.y, gp.y, 1 - u)); ctx.lineTo(gp.x, gp.y); ctx.stroke(); ctx.setLineDash([]);
          mark(ctx, 'cross', mx, my, 12, C.red);
        }
      } else if (k === 'camouflage' && gv) netting(ctx, gp.x + 8, gp.y - 3, 17, al * (on ? 1 : 0.8));
      ctx.restore();
      if (!gv) continue;
      ctx.save(); ctx.globalAlpha = al;
      freeLabel(ctx, txt, [[gp.x, gp.y + 40, 'center'], [gp.x - 40, gp.y + 2, 'right'], [gp.x, gp.y - 44, 'center'], [gp.x, gp.y + 56, 'center']], { size: 10, bold: true, color: k === 'camouflage' ? '#d7ecb0' : '#ff9c9c' });
      ctx.restore();
      if (on) addHit(k === 'camouflage' || k === 'dazzle' || k === 'downlink_jam' ? gp.x : jx, k === 'camouflage' || k === 'dazzle' || k === 'downlink_jam' ? gp.y : jy, 12, 'sfx', x);
    }
  }
  var LOSTWHY = { dazzle: 'DAZZLED: NO IMAGE', jam: 'JAMMED: NO IMAGE', uplink_jam: 'PASS LOST \u00b7 UPLINK JAMMED', downlink_jam: 'IMAGE LOST \u00b7 DOWNLINK JAMMED' };
  // An off-the-shelf archive image: a photo appears at the target early in the turn. It is not tied to any satellite.
  function drawArchive(ctx, V, p, t, marks) {
    var age = t - p.t; if (age < 0) return;
    var tp = V.p(p.lat, p.lon), ok = str(p.result) !== 'FAILED', key = p.lat + ',' + p.lon;
    S.dbg.archive.push({ sector: p.sector, pir: p.pir, ok: ok });
    if (tp.v !== 2 || !onCanvas(V, tp, 10)) return;
    if (age >= EFF) { marks[key] = marks[key] || 0; resultMark(ctx, V, p.lat, p.lon, ok ? 'archive' : 'cloud', marks[key]++); return; }
    var f = age / EFF, sc = 0.4 + 0.6 * smooth(Math.min(1, f * 4)), y = tp.y - 34;
    ctx.save(); ctx.globalAlpha = fade(f, 0.08, 0.8);
    disc(ctx, tp.x, y, 19 * sc, 'rgba(8,13,20,.9)', ok ? C.warn : C.bad, 1.5);
    drawIcon(ctx, 'archive', tp.x, y, 24 * sc, 0, { fill: ok ? '#f3e2b3' : '#aab4c0' });
    if (!ok) drawIcon(ctx, 'cloud', tp.x + 6, y + 5, 22 * sc, 0, { fill: '#c9d3de' });
    ctx.restore();
    flashTag(ctx, V, tp.x, y - 32, ok ? 'ARCHIVE IMAGE' : 'ARCHIVE IMAGE: CLOUD-COVERED', ok ? C.warn : C.bad, f);
  }
  function drawBumped(ctx, V, tp, f, age) {                // the vendor gave the slot to another customer
    ctx.save(); ctx.globalAlpha = fade(f, 0.1, 0.8);
    disc(ctx, tp.x, tp.y - 30, 15, 'rgba(8,13,20,.9)', C.warn, 1.5);
    drawIcon(ctx, 'sat', tp.x, tp.y - 30, 20, 0, { fill: '#aab4c0', stroke: C.ink, lw: 0.6, panel: '#3a424d' });
    mark(ctx, 'cross', tp.x, tp.y - 30, 17, C.warn);
    ctx.restore();
    if (age > 0) flashTag(ctx, V, tp.x, tp.y - 60, 'ORDER PRE-EMPTED', C.warn, f);
  }
  // smoke behind a damaged aircraft: puffs left along the path it has flown since the hit (a pure function of time)
  function smokeTrail(ctx, V, s, tt) {
    var d0 = s.damaged_after;
    ctx.save();
    for (var k = 1; k <= 9; k++) {
      var tk = tt - k * 110; if (tk < d0) break;
      var p = sortiePos(s, tk); if (!p) continue;
      var a = V.p(p.lat, p.lon); if (a.v !== 2) continue;
      var jx = Math.sin(Math.floor(tk / 110) * 12.9898) * 2.5, jy = Math.cos(Math.floor(tk / 110) * 78.233) * 2.5;
      ctx.beginPath(); ctx.arc(a.x + jx, a.y + jy, 2.5 + k * 0.9, 0, TAU); ctx.fillStyle = 'rgba(150,150,150,' + (0.5 * (1 - k / 10)).toFixed(3) + ')'; ctx.fill();
    }
    ctx.restore();
  }
  function hitFlash(ctx, x, y, f) {                        // an aircraft is hit but survives: smaller than a shoot-down
    ctx.save();
    var r = 5 + 15 * smooth(f), al = 1 - f, g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(255,255,220,' + al + ')'); g.addColorStop(0.5, 'rgba(255,170,40,' + al * 0.8 + ')'); g.addColorStop(1, 'rgba(255,120,20,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    ctx.restore();
  }

  /* ---------- frame ---------- */
  function baseLayer(V) {
    var v = V.globe ? S.gl : S.th, key = [S.proj, S.W, S.H, S.dpr, v.zoom, v.lat, v.lon].join('|');
    if (!S.baseCv) S.baseCv = document.createElement('canvas');
    var bc = S.baseCv;
    if (S.baseKey !== key) {
      if (bc.width !== S.cv.width || bc.height !== S.cv.height) { bc.width = S.cv.width; bc.height = S.cv.height; }
      var bx = bc.getContext('2d'); if (!bx) return null;
      bx.setTransform(S.dpr, 0, 0, S.dpr, 0, 0);
      drawBase(bx, V);
      S.baseKey = key;
    }
    return bc;
  }
  function draw() {
    if (!S || !S.cv || !S.W || !S.H) return;
    var ctx = S.ctx || (S.ctx = S.cv.getContext('2d'));
    if (!ctx) return;
    var V = makeView(), sc = scene(), t = S.t, i;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    var bc = baseLayer(V);
    if (bc) ctx.drawImage(bc, 0, 0); else ctx.clearRect(0, 0, S.cv.width, S.cv.height);
    ctx.setTransform(S.dpr, 0, 0, S.dpr, 0, 0);
    S.hits = [];
    S.lbl = [];
    // fixed furniture (banner, scale bar, hint, DOM badges) is registered first so that moving labels keep clear of it
    var ch = { fsz: S.W < 820 ? 9 : 10, hint: S.W < 620 ? 'Drag to rotate \u00b7 scroll to zoom' : 'Drag to rotate \u00b7 scroll to zoom \u00b7 orbits drawn at true relative altitude' };
    ch.lw = S.P.label ? Math.min(S.W - 12, textW(ctx, str(S.P.label), ch.fsz, false) + 12) : 0;
    S.blk = [{ x: 0, y: S.H - 46, w: 190, h: 46 }];
    if (ch.lw) S.blk.push({ x: 6, y: 4, w: ch.lw, h: 21 });
    if (S.mode === 'replay' && S.done && S.sumRect) S.blk.push(S.sumRect);
    if (V.globe) S.blk.push({ x: S.W - 12 - textW(ctx, ch.hint, 10, false), y: S.H - 20, w: textW(ctx, ch.hint, 10, false) + 12, h: 18 });
    var ins0 = insetList(V), mwC = ins0.length ? Math.max(120, Math.round(ins0[0].x - 14)) + 'px' : '';      // the COMMS DOWN badges stop short of the inset map
    if (S.dom.comms.style.maxWidth !== mwC) S.dom.comms.style.maxWidth = mwC;
    var kids = S.dom.comms.children;
    if (kids.length) { var cr = S.cv.getBoundingClientRect(); for (i = 0; i < kids.length; i++) { var kr = kids[i].getBoundingClientRect(); S.blk.push({ x: kr.left - cr.left, y: kr.top - cr.top, w: kr.width, h: kr.height }); } }
    var hi = {};
    if (S.mode === 'plan') {
      arr(sc.options).forEach(function (o) { if (o && o.kind === 'sat' && (isSelected(o) || (S.hover && S.hover.ref === o))) hi[o.asset] = 1; });
    } else arr(sc.passes).forEach(function (p) { if (p && !p.archive) hi[p.asset] = 1; });
    S.dbg = { threats: [], mods: [], fp: 0, fpVis: 0, swaths: 0, fx: [], linksDown: [], reports: [], feats: [], parked: [], archive: [], net: { links: [] }, insets: [], far: [], trails: [], air: [], dimmed: [], focus: [], pulses: [], leaders: [] };
    S.netGeo = null; S.insLinks = []; S.insFx = []; S.focusTags = []; S.focusPills = []; S.dimOpt = false; S.inInset = false;
    var cpr = commsPanelRect(V); if (cpr) S.blk.push({ x: cpr.x, y: cpr.y, w: cpr.w, h: cpr.h });
    S.insNow = insetList(V);
    S.insNow.forEach(function (I) { S.blk.push(I.blk); });        // the inset maps are fixed furniture: labels keep clear of them
    S.parkR = [];
    S.parkR = parkRows(ctx, V, sc, S.mode === 'replay' ? airborneNow(sc, t) : { st: {}, at: {} });
    S.parkR.forEach(function (r) { S.blk.push(r); });
    commsBlockers(V, sc);
    if (S.mode === 'plan') ensureLayout(V).forEach(function (tr) { S.blk.push({ x: tr.x, y: tr.y, w: tr.w, h: tr.h, text: 1 }); });   // moving labels and route labels keep clear of the option trays
    drawWeather(ctx, V, sc, t);               // the cloud field lies on the sea and land, under every symbol
    drawFootprints(ctx, V, sc, t, hi);        // under everything else: four overlapping discs must not hide the map
    S.threatTags = [];
    drawThreats(ctx, V, sc);                  // v12: mainland air defences and anti-satellite sites, their reach
    drawDefences(ctx, V, sc);
    drawModifiers(ctx, V, sc, t);             // White Cell weather and threat events under the sector pins
    reserveBases(V, sc);
    drawSectors(ctx, V, sc, S.playing ? (S.wall / 1000) % 1000 : 0, t);
    drawBases(ctx, V, sc, t);                 // fixed names first; the moving satellite labels then steer around them
    drawFocusTags(ctx);
    drawComms(ctx, V, sc, t);
    drawModifierTags(ctx);
    drawThreatTags(ctx);
    drawWeatherTags(ctx);
    drawGeoNames(ctx, V, sc);
    drawSatellites(ctx, V, sc, t, hi);
    if (S.mode === 'plan') { drawPlan(ctx, V); drawFocusPills(ctx); drawTutorial(ctx, V); } else drawReplay(ctx, V, sc, t);
    drawInsets(ctx, V, sc);                   // on top of the main map; a report then travels on into the inset
    if (S.mode !== 'plan') drawReports(ctx, V, sc, t);
    drawCommsPanel(ctx, V, sc, t);                // the reporting path as a status board (when the routes layer is off)
    drawScale(ctx, V);
    var lab = str(S.P.label);
    if (lab) {
      ctx.fillStyle = 'rgba(8,13,20,.72)'; roundRect(ctx, 6, 6, ch.lw, 17, 4); ctx.fill();
      ctx.save(); ctx.beginPath(); ctx.rect(6, 6, ch.lw - 4, 17); ctx.clip();
      label(ctx, lab, 12, 15, { size: ch.fsz, color: '#8fd18f', halo: false, track: false }); ctx.restore();
    }
    if (V.globe) label(ctx, ch.hint, S.W - 10, S.H - 12, { size: 10, color: C.dim, align: 'right', track: false });
    if (S.mode === 'plan' && S.P.locked) label(ctx, 'PLAN LOCKED (read-only)', S.W / 2, 38, { size: 12, bold: true, color: C.risk, align: 'center' });
    S.drawn = (S.drawn || 0) + 1;
    if (S.mode === 'replay' && S.done) {      // place the end card, then draw once more so that movable labels step out from under it
      var was = S.sumRect, r = placeSummary();
      S.sumRect = r;
      if (r && !S.sumPass && !(was && was.x === r.x && was.y === r.y && was.w === r.w && was.h === r.h)) { S.sumPass = 1; draw(); S.sumPass = 0; }
    } else S.sumRect = null;
  }

  // The end-of-turn card goes wherever it hides the least map text; when the full-width card cannot fit, narrower shapes are tried.
  function placeSummary() {
    var e = S.dom.sum; if (e.hidden) return null;
    var m = 10, best = null, bc = 1e12, i, k, wi, widths = [S.W - 24, 440, 330, 250, 210], tried = {};
    var text = S.lbl.concat(S.blk.filter(function (b) { return b !== S.sumRect; })), icons = S.hits;
    for (wi = 0; wi < widths.length && bc > 0.5; wi++) {
      e.style.maxWidth = Math.max(160, Math.min(S.W - 24, widths[wi])) + 'px';
      var w = e.offsetWidth, h = e.offsetHeight;
      if (tried[w + 'x' + h] || h > S.H - 60) continue;
      tried[w + 'x' + h] = 1;
      var cands = [[(S.W - w) / 2, S.H - h - 30]];           // bottom-centre first, then a grid from the bottom up
      for (var y = S.H - h - m; y >= 30; y -= 14) for (var x = S.W - w - m; x >= m - 13; x -= 26) cands.push([Math.max(m, x), y]);
      for (i = 0; i < cands.length && bc > 0.5; i++) {
        var r = { x: cands[i][0] - 4, y: cands[i][1] - 4, w: w + 8, h: h + 8 }, cost = wi * 0.2 + i * 0.0001;
        for (k = 0; k < text.length; k++) cost += overlap(r, text[k]) * 4;
        for (k = 0; k < icons.length; k++) cost += overlap(r, { x: icons[k].x - icons[k].r, y: icons[k].y - icons[k].r, w: 2 * icons[k].r, h: 2 * icons[k].r });
        if (cost < bc) { bc = cost; best = { x: r.x + 4, y: r.y + 4, w: w, h: h, mw: e.style.maxWidth }; }
      }
    }
    if (!best) return null;
    e.style.maxWidth = best.mw; e.style.left = Math.round(best.x) + 'px'; e.style.top = Math.round(best.y) + 'px';
    return { x: Math.round(best.x) - 3, y: Math.round(best.y) - 3, w: best.w + 6, h: best.h + 6 };
  }

  /* ---------- tooltip (its content is built in 07b_tips.js) ---------- */
  function showTip(h, x, y) {
    var tt = S.dom.tip;
    if (!h) { if (!tt.hidden) tt.hidden = true; S.tipFor = null; return; }
    if (S.tipFor !== h.ref || S.tipSel !== (h.type === 'option' ? isSelected(h.ref) : null)) {
      tt.textContent = ''; tt.appendChild(buildTip(h)); S.tipFor = h.ref; S.tipSel = h.type === 'option' ? isSelected(h.ref) : null;
    }
    tt.hidden = false;
    var w = Math.min(310, S.W - 16); tt.style.width = w + 'px';
    var th = tt.offsetHeight, left = x + 18, top = y + 18;
    if (left + w > S.W - 6) left = x - w - 18;
    if (left < 6) left = clamp(x - w / 2, 6, S.W - w - 6);
    if (top + th > S.H - 6) top = y - th - 18;
    if (top < 6) top = 6;
    tt.style.left = left + 'px'; tt.style.top = top + 'px';
  }
  function hitAt(x, y) {
    var best = null, bd = 1e9, prio = { option: 0, sortie: 1, report: 1, sfx: 2, cfx: 2, sat: 3, aircraft: 3, feature: 4, wreck: 4, node: 4, base: 5, link: 6, sector: 7, inset: 8 };
    for (var i = S.hits.length - 1; i >= 0; i--) {
      var h = S.hits[i], d = Math.sqrt((h.x - x) * (h.x - x) + (h.y - y) * (h.y - y));
      if (d > h.r) continue;
      var sc = (prio[h.type] || 0) * 1000 + d;
      if (sc < bd) { bd = sc; best = h; }
    }
    return best;
  }


  /* ---------- tooltip content ---------- */
  function tipRow(box, cls, text) { if (str(text) !== '') box.appendChild(el('div', cls, null, text)); }
  function pct(v) { return Math.round(num(v, 0) * 100) + '%'; }
  var AC_WORD = { ready: 'Ready', turnaround: 'Standing down', repair: 'In repair', relocating: 'Re-basing', moved: 'Re-based here this turn', lost: 'LOST' };
  function acStatusText(a, st) {
    st = st || str(a.status || 'ready');
    var w = st === str(a.status) && a.status_text ? str(a.status_text) : (AC_WORD[st] || st);
    return w.charAt(0).toUpperCase() + w.slice(1) + (st !== 'lost' && st !== 'ready' && st !== 'moved' && fin(a.ready_turn) ? ', ready turn ' + a.ready_turn : '');
  }
  function tipOption(box, r) {
    // v11 layout: name, sensor, image quality against the requirement, what it can do, risk, arrival
    var P = S.P, sec = byId(P.sectors, r.sector), st = optStatus(r), sel = isSelected(r), arch = r.kind === 'archive';
    var name = str(r.asset_type || r.label || r.asset).replace(/\s*\((national tasking|commercial order)\)\s*/i, '');
    tipRow(box, 'tm-tt-h', '[' + str(r.n) + '] ' + name + (r.asset && name.indexOf(str(r.asset)) < 0 && !arch ? ' \u00b7 ' + str(r.asset) : ''));
    tipRow(box, 'tm-tt-n', 'For ' + str(r.pir) + (sec ? ', sector ' + str(sec.id) + ' ' + str(sec.name) : '') + (r.kind === 'sat' && r.label ? ' \u00b7 pass ' + str(r.label).split(' \u00b7 ')[1] : '') + (r.commercial && !arch ? ' \u00b7 commercial order' : (r.national ? ' \u00b7 national' : '')));
    tipRow(box, 'tm-tt-r', 'Sensor: ' + str(r.sensor_name || r.sensor) + (r.close_look ? ' \u00b7 close look below the cloud' : ''));
    var meetsRes = r.match ? (r.match === 'green' || r.match === 'yellow' || (r.sensor === 'EO' && r.can && r.match !== 'red')) : r.identifies;
    if (r.res_text) tipRow(box, 'tm-tt-r tm-q' + (r.sensor === 'EO' ? (meetsRes || r.match === 'grey' ? '' : ' tm-bad') : ''),
      'Image quality: ' + (r.sensor === 'EO' ? '' : 'radar, ') + str(r.res_text) + (r.need_text ? ' (' + str(r.pir) + ' needs ' + str(r.need_text) + ')' : ''));
    if (r.level !== undefined || typeof r.identifies === 'boolean') {
      var can = r.can, lvl = str(r.level || 'identify');
      tipRow(box, 'tm-tt-r ' + (can && (r.match === 'green' || r.match === 'yellow') ? 'tm-good' : (can ? '' : 'tm-dimr')),
        can ? 'This asset can ' + can + (can !== lvl && r.match === 'red' ? ' (' + str(r.pir) + ' needs ' + lvl + ')' : '')
          : (r.level !== undefined ? 'This asset cannot ' + lvl + ': ' + (r.sensor === 'EO' ? 'too coarse' : 'radar shows size, shape and movement only')
            : (r.identifies ? 'This asset can identify' : 'This asset cannot identify')));
    }
    var rk = r.risk && r.risk !== 'no weather or engagement risk' ? str(r.risk) : 'none';
    tipRow(box, 'tm-tt-r ' + (rk === 'none' ? 'tm-dimr' : 'tm-warn'), 'Risk: ' + rk + (arch ? ' \u00b7 a period-old catalogue image' : ''));
    if (fin(r.arrives)) tipRow(box, 'tm-tt-r' + (fin(r.due) && r.arrives > r.due ? ' tm-bad' : ''), 'Imagery arrives turn ' + r.arrives + (fin(r.due) ? ' (required by turn ' + r.due + ')' : ''));
    if (r.match === 'red' && r.match_why) tipRow(box, 'tm-tt-a tm-bad', 'CANNOT MEET ' + str(r.pir) + ': ' + str(r.match_why));
    if (st === 'no') tipRow(box, 'tm-tt-a tm-bad', 'UNAVAILABLE: ' + str(r.reason || 'not available this turn'));
    else if (r.taken && !sel) tipRow(box, 'tm-tt-a tm-dimr', 'IN USE: ' + str(r.taken_reason || 'this asset is already in your plan'));
    else if (P.locked) tipRow(box, 'tm-tt-a', sel ? 'IN YOUR PLAN (locked)' : 'Plan is locked');
    else if (sel) tipRow(box, 'tm-tt-a tm-good', 'IN YOUR PLAN, click to remove');
    else tipRow(box, 'tm-tt-a', 'Click to add to your plan');
  }
  function buildTip(h) {
    var box = document.createElement('div'), r = h.ref || {}, sc = scene(), x = h.extra || {};
    if (h.type === 'option') tipOption(box, r);
    else if (h.type === 'sector') {
      tipRow(box, 'tm-tt-h', 'Sector ' + str(r.id) + ' \u00b7 ' + str(r.name));
      if (r.denied) tipRow(box, 'tm-tt-a tm-bad', 'AIRSPACE DENIED to aircraft this turn');
      if (r.a2ad) tipRow(box, 'tm-tt-r', 'Inside enemy air defences' + (num(r.ring_km, 0) ? ' (' + r.ring_km + ' km ring)' : ''));
      tipRow(box, 'tm-tt-n', r.threat);
      arr(r.pirs).forEach(function (p) { if (p) tipRow(box, 'tm-tt-r' + (p.due ? ' tm-warn' : ''), str(p.id) + (fin(p.deadline) ? ' \u00b7 due turn ' + p.deadline : '') + (p.due ? ' (THIS turn)' : '') + (p.open === false ? ' \u00b7 closed' : '')); });
    } else if (h.type === 'feature') {
      var fv = featView(r, S.t), F = FEAT[fv.state];
      tipRow(box, 'tm-tt-h', fv.label); tipRow(box, 'tm-tt-r ' + F.cls, F.word); tipRow(box, 'tm-tt-r', r.pir ? 'Requirement ' + r.pir : '');
    } else if (h.type === 'base') {
      tipRow(box, 'tm-tt-h', str(r.name || r.id)); tipRow(box, 'tm-tt-n', r.desc);
      if (arr(r.reach).length) tipRow(box, 'tm-tt-r', 'Reapers from here reach sector' + (r.reach.length > 1 ? 's ' : ' ') + r.reach.join(', '));
      arr(r.aircraft).forEach(function (a) { if (a) tipRow(box, 'tm-tt-r' + (a.status === 'lost' ? ' tm-bad' : (a.status === 'repair' ? ' tm-warn' : (a.status && a.status !== 'ready' ? ' tm-dimr' : ''))), str(a.id) + ' ' + str(a.type) + ': ' + acStatusText(a)); });
    } else if (h.type === 'aircraft') {
      var st = str(x.status || r.status || 'ready');
      tipRow(box, 'tm-tt-h', str(r.id) + ' \u00b7 ' + str(r.type));
      tipRow(box, 'tm-tt-r' + (st === 'lost' ? ' tm-bad' : (st === 'repair' ? ' tm-warn' : '')), acStatusText(r, st) + (x.base ? ' \u00b7 ' + str(x.base.name || x.base.id).replace(/\s*\(off map\)\s*/i, '') : ''));
    } else if (h.type === 'sat') {
      tipRow(box, 'tm-tt-h', str(r.id) + ' \u00b7 ' + str(r.type));
      tipRow(box, 'tm-tt-r', 'Sensor: ' + str(r.sensor) + (fin(r.alt_km) ? ' \u00b7 altitude ' + r.alt_km + ' km' : '') + (r.commercial ? ' \u00b7 commercial' : (r.national ? ' \u00b7 national' : '')));
      if (fin(r.access_km)) tipRow(box, 'tm-tt-r', 'Coverage footprint: ' + r.access_km + ' km radius' + (fin(r.swath_km) ? ' \u00b7 images a ' + r.swath_km + ' km swath' : ''));
      if (!satReady(r)) tipRow(box, 'tm-tt-r tm-warn', 'Not available: ' + satStateText(r));
      tipRow(box, 'tm-tt-n', r.synthetic ? 'Schematic pass (no orbital data loaded)' : (r.orbit_of ? (r.orbit_real ? 'Real orbit: ' + r.orbit_of + ' (CelesTrak elements)' : 'Orbit of ' + r.orbit_of) : ''));
    } else if (h.type === 'sortie') {
      tipRow(box, 'tm-tt-h', str(r.asset) + ' \u00b7 ' + str(r.type));
      if (r.ferry) tipRow(box, 'tm-tt-r', 'Re-basing: ' + str(r.base) + ' to ' + str(r.to_base) + ' (no collection)');
      else tipRow(box, 'tm-tt-r', (r.task ? 'Task ' + r.task + ' \u00b7 ' : '') + str(r.pir) + ' \u00b7 sector ' + str(r.sector) + (r.standoff ? ' \u00b7 stand-off' : ''));
      if (r.launched_ahead) tipRow(box, 'tm-tt-r tm-dimr', 'Left ' + str((byId(sc.bases, r.base) || {}).name || r.base) + ' before this turn opened');
      if (x.damaged) tipRow(box, 'tm-tt-r tm-warn', 'MISSION-KILLED: able to self-recover; returning to base for repair');
    } else if (h.type === 'wreck') tipRow(box, 'tm-tt-h', str(r.asset) + ' lost here');
    else if (h.type === 'threat') {
      tipRow(box, 'tm-tt-h', str(r.name));
      tipRow(box, 'tm-tt-r', (r.kind === 'sam' || r.kind === 'ship_sam' ? 'Air defence' : (r.kind === 'fighters' ? 'Fighter alert' : 'Anti-satellite')) + ' \u00b7 reach ' + str(r.range_km) + ' km' + (r.at_pin === false ? '' : ' (dashed ring)'));
      tipRow(box, 'tm-tt-a tm-bad', r.effect);
      tipRow(box, 'tm-tt-n', r.text);
    } else if (h.type === 'wx') {
      tipRow(box, 'tm-tt-h', str(r.label || r.name));
      tipRow(box, 'tm-tt-r', str(r.motion));
      tipRow(box, 'tm-tt-a tm-warn', r.effect);
      tipRow(box, 'tm-tt-n', r.text);
    } else if (h.type === 'redforce') {
      tipRow(box, 'tm-tt-h', str(r.name));
      tipRow(box, 'tm-tt-r tm-dimr', 'North of Taiwan \u00b7 outside your area of operations');
      tipRow(box, 'tm-tt-n', r.text);
    } else if (h.type === 'mod') {
      tipRow(box, 'tm-tt-h', (r.kind === 'weather' ? 'WEATHER \u00b7 ' : (r.kind === 'threat' ? 'THREAT \u00b7 ' : (r.kind === 'counter_recon' ? 'OPFOR RECONNAISSANCE \u00b7 ' : 'RESTRICTION \u00b7 '))) + str(r.title));
      tipRow(box, 'tm-tt-r', 'Sector ' + str(r.sector) + ' \u00b7 this turn only');
      tipRow(box, 'tm-tt-a ' + (r.kind === 'weather' ? 'tm-warn' : 'tm-bad'), r.effect);
      tipRow(box, 'tm-tt-n', r.text);
    } else if (h.type === 'node') {
      tipRow(box, 'tm-tt-h', str(r.name || r.id));
      tipRow(box, 'tm-tt-r', r.kind === 'cell' ? 'Your cell: reports leave from here' : (r.kind === 'hq' ? 'Reports must reach this centre' : 'Receives satellite imagery'));
    } else if (h.type === 'link') {
      tipRow(box, 'tm-tt-h', str(r.channel) + ' \u00b7 ' + str(r.name));
      tipRow(box, 'tm-tt-r', (r.kind === 'cable' ? 'Undersea cable' : (r.kind === 'satcom' ? 'Satellite relay' : 'Courier aircraft')) + (num(r.delay, 0) > 0 ? ' \u00b7 arrives ' + r.delay + ' turn' + (r.delay > 1 ? 's' : '') + ' later' : ' \u00b7 arrives the same turn'));
      if (fin(r.far_km)) tipRow(box, 'tm-tt-r tm-dimr', 'Last leg ' + fmtKm(r.far_km) + (r.to_inset ? ': drawn into the inset map, not to scale' : ''));
      tipRow(box, 'tm-tt-a ' + (x.down ? 'tm-bad' : 'tm-good'), x.down ? 'DOWN' : 'Up');
    } else if (h.type === 'cfx') {
      tipRow(box, 'tm-tt-h', str(r.channel) + ' \u00b7 ' + str(r.label || r.fx)); tipRow(box, 'tm-tt-r tm-bad', r.title); tipRow(box, 'tm-tt-n', r.restore);
    } else if (h.type === 'sfx') {
      tipRow(box, 'tm-tt-h', str(r.sat) + ' \u00b7 ' + str(r.label || r.kind)); tipRow(box, 'tm-tt-r', clockAt(sc, r.t0) + ' to ' + clockAt(sc, num(r.t1, r.t0)));
    } else if (h.type === 'report') {
      tipRow(box, 'tm-tt-h', 'Report on ' + str(r.pir) + ' \u00b7 ' + str(r.channel)); tipRow(box, 'tm-tt-r ' + (r.ok === false ? 'tm-bad' : (r.late ? 'tm-warn' : 'tm-good')), r.text);
    }
    return box;
  }

  /* ---------- legend (drawn into its own small canvas when opened) ---------- */
  function legendItems() {
    var red = C.red;
    return [
      ['h', 'COLLECTORS'],
      ['sat', 'Satellite, optical (EO)', { fill: '#4fc3f7' }], ['sat', 'Satellite, radar (SAR)', { fill: '#ffb74d', sar: true }],
      ['satc', 'Commercial satellite (C)'], ['satoff', 'Satellite not available'],
      ['fp', 'Coverage footprint'], ['fpc', 'Footprint, commercial'], ['swath', 'Imaged swath'],
      ['male', 'MQ-9 Reaper', { fill: C.friend }], ['hale', 'Triton / Global Hawk', { fill: C.friend }],
      ['archive', 'Archive image', { fill: '#f3e2b3' }], ['base', 'Airbase', { fill: C.accent }],
      ['h', 'AIRCRAFT STATUS'],
      ['acst', 'Standing down', 'turnaround'], ['acst', 'In repair', 'repair'], ['acst', 'Re-basing', 'relocating'],
      ['dmg', 'Mission-killed, self-recovering'], ['ferry', 'Re-basing flight'], ['trail', 'Flown before the turn opened'], ['wreck', 'Aircraft lost', { fill: red }],
      ['h', 'TARGETS'],
      ['feat', 'Suspected (not confirmed)', 'suspected'], ['feat', 'Confirmed threat', 'confirmed'], ['feat', 'Identified: not a threat', 'benign'], ['feat', 'Identified: other threat', 'other'],
      ['ship', 'Type 071 amphibious ship', { fill: '#ffb4a2' }], ['warship', 'Type 052D destroyer', { fill: '#ffb4a2' }], ['cruiser', 'Type 055 destroyer', { fill: '#ffb4a2' }], ['sub', 'Type 093 submarine', { fill: '#ffb4a2' }],
      ['radar', 'Radar site', { fill: '#ffb4a2' }], ['boats', 'Militia or small craft', { fill: '#ffb4a2' }], ['dredger', 'Dredger', { fill: '#ffb4a2' }],
      ['sam', 'Air-defence (SAM) battery', { fill: '#ff6b6b' }], ['frigate', 'Type 054B frigate', { fill: '#ff6b6b' }],
      ['ring', 'Defended zone (true scale)'], ['ringd', 'Denied airspace this turn'],
      ['h', 'WEATHER'],
      ['wx', 'Cloud: blocks optical imagery', [226, 233, 242]], ['wx', 'Rain', [92, 200, 128]], ['wx', 'Heavy rain', [240, 216, 76]],
      ['wx', 'Severe convection: no flying', [232, 64, 64]], ['cyclone', 'Tropical cyclone and track', { fill: '#ffffff' }],
      ['h', 'COMMUNICATIONS'],
      ['link', 'PRIMARY: cable (Routes layer)', 'cable'], ['link', 'ALTERNATE: satellite relay', 'satcom'], ['link', 'COURIER: aircraft', 'courier'], ['link', 'Channel down', 'down'],
      ['inset', 'Inset map: far away, own scale'], ['brk', 'Break: leg not to scale'],
      ['cfx', 'Cable cut', 'cut'], ['cfx', 'Jammer', 'jam'], ['cfx', 'Network intrusion', 'cyber'], ['cfx', 'Navigation spoofing', 'spoof'], ['cfx', 'Air route closed', 'closure'],
      ['rep', 'Report delivered', true], ['rep', 'Report NOT delivered', false],
      ['h', 'INTERFERENCE'],
      ['sfx', 'Laser dazzle', 'dazzle'], ['sfx', 'Uplink jammed: safe mode', 'uplink'], ['sfx', 'Camouflage and decoys', 'camo'],
      ['h', 'OPFOR ON THE MAINLAND'],
      ['sam', 'Air defence: risk inside its ring', { fill: '#ff5252' }], ['laser', 'Laser: can dazzle optical satellites', { fill: '#ff7a1a' }],
      ['jammer', 'Jammer: can jam radar satellites', { fill: '#ff9e7a' }], ['j20', 'Fighter alert (J-20)', { fill: '#ff8a65' }],
      ['h', 'WHITE CELL EVENTS (this turn)'],
      ['fighter', 'New threat: more engagement risk', { fill: '#ffa726' }], ['lockb', 'Restriction on a sector'], ['hale', 'PLA UAS watching an airfield', { fill: '#ff7ab6' }],
      ['h', 'YOUR OPTIONS'],
      ['ok', 'Meets the requirement, no risk'], ['risk', 'Meets it, with some risk'], ['bad', 'Cannot meet the requirement'], ['no', 'Unavailable this turn'], ['sel', 'In your plan'], ['cam', 'Close camera look (Triton)'],
      ['dimopt', 'Serves another requirement'], ['focus', 'Requirement in focus']
    ];
  }
  function legendIcon(ctx, it, x, y) {
    var k = it[0], a = it[2], L, i, red = C.red;
    if (ICON[k]) { drawIcon(ctx, k, x, y, k === 'archive' ? 20 : 22, 0, { fill: a.fill, stroke: C.ink, lw: 0.8, sar: a.sar }); return; }
    if (k === 'wx') { roundRect(ctx, x - 11, y - 6, 22, 12, 3); ctx.fillStyle = 'rgba(' + a[0] + ',' + a[1] + ',' + a[2] + ',.85)'; ctx.fill(); return; }
    if (k === 'lockb') { disc(ctx, x, y, 9, 'rgba(46,32,4,.95)', C.risk, 1.4); glyph(ctx, 'padlock', x, y + 0.5, 11, '#ffd98a'); return; }
    if (k === 'satc' || k === 'satoff') {
      ctx.save(); if (k === 'satoff') ctx.globalAlpha = 0.5;
      drawIcon(ctx, 'sat', x, y, 20, 0, { fill: k === 'satc' ? '#81c784' : '#4fc3f7', stroke: C.ink, lw: 0.8 }); ctx.restore();
      satTags(ctx, k === 'satc' ? { commercial: true } : { state: 'checkout' }, x, y, 20, '#81c784');
    } else if (k === 'fp' || k === 'fpc') {
      ctx.beginPath(); ctx.arc(x, y, 10, 0, TAU); ctx.fillStyle = rgba(k === 'fp' ? '#4fc3f7' : '#81c784', 0.14); ctx.fill();
      ctx.setLineDash(k === 'fpc' ? [5, 3] : []); ctx.strokeStyle = k === 'fp' ? '#4fc3f7' : '#81c784'; ctx.lineWidth = 1.2; ctx.stroke(); ctx.setLineDash([]);
    } else if (k === 'swath') {
      ctx.save(); ctx.translate(x, y); ctx.rotate(-0.5); ctx.fillStyle = rgba('#4fc3f7', 0.3); ctx.strokeStyle = '#4fc3f7'; ctx.lineWidth = 1.2; ctx.fillRect(-12, -3.5, 24, 7); ctx.strokeRect(-12, -3.5, 24, 7); ctx.restore();
    } else if (k === 'acst') {
      var K = PARK[a]; ctx.save(); if (a === 'turnaround') ctx.globalAlpha = 0.6;
      drawIcon(ctx, 'male', x - 2, y + 1, 18, 0, { fill: K.col, stroke: C.ink, lw: 0.8 }); ctx.restore(); stBadge(ctx, K.badge, x + 7, y - 6, K.bcol);
    } else if (k === 'dmg') {
      for (i = 1; i <= 4; i++) { ctx.beginPath(); ctx.arc(x - 3 - i * 4, y + 2 + i * 1.5, 1.5 + i * 0.7, 0, TAU); ctx.fillStyle = 'rgba(150,150,150,' + (0.55 - i * 0.1) + ')'; ctx.fill(); }
      drawIcon(ctx, 'male', x + 2, y, 20, 1.2, { fill: '#f0b429', stroke: C.ink, lw: 0.8 });
    } else if (k === 'ferry') {
      ctx.setLineDash([7, 3, 2, 3]); ctx.strokeStyle = '#8fd3ff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 13, y + 5); ctx.lineTo(x + 1, y); ctx.stroke(); ctx.setLineDash([]);
      drawIcon(ctx, 'male', x + 5, y - 1, 17, 1.25, { fill: '#bfe6ff', stroke: C.ink, lw: 0.8 });
    } else if (k === 'trail') {
      ctx.setLineDash([1.5, 5]); ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(223,238,255,.75)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x - 13, y + 5); ctx.lineTo(x - 1, y + 1); ctx.stroke(); ctx.setLineDash([]);
      ctx.setLineDash([6, 4]); ctx.lineCap = 'butt'; ctx.strokeStyle = '#dfeeff'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x - 1, y + 1); ctx.lineTo(x + 5, y - 1); ctx.stroke(); ctx.setLineDash([]);
      drawIcon(ctx, 'hale', x + 7, y - 2, 17, 1.25, { fill: '#ffffff', stroke: C.ink, lw: 0.8 });
    } else if (k === 'inset') {
      ctx.fillStyle = '#102437'; ctx.fillRect(x - 12, y - 8, 24, 17); ctx.fillStyle = '#16293b'; ctx.fillRect(x - 12, y - 8, 24, 4);
      ctx.strokeStyle = 'rgba(170,205,232,.9)'; ctx.lineWidth = 1.2; ctx.strokeRect(x - 11.5, y - 7.5, 23, 16);
      ctx.fillStyle = '#5b7a72'; ctx.beginPath(); ctx.arc(x - 4, y + 1, 2, 0, TAU); ctx.arc(x + 1, y + 2.5, 1.6, 0, TAU); ctx.arc(x + 6, y + 4.5, 2.6, 0, TAU); ctx.fill();
    } else if (k === 'brk') {
      ctx.strokeStyle = LINKC.cable; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(x - 13, y); ctx.lineTo(x + 13, y); ctx.stroke(); breakMark(ctx, x, y, 0, '#ffffff');
    } else if (k === 'focus') {
      var c5 = 5; ctx.lineCap = 'round'; ctx.strokeStyle = FOCUSC; ctx.lineWidth = 2; ctx.beginPath();
      ctx.moveTo(x - 11, y - 8 + c5); ctx.lineTo(x - 11, y - 8); ctx.lineTo(x - 11 + c5, y - 8); ctx.moveTo(x + 11 - c5, y - 8); ctx.lineTo(x + 11, y - 8); ctx.lineTo(x + 11, y - 8 + c5);
      ctx.moveTo(x + 11, y + 8 - c5); ctx.lineTo(x + 11, y + 8); ctx.lineTo(x + 11 - c5, y + 8); ctx.moveTo(x - 11 + c5, y + 8); ctx.lineTo(x - 11, y + 8); ctx.lineTo(x - 11, y + 8 - c5); ctx.stroke();
      drawIcon(ctx, 'target', x, y, 13, 0, { fill: '#ffd166' });
    } else if (k === 'feat') {
      drawFeature(ctx, null, { icon: 'warship' }, { state: a, label: '', age: null }, x - 2, y, 19);
    } else if (k === 'ring' || k === 'ringd') {
      ctx.beginPath(); ctx.arc(x, y, 10, 0, TAU); ctx.fillStyle = k === 'ring' ? 'rgba(255,82,82,.1)' : 'rgba(255,60,60,.3)'; ctx.fill();
      ctx.setLineDash(k === 'ring' ? [4, 4] : [7, 4]); ctx.strokeStyle = '#ff5252'; ctx.lineWidth = k === 'ring' ? 1.2 : 2.5; ctx.stroke(); ctx.setLineDash([]);
    } else if (k === 'link') {
      var kind = a === 'down' ? 'cable' : a;
      L = { pts: [{ x: x - 13, y: y + 4 }, { x: x, y: y - 5, relay: kind === 'satcom' }, { x: x + 13, y: y + 4 }] };
      if (kind !== 'satcom') L.pts = [{ x: x - 13, y: y }, { x: x + 13, y: y }];
      L.len = [0]; for (i = 1; i < L.pts.length; i++) L.len.push(L.len[i - 1] + Math.sqrt(Math.pow(L.pts[i].x - L.pts[i - 1].x, 2) + Math.pow(L.pts[i].y - L.pts[i - 1].y, 2)));
      L.total = L.len[L.len.length - 1];
      drawLink(ctx, null, { kind: kind, channel: '' }, L, a === 'down', 0.5, 0, true);
      if (kind === 'courier') drawIcon(ctx, 'male', x, y, 13, Math.PI / 2, { fill: LINKC.courier, stroke: C.ink, lw: 0.8 });
    } else if (k === 'cfx') {
      ctx.save(); ctx.lineCap = 'round';
      if (a === 'cut') { ctx.strokeStyle = LINKC.cable; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 13, y); ctx.lineTo(x - 5, y); ctx.moveTo(x + 5, y); ctx.lineTo(x + 13, y); ctx.stroke(); ctx.strokeStyle = '#ffe082'; ctx.lineWidth = 1.4; ctx.beginPath(); for (i = 0; i < 6; i++) { ctx.moveTo(x + Math.cos(i * TAU / 6 + 0.5) * 2, y + Math.sin(i * TAU / 6 + 0.5) * 2); ctx.lineTo(x + Math.cos(i * TAU / 6 + 0.5) * 7, y + Math.sin(i * TAU / 6 + 0.5) * 7); } ctx.stroke(); }
      else if (a === 'jam') { glyph(ctx, 'jammer', x, y + 2, 10, red); ctx.strokeStyle = red; ctx.lineWidth = 1.5; [7, 11].forEach(function (r) { ctx.beginPath(); ctx.arc(x, y + 2, r, -2.4, -0.75); ctx.stroke(); }); }
      else if (a === 'cyber') { disc(ctx, x, y, 8.5, 'rgba(60,8,8,.96)', red, 1.3); glyph(ctx, 'padlock', x, y + 1, 10.5, '#ffb3b3'); }
      else if (a === 'spoof') { disc(ctx, x - 4, y - 2, 3, '#c5e1a5', null); ctx.strokeStyle = C.redteam; ctx.lineWidth = 1.4; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.arc(x + 4, y + 2, 8, 0, TAU); ctx.stroke(); }
      else hatchBox(ctx, x, y, 24, 14, -0.3, red);
      ctx.restore();
    } else if (k === 'rep') { envelope(ctx, x - 2, y + 1, 15, a ? C.good : red); mark(ctx, a ? 'tick' : 'cross', x + 7, y - 5, 10, a ? C.good : red); }
    else if (k === 'sfx') {
      if (a === 'dazzle') { ctx.strokeStyle = 'rgba(255,122,26,.95)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 11, y + 8); ctx.lineTo(x + 4, y - 3); ctx.stroke(); flare(ctx, x + 5, y - 3, 8, 0.95); }
      else if (a === 'uplink') { disc(ctx, x, y, 9, 'rgba(60,8,8,.96)', red, 1.4); glyph(ctx, 'brokenlink', x, y, 12, '#ffb3b3'); }
      else netting(ctx, x, y, 10, 1);
    } else {
      var o = { n: '', status: k === 'sel' || k === 'dimopt' || k === 'cam' ? 'ok' : k, icon: k === 'cam' ? 'hale' : 'male', kind: 'air', key: '\u0000legend', close_look: k === 'cam' };
      var keep = S.optim, keepD = S.dimOpt; S.optim = { '\u0000legend': k === 'sel' }; S.dimOpt = k === 'dimopt';
      try { drawOption(ctx, o, x, y, 10, false); } finally { S.optim = keep; S.dimOpt = keepD; }
    }
  }
  function drawLegend() {
    var cv = S.dom.legendCv, items = legendItems(), cols = S.W >= 680 ? 3 : (S.W >= 470 ? 2 : 1), rowH = 25, colW = 208, rows = Math.ceil(items.length / cols), dpr = S.dpr, i;
    for (i = 1; i < cols; i++) { var at = i * rows; if (items[at - 1] && items[at - 1][0] === 'h') items.splice(at - 1, 0, ['gap', '']); }    // never leave a heading at the foot of a column
    rows = Math.ceil(items.length / cols);
    var w = cols * colW, h = rows * rowH + 6;
    cv.width = w * dpr; cv.height = h * dpr; cv.style.width = w + 'px'; cv.style.height = h + 'px';
    var ctx = cv.getContext('2d'); if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var keepL = S.lbl, keepH = S.hits, keepB = S.blk, keepI = S.insNow, keepLinks = S.insLinks;        // legend drawing must not leak into the map's label and hit registries
    S.lbl = []; S.hits = []; S.blk = []; S.insNow = []; S.insLinks = null;
    S.legendText = items.filter(function (it) { return it[0] !== 'gap'; }).map(function (it) { return it[1]; });   // for tests: the canvas text
    try { items.forEach(function (it, i) {
      var x = Math.floor(i / rows) * colW + 18, y = (i % rows) * rowH + 16;
      if (it[0] === 'gap') return;
      if (it[0] === 'h') { label(ctx, it[1], x - 12, y + 3, { size: 10, bold: true, color: '#9fd8f7', halo: false, track: false }); return; }
      ctx.save(); legendIcon(ctx, it, x, y); ctx.restore();
      label(ctx, it[1], x + 21, y, { size: 11.5, color: C.text, halo: false, track: false });
    }); } finally { S.lbl = keepL; S.hits = keepH; S.blk = keepB; S.insNow = keepI; S.insLinks = keepLinks; }
  }

  /* ---------- DOM (built once per root) ---------- */
  var CSS = [
    '.tm{box-sizing:border-box;width:100%;max-width:100%;color:#e6edf3;font:13px/1.35 ' + FONT + ';background:#0e1117;padding:0 6px 6px;overflow:hidden;text-align:left}',
    '.tm *{box-sizing:border-box}', '.tm [hidden]{display:none!important}',
    '.tm-head{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;padding:6px 2px 8px}',
    '.tm-title{font-size:15px;font-weight:700;letter-spacing:.2px}', '.tm-clock{color:#9fb0c3;font-variant-numeric:tabular-nums}',
    '.tm-badge{font-size:11px;font-weight:700;letter-spacing:.8px;padding:2px 8px;border-radius:10px;border:1px solid #4fc3f7;color:#4fc3f7}',
    '.tm-badge.tm-rep{border-color:#f0b429;color:#f0b429}', '.tm-sp{flex:1 1 10px}',
    '.tm button{font:inherit;color:#e6edf3;background:#18212d;border:1px solid #33455a;border-radius:6px;padding:4px 10px;min-height:28px;cursor:pointer}', '.tm-head button{padding:3px 8px;font-size:12.5px}',
    '.tm button:hover{background:#213044;border-color:#4fc3f7}', '.tm button:focus-visible,.tm input:focus-visible,.tm canvas:focus-visible{outline:2px solid #4fc3f7;outline-offset:1px}',
    '.tm button[aria-pressed="true"]{background:#0f3a52;border-color:#4fc3f7;color:#fff}', '.tm button:disabled{opacity:.45;cursor:default}',
    '.tm-seg{display:inline-flex}', '.tm-seg button{border-radius:0;margin-left:-1px}', '.tm-seg button:first-child{border-radius:6px 0 0 6px;margin-left:0}', '.tm-seg button:last-child{border-radius:0 6px 6px 0}',
    '.tm-main{display:flex;gap:8px;align-items:stretch}', '.tm-main.tm-col{flex-direction:column}',
    '.tm-stage{position:relative;flex:1 1 auto;min-width:0;border:1px solid #263445;border-radius:8px;overflow:hidden;background:#0a1520}',
    '.tm-stage canvas{display:block;touch-action:none;cursor:grab}', '.tm-stage canvas.tm-ptr{cursor:pointer}', '.tm-stage canvas.tm-drag{cursor:grabbing}',
    '.tm-tip{position:absolute;z-index:5;pointer-events:none;background:rgba(13,19,28,.97);border:1px solid #3d5570;border-radius:8px;padding:8px 10px;box-shadow:0 6px 22px rgba(0,0,0,.55);font-size:12px}',
    '.tm-tt-h{font-weight:700;font-size:12.5px;margin-bottom:3px}', '.tm-tt-r{color:#c6d2df;margin-top:2px}', '.tm-tt-n{color:#9fb0c3;margin-top:3px;font-style:italic}',
    '.tm-tt-a{margin-top:6px;padding-top:5px;border-top:1px solid #2b3b4e;font-weight:700;color:#4fc3f7}',
    '.tm-good{color:#3fb950!important}', '.tm-warn{color:#f0b429!important}', '.tm-bad{color:#ff6b6b!important}', '.tm-dimr{color:#9fb0c3!important}', '.tm-q{color:#9fd8f7!important;font-weight:600}',
    '.tm-toast{display:flex;gap:10px;align-items:center;justify-content:space-between;background:#3b2a08;border:1px solid #f0b429;color:#ffe2a0;border-radius:8px;padding:6px 8px 6px 12px;margin:0 0 8px;font-weight:600}',
    '.tm-toast button{min-height:24px;padding:1px 8px;background:transparent;border-color:#f0b429;color:#ffe2a0}',
    '.tm-legend{position:absolute;z-index:7;right:8px;top:8px;max-width:calc(100% - 16px);max-height:calc(100% - 16px);overflow:auto;background:rgba(13,19,28,.97);border:1px solid #3d5570;border-radius:8px;padding:8px 10px;box-shadow:0 6px 22px rgba(0,0,0,.55)}',
    '.tm-legend h3{margin:0 0 4px;font-size:12px;letter-spacing:.6px;color:#9fb0c3;display:flex;justify-content:space-between;align-items:center;gap:12px}',
    '.tm-comms{position:absolute;z-index:4;left:6px;top:28px;max-width:calc(100% - 16px);display:flex;flex-direction:column;gap:4px;align-items:flex-start;pointer-events:none}',
    '.tm-comms div{background:rgba(70,10,10,.94);border:1px solid #ff5252;color:#ffc9c9;border-radius:6px;padding:3px 9px;font-size:11px;font-weight:700;letter-spacing:.4px}',
    '.tm-card{position:absolute;z-index:6;left:0;right:0;top:0;bottom:0;display:flex;flex-direction:column;align-items:center;justify-content:center;background:rgba(6,10,16,.62);pointer-events:none;text-align:center}',
    '.tm-card b{font-size:34px;letter-spacing:3px}', '.tm-card span{font-size:16px;color:#9fd8f7;margin-top:4px;font-variant-numeric:tabular-nums}',
    '.tm-sum{position:absolute;z-index:6;left:12px;top:34px;width:max-content;max-width:calc(100% - 24px);background:rgba(13,19,28,.97);border:1px solid #4fc3f7;border-radius:10px;padding:7px 12px;display:flex;flex-wrap:wrap;gap:4px 14px;align-items:center;justify-content:center;box-shadow:0 6px 22px rgba(0,0,0,.6)}',
    '.tm-sum b{font-size:13px}', '.tm .tm-sum button{min-height:24px;padding:2px 9px}', '.tm-sum .tm-k{color:#9fb0c3}', '.tm-sum .tm-v{font-weight:700;font-size:15px;margin-left:4px}',
    '.tm-feed{flex:0 0 270px;display:flex;flex-direction:column;border:1px solid #263445;border-radius:8px;background:#0b121b;min-height:0;overflow:hidden}',
    '.tm-col .tm-feed{flex:0 0 auto;height:150px}', '.tm-feed h3{margin:0;padding:6px 10px;font-size:11px;letter-spacing:.8px;color:#9fb0c3;border-bottom:1px solid #1e2a38}',
    '.tm-feedlist{flex:1 1 0;overflow-y:auto;padding:4px;min-height:0}',
    '.tm-feedlist .tm-th{font-size:10.5px;font-weight:700;letter-spacing:.8px;color:#9fd8f7;padding:6px 6px 2px}',
    '.tm .tm-line{display:flex;gap:7px;width:100%;text-align:left;background:transparent;border:1px solid transparent;border-left:3px solid var(--tone,#6cc6ff);border-radius:4px;padding:3px 6px;margin:2px 0;min-height:0;font-size:12px;color:#c6d2df}',
    '.tm .tm-line:hover{background:#141e2b}', '.tm .tm-line.tm-new{background:#16283a;border-color:#35536f;border-left-color:var(--tone,#6cc6ff);color:#fff}',
    '.tm-line i{font-style:normal;color:#8ea2b8;font-variant-numeric:tabular-nums;flex:0 0 auto}', '.tm-feed .tm-empty{color:#6f8196;padding:8px 10px;font-size:12px}',
    '.tm-bar{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;padding:8px 2px 2px}',
    '.tm-scrub{position:relative;flex:1 1 220px;min-width:180px;height:34px}',
    '.tm-scrub input{position:absolute;left:0;right:0;top:12px;width:100%;margin:0;height:18px;accent-color:#4fc3f7;background:transparent}',
    '.tm-marks{position:absolute;left:8px;right:8px;top:0;height:12px}',
    '.tm .tm-mark{position:absolute;top:0;width:9px;height:12px;min-height:0;margin-left:-4.5px;padding:0;border:0;border-radius:2px;background:var(--tone,#6cc6ff)}',
    '.tm .tm-mark:hover{transform:scaleY(1.25);background:var(--tone,#6cc6ff)}', '.tm .tm-mark.tm-sep{width:1px;margin-left:0;background:#51667d;pointer-events:none}',
    '.tm-now{font-variant-numeric:tabular-nums;font-weight:700;min-width:76px;text-align:center}', '.tm-stat{color:#c6d2df}', '.tm-stat b{color:#fff}',
    '.tm-chip{font-size:11px;padding:2px 8px;border-radius:10px;border:1px solid #2f6f3b;color:#8ee29b}', '.tm-chip.tm-down{border-color:#ff5252;color:#ffb3b3;background:#3a0d0d}',
    '.tm-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}'
  ].join('\n');
  function btn(parent, text, labelText, cls) {
    var b = el('button', cls || '', { type: 'button' }, text);
    if (labelText) { b.setAttribute('aria-label', labelText); b.title = labelText; }
    parent.appendChild(b); return b;
  }
  function buildDom(root) {
    if (!document.getElementById('tm-style')) { var st = el('style', '', { id: 'tm-style' }); st.textContent = CSS; (document.head || document.documentElement).appendChild(st); }
    var d = {}, wrap = d.wrap = el('div', 'tm', { role: 'region', 'aria-label': 'Operations map' });
    // header
    var head = el('div', 'tm-head'); wrap.appendChild(head);
    d.title = el('span', 'tm-title'); d.clock = el('span', 'tm-clock'); d.badge = el('span', 'tm-badge');
    head.appendChild(d.title); head.appendChild(d.clock); head.appendChild(d.badge); head.appendChild(el('span', 'tm-sp'));
    var seg = el('span', 'tm-seg', { role: 'group', 'aria-label': 'Map projection' }); head.appendChild(seg);
    d.bTheatre = btn(seg, 'Theatre', 'Flat theatre map'); d.bGlobe = btn(seg, 'Globe', '3D globe with full orbits');
    var lay = el('span', 'tm-seg', { role: 'group', 'aria-label': 'Map layers' }); head.appendChild(lay);
    d.bFoot = btn(lay, 'Footprints', 'Show or hide satellite coverage footprints (F)'); d.bComms = btn(lay, 'Routes', 'Show the communications channels as routes on the map instead of the status panel (C)'); d.bWx = btn(lay, 'Weather', 'Show or hide cloud and rain (W)');
    d.bReset = btn(head, '\u27f2', 'Reset the map view'); d.bReset.setAttribute('aria-label', 'Reset the map view'); d.bLegend = btn(head, 'Legend', 'Show or hide the legend'); d.bLegend.setAttribute('aria-expanded', 'false');
    // stage
    d.main = el('div', 'tm-main'); wrap.appendChild(d.main);
    d.stage = el('div', 'tm-stage'); d.main.appendChild(d.stage);
    d.cv = el('canvas', '', { tabindex: '0', role: 'img', 'aria-label': 'Operations map. Space plays or pauses, left and right arrows step the clock, plus and minus zoom.' });
    d.stage.appendChild(d.cv);
    d.comms = el('div', 'tm-comms', { 'aria-live': 'polite' }); d.stage.appendChild(d.comms);
    d.tip = el('div', 'tm-tip', { role: 'tooltip' }); d.tip.hidden = true; d.stage.appendChild(d.tip);
    d.toast = el('div', 'tm-toast', { role: 'alert' }); d.toast.hidden = true; d.toastText = el('span'); d.toast.appendChild(d.toastText);
    d.bToast = btn(d.toast, '\u00d7', 'Dismiss this notice'); wrap.insertBefore(d.toast, d.main);
    d.card = el('div', 'tm-card'); d.card.hidden = true; d.cardA = el('b'); d.cardB = el('span'); d.card.appendChild(d.cardA); d.card.appendChild(d.cardB); d.stage.appendChild(d.card);
    d.sum = el('div', 'tm-sum', { role: 'status' }); d.sum.hidden = true; d.sumText = el('b'); d.sum.appendChild(d.sumText); d.sumLost = el('b'); d.sum.appendChild(d.sumLost); d.sumMore = el('b'); d.sum.appendChild(d.sumMore); d.bSumReplay = btn(d.sum, '\u21bb Replay', 'Replay from the start'); d.stage.appendChild(d.sum);
    d.legend = el('div', 'tm-legend'); d.legend.hidden = true; var lh = el('h3', '', null, 'LEGEND'); d.bLegendX = btn(lh, '\u00d7', 'Close the legend'); d.legend.appendChild(lh);
    d.legendCv = el('canvas', '', { role: 'img', 'aria-label': 'Legend of map symbols' }); d.legend.appendChild(d.legendCv); d.stage.appendChild(d.legend);
    // replay feed
    d.feed = el('div', 'tm-feed'); d.feed.appendChild(el('h3', '', null, 'EVENT FEED')); d.feedList = el('div', 'tm-feedlist', { 'aria-live': 'polite' }); d.feed.appendChild(d.feedList); d.main.appendChild(d.feed);
    // plan bar
    d.planBar = el('div', 'tm-bar'); wrap.appendChild(d.planBar);
    d.pPlay = btn(d.planBar, '\u25b6', 'Play the turn clock');
    var ps = el('div', 'tm-scrub'); d.pMarks = el('div', 'tm-marks'); d.pRange = el('input', '', { type: 'range', min: '0', max: '21600', step: '60', value: '0', 'aria-label': 'Time within the turn' });
    ps.appendChild(d.pMarks); ps.appendChild(d.pRange); d.planBar.appendChild(ps);
    d.pNow = el('span', 'tm-now'); d.planBar.appendChild(d.pNow);
    d.pCount = el('span', 'tm-stat', { 'aria-live': 'polite' }); d.planBar.appendChild(d.pCount);
    d.pNat = el('span', 'tm-stat'); d.planBar.appendChild(d.pNat);
    d.pComms = el('span', 'tm-stat'); d.planBar.appendChild(d.pComms);
    // replay bar
    d.repBar = el('div', 'tm-bar'); wrap.appendChild(d.repBar);
    d.rPlay = btn(d.repBar, '\u25b6', 'Play'); d.rRestart = btn(d.repBar, '\u23ee', 'Restart from the beginning');
    var sp = el('span', 'tm-seg', { role: 'group', 'aria-label': 'Playback speed' }); d.repBar.appendChild(sp);
    d.rSpeed = [0.5, 1, 2, 4].map(function (v) { var b = btn(sp, (v === 0.5 ? '\u00bd' : v) + 'x', 'Speed ' + v + 'x'); b.setAttribute('data-speed', v); return b; });
    var rs = el('div', 'tm-scrub'); d.rMarks = el('div', 'tm-marks'); d.rRange = el('input', '', { type: 'range', min: '0', max: '21600', step: '60', value: '0', 'aria-label': 'Replay position' });
    rs.appendChild(d.rMarks); rs.appendChild(d.rRange); d.repBar.appendChild(rs);
    d.rNow = el('span', 'tm-now'); d.repBar.appendChild(d.rNow);
    d.rChips = el('span', 'tm-seg', { role: 'group', 'aria-label': 'Jump to a turn' }); d.repBar.appendChild(d.rChips);
    root.textContent = ''; root.appendChild(wrap);
    return d;
  }

  /* ---------- time, playback and DOM sync ---------- */
  function nTurns() { return S.mode === 'replay' ? Math.max(1, turns().length) : 1; }
  function reducedMotion() { try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; } }
  function invalidate() { if (!S) return; S.dirty = true; if (!S.raf && S.visible) S.raf = window.requestAnimationFrame(frame); }
  function frame(ts) {
    if (!S) return;
    S.raf = 0;
    if (!S.visible) return;
    var dt = S.lastTs ? Math.min(100, Math.max(0, ts - S.lastTs)) : 16;
    S.lastTs = ts; S.wall = ts;
    if (S.playing) { advance(dt); S.dirty = true; }
    if (S.dirty) { S.dirty = false; sync(); draw(); }
    if (S.playing || S.dirty) S.raf = window.requestAnimationFrame(frame); else S.lastTs = 0;
  }
  function advance(dt) {
    var T = turnSeconds();
    if (S.cardLeft > 0) { S.cardLeft -= dt; return; }
    S.t += dt / 1000 * (T / PLAY_SECONDS) * S.speed;
    if (S.t < T) return;
    if (S.mode === 'replay' && S.ti < nTurns() - 1) { S.ti++; S.t = 0; S.cardLeft = CARD_MS; S.lastHead = {}; }
    else { S.t = T; S.playing = false; if (S.mode === 'replay') S.done = true; }
  }
  function play() {
    if (!S) return;
    var T = turnSeconds();
    if (S.t >= T && S.ti >= nTurns() - 1) { S.t = 0; S.ti = 0; S.cardLeft = 0; }
    S.done = false; S.playing = true; S.started = true; S.lastTs = 0; invalidate();
  }
  function pause() { if (!S) return; S.playing = false; invalidate(); }
  function seekTo(ti, t) {
    if (!S) return;
    var T = turnSeconds();
    S.ti = clamp(Math.floor(num(ti, 0)), 0, nTurns() - 1); S.t = clamp(num(t, 0), 0, T); S.cardLeft = 0; S.lastHead = {};
    S.done = S.mode === 'replay' && S.ti >= nTurns() - 1 && S.t >= T;
    if (S.done) S.playing = false;
    invalidate();
  }
  function setProjection(p) {
    if (!S) return;
    S.proj = p === 'globe' ? 'globe' : 'theatre'; S.layout = null; S.hover = null; showTip(null); invalidate(); sync(); draw();
  }
  function setLayer(name, on) {
    if (!S || (name !== 'footprints' && name !== 'comms' && name !== 'weather')) return;
    S.layers[name] = on === undefined ? !layerOn(name) : !!on;
    S.layout = null; S.hover = null; showTip(null);
    if (S.visible) { S.dirty = false; sync(); draw(); } else S.dirty = true;
  }
  function toggleLegend(on) {
    S.legendOpen = on === undefined ? !S.legendOpen : !!on;
    if (S.legendOpen) drawLegend();
    setShown(S.dom.legend, S.legendOpen); setAttr(S.dom.bLegend, 'aria-expanded', S.legendOpen ? 'true' : 'false');
  }

  function logLines() {         // every feed line of every turn, in order
    var out = [];
    turns().forEach(function (tn, ti) { arr(tn && tn.log).forEach(function (l) { if (l) out.push({ ti: ti, t: clamp(num(l.t, 0), 0, turnSeconds()), tone: str(l.tone), text: str(l.text), sc: tn }); }); });
    return out;
  }
  function buildFeed() {
    var d = S.dom, lines = logLines(), sig = S.P.id + '|' + JSON.stringify(lines.map(function (l) { return [l.ti, l.t, l.tone, l.text]; }));
    if (S.feedSig === sig) return;
    S.feedSig = sig; d.feedList.textContent = ''; S.feedEls = []; S.feedNew = -1;
    var multi = turns().length > 1, lastTi = -1;
    d.feedEmpty = el('div', 'tm-empty', null, lines.length ? 'Events appear here as the clock runs.' : 'No events were logged.'); d.feedList.appendChild(d.feedEmpty);
    lines.forEach(function (l) {
      if (multi && l.ti !== lastTi) { var h = el('div', 'tm-th', null, 'TURN ' + str(l.sc.turn === undefined ? l.ti + 1 : l.sc.turn) + ' \u00b7 ' + clockAt(l.sc, 0)); h.hidden = true; d.feedList.appendChild(h); S.feedEls.push({ head: true, ti: l.ti, t: 0, e: h }); lastTi = l.ti; }
      var b = el('button', 'tm-line', { type: 'button', title: 'Jump to this moment' });
      b.style.setProperty('--tone', TONE[l.tone] || C.info);
      b.appendChild(el('i', '', null, clockAt(l.sc, l.t).replace(/^D\d+\s/, ''))); b.appendChild(el('span', '', null, l.text));
      b.hidden = true; b.addEventListener('click', function () { seekTo(l.ti, l.t); });
      d.feedList.appendChild(b); S.feedEls.push({ ti: l.ti, t: l.t, e: b });
    });
  }
  function syncFeed() {
    var newest = -1, any = false;
    for (var i = 0; i < S.feedEls.length; i++) {
      var f = S.feedEls[i], on = f.ti < S.ti || (f.ti === S.ti && f.t <= S.t + 1e-6);
      setShown(f.e, on);
      if (on && !f.head) { newest = i; any = true; }
    }
    setShown(S.dom.feedEmpty, !any);
    if (newest !== S.feedNew) {
      for (i = 0; i < S.feedEls.length; i++) if (!S.feedEls[i].head) setClass(S.feedEls[i].e, 'tm-new', i === newest);
      S.feedNew = newest;
      S.dom.feedList.scrollTop = S.dom.feedList.scrollHeight;
    }
  }
  function addMark(box, pct, tone, title, fn) {
    var m = el('button', 'tm-mark', { type: 'button', 'aria-label': title, title: title, tabindex: '-1' });
    m.style.left = pct + '%'; m.style.setProperty('--tone', tone); m.addEventListener('click', fn); box.appendChild(m);
  }
  function buildMarks() {
    var d = S.dom, T = turnSeconds(), sig, n = nTurns();
    if (S.mode === 'plan') {
      var groups = [];
      arr(S.P.options).forEach(function (o) {
        if (!o || o.kind !== 'sat' || !fin(o.tsec)) return;
        var g = null;
        groups.forEach(function (x) { if (x.asset === o.asset && Math.abs(x.t - o.tsec) < 420) g = x; });
        if (!g) { g = { asset: o.asset, t: o.tsec, ns: [], color: okColor((byId(S.P.satellites, o.asset) || {}).color || o.color, C.accent) }; groups.push(g); }
        g.ns.push(str(o.n));
      });
      sig = 'p|' + S.P.id + '|' + T + JSON.stringify(groups);
      if (sig === S.markSig) return;
      S.markSig = sig; d.pMarks.textContent = '';
      groups.forEach(function (g) {
        addMark(d.pMarks, clamp(g.t / T, 0, 1) * 100, g.color, str(g.asset) + ' pass ' + clockAt(S.P, g.t) + ' \u00b7 option' + (g.ns.length > 1 ? 's ' : ' ') + g.ns.join(', ') + ' (click to jump)', function () { S.playing = false; seekTo(0, g.t); });
      });
    } else {
      var lines = logLines(); sig = 'r|' + S.P.id + '|' + T + '|' + n + JSON.stringify(lines.map(function (l) { return [l.ti, l.t, l.tone]; }));
      if (sig === S.markSig) return;
      S.markSig = sig; d.rMarks.textContent = '';
      for (var i = 1; i < n; i++) { var s = el('span', 'tm-mark tm-sep'); s.style.left = (i / n * 100) + '%'; d.rMarks.appendChild(s); }
      lines.forEach(function (l) { addMark(d.rMarks, (l.ti * T + l.t) / (n * T) * 100, TONE[l.tone] || C.info, clockAt(l.sc, l.t) + ' \u00b7 ' + l.text, function () { seekTo(l.ti, l.t); }); });
      sig = n + '|' + S.P.id;
      if (S.chipSig !== sig) {
        S.chipSig = sig; d.rChips.textContent = ''; S.chipEls = [];
        if (n > 1) turns().forEach(function (tn, i) {
          var b = btn(d.rChips, 'T' + str(tn && tn.turn !== undefined ? tn.turn : i + 1), 'Jump to turn ' + str(tn && tn.turn !== undefined ? tn.turn : i + 1));
          b.addEventListener('click', function () { seekTo(i, 0); }); S.chipEls.push(b);
        });
      }
    }
  }
  function buildOptionButtons() {     // real, focusable buttons mirroring the canvas icons (keyboard and screen-reader path)
    var d = S.dom, opts = S.mode === 'plan' ? arr(S.P.options) : [], sig = S.P.id + '|' + opts.map(function (o) { return o ? o.key + ':' + o.status + ':' + (isSelected(o) ? 1 : 0) + (isTaken(o) ? 't' : '') : ''; }).join(',');
    if (S.optSig === sig) return;
    S.optSig = sig;
    var focusKey = document.activeElement && document.activeElement.getAttribute ? document.activeElement.getAttribute('data-key') : null;
    d.optBtns.textContent = '';
    opts.forEach(function (o) {
      if (!o) return;
      var tk = isTaken(o), no = optStatus(o) === 'no' || tk, b = el('button', '', { type: 'button', 'data-key': str(o.key), 'aria-pressed': isSelected(o) ? 'true' : 'false' },
        'Option ' + str(o.n) + ', ' + str(o.pir) + ': ' + str(o.label) + (optStatus(o) === 'no' ? '. Unavailable: ' + str(o.reason) : (tk ? '. In use: ' + str(o.taken_reason) : (isSelected(o) ? '. In your plan' : ''))));
      if (no) b.setAttribute('aria-disabled', 'true');
      b.addEventListener('focus', function () { var p = optionPoint(o.key); S.hover = { type: 'option', ref: o }; if (p) showTip(S.hover, p.x, p.y); invalidate(); });
      b.addEventListener('blur', function () { if (S.hover && S.hover.ref === o) { S.hover = null; showTip(null); invalidate(); } });
      b.addEventListener('click', function () { clickOption(o); });
      d.optBtns.appendChild(b);
      if (focusKey !== null && focusKey === str(o.key)) b.focus();
    });
  }
  function sync() {
    var d = S.dom, P = S.P, sc = scene(), T = turnSeconds(), plan = S.mode === 'plan', n = nTurns();
    setText(d.title, str(P.title || 'Operations map'));
    var tn = sc.turn !== undefined ? sc.turn : S.ti + 1;
    setText(d.clock, 'Turn ' + str(tn) + (fin(P.max_turn) ? (num(tn, 0) > P.max_turn ? ' (extension)' : ' of ' + P.max_turn) : '') + ' \u00b7 ' + (sc.clock0 ? str(sc.clock0) + ' to ' + str(sc.clock1 || clockAt(sc, T)) : clockAt(sc, 0) + ' to ' + clockAt(sc, T)));
    setText(d.badge, plan ? 'PLANNING' : (P.cumulative ? 'REPLAY \u00b7 ALL TURNS' : 'REPLAY')); setClass(d.badge, 'tm-rep', !plan);
    setAttr(d.bFoot, 'aria-pressed', layerOn('footprints') ? 'true' : 'false'); setAttr(d.bComms, 'aria-pressed', layerOn('comms') ? 'true' : 'false');
    setAttr(d.bWx, 'aria-pressed', layerOn('weather') ? 'true' : 'false'); setShown(d.bWx, !!wxOf(scene()));
    setAttr(d.bTheatre, 'aria-pressed', S.proj === 'theatre' ? 'true' : 'false'); setAttr(d.bGlobe, 'aria-pressed', S.proj === 'globe' ? 'true' : 'false');
    d.bReset.disabled = viewIsDefault();
    setShown(d.planBar, plan); setShown(d.repBar, !plan); setShown(d.feed, !plan);
    var playTxt = S.playing ? '\u23f8' : '\u25b6', playLab = S.playing ? 'Pause' : 'Play', now = clockAt(sc, S.t);
    var down = [];
    if (plan) {
      setText(d.pPlay, playTxt); setAttr(d.pPlay, 'aria-label', playLab + ' the turn clock'); d.pPlay.title = playLab;
      setAttr(d.pRange, 'max', T); if (+d.pRange.value !== Math.round(S.t)) d.pRange.value = Math.round(S.t);
      setAttr(d.pRange, 'aria-valuetext', now); setText(d.pNow, now);
      var k = selectedKeys().length;
      setText(d.pCount, 'Plan: ' + k + ' tasking' + (k === 1 ? '' : 's'));
      setText(d.pNat, fin(P.ready_assets) ? P.ready_assets + ' asset' + (P.ready_assets === 1 ? '' : 's') + ' ready' : '');
      arr(P.comms).forEach(function (c) { if (c && c.up === false) down.push(c); });
      setText(d.pComms, arr(P.comms).length ? 'Comms: ' + arr(P.comms).map(function (c) { return c ? str(c.channel) + (c.up === false ? ' DOWN' : ' UP') : ''; }).join(' \u00b7 ') : '');
      setClass(d.pComms, 'tm-bad', down.length > 0);
      var note = str(P.notice), showNote = note !== '' && note !== S.noticeOff;
      if (note === '') S.noticeOff = null;
      setText(d.toastText, note); setShown(d.toast, showNote);
      buildOptionButtons();
      setShown(d.card, false); setShown(d.sum, false);
    } else {
      setShown(d.toast, false);
      setText(d.rPlay, playTxt); setAttr(d.rPlay, 'aria-label', playLab); d.rPlay.title = playLab + ' (space)';
      d.rSpeed.forEach(function (b) { setAttr(b, 'aria-pressed', +b.getAttribute('data-speed') === S.speed ? 'true' : 'false'); });
      var gv = Math.round(S.ti * T + S.t);
      setAttr(d.rRange, 'max', n * T); if (+d.rRange.value !== gv) d.rRange.value = gv;
      setAttr(d.rRange, 'aria-valuetext', 'Turn ' + str(tn) + ' ' + now); setText(d.rNow, now);
      arr(S.chipEls).forEach(function (b, i) { setAttr(b, 'aria-pressed', i === S.ti ? 'true' : 'false'); });
      var nowDown = commsNet(sc) ? linksDownNow(sc, S.t) : null;                // an outage that starts mid-turn is announced when it starts
      arr(sc.comms).forEach(function (c) { if (c && (!nowDown || nowDown.indexOf(str(c.channel)) >= 0)) down.push(c); });
      buildFeed(); syncFeed();
      var card = S.cardLeft > 0;
      setShown(d.card, card);
      if (card) { setText(d.cardA, 'TURN ' + str(tn)); setText(d.cardB, clockAt(sc, 0)); }
      setShown(d.sum, S.done);
      if (S.done) {
        var a = { tasked: 0, collected: 0, lost: [], damaged: [], moved: [], rf: 0 };
        (P.cumulative ? turns() : [sc]).forEach(function (x) {
          var s = (x && x.summary) || {}; a.tasked += num(s.tasked, 0); a.collected += num(s.collected, 0); a.rf += num(s.reports_failed, 0);
          a.lost = a.lost.concat(arr(s.lost)); a.damaged = a.damaged.concat(arr(s.damaged)); a.moved = a.moved.concat(arr(s.moved));
        });
        var more = [];
        if (a.damaged.length) more.push('Damaged ' + a.damaged.length + ' (' + a.damaged.join(', ') + ')');
        if (a.moved.length) more.push('Re-based ' + a.moved.length + ' (' + a.moved.join(', ') + ')');
        if (a.rf > 0) more.push('Reports not delivered ' + a.rf);
        setText(d.sumMore, more.join(' \u00b7 ')); setShown(d.sumMore, more.length > 0); setClass(d.sumMore, 'tm-warn', more.length > 0);
        setText(d.sumText, (n > 1 ? 'All ' + n + ' turns' : 'Turn ' + str(tn)) + ' complete \u00b7 Tasked ' + a.tasked + ' \u00b7 Collected ' + a.collected);
        setText(d.sumLost, 'Aircraft lost ' + a.lost.length + (a.lost.length ? ' (' + a.lost.join(', ') + ')' : ''));
        setClass(d.sumLost, 'tm-bad', a.lost.length > 0);
      }
    }
    buildMarks();
    var sig = down.map(function (c) { return str(c.channel) + str(c.title); }).join('|');
    if (S.commSig !== sig) {
      S.commSig = sig; d.comms.textContent = '';
      down.forEach(function (c) { d.comms.appendChild(el('div', '', null, 'COMMS DOWN \u00b7 ' + str(c.channel) + (c.title ? ': ' + c.title : ''))); });
    }
  }

  /* ---------- layout, visibility ---------- */
  function reportHeight() {
    if (!S || !S.visible) return;
    var h = Math.ceil(S.dom.wrap.getBoundingClientRect().height);
    if (h > 0 && h !== S.lastH) { S.lastH = h; try { if (S.api && typeof S.api.setHeight === 'function') S.api.setHeight(h); } catch (e) { /* host gone */ } }
  }
  function layout(w) {
    var d = S.dom, replay = S.mode === 'replay', row = replay && w >= (S.wide ? 1280 : 980);      // the wide theatre needs the full width until the column is really wide
    setClass(d.main, 'tm-col', !row); setShown(d.feed, replay);
    var cw = Math.max(120, w - (row ? 278 : 0) - 2), H = w >= 1000 ? 560 : clamp(Math.round(w * 0.62), 420, 560);
    if (S.wide && w >= 1000) H = clamp(Math.round(cw * 0.49), 560, 860);      // the wide theatre is about 2:1, so a wide column gets a taller map (tall enough that the map box fills it)
    if (S.box) H = clamp(Math.ceil((S.box.n - S.box.s) * fitK(cw, H)), 380, H);  // and no taller than the map box at this width
    var dpr = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
    d.feed.style.height = row ? (H + 2) + 'px' : '';
    if (S.W !== cw || S.H !== H || S.dpr !== dpr) {
      S.W = cw; S.H = H; S.dpr = dpr;
      d.cv.width = Math.round(cw * dpr); d.cv.height = Math.round(H * dpr); d.cv.style.width = cw + 'px'; d.cv.style.height = H + 'px';
      S.baseKey = ''; S.layout = null; S.ctx = null;
      if (S.legendOpen) drawLegend();
    }
  }
  // Called on render, on resize and by the ResizeObserver: copes with a root that is display:none (0 px wide) when first rendered.
  function checkVisible() {
    if (!S) return;
    var w = S.dom.main.clientWidth, vis = w > 0 && S.dom.wrap.getClientRects().length > 0;      // content width, without the wrapper's padding
    if (!vis) { S.visible = false; if (S.raf) { window.cancelAnimationFrame(S.raf); S.raf = 0; } S.lastTs = 0; return; }
    var lm = S.mode + (S.wide ? 'w' : ''), was = S.visible, changed = !was || w !== S.wrapW || S.layoutMode !== lm;
    S.visible = true; S.wrapW = w; S.layoutMode = lm;
    if (changed) layout(w);
    if (S.autoPending) {                      // replay autoplay starts only once the view can actually be seen
      S.autoPending = false;
      if (!reducedMotion()) { S.cardLeft = nTurns() > 1 ? CARD_MS : 0; play(); }
    }
    if (changed || S.dirty) { S.dirty = false; sync(); draw(); }
    reportHeight();
    if (S.playing) invalidate();
  }

  /* ---------- interaction ---------- */
  function clickOption(o) {
    if (!S || S.mode !== 'plan' || !o) return;
    if (S.P.locked) return;
    if (optStatus(o) === 'no' || isTaken(o)) { S.hover = { type: 'option', ref: o }; var p = optionPoint(o.key); if (p) showTip(S.hover, p.x, p.y); invalidate(); return; }
    S.optim[o.key] = !isSelected(o);
    S.tipFor = null;
    try { if (S.api && typeof S.api.setValue === 'function') S.api.setValue({ type: 'toggle', key: o.key, nonce: Date.now() + Math.random() }); } catch (e) { /* host gone */ }
    S.dirty = true; sync(); draw();
    if (S.hover && S.hover.ref === o && S.ptr) showTip(S.hover, S.ptr.x, S.ptr.y);
  }
  function zoomBy(f, x, y) {
    if (S.proj === 'globe') S.gl.zoom *= f;
    else {
      x = x === undefined ? S.W / 2 : x; y = y === undefined ? S.H / 2 : y;
      var ll = makeView().inv(x, y);
      S.th.zoom = clamp(S.th.zoom * f, 1, 10);
      var V = makeView();
      S.th.lon = ll.lon - (x - S.W / 2) / V.kx; S.th.lat = ll.lat + (y - S.H / 2) / V.k;
    }
    clampView(); showTip(null); invalidate();
  }
  function stepTime(dir, big) {
    var T = turnSeconds(), n = nTurns(), g = clamp(S.ti * T + S.t + dir * (big ? T / 12 : T / 72), 0, n * T), ti = Math.min(n - 1, Math.floor(g / T));
    seekTo(ti, g - ti * T);
  }
  function togglePlay() { if (S.playing) pause(); else play(); }
  function restart() { seekTo(0, 0); S.cardLeft = nTurns() > 1 ? CARD_MS : 0; play(); }
  function ptrXY(ev) { var r = S.dom.cv.getBoundingClientRect(); return { x: ev.clientX - r.left, y: ev.clientY - r.top }; }
  function setHover(h, p) {
    var prev = S.hover;
    S.hover = h;
    setClass(S.dom.cv, 'tm-ptr', !!(h && h.type === 'option'));
    showTip(h, p.x, p.y);
    if ((prev && prev.ref) !== (h && h.ref)) invalidate();
  }
  function bind() {
    var d = S.dom, cv = d.cv, L = S.listeners = [];
    function on(t, ev, fn, opt) { t.addEventListener(ev, fn, opt); L.push([t, ev, fn, opt]); }
    on(cv, 'pointerdown', function (ev) {
      if (ev.button !== undefined && ev.button !== 0) return;
      var p = ptrXY(ev);
      S.down = { x: p.x, y: p.y, moved: false, id: ev.pointerId };
      try { cv.setPointerCapture(ev.pointerId); } catch (e) { /* synthetic pointer */ }
    });
    on(cv, 'pointermove', function (ev) {
      var p = ptrXY(ev); S.ptr = p;
      if (S.down) {
        var dx = p.x - S.down.x, dy = p.y - S.down.y;
        if (!S.down.moved && Math.abs(dx) + Math.abs(dy) < 5) return;
        if (!S.down.moved) { S.down.moved = true; S.drag = true; setClass(cv, 'tm-drag', true); showTip(null); S.hover = null; }
        var V = makeView();
        if (S.proj === 'globe') { S.gl.lon -= dx / V.R * R2D; S.gl.lat += dy / V.R * R2D; }
        else { S.th.lon -= dx / V.kx; S.th.lat += dy / V.k; }
        S.down.x = p.x; S.down.y = p.y; clampView(); invalidate();
        return;
      }
      setHover(hitAt(p.x, p.y), p);
    });
    function up(ev) {
      var dn = S.down; S.down = null;
      if (!dn) return;
      try { cv.releasePointerCapture(ev.pointerId); } catch (e) { /* not captured */ }
      if (dn.moved) { S.drag = false; setClass(cv, 'tm-drag', false); invalidate(); return; }
      if (ev.type === 'pointercancel') return;
      var p = ptrXY(ev), h = hitAt(p.x, p.y);
      S.ptr = p;
      if (h && h.type === 'option') { setHover(h, p); clickOption(h.ref); }
      else setHover(h, p);                                  // a tap shows the card for whatever is there
    }
    on(cv, 'pointerup', up); on(cv, 'pointercancel', up);
    on(cv, 'pointerleave', function () { if (!S.down) { S.ptr = null; setHover(null, { x: 0, y: 0 }); } });
    on(cv, 'wheel', function (ev) {
      ev.preventDefault();
      var p = ptrXY(ev), dz = ev.deltaMode === 1 ? ev.deltaY * 30 : ev.deltaY;
      zoomBy(Math.exp(-clamp(dz, -300, 300) * 0.0016), p.x, p.y);
    }, { passive: false });
    on(d.wrap, 'keydown', function (ev) {
      var tg = ev.target, tag = tg && tg.tagName, k = ev.key;
      if (ev.altKey || ev.ctrlKey || ev.metaKey) return;
      if (k === 'Escape') { toggleLegend(false); setHover(null, { x: 0, y: 0 }); return; }
      if (tag === 'INPUT') return;                                   // the range inputs handle their own arrows
      if (k === ' ' || k === 'Spacebar') { if (tag === 'BUTTON') return; ev.preventDefault(); togglePlay(); }
      else if (k === 'ArrowLeft') { ev.preventDefault(); stepTime(-1, ev.shiftKey); }
      else if (k === 'ArrowRight') { ev.preventDefault(); stepTime(1, ev.shiftKey); }
      else if (k === 'Home') { ev.preventDefault(); seekTo(0, 0); }
      else if (k === '+' || k === '=') zoomBy(1.25);
      else if (k === '-' || k === '_') zoomBy(0.8);
      else if (k === 'g' || k === 'G') setProjection(S.proj === 'globe' ? 'theatre' : 'globe');
      else if (k === 'f' || k === 'F') setLayer('footprints');
      else if (k === 'c' || k === 'C') setLayer('comms');
      else if (k === 'w' || k === 'W') setLayer('weather');
    });
    on(d.bTheatre, 'click', function () { setProjection('theatre'); });
    on(d.bGlobe, 'click', function () { setProjection('globe'); });
    on(d.bFoot, 'click', function () { setLayer('footprints'); }); on(d.bComms, 'click', function () { setLayer('comms'); }); on(d.bWx, 'click', function () { setLayer('weather'); });
    on(d.bReset, 'click', function () { resetView(S.proj); showTip(null); invalidate(); });
    on(d.bLegend, 'click', function () { toggleLegend(); });
    on(d.bLegendX, 'click', function () { toggleLegend(false); d.bLegend.focus(); });
    on(d.bToast, 'click', function () { S.noticeOff = str(S.P.notice); d.toast.hidden = true; reportHeight(); });
    on(d.pPlay, 'click', togglePlay); on(d.rPlay, 'click', togglePlay);
    on(d.rRestart, 'click', restart); on(d.bSumReplay, 'click', restart);
    d.rSpeed.forEach(function (b) { on(b, 'click', function () { S.speed = +b.getAttribute('data-speed') || 1; invalidate(); }); });
    on(d.pRange, 'input', function () { seekTo(0, +d.pRange.value); });
    on(d.rRange, 'input', function () { var T = turnSeconds(), g = +d.rRange.value, ti = Math.min(nTurns() - 1, Math.floor(g / T)); seekTo(ti, g - ti * T); });
    on(window, 'resize', checkVisible);
    if (typeof window.ResizeObserver === 'function') { S.ro = new window.ResizeObserver(function () { checkVisible(); }); S.ro.observe(S.root); S.ro.observe(d.wrap); }
    else S.poll = window.setInterval(checkVisible, 400);
    if (typeof window.IntersectionObserver === 'function') { S.io = new window.IntersectionObserver(function () { checkVisible(); }); S.io.observe(d.wrap); }
  }
  function destroy() {
    if (!S) return;
    if (S.raf) window.cancelAnimationFrame(S.raf);
    arr(S.listeners).forEach(function (l) { l[0].removeEventListener(l[1], l[2], l[3]); });
    if (S.ro) S.ro.disconnect();
    if (S.io) S.io.disconnect();
    if (S.poll) window.clearInterval(S.poll);
    if (S.dom && S.dom.wrap && S.dom.wrap.parentNode) S.dom.wrap.parentNode.removeChild(S.dom.wrap);
    S = null;
  }

  /* ---------- the view ---------- */
  function render(root, payload, api) {
    if (!root) return;
    payload = (payload && typeof payload === 'object') ? payload : {};
    if (!S || S.root !== root || !root.contains(S.dom.wrap)) {
      destroy();
      S = { root: root, proj: 'theatre', speed: 1, t: 0, ti: 0, playing: false, done: false, cardLeft: 0, optim: {}, hits: [], lastHead: {}, visible: false, W: 0, H: 0, sceneId: {}, feedEls: [], layers: { footprints: true, comms: false, weather: true }, dbg: { fp: 0, fpVis: 0, swaths: 0, fx: [], linksDown: [], reports: [], feats: [], parked: [], archive: [], net: { links: [] }, insets: [], far: [], trails: [], air: [], dimmed: [], focus: [], pulses: [], leaders: [] }, P: payload, ext: extentOf(payload), box: boxOf(payload), mode: 'plan' };
      resetView();
      S.dom = buildDom(root); S.cv = S.dom.cv;
      S.dom.optBtns = el('div', 'tm-sr', { role: 'group', 'aria-label': 'Collection options' }); S.dom.wrap.appendChild(S.dom.optBtns);
      bind();
    }
    var mode = payload.mode === 'replay' ? 'replay' : 'plan', fresh = payload.id !== S.sceneId || mode !== S.mode;
    var hoverKey = S.hover && S.hover.type === 'option' && S.hover.ref ? S.hover.ref.key : undefined;
    S.api = api || null; S.P = payload; S.mode = mode; S.ext = extentOf(payload); S.box = boxOf(payload); S.wide = isWide(S.ext); S.insC = null; S.portC = null;
    S.optim = {}; S.layout = null; S.tipFor = null; S.hover = null;
    if (fresh) {                                // a new scene: reset the clock and the camera (the projection choice is kept)
      S.sceneId = payload.id; S.t = 0; S.ti = 0; S.playing = false; S.done = false; S.cardLeft = 0; S.lastHead = {}; S.noticeOff = null;
      resetView(); S.autoPending = mode === 'replay'; S.dom.tip.hidden = true;
    } else {
      S.ti = clamp(S.ti, 0, nTurns() - 1); S.t = clamp(S.t, 0, turnSeconds());
      if (hoverKey !== undefined) { var o = null; arr(payload.options).forEach(function (x) { if (x && x.key === hoverKey) o = x; }); if (o) S.hover = { type: 'option', ref: o }; }
      if (S.hover && S.ptr) showTip(S.hover, S.ptr.x, S.ptr.y); else S.dom.tip.hidden = true;
    }
    clampView();
    S.dirty = true;
    checkVisible();
    CA.test = testHooks;
  }
  var testHooks = {
    drawIcon: drawIcon,
    view: 'tacmap',
    optionXY: function (key) {
      if (!S || !S.visible) return null;
      var p = optionPoint(key); if (!p) return null;
      var r = S.dom.cv.getBoundingClientRect();
      return { x: r.left + p.x, y: r.top + p.y };
    },
    state: function () {
      if (!S) return { mode: null, turnIndex: 0, t: 0, playing: false, projection: 'theatre', selected: [], done: false, visible: false, footprints: true, comms: true, fxActive: [], linksDown: [], reportsShown: [], footprintsDrawn: 0, focusPir: null, insetsDrawn: [] };
      var v = S.proj === 'globe' ? S.gl : S.th, shown = 0;
      S.feedEls.forEach(function (f) { if (!f.head && !f.e.hidden) shown++; });
      return { mode: S.mode, turnIndex: S.ti, t: S.t, playing: S.playing, projection: S.proj, selected: selectedKeys(), done: S.mode === 'replay' && S.done, visible: S.visible,
        turn: scene().turn, clock: clockAt(scene(), S.t), speed: S.speed, zoom: v.zoom, centre: [v.lat, v.lon], width: S.W, height: S.H, feedShown: shown, frames: S.drawn || 0,
        // what the last frame drew (the hooks that change time or layers redraw at once, so this is the current time)
        focusPir: focusPir(), insetsDrawn: S.dbg.insets.slice(), modifiers: (S.dbg.mods || []).slice(), threats: (S.dbg.threats || []).slice(), dimmedOptions: S.dbg.dimmed.slice(), focusSectors: S.dbg.focus.map(function (f) { return f.sector; }), wide: !!S.wide,
        footprints: layerOn('footprints'), comms: layerOn('comms'), footprintsDrawn: S.dbg.fp, footprintsOnScreen: S.dbg.fpVis, swathsDrawn: S.dbg.swaths,
        fxActive: S.dbg.fx.slice(), linksDown: S.dbg.linksDown.slice(), reportsShown: S.dbg.reports.map(function (r) { return { pir: r.pir, ok: r.ok, channel: r.channel, late: r.late, phase: r.phase, x: r.x, y: r.y }; }) };
    },
    seek: function (seconds) { if (!S) return; seekTo(S.ti, seconds); if (S.visible) { S.dirty = false; sync(); draw(); } },
    seekTurn: function (index, seconds) { if (!S) return; seekTo(index, seconds || 0); if (S.visible) { S.dirty = false; sync(); draw(); } },
    play: function () { play(); if (S && S.visible) sync(); },
    pause: function () { pause(); if (S && S.visible) sync(); },
    setProjection: function (p) { setProjection(p); },
    setLayer: function (name, on) { setLayer(name, on); },
    weather: function () { return S ? S.dbg.wx : null; },
    tutorial: function () { return S ? arr(S.dbg.tutorial).slice() : []; },
    commsPanel: function () { return S ? S.dbg.commsPanel : null; },
    legend: function () { return S && S.legendText ? S.legendText.slice() : []; },
    features: function () { return S ? S.dbg.feats.map(function (f) { return { sector: f.sector, pir: f.pir, state: f.state, label: f.label, drawn: f.drawn }; }) : []; },
    links: function () { return S ? S.dbg.net.links.slice() : []; },
    // geometry of the current view in canvas CSS pixels, for pixel checks: {width, height, dpr, globe, cx, cy, R}
    viewInfo: function () { if (!S || !S.W) return null; var V = makeView(); return { width: S.W, height: S.H, dpr: S.dpr, globe: !!V.globe, cx: V.cx, cy: V.cy, R: V.R, kmPx: V.kmPx }; },
    project: function (lat, lon, altKm) { if (!S || !S.W) return null; var a = makeView().p(lat, lon, altKm || 0); return { x: a.x, y: a.y, v: a.v }; },
    setZoom: function (z) { if (!S) return; if (S.proj === 'globe') S.gl.zoom = num(z, 1); else S.th.zoom = num(z, 1); clampView(); S.layout = null; if (S.visible) { S.dirty = false; sync(); draw(); } },
    setCentre: function (lat, lon) { if (!S) return; var v = S.proj === 'globe' ? S.gl : S.th; v.lat = num(lat, v.lat); v.lon = num(lon, v.lon); clampView(); S.layout = null; if (S.visible) { S.dirty = false; sync(); draw(); } },
    parked: function () { return S ? S.dbg.parked.slice() : []; },
    insets: function () { if (!S || !S.W || !S.visible) return []; return insetList(makeView()).map(function (I) { return { id: I.id, x: I.x, y: I.y, w: I.w, h: I.h, mapX: I.mx, mapY: I.my, mapW: I.mw, mapH: I.mh, kmPx: I.kmPx }; }); },
    insetProject: function (id, lat, lon) { if (!S || !S.W) return null; var I = byId(insetList(makeView()), id); if (!I) return null; var a = I.p(lat, lon); return { x: a.x, y: a.y }; },
    airborne: function () { return S ? S.dbg.air.slice() : []; },
    trails: function () { return S ? S.dbg.trails.slice() : []; },
    trays: function () { if (!S || S.mode !== 'plan' || !S.W || !S.visible) return []; return ensureLayout(makeView()).map(function (t) { return { pir: t.g.pir, sector: t.g.sid, x: t.x, y: t.y, w: t.w, h: t.h }; }); },
    leaders: function () { return S ? S.dbg.leaders.slice() : []; },
    takeoffPulses: function () { return S ? S.dbg.pulses.slice() : []; },
    farLabels: function () { return S ? S.dbg.far.slice() : []; },
    focusMarks: function () { return S ? S.dbg.focus.slice() : []; },
    scaleBar: function () { return S && S.scaleRect ? { x: S.scaleRect.x, y: S.scaleRect.y, w: S.scaleRect.w, h: S.scaleRect.h } : null; },
    archives: function () { return S ? S.dbg.archive.slice() : []; },
    labels: function () { return S && S.lbl ? S.lbl.slice() : []; },      // {s, x, y, w, h} plus inset: id for text inside an inset, covered: id for text partly hidden by one
    hits: function () { return S ? S.hits.map(function (h) { return { x: h.x, y: h.y, r: h.r, type: h.type, id: h.ref && (h.ref.key || h.ref.id || h.ref.asset || h.ref.label || h.ref.channel || h.ref.kind || h.ref.pir), flag: h.extra ? (h.extra.status || (h.extra.damaged ? 'damaged' : (h.extra.ferry ? 'ferry' : (h.extra.down ? 'down' : '')))) : '' }; }) : []; },
    setSpeed: function (v) { if (S) { S.speed = clamp(num(v, 1), 0.25, 64); invalidate(); } },
    taken: function () { return S ? arr(S.P.options).filter(function (o) { return o && isTaken(o); }).map(function (o) { return o.key; }) : []; }
  };
  CA.views.tacmap = { render: render, destroy: destroy };
  if (!CA.test) CA.test = testHooks;
})();
