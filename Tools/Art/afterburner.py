"""Build the original, clock-driven visitor exhaust as one native translucent draw."""
import unreal as u

edit = u.MaterialEditingLibrary
assets = u.EditorAssetLibrary
path = '/Game/Art/M_Afterburner'
if assets.does_asset_exist(path):
    material = assets.load_asset(path)
    edit.delete_all_material_expressions(material)
else:
    material = u.AssetToolsHelpers.get_asset_tools().create_asset(
        'M_Afterburner', '/Game/Art', u.Material, u.MaterialFactoryNew())


def enum_value(enum, suffix):
    return next(getattr(enum, name) for name in dir(enum)
                if name.replace('_', '').upper().endswith(suffix))


def node(kind, x, y, **settings):
    obj = edit.create_material_expression(material, getattr(u, 'MaterialExpression' + kind), x, y)
    for key, value in settings.items():
        obj.set_editor_property(key, value)
    return obj


# Only the entry face of each volume contributes. The opaque nozzle,
# fuselage and tail still occlude the flow through ordinary depth testing.
material.set_editor_property('two_sided', False)
material.set_editor_property('blend_mode', enum_value(u.BlendMode, 'ALPHACOMPOSITE'))
material.set_editor_property('shading_model', enum_value(u.MaterialShadingModel, 'UNLIT'))
material.set_editor_property('translucency_pass',
                             enum_value(u.MaterialTranslucencyPass, 'BEFOREDOF'))
eye = node('CameraVectorWS', -1510, -370)
local = node('Transform', -1280, -370,
             transform_source_type=enum_value(u.MaterialVectorCoordTransformSource, 'TRANSFORMSOURCEWORLD'),
             transform_type=enum_value(u.MaterialVectorCoordTransform, 'TRANSFORMLOCAL'))
