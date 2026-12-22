// What lies under the water, and what the water over it does to its light: the optical colour of the sea in
// target-water.js. Three parts, in the order the shader uses them:
//   bedPars    the bed's own noise, combed along a slope
//   reefEdge   wanders the chart under a reef, so its zones meet along ragged fingers and not along a contour
//   bedColour  the bed (coral, pavement, sand, mud) seen through its depth of water, leaving `column`
// All of it runs for the optical sensor alone. Radar and infrared read the chart as it stands.
export const bedPars = /* glsl */`
// The bed's texture drawn out along \`way\` (a slope in metres a metre; no slope, no combing): spurs of coral and
// grooves of sand run straight down a reef front, and rubble is strewn in the same direction across the flat.
float wfCombed(vec2 p, vec2 way, float cell) {
  float s = 0.;
  for (int i = -2; i <= 2; i++) s += wfGrain((p + way * cell * 1.2 * float(i)) / cell).g;
  return clamp(.5 + (s * .2 - .5) * 1.9, 0., 1.);
}
`;

// Expects chart, bed, wp, wfPixel, shore, reef. Leaves `downhill` (unit vector toward deeper water, or zero), `steep`
// and, for the optical sensor, the wandered chart and bed.
export const reefEdge = lay => /* glsl */`
  vec2 downhill = vec2(0.);
  float steep = 0.;                                     // how sharply a reef falls away here: 1 on a fore-reef, 0 on a level flat
  if (bed.g > .02 && bed.g * (90. - chart.g) > .5) {
    // the way down, from the chart as it is drawn: the rate of change of depth across the pixel, turned into metres
    vec2 ax = dFdx(wp), ay = dFdy(wp);
    float det = ax.x * ay.y - ax.y * ay.x, gx = dFdx(log(chart.g + .2)), gy = dFdy(log(chart.g + .2));
    vec2 rise = vec2(gx * ay.y - gy * ax.y, gy * ax.x - gx * ay.x) / (abs(det) < 1e-9 ? 1e-9 : det);
    float fall = length(rise);
    downhill = rise / max(fall, 2e-4); steep = smoothstep(.005, .016, fall);
  }
  if (wfSensor < .5 && bed.g > .02 && bed.g * (90. - chart.g) > .5) {
    vec4 far_ = wfGrain(wp / 71. + 5.1), near_ = wfGrain(wp / 19. + 2.7), tip_ = wfGrain(wp / 6.1);
    vec2 wander = (far_.rg - .5) * 74. + (near_.ba - .5) * 25. + (tip_.rg - .5) * 8.;
    // (never near dry land: the ground and the water must agree where the shore is)
    vec2 at = wp + wander * smoothstep(14., 110., chart.r) * smoothstep(.02, .4, bed.g);
    float shoreHere = chart.r, windHere = chart.b, swellHere = chart.a;
    ${lay('at')}
    chart.r = shoreHere; chart.b = windHere; chart.a = swellHere;
  }
`;

