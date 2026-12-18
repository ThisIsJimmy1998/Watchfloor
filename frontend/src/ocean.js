import * as THREE from 'three';
import {daylightGLSL} from './night-light.js';

// A repeatable field of independent samples. Hardware mip filtering removes
// subpixel detail in the wind ripples and distant banks of clouds.
function noiseTexture() {
  const data = new Uint8Array(256 * 256);
  let seed = 91573;
  for (let i = 0; i < data.length; ++i) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    data[i] = seed >>> 24;
  }
  const map = new THREE.DataTexture(data, 256, 256, THREE.RedFormat);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.magFilter = THREE.LinearFilter;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  return map;
}

// The horizon and sun share the same radiance model in the sky and sea.
const atmosphere = `
uniform vec3 sun;
uniform sampler2D noiseMap;
uniform float t, weather;
uniform int climate;
const int CLEAR=1, OVERCAST=2;
float grain(vec2 p){ return texture2D(noiseMap,(p+.5)/256.).r; }
float smoothGrain(vec2 p){
  vec2 f=fract(p);
  return grain(floor(p)+f*f*(3.-2.*f));
}
float day(){ return ${daylightGLSL('sun.y')}; }
float dusk(){ return smoothstep(-.21,-.025,sun.y)*(1.-smoothstep(.018,.34,sun.y)); }
vec3 directColor(){
  return mix(vec3(1.,.21,.024),vec3(1.,.94,.8),smoothstep(.01,.33,sun.y));
}
vec3 sky(vec3 ray){
  float h=max(0.,ray.y);
  float g=clamp(dot(ray,sun),0.,1.);
  if(climate==OVERCAST){
    // A low opening in the cloud deck also lights the grazing wave faces.
    vec3 light=mix(vec3(.112,.154,.212),vec3(.85,.94,1.02),exp(-h*11.));
    return light+vec3(.76,.72,.66)*pow(g,5.)*(.36+exp(-h*7.));
  }
  if(climate==CLEAR){
    vec3 light=mix(vec3(.032,.148,.376),vec3(.53,.686,.856),exp(-h*9.6));
    return light+vec3(1.,.96,.84)*(.19*pow(g,9.)+.85*pow(g,220.)+2.6*pow(g,2000.));
  }
  vec3 zenith=mix(vec3(.001,.004,.017),vec3(.014,.095,.32),day());
  vec3 haze=mix(vec3(.019,.036,.076),vec3(.52,.72,.91),day());
  // Low sunlight warms the horizon first. Keep the upper sky cool and
  // carry a narrow band of pink into the shadow opposite the sun.
  vec3 amber=mix(vec3(.26,.175,.175),vec3(1.32,.39,.098),pow(g,4.));
  vec3 light=mix(zenith,haze,exp(-h*6.8));
  vec3 sunset=mix(vec3(.042,.079,.166),amber,exp(-h*9.));
  sunset+=vec3(.105,.029,.02)*h*18.*exp(-h*9.);
  light=mix(light,sunset,dusk());
  light+=directColor()*smoothstep(-.16,.1,sun.y)
    *(.23*pow(g,10.)+.82*pow(g,180.)+2.3*pow(g,2200.));
  return light;
}
vec3 seaBody(){
  if(climate==CLEAR) return vec3(.012,.049,.094);
  if(climate==OVERCAST) return vec3(.022,.046,.067);
  return mix(vec3(.001,.009,.022),vec3(.008,.041,.072),day());
}
// Both the finite wave mesh and the background approach the same distant
// water color. The edge of the grid is never the geometric horizon.
vec3 seaHaze(vec3 ray){
  vec3 horizon=sky(normalize(vec3(ray.x,.04,ray.z)));
  float veil=climate==OVERCAST?.39:climate==CLEAR?.225:.2;
  // Long bands of wind remain just visible on a tall screen, where
  // the final few degrees of sea can occupy dozens of pixels.
  vec2 bands=ray.xz*(93.-405.*ray.y)+vec2(.003,.014)*t;
  float surface=(grain(bands)-.5)*smoothstep(.002,.048,-ray.y);
  return mix(seaBody(),horizon,veil+.19*exp(55.*min(0.,ray.y)))*(1.+.26*surface);
}
`;
const skyFragment = atmosphere + `
varying vec3 direction;
const mat2 turn=mat2(1.64,1.23,-1.23,1.64);
float cumulus(vec2 p){
  float v=.48*smoothGrain(p);
  p=turn*p; v+=.26*smoothGrain(p);
  p=turn*p; v+=.14*smoothGrain(p);
  p=turn*p; v+=.075*grain(p);
  p=turn*p; v+=.045*grain(p);
  return v;
}
vec3 stormClouds(vec3 ray,vec3 light,float g){
  vec2 wind=vec2(.019,.005)*t;
  vec2 uv=ray.xz/(ray.y+.105);
  // Thin streaks above a ragged lower deck. Slightly different speeds
  // let the brighter layer show through shifting gaps in the clouds.
  vec2 high=uv*vec2(.67,2.6)+wind*1.4;
  float veil=.64*smoothGrain(high)+.36*grain(turn*high);
  vec3 silver=vec3(1.19,1.25,1.32)+vec3(.67,.58,.46)*g*g;
  light=mix(light,silver,smoothstep(.38,.84,veil)*.65*smoothstep(.0,.046,ray.y));
  vec2 p=uv*vec2(1.47,2.3)+wind+vec2(31.,14.);
  float density=cumulus(p);
  float opening=smoothstep(.005,.14,ray.y);
  float cover=smoothstep(.435,.785,density+.275*opening);
  vec2 q=p+.32*(sun.xz-ray.xz*sun.y);
  float shade=.65*smoothGrain(q)+.35*smoothGrain(turn*q);
  vec3 base=mix(vec3(.28,.343,.41),vec3(.061,.086,.122),
                smoothstep(.28,.76,.57*density+.43*shade));
  float rim=(1.-cover)*(.36+.6*g*g)+.24*max(0.,density-shade);
  return mix(light,base+silver*rim,cover*smoothstep(.002,.035,ray.y));
}
// Stereographic projection avoids a seam through the star field. The
// footprint keeps the smallest stars visible as the camera moves.
vec3 stars(vec3 ray){
  vec2 p=ray.xz*154./(1.+max(0.,ray.y));
  vec3 seed=fract(floor(p).xyx*vec3(.1031,.1030,.0973));
  seed+=dot(seed,seed.yzx+33.33);
  vec3 r=fract((seed.xxy+seed.yzz)*seed.zyx);
  vec2 delta=fract(p)-(.24+.52*r.xy);
  float size=clamp(length(dFdx(p))*.62,.041,.135);
  float power=smoothstep(.974,1.,r.z);
  vec3 tint=mix(vec3(.48,.7,1.),vec3(1.,.78,.55),r.x);
  return tint*power*power*exp(-dot(delta,delta)/(size*size));
}
void main(){
  vec3 ray=normalize(direction);
  float g=clamp(dot(ray,sun),0.,1.);
  vec3 rgb=sky(ray);
  float horizonWidth=max(.0008,fwidth(ray.y));
  float lit=smoothstep(-.042,.025,sun.y);
  if(climate!=OVERCAST)
    rgb+=directColor()*14.*smoothstep(.999956,.999979,g)*lit*smoothstep(-.002,.002,ray.y);
  if(sun.y<-.065){
    rgb+=stars(ray)*(1.-smoothstep(-.22,-.065,sun.y))*smoothstep(.012,.19,ray.y);
  }
  if(ray.y>.001 && weather>.0 && climate==OVERCAST){
    rgb=stormClouds(ray,rgb,g);
  }else if(ray.y>.001 && weather>.0){
    vec2 uv=ray.xz/(ray.y+.095);
    vec2 wind=vec2(.008,.002)*t;
    vec2 high=uv*vec2(1.36,4.9)+wind*1.5;
    high+=.43*vec2(grain(high*1.8),grain(high*2.3+9.));
    float veil=smoothstep(.45,.9,.52*smoothGrain(high)+.31*grain(turn*high)+.17*grain(high*4.));
    vec3 tint=mix(vec3(.039,.068,.12),vec3(1.12,1.22,1.38),day());
    vec3 bounce=vec3(1.,.24,.05)*dusk()*(.23+.85*g);
    tint=mix(tint,vec3(.12,.068,.13),dusk())+bounce;
    rgb+=tint*.115*veil*smoothstep(.012,.19,ray.y);
    // A second, lower bank has an irregular silhouette and fades into
    // the marine haze. Project it radially so it wraps all bearings.
    vec2 bank=ray.xz*(13.+33.*ray.y)+wind*.6;
    float crest=.47*smoothGrain(bank)+.28*smoothGrain(turn*bank)
      +.16*grain(bank*5.)+.09*grain(turn*bank*7.);
    float depth=crest-5.3*ray.y;
    float distant=smoothstep(.195,.392,depth)*smoothstep(.001,.021,ray.y);
    vec3 base=mix(vec3(.007,.013,.034),vec3(.12,.2,.31),day());
    base=mix(base,vec3(.078,.069,.094),dusk());
    rgb=mix(rgb,mix(tint,base,smoothstep(.24,.56,depth)),distant*(climate==CLEAR?.28:.64));
    // Offset the density sample toward the sun to light the exposed edges.
    vec2 p=uv*1.92+wind+vec2(18.4,11.);
    p+=.28*vec2(grain(p*2.1),grain(p*1.9+43.));
    float density=cumulus(p);
    vec2 q=p+.23*(sun.xz-ray.xz*sun.y);
    float shade=.62*smoothGrain(q)+.38*smoothGrain(turn*q);
    float edge=clamp(.46+3.1*(density-shade)-1.75*(density-.57),0.,1.);
    vec3 cloud=mix(base,tint,edge*.91)+bounce*.08;
    cloud+=directColor()*lit*pow(g,17.)*(.06+.92*edge);
    if(climate==CLEAR) density-=.16;
    float cover=smoothstep(.454,.665,density)*smoothstep(.023,.145,ray.y);
    rgb=mix(rgb,cloud,cover*.96);
  }
  rgb=mix(seaHaze(ray),rgb,smoothstep(-horizonWidth,horizonWidth,ray.y));
  gl_FragColor=vec4(rgb,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const swellField = `
