"""Generate native Unreal materials from source. Run with the PythonScript commandlet."""
from pathlib import Path
import unreal as u

edit = u.MaterialEditingLibrary
assets = u.EditorAssetLibrary
prop = u.MaterialProperty


def begin(name, post=False):
    global mat
    folder = '/Game/Camera'
    path = folder + '/' + name
    if assets.does_asset_exist(path):
        mat = assets.load_asset(path)
        edit.delete_all_material_expressions(mat)
    else:
        mat = u.AssetToolsHelpers.get_asset_tools().create_asset(name, folder, u.Material, u.MaterialFactoryNew())
    if post:
        mat.set_editor_property('material_domain', u.MaterialDomain.MD_POST_PROCESS)
    else:
        mat.set_editor_property('two_sided', True)


def node(kind, x, y, **values):
    n = edit.create_material_expression(mat, getattr(u, 'MaterialExpression'+kind), x, y)
    for k, v in values.items():
        n.set_editor_property(k, v)
    return n


def shader(code, y, **sources):
    inputs = []
    for key in sources:
        pin = u.CustomInput()
        pin.set_editor_property('input_name', key)
        inputs.append(pin)
    n = node('Custom', -370, y, inputs=inputs, code=code,
             output_type=u.CustomMaterialOutputType.CMOT_FLOAT3)
    for key, src in sources.items():
        expression, output = src if isinstance(src, tuple) else (src, '')
        assert edit.connect_material_expressions(expression, output, n, key), key
    return n


def link(n, output, port=''):
    assert edit.connect_material_property(n, port, output), str(output)


def finish():
    assert assets.save_loaded_asset(mat, only_if_is_dirty=False)
    u.log('WATCHCAMERA saved ' + mat.get_name())


# Model colours are stored in linear space. Keep surface texture fixed in world metres.
noise = """
// For shoreline pieces keep the grain in object space when the sensor
// recentres the entire scene. Local coordinates are in authored metres.
bool pavement = Finish.y > 4.5;
bool sand = !pavement && Finish.y > 2.5;
bool tree = Finish.y > 1.5 && Finish.y < 2.5;
bool stone = Finish.y > .5 && Finish.y < 1.5;
float3 metres = (stone || tree || sand || pavement) ? float3(RockXY.xy,RockZ.x) : P.xyz*.01;
float2 p = metres.xy + float2(.32,.71)*metres.z;
if (stone) p = (p+float2(.56,-.64)*metres.z)*float2(1.73,2.14);
if (tree) p = (p + float2(.19,.61)*metres.z)*float2(3.61,2.75);
if (pavement) p = metres.xy*.261;
if (sand) p = metres.xy*.109 + float2(54.,23.);
float v=0.;
float a=.50;
[unroll] for(int i=0;i<5;i++){
    float2 f=frac(p), q=floor(p);
    f=f*f*(3.-2.*f);
    float4 k=q.x+q.y*157.+float4(0.,1.,157.,158.);
    float4 r=frac(sin(k)*43758.5453);
    float noiseSample=lerp(lerp(r.x,r.y,f.x),lerp(r.z,r.w,f.x),f.y);
    if (sand || pavement) noiseSample=lerp(noiseSample,.5,smoothstep(.31,1.5,length(fwidth(p))));
    v+=a*noiseSample;
    p=mul(float2x2(1.61,1.27,-1.27,1.61),p)+11.;
    a*=.54;
}
"""
begin('M_Sensor')
rgb = node('VertexColor', -960, -180)
wp = node('WorldPosition', -960, 280)
sensor = node('ScalarParameter', -960, 0, parameter_name='Sensor')
ambient = node('ScalarParameter', -960, 510, parameter_name='Sky', default_value=1.0)
tone = node('TextureCoordinate', -960, 140)
metal = node('TextureCoordinate', -960, 690, coordinate_index=1)
normal = node('PixelNormalWS', -960, 900)
local_xy = node('TextureCoordinate',-960,1110,coordinate_index=2)
local_z = node('TextureCoordinate',-960,1320,coordinate_index=3)
crown = node('VectorParameter',-960,1550,parameter_name='CrownTint',
             use_custom_primitive_data=True,primitive_data_index=0)
