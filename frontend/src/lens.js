// Two art treatments for the game's rendered frames. Neither simulates a sensor.
import {renderMode} from './photo-modes.js';
const views = new WeakMap();
const unit = n => Math.max(0, Math.min(1, n));
const smooth = n => n * n * (3 - 2 * n);

function randomSequence(seed) {
  let state = seed | 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function surface(width, height, read = false) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas.getContext('2d', {willReadFrequently: read});
}

// A seamless field of billows. Warp the coordinates before adding progressively
// finer ridges, then shade each billow from the height of its sunward neighbors.
let clouds;
function cloudTile() {
  if (clouds) return clouds;
  const size = 512;
  const random = randomSequence(307);
  const grid = Float32Array.from({length: 256 * 256}, random);
  function noise(u, v, frequency) {
    const x = u * frequency, y = v * frequency;
    const i = Math.floor(x), j = Math.floor(y);
    const a = smooth(x - i), b = smooth(y - j);
    const mask = frequency - 1;
    const x0 = i & mask, x1 = (i + 1) & mask;
    const y0 = (j & mask) << 8, y1 = ((j + 1) & mask) << 8;
    return (1 - b) * ((1 - a) * grid[y0 + x0] + a * grid[y0 + x1]) +
      b * ((1 - a) * grid[y1 + x0] + a * grid[y1 + x1]);
  }
  const field = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size, v = y / size;
      const p = u + .135 * noise(u, v, 4) + .025 * noise(u, v, 16);
      const q = v + .115 * noise(u + .5, v, 4) + .03 * noise(u, v + .5, 16);
      let height = noise(p, q, 4) - .5;
      let amplitude = .52;
      for (let f = 8; f <= 256; f *= 2) {
        height += (Math.abs(2 * noise(p, q, f) - 1) - .38) * amplitude;
        amplitude *= .69;
      }
      field[y * size + x] = height;
    }
  }
  const layer = surface(size, size);
  const image = layer.createImageData(size, size);
  const pixels = image.data;
  const at = (x, y) => field[(y & 511) * size + (x & 511)];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const h = at(x, y);
      const light = unit(.63 + .35 * h + .55 * (h - at(x - 5, y - 8)) +
        .28 * (at(x + 1, y + 2) - at(x - 1, y - 2)));
      const i = 4 * (y * size + x);
      pixels[i] = 102 + 151 * light;
      pixels[i + 1] = 125 + 128 * light;
      pixels[i + 2] = 151 + 101 * light;
      pixels[i + 3] = 255 * smooth(unit((h + .21) * 1.7));
    }
  }
  layer.putImageData(image, 0, 0);
  clouds = layer.canvas;
  return clouds;
}

function rain(ctx, w, h, t, amount, seed) {
  const random = randomSequence(seed);
  const scale = Math.max(w, h) / 1050;
  ctx.strokeStyle = '#ddf0fb';
  for (let depth = 1; depth <= 3; depth++) {
    ctx.lineWidth = scale * (.45 + .34 * depth);
    ctx.globalAlpha = amount * (.047 + depth * .024);
    ctx.beginPath();
    for (let i = 0; i < 950 / depth; i++) {
      const speed = scale * depth * (180 + 130 * random());
      const x = ((random() + t * speed * .24 / (w + 45)) % 1) * (w + 45) - 20;
      const y = ((random() + t * speed / (h + 70)) % 1) * (h + 70) - 60;
      const length = speed * .045;
      ctx.moveTo(x, y);
      ctx.lineTo(x + length * .24, y + length);
    }
    ctx.stroke();
  }
}

