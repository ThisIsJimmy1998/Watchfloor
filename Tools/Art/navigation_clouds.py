"""Create the free-flight cloud volume from the watch's own weather noise."""
from pathlib import Path
import runpy
import unreal as u

edit = u.MaterialEditingLibrary
assets = u.EditorAssetLibrary
path = '/Game/Art/M_NavigationClouds'
if assets.does_asset_exist(path):
    mat = assets.load_asset(path)
    edit.delete_all_material_expressions(mat)
else:
    mat = u.AssetToolsHelpers.get_asset_tools().create_asset(
        'M_NavigationClouds', '/Game/Art', u.Material, u.MaterialFactoryNew())
mat.set_editor_property('material_domain', u.MaterialDomain.MD_VOLUME)
mat.set_editor_property('blend_mode', u.BlendMode.BLEND_ADDITIVE)
mat.set_editor_property('used_with_volumetric_cloud', True)


def node(kind, x, y, **properties):
    expr = edit.create_material_expression(mat, getattr(u, 'MaterialExpression' + kind), x, y)
    for key, value in properties.items():
        expr.set_editor_property(key, value)
    return expr


def prop(p):
    return next(getattr(u.MaterialProperty, n) for n in dir(u.MaterialProperty)
                if n.replace('_', '').upper() == 'MP' + p)


def scalar(name, value, row):
    return node('ScalarParameter', -1210, 175*row, parameter_name=name, default_value=float(value))


field = runpy.run_path(str(Path(__file__).with_name('cloud_lattice.py')))['texture'](u)
gray = next(getattr(u.MaterialSamplerType, n) for n in dir(u.MaterialSamplerType)
            if n.replace('_', '') == 'SAMPLERTYPELINEARGRAYSCALE')
sources = {
    'SampleWS': node('WorldPosition', -1220, -500),
    'NoiseField': node('TextureObject', -1220, -290, texture=field, sampler_type=gray),
    'OffsetEast': scalar('OffsetEast', 0., 0),
    'OffsetSouth': scalar('OffsetSouth', 0., 1),
    'Cutoff': scalar('Cutoff', 2., 2),
    'SlopeEast': scalar('SlopeEast', 0., 3),
    'SlopeSouth': scalar('SlopeSouth', 0., 4),
    'AxisSine': scalar('AxisSine', 1., 5),
    'AxisCosine': scalar('AxisCosine', 0., 6),
}
code = """
// SampleWS is the ray-march position in centimetres. The planet is tangent
// at the site's centre. Convert back to east and south before using the
// watch's noise lattice. There is no independent real-time clock.
float3 posM=SampleWS.xyz*.01;
float altitude=posM.z+dot(posM.xy,posM.xy)/12742000.;
if (Cutoff>1. || altitude<950. || altitude>3430.) return float3(0.,0.,0.);
float2 localM=float2(AxisSine*posM.x+AxisCosine*posM.y, -AxisCosine*posM.x+AxisSine*posM.y);
float2 pointM = localM + float2(OffsetEast,OffsetSouth);
float2 a0=(pointM.x*float2(.956,-.292)+pointM.y*float2(.292,.956))/5200.+(.5/512.);
float2 a1=(pointM.x*float2(.616,-.788)+pointM.y*float2(.788,.616))/8300.+(.5/512.);
float2 a2=(pointM.x*float2(.423,.906)+pointM.y*float2(-.906,.423))/37000.+(.5/512.);
float d0=Texture2DSampleLevel(NoiseField,NoiseFieldSampler,a0,0.).r;
float d1=Texture2DSampleLevel(NoiseField,NoiseFieldSampler,a1,0.).r;
float d2=Texture2DSampleLevel(NoiseField,NoiseFieldSampler,a2,0.).r;
float cut=Cutoff+clamp(dot(localM,float2(SlopeEast,SlopeSouth)),-.13,.13);
float edge=.40*d0+.33*d1+.27*d2-cut;
if (edge<-.07) return float3(0.,0.,0.);
// Broad cumulus bases and rolled tops occupy a real volume around the
// original 1,700 m evidence layer. A vertical displacement breaks up the
// bright sunward faces without sliding the deck over the ground.
float alt=(altitude-1700.)*.001;
float lobes=Texture2DSampleLevel(NoiseField,NoiseFieldSampler,a0*1.47+float2(.17,.39)*alt+.17,0.).r;
float wisps=Texture2DSampleLevel(NoiseField,NoiseFieldSampler,a1*3.3+float2(-.28,.61)*alt+.441,0.).r;
float curls=Texture2DSampleLevel(NoiseField,NoiseFieldSampler,a0*8.1+float2(.71,-.52)*alt+.68,0.).r;
float detail=.54*(lobes-.5)+.31*(wisps-.5)+.15*(curls-.5);
float billow=smoothstep(-.015,.158,edge+.14*detail);
float base=lerp(1490.,1080.,billow)+128.*(d2-.5)+87.*detail;
float top=1770.+1320.*billow+680.*detail+92.*(d0-d1);
float profile=smoothstep(base,base+135.,altitude)*(1.-smoothstep(top-285.,top+52.,altitude));
float blend=smoothstep(-.018,.054,edge+detail*(.055+.17*abs(alt)));
float haze=profile*blend*max(.25,.91+1.2*detail);
float extinction=haze*(.0022+.0076*billow);
return float3(extinction,extinction,extinction);
"""
pins = []
for key in sources:
    pin = u.CustomInput()
    pin.set_editor_property('input_name', key)
    pins.append(pin)
density = node('Custom', -720, 160, code=code, inputs=pins, output_type=u.CustomMaterialOutputType.CMOT_FLOAT3)
for key, source in sources.items():
    assert edit.connect_material_expressions(source, '', density, key), key
light = node('Constant3Vector', -540, -175, constant=u.LinearColor(.993, .995, .998, 1.))
assert edit.connect_material_property(light, '', prop('BASECOLOR'))
assert edit.connect_material_property(density, '', prop('SUBSURFACECOLOR'))
# The first Metal launch compiles this graph, as for M_Optics.
assert assets.save_loaded_asset(mat, only_if_is_dirty=False)
u.log('Watchfloor saved M_NavigationClouds')
