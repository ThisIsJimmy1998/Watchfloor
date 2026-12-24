"""Create the optional in-camera optical, white-hot and radar visualization pass.
Run in the editor via -run=PythonScript. These are illustrative display modes.
"""
import unreal as u

edit = u.MaterialEditingLibrary
assets = u.EditorAssetLibrary
path = '/Game/Art/M_Optics'
if assets.does_asset_exist(path):
    mat = assets.load_asset(path)
    edit.delete_all_material_expressions(mat)
else:
    mat = u.AssetToolsHelpers.get_asset_tools().create_asset(
        'M_Optics', '/Game/Art', u.Material, u.MaterialFactoryNew())
mat.set_editor_property('material_domain', u.MaterialDomain.MD_POST_PROCESS)


def node(kind, x, y, **values):
    n = edit.create_material_expression(mat, getattr(u, 'MaterialExpression'+kind), x, y)
    for key, value in values.items():
        n.set_editor_property(key, value)
    return n


def shader(x, y, code, dimensions=3, **sources):
    pins = []
    for key in sources:
        pin = u.CustomInput()
        pin.set_editor_property('input_name', key)
        pins.append(pin)
    n = node('Custom', x, y, code=code, inputs=pins,
             output_type=getattr(u.CustomMaterialOutputType, 'CMOT_FLOAT'+str(dimensions)))
    for name, expr in sources.items():
        assert edit.connect_material_expressions(expr, '', n, name), name
    return n


mode = node('ScalarParameter', -1540, -490, parameter_name='Mode', default_value=0.)
screen = node('ScreenPosition', -1540, -230)
size = node('ViewSize', -1540, 0)
feed = next(getattr(u.SceneTextureId, k) for k in dir(u.SceneTextureId)
            if k.replace('_','') == 'PPIPOSTPROCESSINPUT0')
taps = {'Centre': node('SceneTexture', -805, -640, scene_texture_id=feed)}
for i, (label, dx, dy) in enumerate([('West', -1, 0), ('East', 1, 0), ('North', 0, -1), ('South', 0, 1)]):
    y = i*260-335
    coord = shader(-1160, y, f"""
float2 halfPixel = .5/SizePx.xy;
return clamp(UV.xy + float2({dx}.,{dy}.)/SizePx.xy, halfPixel, 1.-halfPixel);
""", 2, UV=screen, SizePx=size)
    taps[label] = node('SceneTexture', -800, y, scene_texture_id=feed)
    assert edit.connect_material_expressions(coord, '', taps[label], '')

effect = shader(-385, 0, """
float2 p = UV.xy * 2.-1.;
float r2 = dot(p,p);
float2 cell = floor(UV.xy*SizePx.xy);
float3 h = frac(cell.xyx*float3(.1031,.1030,.0973));
h += dot(h,h.yzx+33.33);
float2 rng = frac((h.xx+h.yz)*h.zy);
float grain = (rng.x+rng.y-1.);
float3 dx = (East.rgb-West.rgb)*.5;
float3 dy = (South.rgb-North.rgb)*.5;
float3 mean = (East.rgb+West.rgb+North.rgb+South.rgb)*.25;
float3 rgb = Centre.rgb;
const float3 luma = float3(.2126,.7152,.0722);
float y = dot(rgb,luma);
float edges = abs(dot(dx,luma)) + abs(dot(dy,luma));
if (Mode < .5) {
    // Mild lens falloff, lateral colour displacement, finite MTF and read noise.
    // No graphics are burned into the frame. The native display adds its own HUD.
    float3 lens = lerp(rgb,mean,.125+.1*r2);
    lens += (p.x*dx+p.y*dy)*float3(.135,0.,-.11)*r2;
    lens = lerp(lens,y.xxx,.105);
    lens *= (1.-.043*r2*r2)*float3(.996,1.,1.012);
    return saturate(lens + grain*(.014-.009*saturate(y)) + .003);
}
float green = saturate(6.*(rgb.g-max(rgb.r,rgb.b)));
float blue = saturate(5.*(rgb.b-rgb.r));
if (Mode < 1.5) {
    // Illustrative white-hot palette with reduced vegetation and sky response.
    float warm = y - .105*green - .26*blue + .14*(rgb.r-rgb.b);
    float response = smoothstep(.045,.94,warm);
    float image = .09+.84*response+.17*edges+.02*grain;
    return saturate(image.xxx);
}
// Coherent-looking multiplicative speckle, dark water and directional edge returns.
float structure = abs(dot(dx,luma))*1.85 + abs(dot(dy,luma))*.86;
float clutter = (.09+.52*y+.065*green)*(1.-.77*blue);
float reflectance = clutter + smoothstep(.015,.44,structure)*.53;
float speckle = sqrt(-log(max(.0005,rng.x)));
float signal = reflectance*(.38+.7*speckle);
if (Mode > 2.5) signal = .47*signal + .64*smoothstep(.06,.55,structure)*(.55+.65*rng.y);
return saturate(signal.xxx);
""", Mode=mode, UV=screen, SizePx=size, **taps)
assert edit.connect_material_property(effect, '', u.MaterialProperty.MP_EMISSIVE_COLOR)
assert assets.save_loaded_asset(mat, only_if_is_dirty=False)
u.log('Watchfloor saved M_Optics')