bend = node('VectorParameter',-960,1770,parameter_name='Bend',
            use_custom_primitive_data=True,primitive_data_index=4)
flutter = node('VectorParameter',-960,1990,parameter_name='Flutter',
               use_custom_primitive_data=True,primitive_data_index=8)
tide = node('ScalarParameter', -960, 2210, parameter_name='BeachClock')
folder = Path(u.Paths.convert_relative_path_to_full(u.Paths.project_content_dir())) / 'Python'
weather = node('VectorParameter', -960, 2440, parameter_name='RainFilm',
               default_value=u.LinearColor(0., 0., 0., 0.))
observer = node('VectorParameter', -960, 2880, parameter_name='Observer',
                default_value=u.LinearColor(0., 0., 1., 0.))
hall_base, hall_glow = (folder / 'hall.ush').read_text().split('// HALL_EMISSIVE')
base = shader(hall_base + noise + """
if (Finish.y > 9.5) {
    // Yulin. The local grid follows the original joint strips and rail
    // centres. In particular, both views of the east wharf share one grid.
    int yard = (int)floor(Finish.y - 1.5);
    float2 q = metres.xy;
    float pixel = max(.001,length(fwidth(q)));
    float coarse = 1.-smoothstep(1.3,6.,pixel);
    float detail = 1.-smoothstep(.14,.91,pixel);
    float fine = 1.-smoothstep(.03,.21,pixel);
    float stain = v-.51;
    float fleck = frac(sin(dot(floor(q*16.),float2(31.67,75.13)))*4124.178)-.5;
    // Stained vertical shuttering with a dark algae band just above water.
    float wet = 1.-smoothstep(.43,1.92,metres.z+.96*stain);
    float2 slab = yard==8 ? float2(6.,6.) : float2(10.,10.);
    float rail = 1.e4;
    float rim = 1.e4;
    float groove = 1.e4;
    if (yard==9) {
        rim = min(-196.-q.y,640.-abs(q.x));
        rail = abs(q.y+205.);
    } else if (yard==10) {
        float wall = abs(abs(q.x+230.)-100.)-20.;
        rim = min(-150.-q.y,max(-345.-q.y,wall));
        if (q.y > -350.) rail = abs(wall-11.);
    } else if (yard==11 || yard==12 || yard==13) {
        // All fingers use x across and y along the length of the pier.
        slab = yard==11 ? float2(6.,7.6) : yard==12 ? float2(5.,8.) : float2(6.3,12.6);
        rim = (yard==11 ? 9. : yard==12 ? 7. : 19.)-abs(q.x);
        groove = abs(q.x+(yard==11 ? 2.5 : yard==12 ? 0. : 5.4));
    } else if (yard==15) {
        rim = -540.-q.x;
        rail = abs(q.x+552.);
    }
    float2 uv = q/slab;
    float2 cell = floor(uv);
    float2 side = (.5-abs(frac(uv)-.5))*slab;
    float gap = min(side.x,side.y);
    float4 batch = frac(sin(dot(cell,float2(37.97,58.31))+float4(18.,35.,49.,71.))*12953.27);
    float pour = frac(sin(dot(floor(cell/float2(3.,6.)),float2(68.14,21.48)))*3174.12);
    float seamLine = 1.-smoothstep(.015,.069+.17*pixel,gap);
    float chip = 1.-smoothstep(.019,.24+.27*stain,gap);
    float crack = abs(dot(side,float2(.8+batch.y,1.))-.54-2.3*batch.x+.33*stain+.1*fleck);
    float split = (1.-smoothstep(.01,.03+.23*pixel,crack))*step(.59,batch.z);
    float joint = .29*seamLine*coarse + detail*(.16*chip+.41*split);
    // Sea spray, wheel wear at the crane track, and rust bleeding off
    // utility covers. No marks related to the current exercise variant.
    float salt = 1.-smoothstep(.09,3.2,rim+.81*stain);
    float rust = 1.-smoothstep(.25,1.78,min(groove,abs(rail-5.25))+.78*stain);
    float grime = .19*salt + .13*(1.-smoothstep(0.,6.1,rail)) + .21*rust;
    float dark = smoothstep(.08,.34,stain+.095*fleck*fine);
    float aggregate = .97+.44*stain+.31*fleck*fine;
    float3 hue = lerp(float3(.89,.94,.99),float3(1.14,1.045,.90),.5+(pour-.5)*coarse);
    float wear = (batch.x-.5)*.24+(pour-.5)*.23+.093*step(.929,batch.w);
    aggregate += coarse*wear-.17*dark-grime*(.93+stain)-joint;
    hue *= lerp(float3(1.,1.,1.),float3(1.09,.92,.78),rust);
    // The irregular work cut beside the pontoon is reclaimed sand. No
    // expansion joints. A pair of compacted tracks follows the yard.
    if (yard==14) {
        float track = abs(abs(q.x-751.+.21*(q.y+334.)+2.4*stain)-1.13);
        float sandRut = (1.-smoothstep(.11,.52+.12*pixel,track))*coarse;
        float grading = sin(dot(q,float2(1.8,6.4))+.94*stain+.52*fleck);
        float raked = grading*(1.-smoothstep(.09,.51,pixel));
        aggregate = .98+.32*stain-.16*sandRut+.32*fleck*fine+.037*raked;
        hue = lerp(float3(.93,.92,.87),float3(1.09,1.04,.96),smoothstep(.12,.83,v));
        joint=0.;
    }
    if (Mode > 1.5) return (.08+.8*saturate(Thermal.y+.031*stain-.035*wet-.02*grime)).xxx;
    if (Mode > .5) return (pow(Thermal.x,1.6)*max(.45,1.+.44*stain+.52*joint-.13*wet)).xxx;
    return Tint.rgb*hue*clamp(aggregate,.27,1.55)*lerp(float3(1.,1.,1.),float3(.28,.39,.32),wet);
}
if (pavement) {
    // On a vertical edge the in-plane coordinate is constant across
    // the whole riser. A slab joint there would paint it solid black.
    if (Mode < .5 && abs(N.z) < .45) return Tint.rgb*(.82+.16*(v-.52));
    // Use the same metre axes as the runway and painted stand guides.
    // 5/6 are the two aprons, 7 runway, 8 taxiways and 9 asphalt overruns.
    float2 q = metres.xy;
    bool west = Finish.y < 5.5;
    bool apron = Finish.y < 6.5;
    bool runway = !apron && Finish.y < 7.5;
    bool tar = Finish.y > 8.5;
    float pixel = max(.001,length(fwidth(q)));
    float detail = 1.-smoothstep(.12,.78,pixel);
    float fine = 1.-smoothstep(.03,.22,pixel);
    float visible = 1.-smoothstep(1.2,6.,pixel);
    float2 slab = apron ? float2(7.5,7.5) : (tar ? float2(27.,3.) : float2(6.,5.));
    float2 uv = q/slab;
    float2 cell = floor(uv);
    float2 corner = abs(frac(uv)-.5)*slab;
    float2 sides = .5*slab-corner;
    float gap = min(sides.x,sides.y);
    float4 pour = frac(sin(dot(cell,float2(13.57,85.63))+float4(3.,7.,19.,31.))*12648.74);
    float age = frac(sin(dot(floor(cell/float2(6.,3.)),float2(15.72,103.21)))*4391.23);
    float mottling = v-.512;
    float grain = frac(sin(dot(floor(q*14.),float2(13.3,41.27)))*12535.54)-.5;
    float edge = 1.-smoothstep(.014,.065+.14*pixel,gap);
    float eroded = (1.-smoothstep(.016,.21+.19*mottling,gap))*detail;
    float split = abs(dot(sides,float2(.52+.65*pour.y,1.))-.51-1.37*pour.z+.38*mottling+.09*grain);
    float fracture = (1.-smoothstep(.004,.021+.34*pixel,split))*detail*step(.69,pour.x);
    float seam = (tar ? .22 : .41)*edge*visible + eroded*(.12+.15*mottling) + .38*fracture;
    // Accumulated tyre rubber on the approaches and broken wheel paths
    // along the active lanes. No dependence on today's aircraft occupancy.
    float track = 0.;
    float2 wear = float2(q.x*.021,q.y*2.34)+float2(.13,.24)*mottling;
    float2 w = floor(wear), f = frac(wear);
    f=f*f*(3.-2.*f);
    float4 streak = frac(sin(w.x+w.y*151.+float4(0.,1.,151.,152.))*4901.27);
    float abrasion = lerp(lerp(streak.x,streak.y,f.x),lerp(streak.z,streak.w,f.x),f.y);
    if (runway) {
        float endDist = min(q.x,3000.-q.x);
        float contact = smoothstep(90.,290.,endDist)*(1.-smoothstep(350.,1110.,endDist));
        float tyres = abs(abs(q.y-30.)-3.4);
        track = contact*(1.-smoothstep(.7,6.,tyres))*(.18+.69*abrasion);
    } else if (!tar) {
        float lane = abs(q.y-11.5);
        if (apron) lane = west ? min(abs(q.y-42.),min(abs(q.y-130.),abs(q.y-192.))) : abs(q.y-82.);
        float wheel = abs(lane-1.91+.32*mottling);
        track = .17*(1.-smoothstep(.12,.91,wheel))+.094*(1.-smoothstep(.15,4.9,lane));
        if (apron && west) {
            float2 bay = float2(fmod(abs(q.x),100.)-50.,q.y-(q.y<130. ? 90. : 170.));
            float drip = length((bay-float2(1.35,5.8))*float2(1.24,.78))+2.7*mottling;
            track += .46*(1.-smoothstep(.35,2.15,drip))+.14*(1.-smoothstep(1.,8.1,length(bay)));
        }
    }
    float stain = saturate(track*(.81+.91*mottling));
    if (Mode > 1.5) return (.08+.8*saturate(Thermal.y+.028*mottling+.015*stain+.021*(pour.z-.5)*visible)).xxx;
    if (Mode > .5) return (pow(Thermal.x,1.6)*max(.35,1.+.32*mottling+.7*seam)).xxx;
    float fresh = step(.935,pour.w)*visible;
    float scoring = sin(63.7*q.x+.91*grain)*fine;
    float sun = 1.04+.19*mottling+.12*(abrasion-.5)*detail+.048*scoring+.23*grain*fine;
    sun += visible*(.18*(pour.x-.5)+.13*(age-.5)-.165*fresh);
    float3 tint = lerp(float3(.94,.98,1.04),float3(1.13,1.03,.91),.5+visible*(age-.5));
    return Tint.rgb*tint*max(.18,sun-seam)*(1.-.69*stain)*(1.+.095*Low);
}
if (sand) {
    // The coast coordinate follows the game contour from the nearest
    // dry shoulder (0) to the original waterline (1). Keep the cay bare.
    bool cay = Finish.y > 3.5;
    float beach = RockZ.y;
    float h = metres.z;
    float pixel = length(fwidth(metres.xy));
    // Overlapping offsets near the narrow tip of the cay can give two
    // profiles at the same elevation. Follow the continuous height there.
    if (cay) beach = saturate(1.-.42*h-.19*h*h);
    float patch = v-.515;
    float wet = (1.-smoothstep(.10,.93+.69*patch,h))*smoothstep(.0,.15,beach);
    float edge = cay ? 1. : smoothstep(.09,.44,beach+.49*patch);
    if (Mode > 1.5) return (.08+.8*saturate(Thermal.y*(1.+.14*patch)-.05*wet)).xxx;
    if (Mode > .5) {
        float signal = lerp(Thermal.x,cay ? Thermal.x : .25,edge);
        return (pow(saturate(signal),1.6)*max(.35,1.+1.42*patch)).xxx;
    }
    float ridge = dot(metres.xy,float2(9.43,5.72))+v*14.;
    float wave = sin(ridge)*(1.-smoothstep(.06,.32,pixel));
    float grain = frac(sin(dot(floor(metres.xy*18.),float2(2.41,57.9)))*4179.);
    float grains = (grain-.5)*(1.-smoothstep(.017,.13,pixel));
    float3 dry = cay ? Tint.rgb : float3(.606,.507,.358);
    float3 grit = lerp(float3(.68,.55,.45),float3(1.21,1.19,1.09),smoothstep(.16,.82,v));
    float3 shore = dry*grit*(.996+.052*wave+.24*grains);
    // Broken seams of washed-up leaves and darker shell fragments.
    float seamCoord = beach+.24*patch+.006*wave+.024*grains;
    float band = (1.-smoothstep(.006,.058+pixel*.013,abs(seamCoord-.57))) +
                 .48*(1.-smoothstep(.004,.034+pixel*.011,abs(seamCoord-.73)));
    shore *= 1.-.49*saturate(band)*smoothstep(.31,.74,v+.32*grains)*(1.-smoothstep(.4,2.,pixel));
    shore *= lerp(float3(1.,1.,1.),float3(.49,.55,.58),wet);
    // Both phases wrap exactly on the water pass clock. No editor time
    // drives the thin trailing edge of foam in a held or rewound pass.
    float surge = sin(6.2831853*.50*Tide+4.1*v+metres.x*.071);
    float curl = sin(6.2831853*.625*Tide+7.3*v+metres.y*.16);
    float wash = h-.21-.124*surge-.084*curl-.32*patch+.04*wave+.128*grains;
    float froth = (1.-smoothstep(.017,.10+.07*pixel,abs(wash)))+.42*(1.-smoothstep(-.23,.04,wash));
    froth *= smoothstep(.21,.62,v+.43*grains)*(1.-smoothstep(.4,2.4,pixel));
    shore = lerp(shore,float3(.79,.91,.86),saturate(froth));
    // Follow the wooded hillside all the way inland. Overlay the broader
    // forest stands with broken crowns and leaf-scale dappled light.
    float2 grove = metres.xy*.013 + float2(.42,.71)*metres.z*.024;
    if (edge >= .9999) return shore;
    float4 foliage = 0.;
    float leafShade = 0.;
    float leafWeight = .55;
    [unroll] for (int j=0;j<7;++j) {
        float2 f=frac(grove), g=floor(grove);
        f=f*f*(3.-2.*f);
        float4 k=g.x+g.y*173.+float4(0.,1.,173.,174.);
        float4 r=frac(sin(k)*32481.59);
        float shade=lerp(lerp(r.x,r.y,f.x),lerp(r.z,r.w,f.x),f.y);
        shade=lerp(shade,.5,smoothstep(.34,1.5,length(fwidth(grove))));
        if (j<4) foliage[min(j,3)]=shade;
        else {
            leafShade += leafWeight*(shade-.5);
            leafWeight *= .61;
        }
        // Distort each finer scale with the larger clearings above it.
        float2 offset=float2(shade-.5,patch)*(j>1 ? 1.6 : .51);
        grove=mul(float2x2(3.71,2.32,-2.32,3.71),grove)*(j>2 ? .48 : 1.)+19.4+offset;
    }
    float cover = smoothstep(.22,.78,dot(foliage.xy,float2(.62,.38))-.12*patch);
    float lightGap = smoothstep(.18,.78,dot(foliage.zw,float2(.46,.29))+.125+.54*patch+.84*leafShade);
    float3 scrub = Tint.rgb*lerp(float3(.62,.78,.39),float3(.12,.31,.24),cover);
    scrub *= (.35+.91*lightGap)*(.64+.53*foliage.w+.92*leafShade);
    float3 litter = float3(.132,.103,.057)*(.35+1.32*foliage.z);
    scrub = lerp(scrub,litter,smoothstep(.67,.94,foliage.y-.34*patch)*.48);
    return lerp(scrub,shore,edge);
}
if (Mode > 1.5) return (0.08 + 0.8 * Thermal.y).xxx;
if (Mode > 0.5) return pow(saturate(Thermal.x),1.6).xxx;
if (tree) {
    float blade = smoothstep(.002,.052,Tint.g-Tint.r);
    float sun = smoothstep(.18,.83,v);
    float3 leaf = lerp(float3(.73,.82,.83),float3(1.33,1.22,.96),sun);
    float3 tint = lerp(float3(1.,1.,1.),clamp(Stand.rgb,.25,1.88),blade);
    return Tint.rgb*tint*lerp((.76+.47*v).xxx,leaf,blade);
}
if (stone) {
    // Larger mineral patches break into narrow fissures and chalky
    // inclusions. Suppress the finest strata below pixel scale.
    float3 q = metres;
    float bed = dot(q,float3(.36,-.52,3.95)) + v*2.5;
    float fine = 1.-smoothstep(.17,.57,fwidth(bed));
    float seam = abs(frac(bed)-.5);
    float fracture = (1.-smoothstep(.028,.114,seam))*fine;
    float chalk = smoothstep(.58,.79,v);
    float3 mineral = lerp(float3(.62,.68,.67),float3(1.36,1.23,1.08),smoothstep(.23,.78,v));
    return Tint.rgb*mineral*(1.-.43*fracture)+float3(.054,.049,.041)*chalk;
}
return Tint.rgb * (.82+.34*v);
""", -100, Tint=rgb, P=wp, Mode=sensor, Thermal=tone, Finish=metal,
     RockXY=local_xy, RockZ=local_z, Stand=crown, Tide=tide,
     Plan=local_xy, Detail=local_z, Climate=weather, N=normal, Low=(observer,'A'))
