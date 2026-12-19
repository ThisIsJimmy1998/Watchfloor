"""Build the optical whitewater material using the Unreal Python commandlet."""
import unreal as u

edit = u.MaterialEditingLibrary
assets = u.EditorAssetLibrary
prop = u.MaterialProperty
path = '/Game/Camera/M_Wash'
if assets.does_asset_exist(path):
    mat = assets.load_asset(path)
    edit.delete_all_material_expressions(mat)
else:
    mat = u.AssetToolsHelpers.get_asset_tools().create_asset(
        'M_Wash', '/Game/Camera', u.Material, u.MaterialFactoryNew())
mat.set_editor_property('two_sided', True)
mat.set_editor_property('blend_mode', u.BlendMode.BLEND_MASKED)
mat.set_editor_property('opacity_mask_clip_value', .5)


def node(kind, x, y, **values):
    n = edit.create_material_expression(mat, getattr(u, 'MaterialExpression'+kind), x, y)
    for key, value in values.items():
        n.set_editor_property(key, value)
    return n


def shader(code, x, y, **sources):
    pins = []
    for key in sources:
        pin = u.CustomInput()
        pin.set_editor_property('input_name', key)
        pins.append(pin)
    out = node('Custom', x, y, inputs=pins, code=code,
               output_type=u.CustomMaterialOutputType.CMOT_FLOAT3)
    for key, source in sources.items():
        assert edit.connect_material_expressions(source, '', out, key)
    return out


def link(n, output):
    assert edit.connect_material_property(n, '', output)


pigment = node('VertexColor', -1560, -500)
mask = node('TextureCoordinate', -1560, -250)
xy = node('TextureCoordinate', -1560, 20, coordinate_index=2)
z = node('TextureCoordinate', -1560, 270, coordinate_index=3)
flow = node('VectorParameter', -1560, 550, parameter_name='Flow',
            use_custom_primitive_data=True, primitive_data_index=0)
sky = node('ScalarParameter', -760, 460, parameter_name='Sky', default_value=1.0)
# Flow.y follows the game clock. All three octaves tile over 256 units of
# advection. The shader never reads editor time or the render frame number.
field = shader("""
float2 q = Plan.xy;
float phase = Motion.y;
float seed = Motion.z*256.;
float pixel = max(length(ddx(q)),length(ddy(q)));
float2 swirl = float2(sin(q.y*1.17+q.x*.38+seed),cos(q.x*.83-q.y*2.5-seed));
float2 uv = q * float2(1.,2.2) + float2(phase,seed) + .32*swirl;
float3 rolls = float3(0.,0.,0.);
[unroll] for(int i=0;i<3;i++) {
    float2 f=frac(uv), b=floor(uv);
    f=f*f*(3.-2.*f);
    float4 x=frac((b.x+float4(0.,1.,0.,1.))/256.)*256.;
    float4 y=frac((b.y+float4(0.,0.,1.,1.))/256.)*256.;
    float4 r=frac(sin(x*12.94+y*36.781)*18453.25);
    float a=lerp(lerp(r.x,r.y,f.x),lerp(r.z,r.w,f.x),f.y);
    rolls[i]=lerp(a,.5,smoothstep(.21,1.32,pixel));
    uv=uv*3.+float2(39.,7.)+a*.72;
    pixel*=3.;
}
float holes = dot(rolls,float3(.5,.31,.19));
float walls = 1.-smoothstep(.012,.14,abs(holes-.51));
float cover = MaskUV.y * (.43+.67*Motion.x);
float opacity = cover + (holes-.51)*.81 + .10*walls;
return float3(opacity, saturate(.12+holes*.93+.14*walls), rolls.z);
""", -1040, -80, Plan=xy, Motion=flow, MaskUV=mask)
coverage = node('ComponentMask', -450, 160, r=True, g=False, b=False, a=False)
assert edit.connect_material_expressions(field, '', coverage, '')
link(coverage, prop.MP_OPACITY_MASK)
base = shader("""
float3 white = float3(.82,.95,.99);
float3 aerated = float3(.075,.32,.34);
float3 tint = lerp(aerated, Pigment.rgb, .43+.54*Lace.y);
return lerp(tint,white,.44*saturate(Lace.z*1.3-.24))*(.58+.41*Lace.y);
""", -680, -430, Pigment=pigment, Lace=field)
link(base, prop.MP_BASE_COLOR)
link(node('Constant', -380, -115, r=.57), prop.MP_ROUGHNESS)
link(shader("return Tint.rgb*float3(.21,.27,.32)*Intensity;", -370, 360,
            Tint=base, Intensity=sky), prop.MP_EMISSIVE_COLOR)
# Short travelling ripples tip the folded crest. Never move the wake in
# front of the ship, and keep the root of each sheet at the waterline.
link(shader("""
float2 q=Plan.xy;
float angle = 6.2831853*(Motion.y*(37./256.) + Motion.z);
float roll = sin(q.x*.84+q.y*1.07+angle)+.46*cos(2.3*q.x-3.*q.y+3.*angle);
float lift = saturate(Level.x*2.3)*Motion.x;
return float3(0., 5.8*sin(q.x*.65+angle)*lift, 5.7*roll*lift);
""", -370, 720, Plan=xy, Level=z, Motion=flow), prop.MP_WORLD_POSITION_OFFSET)
assert assets.save_loaded_asset(mat, only_if_is_dirty=False)
u.log('WATCHCAMERA saved M_Wash')
