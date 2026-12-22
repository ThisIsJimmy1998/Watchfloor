"""Generate the native ocean slope and breaker field with PythonScript."""
from math import cos, sin, tau
import unreal as u

edit = u.MaterialEditingLibrary
assets = u.EditorAssetLibrary
path = '/Game/Camera/M_Sea'
if assets.does_asset_exist(path):
    mat = assets.load_asset(path)
    edit.delete_all_material_expressions(mat)
else:
    mat = u.AssetToolsHelpers.get_asset_tools().create_asset(
        'M_Sea', '/Game/Camera', u.Material, u.MaterialFactoryNew())
mat.set_editor_property('two_sided', True)
mat.set_editor_property('blend_mode', u.BlendMode.BLEND_OPAQUE)
mat.set_editor_property('shading_model', u.MaterialShadingModel.MSM_UNLIT)


def node(kind, x, y, **values):
    n = edit.create_material_expression(mat, getattr(u, 'MaterialExpression'+kind), x, y)
    for key, value in values.items():
        n.set_editor_property(key, value)
    return n


# Four dispersive bands from target-water.js. The last band's .32 share
# splits between short chop and capillaries. Each quartet has independent
# frequency ratios and bearings to avoid a repeating checkerboard at sea.
# Size, energy, turn in radians, directional spread, cycles per packet, phase.
bands = [
    (293., .16, 0., (-.49, .13, -.18, .61), (5.13, 7.79, 9.43, 13.87), (.34, .71, .14, .51)),
    (79., .24, .37, (-.16, -.82, .35, -.48), (5.91, 7.22, 10.68, 15.13), (.06, .46, .93, .27)),
    (21.3, .28, -.29, (.59, -.32, .13, 1.33), (5.06, 8.79, 11.89, 14.45), (.94, .77, .29, .59)),
    (5.7, .21, .61, (-1.57, -.24, .63, -.73), (4.64, 7.31, 9.91, 12.39), (.16, .88, .41, .73)),
    (5.7, .11, .61, (-.43, -1.92, .82, -.97), (18.3, 24.1, 32.4, 41.6), (.68, .52, .04, .31)),
]


def vector(values):
    return 'float4(' + ','.join(f'{v:.9f}' for v in values) + ')'


def quartet(i, size, share, turn, angles, cycles, phases):
    dx = vector(cos(turn+a) for a in angles)
    dy = vector(sin(turn+a) for a in angles)
    # Celerity from omega² = g k. Round the number of cycles in 1280
    # seconds rather than the spatial frequency, preserving seamless motion.
    grow = 'growth' if i < 2 else '1.'
    power = f'windEnergy*{share}' if i<4 else f'windEnergy*{share}+.05*rain'
    return f"""
{{
    const float4 ux = {dx};
    const float4 uy = {dy};
    float4 freq = {vector(cycles)} / ({size:.5f} * {grow});
    float4 cycles = floor(1280.*sqrt(1.56131*freq)+.5);
    // Long, irregular interference bends each front independently.
    // Keep the bend slower than the carrier wave and filter it before
    // it can appear as detached flecks in the orbital view.
    float4 run = (q.x*ux+q.y*uy)*freq;
    float4 side = (q.y*ux-q.x*uy)*freq;
    float4 bend = sin(TAU*frac(.31*side+.16*run+.4*{vector(phases)}-floor(cycles*.25)*clock01));
    bend += .61*sin(TAU*frac(.52*side-.19*run+{vector(phases)}+floor(cycles*.37)*clock01));
    float4 phase = TAU * frac(run + .195*bend + {vector(phases)} - frac(cycles*clock01));
    float4 seen = 1.-smoothstep(.14,.43,footprint*freq);
    float4 rise = sin(phase), lean = cos(phase);
    // Sharpen a crest and round its trough. Filter the second harmonic
    // separately. Four unit-direction cosines contribute variance 4/2.
    float4 second = 1.-smoothstep(.07,.215,footprint*freq);
    float4 slopes = lean*(seen + .29*rise*second)*.98965;
    windSlope += sqrt(.5*({power}))*float2(dot(slopes,ux),dot(slopes,uy));
    float4 resolved = rise*seen;
    lift{i} = dot(resolved,float4(.707107,.707107,.707107,.707107));
    // Long waves advect the finer ripples across their faces.
    q += ({size:.5f}*.00153)*float2(dot(resolved,ux),dot(resolved,uy));
}}
"""


