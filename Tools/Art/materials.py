"""Generate the native, default-lit materials via Unreal's PythonScript commandlet."""
from math import sin, cos, pi, sqrt
import unreal as u

edit = u.MaterialEditingLibrary
assets = u.EditorAssetLibrary
prop = u.MaterialProperty


def start(name):
    global mat, paint, pos, uv, rain
    path = '/Game/Art/' + name
    if assets.does_asset_exist(path):
        mat = assets.load_asset(path)
        edit.delete_all_material_expressions(mat)
    else:
        mat = u.AssetToolsHelpers.get_asset_tools().create_asset(
            name, '/Game/Art', u.Material, u.MaterialFactoryNew())
    mat.set_editor_property('two_sided', True)
    paint = node('VertexColor', -410)
    pos = node('WorldPosition', -110)
    uv = node('TextureCoordinate', 100, coordinate_index=0)
    rain = node('ScalarParameter', 355, parameter_name='Weather', default_value=0.0)


def node(kind, y, x=-1270, **values):
    n = edit.create_material_expression(mat, getattr(u, 'MaterialExpression'+kind), x, y)
    for k, v in values.items():
        n.set_editor_property(k, v)
    return n


def custom(code, y, x=-480, scalar=False, **sources):
    pins = []
    for key in sources:
        pin = u.CustomInput()
        pin.set_editor_property('input_name', key)
        pins.append(pin)
    n = node('Custom', y, x, inputs=pins, code=code, output_type=(
        u.CustomMaterialOutputType.CMOT_FLOAT1 if scalar else u.CustomMaterialOutputType.CMOT_FLOAT3))
    for name, source in sources.items():
        expression, output = source if isinstance(source, tuple) else (source, '')
        assert edit.connect_material_expressions(expression, output, n, name), name
    return n


def link(n, output):
    assert edit.connect_material_property(n, '', output), str(output)


def finish():
    assert assets.save_loaded_asset(mat, only_if_is_dirty=False)
    u.log('Watchfloor saved ' + mat.get_name())


def noise(name, coord):
    """Band-limit interpolated value noise before sampling in grazing or orbital views."""
    return f"""
float {name};
{{
    float2 q = {coord};
    float2 f = frac(q);
    f = f*f*(3.-2.*f);
    q = floor(q);
    float4 h = frac((q.x+float4(0.,1.,0.,1.))*.1031);
    float4 j = frac((q.y+float4(0.,0.,1.,1.))*.0973);
    float4 k = frac((h+.137)*j*113.759 + (h+j)*47.317);
    {name} = (lerp(lerp(k.x,k.y,f.x),lerp(k.z,k.w,f.x),f.y)-.5)
          * (1.-smoothstep(.27,1.25,length(fwidth({coord}))));
}}
"""


