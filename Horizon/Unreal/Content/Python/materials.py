"""Generate native Unreal materials from source. Run with the PythonScript commandlet."""
import unreal as u

edit = u.MaterialEditingLibrary
assets = u.EditorAssetLibrary
prop = u.MaterialProperty


def begin(name, post=False):
    global mat
    folder = '/Game/Watchfloor'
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
    u.log('HORIZON saved ' + mat.get_name())


# Model colours are stored in linear space. Keep surface texture fixed in world metres.
noise = """
float2 p = P.xy * .01 + float2(.32,.71)*P.z*.01;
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
begin('M_Surface')
rgb = node('VertexColor', -900, -100)
wp = node('WorldPosition', -900, 160)
link(shader(noise + 'return Tint.rgb*(.85+.27*v);', -50, Tint=rgb, P=wp), prop.MP_BASE_COLOR)
link(rgb, prop.MP_ROUGHNESS, 'A')
finish()

begin('M_Lagoon')
mat.set_editor_property('tangent_space_normal', False)
rgb = node('VertexColor', -950, -340)
wp = node('WorldPosition', -950, -125)
time = node('Time', -950, 130)
link(shader(noise.replace('.01', '.00038') + 'return Tint.rgb*(.63+.68*v);', -250, Tint=rgb, P=wp), prop.MP_BASE_COLOR)
link(shader("""
float2 p=P.xy*.006;
float2 slope=float2(0.,0.);
float a=.083;
[unroll] for(int i=0;i<7;i++){
    float f=sin(p.x + cos(p.y*.56 + T*.57) * 1.78 + T*(.8+.3*i));
    slope+=a*float2(f, cos(p.y*1.83+f+T*1.16));
    p=mul(float2x2(1.2,.92,-.92,1.2),p)+float2(4.31,7.8);
    a*=.83;
}
return normalize(float3(slope,1.));
""", 120, P=wp, T=time), prop.MP_NORMAL)
link(node('Constant', -350, 400, r=.28), prop.MP_ROUGHNESS)
finish()

# These are visual game filters applied before the HUD. A saved exposure carries the same look.
begin('M_Optics', True)
scene = node('SceneTexture', -950, -300, scene_texture_id=u.SceneTextureId.PPI_POST_PROCESS_INPUT0)
uv = node('ScreenPosition', -950, -60)
mode = node('ScalarParameter', -950, 150, parameter_name='Band', default_value=0.)
quality = node('ScalarParameter', -950, 365, parameter_name='Quality', default_value=2.)
link(shader("""
float2 pix=UV.xy*float2(1792.,1008.);
float rnd=frac(52.982*frac(dot(floor(pix),float2(.06711,.005837))));
float y=dot(Lens.rgb,float3(.2126,.7152,.0722));
float edge=abs(ddx(y))+abs(ddy(y));
float vign=saturate(1.-dot(UV.xy-.5,UV.xy-.5)*.46);
float3 c=Lens.rgb;
if(Band>.5 && Band<1.5){
    float ir=saturate(.06+1.08*y+.25*(Lens.r-Lens.b)+.22*edge+.032*(rnd-.5));
    c=ir*float3(.95,.99,1.);
}
if(Band>1.5){
    float r=saturate(y*.79+edge*2.8);
    r=saturate(pow(r,1.28)*(.67+.87*rnd)+.032*rnd);
    c=r*float3(.92,.98,1.);
}
if(Quality<.5) c=float3(.32,.345,.36)+.11*rnd;
else if(Quality<1.5) c=lerp(c,float3(.46,.52,.55),.28)+.07*(rnd-.5);
return c*vign;
""", -100, Lens=scene, UV=uv, Band=mode, Quality=quality), prop.MP_EMISSIVE_COLOR)
finish()
