"""Create the optional in-camera optical, white-hot and radar visualization pass.
Run in the editor via -run=PythonScript. These are illustrative display modes.
"""
from pathlib import Path
import runpy
import unreal as u

edit = u.MaterialEditingLibrary
assets = u.EditorAssetLibrary
path = '/Game/Art/M_Optics'
if assets.does_asset_exist(path):
    mat = assets.load_asset(path)
    edit.delete_all_material_expressions(mat)
else:
    mat = u.AssetToolsHelpers.get_asset_tools().create_asset(
        'M_Optics', '/Game/Art', u.Material, u.MaterialFactoryNew())
mat.set_editor_property('material_domain', u.MaterialDomain.MD_POST_PROCESS)


def node(kind, x, y, **values):
    n = edit.create_material_expression(mat, getattr(u, 'MaterialExpression'+kind), x, y)
    for key, value in values.items():
        n.set_editor_property(key, value)
    return n


def shader(x, y, code, dimensions=3, **sources):
    pins = []
    for key in sources:
        pin = u.CustomInput()
        pin.set_editor_property('input_name', key)
        pins.append(pin)
    n = node('Custom', x, y, code=code, inputs=pins,
             output_type=getattr(u.CustomMaterialOutputType, 'CMOT_FLOAT'+str(dimensions)))
    for name, expr in sources.items():
        assert edit.connect_material_expressions(expr, '', n, name), name
    return n


mode = node('ScalarParameter', -1540, -490, parameter_name='Mode', default_value=0.)
# A width of zero selects the forward navigation camera. The data tile is
# deterministic across workstations and uses linear sample values.
lattice = runpy.run_path(str(Path(__file__).with_name('cloud_lattice.py')))
field = lattice['texture'](u)
tile = node('TextureObject', -809, 840, texture=field, sampler_type=next(
    getattr(u.MaterialSamplerType, k) for k in dir(u.MaterialSamplerType)
    if k.replace('_','') == 'SAMPLERTYPELINEARGRAYSCALE'))
uniforms = {name:node('ScalarParameter', -1550-i//10*300, 410+(i%10)*175,
                      parameter_name=name, default_value=float(value))
            for i,(name,value) in enumerate({
                'WatchSeconds':0, 'FieldMeters':0, 'GSD':0, 'Cloud':0, 'ClearSight':1,
                'Jam':0, 'Dazzle':0, 'SunAngle':45, 'Elevation':90, 'Azimuth':0,
                'Orbital':0, 'AimEast':0, 'AimSouth':0, 'FrameRange':2000, 'SiteIndex':-1,
                'DeckX':0, 'DeckZ':0, 'Threshold':2, 'GradientX':0, 'GradientZ':0,
                'ThermalPuffs':0, 'ClosePatrol':0,
            }.items())}
screen = node('ScreenPosition', -1540, -230)
size = node('ViewSize', -1540, 0)
feed = next(getattr(u.SceneTextureId, k) for k in dir(u.SceneTextureId)
            if k.replace('_','') == 'PPIPOSTPROCESSINPUT0')
taps = {'Centre': node('SceneTexture', -805, -640, scene_texture_id=feed)}
for i, (label, dx, dy) in enumerate([('West', -1, 0), ('East', 1, 0), ('North', 0, -1), ('South', 0, 1)]):
    y = i*260-335
    coord = shader(-1160, y, f"""
float2 halfPixel = .5/SizePx.xy;
float pixelSize = clamp(SampleGSD*SizePx.x/max(1.,ImageSpan),1.,3.);
float radius = ImageSpan>0. ? .76+.24*pixelSize : 1.;
return clamp(UV.xy + float2({dx}.,{dy}.)*radius/SizePx.xy, halfPixel, 1.-halfPixel);
""", 2, UV=screen, SizePx=size, SampleGSD=uniforms['GSD'], ImageSpan=uniforms['FieldMeters'])
    taps[label] = node('SceneTexture', -800, y, scene_texture_id=feed)
    assert edit.connect_material_expressions(coord, '', taps[label], '')