# Both noise and normal perturbation stay in object space for the WFR models.
# Procedural level geometry falls back to world space via its zero-valued UV1.
def solid():
    start('M_Solid')
    mat.set_editor_property('blend_mode',u.BlendMode.BLEND_MASKED)
    eye = node('CameraVectorWS',1290)
    plan = node('TextureCoordinate', 570, coordinate_index=1)
    elev = node('TextureCoordinate', 785, coordinate_index=2)
    watch = node('ScalarParameter', 1030, parameter_name='WatchTime', default_value=0.)
    shared = """
float3 p = (Lift.y > .5) ? float3(Plan.xy,Lift.x) : PointWS.xyz*.01;
float2 q0 = p.xy + p.z*float2(.53,.83);
float2 q1 = (p.xy + p.z*float2(.37, .95)) * float2(2.2,.24);
""" + noise('mottling', 'q0*.55') + noise('streak', 'q1*5.') + noise('fine', 'q0*21.')
    grit = custom(shared + """
return float3(mottling,streak,fine);
""", -570, -845, Plan=plan, Lift=elev, PointWS=pos)
    leaves = custom("""
float3 p = (Lift.y>.5) ? float3(Plan.xy,Lift.x) : PointWS.xyz*.01;
float2 twigs = float2(.72*p.x-.69*p.y+.47*p.z,.69*p.x+.72*p.y+.86*p.z);
float2 stem = float2(p.x+p.z*.57,p.y+p.z*1.12);
""" + noise('lobes','twigs*1.73') + noise('sprigs','stem*5.9') + noise('leaf','twigs*16.1') + """
return float3(lobes,sprigs,leaf);
""", -940, -832, Plan=plan, Lift=elev, PointWS=pos)
    link(custom("""
if (Kind.x<4.5 || Kind.x>5.5) return 1.;
float3 a = cross(ddx(PointWS.xyz),ddy(PointWS.xyz));
float facing = abs(dot(a,ToEye.rgb))*rsqrt(max(.000001,dot(a,a)));
float density = .51+.36*facing+.68*Patch.x+.84*Patch.y+.71*Patch.z;
return saturate(density);
""", -895, scalar=True, Kind=uv, PointWS=pos, ToEye=eye, Patch=leaves),
        prop.MP_OPACITY_MASK)
    link(custom("""
float wear = .22*Grain.x + .23*Grain.y + .17*Grain.z;
float wet = Rain*saturate(.77 + .56*Grain.x);
float3 pigment = Tint.rgb;
if (Kind.x > 6.5 && Kind.x < 7.5) {
    // Gradual splash-back, grime streaks and runoff on fixed metalwork.
    float dirt = 1.-smoothstep(.06,1.43,Lift.x+.58*Grain.x+.29*Grain.y);
    float rust = smoothstep(.18,.45,Grain.y+.26*Grain.x)*saturate(.25+dirt);
    pigment *= 1.-.36*dirt;
    pigment = lerp(pigment,pigment*float3(.83,.58,.38),rust*.45);
}
if (Kind.x > 4.5 && Kind.x < 5.5) {
    float under = (Lift.y>.5) ? 1.-smoothstep(.6,7.,Lift.x) : 0.;
    float fleck = dot(Patch,float3(.61,.83,.94));
    pigment *= clamp(1.08-.24*under+.59*Grain.x+.41*Grain.z+fleck,.31,2.04);
    pigment += float3(.011,.015,.007)*saturate(.5+fleck);
}
return saturate(pigment*(1. + wear - .24*wet));
""", -490, Tint=paint, Grain=grit, Rain=rain, Kind=uv, Lift=elev, Patch=leaves), prop.MP_BASE_COLOR)
    link(custom("""
return clamp(Matte + .14*Grain.z + .17*Grain.y - Rain*.29,.09,.98);
""", -240, scalar=True, Matte=(paint, 'A'), Grain=grit, Rain=rain), prop.MP_ROUGHNESS)
    link(custom('return saturate(Kind.y);', 25, scalar=True, Kind=uv), prop.MP_METALLIC)
    link(custom('return Tint.rgb * (Kind.x > 8.5 ? 6. : 0.);', 260, Tint=paint, Kind=uv),
         prop.MP_EMISSIVE_COLOR)
    link(custom("""
float2 leafSlope = Kind.x>4.5 && Kind.x<5.5 ? .92*Patch.xy : float2(0.,0.);
return normalize(float3(Grain.zy*.13+Grain.xx*.026+leafSlope,1.));
""", 470, Grain=grit, Kind=uv, Patch=leaves),
         prop.MP_NORMAL)
    link(custom("""
float strength = .62+.72*Rain;
if (Kind.x > 4.5 && Kind.x < 5.5) {
    // Displacements in centimetres. Roots are immobile, only the crown bends.
    float h = saturate((Lift.x-.25)*.085);
    float gust = sin(WatchTime*1.27 + Lift.x*.14) + .4*sin(WatchTime*2.75);
    float flutter = sin(WatchTime*4.3+Plan.x*1.38-Plan.y*2.36+Lift.x);
    return strength*h*h*float3(9.7*gust,3.8*gust+2.3*flutter,1.84*flutter);
}
if (Kind.x > 5.5 && Kind.x < 6.5) {
    float tail = saturate((Plan.x-.66)*.278);
    float swell = sin(WatchTime*4.96-Plan.x*2.22);
    return strength*tail*float3(0.,13.*swell,10.*swell+7.*sin(WatchTime*2.43));
}
return float3(0.,0.,0.);
""", 740, WatchTime=watch, Plan=plan, Lift=elev, Kind=uv, Rain=rain),
         prop.MP_WORLD_POSITION_OFFSET)
    finish()


