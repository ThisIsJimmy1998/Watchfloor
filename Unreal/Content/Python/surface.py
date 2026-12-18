"""Generate native Unreal materials from source. Run with the PythonScript commandlet."""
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
        assert edit.connect_material_expressions(src, '', n, key), key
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
bool sand = Finish.y > 2.5;
bool tree = !sand && Finish.y > 1.5;
bool stone = !sand && !tree && Finish.y > .5;
float3 metres = (stone || tree || sand) ? float3(RockXY.xy,RockZ.x) : P.xyz*.01;
float2 p = metres.xy + float2(.32,.71)*metres.z;
if (stone) p = (p+float2(.56,-.64)*metres.z)*float2(1.73,2.14);
if (tree) p = (p + float2(.19,.61)*metres.z)*float2(3.61,2.75);
if (sand) p = metres.xy*.109 + float2(54.,23.);
float v=0.;
float a=.50;
[unroll] for(int i=0;i<5;i++){
    float2 f=frac(p), q=floor(p);
    f=f*f*(3.-2.*f);
    float4 k=q.x+q.y*157.+float4(0.,1.,157.,158.);
    float4 r=frac(sin(k)*43758.5453);
    float noiseSample=lerp(lerp(r.x,r.y,f.x),lerp(r.z,r.w,f.x),f.y);
    if (sand) noiseSample=lerp(noiseSample,.5,smoothstep(.31,1.5,length(fwidth(p))));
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
base = shader(noise + """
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
     RockXY=local_xy, RockZ=local_z, Stand=crown, Tide=tide)
link(base, prop.MP_BASE_COLOR)
link(rgb, prop.MP_ROUGHNESS, 'A')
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
return Pigment * air * weight * Intensity;
""", 550, Pigment=base, Mode=sensor, Intensity=ambient, N=normal, Finish=metal), prop.MP_EMISSIVE_COLOR)
# Match the existing free-look branch motion. The supplied phases belong
# to watch time. A hold, a still camera or reduced motion sends zero bend.
link(shader("""
if (Finish.y < 1.5) return float3(0.,0.,0.);
if (Finish.y > 2.5) {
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
