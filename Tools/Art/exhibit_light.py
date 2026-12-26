"""Build the unlit lamp and beam surface for recognition exhibits."""
import unreal as u

edit = u.MaterialEditingLibrary
assets = u.EditorAssetLibrary
path = '/Game/Art/M_ExhibitLight'
if assets.does_asset_exist(path):
    material = assets.load_asset(path)
    edit.delete_all_material_expressions(material)
else:
    material = u.AssetToolsHelpers.get_asset_tools().create_asset(
        'M_ExhibitLight', '/Game/Art', u.Material, u.MaterialFactoryNew())


def enum_value(enum, suffix):
    return next(getattr(enum, name) for name in dir(enum)
                if name.replace('_', '').upper().endswith(suffix))


# Premultiplied alpha is emitted light + background * (1 - coverage).
# The two single-sided beam skins therefore add independently at zero
# coverage. Lamp faces use the same surface with coverage equal to one.
material.set_editor_property('two_sided', False)
material.set_editor_property('blend_mode', enum_value(u.BlendMode, 'ALPHACOMPOSITE'))
material.set_editor_property('shading_model', enum_value(u.MaterialShadingModel, 'UNLIT'))
material.set_editor_property('translucency_pass',
                             enum_value(u.MaterialTranslucencyPass, 'BEFOREDOF'))


def node(kind, x, y, **settings):
    obj = edit.create_material_expression(material, getattr(u, 'MaterialExpression' + kind), x, y)
    for key, value in settings.items():
        obj.set_editor_property(key, value)
    return obj


# Source RGB is already linear. Compensate the exhibit camera's exposure
# shift at twilight, as these were display lights in the original art.
tint = node('VertexColor', -920, -250)
power = node('ScalarParameter', -920, -70, parameter_name='Radiance', default_value=0.)
coverage = node('ScalarParameter', -360, 160, parameter_name='Coverage', default_value=0.)
emission = node('Multiply', -620, -240)
inverse = node('EyeAdaptationInverse', -620, -70)
result = node('Multiply', -345, -215)
for src, dest, pin in ((tint, emission, 'A'), (power, emission, 'B'),
                       (emission, result, 'A'), (inverse, result, 'B')):
    assert edit.connect_material_expressions(src, '', dest, pin), pin
assert edit.connect_material_property(result, '', u.MaterialProperty.MP_EMISSIVE_COLOR)
assert edit.connect_material_property(coverage, '', u.MaterialProperty.MP_OPACITY)
assert assets.save_loaded_asset(material, only_if_is_dirty=False)
u.log('Watchfloor saved M_ExhibitLight')
