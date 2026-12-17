// Shared between the foreground land and the horizon. Keep street
// directions identical to the ones in cityGrid in city-build.js.
export const LATTICE_GLSL = /* glsl */`
float hLat(vec2 ij) { return mod(ij.x * ij.x * 3. + ij.y * ij.y * 5. + ij.x * ij.y * 7. + ij.x * 11. + ij.y * 13., 97.) / 97.; }
float hLatNoise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hLat(i), hLat(i + vec2(1., 0.)), f.x), mix(hLat(i + vec2(0., 1.)), hLat(i + 1.), f.x), f.y);
}`;

export const STREET_GLSL=/* glsl */`
vec3 smallLots(vec2 g, float edge, float artery, float hash, float fold, float px, vec3 foliage) {
  vec2 size=mix(vec2(15.,11.5),vec2(21.,19.),hash);
  vec2 cell=g/size;
  cell.x+=floor(cell.y*.5)*.37;
  vec2 tile=mod(floor(cell),251.);
  float tin=hLat(tile), wear=hLat(tile.yx+vec2(117.,61.));
  vec2 e=(.5-abs(fract(cell)-.5))*size;
  float house=mix(.69,smoothstep(.2,1.65+px*.32,min(e.x,e.y)),1.-smoothstep(1.3,13.,px));
  vec3 sheet=mix(vec3(.106,.092,.086),vec3(.353,.331,.305),tin);
  sheet=mix(sheet,vec3(.198,.066,.045),step(.83,wear));
  sheet=mix(sheet,vec3(.073,.136,.181),step(.94,tin));
  sheet*=mix(.77,1.04,step(.51,fract(cell.y)));
  vec3 block=mix(vec3(.107,.099,.089),sheet,house);
  float trees=smoothstep(.60,.85,.65*wear+.35*fold);
  block=mix(block,foliage,.89*trees);
  float span=min(3.5,px*.5);
  float road=1.-smoothstep(2.9-span,4.9+span,min(edge,.45*artery));
  return mix(block,vec3(.136,.132,.125),road);
}
`;