function atmosphere(ctx, cache, w, h, t, weather, seed, left, top, width, darkness) {
  if (weather < .01) return;
  const random = randomSequence(seed);
  const storm = weather * weather;
  ctx.fillStyle = '#14293c';
  ctx.globalAlpha = .43 * storm;
  ctx.fillRect(0, 0, w, h);
  // Composite only the soft cloud layers at reduced resolution, preserving
  // the original image and the foreground rain at full resolution.
  const ratio = Math.min(1, 640 / Math.max(w, h));
  const columns = Math.max(1, Math.round(w * ratio));
  const rows = Math.max(1, Math.round(h * ratio));
  let sky = cache.sky;
  if (!sky || sky.canvas.width !== columns || sky.canvas.height !== rows) {
    cache.sky = sky = surface(columns, rows);
    sky.fillStyle = sky.createPattern(cloudTile(), 'repeat');
  }
  sky.clearRect(0, 0, columns, rows);
  function layer(speed, stretch, opacity) {
    const shiftX = (random() + t * speed) % 1;
    const shiftY = (random() + t * speed * .23) % 1;
    sky.save();
    sky.globalAlpha = opacity;
    sky.scale(columns / w, rows / h);
    // Wrap in the tile's own coordinate system so drift stays continuous
    // across its edges even after the layer is tilted and stretched.
    sky.translate(left, top);
    sky.scale(width / 512, width * stretch / 512);
    sky.rotate(-.24);
    sky.translate(512 * shiftX, 512 * shiftY);
    sky.fillRect(-1024, -1024, 3072, 3072);
    sky.restore();
  }
  layer(.009, .73, .8 * weather);
  layer(.016, 1.15, .9 * storm);
  layer(.028, .41, .48 * weather);
  // The photograph already has night lighting. Shade only the new clouds.
  if (darkness) {
    sky.save();
    sky.globalCompositeOperation = 'source-atop';
    sky.fillStyle = '#102037';
    sky.globalAlpha = .83 * darkness;
    sky.fillRect(0, 0, columns, rows);
    sky.restore();
  }
  ctx.globalAlpha = 1;
  ctx.drawImage(sky.canvas, 0, 0, w, h);
  const mist = ctx.createLinearGradient(0, 0, w * .23, h);
  mist.addColorStop(0, '#e3eef0');
  mist.addColorStop(1, '#546d83');
  ctx.globalAlpha = (.18 * weather + .13 * storm) * (1 - .75 * darkness);
  ctx.fillStyle = mist;
  ctx.fillRect(0, 0, w, h);
  if (weather > .4) rain(ctx, w, h, t, (weather - .4) / .6, seed);
}

// Photographic grain with a long bright tail. Keep some grain fixed across
// frames and flicker the rest to avoid an entirely new snowstorm at every tick.
let grain;
function monochrome(ctx, cache, frame, w, h, rect, t, seed, optical) {
  if (!grain) {
    const random = randomSequence(101);
    grain = Float32Array.from({length: 65536}, () => {
      const n = random();
      return n * n * n;
    });
  }
  const ratio = optical ? 1 : Math.min(1, 1280 / w, 1024 / h);
  const width = Math.max(1, Math.round(w * ratio));
  const height = Math.max(1, Math.round(h * ratio));
  let film = cache.film;
  if (!film || film.canvas.width !== width || film.canvas.height !== height) {
    cache.film = film = surface(width, height, true);
    cache.tones = new Uint8Array(width * height);
  }
  film.globalCompositeOperation = 'copy';
  film.drawImage(frame, ...rect, 0, 0, width, height);
  const photo = film.getImageData(0, 0, width, height);
  const data = photo.data, tones = cache.tones;
  const sparks = [];
  const phase = Math.imul(Math.floor(t * 12), 40503);
  for (let i = 0; i < tones.length; i++) {
    const j = i * 4;
    // Deep blues print dark while warm deck paint stays luminous.
    tones[i] = (data[j] * 6 + data[j + 1] + data[j + 2]) >> 3;
  }
  for (let y = 0; y < height; y++) {
    const start = y * width;
    const scan = y % 3 ? 1 : .91;
    const row = seed + Math.imul(y, 38557);
    for (let x = 0; x < width; x++) {
      const i = start + x, j = i * 4;
      const tone = tones[i];
      const rim = Math.abs(tone - tones[x > 1 ? i - 2 : i]) +
        Math.abs(tone - tones[y > 1 ? i - 2 * width : i]);
      const fleck = grain[(row + x) & 65535];
      const flicker = grain[(phase + i) & 65535];
      // Keep fine edges visible through the grain on a clear print.
      const ink = Math.max(2, tone * .96 - 24) + Math.min(164, rim * 1.14);
      const value = optical ?
        Math.max(8, tone*1.06 - 13) + Math.min(44, rim*.45) + 18*fleck + 6*flicker :
        scan * (ink * (.51 + 1.45 * fleck + .56 * flicker) + 27 * fleck + 11 * flicker);
      if (fleck > .995 && flicker > .84 && value > 295) sparks.push(x, y);
      data[j] = data[j + 1] = data[j + 2] = value;
      data[j + 3] = 255;
    }
  }
  film.putImageData(photo, 0, 0);
  ctx.drawImage(film.canvas, 0, 0, w, h);
  ctx.save();
  ctx.scale(w / width, h / height);
  ctx.fillStyle = '#ffffff95';
  for (let i = 0; i < sparks.length; i += 2) {
    ctx.fillRect(sparks[i] - 3, sparks[i + 1], 7, 1);
    ctx.fillRect(sparks[i], sparks[i + 1] - 1, 1, 3);
  }
  ctx.restore();
}