uniform float t, weather;
// Analytic gradients follow the displaced swell even on the coarser grid.
vec3 wave(vec2 p,vec2 k,float speed,float amplitude){
  float phase=dot(p,k)+t*speed;
  return amplitude*vec3(sin(phase),k*cos(phase));
}
vec3 oceanSwell(vec2 p){
  float range=length(p);
  vec3 w=wave(p,vec2(1.17,1.53),.86,.032)
        +wave(p,vec2(-1.86,.94),.96,.018)
        +wave(p,vec2(2.48,2.76),1.25,.015)
        +wave(p,vec2(-1.29,4.17),1.38,.011);
  w+=(wave(p,vec2(6.8,-3.28),-1.78,.006)
     +wave(p,vec2(4.14,8.3),1.97,.004))*(1.-smoothstep(6.,13.,range));
  w*=(.79+.21*weather)*(1.-smoothstep(9.,31.,range));
  return w;
}`;
const waterVertex = swellField + `
varying vec3 point;
varying vec2 slope;
void main(){
  vec2 p=position.xz;
  vec3 w=oceanSwell(p);
  slope=w.yz;
  point=vec3(p.x,w.x,p.y);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(point,1.);
}`;
const waterFragment = atmosphere + `
uniform vec3 eye;
uniform float underway;
uniform vec2 sprayOffset, ridgeOffset, rippleOffset;
#ifdef PHOTO_SEA
  uniform float vessel, variation;
  uniform bool highBackdrop;
  uniform vec2 drift;
  // A shore scene charts its own bed in local XZ: see shoreline() in
  // shore-scene.js. Red is the height of the ground, green the distance to
  // the nearest wall face, and blue is 0 at a wall and 1 on open shore.
  uniform float shoreline;
  uniform sampler2D coastMap;
  uniform vec4 coastBox;
  // Perspective on two flat layers below the subject. Projecting the view
  // ray keeps both layers steady as the close-water mesh ripples underneath.
  vec3 flightBackdrop(vec3 sea, vec3 view) {
    vec2 ray=view.xz/max(view.y,.08);
    vec2 ocean=eye.xz-ray*eye.y;
    vec2 current=ocean*vec2(.68,.95)+vec2(0.,drift.x);
    float bank=smoothGrain(current);
    float streak=grain(current*vec2(7.,23.)+bank*2.);
    float daylight=day();
    vec3 distant=mix(vec3(.003,.014,.028),vec3(.042,.112,.155),daylight);
    distant*=.78+.29*bank+.15*streak;
    // Keep a hint of glitter, without the large foreground wave facets.
    vec3 below=mix(distant,min(sea,vec3(.72)),.21);
    vec3 haze=mix(vec3(.013,.029,.056),vec3(.32,.52,.72),daylight);
    haze=mix(haze,vec3(.49,.25,.17),.47*dusk());
    below=mix(below,haze,.065+.17*(1.-view.y));

    // Broken strands of cloud pass closer and a little faster than the sea.
    vec2 uv=(eye.xz-ray*(eye.y-1.25))*vec2(.45,.73)+vec2(0.,drift.y);
    float base=smoothGrain(uv);
    vec2 curl=vec2(smoothGrain(uv*2.),smoothGrain(uv*2.+37.))-.5;
    float thread=smoothGrain(uv*vec2(3.,5.)+curl*1.5);
    float tuft=grain(uv*vec2(13.,21.)+curl*3.);
    float density=.55*base+.28*thread+.12*tuft+.05*grain(uv*55.);
    float veil=smoothstep(.58,.88,density);
    vec3 wisp=mix(vec3(.045,.07,.11),vec3(.48,.59,.68),daylight);
    wisp+=directColor()*(.11+.23*thread)*daylight;
    return mix(below,wisp,veil*.38);
  }
