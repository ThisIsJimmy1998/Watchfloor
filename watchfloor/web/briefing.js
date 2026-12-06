/* briefing.js : 'incoming transmission' mission briefing view (window.CA.views.briefing).
   Plain ES2017, one IIFE, no libraries, no network, no image files. All art is drawn in code. */
(function () {
  'use strict';
  var CA = window.CA = window.CA || {}; CA.views = CA.views || {};

  var GW = 56, GH = 64;          // portrait pixel grid
  var CPS = 45;                  // typed characters per second
  var FPS = 10;                  // portrait animation rate
  var INTRO_MS = 1500;
  var ACCENT = { adjutant: '#5fffc0', navy: '#8fb4ff', airforce: '#8fd6ff', army: '#c3d98a', ai: '#4fc3f7', generic: '#c9d3dc' };

  // Module-level state: survives every render() call.
  var S = { key: null, root: null, api: null, p: null, el: null, index: 0, lineStart: 0, typing: false,
            phase: 'idle', introStart: 0, done: false, skipped: false, sent: false, sound: false,
            frame: 0, lastFrame: 0, raf: 0, lastH: 0, lastBlip: 0, audio: null, mapW: 0, mapStatic: null,
            closedAt: 0, started: false, keysBound: false, ro: null, reduced: false, off: {},
            voice: true, voiceEl: null, voiceIdx: -1, voiceErr: '', voiceUnlocked: false };

  function now() { return (window.performance && performance.now) ? performance.now() : Date.now(); }
  function h(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function arr(v) { return Array.isArray(v) ? v : []; }
  function str(v) { return v == null ? '' : String(v); }
  function lines() { return arr(S.p && S.p.lines); }
  function clipFor(i) { var a = arr(S.p && S.p.audio)[i]; return a && a.src ? a : null; }
  function hasVoice() { return arr(S.p && S.p.audio).some(function (a) { return a && a.src; }); }
  function curLine() { return lines()[S.index] || { s: '', t: '', focus: [] }; }
  function speaker(key) {
    var sp = (S.p && S.p.speakers && S.p.speakers[key]) || null;
    if (sp) return { key: key, name: str(sp.name || key), role: str(sp.role), look: str(sp.look || 'generic') };
    return { key: str(key), name: str(key || 'UNKNOWN'), role: '', look: 'generic' };
  }
  function speakerKeys() {
    var keys = Object.keys((S.p && S.p.speakers) || {});
    lines().forEach(function (l) { var k = str(l && l.s); if (k && keys.indexOf(k) < 0) keys.push(k); });
    return keys;
  }
  function accent(look) { return ACCENT[look] || ACCENT.generic; }
  // Small deterministic hash / noise so static does not depend on Math.random state.
  function hash(a, b, c) { var n = (a * 374761393 + b * 668265263 + c * 2147483647) | 0; n = (n ^ (n >>> 13)) * 1274126177 | 0; return ((n ^ (n >>> 16)) >>> 0) / 4294967295; }
  function payloadKey(p) {
    var s = str(p.title) + '|' + arr(p.lines).map(function (l) { return str(l && l.s) + ':' + str(l && l.t); }).join('|');
    var x = 5381; for (var i = 0; i < s.length; i++) x = ((x << 5) + x + s.charCodeAt(i)) | 0;
    return s.length + ':' + x;
  }

  var CSS = [
    '.cab{box-sizing:border-box;width:100%;padding:10px 12px 12px;background:#0e1117;color:#e6edf3;font:14px/1.45 ui-monospace,SFMono-Regular,Menlo,Consolas,"Liberation Mono",monospace;overflow:hidden;position:relative}',
    '.cab *{box-sizing:border-box}',
    '.cab-head{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;border-bottom:1px solid #1d3a4a;padding-bottom:6px;margin-bottom:10px;flex-wrap:wrap}',
    '.cab-title{font-size:20px;font-weight:700;letter-spacing:3px;color:#4fc3f7;text-shadow:0 0 8px rgba(79,195,247,.45);margin:0}',
    '.cab-sub{font-size:12px;color:#8aa0b2;margin-top:2px}',
    '.cab-label{font-size:11px;color:#7fd08a;border:1px solid #2c5a36;padding:1px 6px;letter-spacing:1px;white-space:nowrap}',
    '.cab-stage{display:grid;grid-template-columns:240px minmax(0,1fr) 300px;grid-template-areas:"por con map" "ros ros ros" "ctl ctl ctl";gap:10px;position:relative}',
    // The dialogue always sits between the speaker and the map. A mid-width frame (a laptop window with the
    // sidebar open) keeps the three columns, slimmer; only a phone-width frame stacks them, still in that order.
    '.cab.mid .cab-stage{grid-template-columns:132px minmax(0,1fr) 180px}',
    '.cab.mid .cab-line{font-size:13px}',
    '.cab.narrow .cab-stage{grid-template-columns:minmax(0,1fr);grid-template-areas:"por" "con" "map" "ros" "ctl"}',
    '.cab.narrow .cab-por canvas{max-width:230px;margin:0 auto}',
    '.cab-panel{background:#070b10;border:1px solid #1d3a4a;position:relative;min-width:0}',
    '.cab-panel:before,.cab-panel:after{content:"";position:absolute;width:9px;height:9px;border:2px solid #4fc3f7;pointer-events:none}',
    '.cab-panel:before{left:-1px;top:-1px;border-right:0;border-bottom:0}.cab-panel:after{right:-1px;bottom:-1px;border-left:0;border-top:0}',
    '.cab-por{grid-area:por;padding:7px;display:flex;flex-direction:column}',
    '.cab-por canvas{display:block;width:100%;height:auto;background:#000;border:1px solid #244658}',
    '.cab-plate{margin-top:6px;padding:4px 6px;border-left:3px solid #4fc3f7;background:#0c1620;min-height:44px}',
    '.cab-name{font-weight:700;letter-spacing:1px;font-size:13px;color:#e6edf3;overflow-wrap:anywhere}',
    '.cab-role{font-size:11px;color:#8aa0b2;overflow-wrap:anywhere}',
    '.cab-con{grid-area:con;padding:8px 10px;display:flex;flex-direction:column;min-height:340px;overflow:hidden}',
    '.cab.mid .cab-con{min-height:350px}.cab.narrow .cab-con{min-height:0;height:300px}',
    '.cab-tag{font-size:10px;letter-spacing:2px;color:#4f7f96;display:flex;justify-content:space-between;margin-bottom:4px;flex:none}',
    '.cab-log{flex:1 1 0;min-height:0;display:flex;flex-direction:column;justify-content:flex-end;overflow:hidden;-webkit-mask-image:linear-gradient(to bottom,transparent 0,#000 34px);mask-image:linear-gradient(to bottom,transparent 0,#000 34px)}',
    '.cab-line{margin-top:8px;font-size:14px;overflow-wrap:anywhere;flex:none}',
    '.cab-line.old{color:#566a7a;font-size:12.5px}.cab-line.old .cab-who{color:#566a7a!important}',
    '.cab-who{font-weight:700;margin-right:6px}',
    '.cab-rest{visibility:hidden}',
    '.cab-cur{display:inline-block;width:0;position:relative;vertical-align:baseline}',
    '.cab-cur:after{content:"";position:absolute;left:1px;bottom:-2px;width:8px;height:15px;background:#bff3ff;animation:cabblink .8s steps(1) infinite}',
    '@keyframes cabblink{50%{opacity:0}}',
    '.cab-map{grid-area:map;padding:7px;display:flex;flex-direction:column}',
    '.cab-map canvas{display:block;width:100%;height:0;flex:1 1 auto;min-height:220px;background:#04080d}',
    '.cab.mid .cab-map canvas{min-height:200px}',
    '.cab-ros{grid-area:ros;display:flex;gap:8px;padding:7px;align-items:stretch;overflow:hidden}',
    '.cab-rcell{flex:1 1 0;min-width:0;display:flex;gap:7px;align-items:center;padding:3px;border:1px solid #16262f;opacity:.58;transition:opacity .25s,border-color .25s,box-shadow .25s}',
    '.cab-rcell.on{opacity:1;border-color:var(--ac,#4fc3f7);box-shadow:0 0 10px -2px var(--ac,#4fc3f7),inset 0 0 12px -6px var(--ac,#4fc3f7)}',
    '.cab-rcell canvas{width:56px;height:64px;flex:none;image-rendering:pixelated;image-rendering:crisp-edges;background:#000}',
    '.cab-rtxt{min-width:0;font-size:10.5px;line-height:1.25;color:#9fb3c2}.cab-rtxt b{display:block;color:#e6edf3;font-size:11px;overflow-wrap:anywhere}',
    '.cab-rtxt i{font-style:normal;display:block;overflow:hidden;text-overflow:ellipsis}',
    '.cab.narrow .cab-prog{flex:1 0 100%}',
    '.cab.narrow .cab-rtxt i,.cab.mid .cab-rtxt i{display:none}.cab.narrow .cab-rcell,.cab.mid .cab-rcell{flex-direction:column;text-align:center;gap:3px}',
    '.cab-ctl{grid-area:ctl;display:flex;align-items:center;gap:8px;flex-wrap:wrap}',
    '.cab-prog{font-size:12px;color:#8aa0b2;letter-spacing:1px;margin-right:auto;display:flex;align-items:center;gap:8px}',
    '.cab-pips{display:inline-flex;gap:3px}.cab-pips span{width:9px;height:5px;background:#1d3a4a}.cab-pips span.d{background:#2f7ea3}.cab-pips span.c{background:#4fc3f7;box-shadow:0 0 6px #4fc3f7}',
    '.cab button{font:inherit;font-size:13px;letter-spacing:1px;color:#cfe9f7;background:#0c1a24;border:1px solid #2f6d8c;padding:7px 14px;cursor:pointer;text-transform:uppercase}',
    '.cab button:hover:not(:disabled){background:#12303f;border-color:#4fc3f7}',
    '.cab button:focus-visible{outline:2px solid #fff;outline-offset:2px}',
    '.cab button:disabled{opacity:.35;cursor:default}',
    '.cab button.pri{background:#0f3a50;border-color:#4fc3f7;color:#fff}',
    '.cab button.cta{background:#e0a100;border-color:#ffd24a;color:#151000;font-weight:700;font-size:15px;padding:9px 22px;box-shadow:0 0 16px rgba(255,200,40,.5);animation:cabglow 1.4s ease-in-out infinite}',
    '.cab button.cta:hover:not(:disabled){background:#ffbe1a;border-color:#fff}',
    '@keyframes cabglow{50%{box-shadow:0 0 26px rgba(255,200,40,.85)}}',
    '.cab button.ghost{border-color:#27404e;color:#8aa0b2}',
    '.cab-over{position:absolute;inset:0;display:none;align-items:center;justify-content:center;pointer-events:none;z-index:5}',
    '.cab-over.show{display:flex}',
    '.cab-over div{padding:12px 26px;border:1px solid #4fc3f7;background:rgba(4,10,16,.88);color:#bff3ff;font-size:22px;letter-spacing:6px;font-weight:700;text-shadow:0 0 10px #4fc3f7;text-align:center;animation:cabblink2 .5s steps(1) infinite}',
    '.cab-over.closed div{animation:none;border-color:#ffd24a;color:#ffe9a8;text-shadow:0 0 10px #e0a100}',
    '.cab-over small{display:block;font-size:11px;letter-spacing:2px;font-weight:400;color:#8aa0b2;margin-top:4px;text-shadow:none}',
    '@keyframes cabblink2{50%{opacity:.55}}',
    '.cab-hint{font-size:10.5px;color:#4f6676;width:100%;text-align:right;margin-top:-2px}',
    '.cab.reduced .cab-cur:after,.cab.reduced button.cta,.cab.reduced .cab-over div{animation:none}',
    '@media (prefers-reduced-motion:reduce){.cab-cur:after,.cab button.cta,.cab-over div{animation:none}.cab-rcell{transition:none}}'
  ].join('\n');

  function ensureCss() {
    if (document.getElementById('cab-css')) return;
    var st = document.createElement('style'); st.id = 'cab-css'; st.textContent = CSS; document.head.appendChild(st);
  }

  // ---------------------------------------------------------------- pixel primitives
  var G = null; // current 2d context of the small off-screen grid
  function R(x, y, w, hh, c) { G.fillStyle = c; G.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(hh)); }
  function P(x, y, c) { R(x, y, 1, 1, c); }
  function ell(cx, cy, rx, ry, c) {
    for (var y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      var k = (y - cy) / ry, hw = rx * Math.sqrt(Math.max(0, 1 - k * k));
      R(cx - hw, y, Math.max(1, 2 * hw), 1, c);
    }
  }
  // Half-width of a head at height fraction t (0 = crown, 1 = chin): round skull, tapering jaw.
  function headHW(t, w, jaw) {
    var hw;
    if (t < 0.5) hw = (w / 2) * Math.sqrt(Math.max(0, 1 - Math.pow((0.5 - t) / 0.5, 2.6)));
    else hw = (w / 2) * (1 - (1 - jaw) * Math.pow((t - 0.5) / 0.5, 1.9));
    if (t > 0.88) hw *= Math.sqrt(Math.max(0.05, 1 - Math.pow((t - 0.88) / 0.12, 2) * 0.75));
    return hw;
  }
  function headFill(cx, top, w, hgt, jaw, c, shade, hi) {
    for (var i = 0; i < hgt; i++) {
      var hw = Math.round(headHW((i + 0.5) / hgt, w, jaw));
      if (hw < 1) continue;
      R(cx - hw, top + i, hw * 2, 1, c);
      if (hw > 5) { R(cx + hw - 3, top + i, 3, 1, shade); if (hi) R(cx - hw + 1, top + i, 2, 1, hi); }
    }
  }
  function shoulders(cx, y0, hwMax, slope, c, shade, hi) {
    for (var y = y0; y < GH; y++) {
      var hw = Math.round(Math.min(hwMax, 9 + (y - y0) * slope));
      R(cx - hw, y, hw * 2, 1, c);
      R(cx + hw - 5, y, 5, 1, shade);
      if (hi) P(cx - hw, y, hi);
    }
    if (hi) for (var x = -hwMax; x < hwMax; x++) {            // rim light along the top edge
      var yy = y0 + Math.max(0, Math.ceil((Math.abs(x) - 9) / slope));
      if (yy < GH && x < 6) P(cx + x, yy, hi);
    }
  }
  // Mouth shapes: 0 closed, 1 slightly open, 2 wide open, 3 rounded 'o'.
  function mouth(cx, y, shape, lip, dark, teeth, w) {
    w = w || 6; var x = cx - Math.floor(w / 2);
    if (shape === 1) { R(x + 1, y, w - 2, 2, dark); R(x + 1, y - 1, w - 2, 1, lip); R(x + 1, y + 2, w - 2, 1, lip); }
    else if (shape === 2) { R(x, y - 1, w, 4, dark); R(x + 1, y - 1, w - 2, 1, teeth); R(x, y - 2, w, 1, lip); R(x + 1, y + 3, w - 2, 1, lip); }
    else if (shape === 3) { R(x + 1, y - 1, w - 3, 4, dark); R(x + 1, y - 2, w - 3, 1, lip); R(x + 1, y + 3, w - 3, 1, lip); P(x, y, lip); P(x, y + 1, lip); P(x + w - 2, y, lip); P(x + w - 2, y + 1, lip); }
    else { R(x, y, w, 1, dark); R(x + 1, y + 1, w - 2, 1, lip); }
  }
  function eyes(cx, y, a, sp) {
    var gap = sp.eyeGap || 4, ew = 4, xs = [cx - gap - ew + 1, cx + gap - 1];
    for (var i = 0; i < 2; i++) {
      var x = xs[i];
      if (a.blink) { R(x, y + 1, ew, 1, sp.lash || sp.skinD); continue; }
      R(x, y, ew, 2, sp.eyeW || '#e8edf0');
      R(x + 1 + (a.look || 0), y, 2, 2, sp.iris || '#2a1c12');
      if (sp.lash) R(x - (i ? 0 : 1), y - 1, ew + 1, 1, sp.lash);
      R(x, y + 2, ew, 1, sp.skinD);
    }
    var by = y - 3 - (a.brow || 0);
    R(xs[0] - 1, by, ew + 1, 1, sp.brow); R(xs[1], by, ew + 1, 1, sp.brow);
    if (sp.browThick) { R(xs[0], by - 1, ew, 1, sp.brow); R(xs[1], by - 1, ew, 1, sp.brow); }
  }

  // Shared humanoid: everything is parameterised by the spec (palette + features + small hooks).
  // a = { mouth, blink, dy (head bob), dx, f (frame), level }
  function humanoid(sp, a) {
    var cx = 28 + (a.dx || 0), w = sp.w || 22, hgt = sp.h || 28, top = (sp.top || 13) + (a.dy || 0);
    var eyeY = top + Math.round(hgt * 0.46), mouthY = top + Math.round(hgt * 0.79), sy = sp.shY || 45;
    if (sp.bg) sp.bg(a);
    if (sp.back) sp.back(cx, top, a);
    shoulders(28, sy, sp.shW || 25, sp.slope || 2.6, sp.cloth, sp.clothD, sp.clothL);
    if (sp.torso) sp.torso(28, sy, a);
    var nw = sp.neckW || 5;
    R(cx - nw, top + hgt - 5, nw * 2, sy - (top + hgt) + 9, sp.skin);
    R(cx - nw, top + hgt - 2, nw * 2, 3, sp.skinD);                       // shadow under the chin
    R(cx + nw - 2, top + hgt - 5, 2, sy - (top + hgt) + 9, sp.skinD);
    if (sp.collar) sp.collar(28, sy, a);
    if (!sp.noEars) { R(cx - w / 2 - 1, eyeY - 1, 2, 5, sp.skinD); R(cx + w / 2 - 1, eyeY - 1, 2, 5, sp.skinD); }
    headFill(cx, top, w, hgt, sp.jaw || 0.6, sp.skin, sp.skinD, sp.skinL);
    if (sp.hair) sp.hair(cx, top, w, hgt, a);
    eyes(cx, eyeY, a, sp);
    R(cx, eyeY + 3, 1, 4, sp.skinD); R(cx - 1, eyeY + 7, 3, 1, sp.skinD); P(cx - 1, eyeY + 5, sp.skinL || sp.skin);   // nose
    if (sp.cheek) { R(cx - 8, eyeY + 6, 3, 1, sp.cheek); R(cx + 6, eyeY + 6, 3, 1, sp.cheek); }
    mouth(cx, mouthY, a.mouth || 0, sp.lip, sp.mouthD || '#2a0f12', sp.teeth || '#f1ece4', sp.mouthW);
    if (sp.front) sp.front(cx, top, w, hgt, a, eyeY, mouthY);
  }
  // Hair cap that follows the skull: covers the crown down to `line` (fraction of head height),
  // with sideburn strips down to `side`.
  function hairCap(cx, top, w, hgt, line, side, c, hi, part) {
    for (var i = -1; i < Math.round(hgt * side); i++) {
      var t = (Math.max(0, i) + 0.5) / hgt, hw = Math.round(headHW(t, w, 0.6)) + 1;
      if (i < Math.round(hgt * line)) {
        R(cx - hw, top + i, hw * 2, 1, c);
        if (hi && i > 0 && i < 4) R(cx - hw + 4, top + i, Math.max(1, hw - 3), 1, hi);
      } else { R(cx - hw, top + i, 2, 1, c); R(cx + hw - 2, top + i, 2, 1, c); }
    }
    if (part != null) {                                   // swept fringe: a diagonal hairline
      var base = top + Math.round(hgt * line);
      for (var k = 0; k < 4; k++) R(cx + part - 2 * k - 9 + (part < 0 ? 9 : 0), base + k, part < 0 ? 4 : 9 - 2 * k, 1, c);
    }
  }
  function bgPlain(c1, c2, stripe) {
    return function (a) {
      R(0, 0, GW, GH, c1);
      for (var y = 0; y < GH; y += 2) R(0, y, GW, 1, c2);
      if (stripe) stripe(a);
    };
  }

  // ---------------------------------------------------------------- the five looks (+ generic)
  function camo(x0, y0, w, hh, cols, seed, clipFn) {
    for (var y = y0; y < y0 + hh; y++) for (var x = x0; x < x0 + w; x++) {
      if (clipFn && !clipFn(x, y)) continue;
      var n = hash(Math.floor(x / 3) + seed, Math.floor((y + Math.floor(x / 3) % 2) / 2), 7);
      var m = hash(Math.floor((x + 1) / 5), Math.floor(y / 4) + seed, 3);
      if (m > 0.72) P(x, y, cols[2]); else if (n > 0.62) P(x, y, cols[1]); else if (n < 0.14) P(x, y, cols[3]);
    }
  }
  function onShoulder(sy, shW, slope) { return function (x, y) { if (y < sy) return false; var hw = Math.min(shW, 9 + (y - sy) * slope); return Math.abs(x - 28) < hw - 0.5; }; }

  var LOOKS = {};

  // ADJUTANT: synthetic battle-management persona. Monochrome cyan-green, seamed shell, headset.
  LOOKS.adjutant = function (a) {
    var glow = a.mouth ? '#d8fff0' : '#8dffd0';
    humanoid({
      w: 22, h: 29, top: 12, jaw: 0.52, noEars: true, shY: 46, shW: 24, slope: 2.2, neckW: 4, eyeGap: 4,
      skin: '#3fae8e', skinD: '#1f6b5a', skinL: '#8be8c8', cloth: '#12392f', clothD: '#0a241e', clothL: '#3fae8e',
      eyeW: '#0a2a22', iris: glow, brow: '#1f6b5a', lip: '#8be8c8', mouthD: '#03120e', teeth: '#d8fff0', mouthW: 6,
      bg: bgPlain('#04140f', '#061c15', function (a2) {
        for (var i = 0; i < 6; i++) R(2 + i * 10, 4 + ((a2.f + i * 3) % 14), 1, 3, '#0f4a3a');   // falling data ticks
        R(0, 9, GW, 1, '#0b2c23'); R(0, 40, GW, 1, '#0b2c23');
      }),
      torso: function (cx, sy) {
        R(cx - 1, sy + 2, 2, GH, '#3fae8e');                                  // centre seam
        for (var i = 0; i < 4; i++) { R(cx - 20 + i * 3, sy + 10 + i * 2, 9, 1, '#1f6b5a'); R(cx + 11 - i * 3, sy + 10 + i * 2, 9, 1, '#1f6b5a'); }
        R(cx - 6, sy + 12, 3, 2, '#8dffd0'); R(cx + 3, sy + 12, 3, 2, a.f % 6 < 3 ? '#8dffd0' : '#1f6b5a');
      },
      collar: function (cx, sy) { for (var y = sy - 5; y < sy + 4; y += 2) R(cx - 4, y, 8, 1, '#0f4a3a'); R(cx - 7, sy + 2, 14, 2, '#1f6b5a'); },
      front: function (cx, top, w, hgt, a2, eyeY, mouthY) {
        R(cx, top + 1, 1, 9, '#1f6b5a');                                      // crown seam
        R(cx - 7, top + 6, 14, 1, '#1f6b5a');
        R(cx - 9, eyeY + 5, 1, 7, '#1f6b5a'); R(cx + 8, eyeY + 5, 1, 7, '#1f6b5a');   // cheek seams
        R(cx - 9, eyeY + 5, 3, 1, '#1f6b5a'); R(cx + 6, eyeY + 5, 3, 1, '#1f6b5a');
        P(cx - 3, top + 4, '#d8fff0'); P(cx + 3, top + 4, a2.f % 10 < 5 ? '#d8fff0' : '#1f6b5a');
        // headset: band over the crown, ear modules, antenna, mic boom
        for (var i = -12; i <= 12; i++) { var yy = top - 2 + Math.round((i * i) / 30); P(cx + i, yy, '#0a241e'); P(cx + i, yy - 1, '#2a8a70'); }
        R(cx - 14, eyeY - 4, 4, 10, '#0a241e'); R(cx - 13, eyeY - 3, 2, 8, '#2a8a70'); P(cx - 13, eyeY, glow);
        R(cx + 10, eyeY - 4, 4, 10, '#0a241e'); R(cx + 11, eyeY - 3, 2, 8, '#2a8a70'); P(cx + 12, eyeY, glow);
        R(cx + 13, top - 8, 1, 12, '#2a8a70'); P(cx + 13, top - 9, a2.f % 8 < 4 ? '#d8fff0' : '#3fae8e');
        for (var k = 0; k < 7; k++) P(cx - 13 + k, eyeY + 6 + k, '#0a241e');
        R(cx - 7, mouthY + 1, 3, 2, '#0a241e'); P(cx - 6, mouthY + 1, glow);
      }
    }, a);
  };

  // NAVY: woman officer, dark navy service uniform, gold shoulder boards, hair up in a bun.
  LOOKS.navy = function (a) {
    var hair = '#3a2416', hairL = '#6b4226';
    humanoid({
      w: 20, h: 27, top: 15, jaw: 0.5, shY: 46, shW: 24, slope: 2.4, neckW: 4, eyeGap: 4,
      skin: '#e2b08a', skinD: '#b47e5c', skinL: '#f3cfae', cloth: '#16213f', clothD: '#0c1328', clothL: '#2f3f6e',
      iris: '#3b2a1a', brow: '#3a2416', lash: '#1c100a', lip: '#b8524e', cheek: '#d99a7c', mouthW: 6,
      bg: bgPlain('#0b1626', '#0e1b2f', function () { R(0, 0, 7, GH, '#0a1220'); R(49, 0, 7, GH, '#0a1220'); R(8, 6, 10, 1, '#27406a'); R(8, 9, 6, 1, '#27406a'); }),
      back: function (cx, top) { ell(cx + 1, top - 3, 6, 5, hair); R(cx - 2, top - 6, 5, 1, hairL); R(cx - 4, top - 1, 9, 1, '#1c100a'); },
      torso: function (cx, sy) {
        for (var s = -1; s <= 1; s += 2) {                                     // shoulder boards
          var bx = s < 0 ? cx - 23 : cx + 13;
          R(bx, sy + 6, 10, 4, '#0a0f1e'); R(bx, sy + 6, 10, 1, '#d7b24a'); R(bx + 1, sy + 8, 8, 1, '#d7b24a'); P(bx + (s < 0 ? 8 : 1), sy + 7, '#ffe9a0');
        }
        for (var i = 0; i < 12; i++) { R(cx - 7 + Math.floor(i / 2), sy + 6 + i, 2, 1, '#2f3f6e'); R(cx + 5 - Math.floor(i / 2), sy + 6 + i, 2, 1, '#2f3f6e'); }   // lapels
        R(cx - 15, sy + 13, 7, 1, '#c8433c'); R(cx - 15, sy + 14, 7, 1, '#d7b24a'); R(cx - 15, sy + 15, 7, 1, '#4f8fd0');     // ribbons
        P(cx + 10, sy + 14, '#d7b24a'); P(cx + 11, sy + 13, '#d7b24a'); P(cx + 12, sy + 14, '#d7b24a');
      },
      collar: function (cx, sy) {
        for (var i = 0; i < 9; i++) R(cx - 6 + Math.floor(i / 1.6), sy - 1 + i, 12 - 2 * Math.floor(i / 1.6), 1, '#eef1f5');      // white shirt V
        R(cx - 1, sy + 3, 3, 9, '#0a0f1e'); R(cx - 2, sy + 2, 5, 2, '#0a0f1e');   // tie
      },
      hair: function (cx, top, w, hgt) {
        hairCap(cx, top, w, hgt, 0.2, 0.5, hair, hairL);
        R(cx - 9, top + 5, 6, 1, hair); R(cx - 10, top + 6, 4, 1, hair); R(cx + 4, top + 5, 6, 1, hair); R(cx + 7, top + 6, 3, 1, hair);   // centre-parted sweep
        P(cx - 11, top + 15, '#d7b24a'); P(cx + 10, top + 15, '#d7b24a');     // ear studs
      }
    }, a);
  };

  // AIR FORCE: man in a blue flight suit with a comms headset and boom mic.
  LOOKS.airforce = function (a) {
    humanoid({
      w: 23, h: 28, top: 14, jaw: 0.7, shY: 45, shW: 27, slope: 3.2, neckW: 6, eyeGap: 4, browThick: true,
      skin: '#7a4a2c', skinD: '#55301a', skinL: '#9a6440', cloth: '#3f5f86', clothD: '#2a4263', clothL: '#7fa3cc',
      iris: '#1a0f08', brow: '#140c08', lip: '#5a2c22', mouthD: '#1c0a08', mouthW: 7,
      bg: bgPlain('#0d1a26', '#102233', function () { R(0, 30, GW, 1, '#1d3a55'); R(38, 4, 14, 9, '#0a141e'); R(39, 5, 12, 1, '#2c6a8f'); R(39, 8, 8, 1, '#2c6a8f'); R(39, 11, 10, 1, '#1d4660'); }),
      torso: function (cx, sy) {
        R(cx, sy + 4, 1, GH, '#c9ced0'); R(cx - 1, sy + 5, 1, 2, '#c9ced0');                 // zip
        for (var i = 0; i < 8; i++) { R(cx - 8 + Math.floor(i / 2), sy + 2 + i, 3, 1, '#2a4263'); R(cx + 6 - Math.floor(i / 2), sy + 2 + i, 3, 1, '#2a4263'); }
        R(cx - 19, sy + 11, 9, 5, '#1c2a44'); R(cx - 18, sy + 12, 7, 1, '#c9ced0'); R(cx - 17, sy + 14, 5, 1, '#8fd6ff');   // name patch
        R(cx + 11, sy + 10, 7, 7, '#23344f'); R(cx + 13, sy + 12, 3, 3, '#e0b040'); P(cx + 14, sy + 13, '#23344f');       // unit patch
        R(cx - 25, sy + 8, 6, 1, '#2a4263'); R(cx + 19, sy + 8, 6, 1, '#2a4263');
      },
      collar: function (cx, sy) { R(cx - 5, sy + 1, 10, 3, '#1b1b1b'); },                       // dark undershirt
      hair: function (cx, top, w, hgt) {
        hairCap(cx, top, w, hgt, 0.13, 0.3, '#120b08', null);
        R(cx - 8, top + 3, 16, 1, '#120b08');
      },
      front: function (cx, top, w, hgt, a2, eyeY, mouthY) {
        for (var i = -13; i <= 13; i++) { var yy = top - 3 + Math.round((i * i) / 26); R(cx + i, yy, 1, 2, '#22262b'); P(cx + i, yy - 1, '#596069'); }   // head band
        R(cx - 15, eyeY - 5, 5, 12, '#22262b'); R(cx - 14, eyeY - 4, 2, 10, '#596069'); R(cx - 15, eyeY - 1, 1, 4, '#8fd6ff');
        R(cx + 11, eyeY - 5, 5, 12, '#22262b'); R(cx + 13, eyeY - 4, 2, 10, '#3d444c');
        for (var k = 0; k < 8; k++) P(cx - 13 + k, eyeY + 7 + Math.round(k * 0.9), '#22262b');     // boom
        R(cx - 6, mouthY + 2, 3, 3, '#22262b'); P(cx - 5, mouthY + 3, '#596069');
        R(cx - 7, mouthY - 4, 2, 1, '#55301a'); R(cx + 6, mouthY - 4, 2, 1, '#55301a');          // smile lines
      }
    }, a);
  };

  // ARMY (Lt. Sarah Kerrigan): woman in camouflage with a patrol cap, auburn hair in a low bun.
  LOOKS.army = function (a) {
    var CAM = ['#6b7248', '#8a8a5c', '#4a5236', '#a39a72'], clip = onShoulder(46, 25, 2.6);
    humanoid({
      w: 21, h: 27, top: 16, jaw: 0.56, shY: 46, shW: 25, slope: 2.6, neckW: 4, eyeGap: 4,
      skin: '#b98052', skinD: '#8a5a36', skinL: '#d39c6c', cloth: CAM[0], clothD: '#3d4430', clothL: '#a39a72',
      iris: '#20140c', brow: '#5a1f10', lash: '#120a06', lip: '#a8503f', cheek: '#a86e48', mouthW: 6,
      bg: bgPlain('#141a12', '#182016', function () { R(0, 0, GW, 3, '#0e130c'); R(4, 7, 12, 1, '#3c4a2c'); R(4, 10, 8, 1, '#3c4a2c'); R(44, 20, 12, 1, '#26301e'); R(0, 34, 10, 1, '#26301e'); }),
      back: function (cx, top, a2) { ell(cx, top + 25, 9, 5, '#7a2a14'); R(cx - 9, top + 23, 18, 1, '#9a3a1c'); },                    // low bun behind the neck
      torso: function (cx, sy) {
        camo(0, sy, GW, GH - sy, CAM, 11, clip);
        R(cx - 2, sy + 9, 5, 5, '#3d4430'); R(cx - 1, sy + 10, 3, 1, '#15180f'); R(cx - 1, sy + 12, 3, 1, '#15180f');     // rank tab on the chest
        R(cx - 19, sy + 11, 11, 3, '#3d4430'); R(cx - 18, sy + 12, 9, 1, '#15180f');           // name tape
        R(cx + 9, sy + 11, 11, 3, '#3d4430'); R(cx + 10, sy + 12, 9, 1, '#15180f');
      },
      collar: function (cx, sy) {
        R(cx - 5, sy + 1, 10, 4, '#a08a64');                                                    // tan undershirt
        for (var i = 0; i < 7; i++) { R(cx - 9 + i, sy - 2 + i, 4, 1, i % 3 ? CAM[0] : CAM[2]); R(cx + 5 - i, sy - 2 + i, 4, 1, i % 3 ? CAM[1] : CAM[0]); }
      },
      hair: function (cx, top, w, hgt) {
        R(cx - 11, top + 6, 2, 8, '#7a2a14'); R(cx + 9, top + 6, 2, 8, '#7a2a14');              // hair pulled back tight at the temples
        P(cx - 11, top + 18, '#d8d2c0'); P(cx + 10, top + 18, '#d8d2c0');                       // ear studs
      },
      front: function (cx, top, w, hgt) {
        // patrol cap: flat-topped crown with a short stiff bill
        var cy = top - 7;
        R(cx - 11, cy + 1, 22, 11, CAM[0]); R(cx - 10, cy, 20, 1, CAM[3]); R(cx - 12, cy + 4, 24, 8, CAM[0]);
        camo(cx - 12, cy + 1, 24, 11, CAM, 4, function (x, y) { return y > cy + 3 || Math.abs(x - cx) < 11; });
        R(cx + 8, cy + 2, 4, 10, '#3d4430');
        R(cx - 12, cy + 12, 24, 2, '#3d4430');                                                   // band
        R(cx - 11, cy + 14, 22, 1, CAM[3]); R(cx - 10, cy + 15, 20, 1, CAM[1]); R(cx - 8, cy + 16, 16, 1, CAM[2]);    // short curved bill
        R(cx - 9, cy + 17, 18, 1, '#6e4628');                                                    // its shadow on the brow
        R(cx - 2, cy + 6, 5, 4, '#2a301f'); R(cx - 1, cy + 7, 3, 2, '#15180f'); P(cx, cy + 7, '#8a8a5c');   // subdued rank
      }
    }, a);
  };

  // GENERIC fallback: a neutral grey operator silhouette, used for unknown looks.
  LOOKS.generic = function (a) {
    humanoid({
      w: 22, h: 28, top: 14, jaw: 0.6, shY: 46, shW: 25, slope: 2.6, neckW: 5, eyeGap: 4,
      skin: '#9aa7b2', skinD: '#6b7884', skinL: '#bcc8d2', cloth: '#3a4652', clothD: '#27313a', clothL: '#5d6c7a',
      eyeW: '#dfe6ec', iris: '#27313a', brow: '#3a4652', lip: '#6b7884', mouthD: '#141a20', mouthW: 6,
      bg: bgPlain('#10161c', '#131b22'),
      hair: function (cx, top, w, hgt) { hairCap(cx, top, w, hgt, 0.16, 0.34, '#27313a', '#3a4652'); },
      collar: function (cx, sy) { R(cx - 6, sy + 1, 12, 3, '#27313a'); }
    }, a);
  };

  // AI: clearly not a person. A glowing blue orb with orbiting rings and a waveform that pulses with speech.
  LOOKS.ai = function (a) {
    var f = a.f, lvl = a.level || 0, cx = 28, cy = 27;
    R(0, 0, GW, GH, '#020814');
    for (var gy = 4; gy < GH; gy += 8) R(0, gy, GW, 1, '#06142a');
    for (var gx = 4; gx < GW; gx += 8) R(gx, 0, 1, GH, '#06142a');
    var r = 12 + lvl * 3 + Math.sin(f * 0.5) * 0.6;
    var cols = ['#0a2a66', '#124aa8', '#1f74e0', '#4fc3f7', '#bfefff', '#ffffff'], rs = [1.55, 1.25, 1, 0.74, 0.44, 0.2];
    for (var i = 0; i < cols.length; i++) {
      var rr = r * rs[i];
      if (i < 2) {                                                           // dithered halo
        for (var y = Math.floor(cy - rr); y <= cy + rr; y++) for (var x = Math.floor(cx - rr); x <= cx + rr; x++) {
          var d = (x - cx) * (x - cx) + (y - cy) * (y - cy);
          if (d <= rr * rr && ((x + y + (i ? f : 0)) & 1) === 0) P(x, y, cols[i]);
        }
      } else ell(cx - (i > 3 ? 1 : 0), cy - (i > 3 ? 1 : 0), rr, rr, cols[i]);
    }
    for (var k = 0; k < 40; k++) {                                            // two tilted orbit rings
      var t = (k / 40) * Math.PI * 2 + f * 0.12;
      var ox = Math.cos(t) * 22, oy = Math.sin(t) * 6;
      var x1 = cx + ox * 0.94 - oy * 0.34, y1 = cy + ox * 0.34 + oy * 0.94;
      if (Math.sin(t) > -0.2 || Math.abs(ox) > r) P(x1, y1, k % 5 === 0 ? '#bfefff' : '#2f7fd0');
      var x2 = cx + ox * 0.9 + oy * 0.42, y2 = cy - ox * 0.42 + oy * 0.9;
      if (Math.sin(t) < 0.2 || Math.abs(ox) > r) P(x2, y2, k % 7 === 0 ? '#8fd6ff' : '#1b4f96');
    }
    // waveform: the 'voice'. Flat with a slow ripple when silent, tall bars while speaking.
    var base = 53;
    R(3, base, GW - 6, 1, '#0d2c5c');
    for (var b = 0; b < 25; b++) {
      var env = Math.sin(((b + 0.5) / 25) * Math.PI);
      var n = hash(b, f, 5) * 0.75 + 0.25 * Math.abs(Math.sin(b * 0.9 + f * 0.8));
      var hh = lvl > 0.02 ? Math.round(1 + n * env * 9 * (0.45 + lvl)) : (Math.sin(b * 0.6 + f * 0.3) > 0.6 ? 1 : 0);
      var bx = 3 + b * 2;
      if (hh > 0) { R(bx, base - hh, 1, hh * 2 + 1, '#2f8fe8'); R(bx, base - Math.max(0, hh - 2), 1, Math.max(1, (hh - 2) * 2 + 1), '#9fe4ff'); }
      else P(bx, base, '#2f8fe8');
    }
    R(2, 2, 5, 1, '#2f7fd0'); R(2, 2, 1, 5, '#2f7fd0'); R(GW - 7, 2, 5, 1, '#2f7fd0'); R(GW - 3, 2, 1, 5, '#2f7fd0');
  };

  // ---------------------------------------------------------------- animation state + compositing
  var MOUTH_SEQ = [1, 2, 3, 1, 0, 2, 1, 3, 2, 0, 1, 2];
  function animFor(key, talking, f) {
    var seed = 0, i; for (i = 0; i < key.length; i++) seed = (seed * 31 + key.charCodeAt(i)) & 0xffff;
    var red = S.reduced, period = 34 + (seed % 17), ph = (f + seed) % period;
    var a = { f: red ? 0 : f, blink: !red && ph < 2, mouth: 0, level: 0, dy: 0, dx: 0, brow: 0, look: 0 };
    if (!red) {
      a.dy = Math.round(Math.sin((f + seed) * 0.33) * 0.9);
      var lp = (f + seed * 3) % 90; a.look = lp > 70 && lp < 80 ? (seed % 2 ? 1 : -1) : 0;
    }
    if (talking) {
      a.mouth = red ? 1 : MOUTH_SEQ[(f + seed) % MOUTH_SEQ.length];
      a.level = red ? 0.6 : 0.45 + 0.55 * hash(f, seed, 9);
      if (!red) { a.dy += (a.mouth === 2 ? 1 : 0); a.brow = (f % 14) < 3 ? 1 : 0; }
    }
    return a;
  }
  function gridCanvas(id) {
    if (!S.off[id]) { var c = document.createElement('canvas'); c.width = GW; c.height = GH; S.off[id] = c; }
    return S.off[id];
  }
  // Draw a look into its off-screen grid, then add the video-link treatment (scan lines, static, roll bar).
  function drawGrid(key, look, talking, f, noise) {
    var c = gridCanvas(key), g = c.getContext('2d'), a = animFor(key, talking, f);
    G = g; g.clearRect(0, 0, GW, GH);
    try { (LOOKS[look] || LOOKS.generic)(a); } catch (e) { G = g; R(0, 0, GW, GH, '#10161c'); }
    g.fillStyle = 'rgba(0,0,0,0.20)';
    for (var y = 1; y < GH; y += 2) g.fillRect(0, y, GW, 1);
    if (!S.reduced) {
      var n = noise == null ? 0.012 : noise, cnt = Math.round(GW * GH * n);
      for (var i = 0; i < cnt; i++) {
        var v = hash(i, f, 21), x = Math.floor(hash(i, f, 1) * GW), yy = Math.floor(hash(i, f, 2) * GH);
        g.fillStyle = v > 0.5 ? 'rgba(255,255,255,' + (0.25 + v * 0.5).toFixed(2) + ')' : 'rgba(0,0,0,0.6)';
        g.fillRect(x, yy, v > 0.9 ? 3 : 1, 1);
      }
      var roll = (f * 3) % (GH + 40) - 20;
      g.fillStyle = 'rgba(255,255,255,0.07)'; g.fillRect(0, roll, GW, 4);
      if (hash(f, 3, 77) > 0.93) {                                           // occasional one-row tear
        var ty = Math.floor(hash(f, 5, 78) * (GH - 2));
        g.drawImage(c, 0, ty, GW, 2, 2, ty, GW, 2);
      }
    }
    return c;
  }
  function blit(dst, src) {
    var g = dst.getContext('2d'); g.imageSmoothingEnabled = false;
    g.clearRect(0, 0, dst.width, dst.height); g.drawImage(src, 0, 0, dst.width, dst.height);
  }

  // ---------------------------------------------------------------- inset tactical map
  function mapProj(w, hh) {
    var ex = (S.p && S.p.extent) || {}, lo = arr(ex.lon), la = arr(ex.lat);
    var w0 = +lo[0], e0 = +lo[1], s0 = +la[0], n0 = +la[1];
    if (!(isFinite(w0) && isFinite(e0) && e0 > w0)) { w0 = 100; e0 = 130; }
    if (!(isFinite(s0) && isFinite(n0) && n0 > s0)) { s0 = 0; n0 = 30; }
    var k = Math.cos(((s0 + n0) / 2) * Math.PI / 180), pad = 4;
    var sc = Math.min((w - 2 * pad) / ((e0 - w0) * k), (hh - 2 * pad) / (n0 - s0));
    var ox = (w - (e0 - w0) * k * sc) / 2, oy = (hh - (n0 - s0) * sc) / 2;
    return { w0: w0, e0: e0, s0: s0, n0: n0, sc: sc, k: k,
             x: function (lon) { return ox + (lon - w0) * k * sc; }, y: function (lat) { return oy + (n0 - lat) * sc; },
             x0: ox, y0: oy, x1: ox + (e0 - w0) * k * sc, y1: oy + (n0 - s0) * sc };
  }
  function buildMapStatic(w, hh, dpr) {
    var c = document.createElement('canvas'); c.width = Math.round(w * dpr); c.height = Math.round(hh * dpr);
    var g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    var pr = mapProj(w, hh), i, j;
    c.boxes = [];                                                           // label rectangles the live labels must avoid
    g.fillStyle = '#04080d'; g.fillRect(0, 0, w, hh);
    g.save(); g.beginPath(); g.rect(pr.x0, pr.y0, pr.x1 - pr.x0, pr.y1 - pr.y0); g.clip();
    g.fillStyle = '#061521'; g.fillRect(0, 0, w, hh);
    g.strokeStyle = 'rgba(79,195,247,0.10)'; g.lineWidth = 1; g.beginPath();              // graticule
    for (var lon = Math.ceil(pr.w0 / 5) * 5; lon <= pr.e0; lon += 5) { g.moveTo(Math.round(pr.x(lon)) + 0.5, pr.y0); g.lineTo(Math.round(pr.x(lon)) + 0.5, pr.y1); }
    for (var lat = Math.ceil(pr.s0 / 5) * 5; lat <= pr.n0; lat += 5) { g.moveTo(pr.x0, Math.round(pr.y(lat)) + 0.5); g.lineTo(pr.x1, Math.round(pr.y(lat)) + 0.5); }
    g.stroke();
    var land = (window.CA_GEO && arr(window.CA_GEO.land50)) || [];
    g.fillStyle = '#12303a'; g.strokeStyle = '#2f7f8f'; g.lineWidth = 1; g.lineJoin = 'round';
    for (i = 0; i < land.length; i++) {
      var ring = land[i]; if (!Array.isArray(ring) || ring.length < 3) continue;
      var a = 1e9, b = -1e9, cc = 1e9, d = -1e9;
      for (j = 0; j < ring.length; j++) { var q = ring[j]; if (q[0] < a) a = q[0]; if (q[0] > b) b = q[0]; if (q[1] < cc) cc = q[1]; if (q[1] > d) d = q[1]; }
      if (b < pr.w0 || a > pr.e0 || d < pr.s0 || cc > pr.n0) continue;
      g.beginPath();
      for (j = 0; j < ring.length; j++) { var X = pr.x(ring[j][0]), Y = pr.y(ring[j][1]); if (j) g.lineTo(X, Y); else g.moveTo(X, Y); }
      g.closePath(); g.fill(); g.stroke();
    }
    arr(S.p.sectors).forEach(function (s) {                                                  // defended rings
      if (!s || !(+s.ring_km > 0)) return;
      var r = (+s.ring_km / 111.2) * pr.sc;
      g.beginPath(); g.arc(pr.x(+s.lon), pr.y(+s.lat), r, 0, Math.PI * 2);
      g.fillStyle = 'rgba(255,82,82,0.07)'; g.fill();
      g.setLineDash([4, 3]); g.strokeStyle = 'rgba(255,110,110,0.6)'; g.stroke(); g.setLineDash([]);
    });
    g.restore();
    g.strokeStyle = '#1d3a4a'; g.strokeRect(pr.x0 + 0.5, pr.y0 + 0.5, pr.x1 - pr.x0 - 1, pr.y1 - pr.y0 - 1);
    g.font = '10px ui-monospace,Menlo,Consolas,monospace'; g.textBaseline = 'middle';
    arr(S.p.bases).forEach(function (bs) {                                                   // friendly bases
      if (!bs) return;
      var x = clamp(pr.x(+bs.lon), pr.x0 + 8, pr.x1 - 8), y = clamp(pr.y(+bs.lat), pr.y0 + 8, pr.y1 - 8);
      if (!isFinite(x) || !isFinite(y)) return;
      g.fillStyle = '#4fc3f7'; g.strokeStyle = '#04080d';
      if (bs.offmap) { g.beginPath(); g.moveTo(x + 5, y - 5); g.lineTo(x - 4, y - 3); g.lineTo(x + 3, y + 4); g.closePath(); g.fill(); }
      else { g.fillRect(x - 3, y - 3, 7, 7); g.fillStyle = '#04080d'; g.fillRect(x - 1, y - 1, 3, 3); }
      var nm = str(bs.name).replace(/\s*\(off map\)/i, '') + (bs.offmap ? ' \u2197' : '');
      var tw = g.measureText(nm).width, right = x + 8 + tw > pr.x1 - 2;
      g.textAlign = right ? 'right' : 'left'; g.fillStyle = 'rgba(143,214,255,0.85)';
      var lx = right ? x - 7 : x + 7, ly = y + (bs.offmap ? 9 : 0);
      g.fillText(nm, lx, ly); c.boxes.push([right ? lx - tw : lx, ly - 6, tw, 12]);
    });
    return c;
  }
  function sectorLabel(g, pr, s, x, y, hot, boxes) {
    var id = str(s.id), nm = str(s.name);
    g.font = (hot ? 'bold 11px ' : '10px ') + 'ui-monospace,Menlo,Consolas,monospace'; g.textBaseline = 'middle';
    var txt = hot ? nm : id, tw = g.measureText(txt).width, off = hot ? 16 : 8, dyy = hot ? 16 : 8, tx = 0, ty = 0;
    var cand = [[1, -1], [-1, -1], [1, 1], [-1, 1], [0, -1.6], [0, 1.6]], best = 1e9;
    for (var ci = 0; ci < cand.length; ci++) {                            // first placement that hits no other label
      var cx2 = cand[ci][0] > 0 ? x + off : cand[ci][0] < 0 ? x - off - tw : x - tw / 2, cy2 = y + cand[ci][1] * dyy;
      var px = clamp(cx2, pr.x0 + 4, pr.x1 - tw - 4), py = clamp(cy2, pr.y0 + 9, pr.y1 - 9), bad = Math.abs(px - cx2) + Math.abs(py - cy2) + ci * 0.01;
      for (var bi = 0; bi < boxes.length; bi++) { var b = boxes[bi]; if (px - 4 < b[0] + b[2] && px + tw + 4 > b[0] && py - 8 < b[1] + b[3] && py + 8 > b[1]) bad += 100; }
      if (bad < best) { best = bad; tx = px; ty = py; }
    }
    boxes.push([tx - 3, ty - 7, tw + 6, 14]);
    if (hot) { g.fillStyle = 'rgba(4,8,13,0.85)'; g.fillRect(tx - 3, ty - 7, tw + 6, 14); g.strokeStyle = '#ffd24a'; g.lineWidth = 1; g.strokeRect(tx - 2.5, ty - 6.5, tw + 5, 13); }
    g.textAlign = 'left'; g.fillStyle = hot ? '#ffe9a8' : (s.a2ad ? '#ff9a9a' : '#cfe9f7'); g.fillText(txt, tx, ty);
  }
  function drawMap(t) {
    var cv = S.el && S.el.map; if (!cv) return;
    var w = cv.clientWidth, hh = cv.clientHeight; if (w < 20 || hh < 20) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(hh * dpr) || !S.mapStatic) {
      cv.width = Math.round(w * dpr); cv.height = Math.round(hh * dpr); S.mapStatic = buildMapStatic(w, hh, dpr);
    }
    var g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(S.mapStatic, 0, 0); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    var pr = mapProj(w, hh), focus = S.phase === 'run' ? arr(curLine().focus).map(str) : [];
    var ph = S.reduced ? 0.5 : (t % 1200) / 1200, hot = [], cold = [], boxes = (S.mapStatic.boxes || []).slice();
    arr(S.p.sectors).forEach(function (s) {
      if (!s) return;
      var x = pr.x(+s.lon), y = pr.y(+s.lat); if (!isFinite(x) || !isFinite(y)) return;
      var on = focus.indexOf(str(s.id)) >= 0, col = s.a2ad ? '#ff6e6e' : '#ffd24a';
      g.fillStyle = col; g.beginPath(); g.moveTo(x, y - 5); g.lineTo(x + 5, y); g.lineTo(x, y + 5); g.lineTo(x - 5, y); g.closePath(); g.fill();
      g.fillStyle = '#04080d'; g.fillRect(x - 1, y - 1, 2, 2);
      boxes.push([x - 7, y - 7, 14, 14]); if (on) hot.push([s, x, y]); else cold.push([s, x, y]);
    });
    hot.forEach(function (it) {                                                              // targeting reticles on top
      var x = it[1], y = it[2], r = 11 + (S.reduced ? 0 : Math.sin(ph * Math.PI * 2) * 2);
      g.strokeStyle = '#ffd24a'; g.lineWidth = 1.5;
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke();
      g.beginPath();
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { g.moveTo(x + d[0] * (r - 3), y + d[1] * (r - 3)); g.lineTo(x + d[0] * (r + 6), y + d[1] * (r + 6)); });
      g.stroke();
      if (!S.reduced) { g.globalAlpha = 1 - ph; g.beginPath(); g.arc(x, y, r + ph * 22, 0, Math.PI * 2); g.stroke(); g.globalAlpha = 1; }
    });
    hot.forEach(function (it) { sectorLabel(g, pr, it[0], it[1], it[2], true, boxes); });
    cold.forEach(function (it) { sectorLabel(g, pr, it[0], it[1], it[2], false, boxes); });
    if (S.el.mapTag) {
      var txt = hot.length ? 'FOCUS: ' + hot.map(function (it) { return str(it[0].id); }).join(' \u00b7 ') : 'NO FOCUS';
      if (S.el.mapTag.textContent !== txt) S.el.mapTag.textContent = txt;
    }
  }

  // ---------------------------------------------------------------- DOM
  function btn(label, cls, fn, title) {
    var b = h('button', cls, label); b.type = 'button'; b.setAttribute('aria-label', title || label); if (title) b.title = title;
    b.addEventListener('click', function (ev) { ev.preventDefault(); fn(); });
    return b;
  }
  function build(root) {
    ensureCss();
    var p = S.p, el = S.el = {};
    while (root.firstChild) root.removeChild(root.firstChild);
    var wrap = el.wrap = h('div', 'cab'); wrap.setAttribute('role', 'region'); wrap.setAttribute('aria-label', 'Mission briefing');
    var head = h('div', 'cab-head'), hl = h('div');
    el.title = h('h2', 'cab-title', str(p.title)); el.sub = h('div', 'cab-sub', str(p.subtitle));
    hl.appendChild(el.title); hl.appendChild(el.sub); head.appendChild(hl);
    el.label = h('div', 'cab-label', str(p.label)); el.label.style.display = p.label ? '' : 'none'; head.appendChild(el.label);
    wrap.appendChild(head);

    var stage = el.stage = h('div', 'cab-stage');
    // main portrait + name plate
    var por = h('div', 'cab-panel cab-por');
    el.main = document.createElement('canvas'); el.main.width = GW * 4; el.main.height = GH * 4;
    el.main.setAttribute('role', 'img'); el.main.setAttribute('aria-label', 'Speaker portrait');
    el.main.style.imageRendering = 'pixelated';
    por.appendChild(el.main);
    el.plate = h('div', 'cab-plate'); el.name = h('div', 'cab-name'); el.role = h('div', 'cab-role');
    el.plate.appendChild(el.name); el.plate.appendChild(el.role); por.appendChild(el.plate);
    stage.appendChild(por);
    // text console
    var con = h('div', 'cab-panel cab-con'), tag = h('div', 'cab-tag');
    tag.appendChild(h('span', null, 'SECURE CHANNEL \u00b7 TRANSCRIPT')); el.status = h('span', null, ''); tag.appendChild(el.status);
    con.appendChild(tag);
    el.log = h('div', 'cab-log'); el.log.setAttribute('aria-live', 'polite'); con.appendChild(el.log);
    stage.appendChild(con);
    // inset map
    var mp = h('div', 'cab-panel cab-map'), mtag = h('div', 'cab-tag');
    mtag.appendChild(h('span', null, 'THEATER MAP')); el.mapTag = h('span', null, 'NO FOCUS'); mtag.appendChild(el.mapTag);
    mp.appendChild(mtag);
    el.map = document.createElement('canvas'); el.map.setAttribute('role', 'img'); el.map.setAttribute('aria-label', 'Tactical map of the places being discussed');
    mp.appendChild(el.map); stage.appendChild(mp);
    // roster of everyone on the call
    var ros = h('div', 'cab-panel cab-ros'); ros.setAttribute('aria-label', 'On the call');
    el.cells = {};
    speakerKeys().forEach(function (k) {
      var sp = speaker(k), cell = h('div', 'cab-rcell'), cv = document.createElement('canvas');
      cv.width = GW; cv.height = GH; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', sp.name);
      cell.style.setProperty('--ac', accent(sp.look));
      var tx = h('div', 'cab-rtxt'); tx.appendChild(h('b', null, sp.name)); tx.appendChild(h('i', null, sp.role));
      cell.appendChild(cv); cell.appendChild(tx); ros.appendChild(cell);
      el.cells[k] = { cell: cell, cv: cv, look: sp.look };
    });
    stage.appendChild(ros);
    // controls
    var ctl = h('div', 'cab-ctl');
    el.prog = h('div', 'cab-prog'); el.progTxt = h('span', null, ''); el.pips = h('span', 'cab-pips');
    lines().forEach(function () { el.pips.appendChild(h('span')); });
    el.prog.appendChild(el.progTxt); el.prog.appendChild(el.pips); ctl.appendChild(el.prog);
    el.sound = btn('\ud83d\udd07 Sound off', 'ghost', toggleSound, 'Toggle typewriter sound'); el.sound.setAttribute('aria-pressed', 'false');
    el.voice = btn('\ud83d\udde3 Voice on', 'ghost', toggleVoice, 'Toggle the spoken briefing'); el.voice.setAttribute('aria-pressed', 'true');
    el.voice.style.display = hasVoice() ? '' : 'none';
    if (hasVoice()) el.sound.style.display = 'none';          // the recorded voice replaces the typewriter blips
    el.skip = btn('Skip briefing', 'ghost', function () { finish(true); });
    el.back = btn('\u25c0 Back', '', back, 'Back');
    el.next = btn('Next \u25b6', 'pri', next, 'Next');
    el.cta = btn(str(p.cta || 'Continue'), 'cta', function () { finish(false); }); el.cta.style.display = 'none';
    [el.voice, el.sound, el.skip, el.back, el.next, el.cta].forEach(function (b) { ctl.appendChild(b); });
    ctl.appendChild(h('div', 'cab-hint', 'Space / Enter / \u2192 next \u00b7 \u2190 back \u00b7 Esc skip'));
    stage.appendChild(ctl);
    el.over = h('div', 'cab-over'); el.overBox = h('div'); el.over.appendChild(el.overBox); stage.appendChild(el.over);
    wrap.appendChild(stage); root.appendChild(wrap);
    S.mapStatic = null; S.shown = null; S.shownN = -1;
    if (S.ro) { try { S.ro.disconnect(); } catch (e) {} S.ro = null; }
    if (window.ResizeObserver) { S.ro = new ResizeObserver(function () { layout(); }); S.ro.observe(wrap); }
  }

  // Rebuild the transcript for the current line (older lines dimmed above, current line last).
  function renderLog() {
    var el = S.el, ls = lines(), i;
    while (el.log.firstChild) el.log.removeChild(el.log.firstChild);
    el.typed = el.rest = null;
    if (S.phase === 'intro' || S.phase === 'idle' || !ls.length) return;
    for (i = Math.max(0, S.index - 3); i <= S.index; i++) {
      var l = ls[i] || {}, sp = speaker(l.s), row = h('div', 'cab-line' + (i < S.index ? ' old' : ''));
      var who = h('span', 'cab-who', sp.name + ':'); who.style.color = accent(sp.look); row.appendChild(who);
      if (i < S.index) row.appendChild(h('span', null, str(l.t)));
      else {
        el.typed = h('span', null, ''); el.cur = h('span', 'cab-cur'); el.rest = h('span', 'cab-rest', str(l.t));
        el.rest.setAttribute('aria-hidden', 'true');
        row.appendChild(el.typed); row.appendChild(el.cur); row.appendChild(el.rest);
      }
      el.log.appendChild(row);
    }
    S.shownN = -1;
  }
  function typedCount(t) {
    var full = str(curLine().t).length;
    if (!S.typing) return full;
    if (S.reduced) return full;
    return Math.min(full, Math.floor(((t - S.lineStart) * voiceCps()) / 1000));
  }
  // Apply everything that depends on the line index / phase (cheap; called on change only).
  function syncLine() {
    var el = S.el; if (!el) return;
    var ls = lines(), total = ls.length, sp = speaker(curLine().s), run = S.phase === 'run', last = S.index >= total - 1;
    el.name.textContent = S.phase === 'intro' ? 'ESTABLISHING LINK\u2026' : (S.done ? 'CHANNEL CLOSED' : sp.name);
    el.role.textContent = S.phase === 'intro' ? 'handshake \u00b7 crypto sync' : (S.done ? 'transmission ended' : sp.role);
    el.plate.style.borderLeftColor = accent(sp.look);
    Object.keys(el.cells).forEach(function (k) { el.cells[k].cell.classList.toggle('on', run && !S.done && k === str(curLine().s)); });
    el.progTxt.textContent = total ? 'line ' + (Math.min(S.index, total - 1) + 1) + ' of ' + total : 'no lines';
    for (var i = 0; i < el.pips.children.length; i++) el.pips.children[i].className = i < S.index ? 'd' : (i === S.index && S.phase !== 'intro' ? 'c' : '');
    el.back.disabled = S.done || !run || S.index <= 0;
    el.skip.disabled = S.done; el.next.disabled = S.done; el.cta.disabled = S.done;
    var showCta = run && last;
    el.next.style.display = showCta ? 'none' : ''; el.cta.style.display = showCta ? '' : 'none';
    el.over.className = 'cab-over' + (S.phase === 'intro' ? ' show' : '') + (S.done ? ' show closed' : '');
    while (el.overBox.firstChild) el.overBox.removeChild(el.overBox.firstChild);
    if (S.done) { el.overBox.appendChild(document.createTextNode('CHANNEL CLOSED')); el.overBox.appendChild(h('small', null, S.skipped ? 'briefing skipped \u00b7 you have the watch' : 'briefing complete \u00b7 you have the watch')); }
    else if (S.phase === 'intro') { el.overBox.appendChild(document.createTextNode('INCOMING TRANSMISSION')); el.overBox.appendChild(h('small', null, 'secure link \u00b7 stand by')); }
    renderLog(); updateText(now());
  }
  function updateText(t) {
    var el = S.el; if (!el || !el.typed) { if (el && el.status) el.status.textContent = S.done ? 'CLOSED' : (S.phase === 'intro' ? 'CONNECTING' : ''); return; }
    var txt = str(curLine().t), n = typedCount(t);
    if (S.typing && n >= txt.length) { S.typing = false; }
    if (n !== S.shownN) {
      el.typed.textContent = txt.slice(0, n); el.rest.textContent = txt.slice(n);
      if (S.typing && n > S.shownN && S.shownN >= 0 && txt.charAt(n - 1) !== ' ') blip(t);
      S.shownN = n;
    }
    var st = S.done ? 'CLOSED' : (S.typing ? 'RECEIVING' : 'READY');
    if (el.status.textContent !== st) el.status.textContent = st;
  }

  // ---------------------------------------------------------------- controls
  function startLine(i, typed) {
    S.index = clamp(i, 0, Math.max(0, lines().length - 1));
    S.lineStart = now(); S.typing = !typed && !S.reduced && str(curLine().t).length > 0;
    syncLine(); layout();
    speak(S.index);
  }

  // ---------------------------------------------------------------- recorded voice (one clip per line)
  // Browsers refuse to play sound before the user has clicked or pressed a key on the page, so the first line
  // starts silently (or after the first Next) and the voice follows every later line. The text types at the
  // pace of the clip, so the words on screen and the speech finish together.
  function stopVoice() { if (S.voiceEl) { try { S.voiceEl.pause(); } catch (e) {} } S.voiceIdx = -1; }
  function speak(i) {
    stopVoice();
    var c = clipFor(i);
    if (!S.voice || !c || S.done) return;
    if (!S.voiceEl) { try { S.voiceEl = new Audio(); S.voiceEl.preload = 'auto'; } catch (e) { S.voiceEl = null; return; } }
    var a = S.voiceEl;
    try {
      a.src = c.src; a.currentTime = 0; S.voiceIdx = i;
      var pr = a.play();
      if (pr && pr.then) pr.then(function () { S.voiceUnlocked = true; S.voiceErr = ''; syncVoiceBtn(); },
                                 function (e) { S.voiceIdx = -1; S.voiceErr = (e && e.name) || 'blocked'; syncVoiceBtn(); });
    } catch (e) { S.voiceIdx = -1; S.voiceErr = 'error'; }
  }
  function voiceCps() {                      // characters per second that keeps the typing in step with the clip
    var c = clipFor(S.index), n = str(curLine().t).length;
    if (!S.voice || !c || S.voiceIdx !== S.index || !(c.seconds > 0.5)) return CPS;
    return Math.max(8, Math.min(CPS, n / Math.max(1, c.seconds - 0.4)));
  }
  function toggleVoice() {
    S.voice = !S.voice;
    if (!S.voice) stopVoice(); else if (S.phase === 'run' && !S.done) speak(S.index);
    syncVoiceBtn();
  }
  function syncVoiceBtn() {
    var b = S.el && S.el.voice; if (!b) return;
    var blocked = S.voice && S.voiceErr === 'NotAllowedError' && !S.voiceUnlocked;
    b.textContent = S.voice ? (blocked ? '\ud83d\udde3 Voice: press Next to hear it' : '\ud83d\udde3 Voice on') : '\ud83d\udd07 Voice off';
    b.setAttribute('aria-pressed', S.voice ? 'true' : 'false');
  }
  function endIntro() { if (S.phase !== 'intro') return; S.phase = 'run'; startLine(0, false); }
  function next() {
    if (S.done || !S.p) return;
    if (S.phase !== 'run') { S.phase = 'intro'; endIntro(); return; }
    if (S.voice && S.voiceErr === 'NotAllowedError' && !S.voiceUnlocked && S.typing) { speak(S.index); return; }   // first press unlocks sound: hear this line
    if (S.typing) { S.typing = false; updateText(now()); return; }       // first press: complete the line
    if (S.index >= lines().length - 1) { finish(false); return; }        // last line: hand over
    startLine(S.index + 1, false);
  }
  function back() {
    if (S.done || S.phase !== 'run') return;
    if (S.index > 0) startLine(S.index - 1, true);
  }
  function finish(skipped) {
    if (S.done || !S.p) return;
    S.done = true; S.skipped = !!skipped; S.typing = false; S.phase = 'run'; S.closedAt = now(); stopVoice();
    syncLine(); layout();
    if (!S.sent) {
      S.sent = true;
      try { S.api && S.api.setValue && S.api.setValue({ type: 'briefing_done', skipped: !!skipped, nonce: Date.now() + Math.random() }); } catch (e) {}
    }
  }
  function onKey(ev) {
    if (!S.el || !S.p || S.done || ev.defaultPrevented || ev.altKey || ev.ctrlKey || ev.metaKey) return;
    if (!S.el.wrap.isConnected || S.el.wrap.offsetWidth === 0) return;
    var k = ev.key, tg = ev.target, tag = tg && tg.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    var onBtn = tag === 'BUTTON';
    if (k === ' ' || k === 'Spacebar' || k === 'Enter') { if (onBtn) return; ev.preventDefault(); next(); }   // a focused button handles its own click
    else if (k === 'ArrowRight') { ev.preventDefault(); next(); }
    else if (k === 'ArrowLeft') { ev.preventDefault(); back(); }
    else if (k === 'Escape' || k === 'Esc') { ev.preventDefault(); finish(true); }
  }

  // ---------------------------------------------------------------- sound (WebAudio, off by default)
  function toggleSound() {
    S.sound = !S.sound;
    if (S.sound && !S.audio) { try { var AC = window.AudioContext || window.webkitAudioContext; if (AC) S.audio = new AC(); } catch (e) { S.audio = null; } }
    if (S.sound && S.audio && S.audio.state === 'suspended') { try { S.audio.resume(); } catch (e) {} }
    if (S.el && S.el.sound) { S.el.sound.textContent = S.sound ? '\ud83d\udd0a Sound on' : '\ud83d\udd07 Sound off'; S.el.sound.setAttribute('aria-pressed', S.sound ? 'true' : 'false'); }
    if (S.sound) blip(now() + 1000);
  }
  function blip(t) {
    if (!S.sound || !S.audio || t - S.lastBlip < 55) return;
    S.lastBlip = t;
    try {
      var ac = S.audio, o = ac.createOscillator(), g = ac.createGain(), t0 = ac.currentTime;
      var look = speaker(curLine().s).look, base = { adjutant: 880, navy: 660, airforce: 440, army: 560, ai: 1100 }[look] || 600;
      o.type = look === 'ai' || look === 'adjutant' ? 'sine' : 'square';
      o.frequency.value = base + (hash(Math.floor(t), 1, 2) - 0.5) * 60;
      g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(0.035, t0 + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.045);
      o.connect(g); g.connect(ac.destination); o.start(t0); o.stop(t0 + 0.05);
    } catch (e) {}
  }

  // ---------------------------------------------------------------- layout + frame loop
  function layout() {
    var el = S.el; if (!el || !el.wrap) return;
    var w = el.wrap.clientWidth;
    if (w <= 0) return;                                                  // hidden: wait for the ResizeObserver / next frame
    el.wrap.classList.toggle('mid', w >= 600 && w < 900);
    el.wrap.classList.toggle('narrow', w < 600);
    el.wrap.classList.toggle('reduced', S.reduced);
    if (!S.started) { S.started = true; S.phase = 'intro'; S.introStart = now(); syncLine(); }
    if (w !== S.mapW) { S.mapW = w; S.mapStatic = null; }
    drawMap(now());
    var hh = Math.ceil(el.wrap.getBoundingClientRect().height);
    if (hh > 0 && hh !== S.lastH) { S.lastH = hh; try { S.api && S.api.setHeight && S.api.setHeight(hh); } catch (e) {} }
  }
  function drawPortraits(t) {
    var el = S.el, f = S.frame, curKey = str(curLine().s), run = S.phase === 'run' && !S.done;
    var talkingNow = run && S.typing;
    Object.keys(el.cells).forEach(function (k) {
      var c = el.cells[k], src = drawGrid(k, c.look, talkingNow && k === curKey, f, S.done ? 0.06 : null);
      var g = c.cv.getContext('2d'); g.clearRect(0, 0, GW, GH); g.drawImage(src, 0, 0);
    });
    var mainSrc;
    if (S.phase === 'intro' || S.phase === 'idle') {
      // static resolving into the first portrait
      var k = clamp((t - S.introStart) / INTRO_MS, 0, 1), first = str((lines()[0] || {}).s);
      mainSrc = drawGrid('__intro', speaker(first).look, false, f, S.reduced ? 0 : 0.9 * (1 - k) * (1 - k) + 0.02);
      var g2 = mainSrc.getContext('2d');
      if (k < 0.35) { g2.fillStyle = 'rgba(0,0,0,' + (0.9 - k * 2).toFixed(2) + ')'; g2.fillRect(0, 0, GW, GH); }
    } else if (S.done) {
      mainSrc = drawGrid('__closed', speaker(curKey).look, false, f, S.reduced ? 0 : 0.5);
      var g3 = mainSrc.getContext('2d'); g3.fillStyle = 'rgba(0,0,0,0.62)'; g3.fillRect(0, 0, GW, GH);
    } else if (el.cells[curKey]) mainSrc = S.off[curKey];
    else mainSrc = drawGrid(curKey || '__none', speaker(curKey).look, talkingNow, f, null);
    blit(el.main, mainSrc);
  }
  function tick() {
    S.raf = 0;
    var el = S.el;
    if (!el || !el.wrap || !el.wrap.isConnected) return;               // DOM gone: stop; render() restarts the loop
    schedule();
    var t = now();
    if (!S.started) { layout(); if (!S.started) return; }
    if (S.phase === 'intro' && t - S.introStart >= INTRO_MS) endIntro();
    updateText(t);
    if (t - S.lastFrame >= 1000 / FPS) {
      S.lastFrame = t; S.frame++;
      try { drawPortraits(t); drawMap(t); } catch (e) { if (window.console) console.error('briefing.js draw', e); }
      if (S.typing === false && S.wasTyping) syncLineLight();
      S.wasTyping = S.typing;
    }
  }
  function syncLineLight() { /* reserved: nothing depends on typing->idle beyond what updateText does */ }
  function schedule() {
    if (S.raf) return;
    S.raf = (window.requestAnimationFrame || function (fn) { return setTimeout(fn, 33); })(tick);
  }

  // ---------------------------------------------------------------- public view + test hooks
  function reducedMotion() { try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; } }
  function render(root, payload, api) {
    if (!root) return;
    var p = payload && typeof payload === 'object' ? payload : {};
    var key = payloadKey(p), fresh = key !== S.key;
    S.api = api || S.api; S.p = p; S.reduced = reducedMotion();
    if (fresh) {
      S.key = key; S.index = 0; S.typing = false; S.phase = 'idle'; S.done = false; S.skipped = false; S.sent = false;
      S.started = false; S.lastH = 0; S.off = {}; S.frame = 0;
    }
    if (fresh || S.root !== root || !S.el || !S.el.wrap || S.el.wrap.parentNode !== root) {
      S.root = root; build(root); syncLine();
    }
    if (!S.keysBound) { S.keysBound = true; document.addEventListener('keydown', onKey); window.addEventListener('resize', layout); }
    installHooks();
    layout();
    if (S.lastH) { try { S.api && S.api.setHeight && S.api.setHeight(S.lastH); } catch (e) {} }
    schedule();
  }
  function installHooks() {
    CA.test = CA.test || {};
    CA.test.view = 'briefing';
    CA.test.state = function () { return { index: S.index, total: lines().length, typing: !!(S.typing && S.phase === 'run'), done: !!S.done, phase: S.phase, skipped: !!S.skipped,
      voice: !!S.voice, voiceClips: arr(S.p && S.p.audio).filter(function (a) { return a && a.src; }).length,
      speaking: S.voiceIdx, voiceSrc: S.voiceEl ? str(S.voiceEl.currentSrc || S.voiceEl.src) : '', voicePaused: S.voiceEl ? !!S.voiceEl.paused : true,
      voiceErr: S.voiceErr, voiceTime: S.voiceEl ? Math.round(S.voiceEl.currentTime * 10) / 10 : 0 }; };
    CA.test.toggleVoice = function () { toggleVoice(); };
    CA.test.next = function () { next(); };
    CA.test.skip = function () { finish(true); };
    CA.test.back = function () { back(); };
  }
  CA.views.briefing = { render: render };
})();