code = """
const float TAU = 6.28318530718;
float2 p = Domain.xy+(GridUV.xy-.5)*Domain.z;
float footprint = max(length(ddx(p)),length(ddy(p)));
float clock01 = frac(Weather.w/256.);
float2 along = Wind.xy*rsqrt(max(dot(Wind.xy,Wind.xy),1.e-7));
float2 across = float2(-along.y,along.x);
float speed = max(Wind.z,0.);
float growth = clamp(speed*speed/42.25,.6,1.45);
float variance = Wind.w>0. ? Wind.w : .003+.00512*speed;
float rain = saturate(Weather.y);
float2 uv = float2(dot(p,along),dot(p,across));

// Gust packets cross the scene at about 3 m/s along the wind. Only
// integral clock harmonics are used, including the slow refraction field.
float4 large = sin(TAU*frac(uv.x*float4(.00192,.00103,.00037,.00271)
                          +uv.y*float4(-.0013,.00161,.00064,.00084)
                          -clock01*float4(7.,4.,1.,10.)));
float gust = dot(large,float4(.132,.103,.094,.065));
float windEnergy = variance*max(0.,Weather.x)*(1.+gust)*(1.-.38*rain);
float2 refraction = 3.6*large.xz+1.7*large.wy;
float2 q = uv+refraction;
float2 windSlope = float2(0.,0.);
float lift0,lift1,lift2,lift3,lift4;
""" + ''.join(quartet(i,*band) for i,band in enumerate(bands)) + """
float2 slope = along*windSlope.x+across*windSlope.y;

// The four long-wave phases are supplied directly by seaMotion, in
// radians. Keep their amplitude independent of wind and local gusts.
float2 swellXY = p+along*refraction.x+across*refraction.y;
float4 kx = float4(Train0.x,Train1.x,Train2.x,Train3.x);
float4 kz = float4(Train0.y,Train1.y,Train2.y,Train3.y);
float4 strength = float4(Train0.z,Train1.z,Train2.z,Train3.z);
float4 angle = float4(Train0.w,Train1.w,Train2.w,Train3.w);
float4 k = sqrt(max(kx*kx+kz*kz,1.e-12));
float4 swell = cos(swellXY.x*kx+swellXY.y*kz-angle)*strength/k;
swell *= 1.-smoothstep(.16,.42,footprint*k/TAU);
slope += float2(dot(swell,kx),dot(swell,kz));

// Instability builds where long and intermediate crests coincide. Use
// the windward face for a thinner broken streak behind each whitecap.
float crest = .726*lift0+.61*lift1+.29*lift2;
float breaking = 3.22-1.16*saturate((speed-3.)/9.)-.58*saturate((speed-12.)/10.)
                 -.49*(Weather.x-1.)-.82*gust;
float edge = .42+min(.65,.46*fwidth(crest));
float lace = .29*lift2+.21*lift3+.19*lift4;
float ribbon = smoothstep(breaking-edge,breaking+edge,crest+.17*lace);
float wake = smoothstep(breaking-.58,breaking+.14,crest-.18*lift2)
             *smoothstep(.012,.17,windSlope.x);
float pores = saturate(.58+.22*lace+.13*lift4);
float foam = (ribbon*pores+.24*wake*saturate(.46+.41*lace))
             *smoothstep(2.3,6.7,speed)*(1.-.46*rain);

return float3(16.,16.,16.)+float3(saturate(.5+slope),saturate(foam));
"""

# The default VectorParameter pin is RGB. Connect RGBA explicitly for
# the variance, clock, and train phases, all carried in channel four.
sources = {'GridUV': node('TextureCoordinate', -1250, -900, coordinate_index=0)}
defaults = {'Domain': (0.,0.,1000.,0.), 'Wind': (1.,0.,6.5,.03628), 'Weather': (1.,0.,0.,0.)}
defaults.update({f'Train{i}': (0.,0.,0.,0.) for i in range(4)})
for i,(name,values) in enumerate(defaults.items()):
    sources[name] = node('VectorParameter', -1250, -680+i*270,
                         parameter_name=name, default_value=u.LinearColor(*values))
pins = []
for name in sources:
    pin = u.CustomInput()
    pin.set_editor_property('input_name',name)
    pins.append(pin)
field = node('Custom', -475, -80, inputs=pins, code=code,
             output_type=u.CustomMaterialOutputType.CMOT_FLOAT3)
for name, source in sources.items():
    assert edit.connect_material_expressions(source, '' if name=='GridUV' else 'RGBA',
                                             field, name), name
assert edit.connect_material_property(field, '', u.MaterialProperty.MP_EMISSIVE_COLOR)
assert assets.save_loaded_asset(mat, only_if_is_dirty=False)
u.log('WATCHCAMERA saved M_Sea')