#endif
varying vec3 point;
varying vec2 slope;
void main(){
  vec2 p=point.xz;
  vec3 view=normalize(eye-point);
  float dist=length(eye-point);
  vec2 flow=p+vec2(.055,.32)*t;
  #ifdef PHOTO_SEA
    // Offset the fine texture, never the displacement shared by contact shadows.
    flow+=variation*vec2(4.81,-3.65);
  #endif
  vec2 swell=vec2(smoothGrain(flow*vec2(1.7,3.6)),smoothGrain(flow*2.8+7.));
  vec2 ripple=flow+.11*swell;
  mat2 rotate=mat2(.86,.51,-.51,.86);
  float chop=.013*(swell.x-.5)+.005*(smoothGrain(rotate*ripple*vec2(6.,11.))-.5)
    +.0024*(smoothGrain((p+vec2(-.1,.21)*t)*vec2(18.,28.))-.5)
    +.0009*(grain(rotate*ripple*vec2(47.,84.))-.5);
  if(climate!=0){
    vec2 gust=rotate*(p+vec2(.14,.37)*t)+.055*swell;
    chop+=(grain(gust*vec2(7.,41.))-.5)*(.5+swell.y)*(climate==OVERCAST?.0021:.0013);
  }
  vec3 surface=vec3(p.x,chop,p.y);
  vec3 fine=cross(dFdx(surface),dFdy(surface));
  fine/=max(abs(fine.y),.000000001);
  vec2 grad=slope-clamp(fine.xz,-.32,.32)*(1.-.87*smoothstep(8.,64.,dist));
  // Once individual ripples become subpixel, keep bands of wind-driven
  // roughness across the swell instead of reflecting a flat sheet of sky.
  float offshore=smoothstep(9.,37.,dist);
  vec2 streak=p*(130./(length(p)+15.))+vec2(.06,.19)*t;
  vec2 facets=vec2(grain(streak),grain(streak*2.3+23.))-.5;
  grad+=offshore*facets*vec2(.21,.29)*(.74+.26*weather);
  // Irregular wave trains break up the reflection of the sky. Keep the
  // fine texture stable by translating in the repeating noise tile.
  vec2 wind=rotate*p;
  #ifdef PHOTO_SEA
    wind+=variation*vec2(-2.81,1.74);
  #endif
  float gusts=grain((wind+vec2(.018,.086)*t)*vec2(.93,3.7)+swell*.47);
  vec2 field=wind+vec2(.22,.13)*swell+.026*facets;
  float ridges=grain(field*vec2(13.,54.)+ridgeOffset)-.5;
  float whiskers=grain(field*vec2(35.,105.)+rippleOffset+swell)-.5;
  float windStrength=(.44+.73*gusts)*(.85+.36*weather);
  grad+=windStrength*(vec2(.12,.27)*ridges+vec2(-.14,.17)*whiskers);
  vec3 n=normalize(vec3(-grad.x,1.,-grad.y));
  vec3 reflected=reflect(-view,n);
  float nv=clamp(dot(n,view),0.,1.);
  // The visible area of each pixel grows rapidly toward the horizon.
  // Blend the mirror reflection with the average of many rough facets there.
  float haze = smoothstep(7.,32.,dist);
  float roughEye=mix(nv,clamp(view.y+.16,0.,1.),haze*.78);
  float fresnel=.024+(.74-.43*offshore)*pow(1.-roughEye,5.);
  vec3 deep=seaBody();
  float height=smoothstep(-.051,.068,point.y+chop);
  vec3 scatter=vec3(.004,.084,.084)*height*height*(.18+.82*day())*(1.-.65*dusk());
  if(climate==CLEAR){
    scatter=vec3(.005,.043,.056)*height*height;
  }else if(climate==OVERCAST){
    scatter=vec3(.022,.061,.072)*height*height;
  }
  vec3 water=mix(deep*(.65+.58*swell.y)+scatter,sky(reflected),fresnel);
  #ifdef PHOTO_SEA
    // Aerial views see less of the horizon. Keep the diffuse skylight and
    // small facet reflections visible even outside the direct sun path.
    vec3 body=mix(vec3(.012,.052,.089),vec3(.025,.099,.129),.21+.46*height+.25*swell.y);
    body*=vec3(1.-.12*variation,1.+.19*variation,1.-.084*variation);
    vec3 ambient=mix(vec3(.35,.56,.79),vec3(.58,.63,.68),weather);
    float face=dot(n,normalize(vec3(sun.x,.26,sun.z)));
    float flecks=smoothstep(.22,.59,1.-nv+.23*(ridges+whiskers));
    vec3 diffuse=body*(.66+.38*face+.21*gusts+.37*ridges+.25*whiskers);
    diffuse+=ambient*(.026+.054*flecks+.13*pow(flecks,6.));
    water=mix(water,diffuse+sky(reflected)*fresnel,.85*day());
  #endif
  // A narrow broken glitter path sits inside a softer cone of glare.
  float g=clamp(dot(reflected,sun),0.,1.);
  float glint=4.6*pow(g,1300.)+24.*pow(g,10500.);
  if(climate==OVERCAST) glint=.26*pow(g,32.);
  glint*=mix(.18,1.3,smoothstep(.25,.76,swell.x+facets.y*offshore));
  water+=directColor()*smoothstep(-.024,.063,sun.y)*glint*(.23+fresnel);
  float aft=2.52-p.y;
  float x=abs(p.x);
  vec2 washUV=p+vec2(0.,t*.76);
  float rolling=grain(washUV*vec2(5.,3.));
  float bubbles=.52*rolling+.31*grain(washUV*vec2(17.,13.))+.17*grain(flow*63.);
  float width=min(.51,max(0.,aft*.4))+max(0.,aft-2.8)*.26;
  // Fracture the wash into short crests and leave gaps behind the bow.
  float spray=grain(rotate*p*vec2(56.,85.)+sprayOffset+.68*facets);
  float edge=x-width+.21*(rolling-.5)+.071*(spray-.5)+.064*ridges;
  float bow=(1.-smoothstep(.012,.19+.019*max(aft,0.),abs(edge)))*smoothstep(-.08,.48,aft);
  float wash=(1.-smoothstep(.14,.45+.075*max(0.,aft),x))*smoothstep(4.2,5.,aft);
  float trailing=.5*(1.-smoothstep(.01,.25,abs(edge+.43)))*smoothstep(3.,6.,aft);
  float froth=(bow+.89*wash+trailing)*(1.-smoothstep(5.,23.,aft))*underway;
  if(underway>.5){
    // Break the outer lip of the bow wave into short crests. Two streams
    // of churn behind the stern spread and merge into the existing wake.
    float lip=edge-.108-.14*(bubbles-.5);
    float crest=1.-smoothstep(.016,.13,abs(lip));
    crest*=smoothstep(.02,.42,aft)*(1.-smoothstep(1.3,3.6,aft));
    float behind=max(0.,aft-4.65);
    float stream=abs(x-.195-.033*behind+.23*(rolling-.5));
    float churn=1.-smoothstep(.014,.19+.047*behind,stream);
    churn*=smoothstep(0.,.46,behind)*(1.-smoothstep(1.,8.,behind));
    froth*=1.-.24*wash*(1.-rolling);
    froth+=.64*crest*(.4+height)+.53*churn;
  }
  float foam=smoothstep(.65,1.14,.7*froth+bubbles)*min(1.,froth*2.);
  foam+=smoothstep(.64,.86,bubbles)*smoothstep(.027,.06,point.y)*.7;
  float lace=.38*rolling+.33*bubbles+.29*spray;
  float churnLight=smoothstep(.23,.65,lace+.18*ridges+.15*whiskers);
  foam*=.26+.81*churnLight;
  #ifdef PHOTO_SEA
    foam+=smoothstep(.51,.78,.43*ridges+.32*whiskers+.51*spray)
         *smoothstep(.37,.74,height)*(.34+.45*weather);
  #endif
  float keel=length(vec2(x,max(0.,abs(p.y)-1.65)));
  // Let the rippled surface break up the dark reflection near a vessel.
  // Integrate the hull and deckhouse as two broad forms in water coordinates.
  // Skip this work offshore and on the empty sea in the coastal shot.
  #ifdef PHOTO_SEA
    bool hullVisible=vessel>.5;
  #else
    bool hullVisible=underway>.5;
  #endif
  if (hullVisible && keel<6.) {
    vec2 ray=reflected.xz/max(.097,reflected.y);
    vec2 hullPoint=p+ray*.18;
    vec2 deckPoint=p+ray*.62;
    float body=length(vec2(hullPoint.x,max(0.,abs(hullPoint.y)-1.88)));
    float cabin=length(vec2(deckPoint.x,max(0.,abs(deckPoint.y-.19)-.79)));
    float chips=.045+.17*(1.-nv)+.21*abs(rolling-.5);
    float shade=1.-smoothstep(.44-chips,.55+chips,body);
    shade=max(shade,.73*(1.-smoothstep(.27-chips,.37+chips,cabin)));
    float flicker=smoothstep(.065,.52,abs(reflected.y))*.32+.55;
    vec3 steel=mix(vec3(.006,.011,.021),vec3(.043,.067,.083),day());
    water=mix(water,steel*(.64+.82*rolling),shade*flicker*(1.-smoothstep(2.,5.,keel)));
    water*=.3+.7*smoothstep(.38,1.12,keel);
  }
  #ifdef PHOTO_SEA
    vec2 chart=(p-coastBox.xy)/(coastBox.zw-coastBox.xy);
    if(shoreline>.5 && chart.x>0. && chart.x<1. && chart.y>0. && chart.y<1.) {
      vec4 coast=texture2D(coastMap,chart);
      float depth=point.y+chop-(coast.r*1.28-1.);
      float broken=.48*rolling+.32*spray+.20*swell.y;
      float cluster=smoothstep(.32,.69,.65*bubbles+.35*spray+.1*(height-.5));
      if(coast.b>.01 && depth<.6){
        // Over a shelving bed the sand shows through, paler as it shoals.
        float shoal=1.-smoothstep(.0,.5,depth+.05*(broken-.5));
        vec3 bed=mix(vec3(.02,.115,.125),vec3(.31,.32,.24),shoal*shoal*shoal);
        bed*=mix(.1,1.,day())*(.84+.3*broken);
        water=mix(water,bed,coast.b*shoal*(.5+.38*shoal));
        // Swash at the water's edge, then one or two lines of surf that
        // run in over the shallows.
        float lip=.016+.026*(broken-.5);
        float washLine=1.-smoothstep(.004,.034,abs(depth-lip));
        float scum=1.-smoothstep(.0,.1,depth);
        float roller=smoothstep(.72,.97,sin(depth*34.+t*1.3+5.*rolling+2.*swell.x));
        roller*=smoothstep(.03,.07,depth)*(1.-smoothstep(.16,.34,depth));
        foam+=coast.b*cluster*(.8*washLine+.42*scum+.5*roller);
      }
      float gap=coast.g*1.65;
      if(gap<1.6){
        // Project the reflected ray onto the coping. Let wavelets break
        // up the vertical bands of wet stone and rust below the apron.
        vec2 texel=.2/(coastBox.zw-coastBox.xy);
        vec2 outward=vec2(
          texture2D(coastMap,chart+vec2(texel.x,0.)).g-texture2D(coastMap,chart-vec2(texel.x,0.)).g,
          texture2D(coastMap,chart+vec2(0.,texel.y)).g-texture2D(coastMap,chart-vec2(0.,texel.y)).g);
        outward/=max(.0001,length(outward));
        float walled=1.-coast.b;
        float toward=-dot(reflected.xz,outward);
        float run=max(.0,toward)*.26/max(.18,reflected.y);
        float reach=.09+run*(.45+broken);
        float reflection=(1.-smoothstep(.0,reach,gap))*smoothstep(-.22,.4,toward);
        vec3 wet=mix(vec3(.025,.041,.046),vec3(.28,.23,.155),broken*broken);
        wet*=mix(.12,1.,day());
        water=mix(water,wet,walled*(.42+.36*broken)*reflection);
        water*=mix(1.,.71+.29*smoothstep(.015,.17,gap),walled);
        // Broken bands of wash on crests, with sparse bubbles in the troughs.
        float lip=.024+.096*height+.044*(broken-.5);
        float washLine=1.-smoothstep(.012,.072,abs(gap-lip));
        float scum=1.-smoothstep(.018,.205,gap);
        foam+=walled*cluster*(.69*washLine+.31*scum);
      }
    }
  #endif
  water+=vec3(.018,.067,.071)*froth*(.2+.8*day());
  vec3 white=mix(vec3(.062,.12,.172),vec3(.72,.84,.95),day())+vec3(.31,.085,.014)*dusk();
  white*=.75+.25*smoothstep(.02,.6,sun.y);
  water=mix(water,white*(.39+.61*lace),min(foam,1.)*(.35+.65*churnLight));
  // The closest far clip in the gallery is just over 100 local units.
  // Dissolve the last ripple before that plane, even on a tall phone.
  float farSea=smoothstep(16.,92.,dist);
  float textureBand=grain(p*vec2(.86,3.54)+swell)-.5;
  vec3 distant=seaHaze(-view)*(1.+.18*(1.-farSea)*textureBand);
  water=mix(water,distant,farSea);
  #ifdef PHOTO_SEA
    if(highBackdrop) water=flightBackdrop(water,view);
  #endif
  gl_FragColor=vec4(water,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export function createOcean(scene, {aerial=false, shadow}={}) {
  const uniforms = { noiseMap: { value: noiseTexture() }, t: {value: 0}, weather: {value: 1}, underway: {value: 1},
    sprayOffset: {value:new THREE.Vector2()}, ridgeOffset: {value:new THREE.Vector2()},
    rippleOffset: {value:new THREE.Vector2()},
    climate: {value: 0}, sun: {value: new THREE.Vector3()}, eye: {value: new THREE.Vector3()} };
  if (aerial) Object.assign(uniforms, {
    highBackdrop: {value:false}, drift: {value:new THREE.Vector2()},
    shoreline: {value: 0}, coastMap: {value: null}, coastBox: {value: new THREE.Vector4(0,0,1,1)},
    vessel: {value: 0}, variation: {value: 0}
  });
  const grid = new THREE.PlaneGeometry(2, 2, 192, 192).rotateX(-Math.PI / 2);
  const vertices = grid.attributes.position;
  const stretch = x => x * (10 + 350 * x ** 8);
  for (let i = 0; i < vertices.count; i++) {
    vertices.setXYZ(i, stretch(vertices.getX(i)), 0, stretch(vertices.getZ(i)));
  }
  const water = new THREE.Mesh(grid, new THREE.ShaderMaterial({
    uniforms, defines:aerial ? {PHOTO_SEA:1} : {}, vertexShader: waterVertex, fragmentShader: waterFragment
  }));
  if (shadow) {
    // Match the vertices beneath the hull. This keeps shadows in contact
    // with passing crests and bends their edges as the surface moves.
    shadow.material.onBeforeCompile = shader => {
      shader.uniforms.t=uniforms.t;
      shader.uniforms.weather=uniforms.weather;
      shader.vertexShader=swellField+'\n'+shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\ntransformed.y+=oceanSwell(position.xz).x;'
      );
    };
  }
  // A single screen triangle cannot open gaps at the corners during a
  // camera turn. Reconstruct its rays in water space, including any
  // off-centre crop selected by the photographer.
  const backdrop=new THREE.BufferGeometry();
  backdrop.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0, 3,-1,0, -1,3,0],3));
  backdrop.setIndex([0,1,2]);
  const sky = new THREE.Mesh(backdrop, new THREE.ShaderMaterial({
    uniforms, depthWrite:false, fragmentShader:skyFragment,
    vertexShader:`varying vec3 direction;
      void main(){
        vec2 scale=vec2(projectionMatrix[0][0],projectionMatrix[1][1]);
        vec2 slope=(position.xy+projectionMatrix[2].xy)/scale;
        direction=vec3(slope,-1.)*mat3(modelViewMatrix);
        gl_Position=vec4(position.xy,.999998,1.);
      }`
  }));
  sky.name='Marine sky';
  sky.frustumCulled=false;
  // Draw the sky last, so the expensive cloud pass only shades clear pixels.
  sky.renderOrder = 1;
  sky.visible = water.visible = false;
  scene.add(water,sky);
  const inverse = new THREE.Quaternion();
  return function draw(track, camera, sun, time, weather, climate) {
    sky.visible = water.visible = !!track;
    if (!track) return;
    const model = track.model;
    water.position.copy(track.p);
    water.quaternion.copy(model.quaternion);
    water.scale.copy(model.scale);
    sky.position.copy(camera.position);
    sky.quaternion.copy(model.quaternion);
    inverse.copy(model.quaternion).invert();
    uniforms.eye.value.copy(camera.position).sub(track.p).applyQuaternion(inverse).divideScalar(model.scale.x);
    uniforms.sun.value.copy(sun).applyQuaternion(inverse);
    uniforms.t.value = time / (aerial ? 3.8 : 92);
    // Offset each octave after scaling. In single precision the largest
    // unwrapped spray coordinate would lose eighths of a texel by midnight.
    const t=uniforms.t.value;
    uniforms.sprayOffset.value.set(-.51*.76*56*t%256,.86*.76*85*t%256);
    uniforms.ridgeOffset.value.set(.018*13*t%256,.086*54*t%256);
    uniforms.rippleOffset.value.set(.018*35*t%256,.086*105*t%256);
    uniforms.weather.value = Number(weather || 0);
    uniforms.climate.value = climate === 'clear' ? 1 : climate === 'overcast' ? 2 : 0;
    uniforms.underway.value = track.moving ? 1 : 0;
    if (aerial) {
      const vessel = !track.shore && (track.hull ?? track.moving);
      uniforms.highBackdrop.value=!!track.highBackdrop;
      // Integer texture repeats stay seamless at each wrap. Use the replay
      // clock directly so a paused picture or a retake has the same sky.
      if(track.highBackdrop) uniforms.drift.value.set(time*.32%256,time*.56%256);
      // A shore scene hands over the chart of its own coast.
      const coast = track.shore && track.coast;
      uniforms.shoreline.value = coast ? 1 : 0;
      if (coast) {
        uniforms.coastMap.value = coast.map;
        uniforms.coastBox.value.fromArray(coast.box);
      }
      uniforms.vessel.value = vessel ? 1 : 0;
      uniforms.variation.value = vessel && Number.isFinite(track.variant)
        ? THREE.MathUtils.clamp(track.variant, 0, 1) - .5 : 0;
      if (!vessel) uniforms.underway.value = 0;
    }
  };
}
