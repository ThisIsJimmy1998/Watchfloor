"""Bake the translucent surface for the original swept aircraft blades."""
import unreal as u

edit = u.MaterialEditingLibrary
assets = u.EditorAssetLibrary
path = '/Game/Art/M_Propeller'
if assets.does_asset_exist(path):
    material = assets.load_asset(path)
    edit.delete_all_material_expressions(material)
else:
    material = u.AssetToolsHelpers.get_asset_tools().create_asset(
        'M_Propeller', '/Game/Art', u.Material, u.MaterialFactoryNew())

# Both outward-facing skins are present in the swept volume. Cull the
# far side so a face-on propeller does not apply its coverage twice.
material.set_editor_property('two_sided', False)
material.set_editor_property('blend_mode', u.BlendMode.BLEND_TRANSLUCENT)


def enum_value(enum, suffix):
    return next(getattr(enum, name) for name in dir(enum)
                if name.replace('_', '').upper().endswith(suffix))


material.set_editor_property('translucency_lighting_mode',
    enum_value(u.TranslucencyLightingMode, 'SURFACEPERPIXELLIGHTING'))
material.set_editor_property('translucency_pass',
    enum_value(u.MaterialTranslucencyPass, 'BEFOREDOF'))
vertex = edit.create_material_expression(material, u.MaterialExpressionVertexColor, -480, -165)
prop = u.MaterialProperty
assert edit.connect_material_property(vertex, '', prop.MP_BASE_COLOR)
assert edit.connect_material_property(vertex, 'A', prop.MP_OPACITY)
roughness = edit.create_material_expression(material, u.MaterialExpressionConstant, -480, 55)
roughness.set_editor_property('r', .82)
assert edit.connect_material_property(roughness, '', prop.MP_ROUGHNESS)
assert assets.save_loaded_asset(material, only_if_is_dirty=False)
u.log('Watchfloor saved M_Propeller')
