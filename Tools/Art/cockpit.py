"""Bake only M_Cockpit, the one-sided EO shell for the F-16, F-22 and F-35."""
import unreal as u

edit = u.MaterialEditingLibrary
assets = u.EditorAssetLibrary
path = '/Game/Art/M_Cockpit'
if assets.does_asset_exist(path):
    material = assets.load_asset(path)
    edit.delete_all_material_expressions(material)
else:
    material = u.AssetToolsHelpers.get_asset_tools().create_asset(
        'M_Cockpit', '/Game/Art', u.Material, u.MaterialFactoryNew())


def enum_value(enum, suffix):
    return next(getattr(enum, name) for name in dir(enum)
                if name.replace('_', '').upper().endswith(suffix))


def node(kind, x, y, **settings):
    obj = edit.create_material_expression(material, getattr(u, 'MaterialExpression' + kind), x, y)
    for key, value in settings.items():
        obj.set_editor_property(key, value)
    return obj


# Same depth-tested surface pass as M_Propeller. The original cockpit has
# no underside. The frame, seat, pilot and harness stay opaque in M_Solid.
material.set_editor_property('two_sided', False)
material.set_editor_property('blend_mode', u.BlendMode.BLEND_TRANSLUCENT)
material.set_editor_property('translucency_lighting_mode',
                             enum_value(u.TranslucencyLightingMode, 'SURFACEPERPIXELLIGHTING'))
material.set_editor_property('translucency_pass', enum_value(u.MaterialTranslucencyPass, 'BEFOREDOF'))
pins = {
    'ToEye': node('CameraVectorWS', -1240, -240),
    'PaneNormal': node('PixelNormalWS', -1240, -55),
    'Paint': node('VertexColor', -1240, 170),
}
# Adapted from 98f2c95 frontend/src/{aircraft-finish,lacquer}.js.
# Use the native scene for incident light, cloud shadow and the sun glint.
# Apply the tinted sky horizon to the lit surface to avoid glowing at night.
code = """
float3 eye = normalize(ToEye.xyz);
float3 n = normalize(PaneNormal.xyz);
float3 ray = reflect(-eye,n);
float edge = 1.-saturate(dot(eye,n));
float rim = edge*edge*edge*edge;
float opacity = .552+.438*edge*edge;
float up = max(ray.z,0.);
float softness = .168*.168;
float horizon = smoothstep(-.045-softness,.058+softness,ray.z);
float3 sky = lerp(float3(.87,.922,.953),float3(.084,.214,.411),sqrt(up));
float3 earth = float3(.142,.144,.119)*(.74-.26*ray.z);
float3 environment = lerp(earth,sky,horizon);
environment += .141*(1.-smoothstep(0.,.068,abs(ray.z)));
float3 tint = Paint.r>Paint.b ? float3(1.,.79,.51) : float3(.81,.93,1.);
return float4(saturate(Paint.rgb+tint*environment*(.282+.62*rim)),opacity);
"""
inputs = []
for name in pins:
    pin = u.CustomInput()
    pin.set_editor_property('input_name', name)
    inputs.append(pin)
pane = node('Custom', -920, -140, code=code, inputs=inputs, output_type=u.CustomMaterialOutputType.CMOT_FLOAT4)
for name, source in pins.items():
    assert edit.connect_material_expressions(source, '', pane, name), name
prop = u.MaterialProperty
for mask, y, output in [(False, -260, prop.MP_BASE_COLOR), (True, -60, prop.MP_OPACITY)]:
    part = node('ComponentMask', -560, y, r=not mask, g=not mask, b=not mask, a=mask)
    assert edit.connect_material_expressions(pane, '', part, '')
    assert edit.connect_material_property(part, '', output)
for amount, y, output in [(.168, 130, prop.MP_ROUGHNESS), (.082, 270, prop.MP_METALLIC)]:
    assert edit.connect_material_property(node('Constant', -560, y, r=amount), '', output)
assert assets.save_loaded_asset(material, only_if_is_dirty=False)
u.log('Watchfloor saved M_Cockpit')
