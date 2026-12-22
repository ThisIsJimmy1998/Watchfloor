"""Build the WatchCamera propeller exposure material with the Python commandlet."""
import unreal as u

edit = u.MaterialEditingLibrary
assets = u.EditorAssetLibrary
prop = u.MaterialProperty
path = '/Game/Camera/M_Rotor'
if assets.does_asset_exist(path):
    mat = assets.load_asset(path)
    edit.delete_all_material_expressions(mat)
else:
    mat = u.AssetToolsHelpers.get_asset_tools().create_asset(
        'M_Rotor', '/Game/Camera', u.Material, u.MaterialFactoryNew())
mat.set_editor_property('two_sided', False)
mat.set_editor_property('blend_mode', u.BlendMode.BLEND_OPAQUE)
mat.set_editor_property('shading_model', u.MaterialShadingModel.MSM_UNLIT)


def node(kind, x, y, **values):
    n = edit.create_material_expression(mat, getattr(u, 'MaterialExpression'+kind), x, y)
    for key, value in values.items():
        n.set_editor_property(key, value)
    return n


# The isolated blade pass writes linear intensity and fractional blade
# coverage. The depth buffer supplies the fourth value in centimetres.
pigment = node('VertexColor', -1150, -360)
tone = node('TextureCoordinate', -1150, -100)
mode = node('ScalarParameter', -1150, 135, parameter_name='Sensor')
sky = node('ScalarParameter', -1150, 355, parameter_name='Sky', default_value=1.)
sources = dict(Pigment=pigment, Coverage=pigment, Tone=tone, Mode=mode, SkyLightLevel=sky)
pins = []
for name in sources:
    pin = u.CustomInput()
    pin.set_editor_property('input_name', name)
    pins.append(pin)
code = """
float light = Mode > 1.5 ? .08 + .8*Tone.y :
              Mode > .5 ? pow(saturate(Tone.x),1.6) :
              Pigment.g * clamp(.52 * SkyLightLevel, .02, 1.35);
return float3(light, Coverage, 1.);
"""
blade = node('Custom', -460, -80, inputs=pins, code=code,
             output_type=u.CustomMaterialOutputType.CMOT_FLOAT3)
for name, source in sources.items():
    assert edit.connect_material_expressions(source, 'A' if name == 'Coverage' else '',
                                             blade, name), name
assert edit.connect_material_property(blade, '', prop.MP_EMISSIVE_COLOR)
assert assets.save_loaded_asset(mat, only_if_is_dirty=False)
u.log('WATCHCAMERA saved M_Rotor')
