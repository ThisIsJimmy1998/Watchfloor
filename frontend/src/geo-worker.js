// The off-thread half of the streamed terrain: fetches the baked rasters of assets/geo/ (GEODATA's format, see
// docs/GEODATA.md), decodes them once and resamples them into the engine's own square tiles, so that every tile the
// graphics card holds has one size and one address whatever the source's resolution.
//
// `geoWorker` must stay self-contained: geo-terrain.js starts it from its own source text (the game ships as one
// script and has no second file to load). It may not refer to anything outside its own body. Where a page may not start
// a worker the same function is called on the main thread with a stand-in for the worker's port.
//
// Requests   {op:'open', base, index}         the asset folder's absolute address and the parsed index.json
//            {op:'tile', id, west, south, size, vectors}   one tile, in degrees
//            {op:'build', id, west, south, size, at, cx, cz, claims}   what stands in a square, about (cx, cz) of the frame
//            {op:'build', id, west, south, size, plants:true}   fixed 64 x 64 land cover for a stand
// Replies    {op:'tile', id, ok, height, normal, colour, cover, ways, low, high, rough, sea, land}
//   height   Float32Array, H x H metres on the tile's nodes, row 0 north
//   normal   mip chain, N x N nodes RGBA: slope east, slope south (signed square root of a third of it), hollow, the way
//            the plots run (a half turn from east through south; read it unfiltered)
//   colour   mip chain, C x C cells RGBA: the picture, sRGB, and how sharp an edge of it runs there
//   cover    mip chain, C x C cells RGBA: share wooded, share cropped, share built, water (0 land, 128 inland, 255 sea)
//   ways     mip chain, C x C cells RGBA: distance to the nearest road's edge, how well it is paved, distance to the
//            edge of a runway or apron, share under roofs. The distances run -4 to 4 texels, 128 at the edge, more inside.
export const TILE = {H: 33, N: 129, C: 256};
export function geoWorker(port) {
  const H = 33, N = 129, C = 256, KEEP = [2, 3, 7], M = 111195;
  let base = '', levels = [], areas = [], files = {};
  const rasters = new Map(), vectors = new Map(), areaFiles = new Map();
  let turn = 0;

  // ---- the sources
  const level = n => levels.find(l => l.level === n);
  async function pixels(url) {
    const reply = await fetch(url);
    if (!reply.ok) throw new Error(reply.status + ' ' + url);
    const picture = await createImageBitmap(await reply.blob(), {colorSpaceConversion: 'none', premultiplyAlpha: 'none'});
    const {width, height} = picture;
    let canvas;
    if (typeof OffscreenCanvas !== 'undefined') canvas = new OffscreenCanvas(width, height);
    else { canvas = document.createElement('canvas'); canvas.width = width; canvas.height = height; }
    const ctx = canvas.getContext('2d', {willReadFrequently: true});
    ctx.drawImage(picture, 0, 0); picture.close?.();
    return {width, height, data: ctx.getImageData(0, 0, width, height).data};
  }
  const lost = () => null;
  // One source tile, decoded: heights in metres, and the picture with the land-cover class in its fourth byte.
  function raster(lv, x, y) {
    const key = lv.level + '/' + x + '_' + y;
    let entry = rasters.get(key);
    if (!entry) {
      const has = lv.tiles[x + '_' + y] || '', at = base + key + '.';
      entry = {level: lv.level, west: x / lv.per, south: y / lv.per, deg: 1 / lv.per, used: 0, value: null, ready: null};
      entry.ready = Promise.all([has.includes('h') ? pixels(at + files.h).catch(lost) : null, has.includes('c') ? pixels(at + files.c).catch(lost) : null,
        has.includes('k') ? pixels(at + files.k).catch(lost) : null]).then(([h, c, k]) => {
        const out = {h: null, c: null, k: null};
        if (h) {
          const n = h.width * h.height, metres = new Float32Array(n), d = h.data;
          for (let i = 0, o = 0; i < n; i++, o += 4) metres[i] = d[o] * 256 + d[o + 1] + d[o + 2] / 256 - 32768;
          out.h = {width: h.width, height: h.height, data: metres};
        }
        if (c) out.c = c;
        if (k) { const n = k.width * k.height, d = k.data, code = new Uint8Array(n); for (let i = 0; i < n; i++) code[i] = d[4 * i]; out.k = {width: k.width, height: k.height, data: code}; }
        // The theatre's heights put land up to 112 m high on reefs that are awash. Where its land cover says open sea, it is sea.
        if (lv.level === 0 && out.h && out.k) { const {width: w, height: h, data: m} = out.h, k = out.k; for (let j = 0, o = 0; j < h; j++) for (let i = 0; i < w; i++, o++) if (m[o] > -2) {
          const q = Math.min(k.height - 1, j) * k.width + Math.min(k.width - 1, i), p = Math.max(0, j - 1) * k.width + Math.max(0, i - 1); if (!k.data[q] && !k.data[p]) m[o] = -2; } }
        entry.value = out;
        return out;
      });
      rasters.set(key, entry);
    }
    entry.used = ++turn;
    return entry;
  }
  function trim() {
    for (const n of [0, 1, 2]) {
      const held = [...rasters].filter(([, e]) => e.level === n && e.value).sort((a, b) => a[1].used - b[1].used);
      for (let i = 0; i < held.length - KEEP[n]; i++) rasters.delete(held[i][0]);
    }
    while (vectors.size > 9) vectors.delete(vectors.keys().next().value);
  }
  // The source tiles of one level that a box meets.
  function covering(lv, west, south, size, pad = 0) {
    const out = [], x0 = Math.floor((west - pad) * lv.per + 1e-7), x1 = Math.ceil((west + size + pad) * lv.per - 1e-7), y0 = Math.floor((south - pad) * lv.per + 1e-7), y1 = Math.ceil((south + size + pad) * lv.per - 1e-7);
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (lv.tiles[x + '_' + y]) out.push([x, y]);
    out.whole = out.length === (x1 - x0) * (y1 - y0);
    return out;
  }

  // ---- resampling
  // Fill the part of an n x n picture that one source covers. Broader than the source's own cells it is the mean of the
  // cells under it, finer it is eased between them.
  function paint(out, n, req, src, deg, west, north, put) {
    const {width: w, height: h} = src, north0 = req.south + req.size, step = req.size / n;
    const i0 = Math.max(0, Math.ceil((west - req.west) / step - .5 - 1e-6)), i1 = Math.min(n, Math.ceil((west + deg - req.west) / step - .5 - 1e-6));
    const j0 = Math.max(0, Math.ceil((north0 - north) / step - .5 - 1e-6)), j1 = Math.min(n, Math.ceil((north0 - north + deg) / step - .5 - 1e-6));
    const ratio = step / deg * w, taps = Math.min(6, Math.max(1, Math.round(ratio)));
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) {
      const fx = (req.west + (i + .5) * step - west) / deg * w, fy = (north - north0 + (j + .5) * step) / deg * h;
      put(out, (j * n + i) * 4, src, fx, fy, taps, ratio);
    }
  }
  const clamp = (v, top) => v < 0 ? 0 : v > top ? top : v;
  function putColour(out, o, {width: w, height: h, data}, fx, fy, taps, ratio) {
    let r = 0, g = 0, b = 0;
    if (taps > 1) {
      for (let q = 0; q < taps; q++) { const y = clamp(Math.floor(fy + ((q + .5) / taps - .5) * ratio), h - 1) * w;
        for (let p = 0; p < taps; p++) { const s = (y + clamp(Math.floor(fx + ((p + .5) / taps - .5) * ratio), w - 1)) * 4; r += data[s]; g += data[s + 1]; b += data[s + 2]; } }
      const k = 1 / (taps * taps); r *= k; g *= k; b *= k;
    } else {
      const u = fx - .5, v = fy - .5, x = Math.floor(u), y = Math.floor(v), a = u - x, c = v - y, x0 = clamp(x, w - 1), x1 = clamp(x + 1, w - 1), y0 = clamp(y, h - 1) * w, y1 = clamp(y + 1, h - 1) * w;
      const w00 = (1 - a) * (1 - c), w10 = a * (1 - c), w01 = (1 - a) * c, w11 = a * c, s00 = (y0 + x0) * 4, s10 = (y0 + x1) * 4, s01 = (y1 + x0) * 4, s11 = (y1 + x1) * 4;
      r = data[s00] * w00 + data[s10] * w10 + data[s01] * w01 + data[s11] * w11;
      g = data[s00 + 1] * w00 + data[s10 + 1] * w10 + data[s01 + 1] * w01 + data[s11 + 1] * w11;
      b = data[s00 + 2] * w00 + data[s10 + 2] * w10 + data[s01 + 2] * w01 + data[s11 + 2] * w11;
    }
    out[o] = r; out[o + 1] = g; out[o + 2] = b; out[o + 3] = 255;
  }
  // The picture for cells finer than the survey's own. Eased between ten-metre cells a field is a blur, so its softness is
  // taken off first, then every edge is drawn up steep where the picture has it (a shock filter: brightness flows away from
  // the middle of an edge to both sides, and the edge's own line is pulled straight). Nothing is added: a plot keeps its
  // colour and its outline to within a cell. The fourth byte is how sharp an edge runs there: a bund, a hedge, a kerb.
  // Returns the way the edges round each place run, 0 to 1 for a half turn from east through south, or null where the survey is not that fine.
  function sharpen(out, req, sources, cover) {
    const fine = sources.find(s => s.level === 2 && s.value.c);
    if (!fine) return null;
    const cell = fine.deg / fine.value.c.width, step = req.size / C, ratio = cell / step, m = 8, n = C + 2 * m;
    if (ratio < 1.2) return null;
    const north = req.south + req.size, x0 = Math.floor((req.west - m * step) / cell) - 3, y0 = Math.floor((-north - m * step) / cell) - 3, w = Math.ceil(n / ratio) + 8, h = w;
    // the survey's own cells about the tile, from whichever file holds each, the coarser ones where the fine survey ends
    const raw = new Float32Array(w * h * 3), pictures = sources.filter(s => s.value.c), spot = [0, 0, 0, 0];
    let s = fine;
    for (let j = 0, o = 0; j < h; j++) for (let i = 0; i < w; i++, o += 3) {
      const lon = (x0 + i + .5) * cell, lat = -(y0 + j + .5) * cell, holds = q => lon >= q.west && lon < q.west + q.deg && lat > q.south && lat <= q.south + q.deg;
      if (!holds(s) || s.level < 2) s = pictures.find(holds) || fine;
      const c = s.value.c; putColour(spot, 0, c, (lon - s.west) / s.deg * c.width, (s.south + s.deg - lat) / s.deg * c.height, 1, 1);
      raw[o] = spot[0]; raw[o + 1] = spot[1]; raw[o + 2] = spot[2];
    }
    const patch = new Float32Array(raw), lum = new Float32Array(w * h);
    for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) for (let k = 0; k < 3; k++) {
      const o = (j * w + i) * 3 + k, a = raw[o - 3], b = raw[o + 3], c = raw[o - 3 * w], d = raw[o + 3 * w], e = raw[o - 3 * w - 3], f = raw[o - 3 * w + 3], g = raw[o + 3 * w - 3], q = raw[o + 3 * w + 3], v = raw[o];
      const low = Math.min(a, b, c, d, e, f, g, q, v), high = Math.max(a, b, c, d, e, f, g, q, v), more = .2 * (high - low), t = v + .95 * (v - (4 * v + 2 * (a + b + c + d) + e + f + g + q) / 16);
      patch[o] = t < low - more ? low - more : t > high + more ? high + more : t;
    }
    for (let i = 0; i < w * h; i++) lum[i] = .3 * raw[3 * i] + .59 * raw[3 * i + 1] + .11 * raw[3 * i + 2];
    // eased onto the finer cells by a cubic, across and then down
    const cubic = f => [((-.5 * f + 1) * f - .5) * f, (1.5 * f - 2.5) * f * f + 1, ((-1.5 * f + 2) * f + .5) * f, (.5 * f - .5) * f * f];
    const rows = new Float32Array(n * h * 3); let u = new Float32Array(n * n * 3);
    for (let i = 0; i < n; i++) {
      const x = (req.west + (i - m + .5) * step) / cell - x0 - .5, a = Math.floor(x), t = cubic(x - a);
      for (let j = 0; j < h; j++) { const s = (j * w + a) * 3, o = (j * n + i) * 3; for (let k = 0; k < 3; k++) rows[o + k] = patch[s + k - 3] * t[0] + patch[s + k] * t[1] + patch[s + k + 3] * t[2] + patch[s + k + 6] * t[3]; }
    }
    for (let j = 0; j < n; j++) {
      const y = (-north + (j - m + .5) * step) / cell - y0 - .5, a = Math.floor(y), t = cubic(y - a), r = 3 * n;
      for (let i = 0, o = j * r, s = a * r; i < r; i++, o++, s++) u[o] = rows[s - r] * t[0] + rows[s] * t[1] + rows[s + r] * t[2] + rows[s + 2 * r] * t[3];
    }
    const soft = new Float32Array(u), L = new Float32Array(n * n), S = new Float32Array(n * n), turns = Math.min(9, Math.round(2 + 1.3 * ratio));
    let v = new Float32Array(u);
    for (let turn = 0; turn < turns; turn++) {
      for (let i = 0, o = 0; i < n * n; i++, o += 3) L[i] = .3 * u[o] + .59 * u[o + 1] + .11 * u[o + 2];
      for (let j = 1; j < n - 1; j++) for (let o = j * n + 1, e = o + n - 2; o < e; o++) S[o] = (4 * L[o] + 2 * (L[o - 1] + L[o + 1] + L[o - n] + L[o + n]) + L[o - n - 1] + L[o - n + 1] + L[o + n - 1] + L[o + n + 1]) / 16;
      for (let j = 2; j < n - 2; j++) for (let o = j * n + 2, e = o + n - 4; o < e; o++) {
        const gx = (S[o + 1] - S[o - 1]) / 2, gy = (S[o + n] - S[o - n]) / 2, g2 = gx * gx + gy * gy + .02, xx = S[o + 1] - 2 * S[o] + S[o - 1], yy = S[o + n] - 2 * S[o] + S[o - n], xy = (S[o + n + 1] - S[o + n - 1] - S[o - n + 1] + S[o - n - 1]) / 4;
        const across = (gx * gx * xx + 2 * gx * gy * xy + gy * gy * yy) / g2, along = (gy * gy * xx - 2 * gx * gy * xy + gx * gx * yy) / g2, way = .42 * (across > .6 ? 1 : across < -.6 ? -1 : across / .6), ease = .07 * along / (Math.abs(L[o]) + 1);
        for (let k = 0, q = 3 * o; k < 3; k++, q++) {
          const c = u[q], l = c - u[q - 3], r = u[q + 3] - c, t = c - u[q - 3 * n], b = u[q + 3 * n] - c, dx = l * r > 0 ? Math.abs(l) < Math.abs(r) ? l : r : 0, dy = t * b > 0 ? Math.abs(t) < Math.abs(b) ? t : b : 0;
          v[q] = c - way * Math.sqrt(dx * dx + dy * dy) + ease * c;
        }
      }
      const swap = u; u = v; v = swap;
    }
    for (let j = 0, o = 0; j < C; j++) for (let i = 0; i < C; i++, o += 4) {
      // (a little of the softness stays, or a field reads as a cut-out; a forest has no plots, and its shades run into one another)
      const q = (j + m) * n + i + m, wild = .22 + .6 * cover[o] / 255; for (let k = 0; k < 3; k++) out[o + k] = clamp(u[3 * q + k] * (1 - wild) + soft[3 * q + k] * wild + .5, 255);
      out[o + 3] = (1.2 - wild) * clamp(9 * Math.hypot(L[q + 1] - L[q - 1], L[q + n] - L[q - n]) - 24, 255);
    }
    // which way the ground is parcelled, from the slopes of brightness over ninety metres round each cell
    const J = [0, 1, 2].map(() => new Float32Array(w * h)), spread = a => { for (const [d, len, by, count] of [[1, w, w, h], [w, h, 1, w]]) for (let j = 0; j < count; j++) { const line = new Float32Array(len); let sum = 0; for (let i = -4; i < len; i++) { sum += a[j * by + Math.min(len - 1, i + 4) * d]; if (i > 4) sum -= a[j * by + (i - 5) * d]; if (i >= 0) line[i] = sum; } for (let i = 0; i < len; i++) a[j * by + i * d] = line[i]; } };
    for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { const o = j * w + i, a = lum[o + 1] - lum[o - 1], b = lum[o + w] - lum[o - w]; J[0][o] = a * a; J[1][o] = b * b; J[2][o] = a * b; }
    J.forEach(spread);
    return (lon, lat) => { const o = Math.max(0, Math.min(h - 1, Math.floor(-lat / cell) - y0)) * w + Math.max(0, Math.min(w - 1, Math.floor(lon / cell) - x0)); return (.5 * Math.atan2(2 * J[2][o], J[0][o] - J[1][o]) / Math.PI + 1.5) % 1; };
  }
  const WOOD = new Float32Array(256), CROP = new Float32Array(256), TOWN = new Float32Array(256), WET = new Uint8Array(256);
  WOOD[10] = WOOD[95] = 1; WOOD[20] = .55; WOOD[90] = .3; CROP[40] = 1; TOWN[50] = 1; WET[0] = 2; WET[80] = 1;
  // (the fourth byte is water for now, 1 inland or 2 sea by the class alone: tile() settles which with the height)
  function putCover(out, o, {width: w, height: h, data}, fx, fy, taps, ratio) {
    let wood = 0, crop = 0, town = 0, wet = 0;
    if (taps < 2) { taps = 2; ratio = 1; }
    for (let q = 0; q < taps; q++) { const y = clamp(Math.floor(fy + ((q + .5) / taps - .5) * ratio), h - 1) * w;
      for (let p = 0; p < taps; p++) { const c = data[y + clamp(Math.floor(fx + ((p + .5) / taps - .5) * ratio), w - 1)]; wood += WOOD[c]; crop += CROP[c]; town += TOWN[c]; if (WET[c]) wet++; } }
    const k = 255 / (taps * taps);
    out[o] = wood * k; out[o + 1] = crop * k; out[o + 2] = town * k; out[o + 3] = wet * k;
  }
  // A reader of heights over a box: the finest source at each place, eased between its nodes. NaN where there is none.
  function ground(sources) {
    let last = null;
    const inside = (s, lon, lat) => lon >= s.west - 1e-9 && lon <= s.west + s.deg + 1e-9 && lat >= s.south - 1e-9 && lat <= s.south + s.deg + 1e-9;
    return (lon, lat) => {
      let s = last;
      if (!s || !inside(s, lon, lat) || !s.top) { s = null; for (const q of sources) if (inside(q, lon, lat)) { s = q; break; } if (!s) return NaN; last = s; }
      const {width: w, height: h, data} = s.h, u = clamp((lon - s.west) / s.deg * (w - 1), w - 1.000001), v = clamp((s.south + s.deg - lat) / s.deg * (h - 1), h - 1.000001), x = Math.floor(u), y = Math.floor(v), a = u - x, b = v - y, o = y * w + x;
      return (data[o] * (1 - a) + data[o + 1] * a) * (1 - b) + (data[o + w] * (1 - a) + data[o + w + 1] * a) * b;
    };
  }
  function chain(top, n) {
    const out = [top];
    while (n > 1) {
      const m = n >> 1, from = out[out.length - 1], to = new Uint8Array(m * m * 4), odd = n & 1;
      for (let j = 0, o = 0; j < m; j++) for (let i = 0; i < m; i++, o += 4) {
        // (an odd side is a grid of nodes: every other node, softened by its neighbours)
        const s = (2 * j * n + 2 * i) * 4, r = s + (odd ? 8 : 4), d = s + n * (odd ? 8 : 4), e = d + (odd ? 8 : 4);
        for (let k = 0; k < 4; k++) to[o + k] = (from[s + k] + from[r + k] + from[d + k] + from[e + k] + 2) >> 2;
      }
      out.push(to); n = m;
    }
    return out;
  }

  // ---- roads, roofs and runways
  function records(buffer) {
    const u = new Uint16Array(buffer), out = [];
    for (let at = 2, left = u[0] + u[1] * 65536; left > 0 && at + 1 < u.length; left--) { const n = u[at + 1]; out.push({kind: u[at] & 255, value: u[at] >> 8, points: u.subarray(at + 2, at + 2 + 2 * n)}); at += 2 + 2 * n; }
    return out;
  }
  function vector(lv, x, y) {
    const key = x + '_' + y;
    let entry = vectors.get(key);
    if (!entry) {
      const has = lv.tiles[key] || '', at = base + lv.level + '/' + key + '.', read = name => fetch(at + name).then(r => r.ok ? r.arrayBuffer() : null).then(b => b ? records(b) : []).catch(() => []);
      entry = Promise.all([has.includes('r') ? read(files.r) : [], has.includes('b') ? read(files.b) : []]).then(([roads, buildings]) => ({roads, buildings, west: x / lv.per, south: y / lv.per, deg: 1 / lv.per}));
      vectors.set(key, entry);
    }
    return entry;
  }
  function area(a) {
    let entry = areaFiles.get(a.id);
    if (!entry) areaFiles.set(a.id, entry = fetch(base + a.features).then(r => r.ok ? r.json() : null).catch(() => null));
    return entry;
  }
  const REACH = 4;                                          // texels a distance runs either side of an edge
  function plot(ways, req, layers, features) {
    const step = req.size / C, north = req.south + req.size, metre = 1 / (step * M), narrow = Math.cos((req.south + req.size / 2) * Math.PI / 180);
    // distances are measured in texels of latitude, so a road keeps its true width whichever way it runs
    const near = new Float32Array(C * C).fill(-REACH), firm = new Float32Array(C * C).fill(-REACH), paved = ways;
    const segment = (ax, ay, bx, by, half, field, tone) => {
      const r = half + REACH, i0 = Math.max(0, Math.floor((Math.min(ax, bx) - r) / narrow - .5)), i1 = Math.min(C - 1, Math.ceil((Math.max(ax, bx) + r) / narrow - .5)), j0 = Math.max(0, Math.floor(Math.min(ay, by) - r - .5)), j1 = Math.min(C - 1, Math.ceil(Math.max(ay, by) + r - .5));
      const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const px = (i + .5) * narrow - ax, py = j + .5 - ay, f = Math.max(0, Math.min(1, (px * dx + py * dy) / L)), d = half - Math.hypot(px - f * dx, py - f * dy), o = j * C + i;
        if (d > field[o]) { field[o] = d; if (tone >= 0) paved[o * 4 + 1] = tone; }
      }
    };
    const fill = (ring, field) => {
      let i0 = C, i1 = -1, j0 = C, j1 = -1;
      const n = ring.length;
      for (const [x, y] of ring) { i0 = Math.min(i0, x / narrow); i1 = Math.max(i1, x / narrow); j0 = Math.min(j0, y); j1 = Math.max(j1, y); }
      i0 = Math.max(0, Math.floor(i0 - REACH)); i1 = Math.min(C - 1, Math.ceil(i1 + REACH)); j0 = Math.max(0, Math.floor(j0 - REACH)); j1 = Math.min(C - 1, Math.ceil(j1 + REACH));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const px = (i + .5) * narrow, py = j + .5; let odd = false, d = 1e9;
        for (let a = 0, b = n - 1; a < n; b = a++) {
          const [ax, ay] = ring[a], [bx, by] = ring[b];
          if ((ay > py) !== (by > py) && px < ax + (bx - ax) * (py - ay) / (by - ay)) odd = !odd;
          const dx = bx - ax, dy = by - ay, f = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1)));
          d = Math.min(d, Math.hypot(px - ax - f * dx, py - ay - f * dy));
        }
        const o = j * C + i; field[o] = Math.max(field[o], odd ? d : -d);
      }
    };
    const TONE = [160, 255, 255, 245, 235, 215, 170, 160, 40, 30, 120];
    for (const {roads, buildings, west, south, deg} of layers) {
      const at = (p, k) => [((west + (p[k] / 65535 * 1.2 - .1) * deg) - req.west) / step * narrow, (north - south - (p[k + 1] / 65535 * 1.2 - .1) * deg) / step];
      for (const {kind, value, points} of roads) {
        if (step * M > 24 && kind > 5) continue;            // (a lane is lost in cells this broad)
        const half = Math.max(1.2, value / 2) * metre;
        let a = at(points, 0);
        for (let k = 2; k < points.length; k += 2) { const b = at(points, k); if (Math.max(a[0], b[0]) > -9 && Math.min(a[0], b[0]) < C * narrow + 9 && Math.max(a[1], b[1]) > -9 && Math.min(a[1], b[1]) < C + 9) segment(a[0], a[1], b[0], b[1], half, near, TONE[kind] ?? 160); a = b; }
      }
      // the share of each cell under roofs, from four by four points of it
      for (const {points} of buildings) {
        const ring = []; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
        for (let k = 0; k < points.length; k += 2) { const p = at(points, k); p[0] /= narrow; ring.push(p); x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
        if (x1 < 0 || y1 < 0 || x0 > C || y0 > C) continue;
        const sub = 4;
        for (let q = Math.max(0, Math.ceil(y0 * sub - .5)); q < Math.min(C * sub, y1 * sub - .5); q++) {
          const py = (q + .5) / sub, xs = [];
          for (let a = 0, b = ring.length - 1; a < ring.length; b = a++) { const [ax, ay] = ring[a], [bx, by] = ring[b]; if ((ay > py) !== (by > py)) xs.push(ax + (bx - ax) * (py - ay) / (by - ay)); }
          xs.sort((a, b) => a - b);
          for (let k = 0; k + 1 < xs.length; k += 2) for (let p = Math.max(0, Math.ceil(xs[k] * sub - .5)); p < Math.min(C * sub, xs[k + 1] * sub - .5); p++) { const o = (Math.floor(q / sub) * C + Math.floor(p / sub)) * 4 + 3; ways[o] = Math.min(255, ways[o] + 16); }
        }
      }
    }
    for (const file of features) {
      if (!file) continue;
      const [lon0, lat0] = file.origin, s = file.scale;
      for (const {k, g, w, p} of file.features) {
        if (k !== 'runway' && k !== 'taxiway' && k !== 'apron' && k !== 'helipad') continue;
        const ring = []; for (let i = 0; i < p.length; i += 2) ring.push([(lon0 + p[i] * s - req.west) / step * narrow, (north - lat0 - p[i + 1] * s) / step]);
        if (g === 'ring') fill(ring, firm);
        else if (g === 'line') for (let i = 1; i < ring.length; i++) segment(ring[i - 1][0], ring[i - 1][1], ring[i][0], ring[i][1], (w || (k === 'runway' ? 45 : 18)) / 2 * metre, firm, -1);
      }
    }
    for (let i = 0; i < C * C; i++) {
      ways[4 * i] = Math.max(0, Math.min(255, 128 + near[i] / REACH * 127)); ways[4 * i + 2] = Math.max(0, Math.min(255, 128 + firm[i] / REACH * 127));
    }
  }

  // ---- one tile
  async function tile(req) {
    const texel = req.size / C * M;
    // the finest source worth reading for cells this broad, then the coarser ones to fill what it lacks
    const first = texel <= 47 ? 2 : texel <= 200 ? 1 : 0, wanted = [];
    for (let n = first; n >= 0; n--) {
      const lv = level(n);
      if (!lv) continue;
      // (and a little beyond the tile's edges, where slopes are read across them)
      const found = covering(lv, req.west, req.south, req.size), about = covering(lv, req.west, req.south, req.size, [.02, .004, .0012][n]);
      for (const [x, y] of about) wanted.push(raster(lv, x, y));
      if (found.whole) break;
    }
    // (country with a fine survey and no coarse one is read from the fine)
    for (let n = first + 1; n <= 2 && !wanted.length; n++) { const lv = level(n); if (lv) for (const [x, y] of covering(lv, req.west, req.south, req.size).slice(0, KEEP[n])) wanted.push(raster(lv, x, y)); }
    if (!wanted.length) return null;
    await Promise.all(wanted.map(e => e.ready));
    const sources = wanted.filter(e => e.value), top = Math.max(0, ...sources.map(s => s.level));
    const colour = new Uint8Array(C * C * 4), cover = new Uint8Array(C * C * 4), ways = new Uint8Array(C * C * 4);
    for (let o = 3; o < cover.length; o += 4) cover[o] = 255;
    for (const s of [...sources].reverse()) {                 // coarse first, so that the finer lies over it
      if (s.value.c) paint(colour, C, req, s.value.c, s.deg, s.west, s.south + s.deg, putColour);
      if (s.value.k) paint(cover, C, req, s.value.k, s.deg, s.west, s.south + s.deg, putCover);
    }
    for (let o = 3; o < colour.length; o += 4) colour[o] = 0;
    const way = sharpen(colour, req, sources, cover);
    const read = ground(sources.filter(s => s.value.h).map(s => ({west: s.west, south: s.south, deg: s.deg, h: s.value.h, top: s.level === top})));
    const height = new Float32Array(H * H), north = req.south + req.size;
    let low = Infinity, high = -Infinity, rough = 0;
    for (let j = 0, o = 0; j < H; j++) for (let i = 0; i < H; i++, o++) {
      const v = read(req.west + req.size * i / (H - 1), north - req.size * j / (H - 1)), h = v === v ? v : 0;
      height[o] = h; low = Math.min(low, h); high = Math.max(high, h);
    }
    // how far the ground departs from a grid a quarter as fine, for a flat tile to be drawn with fewer faces
    for (let j = 0; j < H; j++) for (let i = 0; i < H; i++) {
      const x = Math.min(H - 5, i & ~3), y = Math.min(H - 5, j & ~3), a = (i - x) / 4, b = (j - y) / 4, at = (p, q) => Math.max(0, height[(y + q) * H + x + p]);
      rough = Math.max(rough, Math.abs((at(0, 0) * (1 - a) + at(4, 0) * a) * (1 - b) + (at(0, 4) * (1 - a) + at(4, 4) * a) * b - Math.max(0, height[j * H + i])));
    }
    // slopes, over no less than the source's own spacing (closer, a bilinear surface shows its facets)
    const finest = sources.find(s => s.value.h), spacing = finest ? finest.deg / (finest.value.h.width - 1) : req.size / (N - 1), reach = Math.max(req.size / (N - 1), spacing * .75), broad = Math.max(4 * reach, req.size / 40);
    const normal = new Uint8Array(N * N * 4), cos = Math.cos((req.south + req.size / 2) * Math.PI / 180), code = s => { const v = Math.sqrt(Math.min(1, Math.abs(s) / 3)); return Math.round(127.5 + 127.5 * (s < 0 ? -v : v)); };
    let here = 0; const dry = (a, b) => { const v = read(a, b); return v === v ? Math.max(0, v) : here; };
    for (let j = 0, o = 0; j < N; j++) for (let i = 0; i < N; i++, o += 4) {
      const lon = req.west + req.size * i / (N - 1), lat = north - req.size * j / (N - 1);
      here = 0; here = dry(lon, lat);
      const e = dry(lon + reach, lat), w = dry(lon - reach, lat), n = dry(lon, lat + reach), s = dry(lon, lat - reach), h = here;
      normal[o] = code((e - w) / (2 * reach * M * cos)); normal[o + 1] = code((s - n) / (2 * reach * M));
      // a hollow sees less of the sky than a crest
      const round = (dry(lon + broad, lat) + dry(lon - broad, lat) + dry(lon, lat + broad) + dry(lon, lat - broad)) / 4;
      normal[o + 2] = clamp(Math.round(128 + 640 * (h - round) / (broad * M)), 255); normal[o + 3] = way ? Math.min(255, 256 * way(lon, lat)) : 0;
    }
    // water is the sea where it lies at the sea's level, a river or a lake above it
    let sea = 0, land = 0;
    for (let j = 0, o = 3; j < C; j++) for (let i = 0; i < C; i++, o += 4) {
      const wet = cover[o];
      if (!wet) { land++; continue; }
      const h = height[Math.min(H - 1, Math.round((j + .5) / C * (H - 1))) * H + Math.min(H - 1, Math.round((i + .5) / C * (H - 1)))];
      if (h < 2.2) { cover[o] = wet; if (wet > 127) sea++; else land++; } else { cover[o] = wet >> 1; land++; }
    }
    if (req.vectors) {
      const lv = level(2), layers = texel <= 40 && lv ? await Promise.all(covering(lv, req.west, req.south, req.size).map(([x, y]) => vector(lv, x, y))) : [];
      const files = await Promise.all(areas.filter(a => a.features && a.bbox[0] < req.west + req.size && a.bbox[2] > req.west && a.bbox[1] < north && a.bbox[3] > req.south).map(area));
      if (layers.length || files.length) plot(ways, req, layers, files);
    }
    trim();
    return {height, normal: chain(normal, N), colour: chain(colour, C), cover: chain(cover, C), ways: chain(ways, C), low, high, rough, sea: sea / (C * C), land: land / (C * C), top};
  }

  // ---- what is mapped as standing on the ground, one square of country at a time
  // Buildings are the survey's own footprints raised to their height (or to one usual for their kind where it gives none),
  // with walls to the ground on a slope and a pitched roof on a small house. The vertices are city-build.js's: position,
  // normal, colour, tone (radar, infrared) and face (metres along the wall, metres up it or minus one and less on a roof, a number
  // for the building), so that one material paints a town whoever laid it out.
  // Roofs and walls are the region's: painted and rusting sheet in the Philippines, grey decks, red tile and blue steel in
  // southern China, pale concrete decks on Guam. A colour appears as often as it is listed.
  const RUST = [.27, .15, .095], ZINC = [.47, .47, .46], GREY = [.31, .30, .28], RED = [.38, .11, .075], BLUE = [.13, .22, .35], GREEN = [.15, .26, .17], DECK = [.42, .40, .36], PALE = [.60, .58, .54], TILE_ = [.36, .165, .10];
  const HOUSE = {ph: [ZINC, ZINC, ZINC, GREY, GREY, RUST, RUST, RUST, RED, RED, BLUE, GREEN, DECK, [.36, .30, .25]], cn: [DECK, DECK, GREY, GREY, [.35, .34, .33], TILE_, TILE_, PALE, [.10, .20, .40]], gu: [PALE, PALE, PALE, DECK, DECK, ZINC, [.52, .47, .40], [.36, .42, .38], RED]};
  const WALL = {ph: [[.52, .49, .43], [.60, .57, .50], [.42, .40, .37], [.55, .50, .41], [.47, .48, .47], [.36, .42, .40], [.58, .46, .38]], cn: [[.60, .59, .56], [.52, .49, .44], [.62, .58, .50], [.46, .45, .44], [.57, .50, .43]], gu: [[.64, .62, .57], [.60, .56, .47], [.52, .55, .52], [.62, .55, .48]]};
  const TALL = [4.2, 4.2, 8.5, 8, 11, 6, 7.5, 9, 14, 4];
  const regionOf = (lat, lon) => lon > 135 ? 'gu' : lat > 17.5 && lon < 119 ? 'cn' : 'ph';
  // A building's height where the survey has none, from its kind, its footprint and how closely its neighbours stand
  // (`dense`, the share of ground under roofs about it). `r` are its own numbers, 0 to 1. The rules of thumb are the region's:
  // terraces of four to seven storeys and slab towers in a Chinese town, towers only in the heart of Manila.
  function heightFor(region, kind, area, dense, lat, lon, r) {
    if (kind > 2 && kind !== 6) return TALL[kind] * (.75 + .5 * r(1));
    if (region === 'cn') {
      if (area > 330 && area < 1900 && dense > .05 && dense < .34 && r(5) > .58) return 34 + 56 * r(1);
      if (area > 160 && area < 2600) return 3.1 * Math.round(3 + 4 * r(1));
      return area < 160 ? 3.2 * (1 + Math.floor(2.7 * r(2))) : 8 + 5 * r(1);
    }
    if (region === 'ph' && lat > 14.45 && lat < 14.68 && lon > 120.96 && lon < 121.09) {
      if (area > 500 && area < 3200 && r(5) > .8) return 28 + 75 * r(1) * r(3);
      return area < 220 ? 3.1 * (1 + Math.floor(2.8 * r(2))) + .8 : 3.4 * (2 + Math.floor(4 * r(1)));
    }
    if (region === 'gu') return area < 420 ? 3.3 + .7 * r(1) + (r(2) > .85 ? 3 : 0) : area < 1500 ? 4.5 + 4 * r(1) : 7 + 4 * r(1);
    return area < 260 ? 3 + 1.5 * r(1) + (r(2) > .74 ? 3 : 0) : area < 700 ? (r(2) > .5 ? 7.2 : 4.6) + r(1) : 7 + 3 * r(1);
  }
  function triangles(ring) {
    const left = ring.map((_, i) => i), out = [], cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    let guard = 4 * ring.length;
    while (left.length > 3 && guard-- > 0) {
      let cut = false;
      for (let i = 0; i < left.length; i++) {
        const p = left[(i + left.length - 1) % left.length], q = left[i], r = left[(i + 1) % left.length], a = ring[p], b = ring[q], c = ring[r];
        if (cross(a, b, c) <= 0) continue;
        if (left.some(k => k !== p && k !== q && k !== r && cross(a, b, ring[k]) >= 0 && cross(b, c, ring[k]) >= 0 && cross(c, a, ring[k]) >= 0)) continue;
        out.push(p, q, r); left.splice(i, 1); cut = true; break;
      }
      if (!cut) break;
    }
    if (left.length === 3) out.push(...left);
    return out;
  }
  async function build(req) {
    const lv = level(2);
    if (!lv) return null;
    const found = covering(lv, req.west, req.south, req.size);
    // Plant from the same source cells on every visit. A partially
    // streamed colour atlas cannot describe a complete stand of trees.
    if (req.plants) {
      const sources = found.map(([x, y]) => raster(lv, x, y));
      await Promise.all(sources.map(s => s.ready));
      const cover = new Uint8Array(64 * 64 * 4);
      for (let i = 3; i < cover.length; i += 4) cover[i] = 255; // no data
      for (const s of sources) if (s.value.k)
        paint(cover, 64, req, s.value.k, s.deg, s.west, s.south + s.deg, putCover);
      trim();
      return {cover};
    }
    const layers = await Promise.all(found.map(([x, y]) => vector(lv, x, y)));
    const files = await Promise.all(areas.filter(a => a.features && a.bbox[0] < req.west + req.size && a.bbox[2] > req.west && a.bbox[1] < req.south + req.size && a.bbox[3] > req.south).map(area));
    const sources = [];
    for (const n of [2, 1, 0]) { const l = level(n); if (l) for (const [x, y] of covering(l, req.west, req.south, req.size)) sources.push(raster(l, x, y)); if (sources.length && n === 2) break; }
    await Promise.all(sources.map(e => e.ready));
    const read = ground(sources.filter(e => e.value?.h).map(s => ({west: s.west, south: s.south, deg: s.deg, h: s.value.h}))), pictures = sources.filter(e => e.value?.c);
    const c = req.at, place = (lon, lat) => { const u = (lon - req.west) / req.size, v = (req.south + req.size - lat) / req.size; return [c[0] + u * c[2] + v * c[4] + u * v * c[6] + u * u * c[8] + v * v * c[10], c[1] + u * c[3] + v * c[5] + u * v * c[7] + u * u * c[9] + v * v * c[11]]; };
    const shade = (lon, lat) => { for (const s of pictures) if (lon >= s.west && lon < s.west + s.deg && lat >= s.south && lat < s.south + s.deg) { const {width: w, height: h, data} = s.value.c, o = (Math.min(h - 1, Math.floor((s.south + s.deg - lat) / s.deg * h)) * w + Math.min(w - 1, Math.floor((lon - s.west) / s.deg * w))) * 4; return [data[o], data[o + 1], data[o + 2]].map(v => (v / 255) ** 2.2); } return null; };
    let cap = 1 << 15, n = 0, pos = new Float32Array(cap * 3), nor = new Int8Array(cap * 3), col = new Uint8Array(cap * 3), ton = new Uint8Array(cap * 2), fac = new Float32Array(cap * 3);
    const items = [], grow = () => { cap *= 2; const more = (a, w) => { const b = new a.constructor(cap * w); b.set(a); return b; }; pos = more(pos, 3); nor = more(nor, 3); col = more(col, 3); ton = more(ton, 2); fac = more(fac, 3); };
    const put = (x, y, z, nx, ny, nz, rgb, k, sar, ir, u, v, id) => {
      if (n === cap) grow();
      const o = 3 * n; pos[o] = x - req.cx; pos[o + 1] = y; pos[o + 2] = z - req.cz; nor[o] = 127 * nx; nor[o + 1] = 127 * ny; nor[o + 2] = 127 * nz;
      for (let i = 0; i < 3; i++) col[o + i] = Math.max(0, Math.min(255, 255 * rgb[i] * k)); ton[2 * n] = 255 * sar; ton[2 * n + 1] = 255 * ir; fac[o] = u; fac[o + 1] = v; fac[o + 2] = id; n++;
    };
    // (a claim is a rectangle, or a rectangle and the outline inside it)
    const claimed = (x, z) => req.claims.some(({box: b, fence}) => {
      if (x < b[0] || x > b[2] || z < b[1] || z > b[3]) return false;
      if (!fence) return true;
      let odd = false;
      for (let i = 0, j = fence.length - 1; i < fence.length; j = i++) { const [ax, az] = fence[i], [bx, bz] = fence[j]; if ((az > z) !== (bz > z) && x < ax + (bx - ax) * (z - az) / (bz - az)) odd = !odd; }
      return odd;
    });
    // A ring of [x, z], anticlockwise on the map, stood from `base` to `top`.
    const raise = (ring, base, y0, top, wall, roof, id, {pitch = 0, plain = false, sar = .95} = {}) => {
      const m = ring.length;
      for (let i = 0; i < m; i++) {
        const a = ring[i], b = ring[(i + 1) % m], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
        if (L < .05) continue;
        const nx = -dz / L, nz = dx / L, v0 = plain ? -.75 : base - y0, v1 = plain ? -.75 : top - y0;
        for (const [p, y, u, v] of [[a, base, 0, v0], [b, base, L, v0], [b, top, L, v1], [a, base, 0, v0], [b, top, L, v1], [a, top, 0, v1]]) put(p[0], y, p[1], nx, 0, nz, wall, 1, sar, .42, u, v, id);
      }
      if (pitch && m === 4) {
        // a ridge along the longer way, its ends drawn in as hips
        const len = i => Math.hypot(ring[(i + 1) % 4][0] - ring[i][0], ring[(i + 1) % 4][1] - ring[i][1]), s = len(0) + len(2) >= len(1) + len(3) ? 0 : 1, q = i => ring[(i + s) % 4], mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        const long = Math.hypot(q(1)[0] - q(0)[0], q(1)[1] - q(0)[1]), broad = Math.hypot(q(2)[0] - q(1)[0], q(2)[1] - q(1)[1]) || 1, hip = id % 3 ? Math.min(.3, .42 * broad / long) : 0, e = mid(q(3), q(0)), f = mid(q(1), q(2)), r0 = [e[0] + (f[0] - e[0]) * hip, e[1] + (f[1] - e[1]) * hip], r1 = [f[0] + (e[0] - f[0]) * hip, f[1] + (e[1] - f[1]) * hip], y = top + pitch;
        const face = (pts, kind) => {
          const [a, b, d] = pts, ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
          pts.forEach((p, i) => put(p[0], p[1], p[2], nx, ny, nz, kind ? roof : wall, kind ? 1 : .92, .9, .8, i === 1 ? long : 0, kind ? -1.2 - (i > 1 ? broad / 2 : 0) : -.75, id));
        };
        const v3 = (p, h) => [p[0], h, p[1]];
        for (const [a, b, d] of [[q(0), q(1), r1], [q(2), q(3), r0]]) face([v3(a, top), v3(b, top), v3(d, y)], true);
        face([v3(q(0), top), v3(r1, y), v3(r0, y)], true); face([v3(q(2), top), v3(r0, y), v3(r1, y)], true);
        face([v3(q(1), top), v3(q(2), top), v3(r1, y)], hip > 0); face([v3(q(3), top), v3(q(0), top), v3(r0, y)], hip > 0);
        return;
      }
      for (const i of triangles(ring.map(([x, z]) => [x, -z]))) put(ring[i][0], top, ring[i][1], 0, 1, 0, roof, 1, .9, .8, ring[i][0] - ring[0][0], plain ? -.75 : -1.2 - Math.abs(ring[i][1] - ring[0][1]), id);
    };
    let serial = 0;
    // piers, quays and breakwaters: decks on the water, and stone laid to a slope
    for (const file of files) if (file) for (const f of file.features) {
      if (f.k !== 'pier' && f.k !== 'breakwater' && f.k !== 'quay' && f.k !== 'dock') continue;
      const [lon0, lat0] = file.origin, line = []; for (let i = 0; i < f.p.length; i += 2) line.push([lon0 + f.p[i] * file.scale, lat0 + f.p[i + 1] * file.scale]);
      const [lon, lat] = line[0];
      if (lon < req.west || lat < req.south || lon >= req.west + req.size || lat >= req.south + req.size) continue;
      const pts = line.map(p => place(...p)), stone = f.k === 'breakwater', top = f.h || (stone ? 3.4 : 2.6), tone = stone ? [.24, .23, .21] : [.42, .41, .39], half = (f.w || (stone ? 14 : 8)) / 2;
      if (claimed(pts[0][0], pts[0][1])) continue;
      // (a hand-built island has its own jetties, and may be drawn a little off its survey: none of the map's stand in its water)
      if (req.claims.some(({isle, hole: q}) => isle && q && pts[0][0] > q[0] && pts[0][0] < q[2] && pts[0][1] > q[1] && pts[0][1] < q[3])) continue;
      const from = n;
      if (f.g === 'ring') { let area = 0; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; area += b[0] * a[1] - a[0] * b[1]; } if (area < 0) pts.reverse(); raise(pts, -4, 0, top, tone.map(v => .8 * v), tone, 1, {plain: true, sar: .8}); }
      else if (f.g === 'line') for (let i = 1; i < pts.length; i++) {
        const [a, b] = [pts[i - 1], pts[i]], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1, ox = -dz / L * half, oz = dx / L * half, ex = dx / L * half * .3, ez = dz / L * half * .3;
        raise([[a[0] - ex + ox, a[1] - ez + oz], [b[0] + ex + ox, b[1] + ez + oz], [b[0] + ex - ox, b[1] + ez - oz], [a[0] - ex - ox, a[1] - ez - oz]], -4, 0, top, tone.map(v => .8 * v), tone, 1, {plain: true, sar: .8});
      }
      // (their level is the sea's: nothing bends it to the land's)
      if (n > from) items.push(pts[0][0], pts[0][1], -1, from, n - from, 1e6);
    }
    // (the broadest first, so that a square far off can be drawn without its smallest)
    const listed = [];
    for (const {buildings, west, south, deg} of layers) for (const b of buildings) {
      const {points} = b, k = points.length; let area = 0, lon = west + (points[0] / 65535 * 1.2 - .1) * deg, lat = south + (points[1] / 65535 * 1.2 - .1) * deg;
      if (lon < req.west - .01 || lat < req.south - .01 || lon > req.west + req.size + .01 || lat > req.south + req.size + .01) continue;
      for (let i = 0; i < k; i += 2) { const j = (i + 2) % k; area += (points[i] - points[0]) * (points[j + 1] - points[1]) - (points[j] - points[0]) * (points[i + 1] - points[1]); }
      listed.push({kind: b.kind, value: b.value, points, west, south, deg, broad: Math.abs(area)});
    }
    listed.sort((a, b) => b.broad - a.broad);
    // the share of ground under roofs, in cells of about 220 m
    const under = new Float32Array(144), plotOf = (lat, lon) => Math.max(0, Math.min(11, Math.floor((lat - req.south) / req.size * 10) + 1)) * 12 + Math.max(0, Math.min(11, Math.floor((lon - req.west) / req.size * 10) + 1));
    for (const {broad, points, west, south, deg} of listed) under[plotOf(south + (points[1] / 65535 * 1.2 - .1) * deg, west + (points[0] / 65535 * 1.2 - .1) * deg)] += broad / (req.size * M / 10) ** 2;
    for (const {kind, value, points, west, south, deg} of listed) {
      const m = points.length / 2;
      if (n > 26e4) break;                                  // (a city's square is drawn without its smallest sheds)
      let lon = 0, lat = 0;
      for (let k = 0; k < points.length; k += 2) { lon += points[k] / m; lat += points[k + 1] / m; }
      lon = west + (lon / 65535 * 1.2 - .1) * deg; lat = south + (lat / 65535 * 1.2 - .1) * deg; serial++;
      if (m < 3 || lon < req.west || lat < req.south || lon >= req.west + req.size || lat >= req.south + req.size) continue;
      const middle = place(lon, lat);
      if (claimed(middle[0], middle[1])) continue;
      const ring = []; let area = 0, low = Infinity, high = -Infinity;
      for (let k = 0; k < points.length; k += 2) { const a = west + (points[k] / 65535 * 1.2 - .1) * deg, b = south + (points[k + 1] / 65535 * 1.2 - .1) * deg, h = read(a, b); ring.push(place(a, b)); if (h === h) { low = Math.min(low, h); high = Math.max(high, h); } }
      for (let i = 0; i < m; i++) { const a = ring[i], b = ring[(i + 1) % m]; area += (a[0] * -b[1] - b[0] * -a[1]) / 2; }
      if (Math.abs(area) < 6) continue;
      if (area < 0) { ring.reverse(); area = -area; }
      if (low === Infinity) low = high = 0;
      const seed = (Math.imul(Math.round(lon * 1e6), 73856093) ^ Math.imul(Math.round(lat * 1e6), 19349663)) >>> 0, r = k => ((seed >>> (3 * k)) % 97) / 97, id = seed % 100000;
      const small = area < 260 && kind < 3, y0 = Math.max(low + .3 * (high - low), .8),       // (dug into a slope, not stood on stilts over it)
         region = regionOf(lat, lon), up = value || heightFor(region, kind, area, under[plotOf(lat, lon)], lat, lon, r), seen = shade(lon, lat), roofs = HOUSE[region], walls = WALL[region];
      let roof = kind === 7 ? [.62, .62, .6] : roofs[Math.floor(r(3) * roofs.length)];
      // (no two sheets weather alike)
      roof = roof.map(v => v * (.82 + .36 * r(6)));
      // (a roof broader than the survey's cells is the colour the survey saw)
      if (seen) { const own = area > 420 ? .8 : area > 160 ? .4 : .22; roof = roof.map((v, i) => v * (1 - own) + 1.15 * seen[i] * own); }
      const from = n; raise(ring, Math.max(0, low) - 2.5, y0, y0 + up, walls[Math.floor(r(4) * walls.length)], roof, id, {pitch: m === 4 && kind !== 7 && up < 12 && (region === 'ph' ? area < 420 : region === 'cn' ? area < 190 && r(5) > .45 : area < 300 && r(5) > .7) ? Math.min(2.6, .16 * Math.sqrt(area)) + .5 : 0});
      items.push(middle[0], middle[1], y0, from, n - from, area);
    }
    trim();
    return {position: pos.slice(0, 3 * n), normal: nor.slice(0, 3 * n), color: col.slice(0, 3 * n), tone: ton.slice(0, 2 * n), face: fac.slice(0, 3 * n), items: new Float32Array(items)};
  }

  // ---- the detail every tile shares, too fine for any survey: a tileable picture of 512 cells
  // holding three sizes of unevenness, middling, broad and fine, and a number for each cell.
  function detail() {
    const n = 512; let s = 20261221;
    const rnd = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }, byte = v => Math.max(0, Math.min(255, Math.round(255 * v)));
    const octave = (k, amp, to) => { const g = new Float32Array(k * k); for (let i = 0; i < g.length; i++) g[i] = rnd() - .5;
      for (let j = 0; j < n; j++) { const v = j / n * k, y = Math.floor(v), y1 = (y + 1) % k; let b = v - y; b = b * b * (3 - 2 * b); for (let i = 0; i < n; i++) { const u = i / n * k, x = Math.floor(u), x1 = (x + 1) % k; let a = u - x; a = a * a * (3 - 2 * a); to[j * n + i] += amp * ((g[y * k + x] * (1 - a) + g[y * k + x1] * a) * (1 - b) + (g[y1 * k + x] * (1 - a) + g[y1 * k + x1] * a) * b); } } };
    const broad = new Float32Array(n * n), middle = new Float32Array(n * n), fine = new Float32Array(n * n), grit = new Uint8Array(n * n * 4);
    for (const [k, a] of [[4, 1], [8, .7], [16, .5], [32, .36], [64, .26], [128, .18]]) octave(k, a, broad);
    for (const [k, a] of [[24, 1], [52, .8], [110, .6], [230, .4]]) octave(k, a, middle);
    for (const [k, a] of [[128, .9], [256, 1]]) octave(k, a, fine);
    for (let i = 0; i < n * n; i++) { grit[4 * i] = byte(.5 + .55 * middle[i]); grit[4 * i + 1] = byte(.5 + .62 * broad[i]); grit[4 * i + 2] = byte(.5 + .75 * fine[i]); grit[4 * i + 3] = byte(rnd()); }
    return chain(grit, n);
  }

  // Requests are served two at a time, the last asked for first: what the camera looks at now matters more than what
  // it looked at a moment ago.
  // A continuous stream of sharper imagery must not starve scenery.
  // Keep two jobs in flight and alternate while both queues have work.
  const waiting = [], scenery = []; let busy = 0, lastScenery = false;
  function next() {
    while (busy < 2 && (waiting.length || scenery.length)) {
      lastScenery = scenery.length > 0 && (!waiting.length || !lastScenery);
      const req = lastScenery ? scenery.shift() : waiting.pop();
      busy++;
      if (req.op === 'build') { build(req).catch(() => null).then(out => { busy--; port.postMessage({op: 'build', id: req.id, ...out}, out ? Object.values(out).map(a => a.buffer) : []); next(); }); continue; }
      tile(req).catch(error => ({error: String(error)})).then(out => {
        busy--;
        if (!out || out.error) port.postMessage({op: 'tile', id: req.id, ok: false, error: out?.error});
        else port.postMessage({op: 'tile', id: req.id, ok: true, ...out}, [out.height.buffer, ...[out.normal, out.colour, out.cover, out.ways].flatMap(list => list.map(a => a.buffer))]);
        next();
      });
    }
  }
  port.onmessage = ({data}) => {
    if (data.op === 'open') {
      base = data.base; levels = data.index.levels; areas = data.index.areas || [];
      // (an index from before it named its files is the first sample's: PNG and JPEG)
      files = {h: 'height.png', c: 'colour.jpg', k: 'cover.png', b: 'buildings.bin', r: 'roads.bin', ...data.index.files};
      if (data.detail !== false) { const grit = detail(); port.postMessage({op: 'detail', grit}, grit.map(a => a.buffer)); }
    } else if (data.op === 'tile') { waiting.push(data); next(); }
    else if (data.op === 'build') { scenery.push(data); next(); }
    else if (data.op === 'drop') { const i = waiting.findIndex(r => r.id === data.id); if (i >= 0) { waiting.splice(i, 1); port.postMessage({op: 'tile', id: data.id, ok: false, dropped: true}); } }
  };
}
