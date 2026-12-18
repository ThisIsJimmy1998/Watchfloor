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
bool stone = Finish.y > .5;
float3 metres = stone ? float3(RockXY.xy,RockZ.x) : P.xyz*.01;
float2 p = metres.xy + float2(.32,.71)*metres.z;
if (stone) p = (p+float2(.56,-.64)*metres.z)*float2(1.73,2.14);
float v=0.;
float a=.50;
[unroll] for(int i=0;i<5;i++){
    float2 f=frac(p), q=floor(p);
    f=f*f*(3.-2.*f);
    float4 k=q.x+q.y*157.+float4(0.,1.,157.,158.);
    float4 r=frac(sin(k)*43758.5453);
    v+=a*lerp(lerp(r.x,r.y,f.x),lerp(r.z,r.w,f.x),f.y);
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
base = shader(noise + """
if (Mode > 1.5) return (0.08 + 0.8 * Thermal.y).xxx;
if (Mode > 0.5) return pow(saturate(Thermal.x),1.6).xxx;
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
     RockXY=node('TextureCoordinate',-960,1110,coordinate_index=2),
     RockZ=node('TextureCoordinate',-960,1320,coordinate_index=3))
link(base, prop.MP_BASE_COLOR)
link(rgb, prop.MP_ROUGHNESS, 'A')
mask = node('ComponentMask', -350, 300, r=True, g=False, b=False, a=False)
assert edit.connect_material_expressions(metal, '', mask, '')
link(mask, prop.MP_METALLIC)
link(shader("""
float3 air = Mode > .5 ? float3(1.,1.,1.) : float3(.64,.78,1.);
float weight = Mode > 1.5 ? .29 : .09+.23*saturate(.5+.5*N.z);
return Pigment * air * weight * Intensity;
""", 550, Pigment=base, Mode=sensor, Intensity=ambient, N=normal), prop.MP_EMISSIVE_COLOR)
finish()
