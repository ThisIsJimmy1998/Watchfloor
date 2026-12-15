import * as THREE from 'three';

// West, south, width and height in degrees. Pack Hawaii above the western
// Pacific in one texture so no pixels are spent on the intervening ocean.
const pacific = [106, 4, 42, 24];
const hawaii = [-161, 18, 7, 5];
const width = pacific[2], height = pacific[3] + hawaii[3];
const scale = 72;

export function coastTexture(rings = globalThis.CA_GEO?.land50) {
  if (!rings?.length) return null;
  const canvas = document.createElement('canvas');
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext('2d', {alpha: false});
  if (!ctx) return null;

  function draw([west, south, w, h], offset) {
    ctx.save();
    ctx.setTransform(scale, 0, 0, -scale, -west * scale, (height + south - offset) * scale);
    ctx.beginPath();
    ctx.rect(west, south, w, h);
    ctx.clip();
    ctx.beginPath();
    for (const ring of rings) {
      ctx.moveTo(...ring[0]);
      for (let i = 1; i < ring.length; i++) ctx.lineTo(...ring[i]);
      ctx.closePath();
    }
    // Red records land. Green confines corrections to a narrow band along
    // actual shores. Clip the complete paths so tile edges never become coasts.
    ctx.lineJoin = 'round';
    ctx.lineWidth = .32;
    ctx.strokeStyle = '#00ff00';
    ctx.stroke();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = '#ff0000';
    ctx.fill();
    ctx.restore();
  }
  draw(pacific, 0);
  draw(hawaii, pacific[3]);
  return new THREE.CanvasTexture(canvas);
}

// Read the shoreline at screen resolution, but feather its influence using
// the wider mip level. The original imagery survives in unmapped areas.
export const coastShader = `
uniform sampler2D coastMap;
vec3 regionalCoast(vec2 uv, float pixel) {
  vec2 ll = uv * vec2(360.,180.) - vec2(180.,90.);
  bool islands = ll.x < 0.;
  vec4 tile = islands ? vec4(${hawaii.join(',')}) : vec4(${pacific.join(',')});
  vec2 xy = ll - tile.xy;
  vec2 inset = min(xy, tile.zw - xy);
  float fade = smoothstep(0., .65, min(inset.x, inset.y));
  if (fade <= 0.) return vec3(0.);
  if (islands) xy.y += ${pacific[3]}.;
  vec2 st = xy / vec2(${width}., ${height}.);
  vec2 band = textureLod(coastMap, st, 3.).rg;
  float footprint = max(pixel * ${scale}., .001);
  float land = textureLod(coastMap, st, max(0., log2(footprint))).r;
  float aa = clamp(footprint * .55, .08, .5);
  float cover = mix(smoothstep(.5-aa, .5+aa, land), land, smoothstep(.5, 1., footprint));
  return vec3(cover, fade * smoothstep(.02, .98, band.g), band.r);
}`;
