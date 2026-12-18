import {sunElevation} from './geo.js';
import {districtGlow} from './coastal-lighting.js';

// A few long clearings and the terraced edges of the farmland carry the
// coast into the surrounding upland. Use the ground shader's existing
// tiles and colour pass. These are part of the land, not a second skin.
const clearing = /* glsl */ `
  if (wfSensor < .5) {
    vec2 town = bayLocal;
    vec3 woodland = col;
    // Work fields along the landward transition into the regional map.
    float band = min(4540. - town.x, min(5410. - town.y, town.y + 6040.));
    vec4 slope = wfGrain(town / 706. + 17.);
    float mass = .44 * slope.b + .31 * n4.r + .14 * n3.x + .11 * n2.g;
    float edge = 1. - smoothstep(121., 1590., band + 1420. * (mass - .49));
    float high = smoothstep(8., 108., wfWorld.y);
    float meadow = smoothstep(.52, .72, mass - .06 * high);
    float soil = smoothstep(.51, .86, .62 * slope.g + .38 * n4.a);
    vec3 clearing = mix(vec3(.095,.136,.064),vec3(.251,.216,.128), soil);
    clearing *= .69 + .32 * n2.b + .3 * n3.g;
    col *= vec3(.9, .97, 1.03) + .25 * (n4.z - .5);
    col = mix(col, clearing, meadow * .76);
    vec2 plotXY = mat2(.95, .31, -.31, .95) * town + (n4.xy - .5) * 121. + (n3.zw - .5) * 8.2;
    vec2 fieldAt = plotXY / vec2(181.,113.);
    vec4 crop = texture2D(wfGrainMap, (floor(fieldAt) + .5) / 256.);
    vec2 paddies = 1. - abs(fract(fieldAt) * 2. - 1.);
    float seam = 1. - smoothstep(.01, .032 + min(.25, wfPixel / 73.), min(paddies.x, paddies.y));
    vec3 colour = mix(vec3(.073,.115,.06), vec3(.285,.23,.14), crop.x);
    colour = mix(colour, vec3(.056,.104,.043), smoothstep(.6, .81, crop.g));
    colour *= .77 + .27 * n2.b + .16 * n4.r + .18 * crop.z;
    float planted = smoothstep(.34, .68, .43 * slope.x + .38 * n4.b + .19 * crop.y);
    col = mix(col, colour, edge * planted * (1. - .69 * high) * (1. - .77 * seam));
    // Finish the last plots under trees on the same scrub material
    // used by the regional sheet. High spurs continue across the join.
    float grove = smoothstep(0., 740. + 480. * (mass - .5), band);
    col = mix(woodland, col, max(grove, high));
    // Pale soil, service yards and cinders show through the low-rise
    // districts. Broken ground follows the flood plain on both banks.
    vec2 inside = vec2((town.x + 40.) / 1580., (town.y + 2370.) / 1850.);
    float civic = smoothstep(.91, 1.42, 2. - length(inside) + .6 * (mass - .5));
    float paving = smoothstep(.31, .69, .29 * n3.y + .38 * n4.a + .33 * slope.z);
    vec3 gravel = vec3(.201,.167,.136) * (.54 + .44 * n3.y + .48 * n2.z);
    col = mix(col, gravel, civic * (1. - high) * (.22 + .65 * paving));
    // The shore sand gives way to dark mud under the mangroves and
    // concrete wash at the inner quay. Keep the open coves brighter.
    float bank = smoothstep(-1920., -1670., town.x) * (1. - smoothstep(-1260.,-1068.,town.y));
    float wall = smoothstep(-630., -260., town.x) * (1. - smoothstep(501., 866., town.y));
    float cove = max(bank,wall);
    shoreV.x *= 1. - cove * (.57 + .29 * n2.x);
    col = mix(col, vec3(.105,.128,.068) * (.65 + .74 * n2.z), cove * smoothstep(.25, .69, wfCoast.x));
  }
`;