# Keep a single capture, material and depth for dry and rainy days.
# The snippets below are embedded into M_Sensor by the commandlet.
phase = node('VectorParameter', -960, 2660, parameter_name='RainImpact',
             default_value=u.LinearColor(0., 0., 0., 0.))
lamps = node('VectorParameter', -960, 3100, parameter_name='SurfaceLights',
             default_value=u.LinearColor(0., 0., 0., 0.))
coordinates = """
float3 metres = float3(Plan.xy, Level.x);
float pixel = max(.001,max(length(ddx(metres)),length(ddy(metres))));
float film = Climate.x;
float rain = Climate.y;
"""
moisture = shader(coordinates + """
[branch] if (Mode>.5 || film<=0. || Finish.y < -1.5) return float3(0.,0.,0.);
[branch] if (Finish.y>4.5)
""" + (folder / 'paving_rain.ush').read_text() + """
else
""" + (folder / 'exposed_rain.ush').read_text(),
    1550, Climate=weather, Mode=sensor, Finish=metal, N=normal,
    Pigment=base, Plan=local_xy, Level=local_z)
rings = shader(coordinates + """
[branch] if (rain<=0. || Wet.z<=0.) return float3(0.,0.,0.);
""" + (folder / 'rain_rings.ush').read_text(),
    1900, Climate=weather, N=normal, Impact=phase, Wet=moisture, Plan=local_xy, Level=local_z)
