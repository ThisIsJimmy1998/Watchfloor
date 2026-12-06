/* assetinfo.js : collection asset reference panel (window.CA.views.assetinfo).
   One pixel-art icon button per collection asset; the selected asset is shown as a small software-rendered
   3D model (rotatable by click-drag, arrow keys, auto-rotate) beside its technical description.
   Plain ES2017, one IIFE, no libraries, no network, no image files. Every model is built procedurally
   from boxes, lofts, slabs and dishes and rasterised into a low-resolution buffer that is upscaled with
   smoothing off, so it reads as chunky pixel art like the briefing portraits.
   UNCLASSIFIED // FICTIONAL training exercise. The view only shows what the payload carries. */
(function () {
  'use strict';
  var CA = window.CA = window.CA || {}; CA.views = CA.views || {};

  var FONT = 'system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif';
  var MONO = 'ui-monospace,SFMono-Regular,Menlo,Consolas,"Liberation Mono",monospace';
  var BW = 160, BH = 110;            // low-res model buffer (logical pixels)
  var IW = 36, IH = 22;              // icon buffer
  var STACK_W = 760;                 // below this the model stacks above the text
  var DEG = Math.PI / 180;
  var HOME_YAW = 35, HOME_PITCH = 20, PITCH_MAX = 80;
  var AUTO_SPEED = 14;               // deg per second
  var S = null;                      // the single module-level view state

  /* ---------- small utilities ---------- */
  function arr(v) { return Array.isArray(v) ? v : []; }
  function str(v) { return v === null || v === undefined ? '' : String(v); }
  function fin(v) { return typeof v === 'number' && isFinite(v); }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function h(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined && text !== null) e.textContent = str(text); return e; }
  function add(parent) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) parent.appendChild(arguments[i]); return parent; }
  function setClass(e, cls, on) { if (on) e.classList.add(cls); else e.classList.remove(cls); }
  function reducedMotion() { try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; } }
  function now() { return (window.performance && performance.now) ? performance.now() : Date.now(); }
  function wrapDeg(a) { a = a % 360; if (a > 180) a -= 360; if (a <= -180) a += 360; return a; }
  function safeColor(c, dflt) { c = str(c).trim(); return /^#[0-9a-fA-F]{6}$/.test(c) || /^#[0-9a-fA-F]{3}$/.test(c) ? c : dflt; }

  /* ---------- styles (scoped under .ai, injected once) ---------- */
  var CSS = [
    '.ai{box-sizing:border-box;width:100%;padding:10px 12px 12px;background:#0e1117;color:#e6edf3;font:13px/1.45 ' + FONT + ';overflow:hidden;overflow-wrap:anywhere;-webkit-font-smoothing:antialiased}',
    '.ai *{box-sizing:border-box}',
    '.ai [hidden]{display:none!important}',
    '.ai-head{display:flex;align-items:baseline;gap:6px 14px;flex-wrap:wrap;padding:8px 12px 9px;background:linear-gradient(180deg,#141c28,#0f1620);border:1px solid #263445;border-left:3px solid #4fc3f7;border-radius:4px}',
    '.ai-title{font-size:13px;font-weight:700;letter-spacing:2.2px}',
    '.ai-sub{font-size:11px;color:#8496aa;letter-spacing:.4px}',
    '.ai-groups{display:flex;flex-wrap:wrap;gap:8px 18px;margin-top:10px}',
    '.ai-grp{min-width:0;max-width:100%;display:flex;flex-direction:column;gap:4px}',
    '.ai-gh{font:700 10px ' + MONO + ';letter-spacing:1.6px;color:#7f93a6;text-transform:uppercase;padding-left:2px}',
    '.ai-row{display:flex;flex-wrap:wrap;gap:6px}',
    '.ai-ic{-webkit-appearance:none;appearance:none;position:relative;display:flex;flex-direction:column;align-items:center;gap:3px;width:86px;min-height:76px;margin:0;padding:5px 4px 6px;',
    'background:#0b1118;border:1px solid #263445;border-radius:4px;color:#b9c8d6;font:inherit;font-size:11px;line-height:1.2;cursor:pointer;text-align:center}',
    '.ai-ic:hover{border-color:#3d5a72;background:#0f1822;color:#e6edf3}',
    '.ai-ic canvas{display:block;width:72px;height:44px;flex:none;image-rendering:pixelated;image-rendering:crisp-edges;pointer-events:none}',
    '.ai-ic span{display:block;max-width:100%;overflow-wrap:anywhere;pointer-events:none}',
    '.ai-ic[aria-pressed="true"]{border-color:var(--ac,#4fc3f7);background:#10202c;color:#fff;box-shadow:inset 0 0 0 1px var(--ac,#4fc3f7),0 0 10px -3px var(--ac,#4fc3f7)}',
    '.ai-ic[aria-pressed="true"]:after{content:"";position:absolute;left:8px;right:8px;bottom:-1px;height:3px;background:var(--ac,#4fc3f7)}',
    '.ai-ic:focus-visible,.ai-btn:focus-visible,.ai-cv:focus-visible{outline:2px solid #fff;outline-offset:2px}',
    '.ai-det{display:grid;grid-template-columns:minmax(0,1.08fr) minmax(0,1fr);gap:14px;margin-top:12px;align-items:start}',
    '.ai.stack .ai-det{grid-template-columns:minmax(0,1fr)}',
    '.ai-stage{position:relative;min-width:0;padding:7px;background:#070b10;border:1px solid #1d3a4a}',
    '.ai.stack .ai-stage{width:100%;max-width:580px;justify-self:center}',
    '.ai-stage:before,.ai-stage:after{content:"";position:absolute;width:9px;height:9px;border:2px solid var(--ac,#4fc3f7);pointer-events:none}',
    '.ai-stage:before{left:-1px;top:-1px;border-right:0;border-bottom:0}.ai-stage:after{right:-1px;bottom:-1px;border-left:0;border-top:0}',
    '.ai-cv{display:block;width:100%;height:auto;aspect-ratio:' + BW + '/' + BH + ';background:#04080d;border:1px solid #244658;image-rendering:pixelated;image-rendering:crisp-edges;cursor:grab;touch-action:none;-webkit-user-select:none;user-select:none}',
    '.ai-cv.drag{cursor:grabbing}',
    '.ai-tag{display:flex;justify-content:space-between;gap:8px;font:10px ' + MONO + ';letter-spacing:1.6px;color:#4f7f96;margin-bottom:5px;padding:0 6px 0 10px;min-width:0}',
    '.ai-tag span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.ai-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:6px 8px;margin-top:6px}',
    '.ai-btn{-webkit-appearance:none;appearance:none;font:inherit;font-size:11px;letter-spacing:1px;color:#cfe9f7;background:#0c1a24;border:1px solid #2f6d8c;border-radius:3px;padding:4px 10px;cursor:pointer;text-transform:uppercase}',
    '.ai-btn:hover{background:#12303f;border-color:#4fc3f7}',
    '.ai-btn[aria-pressed="true"]{background:#0f3a50;border-color:#4fc3f7;color:#fff}',
    '.ai-hint{font-size:10.5px;color:#5d7486;margin-left:auto;min-width:0}',
    '.ai-txt{min-width:0}',
    '.ai-name{margin:0;font-size:19px;line-height:1.2;font-weight:700;letter-spacing:.4px;color:#fff}',
    '.ai-op{margin-top:3px;font:600 11.5px ' + MONO + ';color:var(--ac,#4fc3f7);letter-spacing:.5px}',
    '.ai-role{margin-top:2px;font-size:12px;color:#9fb3c2}',
    '.ai-sum{margin:8px 0 0;font-size:13px;line-height:1.5;color:#d4dee8}',
    '.ai-sec{margin-top:11px}',
    '.ai-sh{font:700 10.5px ' + MONO + ';letter-spacing:1.6px;text-transform:uppercase;color:#8fb6cc;padding-bottom:3px;border-bottom:1px solid #22313f;margin-bottom:4px}',
    '.ai-rows{display:grid;grid-template-columns:minmax(0,38%) minmax(0,1fr);gap:3px 12px;margin:0}',
    '.ai-rows dt{color:#8496aa;font-size:12px;min-width:0}',
    '.ai-rows dd{margin:0;color:#e6edf3;font-size:12.5px;min-width:0}',
    '.ai-game{margin-top:12px;padding:8px 10px 9px;background:#14130b;border:1px solid #4a4220;border-left:3px solid #e0a100;border-radius:3px}',
    '.ai-game .ai-sh{color:#f0c040;border-bottom-color:#3d3618}',
    '.ai-src{margin-top:11px;font-size:10.5px;line-height:1.4;color:#6f8196}',
    '.ai-src b{font-weight:600;letter-spacing:1px;color:#7f93a6;margin-right:4px}',
    '.ai-none{margin-top:12px;color:#8496aa;font-size:12px}'
  ].join('\n');
  function ensureCss() {
    if (document.getElementById('ai-css')) return;
    var st = document.createElement('style'); st.id = 'ai-css'; st.textContent = CSS; document.head.appendChild(st);
  }

  /* ---------- software rasteriser ----------
     A mesh is {v: Float32Array (9 floats per triangle), m: Uint8Array (material per triangle), n: triangle count,
     mats: [{shades: [packed RGBA, dark -> light]}], spin: [{from, to, axis, c:[x,y,z]}] (rotating sub-ranges), r, c}.
     Model space: x = forward (nose), y = up, z = starboard; metres. Rendering is double-sided flat Lambert shading,
     quantised to each material's few shades with a 4x4 ordered dither, into a low-res RGBA buffer with a z-buffer,
     then a 1-px dark outline on the silhouette and on depth breaks. */
  var ZFAR = -1e9;   // exactly representable in a Float32Array
  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(function (b) { return (b + 0.5) / 16; });
  var LIGHT = (function () { var l = [-0.45, 0.72, 0.55], s = Math.hypot(l[0], l[1], l[2]); return [l[0] / s, l[1] / s, l[2] / s]; })();
  var LITTLE_ENDIAN = new Uint8Array(new Uint32Array([1]).buffer)[0] === 1;
  function pack(r, g, b) {
    r = clamp(Math.round(r), 0, 255); g = clamp(Math.round(g), 0, 255); b = clamp(Math.round(b), 0, 255);
    return LITTLE_ENDIAN ? ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0 : ((r << 24) | (g << 16) | (b << 8) | 255) >>> 0;
  }
  function hexRgb(c) {
    c = str(c).replace('#', '');
    if (c.length === 3) c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2];
    var n = parseInt(c, 16); if (!isFinite(n)) n = 0x8899aa;
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  // A material's shade ramp: shadows drift cool, highlights warm slightly, like hand-picked pixel-art ramps.
  function ramp(hex, levels, lo, hi) {
    var c = hexRgb(hex), out = []; levels = levels || 4; lo = lo === undefined ? 0.36 : lo; hi = hi === undefined ? 1.12 : hi;
    for (var i = 0; i < levels; i++) {
      var t = levels === 1 ? 1 : i / (levels - 1), f = lo + (hi - lo) * t, cool = (1 - t) * 18, warm = Math.max(0, t - 0.7) * 30;
      out.push(pack(c[0] * f - cool * 0.6 + warm, c[1] * f - cool * 0.2 + warm * 0.8, c[2] * f + cool * 0.7 + warm * 0.3));
    }
    return out;
  }

  function Raster(w, ht) {
    this.w = w; this.h = ht;
    this.img = null; this.px = null;
    this.z = new Float32Array(w * ht);
    this.bg = new Uint32Array(w * ht);
    this.tv = new Float32Array(0);       // transformed vertices scratch
  }
  Raster.prototype.attach = function (ctx) {
    this.img = ctx.createImageData(this.w, this.h);
    this.px = new Uint32Array(this.img.data.buffer);
  };
  // yaw/pitch in degrees; t = seconds (spinning parts); opts {outline, fit}
  Raster.prototype.draw = function (mesh, yaw, pitch, t, opts) {
    opts = opts || {};
    var W = this.w, H = this.h, px = this.px, zb = this.z, N = W * H, i;
    px.set(this.bg);
    for (i = 0; i < N; i++) zb[i] = ZFAR;
    if (!mesh || !mesh.n) return 0;
    var cy = Math.cos(yaw * DEG), sy = Math.sin(yaw * DEG), cp = Math.cos(pitch * DEG), sp = Math.sin(pitch * DEG);
    var R = mesh.r || 1, ccx = mesh.c[0], ccy = mesh.c[1], ccz = mesh.c[2];
    var fit = (opts.fit || 1) * (mesh.fit || 0.8), k = fit * Math.min(W, H * (opts.aspect || 1.25)) / (2 * R), dist = R * 4.2;
    var ox = W / 2 + (opts.dx || 0), oy = H / 2 + (opts.dy || 0);
    var nv = mesh.n * 3;
    if (this.tv.length < nv * 5) this.tv = new Float32Array(nv * 5);
    var tv = this.tv, v = mesh.v, sp_ = mesh.spin || [], s, j;
    // transform every vertex; tv per vertex = [screen x, screen y, view z (bigger = nearer), view x, view y]
    for (j = 0; j < sp_.length; j++) { sp_[j].ca = Math.cos(t * sp_[j].rate); sp_[j].sa = Math.sin(t * sp_[j].rate); }
    var spinIdx = 0, cur = sp_.length ? sp_[0] : null;
    for (j = 0; j < nv; j++) {
      var tri = (j / 3) | 0, x = v[j * 3], y = v[j * 3 + 1], z = v[j * 3 + 2];
      while (cur && tri >= cur.to) { spinIdx++; cur = sp_[spinIdx] || null; }
      if (cur && tri >= cur.from) {
        var ca = cur.ca, sa = cur.sa, qx = x - cur.c[0], qy = y - cur.c[1], qz = z - cur.c[2], tt;
        if (cur.axis === 0) { tt = qy * ca - qz * sa; qz = qy * sa + qz * ca; qy = tt; }
        else if (cur.axis === 1) { tt = qx * ca - qz * sa; qz = qx * sa + qz * ca; qx = tt; }
        else { tt = qx * ca - qy * sa; qy = qx * sa + qy * ca; qx = tt; }
        x = qx + cur.c[0]; y = qy + cur.c[1]; z = qz + cur.c[2];
      }
      x -= ccx; y -= ccy; z -= ccz;
      var x1 = x * cy - z * sy, z1 = x * sy + z * cy;
      var y2 = y * cp - z1 * sp, z2 = z1 * cp + y * sp;
      var f = dist / (dist - z2), o = j * 5;
      tv[o] = ox + x1 * k * f; tv[o + 1] = oy - y2 * k * f; tv[o + 2] = z2; tv[o + 3] = x1; tv[o + 4] = y2;
    }
    var mats = mesh.mats, mm = mesh.m, lx = LIGHT[0], ly = LIGHT[1], lz = LIGHT[2], drawn = 0;
    for (s = 0; s < mesh.n; s++) {
      var a = s * 15, b = a + 5, c = a + 10;
      // view-space normal
      var ax = tv[a + 3], ay = tv[a + 4], az = tv[a + 2];
      var ux = tv[b + 3] - ax, uy = tv[b + 4] - ay, uz = tv[b + 2] - az;
      var wx = tv[c + 3] - ax, wy = tv[c + 4] - ay, wz = tv[c + 2] - az;
      var nx3 = uy * wz - uz * wy, ny3 = uz * wx - ux * wz, nz3 = ux * wy - uy * wx, nl = Math.sqrt(nx3 * nx3 + ny3 * ny3 + nz3 * nz3);
      if (nl < 1e-12) continue;
      nx3 /= nl; ny3 /= nl; nz3 /= nl;
      if (nz3 < 0) { nx3 = -nx3; ny3 = -ny3; nz3 = -nz3; }         // double-sided
      var mat = mats[mm[s]] || mats[0], shades = mat.shades, L = shades.length;
      var lam = nx3 * lx + ny3 * ly + nz3 * lz; if (lam < 0) lam = 0;
      var inten = (mat.amb === undefined ? 0.28 : mat.amb) + (1 - (mat.amb === undefined ? 0.28 : mat.amb)) * lam;
      if (mat.glow) inten = Math.max(inten, mat.glow);
      var lev = inten * (L - 1);
      drawn += this.tri(tv[a], tv[a + 1], tv[a + 2], tv[b], tv[b + 1], tv[b + 2], tv[c], tv[c + 1], tv[c + 2], shades, lev);
    }
    if (opts.outline !== false) this.outline(opts.edge === undefined ? 0.07 * R : opts.edge);
    return drawn;
  };
  // Fill one screen-space triangle. lev = fractional shade level, dithered with the 4x4 Bayer matrix.
  Raster.prototype.tri = function (x0, y0, z0, x1, y1, z1, x2, y2, z2, shades, lev) {
    var W = this.w, H = this.h;
    var minx = Math.max(0, Math.floor(Math.min(x0, x1, x2))), maxx = Math.min(W - 1, Math.ceil(Math.max(x0, x1, x2)));
    var miny = Math.max(0, Math.floor(Math.min(y0, y1, y2))), maxy = Math.min(H - 1, Math.ceil(Math.max(y0, y1, y2)));
    if (minx > maxx || miny > maxy) return 0;
    var area = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
    if (Math.abs(area) < 1e-9) return 0;
    var inv = 1 / area, px = this.px, zb = this.z, L1 = shades.length - 1, base = Math.floor(lev), frac = lev - base, hit = 0;
    if (base >= L1) { base = L1; frac = 0; }
    var lo = shades[base], hi = shades[Math.min(L1, base + 1)];
    for (var y = miny; y <= maxy; y++) {
      var py = y + 0.5, row = y * W, by = (y & 3) << 2;
      for (var x = minx; x <= maxx; x++) {
        var pxx = x + 0.5;
        var w0 = ((x1 - pxx) * (y2 - py) - (x2 - pxx) * (y1 - py)) * inv;
        var w1 = ((x2 - pxx) * (y0 - py) - (x0 - pxx) * (y2 - py)) * inv;
        var w2 = 1 - w0 - w1;
        if (w0 < -1e-6 || w1 < -1e-6 || w2 < -1e-6) continue;
        var z = w0 * z0 + w1 * z1 + w2 * z2, idx = row + x;
        if (z <= zb[idx]) continue;
        zb[idx] = z;
        px[idx] = frac > BAYER[by | (x & 3)] ? hi : lo;
        hit++;
      }
    }
    return hit;
  };
  // Dark 1-px outline: background pixels touching the model, and the far side of depth breaks inside it.
  var OUTLINE = pack(4, 7, 11), EDGE = pack(14, 20, 28);
  Raster.prototype.outline = function (edge) {
    var W = this.w, H = this.h, zb = this.z, px = this.px, x, y, i;
    var mark = this._mark && this._mark.length === W * H ? this._mark : (this._mark = new Uint8Array(W * H));
    mark.fill(0);
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
      i = y * W + x;
      var z = zb[i];
      if (z === ZFAR) {
        if ((x > 0 && zb[i - 1] !== ZFAR) || (x < W - 1 && zb[i + 1] !== ZFAR) || (y > 0 && zb[i - W] !== ZFAR) || (y < H - 1 && zb[i + W] !== ZFAR)) mark[i] = 1;
      } else if (edge > 0) {
        if ((x < W - 1 && zb[i + 1] !== ZFAR && zb[i + 1] - z > edge) || (x > 0 && zb[i - 1] !== ZFAR && zb[i - 1] - z > edge) ||
            (y < H - 1 && zb[i + W] !== ZFAR && zb[i + W] - z > edge) || (y > 0 && zb[i - W] !== ZFAR && zb[i - W] - z > edge)) mark[i] = 2;
      }
    }
    for (i = 0; i < W * H; i++) if (mark[i]) px[i] = mark[i] === 1 ? OUTLINE : EDGE;
  };
  // Count of pixels covered by the model (z-buffer written) plus a cheap hash of the colour buffer.
  Raster.prototype.stats = function () {
    var n = 0, hs = 2166136261 >>> 0, zb = this.z, px = this.px;
    for (var i = 0; i < zb.length; i++) {
      if (zb[i] !== ZFAR) { n++; hs = Math.imul(hs ^ i, 16777619) >>> 0; hs = Math.imul(hs ^ (px[i] & 0xffffff), 16777619) >>> 0; }
    }
    return { count: n, hash: hs.toString(16) };
  };

  /* ---------- backdrops (drawn once per kind into the raster's background buffer) ---------- */
  function hash2(x, y, s) { var n = Math.imul(x * 374761393 + y * 668265263 + s * 2147483647, 1274126177); n = (n ^ (n >>> 13)) >>> 0; return (Math.imul(n, 1103515245) >>> 0) / 4294967296; }
  function backdrop(r, kind) {
    var W = r.w, H = r.h, bg = r.bg, x, y;
    if (kind === 'space') {
      var ecx = W * 0.62, ecy = H * 3.2, er = H * 2.55;          // a sliver of the Earth limb along the bottom
      for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
        var d = Math.hypot(x + 0.5 - ecx, (y + 0.5 - ecy) * 1.0) - er, c;
        if (d > 0) {
          if (d < 2.2) c = pack(70, 150, 205);                      // thin atmosphere line
          else if (d < 5) c = ((x + y) & 1) && d < 4 ? pack(26, 62, 102) : pack(8, 16, 30);
          else { var st = hash2(x, y, 7); c = st > 0.988 ? (st > 0.996 ? pack(210, 224, 240) : pack(96, 110, 140)) : (y & 1 ? pack(5, 8, 14) : pack(7, 11, 18)); }
        } else {
          var dd = -d, cl = hash2(x >> 2, y >> 1, 3) + hash2(x >> 3, y >> 2, 5) * 0.8;
          c = dd < 3 ? pack(48, 112, 168) : (dd < 8 ? pack(22, 66, 118) : pack(12, 42, 84));
          if (cl > 1.35 && dd > 2) c = dd < 8 ? pack(150, 175, 196) : pack(108, 130, 150);   // dithered cloud
          else if (cl > 1.2 && ((x + y) & 1) && dd > 2) c = pack(70, 98, 128);
          if (y & 1) c = darken(c);
        }
        bg[y * W + x] = c;
      }
    } else if (kind === 'sky') {
      var hz = Math.round(H * 0.74);
      var bands = [[10, 16, 30], [12, 21, 38], [15, 27, 47], [19, 34, 56], [25, 44, 66], [34, 58, 80]];
      for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
        var cc;
        if (y < hz) {
          var t = y / hz * bands.length, bi = Math.floor(t), fr = t - bi, bb = bands[Math.min(bands.length - 1, fr > BAYER[((y & 3) << 2) | (x & 3)] ? bi + 1 : bi)] || bands[bands.length - 1];
          cc = pack(bb[0], bb[1], bb[2]);
          if (y < hz * 0.5 && hash2(x, y, 11) > 0.993) cc = pack(120, 136, 160);
        } else if (y === hz) cc = pack(62, 92, 112);
        else {
          var dep = (y - hz) / (H - hz), wv = hash2(x >> 1, y, 13) > 0.92 - dep * 0.05;
          cc = wv ? pack(30, 52, 70) : pack(12 - dep * 4, 24 - dep * 6, 36 - dep * 8);
        }
        if (y & 1) cc = darken(cc);
        bg[y * W + x] = cc;
      }
    } else {
      for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
        var g = (x % 16 === 0 || y % 16 === 0) ? pack(18, 30, 42) : pack(7, 11, 17);
        bg[y * W + x] = (y & 1) ? darken(g) : g;
      }
    }
  }
  function darken(c) {
    if (LITTLE_ENDIAN) { var r = c & 255, g = (c >>> 8) & 255, b = (c >>> 16) & 255; return pack(r * 0.86, g * 0.86, b * 0.86); }
    return pack(((c >>> 24) & 255) * 0.86, ((c >>> 16) & 255) * 0.86, ((c >>> 8) & 255) * 0.86);
  }

  /* ---------- procedural mesh builder ----------
     Model space: x = forward, y = up, z = starboard, metres. A transform (3x3 + translation, 12 numbers) maps
     each primitive's local coordinates into the model. Normals are computed per triangle when drawing, and every
     face is double-sided, so winding does not matter. */
  function Mat(m00, m01, m02, m10, m11, m12, m20, m21, m22, tx, ty, tz) { return [m00, m01, m02, m10, m11, m12, m20, m21, m22, tx, ty, tz]; }
  var IDENT = Mat(1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0);
  function mul(A, B) {        // A after B
    var o = new Array(12);
    for (var r = 0; r < 3; r++) {
      for (var c = 0; c < 3; c++) o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
      o[9 + r] = A[r * 3] * B[9] + A[r * 3 + 1] * B[10] + A[r * 3 + 2] * B[11] + A[9 + r];
    }
    return o;
  }
  function T(x, y, z) { return Mat(1, 0, 0, 0, 1, 0, 0, 0, 1, x, y, z); }
  function RX(a) { var c = Math.cos(a * DEG), s = Math.sin(a * DEG); return Mat(1, 0, 0, 0, c, -s, 0, s, c, 0, 0, 0); }
  function RY(a) { var c = Math.cos(a * DEG), s = Math.sin(a * DEG); return Mat(c, 0, s, 0, 1, 0, -s, 0, c, 0, 0, 0); }
  function RZ(a) { var c = Math.cos(a * DEG), s = Math.sin(a * DEG); return Mat(c, -s, 0, s, c, 0, 0, 0, 1, 0, 0, 0); }
  function apply(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + M[9], M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + M[10], M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + M[11]]; }

  function Builder() { this.v = []; this.m = []; this.M = IDENT; this.mats = []; this.matIx = {}; this.spin = []; }
  Builder.prototype.mat = function (name, hex, levels, opt) {
    opt = opt || {};
    this.matIx[name] = this.mats.length;
    this.mats.push({ name: name, shades: ramp(hex, levels || 4, opt.lo, opt.hi), amb: opt.amb, glow: opt.glow });
  };
  Builder.prototype.at = function (M, fn) { var keep = this.M; this.M = mul(keep, M); fn(); this.M = keep; };
  Builder.prototype.tri = function (a, b, c, mat) {
    var A = apply(this.M, a), B = apply(this.M, b), C = apply(this.M, c);
    this.v.push(A[0], A[1], A[2], B[0], B[1], B[2], C[0], C[1], C[2]);
    this.m.push(this.matIx[mat] || 0);
  };
  Builder.prototype.quad = function (a, b, c, d, mat) { this.tri(a, b, c, mat); this.tri(a, c, d, mat); };
  // Box centred at (x, y, z) with full sizes (sx, sy, sz).
  Builder.prototype.box = function (x, y, z, sx, sy, sz, mat) {
    var a = sx / 2, b = sy / 2, c = sz / 2, P = function (i, j, k) { return [x + i * a, y + j * b, z + k * c]; };
    this.quad(P(-1, -1, -1), P(1, -1, -1), P(1, 1, -1), P(-1, 1, -1), mat);
    this.quad(P(-1, -1, 1), P(1, -1, 1), P(1, 1, 1), P(-1, 1, 1), mat);
    this.quad(P(-1, -1, -1), P(-1, 1, -1), P(-1, 1, 1), P(-1, -1, 1), mat);
    this.quad(P(1, -1, -1), P(1, 1, -1), P(1, 1, 1), P(1, -1, 1), mat);
    this.quad(P(-1, 1, -1), P(1, 1, -1), P(1, 1, 1), P(-1, 1, 1), mat);
    this.quad(P(-1, -1, -1), P(1, -1, -1), P(1, -1, 1), P(-1, -1, 1), mat);
  };
  // Loft along local x: sections [x, cy, ry, rz] (ellipse centred at (x, cy, 0)); n sides; ends capped.
  // mats may be a single material or a function (sectionIndex, sideIndex) -> material.
  Builder.prototype.loft = function (secs, n, mats, rot) {
    var self = this, ring = [], i, j, r0 = (rot || 0) * DEG;
    for (i = 0; i < secs.length; i++) {
      var s = secs[i], rr = [];
      for (j = 0; j < n; j++) { var a = r0 + j / n * Math.PI * 2; rr.push([s[0], s[1] + Math.cos(a) * s[2], Math.sin(a) * s[3]]); }
      ring.push(rr);
    }
    var mf = typeof mats === 'function' ? mats : function () { return mats; };
    for (i = 0; i < secs.length - 1; i++) for (j = 0; j < n; j++) {
      var j1 = (j + 1) % n, m = mf(i, j);
      if (secs[i][2] === 0 && secs[i][3] === 0) self.tri(ring[i][j], ring[i + 1][j], ring[i + 1][j1], m);
      else if (secs[i + 1][2] === 0 && secs[i + 1][3] === 0) self.tri(ring[i][j], ring[i + 1][j], ring[i][j1], m);
      else self.quad(ring[i][j], ring[i + 1][j], ring[i + 1][j1], ring[i][j1], m);
    }
    var ends = [0, secs.length - 1];
    for (var e = 0; e < 2; e++) {
      var k = ends[e], sc = secs[k];
      if (sc[2] === 0 && sc[3] === 0) continue;
      var c = [sc[0], sc[1], 0], cm = mf(k === 0 ? 0 : secs.length - 2, -1);
      for (j = 0; j < n; j++) self.tri(c, ring[k][j], ring[k][(j + 1) % n], cm);
    }
  };
  // Cylinder along local x from x0 to x1 with radius r (or radii r0, r1).
  Builder.prototype.cyl = function (x0, x1, r0, r1, n, mat) { this.loft([[x0, 0, r0, r0], [x1, 0, r1, r1]], n, mat); };
  Builder.prototype.ball = function (x, y, z, r, mat, n) {
    n = n || 8; var secs = [];
    for (var i = 0; i <= n; i++) { var a = Math.PI * i / n, rr = Math.sin(a) * r; secs.push([x - Math.cos(a) * r, y, rr, rr]); }
    var self = this; this.at(T(0, 0, z), function () { self.loft(secs, n + 2, mat); });
  };
  // Thin slab through four corners (in order around the outline) with thickness t along the face normal.
  Builder.prototype.slab = function (p0, p1, p2, p3, t, mat, edgeMat) {
    var ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2], wx = p3[0] - p0[0], wy = p3[1] - p0[1], wz = p3[2] - p0[2];
    var nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx, l = Math.hypot(nx, ny, nz) || 1, h2 = t / 2;
    nx = nx / l * h2; ny = ny / l * h2; nz = nz / l * h2;
    var P = [p0, p1, p2, p3], top = [], bot = [], i;
    for (i = 0; i < 4; i++) { top.push([P[i][0] + nx, P[i][1] + ny, P[i][2] + nz]); bot.push([P[i][0] - nx, P[i][1] - ny, P[i][2] - nz]); }
    this.quad(top[0], top[1], top[2], top[3], mat);
    this.quad(bot[0], bot[1], bot[2], bot[3], mat);
    for (i = 0; i < 4; i++) { var k = (i + 1) % 4; this.quad(top[i], top[k], bot[k], bot[i], edgeMat || mat); }
  };
  // Wing/tail panel: root leading edge, root chord, tip leading edge, tip chord (chords run towards -x).
  Builder.prototype.wing = function (rootLE, rootChord, tipLE, tipChord, t, mat) {
    this.slab(rootLE, [rootLE[0] - rootChord, rootLE[1], rootLE[2]], [tipLE[0] - tipChord, tipLE[1], tipLE[2]], tipLE, t, mat);
  };
  // Solar array in the local x-z plane, centred at origin: nx by nz cells with small gaps, a frame colour behind.
  Builder.prototype.array = function (lx, lz, nx, nz, mat, frame) {
    var gx = lx / nx, gz = lz / nz, gap = Math.min(gx, gz) * 0.08, i, j;
    this.box(0, -0.012 * Math.min(lx, lz), 0, lx, 0.012 * Math.min(lx, lz), lz, frame);
    for (i = 0; i < nx; i++) for (j = 0; j < nz; j++) {
      var cx = -lx / 2 + gx * (i + 0.5), cz = -lz / 2 + gz * (j + 0.5), hx = gx / 2 - gap, hz = gz / 2 - gap;
      this.quad([cx - hx, 0.004 * lz, cz - hz], [cx + hx, 0.004 * lz, cz - hz], [cx + hx, 0.004 * lz, cz + hz], [cx - hx, 0.004 * lz, cz + hz], (i + j) % 2 ? mat : mat + '2');
    }
  };
  // Paraboloid dish opening towards local +y; radius R, depth d; rings x sides; alternate ring materials.
  Builder.prototype.dish = function (R, d, rings, sides, matA, matB) {
    var i, j, pts = [];
    for (i = 0; i <= rings; i++) {
      var r = R * i / rings, y = d * (r / R) * (r / R), row = [];
      for (j = 0; j < sides; j++) { var a = j / sides * Math.PI * 2; row.push([Math.cos(a) * r, y, Math.sin(a) * r]); }
      pts.push(row);
    }
    for (i = 0; i < rings; i++) for (j = 0; j < sides; j++) {
      var j1 = (j + 1) % sides, m = ((i + (j >> 1)) % 2) ? matA : matB;
      if (i === 0) this.tri(pts[0][0], pts[1][j], pts[1][j1], m);
      else this.quad(pts[i][j], pts[i + 1][j], pts[i + 1][j1], pts[i][j1], m);
    }
  };
  Builder.prototype.beginSpin = function (axis, c, rate) { this.spin.push({ from: this.m.length, to: -1, axis: axis, c: c, rate: rate }); };
  Builder.prototype.endSpin = function () { this.spin[this.spin.length - 1].to = this.m.length; };
  Builder.prototype.done = function (fit) {
    var v = new Float32Array(this.v), n = this.m.length, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], i, k;
    for (i = 0; i < v.length; i += 3) for (k = 0; k < 3; k++) { if (v[i + k] < lo[k]) lo[k] = v[i + k]; if (v[i + k] > hi[k]) hi[k] = v[i + k]; }
    var c = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r = 0;
    for (i = 0; i < v.length; i += 3) r = Math.max(r, Math.hypot(v[i] - c[0], v[i + 1] - c[1], v[i + 2] - c[2]));
    return { v: v, m: new Uint8Array(this.m), n: n, mats: this.mats, spin: this.spin, c: c, r: r || 1, fit: fit || 0.86, size: [hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]] };
  };

  /* ---------- the models (original procedural art; dimensions roughly to scale, metres) ---------- */
  var MODELS = {};

  // Shared airframe helpers -------------------------------------------------------------------
  function hawkAirframe(b, kind) {
    // RQ-4 / MQ-4C family: 14.5 m long, 39.9 m span, large bulbous forward fuselage, dorsal engine at the rear, V-tail.
    var hull = kind === 'triton' ? 'navy' : 'hull', dark = kind === 'triton' ? 'navyD' : 'hullD';
    b.loft([
      [7.25, 0.05, 0, 0], [7.05, 0.12, 0.4, 0.42], [6.6, 0.3, 0.78, 0.72], [5.8, 0.46, 1.04, 0.86], [4.6, 0.5, 1.12, 0.9],
      [3.2, 0.38, 1.0, 0.82], [1.6, 0.18, 0.78, 0.68], [-0.4, 0.06, 0.6, 0.56], [-3.0, 0.08, 0.46, 0.42], [-5.4, 0.18, 0.3, 0.28], [-7.0, 0.3, 0.12, 0.12]
    ], 12, function (i, j) { return (i === 3 || i === 4) && (j === 0 || j === 11 || j === 1) ? dark : hull; });
    // wings: high-mounted, long straight-tapered, slight dihedral, darker leading-edge strip
    for (var s = -1; s <= 1; s += 2) {
      b.wing([1.35, 0.8, 0.45 * s], 2.75, [0.25, 1.4, 19.95 * s], 0.95, 0.24, hull);
      b.wing([1.4, 0.83, 0.45 * s], 0.4, [0.3, 1.43, 19.95 * s], 0.18, 0.27, dark);
    }
    // dorsal engine nacelle (AE 3007) standing clear of the fuselage on a pylon, dark intake ring at the front
    b.at(T(0, 1.45, 0), function () {
      b.loft([[-1.0, -0.05, 0.42, 0.5], [-1.35, -0.02, 0.62, 0.7], [-2.6, 0, 0.74, 0.76], [-4.8, 0, 0.6, 0.62], [-6.2, 0, 0.4, 0.42]], 12, hull);
      b.cyl(-0.98, -1.1, 0.38, 0.38, 10, 'intake');
      b.cyl(-6.18, -6.6, 0.36, 0.3, 10, 'metal');
    });
    b.box(-3.4, 0.86, 0, 3.4, 0.5, 0.26, hull);          // pylon fairing between nacelle and fuselage
    // V-tail on the nacelle tail, about 50 deg either side of vertical
    for (s = -1; s <= 1; s += 2) {
      var tipY = 1.7 + 3.0 * Math.cos(50 * DEG), tipZ = 3.0 * Math.sin(50 * DEG) * s;
      b.slab([-4.8, 1.7, 0.3 * s], [-6.7, 1.7, 0.3 * s], [-7.1, tipY, tipZ], [-6.2, tipY, tipZ], 0.16, hull);
    }
  }

  MODELS.reaper = function () {
    var b = new Builder();
    b.mat('hull', '#b9c1c8', 5); b.mat('hullD', '#8d979f', 4); b.mat('black', '#2a2f36', 3); b.mat('glass', '#4a6a86', 3, { lo: 0.6 });
    b.mat('metal', '#6d757c', 3); b.mat('prop', '#3d434a', 3); b.mat('turret', '#7d868e', 4);
    // slim fuselage, bulbous upper nose for the satcom antenna
    b.loft([
      [5.55, 0.0, 0, 0], [5.4, 0.08, 0.3, 0.26], [5.0, 0.18, 0.52, 0.42], [4.3, 0.22, 0.6, 0.46], [3.4, 0.08, 0.5, 0.42],
      [2.0, -0.02, 0.4, 0.38], [0.0, 0.0, 0.42, 0.4], [-2.0, 0.05, 0.36, 0.34], [-3.9, 0.12, 0.24, 0.24], [-4.9, 0.18, 0.14, 0.14]
    ], 10, function (i, j) { return i <= 2 && (j <= 1 || j >= 9) ? 'hullD' : 'hull'; });
    // long, straight, high-aspect wings (20.1 m span), mid-high on the fuselage
    for (var s = -1; s <= 1; s += 2) {
      b.wing([0.7, 0.22, 0.32 * s], 1.25, [0.25, 0.32, 10.05 * s], 0.62, 0.14, 'hull');
      b.wing([0.72, 0.24, 0.32 * s], 0.22, [0.27, 0.34, 10.05 * s], 0.1, 0.16, 'hullD');
    }
    // Y-tail: two ruddervators angled up from the tail cone plus a ventral fin underneath
    for (s = -1; s <= 1; s += 2) {
      var ty = 0.2 + 2.2 * Math.sin(40 * DEG), tz = 2.2 * Math.cos(40 * DEG) * s;
      b.slab([-3.3, 0.2, 0.14 * s], [-4.7, 0.2, 0.14 * s], [-4.95, ty, tz], [-4.3, ty, tz], 0.09, 'hull');
    }
    b.slab([-3.4, -0.15, 0], [-4.7, -0.1, 0], [-4.85, -1.3, 0], [-4.3, -1.3, 0], 0.1, 'hullD');
    // sensor ball turret under the nose
    b.box(3.95, -0.43, 0, 0.36, 0.2, 0.3, 'hullD');
    b.ball(3.95, -0.82, 0, 0.42, 'turret', 7);
    b.box(4.33, -0.84, 0, 0.12, 0.3, 0.3, 'glass');
    // rear pusher propeller, three broad blades, spinning about the fuselage axis
    b.cyl(-4.9, -5.45, 0.17, 0.04, 8, 'metal');
    b.beginSpin(0, [-5.12, 0.18, 0], 2.4);
    for (var k = 0; k < 3; k++) {
      b.at(mul(T(-5.12, 0.18, 0), RX(k * 120)), function () { b.slab([0.05, 0.12, -0.17], [-0.05, 0.12, 0.17], [-0.03, 1.3, 0.09], [0.03, 1.3, -0.09], 0.05, 'prop'); });
    }
    b.endSpin();
    return b.done(0.86);
  };

  MODELS.triton = function () {
    var b = new Builder();
    b.mat('navy', '#8a98a6', 5); b.mat('navyD', '#5c6a78', 4); b.mat('hull', '#8a98a6', 5); b.mat('hullD', '#5c6a78', 4);
    b.mat('metal', '#5b6168', 3); b.mat('black', '#20252b', 3); b.mat('intake', '#3a424a', 3); b.mat('radome', '#4c5866', 4);
    hawkAirframe(b, 'triton');
    // MFAS: belly fairing carrying the 360-degree maritime radar arrays
    b.loft([[2.6, -0.7, 0, 0], [2.1, -0.82, 0.34, 0.5], [0.8, -0.92, 0.46, 0.66], [-0.6, -0.9, 0.44, 0.62], [-1.8, -0.76, 0, 0]], 10, 'radome');
    // de-icing boots / darker panels on the nose
    b.box(6.2, -0.35, 0, 0.6, 0.3, 1.2, 'navyD');
    return b.done(0.9);
  };

  MODELS.globalhawk = function () {
    var b = new Builder();
    b.mat('hull', '#c9d0d6', 5); b.mat('hullD', '#959fa8', 4); b.mat('metal', '#6a7178', 3); b.mat('black', '#23282e', 3); b.mat('intake', '#454c54', 3); b.mat('canoe', '#a9b2ba', 4);
    hawkAirframe(b, 'globalhawk');
    // MP-RTIP: long ventral radar canoe
    b.loft([[4.4, -0.72, 0, 0], [3.9, -0.82, 0.22, 0.3], [3.0, -0.9, 0.3, 0.36], [-1.6, -0.86, 0.28, 0.34], [-2.8, -0.74, 0.16, 0.24], [-3.2, -0.64, 0, 0]], 8, 'canoe');
    return b.done(0.9);
  };

  // Satellites: x = along the long axis / velocity, y = zenith (Earth is below, -y), z = cross-track.
  function satMats(b) {
    b.mat('foil', '#c9ccd2', 4); b.mat('foilD', '#8c9099', 3); b.mat('gold', '#c9a23f', 4); b.mat('goldD', '#9a7428', 3);
    b.mat('cell', '#2b3f8c', 3, { lo: 0.5, hi: 1.25 }); b.mat('cell2', '#33479a', 3, { lo: 0.5, hi: 1.25 }); b.mat('frame', '#8a8f98', 3);
    b.mat('black', '#15191f', 3, { lo: 0.6, hi: 1.4 }); b.mat('white', '#e4e8ec', 4); b.mat('metal', '#767d86', 3); b.mat('glass', '#203c58', 3, { glow: 0.2 });
  }
  MODELS.sat_national_eo = function () {
    var b = new Builder(); satMats(b);
    // large cylindrical telescope spacecraft (Hubble-like silhouette): 13 m long, 4.3 m across
    b.loft([[6.0, 0, 2.05, 2.05], [-2.6, 0, 2.05, 2.05]], 16, function (i, j) { return j % 4 === 1 ? 'foilD' : 'foil'; });
    b.loft([[-2.6, 0, 2.2, 2.2], [-6.4, 0, 2.2, 2.2]], 16, function (i, j) { return j % 2 ? 'foilD' : 'foil'; });     // equipment section, slightly wider
    b.loft([[-6.4, 0, 2.0, 2.0], [-6.9, 0, 1.4, 1.4]], 16, 'foilD');
    b.cyl(6.0, 6.02, 1.85, 1.85, 16, 'black');                                            // the aperture, dark inside
    b.cyl(6.0, 4.4, 1.86, 1.86, 16, 'black');
    // sun-shade / aperture door, hinged at the top edge and swung open
    b.at(mul(T(6.05, 2.05, 0), RZ(-62)), function () { b.loft([[0.02, -2.05, 2.05, 2.05], [-0.14, -2.05, 2.05, 2.05]], 16, 'foil'); });
    b.at(T(6.05, 2.05, 0), function () { b.box(0, 0, 0, 0.3, 0.3, 0.9, 'metal'); });
    // two solar wings on masts at the equipment section
    for (var s = -1; s <= 1; s += 2) {
      b.box(-3.8, 0, s * 2.7, 0.3, 0.3, 1.2, 'metal');
      b.at(T(-3.8, 0, s * 3.4), function () { b.box(0, 0, 0, 8.6, 0.12, 0.12, 'metal'); });
      b.at(T(-3.8, 0, s * 4.25), function () { b.array(8.0, 2.6, 8, 2, 'cell', 'frame'); });
    }
    // high-gain antenna booms
    for (s = -1; s <= 1; s += 2) {
      b.at(T(-1.0, s * 2.1, 0), function () { b.box(0, s * 0.9, 0, 0.12, 1.8, 0.12, 'metal'); });
      b.at(mul(T(-1.0, s * 3.1, 0), RX(s > 0 ? 0 : 180)), function () { b.dish(0.75, 0.25, 2, 10, 'white', 'foilD'); });
    }
    return b.done(0.88);
  };

  MODELS.sat_eo_commercial = function () {
    var b = new Builder(); satMats(b);
    // compact hexagonal bus with the telescope aperture on the Earth face (-y) and three fixed solar panels
    b.at(RZ(90), function () {
      b.loft([[-1.6, 0, 1.25, 1.25], [1.6, 0, 1.25, 1.25]], 6, function (i, j) { return j % 2 ? 'gold' : 'goldD'; }, 30);
      b.loft([[1.6, 0, 1.2, 1.2], [1.9, 0, 1.0, 1.0]], 6, 'foil', 30);          // zenith deck
      b.loft([[-1.6, 0, 0.95, 0.95], [-2.4, 0, 0.9, 0.9]], 12, 'black');         // telescope barrel / baffle
      b.cyl(-2.4, -2.42, 0.78, 0.78, 12, 'glass');
    });
    // three fixed panels hanging out and down from the top edge, 120 degrees apart
    for (var k = 0; k < 3; k++) {
      b.at(mul(RY(90 + k * 120), mul(T(0, 1.4, 1.1), RX(-62))), function () { b.at(T(0, 0, 1.45), function () { b.array(1.9, 2.8, 2, 4, 'cell', 'frame'); }); });
    }
    // star trackers, antenna
    b.box(0.5, 2.05, 0.4, 0.3, 0.3, 0.3, 'white'); b.box(-0.4, 2.05, -0.5, 0.25, 0.4, 0.25, 'white');
    b.at(T(0.6, -1.6, -1.15), function () { b.box(0, 0, 0, 0.3, 0.5, 0.3, 'metal'); });
    return b.done(0.9);
  };

  MODELS.sat_eo_legion = function () {
    var b = new Builder(); satMats(b);
    // boxy bus with a large telescope barrel pointing at Earth and two deployed solar wings
    b.box(0, 0.2, 0, 2.6, 2.4, 2.2, 'gold');
    b.box(0, 1.42, 0, 2.5, 0.06, 2.1, 'foil');
    b.box(1.31, 0.2, 0, 0.04, 2.0, 1.6, 'goldD');
    b.at(RZ(90), function () {
      b.loft([[-1.0, 0, 1.15, 1.15], [-3.6, 0, 1.15, 1.15]], 14, function (i, j) { return j % 3 ? 'white' : 'foil'; });
      b.loft([[-3.6, 0, 1.25, 1.25], [-3.8, 0, 1.25, 1.25]], 14, 'foilD');
      b.cyl(-3.78, -3.82, 1.0, 1.0, 14, 'black');
    });
    for (var s = -1; s <= 1; s += 2) {
      b.at(T(0, 0.6, s * 1.5), function () { b.box(0, 0, 0, 0.18, 0.18, 0.9, 'metal'); });
      b.at(T(0, 0.6, s * 3.6), function () { b.array(2.2, 3.6, 2, 4, 'cell', 'frame'); });
      b.at(T(0, 0.6, s * 7.3), function () { b.array(2.2, 3.6, 2, 4, 'cell', 'frame'); });
    }
    b.box(-0.9, 1.65, 0.6, 0.35, 0.4, 0.35, 'white');
    b.at(mul(T(1.0, 1.55, -0.7), RZ(0)), function () { b.dish(0.4, 0.14, 2, 8, 'white', 'foilD'); });
    return b.done(0.88);
  };

  MODELS.sat_flat_sar = function () {
    var b = new Builder(); satMats(b);
    b.mat('panel', '#d8dade', 4); b.mat('panelD', '#9ea3aa', 3);
    // bus with a long flat rectangular radar antenna (12.3 m x 0.8 m) on one side, solar wings on the other
    b.box(0, 0, 0, 2.6, 2.6, 2.2, 'foil');
    b.box(0, 0, -1.11, 2.4, 2.4, 0.04, 'foilD');
    b.at(T(0, 0, 1.4), function () { b.box(0, 0, 0, 0.6, 0.6, 0.6, 'metal'); });
    // antenna: five tiles along x, side-looking (face normal towards +z and down)
    b.at(mul(T(0, -0.2, 1.85), RX(-20)), function () {
      for (var i = 0; i < 5; i++) {
        b.box(-6.15 + 2.46 * (i + 0.5), 0, 0, 2.38, 0.85, 0.12, i % 2 ? 'panel' : 'panelD');
        b.box(-6.15 + 2.46 * (i + 0.5), 0, -0.1, 2.3, 0.6, 0.08, 'metal');
      }
    });
    // solar wings along -z
    b.at(T(0, 0.2, -1.6), function () { b.box(0, 0, 0, 0.2, 0.2, 1.0, 'metal'); });
    b.at(T(0, 0.2, -4.6), function () { b.array(2.6, 5.0, 2, 5, 'cell', 'frame'); });
    b.at(T(0, 0.2, -9.7), function () { b.array(2.6, 5.0, 2, 5, 'cell', 'frame'); });
    b.at(T(-0.8, -1.3, 0.3), function () { b.box(0, 0, 0, 0.3, 0.3, 0.3, 'white'); });
    return b.done(0.92);
  };

  MODELS.sat_dish_sar = function () {
    var b = new Builder(); satMats(b);
    b.mat('mesh', '#d5b25a', 3); b.mat('meshD', '#a07f30', 3); b.mat('rib', '#e8e8e2', 3);
    // small bus, large deployable mesh reflector (3.5 m) on a boom, solar panel on the back
    b.box(0, 0, 0, 0.8, 0.8, 0.9, 'foil');
    b.box(0, 0.41, 0, 0.75, 0.03, 0.85, 'gold');
    b.at(T(0, -0.42, 0), function () { b.box(0, -0.6, 0, 0.1, 1.2, 0.1, 'metal'); });            // boom down to the feed
    b.at(mul(T(0, -3.0, 0), RZ(0)), function () {
      b.dish(1.75, 0.65, 4, 18, 'mesh', 'meshD');
      for (var k = 0; k < 9; k++) { var a = k / 9 * Math.PI * 2; b.slab([0, 0.02, 0], [Math.cos(a) * 1.75, 0.66, Math.sin(a) * 1.75], [Math.cos(a) * 1.75, 0.7, Math.sin(a) * 1.75], [0, 0.06, 0], 0.03, 'rib'); }
    });
    b.box(0, -1.9, 0, 0.12, 1.1, 0.12, 'metal');
    b.box(0, -2.4, 0, 0.25, 0.25, 0.25, 'white');      // feed
    // body-mounted / deployed solar panel on the zenith side
    b.at(T(0, 0.55, 0), function () { b.box(0, 0.2, 0, 0.08, 0.4, 0.08, 'metal'); });
    b.at(mul(T(0, 0.8, 0), RZ(0)), function () { b.array(1.6, 1.4, 4, 3, 'cell', 'frame'); });
    return b.done(0.9);
  };

  MODELS.cubesat = function () {
    var b = new Builder(); satMats(b);
    // 3U cubesat (10 x 10 x 34 cm; scale-free here) with two deployed panels
    b.box(0, 0, 0, 3.4, 1.0, 1.0, 'foil');
    for (var i = 0; i < 3; i++) b.box(-1.13 + i * 1.13, 0, 0.51, 1.0, 0.86, 0.02, 'cell');
    b.box(0, 0, -0.51, 3.3, 0.9, 0.02, 'cell2');
    for (var s = -1; s <= 1; s += 2) for (var j = 0; j < 4; j++) b.box(s * 1.66, s * 0.48 * (j % 2 ? 1 : -1), 0.48 * (j < 2 ? 1 : -1), 0.12, 0.06, 0.06, 'metal');
    b.box(1.72, -0.2, 0, 0.04, 0.4, 0.6, 'glass');                     // telescope aperture on the end
    for (s = -1; s <= 1; s += 2) {
      b.at(mul(T(0, 0.5, s * 0.5), RX(s * -20)), function () { b.at(T(0, 0, s * 0.95), function () { b.array(3.3, 1.9, 3, 2, 'cell', 'frame'); }); });
    }
    b.box(-1.75, 0, 0, 0.1, 0.1, 0.1, 'white');
    return b.done(0.9);
  };

  MODELS.placeholder = function () {
    var b = new Builder(); satMats(b);
    b.box(0, 0, 0, 2, 2, 2, 'foilD');
    b.box(0, 0, 0, 2.3, 0.3, 0.3, 'metal'); b.box(0, 0, 0, 0.3, 2.3, 0.3, 'metal'); b.box(0, 0, 0, 0.3, 0.3, 2.3, 'metal');
    return b.done(0.7);
  };
  var AIR = { reaper: 1, triton: 1, globalhawk: 1 };
  var MESH = {};
  function meshFor(model) { var k = MODELS[model] ? model : 'placeholder'; if (!MESH[k]) MESH[k] = MODELS[k](); return MESH[k]; }
  function modelKey(model) { return MODELS[model] ? model : 'placeholder'; }

  /* ---------- view: DOM ---------- */
  var VIEW_ICON = { air: [32, 58], sat: [36, 24] };
  var ICON_CACHE = {};
  var iconRaster = null;
  function iconImage(model) {
    var key = modelKey(model);
    if (ICON_CACHE[key]) return ICON_CACHE[key];
    var c = document.createElement('canvas'); c.width = IW; c.height = IH;
    var g = c.getContext('2d');
    if (!iconRaster) iconRaster = new Raster(IW, IH);
    iconRaster.attach(g); iconRaster.bg.fill(0);
    var v = AIR[key] ? VIEW_ICON.air : VIEW_ICON.sat;
    iconRaster.draw(meshFor(key), v[0], v[1], 0, { fit: 1.12, aspect: 1.5, edge: 0 });
    g.putImageData(iconRaster.img, 0, 0);
    ICON_CACHE[key] = c;
    return c;
  }
  function paintIcon(cv, model) {
    var g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height); g.drawImage(iconImage(model), 0, 0);
  }

  function build(root) {
    ensureCss();
    var d = {};
    d.wrap = h('div', 'ai'); d.wrap.setAttribute('role', 'region'); d.wrap.setAttribute('aria-label', 'Collection asset reference');
    d.head = add(h('div', 'ai-head'), h('span', 'ai-title', 'COLLECTION ASSETS'), h('span', 'ai-sub', 'Reference: select an asset to inspect its model and characteristics'));
    d.groups = h('div', 'ai-groups'); d.groups.setAttribute('role', 'group'); d.groups.setAttribute('aria-label', 'Assets');
    d.none = h('div', 'ai-none', 'No assets in this exercise'); d.none.hidden = true;
    d.det = h('div', 'ai-det');
    d.stage = h('div', 'ai-stage');
    d.tagL = h('span', '', 'MODEL'); d.tagR = h('span', '', '');
    d.cv = document.createElement('canvas'); d.cv.className = 'ai-cv'; d.cv.width = BW * 4; d.cv.height = BH * 4;
    d.cv.setAttribute('role', 'img'); d.cv.tabIndex = 0; d.cv.setAttribute('aria-roledescription', 'rotatable 3D model');
    d.auto = h('button', 'ai-btn', 'Auto-rotate'); d.auto.type = 'button';
    d.reset = h('button', 'ai-btn', 'Reset view'); d.reset.type = 'button';
    d.hint = h('span', 'ai-hint', 'Drag or use arrow keys to rotate \u00b7 double-click to reset');
    add(d.stage, add(h('div', 'ai-tag'), d.tagL, d.tagR), d.cv, add(h('div', 'ai-ctl'), d.auto, d.reset, d.hint));
    d.txt = h('div', 'ai-txt'); d.txt.setAttribute('aria-live', 'polite');
    add(d.det, d.stage, d.txt);
    add(d.wrap, d.head, d.groups, d.none, d.det);
    root.appendChild(d.wrap);
    d.lo = document.createElement('canvas'); d.lo.width = BW; d.lo.height = BH;
    d.loG = d.lo.getContext('2d');
    return d;
  }

  function syncIcons() {
    var key = JSON.stringify(S.assets.map(function (a) { return [a.id, a.short || a.name, a.group, a.model, a.color]; }));
    if (key === S.iconKey) return;
    S.iconKey = key;
    var d = S.dom; while (d.groups.firstChild) d.groups.removeChild(d.groups.firstChild);
    S.icons = {}; S.order = [];
    var groups = [], byG = {};
    S.assets.forEach(function (a) { var g = str(a.group) || 'Assets'; if (!byG[g]) { byG[g] = []; groups.push(g); } byG[g].push(a); });
    groups.forEach(function (g, gi) {
      var box = h('div', 'ai-grp'), gh = h('div', 'ai-gh', g), row = h('div', 'ai-row');
      gh.id = 'ai-g-' + S.uid + '-' + gi; row.setAttribute('role', 'group'); row.setAttribute('aria-labelledby', gh.id);
      byG[g].forEach(function (a) {
        var b = h('button', 'ai-ic'), cv = document.createElement('canvas');
        b.type = 'button'; b.setAttribute('data-asset', a.id); b.setAttribute('aria-pressed', 'false');
        b.setAttribute('aria-label', str(a.name) + (a.group ? ' (' + str(a.group) + ')' : ''));
        b.title = str(a.name);
        b.style.setProperty('--ac', safeColor(a.color, '#4fc3f7'));
        cv.width = IW; cv.height = IH; cv.setAttribute('aria-hidden', 'true');
        paintIcon(cv, a.model);
        add(b, cv, h('span', '', str(a.short) || str(a.name)));
        row.appendChild(b);
        S.icons[a.id] = b; S.order.push(a.id);
      });
      add(box, gh, row); d.groups.appendChild(box);
    });
    d.none.hidden = S.assets.length > 0; d.det.hidden = S.assets.length === 0;
  }

  function rows(list) {
    var dl = h('dl', 'ai-rows');
    arr(list).forEach(function (r) {
      if (!Array.isArray(r)) return;
      add(dl, h('dt', '', str(r[0])), h('dd', '', str(r[1])));
    });
    return dl;
  }
  function syncText() {
    var a = S.byId[S.selected], d = S.dom;
    var key = a ? JSON.stringify(a) : '';
    if (key === S.textKey) return;
    S.textKey = key;
    while (d.txt.firstChild) d.txt.removeChild(d.txt.firstChild);
    if (!a) return;
    d.wrap.style.setProperty('--ac', safeColor(a.color, '#4fc3f7'));
    add(d.txt, h('h3', 'ai-name', str(a.name)));
    if (a.operator) d.txt.appendChild(h('div', 'ai-op', str(a.operator)));
    if (a.role) d.txt.appendChild(h('div', 'ai-role', str(a.role)));
    if (a.summary) d.txt.appendChild(h('p', 'ai-sum', str(a.summary)));
    arr(a.sections).forEach(function (s) {
      if (!s || typeof s !== 'object') return;
      add(d.txt, add(h('section', 'ai-sec'), h('div', 'ai-sh', str(s.title)), rows(s.rows)));
    });
    if (arr(a.in_game).length) add(d.txt, add(h('section', 'ai-game'), h('div', 'ai-sh', 'In this exercise'), rows(a.in_game)));
    if (arr(a.sources).length) add(d.txt, add(h('div', 'ai-src'), h('b', '', 'SOURCES'), document.createTextNode(arr(a.sources).map(str).join(' \u00b7 '))));
    d.tagL.textContent = 'MODEL \u00b7 ' + (str(a.short) || str(a.name)).toUpperCase();
    d.tagR.textContent = str(a.group).toUpperCase();
  }
  function syncPressed() {
    S.order.forEach(function (id) { S.icons[id].setAttribute('aria-pressed', id === S.selected ? 'true' : 'false'); });
    S.dom.auto.setAttribute('aria-pressed', S.autoOn ? 'true' : 'false');
  }

  /* ---------- view: drawing and animation ---------- */
  var SCAN = null;
  function scanlines(w, ht) {
    if (SCAN && SCAN.width === w && SCAN.height === ht) return SCAN;
    SCAN = document.createElement('canvas'); SCAN.width = w; SCAN.height = ht;
    var g = SCAN.getContext('2d'); g.fillStyle = 'rgba(0,0,0,0.22)';
    for (var y = 3; y < ht; y += 4) g.fillRect(0, y, w, 1);           // one dark line per low-res row
    return SCAN;
  }
  function curMesh() { var a = S.byId[S.selected]; return meshFor(a ? a.model : null); }
  function curKind() { var a = S.byId[S.selected]; return a && AIR[modelKey(a.model)] ? 'sky' : (a && MODELS[a.model] ? 'space' : 'grid'); }
  function draw() {
    var d = S.dom, r = S.raster, t0 = now();
    var kind = curKind();
    if (kind !== S.bgKind) { S.bgKind = kind; backdrop(r, kind); }
    var mesh = curMesh();
    r.draw(mesh, S.yaw, S.pitch, S.t, {});
    d.loG.putImageData(r.img, 0, 0);
    var g = S.cvG; g.imageSmoothingEnabled = false;
    g.drawImage(d.lo, 0, 0, d.cv.width, d.cv.height);
    g.drawImage(scanlines(d.cv.width, d.cv.height), 0, 0);
    var ms = now() - t0;
    S.frameMs = S.frameMs ? S.frameMs * 0.9 + ms * 0.1 : ms;
    S.frames++;
    updateAria();
  }
  var DIRS = ['front', 'front-right', 'right side', 'rear-right', 'rear', 'rear-left', 'left side', 'front-left'];
  function viewWords() {
    // yaw 0 looks at the model's right (starboard) side with the nose to the right of the picture
    var a = S.byId[S.selected], aircraft = a && AIR[modelKey(a.model)];
    var y = Math.round(S.yaw), p = Math.round(S.pitch);
    var side = DIRS[((Math.round((wrapDeg(90 - S.yaw) + 360) / 45) % 8) + 8) % 8];
    var el = p > 55 ? 'from above' : (p < -55 ? 'from below' : (p > 8 ? 'from slightly above' : (p < -8 ? 'from slightly below' : 'level')));
    return (aircraft ? 'seen from the ' + side + ', ' : '') + el + ' (yaw ' + y + '\u00b0, pitch ' + p + '\u00b0)';
  }
  function updateAria() {
    var a = S.byId[S.selected], bucket = (a ? a.id : '') + '|' + Math.round(S.yaw) + '|' + Math.round(S.pitch);
    if (bucket === S.ariaKey) return;
    S.ariaKey = bucket;
    var label = a ? (str(a.name) + ' 3D model, ' + viewWords() + '. Drag or use the arrow keys to rotate.') : 'No asset selected';
    S.dom.cv.setAttribute('aria-label', label);
    S.dom.tagR.textContent = (a ? str(a.group).toUpperCase() + ' \u00b7 ' : '') + 'YAW ' + Math.round(wrapDeg(S.yaw)) + '\u00b0 PITCH ' + Math.round(S.pitch) + '\u00b0';
  }
  function autoActive() { return S.autoOn && S.visible && !S.dragging; }
  function inertiaActive() { return !S.reduced && !S.dragging && (Math.abs(S.vy) > 2 || Math.abs(S.vp) > 2); }
  function wantsFrames() {
    if (!S || !S.visible) return false;
    if (S.dirty || inertiaActive()) return true;
    return autoActive() && now() >= S.holdUntil;
  }
  function kick() {
    if (!S || !S.visible || S.raf) return;
    if (!wantsFrames()) { scheduleHold(); return; }
    S.raf = window.requestAnimationFrame(tick);
  }
  function scheduleHold() {
    // auto-rotate waits a moment after the trainee lets go; a timer (not animation frames) covers the wait
    if (S.holdTimer || !S.visible || !S.autoOn || S.dragging) return;
    var wait = S.holdUntil - now();
    if (wait <= 0) return;
    S.holdTimer = window.setTimeout(function () { if (S) { S.holdTimer = 0; S.lastTs = 0; kick(); } }, wait + 5);
  }
  function stopAnim() {
    if (!S) return;
    if (S.raf) { window.cancelAnimationFrame(S.raf); S.raf = 0; }
    if (S.holdTimer) { window.clearTimeout(S.holdTimer); S.holdTimer = 0; }
    S.lastTs = 0;
  }
  function tick(ts) {
    if (!S) return;
    S.raf = 0;
    if (!S.visible) { S.lastTs = 0; return; }
    var dt = S.lastTs ? Math.min(0.1, Math.max(0, (ts - S.lastTs) / 1000)) : 0;
    S.lastTs = ts;
    var moving = false;
    if (inertiaActive()) {
      S.yaw = wrapDeg(S.yaw + S.vy * dt); S.pitch = clamp(S.pitch + S.vp * dt, -PITCH_MAX, PITCH_MAX);
      var damp = Math.exp(-dt * 3.2); S.vy *= damp; S.vp *= damp;
      if (S.pitch === PITCH_MAX || S.pitch === -PITCH_MAX) S.vp = 0;
      if (!inertiaActive()) { S.vy = 0; S.vp = 0; S.holdUntil = now() + 1800; }
      moving = true;
    } else if (autoActive() && now() >= S.holdUntil) {
      S.yaw = wrapDeg(S.yaw + AUTO_SPEED * dt);
      moving = true;
    }
    if (moving) S.t += dt;
    S.dirty = false;
    draw();
    if (wantsFrames()) S.raf = window.requestAnimationFrame(tick);
    else { S.lastTs = 0; scheduleHold(); }
  }
  function redraw() { if (!S) return; S.dirty = true; updateAria(); kick(); }

  /* ---------- interaction ---------- */
  function homeView() { S.yaw = HOME_YAW; S.pitch = HOME_PITCH; S.vy = 0; S.vp = 0; }
  function select(id) {
    if (!S) return false;
    id = str(id);
    if (!S.byId[id]) return false;
    if (id === S.selected) return true;
    S.selected = id; S.localSel = true;
    homeView(); S.holdUntil = now() + 1200; S.t = 0;
    syncPressed(); syncText();
    redraw();
    checkVisible(true);
    return true;
  }
  function degPerPx() { var w = S.dom.cv.getBoundingClientRect().width || 400; return 300 / Math.max(200, w); }
  function rotateBy(dyaw, dpitch) {
    S.yaw = wrapDeg(S.yaw + dyaw);
    S.pitch = clamp(S.pitch + dpitch, -PITCH_MAX, PITCH_MAX);
  }
  function holdAuto(ms) { S.holdUntil = now() + (ms || 2500); if (S.holdTimer) { window.clearTimeout(S.holdTimer); S.holdTimer = 0; } }
  function onDown(ev) {
    if (!S || (ev.button !== undefined && ev.button !== 0 && ev.pointerType === 'mouse')) return;
    S.dragging = true; S.dragId = ev.pointerId; S.lx = ev.clientX; S.ly = ev.clientY; S.lt = now(); S.vy = 0; S.vp = 0; S.sy = 0; S.sp = 0;
    try { S.dom.cv.setPointerCapture(ev.pointerId); } catch (e) { /* not capturable */ }
    setClass(S.dom.cv, 'drag', true);
    holdAuto();
    if (ev.pointerType !== 'mouse') ev.preventDefault();
  }
  function onMove(ev) {
    if (!S || !S.dragging || ev.pointerId !== S.dragId) return;
    var k = degPerPx(), dx = ev.clientX - S.lx, dy = ev.clientY - S.ly, tn = now(), dt = Math.max(1, tn - S.lt) / 1000;
    if (!dx && !dy) return;
    S.lx = ev.clientX; S.ly = ev.clientY; S.lt = tn;
    rotateBy(dx * k, dy * k);
    var a = Math.min(1, dt * 14);       // smoothed release velocity (deg/s)
    S.sy = S.sy * (1 - a) + (dx * k / dt) * a; S.sp = S.sp * (1 - a) + (dy * k / dt) * a;
    redraw();
  }
  function onUp(ev) {
    if (!S || !S.dragging || (ev && ev.pointerId !== S.dragId)) return;
    S.dragging = false; S.dragId = null;
    setClass(S.dom.cv, 'drag', false);
    var stale = now() - S.lt > 90;   // the pointer had stopped before release: no throw
    if (!S.reduced && !stale) { S.vy = clamp(S.sy, -540, 540); S.vp = clamp(S.sp, -360, 360); }
    else { S.vy = 0; S.vp = 0; }
    holdAuto();
    redraw();
  }
  function onDbl(ev) { if (!S) return; ev.preventDefault(); homeView(); holdAuto(); redraw(); }
  function onCvKey(ev) {
    if (!S || ev.altKey || ev.ctrlKey || ev.metaKey) return;
    var st = ev.shiftKey ? 30 : 10, k = ev.key;
    if (k === 'ArrowLeft') rotateBy(-st, 0); else if (k === 'ArrowRight') rotateBy(st, 0);
    else if (k === 'ArrowUp') rotateBy(0, -st); else if (k === 'ArrowDown') rotateBy(0, st);
    else if (k === 'Home') homeView();
    else return;
    ev.preventDefault(); S.vy = 0; S.vp = 0; holdAuto(); redraw();
  }
  function onIconClick(ev) {
    var n = ev.target;
    while (n && n !== S.dom.groups) { if (n.getAttribute && n.hasAttribute('data-asset')) { select(n.getAttribute('data-asset')); return; } n = n.parentNode; }
  }
  function onAuto() { if (!S) return; S.autoOn = !S.autoOn; S.holdUntil = 0; syncPressed(); if (S.autoOn) kick(); else if (S.holdTimer) { window.clearTimeout(S.holdTimer); S.holdTimer = 0; } }
  function onReset() { if (!S) return; homeView(); holdAuto(); redraw(); }
  function on(target, type, fn, opt) { target.addEventListener(type, fn, opt); S.listeners.push([target, type, fn, opt]); }
  function onMotionPref() {
    if (!S) return;
    var r = reducedMotion();
    if (r === S.reduced) return;
    S.reduced = r;
    if (r) { S.autoOn = false; S.vy = 0; S.vp = 0; } else if (!S.autoTouched) S.autoOn = true;
    syncPressed(); redraw();
  }
  function bind() {
    var d = S.dom;
    on(d.groups, 'click', onIconClick);
    on(d.cv, 'pointerdown', onDown);
    on(d.cv, 'pointermove', onMove);
    on(d.cv, 'pointerup', onUp);
    on(d.cv, 'pointercancel', onUp);
    on(d.cv, 'lostpointercapture', onUp);
    on(d.cv, 'dblclick', onDbl);
    on(d.cv, 'keydown', onCvKey);
    on(d.auto, 'click', function () { S.autoTouched = true; onAuto(); });
    on(d.reset, 'click', onReset);
    on(window, 'resize', checkVisible);
    try {
      var mq = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
      if (mq && mq.addEventListener) { mq.addEventListener('change', onMotionPref); S.mq = mq; }
    } catch (e) { /* old browser */ }
    if (typeof window.ResizeObserver === 'function') {
      S.ro = new window.ResizeObserver(function () { if (S && !S.roTimer) S.roTimer = window.setTimeout(function () { if (S) { S.roTimer = 0; checkVisible(); } }, 0); });
      S.ro.observe(S.root); S.ro.observe(d.wrap);
    } else S.poll = window.setInterval(checkVisible, 400);
  }

  /* ---------- layout, visibility, height ---------- */
  function reportHeight(force) {
    if (!S || !S.visible) return;
    var hh = Math.ceil(S.dom.wrap.getBoundingClientRect().height);
    if (hh > 0 && (force || hh !== S.lastH)) { S.lastH = hh; try { if (S.api && typeof S.api.setHeight === 'function') S.api.setHeight(hh); } catch (e) { /* host gone */ } }
  }
  function sizeCanvas() {
    var cv = S.dom.cv, cw = cv.getBoundingClientRect().width, dpr = window.devicePixelRatio || 1;
    var sc = Math.max(2, Math.min(8, Math.round(cw * dpr / BW)));
    if (cv.width !== BW * sc) { cv.width = BW * sc; cv.height = BH * sc; S.dirty = true; }
  }
  // Called on render, on resize and by the ResizeObserver. A hidden Streamlit tab gives the root 0 px width.
  function checkVisible(force) {
    if (!S) return;
    var rw = S.root.getBoundingClientRect().width, w = S.dom.wrap.getBoundingClientRect().width;
    var vis = rw > 0 && w > 0 && S.dom.wrap.getClientRects().length > 0;
    if (!vis) { if (S.visible) { S.visible = false; } stopAnim(); return; }
    var was = S.visible;
    S.visible = true;
    if (w !== S.w) { S.w = w; setClass(S.dom.wrap, 'stack', w < STACK_W); }
    sizeCanvas();
    if (!was) S.dirty = true;
    reportHeight(force === true);
    kick();
  }
  function destroy() {
    if (!S) return;
    stopAnim();
    S.listeners.forEach(function (l) { l[0].removeEventListener(l[1], l[2], l[3]); });
    if (S.mq && S.mq.removeEventListener) S.mq.removeEventListener('change', onMotionPref);
    if (S.ro) S.ro.disconnect();
    if (S.poll) window.clearInterval(S.poll);
    if (S.roTimer) window.clearTimeout(S.roTimer);
    if (S.dom && S.dom.wrap && S.dom.wrap.parentNode) S.dom.wrap.parentNode.removeChild(S.dom.wrap);
    S = null;
  }

  /* ---------- the view ---------- */
  function cleanAssets(list) {
    var seen = {}, out = [];
    arr(list).forEach(function (a) {
      if (!a || typeof a !== 'object' || a.id === undefined || a.id === null) return;
      var id = str(a.id); if (seen[id]) return; seen[id] = 1;
      var c = {}; for (var k in a) if (Object.prototype.hasOwnProperty.call(a, k)) c[k] = a[k];
      c.id = id; out.push(c);
    });
    return out;
  }
  function render(root, payload, api) {
    if (!root) return;
    payload = (payload && typeof payload === 'object') ? payload : {};
    if (!S || S.root !== root || !root.contains(S.dom.wrap)) {
      destroy();
      S = { root: root, api: null, P: {}, assets: [], byId: {}, icons: {}, order: [], listeners: [], uid: Math.floor(Math.random() * 1e9).toString(36),
            sceneId: undefined, hasId: false, selected: null, localSel: false, iconKey: '', textKey: '', ariaKey: '', bgKind: '',
            visible: false, w: -1, lastH: 0, ro: null, roTimer: 0, poll: 0, mq: null,
            yaw: HOME_YAW, pitch: HOME_PITCH, vy: 0, vp: 0, sy: 0, sp: 0, t: 0, dragging: false, dragId: null, lx: 0, ly: 0, lt: 0,
            reduced: reducedMotion(), autoOn: false, autoTouched: false, holdUntil: 0, holdTimer: 0,
            raf: 0, lastTs: 0, dirty: true, frames: 0, frameMs: 0 };
      S.autoOn = !S.reduced;
      S.dom = build(root);
      S.cvG = S.dom.cv.getContext('2d');
      S.raster = new Raster(BW, BH); S.raster.attach(S.dom.loG);
      bind();
    }
    S.api = api || null; S.P = payload;
    S.assets = cleanAssets(payload.assets);
    S.byId = {}; S.assets.forEach(function (a) { S.byId[a.id] = a; });
    var fresh = !S.hasId || payload.id !== S.sceneId;
    if (fresh) { S.hasId = true; S.sceneId = payload.id; S.localSel = false; }
    var before = S.selected;
    if (!S.localSel || !S.byId[S.selected]) {
      var want = (payload.selected === null || payload.selected === undefined) ? null : str(payload.selected);
      S.selected = want !== null && S.byId[want] ? want : (S.assets.length ? S.assets[0].id : null);
    }
    if (S.selected !== before) { homeView(); S.dirty = true; S.t = 0; }
    syncIcons();
    syncPressed();
    syncText();
    if (S.textKey !== S.drawnKey) { S.drawnKey = S.textKey; S.dirty = true; }
    checkVisible(true);
    installHooks();
  }

  /* ---------- test hooks ----------
     CA.test is shared by every view in the frame: assetinfo only sets its own fields (and a namespaced copy under
     CA.test.assetinfo), and only when it renders. */
  function rect(e) { var r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; }
  var hooks = {
    view: 'assetinfo',
    state: function () {
      if (!S) return { visible: false, selected: null, yaw: 0, pitch: 0, autoRotate: false, dragging: false, frames: 0, rafPending: false, modelTris: 0, width: 0, height: 0 };
      var vis = S.visible && S.dom.wrap.getClientRects().length > 0, wb = S.dom.wrap.getBoundingClientRect(), a = S.byId[S.selected];
      return { visible: vis, selected: S.selected, yaw: S.yaw, pitch: S.pitch, autoRotate: !!S.autoOn, autoActive: !!(S.autoOn && vis && !S.dragging && now() >= S.holdUntil),
        dragging: !!S.dragging, frames: S.frames, rafPending: !!S.raf, holdPending: !!S.holdTimer, modelTris: a ? curMesh().n : 0, model: a ? modelKey(a.model) : null,
        width: vis ? wb.width : 0, height: vis ? Math.ceil(wb.height) : 0, reportedHeight: S.lastH, stacked: S.dom.wrap.classList.contains('stack'),
        reduced: S.reduced, frameMs: S.frameMs, order: S.order.slice(), sceneId: S.sceneId };
    },
    select: function (id) { return select(id); },
    // Programmatic rotation by (dx, dy) degrees of yaw and pitch (pitch clamps), no inertia.
    drag: function (dx, dy) { if (!S) return null; S.vy = 0; S.vp = 0; rotateBy(+dx || 0, +dy || 0); holdAuto(); redraw(); return { yaw: S.yaw, pitch: S.pitch }; },
    setView: function (yaw, pitch, t) { if (!S) return; S.vy = 0; S.vp = 0; S.yaw = wrapDeg(+yaw || 0); S.pitch = clamp(+pitch || 0, -PITCH_MAX, PITCH_MAX); if (fin(t)) S.t = t; holdAuto(1e9); redraw(); },
    setAuto: function (on) { if (!S) return; S.autoOn = !!on; S.autoTouched = true; S.holdUntil = 0; syncPressed(); if (on) kick(); else stopAnimIfIdle(); },
    icons: function () { return S ? S.order.map(function (id) { var r = rect(S.icons[id]); r.id = id; return r; }) : []; },
    canvasRect: function () { return S ? rect(S.dom.cv) : null; },
    // Low-res buffer statistics of the last drawn frame: model pixel count and a hash of their colours.
    pixels: function () { return S ? S.raster.stats() : null; },
    // Render each model offscreen at a given view and report pixel stats (does not touch the visible view).
    modelStats: function (yaw, pitch) {
      var r = new Raster(BW, BH), c = document.createElement('canvas'); c.width = BW; c.height = BH; r.attach(c.getContext('2d'));
      var out = {};
      Object.keys(MODELS).forEach(function (k) { r.draw(meshFor(k), fin(yaw) ? yaw : HOME_YAW, fin(pitch) ? pitch : HOME_PITCH, 0, {}); var s = r.stats(); s.tris = meshFor(k).n; out[k] = s; });
      return out;
    },
    // Time n frames of the rasteriser for the current model (ms per frame: mean, max).
    bench: function (n) {
      if (!S) return null; n = n || 60;
      var mesh = curMesh(), r = S.raster, ts = [], i;
      for (i = 0; i < n; i++) { var t0 = now(); r.draw(mesh, S.yaw + i * 6, S.pitch, i / 30, {}); ts.push(now() - t0); }
      redraw();
      ts.sort(function (a, b) { return a - b; });
      return { mean: ts.reduce(function (a, b) { return a + b; }, 0) / n, median: ts[n >> 1], max: ts[n - 1], tris: mesh.n };
    },
    textBoxes: function () {
      if (!S) return [];
      var out = [], all = S.dom.wrap.querySelectorAll('*');
      for (var i = 0; i < all.length; i++) {
        var e = all[i], own = '';
        for (var c = e.firstChild; c; c = c.nextSibling) if (c.nodeType === 3) own += c.nodeValue;
        own = own.replace(/\s+/g, ' ').trim();
        if (!own) continue;
        var r = rect(e); if (r.w <= 0 || r.h <= 0) continue;
        out.push({ s: own.slice(0, 40), x: r.x, y: r.y, w: r.w, h: r.h, sw: e.scrollWidth, cw: e.clientWidth, tag: e.tagName });
      }
      return out;
    }
  };
  function stopAnimIfIdle() { if (S && !wantsFrames()) stopAnim(); }
  function installHooks() {
    var t = CA.test = (CA.test && typeof CA.test === 'object') ? CA.test : {};
    for (var k in hooks) if (Object.prototype.hasOwnProperty.call(hooks, k)) t[k] = hooks[k];
    t.assetinfo = hooks;
  }

  CA.views.assetinfo = { render: render, destroy: destroy };
})();
