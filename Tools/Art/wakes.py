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


def expression(y, code, scalar=False, four=False, **inputs):
    pins = []
    for name in inputs:
        pin = u.CustomInput()
        pin.set_editor_property('input_name', name)
        pins.append(pin)
    custom = node('Custom', -470, y, code=code, inputs=pins, output_type=(
        u.CustomMaterialOutputType.CMOT_FLOAT1 if scalar else
        u.CustomMaterialOutputType.CMOT_FLOAT4 if four else u.CustomMaterialOutputType.CMOT_FLOAT3))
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
current = node('ScalarParameter', -1260, 350, parameter_name='WashCurrent', default_value=0.)
motion = node('TextureCoordinate', -1260, 542, coordinate_index=2)
station = node('TextureCoordinate', -1260, 742, coordinate_index=3)
forward = node('VertexTangentWS', -1260, 951)

# The hull's tangent is its bow direction. Translate a ribbon section as
# one piece, then raise only the lip. No frame counter or engine time is
# involved. Every term repeats across the 256 m WashCurrent wrap.
displace = expression(980, """
float2 p = Station.xy;
float3 turns = float3(dot(p,float2(.037,.041)),dot(p,float2(.096,-.083)),
                      dot(p,float2(.173,.138))) + Flow*float3(1./32.,1./16.,1./8.);
float3 swell = sin(6.2831853*frac(turns));
float drift = Motion.x*dot(swell,float3(.59,.25,.16));
float heave = Motion.y*abs(Shape.x)*dot(swell.zyx,float3(.09,.24,-.12));
float2 across = Motion.x<0. ? Bow.xy : float2(-Bow.y,Bow.x);
return 100.*float3(drift*across,heave);
""", Station=station, Shape=mask, Motion=motion, Flow=current, Bow=forward)

detail = expression(-665, """
float2 p = Plan.xy;
// Larger boils drift in the slick while finer foam streams past them.
// Each 256 m input cycle crosses 16, 66, 256 and 1024 cells respectively.
float2 drift = p + float2((Travel+Flow)*(2./3.),0.);
""" + noise('boil', 'drift*float2(.09375,.216)', 16) + """
float2 r = p+float2(.75*Travel+.75*Flow+boil*1.76,boil*2.9);
""" + noise('eddy', 'r*float2(.34375,.49)', 66) +
    noise('spray', 'r*(4./3.)+float2(eddy,-eddy)', 256) +
    noise('air', 'r*(16./3.)', 1024) + """
// Two scales of curved surface waves run across the torn foam. Filter
// the unwrapped coordinates to avoid distant glint and phase seams.
float2 wave = p.x*float2(.16,.32)+Flow*float2(.125,.25)
            + abs(p.y)*float2(.051,.113)+float2(.28*boil,.53*eddy);
float2 support = 1.-smoothstep(.17,.63,fwidth(wave));
float ripple = dot(support*sin(6.2831853*frac(wave)),float2(.66,.34));
return float4(boil,eddy+.67*spray,spray+.55*air,ripple);
""", four=True, Plan=plan, Travel=travel, Flow=current)

opacity = expression(-220, """
// UV0.y already falls off towards both margins. Keep the front of each
// travelling crest coherent and erode its skirt, without punching holes
// across the centre when the camera is a long way above the vessel.
float ridge = saturate(abs(Shape.x));
float bubbles = saturate(Shape.y);
float fleck = .89*Patch.x+.76*Patch.y+.42*Patch.z+.31*Patch.w;
float edge = smoothstep(.0,.65,ridge+.28*fleck)*saturate(5.*ridge);
float plume = lerp(sqrt(bubbles),bubbles,.34);
float body = saturate(.72+.41*fleck+.19*ridge);
float front = Shape.x<0. ? .28*ridge*sqrt(bubbles) : 0.;
return saturate(edge*(plume*body+front));
""", scalar=True, Shape=mask, Patch=detail)
pigment = expression(50, """
float ridge = saturate(abs(Shape.x));
float froth = dot(Tint.rgb,float3(.22,.53,.25));
float turbulence = .34*Patch.x+.39*Patch.y+.41*Patch.z+.18*Patch.w;
float lip = Shape.x<0. ? .22*ridge : 0.;
float gas = saturate(.69*Shape.y+.30*froth+.092*ridge+lip+turbulence);
float3 bubbles = lerp(float3(.025,.095,.112),float3(.78,.89,.86),gas);
return bubbles*(.64+.36*ridge);
""", Tint=tint, Patch=detail, Shape=mask)
normal = expression(348, """
return normalize(float3(.29*Patch.yz+float2(.19,.07)*Patch.w,1.));
""", Patch=detail)
roughness = expression(550, """
// A breaking front is a rough, aerated surface. Its sensor response
// comes from the same changing GBuffer roughness as its optical glints.
float ridge = saturate(abs(Shape.x));
float broken = saturate(.57*ridge+.48*Shape.y+.21*Patch.y+.14*Patch.w);
return .535+.18*broken+(Shape.x<0. ? .054*ridge : 0.);
""", scalar=True, Shape=mask, Patch=detail)
for source, prop in ((opacity, u.MaterialProperty.MP_OPACITY_MASK),
                     (pigment, u.MaterialProperty.MP_BASE_COLOR),
                     (normal, u.MaterialProperty.MP_NORMAL),
                     (roughness, u.MaterialProperty.MP_ROUGHNESS),
                     (displace, u.MaterialProperty.MP_WORLD_POSITION_OFFSET),
                     (node('Constant', -300, 720, r=.17), u.MaterialProperty.MP_SPECULAR)):
    assert edit.connect_material_property(source, '', prop)
assert assets.save_loaded_asset(material, only_if_is_dirty=False)
u.log('Watchfloor saved M_Wake')