// Reduce the entire negative first. Zoom enlarges the surviving detail and
// panning never changes which parts of the original were averaged together.
function soften(cache, frame, fw, fh, detail) {
  const ratio = .04 + .96 * detail * detail;
  const width = Math.max(1, Math.round(fw * ratio));
  const height = Math.max(1, Math.round(fh * ratio));
  const small = cache.small ??= surface(width, height);
  if (small.canvas.width !== width) small.canvas.width = width;
  if (small.canvas.height !== height) small.canvas.height = height;
  small.globalCompositeOperation = 'copy';
  small.imageSmoothingQuality = 'high';
  small.drawImage(frame, 0, 0, width, height);
  return small.canvas;
}

// Shift a single grain tile at film cadence. The broader streaks drift on
// their own clock so their positions remain continuous between grain changes.
function staticLayer(ctx, cache, w, h, t, seed, interference, darkness, bands = true) {
  if (!interference && !darkness) return;
  const size = 256;
  if (!cache.snow) {
    const tile = surface(size, size);
    const image = tile.createImageData(size, size);
    const random = randomSequence(723);
    for (let i = 0; i < image.data.length; i += 4) {
      const value = 255 * random();
      image.data[i] = image.data[i + 1] = image.data[i + 2] = value;
      image.data[i + 3] = 255;
    }
    tile.putImageData(image, 0, 0);
    cache.snow = ctx.createPattern(tile.canvas, 'repeat');
  }
  const shift = randomSequence(seed ^ Math.imul(Math.floor(t * 14), 40503));
  const dx = Math.floor(size * shift()), dy = Math.floor(size * shift());
  ctx.save();
  ctx.translate(-dx, -dy);
  ctx.fillStyle = cache.snow;
  ctx.globalAlpha = .055 * darkness + .52 * interference;
  ctx.fillRect(dx, dy, w, h);
  const random = randomSequence(seed);
  for (let i = 0; bands && i < 12 * interference; i++) {
    const y = (random() + t * (.035 + .06 * random())) % 1;
    const height = 1 + Math.floor(h * interference * .06 * random() ** 3);
    ctx.globalAlpha = interference * (.3 + .65 * random());
    ctx.fillRect(dx, dy + Math.floor(y * (h + height)) - height, w, height);
  }
  ctx.restore();
}

// A warm edge bloom with a narrow streak and two dim reflections along
// the line through the center. The source drifts without changing sides.
function glare(ctx, w, h, t, seed, strength, mono) {
  const random = randomSequence(seed);
  const phase = t * .056 + random() * Math.PI * 2;
  const side = random() < .5 ? -1 : 1;
  const x = w * (.5 + side * (.365 + .066 * Math.sin(phase)));
  const y = h * (.26 + .122 * Math.cos(phase * .81));
  const size = Math.min(w, h);
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  function glow(cx, cy, radius, opacity, stops) {
    const light = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
    for (const [offset, color] of stops) {
      light.addColorStop(offset, mono ? '#ffffff' + color.slice(7) : color);
    }
    ctx.fillStyle = light;
    ctx.globalAlpha = opacity * strength;
    ctx.fillRect(cx-radius, cy-radius, 2*radius, 2*radius);
  }
  glow(x, y, .64 * Math.hypot(w, h), .94, [
    [0,'#fffffaff'], [.06,'#fff9dfee'], [.23,'#ffdfb498'], [.54,'#ffab7839'], [1,'#ef725400']
  ]);
  for (const [distance, radius, color] of [[1.39,.038,'#ffe2bb'], [1.86,.105,'#8bdfea']]) {
    glow(x + (.5*w-x)*distance, y + (.5*h-y)*distance, radius*size, .18, [
      [0,color+'63'], [.75,color+'29'], [.88,color+'93'], [1,color+'00']
    ]);
  }
  ctx.translate(x, y);
  ctx.rotate(side * .086);
  ctx.scale(1, .024);
  glow(0, 0, w * .59, .75, [[0,'#fffffaff'], [.21,'#fff3caca'], [1,'#ffc89600']]);
  ctx.restore();
}