damp = shader("""
float3 tint = float3(.62,.67,.72);
return Dry * lerp(float3(1.,1.,1.),tint,Wet.x) * (1.-.29*Wet.y);
""", 2300, Dry=base, Wet=moisture)
link(damp, prop.MP_BASE_COLOR)
sheen = shader("""
if (Finish.y < -1.5 && Mode < .5) {
    float sheet = Detail.y;
    float hallRoughness = (sheet > 8.5 && sheet < 10.5) ? .19 : .68-.29*saturate(Climate.x);
    return hallRoughness.xxx;
}
float damp = min(Dry, .39);
float film = lerp(.105,.24,saturate(Climate.y));
float r = lerp(Dry,damp,Wet.x);
return lerp(r,min(r,film),Wet.y).xxx;
""", 2540, Dry=(rgb,'A'), Climate=weather, Wet=moisture, Finish=metal, Detail=local_z, Mode=sensor)
rough = node('ComponentMask', 60, 2540, r=True, g=False, b=False, a=False)
assert edit.connect_material_expressions(sheen, '', rough, '')
link(rough, prop.MP_ROUGHNESS)
mask = node('ComponentMask', -350, 300, r=True, g=False, b=False, a=False)
assert edit.connect_material_expressions(metal, '', mask, '')
link(mask, prop.MP_METALLIC)
link(shader("""
float3 air = Mode > .5 ? float3(1.,1.,1.) : float3(.64,.78,1.);
float weight = Mode > 1.5 ? .29 : .09+.23*saturate(.5+.5*N.z);
if (Finish.y > 1.5 && Finish.y < 2.5 && Mode < .5) {
    // Dappled sky illumination reaches the lower faces of thin foliage.
    weight += .16*smoothstep(.003,.067,Pigment.g-Pigment.r);
}
float3 matte = Pigment * air * weight * Intensity;
""" + hall_glow + """
// Low airfield views use the same linear sky fill on the horizontal
// concrete as the interactive camera. Do not change other sensor bands.
if (Mode < .5 && Finish.y >= 4.5 && Finish.y < 9.5) {
    float3 skyFill = lerp(float3(.156297,.143490,.113446),float3(.198613,.246952,.318310),saturate(.5+.5*N.z));
    matte = lerp(matte,Pigment*skyFill*Intensity,saturate(Low));
}
// Match model-lights.js for opaque lenses in a held exposure. These
// triangles own their normal and depth. The lens still adds the halo.
float level = max(Lamps.x,.653*Lamps.z);
[branch] if (Mode < .5 && level > .001 && Detail.y < -8.5) {
    int coat = int(floor(-Detail.y+.5));
    if (coat == 9) {
        float facing = saturate(dot(N,ToEye.rgb));
        matte += level * float3(1.,.916,.735) * (.42+1.26*facing*facing);
    } else if (coat == 10) {
        float peak = max(Lens.r,max(Lens.g,Lens.b));
        matte += level * .457 * Lens.rgb / max(.04,peak);
    } else if (coat == 11) {
        matte += Lamps.x * float3(.457,.338,.201)*(.81+.17*sin((13.*Plan.x+Plan.y)/5.1));
    } else if (coat == 12) {
        float pulse = max(0.,cos(7.854*Lamps.y+12.*Plan.y/5.1));
        matte += level * float3(1.,.366,.042)*(.146+1.36*pow(pulse,5.));
    }
}
[branch] if (Mode>.5 || Climate.x<=0.) return matte;
// A sky reflection is strongest on a low look across standing water.
// Use the real observation angle for a rectified orbital projection.
float3 normal = normalize(N+float3(Rings.xy,0.));
float angle = saturate(dot(normal,ToEye.rgb));
float3 bounce = reflect(-ToEye.rgb,normal);
float grazing = pow(1.-angle,5.);
float facingSky = smoothstep(-.04,.23,bounce.z);
float3 low = float3(.47,.55,.61);
float3 zenith = lerp(float3(.12,.22,.35),float3(.36,.40,.45),Climate.z);
float3 sky = lerp(low,zenith,sqrt(saturate(bounce.z)));
float reflection = facingSky * Wet.y * (.135+.43*grazing);
float sparkle = Rings.z*(.08+.25*Wet.y);
return matte + Intensity*(sky*reflection + air*sparkle);
""", 550, Pigment=damp, Mode=sensor, Intensity=ambient, N=normal, Finish=metal,
     Wet=moisture, Climate=weather, Rings=rings, ToEye=observer,
     Lamps=lamps, Plan=local_xy, Detail=local_z, Lens=rgb, Low=(observer,'A')), prop.MP_EMISSIVE_COLOR)
# Match the existing free-look branch motion. The supplied phases belong
# to watch time. A hold, a still camera or reduced motion sends zero bend.
link(shader("""
if (Finish.y < -1.5 || (Finish.y > -.5 && Finish.y < 1.5)) return float3(0.,0.,0.);
if (Finish.y > 2.5 || Finish.y < -.5) {
    // Centre drop is in the transform. Apply the remaining linear and
    // quadratic terms per vertex, in metres, before depth capture.
    float2 q = Plan.xy;
    float drop = dot(q,Breeze.xy)+dot(q*q,Wave.xy);
    return float3(0.,0.,-100.*drop);
}
float h = max(0.,Z.x*Z.y);
float tip = saturate(.79*h);
float ripple = sin(Breeze.z + dot(Plan.xy*Z.y,float2(4.8,6.4)));
return float3(h*tip*(Breeze.xy + Wave.xy*tip*ripple),0.);
""", 1100, Finish=metal, Z=local_z, Plan=local_xy, Breeze=bend, Wave=flutter),
     prop.MP_WORLD_POSITION_OFFSET)
finish()