export const bedColour = /* glsl */`
  // ---- the bed. Coral sand is nearly white; the bed of a mainland harbour is grey-brown mud.
  float inner = wfIsland < .5 && wfEstuary < .5 && charted > .01 ? max(0., charted - bed.a) : 0.;
  vec2 rockXY = wp + (lump.rb - .5) * 16. + (broad.ga - .5) * 37.;
  vec4 fine = wfGrain((seaXY + .9 * drift) / 4.3), rubble = wfGrain(wp / 1.3 + 2.);
  // (over deep water no bed is seen, and most of the sea is deep: leave its noise unread there)
  vec4 head = vec4(.5), turf = vec4(.5), gravel = vec4(.5), plain = vec4(.5);
  if (depth < 60.) {
    head = wfGrain(rockXY / 13. + 11.); gravel = wfGrain(rockXY / 3.1);
    turf = wfGrain((rockXY + (head.ba - .5) * 15.) / 27. + 4.); plain = wfGrain((wp + 60. * (broad.rg - .5)) / 390. + 6.4);
  }
  // streaks of sand and rubble down the slope, at two breadths
  float combA = lump.g, combB = turf.b;
  if (reef > .1 && depth < 16. && inner < .35) { combA = wfCombed(wp + 3. * head.rg, downhill, 7.); combB = wfCombed(wp + 7. * turf.rg, downhill, 21.); }
  float comb = .55 * combA + .45 * combB;
  vec3 coralSand = vec3(.46, .445, .37) * (.84 + .3 * lump.r) * (.93 + .14 * fine.b);
  vec3 mud = vec3(.23, .215, .16) * (.86 + .28 * lump.r);
  vec3 sand = mix(mud, coralSand, reef);
  // (finer, greyer and darker on the lagoon floor, where little of it is ever stirred)
  sand *= 1. - .5 * smoothstep(.6, 1., inner) * smoothstep(5., 12., depth);
  // Living coral: dark olive and brown, knolls from a few metres to a few tens across.
  vec3 coral = mix(vec3(.052, .068, .044), vec3(.135, .125, .078), .5 * turf.g + .5 * gravel.a) * (.75 + .5 * rubble.g);
  float knoll = .3 * head.r + .22 * fine.g + .24 * turf.r + .24 * gravel.b;
  // how much of the bed coral covers: most of a fore-reef, patches of an unsheltered shelf, scattered heads on an apron,
  // thick again where the back of the flat breaks up into the sand
  float front = reef * (1. - smoothstep(.01, .08, inner));
  float patchy = smoothstep(.36, .68, .5 * plain.g + .3 * broad.b + .2 * turf.a);
  float cover = mix(.07 + .55 * smoothstep(.15, .03, inner) + .1 * patchy, .3 + .42 * patchy, front);
  // (knots of reef standing up from the lagoon floor are coral all over, with a skirt of clean sand)
  float knot = smoothstep(.6, .95, inner) * (1. - smoothstep(3., 9.5, depth));
  cover = mix(cover, .42, knot);
  // the wider the pixel the more of each head's edge it holds, until only the share of the bed covered is left
  float blurred = .16 + .16 * front + .5 * smoothstep(3., 22., wfPixel);
  float heads = reef * smoothstep(1. - cover - blurred, 1. - cover + blurred, .5 + (knoll - .5) * 2.6 + .4 * (comb - .5) * front);
  float grass = smoothstep(.56, .74, .65 * wfGrain(wp / 95. + 5.).g + .35 * lump.b) * smoothstep(1.2, 3., depth) * (1. - reef) * .5;
  vec3 floorTint = mix(sand, coral, heads * mix(.62, .66, front));
  floorTint = mix(floorTint, vec3(.085, .1, .055), grass);
  // spurs of coral stand up between grooves of sand on the way down the front
  floorTint *= 1. + front * smoothstep(1., 3., depth) * (comb - .5) * 1.1;
  // The flat itself: pavement and rubble in wading depth, brown and olive with algae, streaked with sand from the crest
  // inward; pinkish grey and barest where the surf scours it.
  float flat_ = reef * (1. - smoothstep(.98, 1.32, depth + .5 * (comb - .5) + .35 * (knoll - .5))) * (1. - smoothstep(.06, .16, inner));
  float algal = smoothstep(.3, .7, .3 * turf.r + .2 * gravel.b + .3 * combB + .2 * plain.b);
  vec3 pavement = mix(vec3(.265, .25, .195), vec3(.115, .125, .085), algal) * (.72 + .28 * rubble.g + .28 * gravel.r);
  pavement = mix(pavement, vec3(.4, .385, .31), smoothstep(.55, .85, .6 * combA + .4 * plain.r) * .55);
  // Close in, the pavement is knobs and small heads of coral with pools and cracks of shadow between them.
  float knobs = smoothstep(.34, .66, .42 * gravel.r + .33 * rubble.g + .25 * fine.r), near = 1. - smoothstep(.3, 1.6, wfPixel);
  pavement *= mix(1., .5 + .95 * knobs, near);
  pavement = mix(pavement, vec3(.05, .062, .05), near * .5 * smoothstep(.62, .8, .5 * gravel.a + .3 * rubble.b + .2 * head.b));
  floorTint = mix(floorTint, pavement, flat_);

  // ---- the water. Red dies in the first few metres, green carries, blue carries furthest: down to the bed and back up.
  float wisps = .55 + .9 * wfGrain(wp / 140. + lump.rg * .6).r;
  float murk = (1. - reef) * (.085 + .25 * (1. - expSwell)) * (1. - smoothstep(0., 700., shore)) * coastal;       // harbour and inshore water is never clear
  murk *= 1. - .86 * clearBay;
  float silt = clamp(turbid * wisps + murk, 0., 1.);
  vec3 clarity = vec3(.33, .064, .04) + silt * vec3(.5, .55, .7);
  // Milky fines from coral sand; grey-green harbour murk; over a reef the light the bed scatters back up greens the water.
  float clearReef = reef * (1. - silt);
  vec3 body = mix(mix(wfDeep, vec3(.2, .23, .16), murk * .35), vec3(.4, .5, .44), clamp(turbid * wisps, 0., 1.));
  body = mix(body, vec3(.004, .056, .105), clearReef * (1. - smoothstep(14., 45., depth)) * .75);
  if (wfEstuary > .5) {
    // Fine sediment from an inland river absorbs blue light: the chart's plume carries its meanders and its fan.
    float load = smoothstep(.025, .51, turbid * (.73 + .27 * wisps));
    // The river has only a short fetch: the breakers of the open strand die out upriver.
    foam *= 1. - .984 * load * (1. - smoothstep(.08, .62, expSwell));
    vec3 clay = mix(vec3(.046, .07, .064), vec3(.105, .068, .054), smoothstep(.38, .83, .65 * broad.r + .35 * plain.a));
    if (wfEstuary > 1.5) clay = mix(vec3(.079, .188, .168), vec3(.253, .357, .288), .54 * broad.g + .46 * plain.b);
    body = mix(body, clay * (.69 + .39 * wisps), load);
    floorTint = mix(floorTint, vec3(.108, .078, .042) * (.82 + .27 * turf.b), load);
  }
  vec3 column = body + (floorTint - body) * exp(-2.05 * clarity * depth);
  // Sun focused by the ripples plays over a shallow bed: seen close, averaged away in a wide picture.
  float focus = 1. - smoothstep(.12, 1.2, wfPixel), shafts = 1. - smoothstep(.5, 6.7, depth);
  float waveLens = smoothstep(.63, .95, .58 * gravel.a + .24 * fine.g + .18 * crest);
  float ray = 1. - smoothstep(.018, .125, abs(.41 * rubble.g + .29 * gravel.a + .3 * lace - .48));
  column *= 1. + (waveLens * .29 + (ray - .25) * .16) * shafts * focus * (1. - silt);
  // The tideline shadows the foot of an exposed wall or stone beach.
  float wall = 1. - smoothstep(0., 3.8 + 3.2 * lump.r, abs(shore));
  column *= 1. - .48 * wall * (1. - surfable * .75);
  // Knee-deep tidal flats in a clear tropical bay keep a little of the yellow of their sand.
  float tidalFlat = clearBay * (1. - smoothstep(.45, 2.5, depth)) * (1. - grass);
  column *= vec3(1. + .19 * tidalFlat, 1. + .12 * tidalFlat, 1. - .21 * tidalFlat);
  // Broken water carries air down with it: milky green for some way behind a breaker.
  column = mix(column, vec3(.3, .42, .4), clamp(foam * 1.3, 0., 1.) * .35);
  // Wide, faint differences of tone from place to place on the open sea.
  column *= .93 + .1 * gust + .05 * broad.b;
`;