# Surface attributes provide the water/structure separation, texture, and
# incidence variation used by the illustrative radar and thermal channels.
for label, token, y in [('Albedo', 'PPIBASECOLOR', 1170),
                        ('Matte', 'PPIROUGHNESS', 1480),
                        ('Sheet', 'PPIMETALLIC', 1780),
                        ('EyeRange', 'PPISCENEDEPTH', 2040),
                        ('PuffLayer', 'PPIPOSTPROCESSINPUT1', 2300),
                        ('PatrolRange', 'PPICUSTOMDEPTH', 2560)]:
    source = next(getattr(u.SceneTextureId, k) for k in dir(u.SceneTextureId)
                  if k.replace('_','') == token)
    taps[label] = node('SceneTexture', -800, y, scene_texture_id=source)

effect = shader(-385, 0, """
float2 p = UV.xy * 2.-1.;
float r2 = dot(p,p);
float2 cell = floor(UV.xy*SizePx.xy);
float3 h = frac(cell.xyx*float3(.1031,.1030,.0973));
h += dot(h,h.yzx+33.33);
float2 rng = frac((h.xx+h.yz)*h.zy);
float grain = (rng.x+rng.y-1.);
float3 dx = (East.rgb-West.rgb)*.5;
float3 dy = (South.rgb-North.rgb)*.5;
float3 mean = (East.rgb+West.rgb+North.rgb+South.rgb)*.25;
float3 rgb = Centre.rgb;
const float3 luma = float3(.2126,.7152,.0722);
float y = dot(rgb,luma);
float gx = dot(dx,luma), gy = dot(dy,luma);
float edges = abs(gx) + abs(gy);
float2 sensor = (UV.xy-.5)*SizePx.xy/SizePx.x;
float stepTime = floor(WatchSeconds*12.);
float temporal = frac(52.982*frac(dot(cell,float2(.06711056,.00583715))+.123*stepTime))-.5;
// PostProcessInput1 holds separate translucency. Its alpha is the
// remaining background fraction, including depth rejection and overlap.
// Use the original .45 IR return from CounterSmoke before weather and gain.
float puffCover = ThermalPuffs * saturate(1.-PuffLayer.a);
if (FieldMeters<=0.) {
    // Stabilized forward camera. The field has its own physical sky and fog.
    if (Mode>.5 && Mode<1.5) {
        // Navigation IR. The dark sky has no diffuse return. Pavement
        // retains more heat after dusk than adjacent foliage.
        float3 colour = Albedo.rgb;
        float pigment = saturate(dot(colour,luma));
        float green = saturate(6.*(colour.g-max(colour.r,colour.b)));
        float terrain = smoothstep(.0005,.015,pigment);
        float road = smoothstep(.5,.8,Matte.r)*(1.-green);
        float heat = .137+.24*sqrt(pigment)+.095*road-.07*green+.16*Sheet.r;
        float ground = lerp(.055,heat,terrain);
        float gain = ground+.20*sqrt(saturate(y))+.11*edges;
        gain = lerp(gain,.45,puffCover);
        float row = frac(52.98*frac(.00583715*cell.y+.001*stepTime))-.5;
        gain = .045+.91*smoothstep(.075,.90,gain);
        return saturate((gain+.023*grain+.011*temporal+.004*row).xxx);
    }
    float3 lens = lerp(rgb,mean,.065+.065*r2);
    lens += (p.x*dx+p.y*dy)*float3(.14,0.,-.105)*r2;
    // A limited luma edge correction models the onboard optical processor.
    // Preserve monotone skies and do not apply this to thermal or radar.
    lens += clamp(.26*(y-dot(mean,luma)),-.023,.023);
    lens = lerp(lens,y.xxx,.025);
    lens *= (1.-.036*r2*r2)*float3(.996,1.,1.009);
    if (Mode<.5 && SunAngle>0.) {
        // SensorPass.Resolve used 0.000017 per metre in clear air. Use the
        // short path only. The physical sky already handles distant ridges.
        float km = clamp(EyeRange.r*.00001,0.,10.);
        float veil = min(.026,.017*max(0.,km-.10));
        float3 optic = lerp(lens,float3(.55,.68,.80),veil);
        // The scene has already passed through the engine tone mapper.
        // Open the middle shadows, then roll the peak down as a ratio
        // so white paint and hot glints remain separate without hue shifts.
        float level = saturate(dot(optic,luma));
        optic = lerp(optic,level.xxx,.058*(1.-smoothstep(.32,.79,level)));
        optic += float3(.78,1.,1.28)*(.154*level*(1.-level)*(1.-level));
        float shoulder = saturate(max(optic.r,max(optic.g,optic.b))-.80);
        optic *= 1.-.50*shoulder*shoulder;
        float nearby = 1.-smoothstep(2.5,8.,km);
        lens = lerp(lens,optic,nearby*smoothstep(0.,18.,SunAngle));
    }
    return saturate(lens + (grain+.49*temporal)*(.013-.009*saturate(y))+.003);
}
float samples = clamp(GSD*SizePx.x/max(1.,FieldMeters),.1,3.);
float az = radians(Azimuth);
float el = radians(clamp(Elevation,2.,89.9));
float2 toward = float2(sin(az),-cos(az));
float3 base = max(Albedo.rgb,float3(0.,0.,0.));
float pigment = dot(base,luma);
float blue = smoothstep(.002,.058,max(base.b,base.g*.85)-base.r);
float water = (1.-smoothstep(.48,.84,Matte.r)) * max(blue,.70*(1.-smoothstep(.085,.20,pigment)));
float green = smoothstep(.001,.09,base.g-max(base.r,base.b));
if (Mode>1.5) {
    // The imaging radars see through cloud. Sharp corners have a strong
    // double bounce, rough ground scatters, and smooth water is usually dark.
    float2 edgeGrad = float2(gx,gy);
    float alongRange = dot(edgeGrad,toward);
    float crossRange = dot(edgeGrad,float2(-toward.y,toward.x));
    float directional = abs(alongRange)+.42*abs(crossRange);
    float contrast = smoothstep(.013,.16,abs(y-dot(mean,luma))+.74*directional);
    float metal = saturate(Sheet.r);
    float surface = .043+.18*Matte.r+.092*green+.2*pigment;
    float sea = .017+.041*rng.y+.04*max(0.,1.-sin(el));
    float clutter = lerp(surface,sea,saturate(1.4*water));
    // Give the rims a lit and a shaded side. A painted line should
    // not be as bright as a strong reflection off a deck fitting.
    float bevel = smoothstep(-.074,.155,alongRange);
    float corner = smoothstep(.03,.19,min(abs(gx),abs(gy))+.31*abs(alongRange));
    float fitting = smoothstep(.017,.17,y-dot(mean,luma));
    float strong = saturate(.65*corner+.51*fitting+.33*metal);
    float scatter = contrast*(.23+.30*bevel+.23*strong)+.29*metal;
    float structure = lerp(scatter,scatter*.18,saturate(1.4*water));
    if (abs(SiteIndex-1.)<.5) {
        // Broadleaf canopy scatters throughout its volume. Emphasizing
        // every visible crown silhouette makes the forest look like wire.
        // Restrict this response to rough, green, nonmetallic surfaces.
        float foliage = smoothstep(.055,.23,(base.g-max(base.r,base.b))/max(.018,base.g));
        foliage *= smoothstep(.49,.72,Matte.r)*(1.-smoothstep(.04,.24,metal));
        foliage *= 1.-smoothstep(.14,.29,pigment);
        clutter = lerp(clutter,.23+.105*Matte.r+.064*green+.09*sqrt(saturate(y)),foliage);
        structure *= 1.-.88*foliage;
    }
    float response = Mode<2.5 ? clutter+structure : .41*clutter+1.08*structure;
    // A coarse component under the sensor-resolution grain gives the
    // speckle a finite footprint. Lock it to the rendered sample so that
    // two captures at the same watch time remain comparable.
    float2 bin = floor(cell/max(1.4,samples));
    float clustered = frac(52.982*frac(dot(bin,float2(.06711056,.00583715))));
    float weight = smoothstep(.65,2.5,samples);
    float envelope = sqrt(-log(max(.0005,rng.x)));
    float broad = sqrt(-log(max(.0005,clustered)));
    float fleck = lerp(envelope,broad,.18+.26*weight);
    float sparkle = strong*strong*smoothstep(.63,.96,rng.y);
    float signal = response*(.26+.82*fleck)+.26*sparkle+.012*temporal;
    signal = signal/(1.+.16*signal)*1.06;
    float row = floor(cell.y*.34);
    float coherent = frac(49.58*frac(.0671*row+.013*stepTime));
    float stripe = .5+.5*sin(.04*cell.y+.011*cell.x+coherent+.033*stepTime);
    float noiseFloor = .22+.19*grain+.23*stripe+.17*coherent;
    signal = lerp(signal,noiseFloor,saturate(Jam*.97));
    return saturate(signal.xxx);
}
// Invert the projected ground plane. In a turret image screen-right is
// perpendicular to the collector bearing. Orbital products are north up.
float2 localMeters = sensor*FieldMeters;
float deckVisible = 1.;
if (Orbital<.5) {
    float rangeM = max(FrameRange,1.);
    // Screen Y increases downward. The foreground is closer, while
    // the ray through the horizon has no finite ground intersection.
    // Invert y = along*sin(el)/(1 - along*cos(el)/rangeM), using the
    // actual local camera range. Fade the deck into haze near the horizon
    // instead of repeating the last ground sample across rows of sky.
    float ratio = 1.+localMeters.y*cos(el)/(rangeM*sin(el));
    deckVisible = smoothstep(.13,.50,ratio);
    float invRatio = rcp(max(.13,ratio));
    float along = localMeters.y*invRatio/sin(el);
    float across = localMeters.x*invRatio;
    localMeters = along*toward + across*float2(toward.y,-toward.x);
}
// The three bands are identical to the evidence function, including
// rotation, drift, deck parallax and the half-texel centre convention.
float2 pointM = localMeters+float2(DeckX,DeckZ);
float2 a0 = (pointM.x*float2(.956,-.292)+pointM.y*float2(.292,.956))/5200.+(.5/512.);
float2 a1 = (pointM.x*float2(.616,-.788)+pointM.y*float2(.788,.616))/8300.+(.5/512.);
float2 a2 = (pointM.x*float2(.423,.906)+pointM.y*float2(-.906,.423))/37000.+(.5/512.);
float cover = 0., bank = 0., shade = 0., relief = 0.;
if (Threshold<1.) {
    float d0 = Texture2DSampleLevel(WeatherTile,WeatherTileSampler,a0,0.).r;
    float d1 = Texture2DSampleLevel(WeatherTile,WeatherTileSampler,a1,0.).r;
    float d2 = Texture2DSampleLevel(WeatherTile,WeatherTileSampler,a2,0.).r;
    float density = .40*d0+.33*d1+.27*d2;
    float edge = density-Threshold-clamp(dot(localMeters,float2(GradientX,GradientZ)),-.13,.13);
    float billow = Texture2DSample(WeatherTile,WeatherTileSampler,a0*7.1+.123).r-.5;
    float wisp = Texture2DSample(WeatherTile,WeatherTileSampler,a1*27.3+.441).r-.5;
    float fleck = Texture2DSample(WeatherTile,WeatherTileSampler,a0*61.+.581).r-.5;
    float detail = .38*billow+.23*wisp+.12*fleck;
    cover = smoothstep(-.025,.018,edge+.043*detail);
    bank = smoothstep(-.085,.074,edge);
    relief = saturate(.49+.78*edge+.87*detail+.35*(d0-d1));
    float offsetShade = Texture2DSampleLevel(WeatherTile,WeatherTileSampler,a0+float2(.065,.033),0.).r;
    shade = smoothstep(.005,.088,edge+.4*(offsetShade-d0))*deckVisible;
    cover *= deckVisible;
    bank *= deckVisible;
}
// The close formation is between the live turret and the distant deck.
// Only its opaque front faces write custom depth. Compare with the
// visible surface as well so a nearer occluder never opens a cloud hole.
// The shutter and every archived view leave ClosePatrol disabled.
if (ClosePatrol>.5 && PatrolRange.r>0. && PatrolRange.r<1.e5 &&
    abs(PatrolRange.r-EyeRange.r)<max(1.,EyeRange.r*.00015)) {
    cover=0.;
    bank=0.;
    shade=0.;
}
float sun = smoothstep(-6.,13.,SunAngle);
float thin = .029+.24*pow(saturate(1.-sin(el)),1.5);
float mist = saturate(thin+.034*Cloud+.061*(1.-ClearSight)+.087*bank);
float blur = saturate(.085+.215*max(0.,samples-.45)+.082*r2+.14*mist);
float noise = grain+.38*temporal;
if (Mode>.5) {
    // White-hot display. Distinguish the ocean from warm structures, retain
    // thermal inertia overnight, and show high, cold cloud tops as dark.
    float warm = .2+.45*y+.31*sqrt(saturate(pigment))+.13*Sheet.r-.135*green;
    warm = lerp(warm,.27+.09*sun+.05*y,water);
    warm = lerp(warm,.45,puffCover);
    float image = lerp(warm,.37,.31*mist)+.08*edges;
    image = lerp(image,.24-.12*relief,cover);
    image = .045+.905*smoothstep(.06,.96,image);
    return saturate((image+.019*noise).xxx);
}
float3 lens = lerp(rgb,mean,blur);
lens += clamp(.12*(y-dot(mean,luma)),-.014,.014)*(1.-smoothstep(.6,1.35,samples));
lens += (p.x*dx+p.y*dy)*float3(.083,0.,-.071)*r2;
lens = lerp(lens,dot(lens,luma).xxx,.072+.1*mist);
lens *= (1.-.018*r2*r2)*float3(1.004,.997,.989);
lens *= 1.-.24*shade;
lens = lerp(lens,mean,.14*water*smoothstep(.72,.98,y));
float3 hazeColour = lerp(float3(.084,.103,.132),float3(.646,.717,.802),sun);
lens = lerp(lens,hazeColour,mist);
float3 top = lerp(float3(.58,.64,.70),float3(1.,.991,.965),relief);
lens = lerp(lens,top,cover);
lens *= lerp(float3(.093,.123,.164),float3(1.,1.,1.),sun);
// Compress the civil-twilight toe after metering. Protect whites and colour
// ratios. The exercise's low-light flag, noise, and obscuration are separate.
float twilight = smoothstep(-6.,.25,SunAngle)*(1.-smoothstep(2.,11.,SunAngle));
float signal = saturate(dot(lens,luma));
float lowGain = lerp(1.,rsqrt(max(.022,signal)),.46*twilight);
lens *= 1.+(lowGain-1.)*(1.-smoothstep(.23,.62,signal));

// Detector saturation blooms around the original cue, including when the
// operator steers away. It does not affect radar or navigation frames.
if (Dazzle>.001) {
    float2 d = sensor+float2(AimEast,AimSouth)/max(1.,FieldMeters);
    float radius = (.16+.5*Dazzle)*length(float2(1.,SizePx.y/SizePx.x));
    float distanceRatio = length(d)/radius;
    float core = 1.-smoothstep(.41,.78,distanceRatio);
    float bloom = exp(-1.7*distanceRatio*distanceRatio);
    float bleed = exp(-abs(d.x)*56./radius)*exp(-abs(d.y)/radius);
    lens = lerp(lens,float3(.92,1.,.80),saturate(.63*Dazzle*bloom+.71*bleed));
    lens = lerp(lens,float3(1.,1.,.994),core);
}
float exposure = .013+.021*(1.-sun)+.009*mist;
return saturate(lens + noise*exposure+.002);
""", Mode=mode, UV=screen, SizePx=size, WeatherTile=tile, **uniforms, **taps)
assert edit.connect_material_property(effect, '', u.MaterialProperty.MP_EMISSIVE_COLOR)
assert assets.save_loaded_asset(mat, only_if_is_dirty=False)
u.log('Watchfloor saved M_Optics')