// Across the bay, brown hill farms give way to darker tree belts,
// bare shoulder gravel and pale new concrete. The warehouses have left
// broad, differently weathered slabs on the older part of the quay.
const foothills = /* glsl */ `
  if (wfSensor < .5) {
    vec2 p = bayLocal;
    vec3 margin = col;
    vec4 pocket = wfGrain(p / 407. + 14.);
    float high = smoothstep(13., 113., wfWorld.y);
    float slope = smoothstep(.04, .27, 1. - wfUp.y);
    float fold = .34 * pocket.g + .35 * n4.x + .22 * n3.y + .09 * n2.z;
    float verge = smoothstep(.4, .63, fold + .14 * high - .08 * slope);
    vec3 pasture = mix(vec3(.116,.131,.069), vec3(.291,.19,.102), .48 * pocket.x + .52 * n4.b);
    float topsoil = smoothstep(.51, .8, .39 * n3.r + .48 * n4.b + .13 * n2.r);
    pasture = mix(pasture, vec3(.185,.131,.089), topsoil);
    pasture *= .55 + .39 * n2.z + .33 * n4.w + .23 * n1.g;
    vec3 forest = col * vec3(.56,.74,.74) * (.64 + .71 * n4.z);
    forest *= vec3(1.) + (n2.z - .49) * vec3(.64,.48,.45);
    col = mix(forest, pasture, verge);
    // Contour lines in the steeper exposed faces behind the works.
    float quarry = slope * smoothstep(.36, .74, .37 * n4.r + .32 * pocket.r + .31 * n3.g);
    float layer = fract(.119 * wfWorld.y + .53 * n3.b + .18 * n2.r);
    vec3 shale = vec3(.235,.167,.118) * (.61 + .43 * n2.g + .28 * n3.a);
    shale *= 1. - .34 * (1. - smoothstep(.03, .24, layer)) * (1. - smoothstep(2., 7., wfPixel));
    col = mix(col, shale, quarry);
    // Bleach some of the clearing behind the strip of workshops.
    vec2 edgeD = max(vec2(0.), abs(p + vec2(865., 5.)) - vec2(604.,266.));
    float yard = 1. - smoothstep(44., 286., length(edgeD) + (n3.r - .5) * 76.);
    col = mix(col, vec3(.249,.199,.145) * (.57 + .53 * n3.g + .41 * n2.r), yard * (.45 + .47 * n4.g));
    float distanceIn = min(p.x + 2250., 2100. - abs(p.y));
    float extent = smoothstep(32., 370., distanceIn + 327. * (n4.b - .5));
    col = mix(margin * vec3(1.02,.97,1.05), col, extent);
    shoreV.x *= mix(.55, .96, smoothstep(.34, .66, .46 * pocket.g + .54 * n3.w));
  }
`;

const dockside = /* glsl */ `
  if (wfSensor < .5) {
    vec2 p = bayLocal;
    vec2 slabs = (p + vec2(32., 81.)) / vec2(43., 58.);
    vec4 dry = texture2D(wfGrainMap, (floor(slabs) + .5) / 256.);
    float age = smoothstep(.26, .68, .38 * n3.b + .37 * n4.r + .25 * dry.x);
    float mineral = .45 * n2.w + .24 * n1.z + .31 * n3.a;
    col *= mix(vec3(1., .98, .96), vec3(.64,.52,.49), age);
    col *= (.68 + .63 * mineral) * (.81 + .33 * dry.y);
    float wet = 1. - smoothstep(.13,.41, .58 * n3.b + .42 * n2.g);
    float exposed = max(smoothstep(-171., -65., p.x), 1. - smoothstep(-368.,-226., p.y));
    col = mix(col, vec3(.071,.068,.067) * (.71 + .51 * n2.y), .62 * wet * exposed);
  }
`;

export function bayCover(material, district = 'valley') {
  const finish = district === 'west' ? foothills : district === 'dock' ? dockside : clearing;
  const base = material.onBeforeCompile;
  material.customProgramCacheKey = () => 'wf-subic-' + district;
  material.onBeforeCompile = shader => {
    base(shader);
    shader.vertexShader = 'varying vec2 bayLocal;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\n bayLocal = position.xz;');
    shader.fragmentShader = 'varying vec2 bayLocal;\n' +
      shader.fragmentShader.replace('/*wf-world-country*/', finish);
  };
}

export function bayLighting(group, place, world, lights, lightMesh, y = 3.02) {
  const night = {value: 0}, lighting = lightMesh({...lights,pools:[]}, night);
  const spill = districtGlow(group,lights,night,y);
  const bulbs = lighting.getObjectByName('country lights');
  bulbs.geometry.addEventListener('dispose', () => spill.dispose());
  lighting.position.y = y;
  group.add(lighting);
  const epoch = world?.epoch ? Date.parse(world.epoch) : null;
  const before = group.userData.animate;
  group.userData.animate = (t, observed) => {
    before(t, observed);
    const sun = epoch == null ? 30 : sunElevation(place.lat, place.lon, epoch + t * 1000);
    const k = Math.max(0, Math.min(1, (3 - sun) / 9));
    night.value = k * k * (3 - 2 * k);
    spill.prepare();
    lighting.visible = night.value > 0;
  };
  group.userData.animate(0);
}