// Displace short strips of the freshly painted photograph. Each strip
// stays on its own row, so no previous frame or extra full-size copy is needed.
function breakup(ctx, w, h, t, seed, strength, mono) {
  const random = randomSequence(seed);
  ctx.save();
  for (let i = 0; i < 5; i++) {
    const phase = t * (.54 + .42 * random()) + random() * Math.PI * 2;
    const x = w * (.075 + .38 * random());
    const y = h * (.082 + .19*i + .04*random() + .013*Math.sin(phase));
    const width = w * (.23 + .21 * random());
    const height = Math.max(1, h * (.005 + .012 * random()));
    const shift = w * (.022 + .044 * random()) * (i%2 ? -1 : 1);
    const intensity = strength * (.69 + .23 * Math.cos(phase));
    ctx.globalAlpha = intensity;
    ctx.drawImage(ctx.canvas, x, y, width, height, x+shift, y, width, height);
    const line = Math.max(1, h / 600);
    ctx.fillStyle = mono ? '#171717' : '#061526';
    ctx.fillRect(x-shift, y+height, width*.83, line*2);
    ctx.fillStyle = mono ? '#eeeeee' : '#c9f5ff';
    ctx.globalAlpha = intensity * .74;
    ctx.fillRect(x+shift, y-line, width*.35, line);
    ctx.fillRect(x+shift+width*.43, y-line, width*.12, line);
    ctx.fillRect(x+width*.62, y+height+line*3, width*.46, line);
  }
  ctx.restore();
}

/** Paint a complete frame. x and y translate the photo in viewport fractions.
 * All animation is derived from the supplied time, including after a seek. */
export function paintLens(ctx, frame, {
  mode = 'EO', t = 0, weather = 0, zoom = 1, x = 0, y = 0, seed = 0,
  detail = 1, interference = 0, darkness = 0, disruption, optical = false
} = {}) {
  mode = renderMode(mode);
  const {width: w, height: h} = ctx.canvas;
  const fw = frame.videoWidth || frame.width, fh = frame.videoHeight || frame.height;
  if (!w || !h || !fw || !fh) return;
  let cache = views.get(ctx);
  if (!cache) views.set(ctx, cache = {});
  // The optical render is already screen-shaped. Place the atmospheric
  // layers on the original 4:3 negative, just as in a softened exposure.
  const baseWidth = optical ? 4 : fw, baseHeight = optical ? 3 : fh;
  const fit = Math.max(w / baseWidth, h / baseHeight);
  const scale = fit * Math.min(6, Math.max(1, zoom));
  const width = baseWidth * scale, height = baseHeight * scale;
  const left = Math.min(0, Math.max(w - width, (w - width) / 2 + w * x));
  const top = Math.min(0, Math.max(h - height, (h - height) / 2 + h * y));
  darkness = mode === 'SAR' ? 0 : unit(darkness);
  const source = !optical && detail < .965 ? soften(cache, frame, fw, fh, unit(detail)) : frame;
  const sx = (source.videoWidth || source.width) / width;
  const sy = (source.videoHeight || source.height) / height;
  const rect = optical ? [0, 0, fw, fh] :
    [-left * sx, -top * sy, w * sx, h * sy];
  ctx.save();
  ctx.resetTransform();
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  ctx.imageSmoothingEnabled = true;
  if (mode === 'SAR') {
    monochrome(ctx, cache, source, w, h, rect, t, seed, optical);
  } else {
    ctx.globalCompositeOperation = 'copy';
    ctx.drawImage(source, ...rect, 0, 0, w, h);
    ctx.globalCompositeOperation = 'source-over';
    atmosphere(ctx, cache, w, h, t, unit(weather), seed, left, top, width, darkness);
    ctx.globalAlpha = 1;
  }
  const amount = unit(interference);
  if (amount && disruption === 'glare') {
    glare(ctx, w, h, t, seed, amount, mode === 'SAR');
    staticLayer(ctx, cache, w, h, t, seed, .06*amount, darkness, false);
  } else if (amount && disruption === 'breakup') {
    breakup(ctx, w, h, t, seed, amount*(2-amount), mode === 'SAR');
    staticLayer(ctx, cache, w, h, t, seed, .58*amount, darkness, false);
  } else {
    staticLayer(ctx, cache, w, h, t, seed, amount, darkness);
  }
  ctx.restore();
}