def land():
    start('M_Land')
    shared = """
float2 p = PointWS.xy*.01;
float2 soil = float2(.862*p.x + .504*p.y, -.504*p.x + .862*p.y);
float2 wheel = p*float2(.032,1.7);
float2 gravel = soil + float2(p.y*.28,p.x*.15);
float2 upland = float2(.353*p.x-.936*p.y,.936*p.x+.353*p.y);
""" + noise('regional','soil*.019') + noise('swath','upland*.058') + """
// Warp the middle and smaller frequency bands to avoid square patches.
float2 parcel = gravel + float2(23.*swath,31.*regional);
float2 grass = float2(.64*parcel.x-.77*parcel.y, .77*parcel.x+.64*parcel.y);
""" + noise('brush','grass*.113') + noise('clumps','parcel*.29') + """
float2 weeds = upland + float2(1.83*brush,1.37*clumps);
float2 wisps = float2(.897*weeds.x-.442*weeds.y,.442*weeds.x+.897*weeds.y);
float2 rows = float2(.042*p.x,.54*p.y+.038*p.x+.54*regional+.15*swath);
""" + noise('reed','weeds*.98') + noise('blades','wisps*2.85') + noise('rowTone','rows') + noise('fleck','gravel*7.1') + noise('pores','wisps*36.') + noise('stain','wheel')
    # x is a pigment multiplier, y is the local water film, z is a height proxy.
    surface = custom(shared + """
float wet = Rain*saturate(.67 + .67*regional + .56*clumps - .22*fleck);
float shade = 1. + .17*regional + .1*clumps + .18*fleck + .14*pores;
float bump = .35*fleck + .33*pores;
float pixel = max(.0001, length(fwidth(p)));
float fine = 1.-smoothstep(.19,1.,pixel);
if (Kind.x<.5) {
    // Uneven cast concrete, dark joint sealant and marginal spalling.
    float2 cell = p/5.;
    float2 edge = abs(frac(cell+.5)-.5)*5.;
    float d = min(edge.x,edge.y);
    float2 tile = floor(cell);
    float tint = frac(dot(tile,float2(.184,.398)) + .043*tile.x*tile.y) - .5;
    float damage = .57 + .65*fleck + .39*clumps;
    float seam = saturate((.014-d)/pixel+.5)*min(1.,.03/pixel);
    float rim = (1.-smoothstep(.015,.12+pixel,d))*min(1.,.095/pixel);
    shade += fine*(.16*tint - .57*seam - .25*rim*damage) + .31*stain;
    shade += .14*brush + .16*reed + .13*blades + .24*rowTone;
    bump -= fine*(.22*rim + .19*seam);
    wet += Rain*.14*rim;
} else if (Kind.x<1.5) {
    // The wider and finer patches are deliberately rotated off the parcel grid.
    shade += .19*regional + .29*swath + .39*brush + .22*clumps;
    shade += .59*reed + .61*blades + .69*fleck + .52*pores + .18*rowTone;
    shade -= .25*smoothstep(.13,.43,brush+.42*reed+.19*swath);
    bump += .52*fleck + .6*pores + .67*reed + .45*blades + .31*brush;
    // Subdivide mapped agricultural cover into irregular bunded fields.
    // Boundaries and furrows are synthetic detail below the source resolution.
    float2 track = soil + float2(4.2*regional+.53*brush,6.7*regional+.26*swath);
    float strip = floor(track.x/107.);
    float2 uvLot = float2(track.x/107.,track.y/(29.+18.*frac(strip*.478))+strip*.713);
    float2 lot = floor(uvLot);
    float2 margins = abs(frac(uvLot+.5)-.5)*float2(107.,37.);
    float border = min(margins.x,margins.y);
    float id = frac(dot(lot,float2(.2319,.6412))+.0437*lot.x*lot.y);
    float fence = (1.-smoothstep(.43,1.07+pixel,border))*min(1.,2.5/pixel);
    float furrow = sin(track.y*3.88+4.*id+regional)*.069*(1.-smoothstep(.28,1.4,pixel));
    float agriculture = smoothstep(.08,.86,-Kind.y)*(1.-smoothstep(5.,38.,pixel));
    shade += agriculture*((id-.5)*.48 + furrow - .41*fence + .095*rowTone);
    bump += agriculture*(furrow-.13*fence);
    wet *= .39;
} else if (Kind.x<2.5) {
    shade += .31*regional + .38*clumps + .62*fleck + .29*stain;
    bump += .72*fleck + .42*clumps;
} else if (Kind.x<3.5) {
    // Different aggregate size and a longitudinal binder streak on asphalt.
    shade += .45*stain + .42*pores + .25*fleck + .19*blades + .12*reed;
    shade += .32*rowTone + .15*swath + .16*brush;
    bump += .26*pores;
} else {
    shade = 1. + .16*fleck + .12*pores;
}
return float3(max(.18,shade),saturate(wet),bump);
""", -510, -860, PointWS=pos, Kind=uv, Rain=rain)
    link(custom("""
float3 dry = Tint.rgb * Finish.x;
if (Kind.x > .5 && Kind.x < 1.5) {
    float straw = saturate((Finish.x-1.11)*.68);
    dry *= float3(.65,.77,.63);
    dry = lerp(dry, dry.g*float3(1.08,.88,.49),straw);
} else if (Kind.x<.5 || (Kind.x>2.5 && Kind.x<3.5)) {
    dry *= .82;
}
return saturate(dry*lerp(float3(1.,1.,1.),float3(.54,.58,.65),Finish.y));
""", -430, Tint=paint, Finish=surface, Kind=uv), prop.MP_BASE_COLOR)
    link(custom("""
return clamp(lerp(Matte,.15,Finish.y)+.14*Finish.z,.08,.99);
""", -120, scalar=True, Finish=surface, Matte=(paint, 'A')), prop.MP_ROUGHNESS)
    link(custom('return saturate(Kind.y);', 130, scalar=True, Kind=uv), prop.MP_METALLIC)
    link(custom("""
float2 slope = float2(ddx(Finish.z),ddy(Finish.z));
float2 a = ddx(PointWS.xy);
float2 b = ddy(PointWS.xy);
float det = a.x*b.y - a.y*b.x;
float2 g = float2(b.y*slope.x-a.y*slope.y,a.x*slope.y-b.x*slope.x) * sign(det) / max(.03,abs(det));
return normalize(float3(clamp(-g*(1.7-.68*Finish.y),-.31,.31),1.));
""", 370, PointWS=pos, Finish=surface), prop.MP_NORMAL)
    finish()