assert edit.connect_material_expressions(eye, '', local, '')
pins = {
    'JetEye': local,
    'FlowXY': node('TextureCoordinate', -1270, -190, coordinate_index=0),
    'FlowZS': node('TextureCoordinate', -1270, -45, coordinate_index=1),
    'Power': node('ScalarParameter', -1270, 90, parameter_name='Power', default_value=0.),
    'Phase': node('ScalarParameter', -1270, 240, parameter_name='ClockPhase', default_value=0.),
    'Infrared': node('ScalarParameter', -1270, 390, parameter_name='Infrared', default_value=0.),
}
# Adapted from 4242bba afterburner.js. CameraVector points toward the eye.
# The original ray instead travels toward the nozzle in aft, up, right axes.
code = """
float flatJet = abs(FlowZS.y);
float3 flow = float3(FlowXY,FlowZS.x);
float3 ray = normalize(float3(JetEye.x,-JetEye.z*lerp(1.,1./.47,flatJet),-JetEye.y));
float3 farSide = lerp(float3(0.,-1.4,-1.4),float3(8.,1.4,1.4),step(0.,ray));
float3 path = abs(farSide-flow)/max(abs(ray),.00001);
float span = min(path.x,min(path.y,path.z));
float t = Phase + FlowZS.y*2.9;
float shimmer = sin(2.*t)*.023 + sin(5.*t)*.012;
float reach = (7.45+5.*shimmer)*(.27+.73*Power);
float mouth=0., throat=0., liner=0.;
if(ray.x<0. && span==path.x) {
    float2 p = flow.yz+ray.yz*span;
    float r = lerp(length(p),sqrt(sqrt(dot(p*p,p*p))),flatJet);
    float ribs = cos(20.*atan2(p.y,p.x+.00001));
    mouth = 1.-smoothstep(.74,.84+.016*ribs,r);
    throat = (1.-smoothstep(.25,.64,r))*(.83+.17*cos(16.*r));
    liner = (.72+.24*ribs+.04*cos(70.*r))*mouth;
}
float hot=0., halo=0., white=0., cells=0., dim=0.;
float ds=span/12.;
[loop] for(int i=0;i<12;i++) {
    float3 p=flow+ray*((i+.5)*ds);
    float x=p.x, u=x/reach;
    if(u>1.) continue;
    float trail=(1.-smoothstep(.04,1.,u))*(1.-.28*u);
    float2 wave=sin(float2(2.6,4.1)*x-float2(3.,5.)*t+2.2*p.zy);
    float2 eddy=sin(float2(5.8,7.4)*x-float2(6.,7.)*t-3.6*p.yz);
    float2 v=p.yz+u*(.096*wave+.042*eddy);
    float r=lerp(length(v),sqrt(sqrt(dot(v*v,v*v))),flatJet);
    float width=.82-.34*u+u*(.046*wave.x+.029*eddy.y);
    float q=r/width;
    float stream=1.-smoothstep(.12,1.08,q);
    float phase=x*(2.49+.076*x)+.095*sin(2.*t);
    float2 fronts=cos(phase+float2(-2.8,2.8)*q);
    float shock=smoothstep(.15,1.,max(fronts.x,fronts.y));
    float centre=1.-smoothstep(0.,.74,q);
    float energy=trail*stream*(.61+.24*shock+.065*wave.y+.046*eddy.x);
    // Light bands form where the expanding and reflected shocks meet.
    // Use the existing three-dimensional fronts so both sides register
    // when the observer crosses the tail. Keep the heat integral intact.
    float node=saturate(.5+.5*fronts.x*fronts.y);
    float bulb=saturate(.48+.52*cos(phase+.23*wave.x));
    float axial=smoothstep(.055,.25,u);
    cells+=energy*axial*bulb*bulb*(.36+.64*node)*(.75+.25*centre);
    dim+=energy*axial;
    hot+=energy;
    white+=energy*centre*(.62*(1.-smoothstep(0.,.44,u))+.35*shock);
    halo+=(1.-smoothstep(.24,1.+.15*u,r))*trail*(.47+.09*wave.x);
}
hot*=ds*Power;
halo*=ds*Power;
white*=ds*Power;
float opacity=max(mouth*Power,1.-exp(-1.05*hot-.24*halo));
if(opacity<.006) return float4(0.,0.,0.,0.);
float plume=hot/(1.+.41*hot);
float3 glow=lerp(float3(1.22,.225,.079),float3(1.1,.255,.195),flatJet)*plume
    +float3(.136,.076,.214)*halo+float3(.74,.85,.53)*white;
// The gaps in a flat exhaust remain translucent with a cool fringe.
// Preserve a warmer, more continuous trail for the circular outlets.
float bands=cells/max(dim,.0001);
float fade=saturate(dim*ds*Power/max(hot,.0001));
float pattern=fade*(1.-mouth)*lerp(.52,1.,flatJet);
glow*=1.-pattern*float3(.49,.38,.09);
glow+=pattern*plume*bands*float3(1.24,.46,.57);
if(Infrared<.5) opacity*=1.-pattern*(.37-.36*bands);
glow*=1.-.74*mouth;
glow+=Power*liner*float3(1.07,.168,.010)+Power*throat*float3(2.02,1.09,.295);
if(Infrared>.5) glow=min(2.,hot+halo*.43+mouth*Power);
return float4(glow,opacity);
"""
inputs = []
for name in pins:
    pin = u.CustomInput()
    pin.set_editor_property('input_name', name)
    inputs.append(pin)
jet = node('Custom', -915, -165, code=code, inputs=inputs, output_type=u.CustomMaterialOutputType.CMOT_FLOAT4)
for name, source in pins.items():
    assert edit.connect_material_expressions(source, '', jet, name), name
rgb = node('ComponentMask', -650, -200, r=True, g=True, b=True, a=False)
opacity = node('ComponentMask', -650, 200, r=False, g=False, b=False, a=True)
inverse = node('EyeAdaptationInverse', -650, -70)
light = node('Multiply', -370, -180)
for dest in (rgb, opacity):
    assert edit.connect_material_expressions(jet, '', dest, '')
assert edit.connect_material_expressions(rgb, '', light, 'A')
assert edit.connect_material_expressions(inverse, '', light, 'B')
assert edit.connect_material_property(light, '', u.MaterialProperty.MP_EMISSIVE_COLOR)
assert edit.connect_material_property(opacity, '', u.MaterialProperty.MP_OPACITY)
assert assets.save_loaded_asset(material, only_if_is_dirty=False)
u.log('Watchfloor saved M_Afterburner')
