"""Bake the ship wash material with Unreal's PythonScript commandlet."""
import unreal as u

edit = u.MaterialEditingLibrary
assets = u.EditorAssetLibrary
path = '/Game/Art/M_Wake'
if assets.does_asset_exist(path):
    material = assets.load_asset(path)
    edit.delete_all_material_expressions(material)
else:
    material = u.AssetToolsHelpers.get_asset_tools().create_asset(
        'M_Wake', '/Game/Art', u.Material, u.MaterialFactoryNew())
material.set_editor_property('two_sided', True)
# Keep the bubbles in the same depth, lighting and sensor pass as the ship.
# Masked blue-noise coverage resolves to a soft edge with the game's TAA,
# without sorting dozens of translucent strips through one another.
material.set_editor_property('blend_mode', u.BlendMode.BLEND_MASKED)
material.set_editor_property('dither_opacity_mask', True)
material.set_editor_property('opacity_mask_clip_value', .333)


def node(kind, x, y, **settings):
    obj = edit.create_material_expression(material, getattr(u, 'MaterialExpression' + kind), x, y)
    for key, value in settings.items():
        obj.set_editor_property(key, value)
    return obj


def expression(y, code, scalar=False, **inputs):
    pins = []
    for name in inputs:
        pin = u.CustomInput()
        pin.set_editor_property('input_name', name)
        pins.append(pin)
    custom = node('Custom', -470, y, code=code, inputs=pins, output_type=(
        u.CustomMaterialOutputType.CMOT_FLOAT1 if scalar else u.CustomMaterialOutputType.CMOT_FLOAT3))
    for name, source in inputs.items():
        assert edit.connect_material_expressions(source, '', custom, name)
    return custom


def noise(name, position, period):
    # Filter before wrapping. Both endpoints of an X lattice cell must
    # wrap together, including the cell straddling the end of the cycle.
    return f"""
float {name};
{{
    float2 uv = {position};
    float2 sizePx = fwidth(uv);
    float2 local = frac(uv);
    local = local*local*(3.-2.*local);
    uv = floor(uv);
    float4 tx = uv.x+float4(0.,1.,0.,1.);
    tx -= floor(tx/{period}.)*{period}.;
    float4 a = frac(tx*.1031);
    float4 b = frac((uv.y+float4(0.,0.,1.,1.))*.0973);
    float4 h = frac((a+.137)*b*113.759 + (a+b)*47.317);
    float n = lerp(lerp(h.x,h.y,local.x),lerp(h.z,h.w,local.x),local.y);
    {name} = (n-.5)*(1.-smoothstep(.25,1.32,length(sizePx)));
}}
"""


mask = node('TextureCoordinate', -1260, -470, coordinate_index=0)
plan = node('TextureCoordinate', -1260, -245, coordinate_index=1)
travel = node('ScalarParameter', -1260, -45, parameter_name='WashTravel', default_value=0.)
tint = node('VertexColor', -1260, 136)
detail = expression(-665, """
float2 p = Plan.xy;
// The 256 m travel phase translates the coarse boil by 16 lattice
// cells. Smaller eddies move faster and break up across its boundaries.
float2 drift = p + float2(Travel*(2./3.),0.);
""" + noise('boil', 'drift*float2(.09375,.216)', 16) + """
float2 r = p+float2(.75*Travel+boil*1.76,boil*2.9);
""" + noise('eddy', 'r*float2(.34375,.49)', 66) +
    noise('spray', 'r*(4./3.)+float2(eddy,-eddy)', 256) +
    noise('air', 'r*(16./3.)', 1024) + """
return float3(boil,eddy+.67*spray,spray+.55*air);
""", Plan=plan, Travel=travel)

opacity = expression(-220, """
// UV0.y already falls off towards both margins. Keep the front of each
// travelling crest coherent and erode its skirt, without punching holes
// across the centre when the camera is a long way above the vessel.
float ridge = saturate(abs(Shape.x));
float bubbles = saturate(Shape.y);
float fleck = .83*Patch.x+.77*Patch.y+.44*Patch.z;
float edge = smoothstep(.0,.65,ridge+.28*fleck)*saturate(5.*ridge);
float plume = lerp(sqrt(bubbles),bubbles,.34);
float body = saturate(.79+.31*fleck+.16*ridge);
float front = Shape.x<0. ? .17*ridge*sqrt(bubbles) : 0.;
return saturate(edge*(plume*body+front));
""", scalar=True, Shape=mask, Patch=detail)
pigment = expression(50, """
float ridge = saturate(abs(Shape.x));
float froth = dot(Tint.rgb,float3(.22,.53,.25));
float turbulence = .37*Patch.x+.41*Patch.y+.54*Patch.z;
float lip = Shape.x<0. ? .16*ridge : 0.;
float gas = saturate(.72*Shape.y+.33*froth+.10*ridge+lip+turbulence);
float3 bubbles = lerp(float3(.025,.095,.112),float3(.78,.89,.86),gas);
return bubbles*(.64+.36*ridge);
""", Tint=tint, Patch=detail, Shape=mask)
normal = expression(348, """
return normalize(float3(Patch.yz*.36,1.));
""", Patch=detail)
for source, prop in ((opacity, u.MaterialProperty.MP_OPACITY_MASK),
                     (pigment, u.MaterialProperty.MP_BASE_COLOR),
                     (normal, u.MaterialProperty.MP_NORMAL),
                     (node('Constant', -300, 550, r=.57), u.MaterialProperty.MP_ROUGHNESS),
                     (node('Constant', -300, 720, r=.17), u.MaterialProperty.MP_SPECULAR)):
    assert edit.connect_material_property(source, '', prop)
assert assets.save_loaded_asset(material, only_if_is_dirty=False)
u.log('Watchfloor saved M_Wake')
