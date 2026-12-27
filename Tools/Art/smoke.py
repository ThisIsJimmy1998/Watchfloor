"""Bake only M_CounterSmoke for the original EO/IR watch-clock smoke screens."""
import unreal as u

edit = u.MaterialEditingLibrary
assets = u.EditorAssetLibrary
path = '/Game/Art/M_CounterSmoke'
if assets.does_asset_exist(path):
    material = assets.load_asset(path)
    edit.delete_all_material_expressions(material)
else:
    material = u.AssetToolsHelpers.get_asset_tools().create_asset(
        'M_CounterSmoke', '/Game/Art', u.Material, u.MaterialFactoryNew())


def enum_value(enum, suffix):
    return next(getattr(enum, name) for name in dir(enum)
                if name.replace('_', '').upper().endswith(suffix))


def node(kind, x, y, **settings):
    obj = edit.create_material_expression(material, getattr(u, 'MaterialExpression' + kind), x, y)
    for key, value in settings.items():
        obj.set_editor_property(key, value)
    return obj


# Draw before sensor processing so the lens, weather, plate and stored frame
# all see the very same screen. Leave the depth test on and depth writes off.
material.set_editor_property('two_sided', False)
material.set_editor_property('blend_mode', u.BlendMode.BLEND_TRANSLUCENT)
material.set_editor_property('translucency_lighting_mode',
                             enum_value(u.TranslucencyLightingMode, 'SURFACEPERPIXELLIGHTING'))
# The separate pass keeps the product of all depth-tested puff
# transmittances in alpha. M_Optics can now see that exact same coverage.
material.set_editor_property('translucency_pass', enum_value(u.MaterialTranslucencyPass, 'AFTERDOF'))
# Reuse the existing colour sampler type. Runtime replaces the placeholder
# with the 64x64 linear-filtered source mask in the alpha channel.
tile = node('TextureSampleParameter2D', -1250, 245, parameter_name='PuffMask',
            texture=assets.load_asset('/Game/Art/Surfaces/T_ApronColor'),
            sampler_type=u.MaterialSamplerType.SAMPLERTYPE_COLOR)
paint = node('VertexColor', -1250, -205)
tone = node('TextureCoordinate', -1250, 24, coordinate_index=1)
prop = u.MaterialProperty
for attribute, source, socket, y in [
        (prop.MP_BASE_COLOR, paint, '', -205), (prop.MP_OPACITY, tile, 'A', 205)]:
    opacity = attribute == prop.MP_OPACITY
    channel = node('ComponentMask', -850, y+80, r=opacity, g=not opacity, b=False, a=False)
    blend = node('Multiply', -600, y)
    assert edit.connect_material_expressions(tone, '', channel, '')
    assert edit.connect_material_expressions(source, socket, blend, 'A')
    assert edit.connect_material_expressions(channel, '', blend, 'B')
    assert edit.connect_material_property(blend, '', attribute)
for channel, value, y in [(prop.MP_ROUGHNESS, 1., -40), (prop.MP_SPECULAR, 0., 70)]:
    assert edit.connect_material_property(node('Constant', -340, y, r=value), '', channel)
assert assets.save_loaded_asset(material, only_if_is_dirty=False)
u.log('Watchfloor saved M_CounterSmoke')
