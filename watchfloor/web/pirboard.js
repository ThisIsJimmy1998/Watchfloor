/* pirboard.js : intelligence requirements board (window.CA.views.pirboard).
   One clickable tile per Priority Intelligence Requirement plus a detail panel for the selected one.
   Plain ES2017, one IIFE, no libraries, no network, no image files: every icon is inline SVG drawn in code.
   The board shows only what the payload carries. It never rates evidence and never decides a result. */
(function () {
  'use strict';
  var CA = window.CA = window.CA || {}; CA.views = CA.views || {};

  var FONT = 'system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif';
  var MONO = 'ui-monospace,SFMono-Regular,Menlo,Consolas,"Liberation Mono",monospace';
  var MIN_TILE = 196, GAP = 10, PAD = 12, TWO_COL = 860, MAX_SEGS = 12;
  var S = null;            // the single module-level view state (survives every render call)
  var lastNonce = 0;

  /* ---------- small utilities ---------- */
  function arr(v) { return Array.isArray(v) ? v : []; }
  function str(v) { return v === null || v === undefined ? '' : String(v); }
  function fin(v) { return typeof v === 'number' && isFinite(v); }
  function h(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined && text !== null) e.textContent = str(text); return e; }
  function add(parent) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) parent.appendChild(arguments[i]); return parent; }
  function setClass(e, cls, on) { if (on) e.classList.add(cls); else e.classList.remove(cls); }
  function plural(n, word) { return n + ' ' + word + (n === 1 ? '' : 's'); }
  function upper(v) { return str(v).replace(/_/g, ' ').toUpperCase(); }
  function reducedMotion() { try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; } }
  function nonce() { var n = Date.now() + Math.random(); if (n <= lastNonce) n = lastNonce + 0.001; lastNonce = n; return n; }

  /* ---------- drawn icons (inline SVG; the shapes match the map's target icons) ---------- */
  function pts(list) { return list.map(function (p) { return (Math.round(p[0] * 1000) / 10) + ',' + (Math.round(p[1] * 1000) / 10); }).join(' '); }
  function arc(cx, cy, r, a0, a1) {
    var f = function (v) { return Math.round(v * 10) / 10; };
    return 'M' + f(cx + r * Math.cos(a0)) + ' ' + f(cy + r * Math.sin(a0)) + 'A' + r + ' ' + r + ' 0 0 1 ' + f(cx + r * Math.cos(a1)) + ' ' + f(cy + r * Math.sin(a1));
  }
  var LINE = ' fill="none" stroke="currentColor" stroke-linecap="butt" ';
  var ICONS = {
    // The shapes are the map's (tacmap.js ICON.*), on a 100-unit box.
    // Type 071 amphibious transport dock, bow right
    ship: '<g transform="translate(0 6)"><polygon points="' + pts([[-0.5, -0.05], [0.32, -0.05], [0.5, -0.1], [0.42, 0.19], [-0.48, 0.19]]) + '"/>' +
      '<rect x="-4" y="-22" width="30" height="18"/><polygon points="' + pts([[0.06, -0.22], [0.08, -0.3], [0.22, -0.3], [0.24, -0.22]]) + '"/>' +
      '<rect x="-2" y="-31" width="5.5" height="10"/><rect x="35" y="-11" width="5" height="7"/><path d="M15 -30V-46M10 -39H20"' + LINE + 'stroke-width="4"/></g>',
    // Type 052D destroyer, bow right
    warship: '<g transform="translate(0 8)"><polygon points="' + pts([[-0.5, 0.04], [0.36, 0.04], [0.5, -0.03], [0.41, 0.19], [-0.47, 0.19]]) + '"/>' +
      '<polygon points="' + pts([[0.05, 0.04], [0.07, -0.13], [0.2, -0.13], [0.25, 0.04]]) + '"/><polygon points="' + pts([[0.09, -0.13], [0.105, -0.29], [0.15, -0.29], [0.175, -0.13]]) + '"/>' +
      '<polygon points="' + pts([[-0.1, 0.04], [-0.085, -0.11], [-0.01, -0.11], [0.005, 0.04]]) + '"/><rect x="-36" y="-6" width="16" height="10"/><rect x="30" y="-3" width="6" height="7"/>' +
      '<path d="M12.7 -29V-43M8.5 -37H17M-17 -6V-27M-22 -21H-12M36 -0.5L45 -4.5"' + LINE + 'stroke-width="4"/></g>',
    // steel-hulled trawlers, top view, bow right
    boats: [[-0.2, -0.25, 0.44], [0.14, 0, 0.52], [-0.2, 0.25, 0.44]].map(function (b) {
      var x = b[0] * 100, y = b[1] * 100, l = b[2] * 100, f = function (v) { return Math.round(v * 10) / 10; };
      return '<path d="M' + f(x - l / 2) + ' ' + f(y - 7.5) + 'L' + f(x + l * 0.15) + ' ' + f(y - 8.5) + 'Q' + f(x + l * 0.42) + ' ' + f(y - 7) + ' ' + f(x + l / 2) + ' ' + f(y) +
        'Q' + f(x + l * 0.42) + ' ' + f(y + 7) + ' ' + f(x + l * 0.15) + ' ' + f(y + 8.5) + 'L' + f(x - l / 2) + ' ' + f(y + 7.5) + 'Z"/>' +
        '<rect x="' + f(x - l * 0.32) + '" y="' + f(y - 4.5) + '" width="' + f(l * 0.26) + '" height="9" fill="#0a1017" fill-opacity=".6"/>';   // pilot house
    }).join(''),
    // air-search radar: planar array on a mast, with its emissions
    radar: '<polygon points="' + pts([[-0.26, 0.45], [0.22, 0.45], [0.15, 0.31], [-0.19, 0.31]]) + '"/><rect x="-5.5" y="0" width="7" height="31"/>' +
      '<polygon points="' + pts([[-0.4, -0.3], [0.1, -0.37], [0.15, 0.0], [-0.35, 0.07]]) + '"/>' +
      '<path d="M-23.5 -32.5L-18.5 4.5M-7 -35L-2 2.2M-37.5 -11.5L12.5 -18.5" fill="none" stroke="#0a1017" stroke-opacity=".7" stroke-width="2.6"/>' +
      '<path d="' + arc(18, -19, 14, -1.05, 0.6) + arc(18, -19, 27, -0.95, 0.5) + '"' + LINE + 'stroke-width="4"/>',
    // nuclear attack submarine on the surface, bow right
    sub: '<g transform="translate(0 4)"><path d="M-50 10Q-40 2 -26 2L30 2Q50 3 50 12Q50 22 30 22L-26 22Q-40 20 -50 12Z"/>' +
      '<polygon points="' + pts([[0.0, 0.02], [0.025, -0.17], [0.19, -0.17], [0.23, 0.02]]) + '"/><polygon points="' + pts([[-0.47, 0.07], [-0.44, -0.1], [-0.38, -0.1], [-0.35, 0.04]]) + '"/>' +
      '<path d="M9 -17V-34M14 -17V-28"' + LINE + 'stroke-width="3.5"/></g>',
    // cutter-suction dredger, working end right
    dredger: '<rect x="-42" y="6" width="72" height="16"/><rect x="-20" y="-12" width="26" height="18"/><rect x="-14" y="-22" width="13" height="10"/>' +
      '<rect x="-38.5" y="-44" width="4" height="78"/><rect x="-30" y="-44" width="4" height="78"/>' +
      '<polygon points="' + pts([[0.28, 0.08], [0.5, 0.3], [0.46, 0.36], [0.24, 0.16]]) + '"/><circle cx="47" cy="34" r="5.5"/>' +
      '<path d="M14 6L36 -26L30 6"' + LINE + 'stroke-width="4"/><path d="M36 -26L46 28"' + LINE + 'stroke-width="2.2"/>',
    // generic point of interest: reticle
    target: '<circle cx="0" cy="0" r="30"' + LINE + 'stroke-width="7"/><path d="M0 -18V-48M0 18V48M-18 0H-48M18 0H48"' + LINE + 'stroke-width="7"/>'
  };
  // Warships and submarines use the map's scale side profiles (tacmap.js SHIPS), so the board and the map agree.
  function shipSvg(icon) {
    var P = window.CA && window.CA.shipProfiles, K = window.CA && window.CA.shipIconKeys, S0 = P && K && P[K[icon]];
    if (!S0) return '';
    var W = 1.75, V = 1.3, WL = 0.17, xy = function (p) { return [(p[0] / S0.L - 0.5) * W, WL - V * p[1] / S0.L * W]; };
    return S0.parts.map(function (pp) { return '<polygon points="' + pts(pp.map(xy)) + '"/>'; }).join('') +
      S0.lines.map(function (ln) { var a = xy(ln[0]), c = xy(ln[1]); return '<path d="M' + (a[0] * 100).toFixed(1) + ' ' + (a[1] * 100).toFixed(1) + 'L' + (c[0] * 100).toFixed(1) + ' ' + (c[1] * 100).toFixed(1) + '"' + LINE + 'stroke-width="2.6"/>'; }).join('');
  }
  var GLYPHS = {     // 12 x 12 status marks
    open: '<circle cx="6" cy="6" r="4"' + LINE + 'stroke-width="1.7"/>',
    due: '<path fill-rule="evenodd" fill="currentColor" d="M6 0.4L11.8 11H0.2ZM5.3 4.2H6.7V7.6H5.3ZM5.3 8.4H6.7V9.8H5.3Z"/>',   // warning triangle with a cut-out exclamation mark
    reported: '<path d="M1.8 6.4L4.8 9.4L10.4 2.8"' + LINE + 'stroke-width="2"/>',
    closed: '<rect x="2" y="2" width="8" height="8" rx="1" fill="currentColor"/>',
    expired: '<path d="M2.4 2.4L9.6 9.6M9.6 2.4L2.4 9.6"' + LINE + 'stroke-width="2"/>',
    partial: '<path d="M6 1.2A4.8 4.8 0 0 0 6 10.8Z" fill="currentColor"/><circle cx="6" cy="6" r="4.4"' + LINE + 'stroke-width="1.4"/>',
    dot: '<circle cx="6" cy="6" r="3.4" fill="currentColor"/>',
    caret: '<polygon points="3,1.6 10,6 3,10.4" fill="currentColor"/>',
    dash: '<path d="M2.5 6H9.5"' + LINE + 'stroke-width="1.8"/>'
  };
  GLYPHS.tick = GLYPHS.reported; GLYPHS.cross = GLYPHS.expired;
  function svgBox(cls, markup) { var e = h('span', cls); e.setAttribute('aria-hidden', 'true'); e.innerHTML = markup; return e; }   // markup is built from constants only
  function glyph(name, cls) {
    return svgBox('pb-g' + (cls ? ' ' + cls : ''), '<svg viewBox="0 0 12 12" width="12" height="12" focusable="false">' + (GLYPHS[name] || GLYPHS.dot) + '</svg>');
  }
  var FEAT = {       // same reading as the map: suspected, confirmed threat, identified as no threat, identified as a different threat
    suspected: { word: 'SUSPECTED', say: 'suspected, not confirmed', tag: '?' },
    confirmed: { word: 'CONFIRMED', say: 'confirmed', tag: 'dot' },
    benign: { word: 'NOT A THREAT', say: 'identified, not a threat', tag: 'tick' },
    other: { word: 'DIFFERENT THREAT', say: 'identified as a different threat', tag: '!' }
  };
  function featState(ft) { var s = str(ft && ft.state); return FEAT[s] ? s : 'suspected'; }
  function featIcon(ft, size) {
    var st = featState(ft), name = (ICONS[str(ft && ft.icon)] || shipSvg(str(ft && ft.icon))) ? str(ft.icon) : 'target', tag = FEAT[st].tag;
    var box = svgBox('pb-ico pb-f-' + st, '<svg viewBox="' + (shipSvg(name) ? '-90 -56 180 112' : '-56 -56 112 112') + '" width="' + size + '" height="' + size + '" focusable="false"><g fill="currentColor">' + (shipSvg(name) || ICONS[name]) + '</g></svg>');
    box.setAttribute('data-icon', name);
    var t = h('span', 'pb-tag');
    if (tag.length === 1) t.textContent = tag; else t.appendChild(glyph(tag));
    box.appendChild(t);
    return box;
  }

  /* ---------- how a requirement reads ---------- */
  var ST = {
    open: { key: 'open', label: 'OPEN', glyph: 'open', say: 'open' },
    due: { key: 'due', label: 'DUE NOW', glyph: 'due', say: 'due now' },
    reported: { key: 'reported', label: 'REPORTED', glyph: 'reported', say: 'reported' },
    closed: { key: 'closed', label: 'CLOSED', glyph: 'closed', say: 'closed' },
    expired: { key: 'expired', label: 'EXPIRED', glyph: 'expired', say: 'expired' }
  };
  function statusOf(p) {
    var s = str(p.status).toLowerCase();
    if ((s === 'open' || !s) && p.due_now) return ST.due;
    return ST[s] || { key: 'open', label: upper(s) || 'OPEN', glyph: 'open', say: s || 'open' };
  }
  function isOpen(p) { var s = str(p.status).toLowerCase(); return s === 'open' || !s; }
  function dueWords(p) {
    if (p.due_now) return 'DUE THIS TURN';
    if (fin(p.deadline)) return (isOpen(p) ? 'DUE TURN ' : 'DEADLINE TURN ') + p.deadline;
    return 'NO DEADLINE';
  }
  function leftWords(p) {
    if (p.due_now || !isOpen(p) || !fin(p.turns_left)) return '';
    return p.turns_left + (p.turns_left === 1 ? ' TURN' : ' TURNS') + ' LEFT';
  }
  function statusChip(p) { var st = statusOf(p); return add(h('span', 'pb-chip pb-c-' + st.key), glyph(st.glyph), h('span', 'pb-chipt', st.label)); }
  function priBadge(p) { return fin(p.priority) ? h('span', 'pb-pri' + (p.priority === 1 ? ' pb-p1' : ''), 'P' + p.priority) : null; }
  // The turn track: one segment per turn of the exercise. Elapsed turns are dim, the turns still available up to the
  // deadline are lit, the deadline turn is the tall segment and the current turn is outlined.
  function track(p, turn, maxTurn) {
    if (!fin(maxTurn) || maxTurn < 1 || maxTurn > MAX_SEGS || !fin(p.deadline)) return null;
    var t = h('span', 'pb-track'), open = isOpen(p);
    t.setAttribute('aria-hidden', 'true');
    for (var i = 1; i <= maxTurn; i++) {
      var c = 'pb-seg';
      if (i < turn) c += ' pb-past'; else if (i <= p.deadline && open) c += ' pb-left';
      if (i === p.deadline) c += ' pb-dlm';
      if (i === turn) c += ' pb-now';
      t.appendChild(h('span', c));
    }
    return t;
  }
  var COV = { covered: 'tick', partial: 'partial', gap: 'cross' };
  // Compact collection state for a tile: [{glyph, tone, text}]
  function collectItems(p) {
    var c = p.coverage, tasked = arr(p.tasked), res = arr(p.results), out = [];
    if (c && typeof c === 'object') {
      var parts = [str(c.text) || upper(c.status)];
      if (fin(c.options)) parts.push(c.options + ' feasible');
      if (fin(c.identifying)) parts.push(c.identifying + ' can identify');
      out.push({ glyph: COV[c.status] || 'dot', tone: str(c.status), text: parts.join(' \u00b7 ') });
      if (tasked.length) out.push({ glyph: 'caret', tone: 'tasked', text: tasked.length + ' in plan: ' + tasked.map(function (t) { return str(t && (t.asset || t.label)); }).join(', ') });
    } else if (res.length) {
      res.forEach(function (r) { r = r || {}; out.push({ glyph: r.ok ? 'tick' : 'cross', tone: r.ok ? 'covered' : 'gap', text: str(r.asset) + ': ' + str(r.text) }); });
    } else if (tasked.length) {
      out.push({ glyph: 'caret', tone: 'tasked', text: 'Tasked: ' + tasked.map(function (t) { return str(t && (t.asset || t.label)); }).join(', ') });
    } else out.push({ glyph: 'dash', tone: 'none', text: 'Nothing tasked' });
    return out;
  }
  function badge(cls, text) { return h('span', 'pb-b' + (cls ? ' ' + cls : ''), text); }
  function reportFailed(r) { return !!r && r.delivered === false && upper(r.decision) !== 'WITHHOLD'; }
  function indicators(p) {
    var box = h('span', 'pb-ind'), ev = arr(p.evidence), pend = arr(p.pending), rep = p.report;
    if (p['new']) box.appendChild(badge('pb-b-new', 'NEW'));
    if (p.injected) box.appendChild(badge('pb-b-inj', 'INJECT'));
    if (p.extended) box.appendChild(badge('pb-b-inj', 'EXTENDED'));
    if (ev.length) {
      box.appendChild(badge('pb-b-ev', 'EVIDENCE ' + ev.length));
      if (ev.some(function (e) { return e && e.identifies; })) box.appendChild(badge('pb-b-id', 'ID SOURCE HELD'));
      var stale = ev.filter(function (e) { return e && e.stale; }).length;
      if (stale) box.appendChild(badge('pb-b-stale', stale === ev.length ? 'STALE' : 'STALE ' + stale));
    } else box.appendChild(badge('', 'NO EVIDENCE'));
    if (pend.length) box.appendChild(badge('pb-b-pend', 'PENDING ' + pend.length));
    if (rep) box.appendChild(badge(reportFailed(rep) ? 'pb-b-fail' : 'pb-b-rep', reportFailed(rep) ? 'REPORT NOT DELIVERED' : 'REPORT V' + str(rep.version || 1)));
    return box;
  }
  function ariaFor(p, P) {
    var st = statusOf(p), ft = p.feature || {}, ev = arr(p.evidence), bits = [str(p.id)];
    if (fin(p.priority)) bits.push('priority ' + p.priority);
    bits.push(st.say);
    var s = bits.join(', ') + '. ' + str(p.question) + ' Sector ' + str(p.sector) + ', ' + str(p.sector_name) + '. ' + str(ft.label) + ' (' + FEAT[featState(ft)].say + '). ';
    s += p.due_now ? 'Due now' : (fin(p.deadline) ? 'Deadline turn ' + p.deadline : 'No deadline');
    if (p.deadline_clock) s += ', ' + str(p.deadline_clock);
    if (leftWords(p)) s += ', ' + leftWords(p).toLowerCase();
    s += '. ' + (ev.length ? plural(ev.length, 'evidence item') + ' held' : 'No evidence') + (p.report ? ', report filed' : '') + '. Next: ' + str(p.action) + '.';
    return s;
  }

  /* ---------- styles (all scoped under .pb, injected once) ---------- */
  var CSS = [
    '.pb{box-sizing:border-box;width:100%;padding:10px ' + PAD + 'px 12px;background:#0e1117;color:#e6edf3;font:13px/1.4 ' + FONT + ';overflow:hidden;overflow-wrap:anywhere;-webkit-font-smoothing:antialiased}',
    '.pb *{box-sizing:border-box}',
    '.pb [hidden]{display:none!important}',
    '.pb svg{display:block}',
    '.pb-g{display:inline-flex;flex:none;width:12px;height:12px}',
    /* v11: level of intelligence and the collectors that meet it */
    '.pb-lvr{display:flex;flex-wrap:wrap;align-items:center;gap:4px 7px;margin:2px 0 1px}',
    '.pb-lvl{display:inline-flex;align-items:baseline;gap:5px;padding:1px 7px;border-radius:4px;border:1px solid #34475c;background:#0b1118}',
    '.pb-lvw{font:700 10px ' + MONO + ';letter-spacing:1.3px}',
    '.pb-lvb{font-size:10px;color:#8496aa}',
    '.pb-lv-identify .pb-lvw{color:#7fd3fa}.pb-lv-classify .pb-lvw{color:#c9a7ff}.pb-lv-target .pb-lvw{color:#ff9e7a}',
    '.pb-lv-identify{border-color:#22536b}.pb-lv-classify{border-color:#4b3a72}.pb-lv-target{border-color:#6e3826}',
    '.pb-lvn{font-size:11px;color:#9fb0c3}',
    '.pb-mdots{display:flex;flex-wrap:wrap;gap:3px;flex:1 0 100%}',
    '.pb-md{font:600 10px ' + MONO + ';padding:0 5px;border-radius:9px;border:1.5px solid;line-height:15px;white-space:nowrap}',
    '.pb-md-green{border-color:#3fb950;color:#8be59a}.pb-md-yellow{border-color:#f0b429;color:#f6cd6a}',
    '.pb-md-none{border-color:#ff5252;color:#ff9a9a;font-family:inherit;font-weight:500}',
    /* header strip */
    '.pb-head{display:flex;align-items:center;gap:8px 14px;flex-wrap:wrap;padding:8px 12px 9px;background:linear-gradient(180deg,#141c28,#0f1620);border:1px solid #263445;border-left:3px solid #4fc3f7;border-radius:8px}',
    '.pb-title{font-size:13px;font-weight:700;letter-spacing:2.2px;white-space:nowrap}',
    '.pb-turn{font:600 12px ' + MONO + ';letter-spacing:1px;color:#4fc3f7;white-space:nowrap}',
    '.pb-phase{font:700 10px ' + MONO + ';letter-spacing:1.4px;color:#9fb0c3;border:1px solid #34475c;border-radius:3px;padding:1px 6px;white-space:nowrap}',
    '.pb-stats{display:flex;flex-wrap:wrap;gap:6px;flex:1 0 100%;min-width:0}',
    '.pb-stat{display:flex;flex:1 1 auto;align-items:baseline;gap:7px;padding:4px 10px;border:1px solid #263445;border-radius:5px;background:#0b1118;min-width:0}',
    '.pb-sk{font-size:10px;font-weight:600;letter-spacing:1.2px;color:#8496aa;white-space:nowrap}',
    '.pb-sv{font:700 14px ' + MONO + ';color:#e6edf3;white-space:nowrap}',
    '.pb-sx2{font:600 11px ' + MONO + ';color:#ff8a8a}',
    '.pb-stat.pb-zero .pb-sv{color:#6f8196}',
    '.pb-stat.pb-warn{border-color:#7a5c14;background:#1d1809}.pb-stat.pb-warn .pb-sk,.pb-stat.pb-warn .pb-sv{color:#f0b429}',
    '.pb-stat.pb-bad{border-color:#8c2f2f;background:#200f10}.pb-stat.pb-bad .pb-sk,.pb-stat.pb-bad .pb-sv{color:#ff5252}',
    '.pb-stat.pb-grow{flex-grow:3}',
    /* tiles */
    '.pb-grid{display:grid;gap:' + GAP + 'px;margin-top:10px}',
    '.pb-tile{-webkit-appearance:none;appearance:none;position:relative;display:flex;flex-direction:column;gap:7px;min-width:0;margin:0;padding:9px 11px 10px 14px;text-align:left;font:inherit;color:inherit;cursor:pointer;--rail:#4fc3f7;--dl:#4fc3f7;background:linear-gradient(180deg,#141c28,#10171f);border:1px solid #263445;border-radius:8px;transition:transform .12s ease,box-shadow .12s ease,border-color .12s ease}',
    '.pb-tile>span{display:flex}',
    '@supports (grid-template-rows:subgrid){.pb-tile{display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:subgrid;grid-row:span 7;gap:0;row-gap:7px;align-items:start}.pb-tile>.pb-act{align-self:end}.pb-tile>.pb-dl{align-self:end}}',
    '.pb-tile:before{content:"";position:absolute;left:-1px;top:-1px;bottom:-1px;width:5px;border-radius:8px 0 0 8px;background:var(--rail)}',
    '.pb-tile:hover{transform:translateY(-2px);border-color:#55789c;box-shadow:0 7px 18px rgba(0,0,0,.5),0 0 14px -4px rgba(79,195,247,.55)}',
    '.pb-tile:active{transform:translateY(0)}',
    '.pb-tile:focus{outline:none}',
    '.pb-tile:focus-visible{outline:2px solid #fff;outline-offset:2px}',
    '.pb-tile.pb-sel{border-color:#4fc3f7;background:linear-gradient(180deg,#16283a,#101b27);box-shadow:0 0 0 1px #4fc3f7,0 0 20px -4px rgba(79,195,247,.75)}',
    '.pb-tile.pb-sel:after{content:"";position:absolute;left:50%;bottom:-8px;width:12px;height:12px;margin-left:-6px;background:#101b27;border:solid #4fc3f7;border-width:0 2px 2px 0;transform:rotate(45deg)}',
    '.pb-s-due{--rail:#f0b429;--dl:#f0b429;border-color:#806118;background:linear-gradient(180deg,#261f0d,#131921 62%)}',
    '.pb-s-reported{--rail:#3fb950;--dl:#5c6b7d}',
    '.pb-s-closed{--rail:#5c6b7d;--dl:#5c6b7d;background:#10151c}',
    '.pb-s-expired{--rail:#ff5252;--dl:#ff5252;background:repeating-linear-gradient(135deg,#171317,#171317 8px,#1c1418 8px,#1c1418 16px)}',
    '.pb-s-closed .pb-ico svg,.pb-s-expired .pb-ico svg{opacity:.62}',
    '.pb-th{align-items:center;gap:7px;flex-wrap:wrap}',
    '.pb-id{font:700 15px ' + MONO + ';letter-spacing:.5px;white-space:nowrap}',
    '.pb-pri{font:700 11px ' + MONO + ';padding:1px 5px;border-radius:3px;border:1px solid #6f8196;color:#c5d1de;white-space:nowrap}',
    '.pb-p1{background:#e6edf3;border-color:#e6edf3;color:#0e1117}',
    '.pb-chip{display:inline-flex;align-items:center;gap:5px;margin-left:auto;padding:2px 8px 2px 6px;border-radius:10px;border:1px solid;font-size:10.5px;font-weight:700;letter-spacing:1px;white-space:nowrap}',
    '.pb-c-open{color:#7fd3fa;border-color:#2f6d8c;background:#0c1a24}',
    '.pb-c-due{color:#1a1300;border-color:#f0b429;background:#f0b429}',
    '.pb-c-reported{color:#6fdc80;border-color:#2c6b38;background:#0d1d12}',
    '.pb-c-closed{color:#aab7c6;border-color:#46566a;background:#151c25}',
    '.pb-c-expired{color:#ff8a8a;border-color:#8c2f2f;background:#200f10}',
    '.pb-tb{gap:11px;align-items:flex-start}',
    '.pb-ico{position:relative;display:flex;flex:none;align-items:center;justify-content:center;width:54px;height:54px;border-radius:7px;border:1.5px solid;background:#0a1017}',
    '.pb-f-suspected{color:#ffb4a2;border-color:#b58a22;border-style:dashed}',
    '.pb-f-confirmed{color:#ff4d4d;border-color:#ff5252;background:radial-gradient(circle,#3a1214,#170b0d 75%);box-shadow:0 0 10px -3px #ff5252}',
    '.pb-f-benign{color:#8fb8a0;border-color:#2f7d42}',
    '.pb-f-other{color:#f0b429;border-color:#f0b429;background:#1c1608}',
    '.pb-tag{position:absolute;right:-6px;top:-6px;display:flex;align-items:center;justify-content:center;width:17px;height:17px;border-radius:9px;border:1px solid;background:#0e1117;font:700 11px/1 ' + MONO + '}',
    '.pb-f-suspected .pb-tag{color:#ffd166;border-color:#b58a22}.pb-f-confirmed .pb-tag{color:#ff5252}.pb-f-benign .pb-tag{color:#3fb950}.pb-f-other .pb-tag{color:#f0b429}',
    '.pb-tag .pb-g,.pb-tag svg{width:9px;height:9px}',
    '.pb-wh{display:flex;flex-direction:column;gap:4px;min-width:0;padding-top:1px}',
    '.pb-sec{display:flex;gap:6px;align-items:center;min-width:0}',
    '.pb-secl{flex:none;width:18px;height:18px;border:1px solid #4fc3f7;border-radius:3px;color:#4fc3f7;font:700 11px/16px ' + MONO + ';text-align:center}',
    '.pb-secn{font-size:10.5px;font-weight:600;letter-spacing:1px;text-transform:uppercase;color:#9fb0c3;line-height:1.25}',
    '.pb-feat{font-size:13.5px;font-weight:600;line-height:1.25}',
    '.pb-q{font-size:12px;line-height:1.35;color:#9fb0c3}',
    '.pb-dl{flex-direction:column;gap:5px;padding-top:8px;border-top:1px solid #1e2a39}',
    '.pb-track{display:flex;gap:6px;align-items:flex-end;height:13px;padding:0 2px 1px}',
    '.pb-seg{flex:1 1 0;height:6px;border-radius:1.5px;border:1px solid #4a6079;background:#0b1118}',
    '.pb-seg.pb-past{background:#3a4c62;border-color:#3a4c62}',
    '.pb-seg.pb-left{background:var(--dl);border-color:var(--dl)}',
    '.pb-seg.pb-dlm{height:12px;border-color:var(--dl)}',
    '.pb-seg.pb-now{outline:1px solid #e6edf3;outline-offset:1px}',
    '.pb-leg{margin-top:5px;font-size:11px;color:#8496aa}',
    '.pb-dlt{display:flex;flex-wrap:wrap;gap:1px 8px;align-items:baseline}',
    '.pb-due{font-size:12px;font-weight:700;letter-spacing:.8px;white-space:nowrap}',
    '.pb-s-due .pb-due,.pb-det.pb-s-due .pb-due{color:#f0b429}',
    '.pb-clk{font:12px ' + MONO + ';color:#c5d1de;white-space:nowrap}',
    '.pb-rem{margin-left:auto;font-size:10.5px;font-weight:600;letter-spacing:.8px;color:#9fb0c3;white-space:nowrap}',
    '.pb-col{flex-direction:column;gap:3px}',
    '.pb-ci{display:flex;gap:6px;align-items:flex-start;font-size:12px;line-height:1.35;color:#c5d1de}',
    '.pb-ci .pb-g{margin-top:2px;color:#8496aa}',
    '.pb-t-covered .pb-g{color:#3fb950}.pb-t-partial .pb-g{color:#f0b429}.pb-t-gap .pb-g{color:#ff5252}.pb-t-tasked .pb-g{color:#4fc3f7}',
    '.pb-t-gap .pb-cit{color:#ff9d9d}.pb-t-partial .pb-cit{color:#f3cf7a}',
    '.pb-ind{flex-wrap:wrap;gap:4px}',
    '.pb-b{font:600 10px ' + MONO + ';letter-spacing:.6px;padding:1px 6px;border-radius:3px;border:1px solid #2c3b4e;background:#0b1118;color:#8496aa;white-space:nowrap}',
    '.pb-b-ev{color:#e6edf3;border-color:#46566a}',
    '.pb-b-id{color:#6fdc80;border-color:#2c6b38}',
    '.pb-b-stale{color:#f0b429;border-color:#6b5215;border-style:dashed}',
    '.pb-b-pend{color:#7fd3fa;border-color:#2f6d8c;border-style:dashed}',
    '.pb-b-rep{color:#6fdc80;border-color:#2c6b38;background:#0d1d12}',
    '.pb-b-fail{color:#ff8a8a;border-color:#8c2f2f;background:#200f10}',
    '.pb-b-new{color:#06131b;border-color:#4fc3f7;background:#4fc3f7}',
    '.pb-b-inj{color:#f3cf7a;border-color:#6b5215}',
    '.pb-act{margin-top:auto;gap:7px;align-items:center;padding:6px 9px;border:1px solid #223043;border-radius:5px;background:#0a1017;font-size:12.5px;font-weight:600;line-height:1.3}',
    '.pb-act .pb-g{color:#4fc3f7}',
    '.pb-s-due .pb-act{border-color:#806118;color:#ffd166}.pb-s-due .pb-act .pb-g{color:#f0b429}',
    '.pb-s-closed .pb-act,.pb-s-reported .pb-act{color:#aab7c6;font-weight:500}.pb-s-closed .pb-act .pb-g,.pb-s-reported .pb-act .pb-g{color:#6f8196}',
    /* hint and detail panel */
    '.pb-hint{margin-top:10px;padding:7px 12px;border:1px dashed #2c3b4e;border-radius:6px;color:#8496aa;font-size:12px}',
    '.pb-det{margin-top:14px;padding:11px 14px 14px;border:1px solid #2f4a63;border-top:2px solid #4fc3f7;border-radius:8px;background:#0f1620}',
    '.pb-in{animation:pbin .18s ease-out}',
    '@keyframes pbin{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}',
    '@media (prefers-reduced-motion:reduce){.pb-in{animation:none}.pb-tile{transition:none}.pb-tile:hover{transform:none}}',
    '.pb-dh{display:flex;align-items:center;gap:8px;flex-wrap:wrap}',
    '.pb-dh .pb-chip{margin-left:0}',
    '.pb-dh .pb-id{font-size:17px}',
    '.pb-close{margin-left:auto;display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border:1px solid #34475c;border-radius:5px;background:#0b1118;color:#c5d1de;font:inherit;font-size:11px;font-weight:600;letter-spacing:1px;cursor:pointer}',
    '.pb-close:hover{border-color:#4fc3f7;color:#fff}',
    '.pb-close:focus-visible{outline:2px solid #fff;outline-offset:2px}',
    '.pb-dq{margin-top:9px;font-size:17px;font-weight:600;line-height:1.3}',
    '.pb-dn{display:flex;gap:10px;align-items:baseline;margin-top:7px}',
    '.pb-da{font-size:13px;font-weight:600;color:#7fd3fa}',
    '.pb-det.pb-s-due .pb-da{color:#ffd166}',
    '.pb-cols{display:grid;grid-template-columns:minmax(0,1fr);gap:12px;margin-top:12px}',
    '.pb-two .pb-cols{grid-template-columns:minmax(0,1fr) minmax(0,1.2fr)}',
    '.pb-c{display:flex;flex-direction:column;gap:12px;min-width:0}',
    '.pb-sx{padding:9px 12px 10px;border:1px solid #223043;border-radius:6px;background:#0b1118;min-width:0}',
    '.pb-st{font-size:10.5px;font-weight:700;letter-spacing:1.6px;color:#8fb5d6}',
    '.pb-sub{margin-top:10px;font-size:10px;font-weight:700;letter-spacing:1.3px;color:#8496aa}',
    '.pb-kv{display:grid;grid-template-columns:max-content minmax(0,1fr);gap:5px 14px;margin-top:8px;align-items:baseline}',
    '.pb-k{font-size:10px;font-weight:600;letter-spacing:1.1px;color:#8496aa;text-transform:uppercase;white-space:nowrap}',
    '.pb-v{font-size:13px;min-width:0}',
    '.pb-vrow{display:flex;flex-wrap:wrap;gap:3px 8px;align-items:center;min-width:0}',
    '.pb-vrow .pb-ico{width:30px;height:30px;border-radius:5px}.pb-vrow .pb-tag{display:none}',
    '.pb-word{font:700 10px ' + MONO + ';letter-spacing:.8px;padding:1px 6px;border-radius:3px;border:1px solid;white-space:nowrap}',
    '.pb-w-suspected{color:#ffd166;border-color:#b58a22;border-style:dashed}.pb-w-confirmed{color:#ff6b6b;border-color:#ff5252}.pb-w-benign{color:#6fdc80;border-color:#2f7d42}.pb-w-other{color:#f0b429;border-color:#f0b429}',
    '.pb-empty{margin-top:6px;font-size:12.5px;color:#8496aa}',
    '.pb-row{display:flex;gap:8px;align-items:flex-start;margin-top:6px;padding-top:6px;border-top:1px solid #1a2533}',
    '.pb-row .pb-g{margin-top:3px}',
    '.pb-rb{display:flex;flex-direction:column;gap:2px;min-width:0}',
    '.pb-rt{font-size:13px;line-height:1.35}',
    '.pb-rm{display:flex;flex-wrap:wrap;gap:2px 10px;font-size:11.5px;color:#9fb0c3}',
    '.pb-ok{color:#3fb950}.pb-no{color:#ff5252}.pb-warnc{color:#f0b429}.pb-acc{color:#4fc3f7}.pb-mut{color:#8496aa}',
    '.pb-yes{color:#6fdc80}.pb-not{color:#f3a3a3}',
    '.pb-cov{display:flex;flex-wrap:wrap;gap:4px 8px;align-items:center;margin-top:8px}',
    '.pb-covs{font:700 10.5px ' + MONO + ';letter-spacing:1px;padding:1px 7px;border-radius:3px;border:1px solid;white-space:nowrap}',
    '.pb-cv-covered{color:#6fdc80;border-color:#2c6b38}.pb-cv-partial{color:#f0b429;border-color:#806118}.pb-cv-gap{color:#ff8a8a;border-color:#8c2f2f}',
    '.pb-covt{font-size:13px;font-weight:600}',
    '.pb-covm{margin-top:4px;font-size:12px;color:#9fb0c3}',
    '.pb-why{margin-top:5px;display:flex;gap:8px;align-items:baseline;flex-wrap:wrap}',
    '.pb-whyv{font:600 12px ' + MONO + ';color:#f3cf7a}',
    '.pb-ev{margin-top:8px;padding:8px 11px 9px;border:1px solid #263445;border-left:3px solid #4fc3f7;border-radius:5px;background:#101822}',
    '.pb-ev.pb-stale{border-left-color:#806118;border-left-style:dashed}',
    '.pb-evh{display:flex;flex-wrap:wrap;gap:4px 10px;align-items:center}',
    '.pb-evid{font:700 12px ' + MONO + ';color:#e6edf3;white-space:nowrap}',
    '.pb-evs{font-size:12px;font-weight:600;color:#c5d1de}',
    '.pb-evm{display:flex;flex-wrap:wrap;gap:4px 12px;align-items:center;margin-top:5px}',
    '.pb-m{display:inline-flex;gap:5px;align-items:center;font-size:11px;color:#9fb0c3;white-space:nowrap}',
    '.pb-mk{font-size:10px;font-weight:600;letter-spacing:1px;color:#8496aa}',
    '.pb-mv{font:600 11.5px ' + MONO + ';color:#e6edf3}',
    '.pb-bars{display:inline-flex;gap:2px;align-items:flex-end;height:10px}',
    '.pb-bars i{display:block;width:4px;border-radius:1px;background:#2c3b4e}.pb-bars i.on{background:#4fc3f7}',
    '.pb-bars i:nth-child(1){height:4px}.pb-bars i:nth-child(2){height:7px}.pb-bars i:nth-child(3){height:10px}',
    '.pb-find{margin-top:7px;font-size:13.5px;line-height:1.45}',
    '.pb-lims{margin-top:7px;padding-top:6px;border-top:1px solid #1e2a39}',
    '.pb-lim{display:flex;gap:6px;align-items:flex-start;margin-top:3px;font-size:12px;color:#c9b88a}',
    '.pb-lim .pb-g{margin-top:2px;color:#806118}',
    '.pb-rep{display:flex;flex-wrap:wrap;gap:5px 10px;align-items:center;margin-top:8px}',
    '.pb-dec{font:700 12px ' + MONO + ';letter-spacing:1.2px;padding:2px 9px;border-radius:3px;border:1px solid #2f6d8c;background:#0c1a24;color:#7fd3fa;white-space:nowrap}',
    '.pb-dec.pb-held{border-color:#46566a;background:#151c25;color:#aab7c6}',
    '.pb-ass{font-size:15px;font-weight:600}',
    '.pb-deliv{display:flex;gap:7px;align-items:flex-start;margin-top:9px;padding:6px 9px;border:1px solid #2c6b38;border-radius:5px;background:#0d1d12;font-size:12.5px}',
    '.pb-deliv .pb-g{margin-top:3px;color:#3fb950}',
    '.pb-deliv.pb-held{border-color:#34475c;background:#101822}.pb-deliv.pb-held .pb-g{color:#8496aa}',
    '.pb-deliv.pb-fail{border-color:#ff5252;background:#2a1012}.pb-deliv.pb-fail .pb-g{color:#ff5252}',
    '.pb-dk{font:700 11px ' + MONO + ';letter-spacing:1px;white-space:nowrap;line-height:18px}',
    '.pb-deliv.pb-fail .pb-dk{color:#ff8a8a}.pb-deliv .pb-dk{color:#6fdc80}.pb-deliv.pb-held .pb-dk{color:#aab7c6}',
    '.pb-dv{line-height:18px}'
  ].join('\n');
  function ensureCss() {
    if (document.getElementById('pb-css')) return;
    var st = document.createElement('style'); st.id = 'pb-css'; st.textContent = CSS; document.head.appendChild(st);
  }

  /* ---------- tiles ---------- */
  function fillTile(btn, p, P) {
    var st = statusOf(p), ft = p.feature || {};
    btn.textContent = '';
    btn.className = 'pb-tile pb-s-' + st.key;
    btn.setAttribute('data-pir', str(p.id));
    btn.setAttribute('data-status', st.key);
    btn.setAttribute('aria-label', ariaFor(p, P));
    var head = add(h('span', 'pb-th'), h('span', 'pb-id', p.id), priBadge(p), statusChip(p));
    var where = add(h('span', 'pb-wh'),
      add(h('span', 'pb-sec'), h('span', 'pb-secl', p.sector), h('span', 'pb-secn', p.sector_name)),
      h('span', 'pb-feat', ft.label));
    var body = add(h('span', 'pb-tb'), featIcon(ft, 46), where);
    var dl = h('span', 'pb-dl'), dlt = h('span', 'pb-dlt');
    add(dlt, h('span', 'pb-due', dueWords(p)), p.deadline_clock ? h('span', 'pb-clk', p.deadline_clock) : null, leftWords(p) ? h('span', 'pb-rem', leftWords(p)) : null);
    add(dl, track(p, P.turn, P.max_turn), dlt);
    var col = h('span', 'pb-col');
    collectItems(p).forEach(function (it) { col.appendChild(add(h('span', 'pb-ci pb-t-' + it.tone), glyph(it.glyph), h('span', 'pb-cit', it.text))); });
    var act = add(h('span', 'pb-act'), glyph('caret'), h('span', 'pb-actt', p.action));
    add(btn, head, body, h('span', 'pb-q', p.question), levelLine(p), dl, col, indicators(p), act);
  }
  // v11: the level of intelligence the requirement asks for, the image quality that supports it, and how many
  // of this turn's collectors meet it (green: no risk, amber: at risk)
  function levelLine(p) {
    if (!p.level) return null;
    var lv = add(h('span', 'pb-lvl pb-lv-' + str(p.level)), h('span', 'pb-lvw', upper(p.level)), h('span', 'pb-lvb', str(p.bar || '') + ' bar'));
    var need = h('span', 'pb-lvn', 'needs ' + str(p.needs));
    var box = add(h('span', 'pb-lvr'), lv, need);
    var m = arr(p.matches);
    if (p.coverage) {
      var g = m.filter(function (x) { return x && x.colour === 'green'; }).length, y = m.length - g;
      var dots = h('span', 'pb-mdots');
      m.forEach(function (x) { dots.appendChild(h('span', 'pb-md pb-md-' + str(x.colour), str(x.asset))); });
      if (!m.length) dots.appendChild(h('span', 'pb-md pb-md-none', 'no collector meets it this turn'));
      box.appendChild(dots);
      box.setAttribute('title', m.length ? (g + ' meet it without risk, ' + y + ' at some risk') : 'Nothing this turn meets it');
    }
    return box;
  }
  function syncTiles() {
    var d = S.dom, P = S.P, pirs = S.pirs, seen = {}, order = [], extra = str(P.turn) + '|' + str(P.max_turn);
    pirs.forEach(function (p) {
      var id = str(p.id), key = extra + JSON.stringify(p), t = S.tiles[id];
      if (!t) { t = S.tiles[id] = { btn: h('button'), key: '' }; t.btn.type = 'button'; t.btn.setAttribute('aria-controls', d.det.id); }
      if (t.key !== key) { t.key = key; fillTile(t.btn, p, P); }
      seen[id] = true; order.push(id);
    });
    Object.keys(S.tiles).forEach(function (id) { if (!seen[id]) { var b = S.tiles[id].btn; if (b.parentNode) b.parentNode.removeChild(b); delete S.tiles[id]; } });
    var cur = [].map.call(d.grid.children, function (c) { return c.getAttribute('data-pir'); });
    if (cur.join('\n') !== order.join('\n')) {           // only touch the order when it changed: moving a node drops keyboard focus
      var focused = document.activeElement;
      order.forEach(function (id) { d.grid.appendChild(S.tiles[id].btn); });
      if (focused && d.grid.contains(focused) && document.activeElement !== focused) focused.focus();
    }
    S.order = order;
  }

  /* ---------- header ---------- */
  function stat(k, v, cls, extra) {
    var e = add(h('span', 'pb-stat' + (cls ? ' ' + cls : '')), h('span', 'pb-sk', k), h('span', 'pb-sv', v));
    if (extra) e.appendChild(h('span', 'pb-sx2', extra));
    return e;
  }
  function syncHead() {
    var d = S.dom, P = S.P, s = (P.summary && typeof P.summary === 'object') ? P.summary : {}, down = arr(s.comms_down);
    var key = JSON.stringify([P.turn, P.max_turn, P.clock, P.phase, s]);
    if (key === S.headKey) return;
    S.headKey = key;
    var turn = fin(P.turn) ? 'TURN ' + P.turn + (fin(P.max_turn) ? ' OF ' + P.max_turn : '') : '';
    d.turn.textContent = [turn, str(P.clock)].filter(Boolean).join(' \u00b7 ');
    d.phase.textContent = upper(P.phase); d.phase.hidden = !P.phase;
    d.stats.textContent = '';
    var n = function (v) { return fin(v) ? v : 0; };
    add(d.stats,
      stat('OPEN', n(s.open), n(s.open) ? '' : 'pb-zero'),
      stat('DUE NOW', n(s.due_now), n(s.due_now) ? 'pb-warn' : 'pb-zero'),
      stat('REPORTED', n(s.reported), n(s.reported) ? '' : 'pb-zero'),
      stat('CLOSED', n(s.closed), n(s.closed) ? '' : 'pb-zero'),
      stat('ASSETS READY', n(s.assets_ready) + '/' + n(s.assets_total)),
      stat('ESCALATIONS LEFT', n(s.escalations), n(s.escalations) ? '' : 'pb-zero'),
      down.length ? stat('COMMS DOWN', down.length, 'pb-bad pb-grow', down.map(str).join(', ')) : stat('COMMS DOWN', 'NONE', 'pb-zero'));
  }

  /* ---------- detail panel ---------- */
  function section(title) { return add(h('div', 'pb-sx'), h('div', 'pb-st', title)); }
  function kv(grid, k, v) { var val = h('div', 'pb-v'); if (typeof v === 'string' || typeof v === 'number') val.textContent = str(v); else if (v) val.appendChild(v); add(grid, h('div', 'pb-k', k), val); }
  function row(glyphName, tone, text, metas) {
    var body = add(h('div', 'pb-rb'), h('div', 'pb-rt', text));
    if (metas && metas.length) { var m = h('div', 'pb-rm'); metas.forEach(function (x) { if (x) m.appendChild(h('span', x[1] || '', x[0])); }); body.appendChild(m); }
    return add(h('div', 'pb-row'), glyph(glyphName, tone), body);
  }
  function meta(k, valueEl) { return add(h('span', 'pb-m'), h('span', 'pb-mk', k), valueEl); }
  function confBars(c) {
    var lv = { low: 1, medium: 2, high: 3 }[str(c).toLowerCase()] || 0, b = h('span', 'pb-bars');
    b.setAttribute('aria-hidden', 'true');
    for (var i = 1; i <= 3; i++) b.appendChild(h('i', i <= lv ? 'on' : ''));
    return b;
  }
  function confMeta(c) { var m = meta('CONFIDENCE', confBars(c)); m.appendChild(h('span', 'pb-mv', upper(c) || 'NOT STATED')); return m; }
  function ageWords(a) { return !fin(a) ? 'not stated' : (a <= 0 ? 'this turn' : plural(a, 'turn') + ' old'); }
  function evidenceCard(e) {
    e = e || {};
    var card = h('div', 'pb-ev' + (e.stale ? ' pb-stale' : ''));
    add(card, add(h('div', 'pb-evh'), h('span', 'pb-evid', e.id), h('span', 'pb-evs', [str(e.source), str(e.collector)].filter(Boolean).join(' \u00b7 ')), e.stale ? badge('pb-b-stale', 'STALE') : null));
    var idv = add(h('span', 'pb-m'), h('span', 'pb-mk', 'CAN IDENTIFY'), glyph(e.identifies ? 'tick' : 'cross', e.identifies ? 'pb-ok' : 'pb-no'), h('span', 'pb-mv ' + (e.identifies ? 'pb-yes' : 'pb-not'), e.identifies ? 'YES' : 'NO'));
    add(card, add(h('div', 'pb-evm'), confMeta(e.confidence), idv, meta('AGE', h('span', 'pb-mv', ageWords(e.age_turns)))));
    card.appendChild(h('div', 'pb-find', e.finding));
    var lim = arr(e.limits);
    if (lim.length) {
      var box = add(h('div', 'pb-lims'), h('div', 'pb-mk', 'LIMITS'));
      lim.forEach(function (l) { box.appendChild(add(h('div', 'pb-lim'), glyph('dash'), h('span', '', l))); });
      card.appendChild(box);
    }
    return card;
  }
  function deadlineValue(p, P) {
    var v = h('div', 'pb-vrow'), tr = track(p, P.turn, P.max_turn);
    if (tr) { tr.style.width = Math.min(150, 26 * P.max_turn) + 'px'; tr.style.flex = 'none'; v.appendChild(tr); }
    add(v, h('span', 'pb-due', dueWords(p)), p.deadline_clock ? h('span', 'pb-clk', p.deadline_clock) : null,
      leftWords(p) ? h('span', 'pb-mut', leftWords(p).toLowerCase()) : null, p.extended ? badge('pb-b-inj', 'EXTENDED') : null);
    return v;
  }
  function buildDetail(p, P) {
    var d = S.dom, det = d.body, st = statusOf(p), ft = p.feature || {}, fs = featState(ft);
    var tasked = arr(p.tasked), res = arr(p.results), ev = arr(p.evidence), pend = arr(p.pending), rep = p.report, c = p.coverage;
    det.textContent = '';
    d.det.className = 'pb-det pb-s-' + st.key + (d.det.classList.contains('pb-in') ? ' pb-in' : '');
    d.det.setAttribute('aria-label', str(p.id) + ' detail');
    d.dhead.textContent = '';
    add(d.dhead, h('span', 'pb-id', p.id), priBadge(p), statusChip(p), p['new'] ? badge('pb-b-new', 'NEW') : null, p.injected ? badge('pb-b-inj', 'INJECT') : null);
    add(det, h('div', 'pb-dq', p.question), add(h('div', 'pb-dn'), h('span', 'pb-k', 'Next'), h('span', 'pb-da', p.action)));

    var left = h('div', 'pb-c'), right = h('div', 'pb-c');
    // requirement
    var req = section('REQUIREMENT'), g = h('div', 'pb-kv');
    kv(g, 'Where', 'Sector ' + str(p.sector) + ' \u00b7 ' + str(p.sector_name));
    kv(g, 'Looking for', add(h('div', 'pb-vrow'), featIcon(ft, 24), h('span', '', ft.label), h('span', 'pb-word pb-w-' + fs, FEAT[fs].word)));
    if (p.level) kv(g, 'Level', upper(p.level) + ' (' + str(p.bar) + ' bar)');
    kv(g, 'Needs', str(p.needs) || 'Not stated');
    if (p.coverage) kv(g, 'Meets it now', arr(p.matches).length ? arr(p.matches).map(function (x) { return str(x.asset) + (x.colour === 'green' ? '' : ' (at risk)'); }).join(', ') : 'Nothing this turn');
    if (fin(p.stale_after)) kv(g, 'Stale after', 'Evidence goes stale after ' + plural(p.stale_after, 'turn'));
    if (fin(p.issued_turn)) kv(g, 'Issued', 'Turn ' + p.issued_turn + (p.injected ? ' \u00b7 injected by the White Cell' : '') + (p['new'] ? ' \u00b7 new this turn' : ''));
    kv(g, 'Deadline', deadlineValue(p, P));
    if (track(p, P.turn, P.max_turn)) kv(g, '', h('div', 'pb-leg', 'One segment per turn: outlined is the current turn, the tall one is the deadline.'));
    left.appendChild(add(req, g));
    // collection
    var colS = section('COLLECTION');
    if (c && typeof c === 'object') {
      var cs = COV[c.status] ? str(c.status) : 'partial';
      add(colS, add(h('div', 'pb-cov'), add(h('span', 'pb-covs pb-cv-' + cs), document.createTextNode(upper(c.status))), h('span', 'pb-covt', c.text)));
      var cm = [];
      if (fin(c.options)) cm.push(plural(c.options, 'feasible option') + ' this turn');
      if (fin(c.identifying)) cm.push(c.identifying + ' can ' + str(p.level || 'identify') + ' what is there');
      if (cm.length) colS.appendChild(h('div', 'pb-covm', cm.join(' \u00b7 ')));
      if (c.why) colS.appendChild(add(h('div', 'pb-why'), h('span', 'pb-k', 'Reason'), h('span', 'pb-whyv', c.why)));
    }
    colS.appendChild(h('div', 'pb-sub', c ? 'IN THE PLAN (' + tasked.length + ')' : 'TASKED (' + tasked.length + ')'));
    if (!tasked.length) colS.appendChild(h('div', 'pb-empty', c ? 'Nothing in the plan for this requirement' : 'Nothing tasked for this requirement'));
    tasked.forEach(function (t) {
      t = t || {};
      colS.appendChild(row('caret', 'pb-acc', str(t.label || t.asset), [fin(t.arrives) ? ['Arrives turn ' + t.arrives] : null, t.identifies ? ['Can identify', 'pb-yes'] : ['Cannot identify', 'pb-not']]));
    });
    if (!c || res.length) {
      colS.appendChild(h('div', 'pb-sub', 'RESULTS THIS TURN (' + res.length + ')'));
      if (!res.length) colS.appendChild(h('div', 'pb-empty', 'No collection results this turn'));
      res.forEach(function (r) {
        r = r || {};
        colS.appendChild(row(r.ok ? 'tick' : 'cross', r.ok ? 'pb-ok' : 'pb-no', str(r.asset) + ': ' + str(r.text), [fin(r.arrives) ? ['Arrives turn ' + r.arrives] : ['No delivery', 'pb-mut']]));
      });
    }
    left.appendChild(colS);
    // evidence
    var evS = section('EVIDENCE HELD (' + ev.length + ')');
    if (!ev.length) evS.appendChild(h('div', 'pb-empty', 'No evidence delivered yet'));
    ev.forEach(function (e) { evS.appendChild(evidenceCard(e)); });
    evS.appendChild(h('div', 'pb-sub', 'IN THE PIPELINE (' + pend.length + ')'));
    if (!pend.length) evS.appendChild(h('div', 'pb-empty', 'Nothing pending delivery'));
    pend.forEach(function (x) { x = x || {}; evS.appendChild(row('open', 'pb-acc', str(x.id), [fin(x.expected_delivery_turn) ? ['Expected turn ' + x.expected_delivery_turn] : ['Delivery turn not stated']])); });
    right.appendChild(evS);
    // standing report
    var rS = section('STANDING REPORT');
    if (!rep) rS.appendChild(h('div', 'pb-empty', 'No report filed'));
    else {
      var held = upper(rep.decision) === 'WITHHOLD', failed = reportFailed(rep);
      add(rS, add(h('div', 'pb-rep'), h('span', 'pb-dec' + (held ? ' pb-held' : ''), upper(rep.decision) || 'REPORT'), h('span', 'pb-ass' + (rep.assessment ? '' : ' pb-mut'), rep.assessment || 'No assessment given')));
      var filed = [];
      if (fin(rep.turn)) filed.push('TURN ' + rep.turn);
      if (rep.version !== undefined && rep.version !== null) filed.push('VERSION ' + rep.version);
      add(rS, add(h('div', 'pb-evm'), confMeta(rep.confidence), filed.length ? meta('FILED', h('span', 'pb-mv', filed.join(' \u00b7 '))) : null));
      add(rS, add(h('div', 'pb-deliv' + (failed ? ' pb-fail' : (rep.delivered ? '' : ' pb-held'))), glyph(failed ? 'cross' : (rep.delivered ? 'tick' : 'dash')),
        h('span', 'pb-dk', failed ? 'NOT DELIVERED' : (rep.delivered ? 'DELIVERED' : 'NOT SENT')), h('span', 'pb-dv', rep.delivery)));
    }
    right.appendChild(rS);
    det.appendChild(add(h('div', 'pb-cols'), left, right));
  }
  function pirById(id) { for (var i = 0; i < S.pirs.length; i++) if (str(S.pirs[i].id) === id) return S.pirs[i]; return null; }
  // Apply S.selected to the DOM. animate = the selection itself just changed (never set on a plain re-render).
  function syncSelection(animate) {
    var d = S.dom, p = S.selected === null ? null : pirById(S.selected);
    if (!p) S.selected = null;
    S.order.forEach(function (id) {
      var b = S.tiles[id].btn, on = id === S.selected;
      setClass(b, 'pb-sel', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.setAttribute('aria-expanded', on ? 'true' : 'false');
    });
    d.hint.hidden = !!p || !S.pirs.length; d.none.hidden = S.pirs.length > 0; d.det.hidden = !p;
    if (!p) { S.detKey = ''; d.det.classList.remove('pb-in'); return; }
    var key = str(S.P.turn) + '|' + str(S.P.max_turn) + JSON.stringify(p);
    if (key !== S.detKey) { S.detKey = key; buildDetail(p, S.P); }
    if (animate && !reducedMotion()) { d.det.classList.remove('pb-in'); void d.det.offsetWidth; d.det.classList.add('pb-in'); }
  }

  /* ---------- layout, visibility, height ---------- */
  function reportHeight(force) {
    if (!S || !S.visible) return;
    var hh = Math.ceil(S.dom.wrap.getBoundingClientRect().height);
    if (hh > 0 && (force || hh !== S.lastH)) { S.lastH = hh; try { if (S.api && typeof S.api.setHeight === 'function') S.api.setHeight(hh); } catch (e) { /* host gone */ } }
  }
  function layout(w) {
    var d = S.dom, n = Math.max(1, S.order.length), inner = Math.max(0, w - 2 * PAD);
    var maxCols = Math.max(1, Math.floor((inner + GAP) / (MIN_TILE + GAP))), rows = Math.ceil(n / maxCols), cols = Math.ceil(n / rows);
    var tileW = (inner - (cols - 1) * GAP) / cols;
    S.cols = cols;
    d.grid.style.gridTemplateColumns = 'repeat(' + cols + ',minmax(0,1fr))';
    setClass(d.wrap, 'pb-two', w >= TWO_COL);
    setClass(d.wrap, 'pb-wide', tileW >= 300);
  }
  // Called on render, on resize and by the ResizeObserver. Copes with a root that is 0 px wide (a hidden Streamlit tab).
  function checkVisible(force) {
    if (!S) return;
    var rw = S.root.getBoundingClientRect().width, w = S.dom.wrap.getBoundingClientRect().width;
    var vis = rw > 0 && w > 0 && S.dom.wrap.getClientRects().length > 0;      // the wrapper's own padding keeps it wider than a 0 px root
    if (!vis) { S.visible = false; return; }
    S.visible = true;
    if (w !== S.w || S.order.length !== S.laidN) { S.w = w; S.laidN = S.order.length; layout(w); }
    reportHeight(force === true);
  }

  /* ---------- interaction ---------- */
  function select(id, opts) {
    if (!S) return;
    opts = opts || {};
    id = (id === null || id === undefined) ? null : str(id);
    if (id !== null && !pirById(id)) return;
    if (id === S.selected) { if (!opts.toggle) return; id = null; }
    S.selected = id; S.localSel = true;
    syncSelection(id !== null);
    checkVisible();
    try { if (S.api && typeof S.api.setValue === 'function') S.api.setValue({ type: 'select_pir', pir: id, nonce: nonce() }); } catch (e) { /* host gone */ }
  }
  function tileOf(node) { while (node && node !== S.dom.grid) { if (node.getAttribute && node.hasAttribute('data-pir')) return node; node = node.parentNode; } return null; }
  function onGridClick(ev) { var t = S && tileOf(ev.target); if (t) select(t.getAttribute('data-pir'), { toggle: true }); }
  function focusTile(i) { var id = S.order[i]; if (id !== undefined) S.tiles[id].btn.focus(); }
  function clearToTile() {
    var id = S.selected; if (id === null) return;
    var inside = S.dom.det.contains(document.activeElement);
    select(null);
    if (inside && S.tiles[id]) S.tiles[id].btn.focus();          // focus was on the close control, which has just been hidden
  }
  function onKey(ev) {
    if (!S || ev.altKey || ev.ctrlKey || ev.metaKey) return;
    var k = ev.key;
    if (k === 'Escape' || k === 'Esc') { if (S.selected !== null) { ev.preventDefault(); clearToTile(); } return; }
    var t = tileOf(ev.target); if (!t) return;
    var i = S.order.indexOf(t.getAttribute('data-pir')), n = S.order.length, c = S.cols || 1, j = -1;
    if (k === 'ArrowRight') j = Math.min(n - 1, i + 1);
    else if (k === 'ArrowLeft') j = Math.max(0, i - 1);
    else if (k === 'ArrowDown') j = i + c < n ? i + c : i;
    else if (k === 'ArrowUp') j = i - c >= 0 ? i - c : i;
    else if (k === 'Home') j = 0;
    else if (k === 'End') j = n - 1;
    else return;
    ev.preventDefault();
    if (j !== i) focusTile(j);
  }
  function on(target, type, fn, opt) { target.addEventListener(type, fn, opt); S.listeners.push([target, type, fn, opt]); }

  /* ---------- build once per root ---------- */
  function build(root) {
    ensureCss();
    var d = {}, uid = 'pb-det-' + Math.floor(Math.random() * 1e9).toString(36);
    d.wrap = h('div', 'pb');
    d.turn = h('span', 'pb-turn'); d.phase = h('span', 'pb-phase'); d.stats = h('div', 'pb-stats');
    d.head = add(h('div', 'pb-head'), h('span', 'pb-title', 'INTELLIGENCE REQUIREMENTS'), d.turn, d.phase, d.stats);
    d.grid = h('div', 'pb-grid'); d.grid.setAttribute('role', 'group'); d.grid.setAttribute('aria-label', 'Priority intelligence requirements');
    d.hint = h('div', 'pb-hint', 'Select a requirement for its collection, evidence and report');
    d.none = h('div', 'pb-hint', 'No intelligence requirements are open'); d.none.hidden = true;
    d.det = h('div', 'pb-det'); d.det.id = uid; d.det.hidden = true; d.det.setAttribute('role', 'region');
    d.dhead = h('span', 'pb-dh'); d.dhead.style.flex = '1 1 auto';
    d.close = add(h('button', 'pb-close'), glyph('cross'), h('span', '', 'CLOSE')); d.close.type = 'button'; d.close.setAttribute('aria-label', 'Close requirement detail');
    d.body = h('div', 'pb-body');
    add(d.det, add(h('div', 'pb-dh'), d.dhead, d.close), d.body);
    add(d.wrap, d.head, d.grid, d.none, d.hint, d.det);
    root.appendChild(d.wrap);
    return d;
  }
  function bind() {
    var d = S.dom;
    on(d.grid, 'click', onGridClick);
    on(d.wrap, 'keydown', onKey);
    on(d.close, 'click', clearToTile);
    on(window, 'resize', checkVisible);
    // The observer only schedules the work: laying out inside its callback changes the observed boxes again and
    // raises "ResizeObserver loop" errors. A timer is used because animation frames do not run in a hidden frame.
    if (typeof window.ResizeObserver === 'function') {
      S.ro = new window.ResizeObserver(function () { if (S && !S.roTimer) S.roTimer = window.setTimeout(function () { if (S) { S.roTimer = 0; checkVisible(); } }, 0); });
      S.ro.observe(S.root); S.ro.observe(d.wrap);
    }
    else S.poll = window.setInterval(checkVisible, 400);
  }
  function destroy() {
    if (!S) return;
    S.listeners.forEach(function (l) { l[0].removeEventListener(l[1], l[2], l[3]); });
    if (S.ro) S.ro.disconnect();
    if (S.poll) window.clearInterval(S.poll);
    if (S.roTimer) window.clearTimeout(S.roTimer);
    if (S.dom && S.dom.wrap && S.dom.wrap.parentNode) S.dom.wrap.parentNode.removeChild(S.dom.wrap);
    S = null;
  }

  /* ---------- the view ---------- */
  function render(root, payload, api) {
    if (!root) return;
    payload = (payload && typeof payload === 'object') ? payload : {};
    if (!S || S.root !== root || !root.contains(S.dom.wrap)) {
      destroy();
      S = { root: root, api: null, P: {}, pirs: [], tiles: {}, order: [], listeners: [], boardId: undefined, hasId: false, selected: null, localSel: false,
            visible: false, w: -1, laidN: -1, cols: 1, lastH: 0, headKey: '', detKey: '', ro: null, roTimer: 0, poll: 0 };
      S.dom = build(root);
      bind();
    }
    S.api = api || null; S.P = payload;
    S.pirs = arr(payload.pirs).filter(function (p) { return p && typeof p === 'object' && p.id !== undefined && p.id !== null; });
    var fresh = !S.hasId || payload.id !== S.boardId, before = S.selected;
    if (fresh) { S.hasId = true; S.boardId = payload.id; S.localSel = false; }
    if (!S.localSel) S.selected = (payload.selected === null || payload.selected === undefined) ? null : str(payload.selected);
    syncHead();
    syncTiles();
    syncSelection(S.selected !== before && S.selected !== null);
    checkVisible(true);
    CA.test = testHooks;
  }

  /* ---------- test hooks ---------- */
  function pageBox(e) { var r = e.getBoundingClientRect(); return { x: r.left + window.pageXOffset, y: r.top + window.pageYOffset, w: r.width, h: r.height }; }
  function textBoxes() {
    var out = [], all = S.dom.wrap.querySelectorAll('*');
    for (var i = 0; i < all.length; i++) {
      var e = all[i], own = '';
      for (var c = e.firstChild; c; c = c.nextSibling) if (c.nodeType === 3) own += c.nodeValue;
      own = own.replace(/\s+/g, ' ').trim();
      if (!own) continue;
      var b = pageBox(e);
      if (b.w <= 0 || b.h <= 0) continue;
      out.push({ s: own, x: b.x, y: b.y, w: b.w, h: b.h });
    }
    return out;
  }
  var testHooks = {
    view: 'pirboard',
    state: function () {
      if (!S) return { visible: false, turn: null, phase: null, selected: null, detailOpen: false, height: 0, width: 0, tiles: [], texts: [] };
      var vis = S.visible && S.dom.wrap.getClientRects().length > 0, wb = S.dom.wrap.getBoundingClientRect();
      return { visible: vis, turn: S.P.turn === undefined ? null : S.P.turn, phase: S.P.phase === undefined ? null : S.P.phase, selected: S.selected, detailOpen: !S.dom.det.hidden,
        height: vis ? Math.ceil(wb.height) : 0, width: vis ? wb.width : 0, cols: S.cols, boardId: S.boardId, reportedHeight: S.lastH,
        tiles: S.order.map(function (id) { var p = pirById(id) || {}, b = pageBox(S.tiles[id].btn); return { id: id, status: str(p.status), due_now: !!p.due_now, x: b.x, y: b.y, w: b.w, h: b.h }; }),
        texts: vis ? textBoxes() : [] };
    },
    // Centre of a tile in page coordinates. Inside the Streamlit frame the page never scrolls (the frame is as tall as the
    // board), so these are also the viewport coordinates a real mouse click needs.
    tileXY: function (id) {
      if (!S || !S.visible || !S.tiles[str(id)]) return null;
      var b = pageBox(S.tiles[str(id)].btn);
      return { x: b.x + b.w / 2, y: b.y + b.h / 2 };
    },
    select: function (id) { select(id === undefined ? null : id); }
  };
  CA.views.pirboard = { render: render, destroy: destroy };
})();