def sea():
    start('M_Water')
    clock = node('Time', 560)
    watch = node('ScalarParameter', 780, parameter_name='WatchTime', default_value=-1.)
    # Four groups of directional waves. Omega^2 = g*k per wavelength.
    # Restrict short waves to pixels with enough angular resolution.
    groups = [
        (66., .17, .056, (.81, 1., 1.31, 1.67)),
        (13., -.11, .067, (.75, 1., 1.47, 1.91)),
        (3.2, .39, .068, (.93, 1.19, 1.42, 2.02)),
        (.63, .98, .056, (.85, 1.2, 1.62, 2.25))]
    code = """
float2 p = PointWS.xy*.01;
float t = WatchTime >= 0. ? WatchTime : GameSeconds;
float extent = max(length(ddx(p)),length(ddy(p)));
float2 slope = float2(0.,0.);
float2 fetch = float2(sin(p.y*.032+p.x*.009+.32*t),sin(p.x*.029-p.y*.019+.083*t));
p += 2.8*fetch;
float ridge = 0.;
"""
    for i, (wavelength, direction, energy, ratios) in enumerate(groups):
        def vec(seq):
            return 'float4('+','.join(f'{v:.8f}' for v in seq)+')'
        a = [direction+v for v in (-.83, -.24, .22, .67)]
        k = [2.*pi*r/wavelength for r in ratios]
        code += f"""
{{
    float4 dx = {vec(map(cos,a))}, dy = {vec(map(sin,a))};
    float4 freq = {vec(k)};
    float4 phase = (p.x*dx+p.y*dy)*freq-t*{vec(sqrt(9.81*v) for v in k)} + float4(.7,2.1,4.2,1.5);
    float4 visible = 1.-smoothstep(.68,2.5,extent*freq);
    float4 z = sin(phase)*visible;
    float4 tilt = cos(phase)*visible*(1.+.38*z);
    slope += {energy}*float2(dot(tilt,dx),dot(tilt,dy));
    ridge += {(.29, .27, .18, .13)[i]} * dot(z,float4(1.,1.,1.,1.));
    p += {wavelength * .005} * float2(dot(z,dx),dot(z,dy));
}}
"""
    waves = custom(code + """
slope *= .85+.7*Rain;
float foam = smoothstep(1.15-.32*Rain,1.62-.27*Rain,ridge)*saturate(.17+1.75*slope.x);
slope *= .95+.13*fetch.x+.15*fetch.y;
return float3(slope,foam);
""", -520, -830, PointWS=pos, WatchTime=watch, GameSeconds=clock, Rain=rain)
    link(custom("""
float3 water = Tint.rgb*clamp(1.01+Chop.x*.48+Chop.y*.31,.68,1.23);
return lerp(water,float3(.72,.84,.86),Chop.z);
""", -400, Chop=waves, Tint=paint), prop.MP_BASE_COLOR)
    link(custom('return normalize(float3(-Chop.xy,1.));', -180, Chop=waves), prop.MP_NORMAL)
    link(custom("""
return clamp(.126+.16*Matte+.37*Chop.z+.081*Rain,.09,.75);
""", 50, scalar=True, Matte=(paint, 'A'), Chop=waves, Rain=rain), prop.MP_ROUGHNESS)
    link(node('Constant', 310, -480, r=.255), prop.MP_SPECULAR)
    finish()


solid()
land()
sea()
