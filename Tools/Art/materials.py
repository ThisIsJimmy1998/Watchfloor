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


def noise(name, coord, reclaimed=False):
    """Band-limit interpolated value noise before sampling in grazing or orbital views."""
    basis = ''
    curve = '    f = f*f*(3.-2.*f);\n'
    blend = f"""    {name} = (lerp(lerp(k.x,k.y,f.x),lerp(k.z,k.w,f.x),f.y)-.5)
          * (1.-smoothstep(.27,1.25,length(fwidth({coord}))));"""
    if reclaimed:
        # Only the metre-scale grain on reclaimed coral shows a distinct
        # square pattern in the optical views. The undistorted derivative
        # still controls its cutoff. The triangular basis has unit area.
        basis = """
    bool fillGrain = Kind.x>1.5 && Kind.x<2.5 && Kind.y>1.5;
    if (fillGrain) q = float2(.93060486*q.x-.53728497*q.y,1.07456994*q.y);"""
        curve = ''
        # A radial weight vanishes with zero slope at the opposite edge.
        # Mixing the corner values breaks the old shared row/column phase.
        # The 0.915 factor matches the original grain contrast.
        blend = f"""    if (fillGrain) {{
        k = frac((k+.85*h)*(k+1.43*j)*13.97);
        float4 x = f.x-float4(0.,1.,0.,1.);
        float4 y = f.y-float4(0.,0.,1.,1.);
        float4 w = max(0.,.75-x*x-y*y-x*y);
        w *= w;
        {name} = .915*(dot(w,k)/dot(w,float4(1.,1.,1.,1.))-.5);
    }} else {{
        f = f*f*(3.-2.*f);
        {name} = lerp(lerp(k.x,k.y,f.x),lerp(k.z,k.w,f.x),f.y)-.5;
    }}
    {name} *= 1.-smoothstep(.27,1.25,length(fwidth({coord})));"""
    return f"""
float {name};
{{
    float2 q = {coord};{basis}
    float2 f = frac(q);
{curve}    q = floor(q);
    float4 h = frac((q.x+float4(0.,1.,0.,1.))*.1031);
    float4 j = frac((q.y+float4(0.,0.,1.,1.))*.0973);
    float4 k = frac((h+.137)*j*113.759 + (h+j)*47.317);
{blend}
}}
"""


# Both noise and normal perturbation stay in object space for the WFR models.
# Procedural level geometry falls back to world space via its zero-valued UV1.
def solid():
    start('M_Solid')
    mat.set_editor_property('used_with_instanced_static_meshes',True)
    mat.set_editor_property('blend_mode',u.BlendMode.BLEND_MASKED)
    eye = node('CameraVectorWS',1290)
    plan = node('TextureCoordinate', 570, coordinate_index=1)
    elev = node('TextureCoordinate', 785, coordinate_index=2)
    watch = node('ScalarParameter', 1030, parameter_name='WatchTime', default_value=0.)
    optical = node('ScalarParameter', 1830, parameter_name='OpticalPaint', default_value=1.)
    shared = """
float3 p = (Lift.y > .5) ? float3(Plan.xy,Lift.x) : PointWS.xyz*.01;
float2 q0 = p.xy + p.z*float2(.53,.83);
float2 q1 = (p.xy + p.z*float2(.37, .95)) * float2(2.2,.24);
""" + noise('mottling', 'q0*.55') + noise('streak', 'q1*5.') + noise('fine', 'q0*21.')
    grit = custom(shared + """
return float3(mottling,streak,fine);
""", -570, -845, Plan=plan, Lift=elev, PointWS=pos)
    # The sheet pitch follows the building, even across a rotated hip.
    # Integrate over the pixel footprint so ribs disappear before aliasing.
    roof = custom("""
if (Optical<.5 || abs(Kind.x-8.)>.1) return float3(0.,0.,0.);
float2 ridge=float2(cos(Kind.y),sin(Kind.y));
float across=dot(PointWS.xy*.01,ridge);
float width=max(.0001,fwidth(across));
float rib=across*(6.2831853/.152);
float wave=1.-smoothstep(.018,.078,width);
float fold=abs(frac(across/.912+.5)-.5)*.912;
float lap=(1.-smoothstep(.006,.017+width,fold))*min(1.,.04/width);
float roll=frac(.618034*floor(across/.912))-.5;
float panel=roll*(1.-smoothstep(.18,.46,width));
float gain=.13*panel-.27*lap+.095*wave*cos(rib);
return float3(gain,.215*wave*sin(rib)*ridge);
""", -310, -875, PointWS=pos, Kind=uv, Optical=optical)
    leaves = custom("""
float3 p = (Lift.y>.5) ? float3(Plan.xy,Lift.x) : PointWS.xyz*.01;
float2 twigs = float2(.72*p.x-.69*p.y+.47*p.z,.69*p.x+.72*p.y+.86*p.z);
float2 stem = float2(p.x+p.z*.57,p.y+p.z*1.12);
""" + noise('lobes','twigs*.84') + noise('sprigs','stem*2.86') + noise('leaf','twigs*7.67') + """
return float3(lobes,sprigs,leaf);
""", -940, -832, Plan=plan, Lift=elev, PointWS=pos)
    link(custom("""
if (Kind.x<4.5 || Kind.x>5.5 || Lift.y>1.5) return 1.;
float3 a = cross(ddx(PointWS.xyz),ddy(PointWS.xyz));
float facing = abs(dot(a,ToEye.rgb))*rsqrt(max(.000001,dot(a,a)));
float density = .435+.32*facing+.92*Patch.x+1.10*Patch.y+.97*Patch.z;
return saturate(density);
""", -895, scalar=True, Kind=uv, PointWS=pos, ToEye=eye, Patch=leaves, Lift=elev),
        prop.MP_OPACITY_MASK)
    link(custom("""
float wear = .22*Grain.x + .23*Grain.y + .17*Grain.z;
float wet = Rain*saturate(.77 + .56*Grain.x);
float3 pigment = Tint.rgb;
// Profiled roofs, painted fixed equipment and architectural glazing.
// The regular lattice vanishes with distance, leaving the low-frequency
// run-off pattern. Never apply this to signal emitters or moving models.
if (Optical>.5 && abs(Kind.x-8.)<.1) {
    float oxide=smoothstep(.11,.48,.87*Grain.x+.61*Grain.y+.20*Grain.z);
    float age=saturate((Matte-.39)*2.65);
    float weathered=1.+Sheet.x+.28*Grain.x+.19*Grain.y+.11*Grain.z;
    return saturate(pigment*weathered*(1.-.19*wet)*(1.-float3(.15,.29,.39)*age*oxide));
}
if (Optical>.5 && abs(Kind.x-4.)<.1 && Lift.y<.5) {
    if (Matte<.365) {
        float3 face=cross(ddx(World.xyz),ddy(World.xyz));
        float angle=abs(dot(face,ToEye.rgb))*rsqrt(max(1e-12,dot(face,face)));
        float sky=smoothstep(-.29,.48,ToEye.z);
        float fresnel=pow(1.-saturate(angle),4.);
        float3 tint=lerp(float3(.019,.024,.021),float3(.102,.158,.209),sky);
        return saturate(pigment*(.85+.12*Grain.x)+tint*(.17+fresnel*.75));
    }
    float3 dp=cross(ddx(World.xyz),ddy(World.xyz));
    float vertical=1.-saturate(abs(dp.z)*rsqrt(max(1e-12,dot(dp,dp))));
    float2 metres=World.xy*.01;
    float drip=sin(dot(metres,float2(3.43,2.74)))+.46*sin(dot(metres,float2(12.33,-9.6)));
    float damp=vertical*smoothstep(.20,.80,.39*drip+.56*Grain.x+.25*Grain.y);
    return saturate(pigment*(1.+wear-.18*wet)*(1.-float3(.16,.18,.21)*damp*smoothstep(.52,.81,Matte)));
}
// Ground equipment and fixed installations. Project differential
// weathering in local metres so orbiting or animating a mesh never
// slides the finish. Ignore lights, wind-driven parts and terrain.
if (Optical>.5 && Lift.y>.5 && (abs(Kind.x-7.)<.1 || abs(Kind.x)<.1)) {
    float3 d=cross(ddx(World.xyz),ddy(World.xyz));
    float3 n=d*rsqrt(max(1e-12,dot(d,d)));
    float facing=saturate(abs(dot(n,ToEye.rgb)));
    if (Matte<.245 && Kind.y<.48) {
        // Polished, dark lenses and building glazing in the source mesh.
        float glint=pow(1.-facing,4.);
        float sky=smoothstep(-.38,.22,ToEye.z);
        float dark=1.-smoothstep(.12,.42,dot(pigment,float3(.213,.715,.072)));
        float3 reflection=lerp(float3(.04,.048,.034),float3(.121,.179,.231),sky);
        return saturate(pigment*(.94+.08*Grain.z)+reflection*dark*(.11+glint*.93));
    }
    float thickness=length(fwidth(float3(Plan.xy,Lift.x)));
    float fine=1.-smoothstep(.02,.44,thickness);
    float side=1.-abs(n.z);
    float upward=abs(n.z)*smoothstep(.17,.92,Lift.x);
    float spray=(1.-smoothstep(.14,.94,Lift.x+.31*Grain.x+.126*Grain.y))*side;
    float runoff=side*smoothstep(.17,.45,.83*Grain.y+.30*Grain.x);
    float patina=saturate(.8*(Matte-.25)+.31*Kind.y);
    float3 dust=float3(.129,.10,.074)*smoothstep(-.32,.17,Grain.x+.43*Grain.y);
    pigment=lerp(pigment,dust,patina*(.46*spray+.13*upward)*(1.-.7*wet));
    pigment*=1.-patina*runoff*float3(.19,.26,.31);
    pigment*=1.+fine*(.15*Grain.z+.06*Grain.y);
}
// WatchArt's negative surface IDs belong exclusively to model-space
// aircraft and ships. All detail follows the parent through a heading
// change. Suppress optical paint in the IR and active radar channels.
if (Optical>.5 && Kind.x<-.5 && Lift.y>.5) {
    float3 p=float3(Plan.xy,Lift.x);
    float3 dx=ddx(p),dy=ddy(p);
    float3 span=max(abs(dx)+abs(dy),.00001);
    float px=max(span.x,max(span.y,span.z));
    float3 axis=abs(cross(dx,dy));
    bool top=axis.z>max(axis.x,axis.y);
    bool nose=axis.x>max(axis.y,axis.z);
    float2 uv=top?p.xy:(nose?p.zy:p.xz);
    float2 width=top?span.xy:(nose?span.zy:span.xz);
    float grey=dot(pigment,float3(.2126,.7152,.0722));
    if(Kind.x<-4.5) {
        // Preserve warm/tinted canopies. A cool grazing reflection
        // separates dark optical panes from matte paint in the shade.
        float3 face=cross(ddx(World.xyz),ddy(World.xyz));
        float grazing=1.-saturate(abs(dot(face,ToEye.rgb))*rsqrt(max(1e-12,dot(face,face))));
        return saturate(pigment+float3(.036,.057,.078)*grazing*grazing*(1.-saturate(grey*1.6)));
    }
    if(Kind.x> -1.5) {
        // The original lacquer uses uneven spray, fine paired seams
        // and touch-up patches. Rivets and stencil text are in the WFR.
        // Leave the original trim, metal struts and tyres alone.
        if (Matte<.50 || Matte>.77 || Kind.y>.36)
            return saturate(pigment*(1.+.055*Grain.z-.08*wet));
        float2 pitch=nose?float2(.153,.29):float2(.32,.19);
        float2 tile=uv/pitch+float2(.5,.37);
        float2 dist=(frac(tile+.5)-.5)*pitch;
        float2 fade=1.-smoothstep(.002,.016,width);
        float2 cut=fade*(1.-smoothstep(.001-.5*width,.002+.5*width,abs(dist)));
        float2 lip=fade*(1.-smoothstep(.0006-.5*width,.0016+.5*width,abs(dist-.0034)));
        float2 cell=floor(tile);
        float panelTint=frac(dot(cell,float2(.754877,.56984)))-.5;
        float panel=panelTint*(1.-smoothstep(.02,.075,px));
        // Airflow streaks at lower panel edges and subtle differences in
        // oxide and replacement lacquer, filtered as the panels recede.
        float streak=fade.y*smoothstep(.09,.34,-Grain.y+.18*Grain.x);
        float drain=streak*exp(-abs(dist.y)*47.)*saturate(.5+Grain.z);
        float gain=1.+.085*Grain.x+.047*Grain.y+.075*Grain.z+.061*panel-.12*drain;
        gain*=1.-.21*max(cut.x,cut.y)+.105*max(lip.x,lip.y);
        return saturate(pigment*gain*(1.-.16*wet));
    }
    if(Kind.x< -3.5) return saturate(pigment*(1.+.16*Grain.x-.19*wet));
    // Staggered deck and topside steel plates, as in the original
    // hull finish. Resolve a joint only while larger than a pixel.
    float2 sheet=top?float2(5.86,2.31):float2(7.28,1.82);
    float2 bay=uv/sheet+float2(.16,.37);
    bay.x+=.43*floor(bay.y);
    float2 joint=abs(frac(bay+.5)-.5)*sheet;
    float edge=min(joint.x,joint.y);
    float weld=(1.-smoothstep(.014,.052+.87*px,edge))*min(1.,.075/px);
    float bead=(1.-smoothstep(.01,.038+px,abs(edge-.071)))*min(1.,.043/px);
    float plate=frac(dot(floor(bay),float2(.754877,.56984)))-.5;
    float detail=1.-smoothstep(.14,1.3,px);
    float usePaint=smoothstep(.012,.055,grey)*(1.-smoothstep(.58,.78,grey));
    float service=Kind.x> -2.5 ? .38 : 1.;
    float dirt=smoothstep(.14,.46,Grain.y+.20*Grain.x)*service*(top ? .24 : 1.);
    float tide=1.-smoothstep(.17,1.24,p.z+.24*Grain.y+.12*Grain.z);
    float salt=saturate(1.-abs(p.z-.67-.16*Grain.x)*3.1);
    float runoff=detail*exp(-joint.x*7.1)*smoothstep(-.2,.33,Grain.y+.33*Grain.z);
    float gain=1.+.14*Grain.x+.095*Grain.z+detail*usePaint*(.10*plate-.26*weld+.12*bead-.086*runoff);
    pigment*=gain*(1.-.16*wet);
    if(!top) {
        pigment*=1.-float3(.15,.24,.29)*dirt*usePaint;
        pigment*=lerp(float3(1.,1.,1.),float3(.58,.67,.72),tide);
        pigment+=float3(.044,.041,.032)*salt*usePaint;
    }
    return saturate(pigment);
}
if ((Kind.x > 6.5 && Kind.x < 7.5) || (Kind.x< -1.125 && Kind.x> -1.375)) {
    // Gradual splash-back, grime streaks and runoff on fixed metalwork.
    float dirt = 1.-smoothstep(.06,1.43,Lift.x+.58*Grain.x+.29*Grain.y);
    float rust = smoothstep(.18,.45,Grain.y+.26*Grain.x)*saturate(.25+dirt);
    pigment *= 1.-.36*dirt;
    pigment = lerp(pigment,pigment*float3(.83,.58,.38),rust*.45);
}
if (Kind.x > 4.5 && Kind.x < 5.5) {
    // Low grass uses the same tint and wind field as trees but has
    // sunlit tips instead of a dark canopy underside.
    if (Lift.y>1.5) {
        float tip = smoothstep(-.04,.22,Lift.x);
        float3 sun = lerp(float3(.77,.80,.75),float3(1.06,1.03,.85),tip);
        float age = .55*sin(.007*World.x+.018*World.y)+.45*sin(.012*World.x-.013*World.y);
        return saturate(pigment*sun*(.91+.21*age+.19*Grain.y-.13*wet));
    }
    float under = (Lift.y>.5) ? 1.-smoothstep(.6,7.,Lift.x) : 0.;
    float fleck = dot(Patch,float3(.61,.83,.94));
    pigment *= clamp(1.08-.24*under+.59*Grain.x+.41*Grain.z+fleck,.31,2.04);
    // Adjacent instances share geometry, but receive different amounts
    // of light and grow leaves of different ages. Keep the change smooth
    // within a single crown and avoid painting stripes across a whole stand.
    float2 metres = .01*World.xy;
    float age = .55*sin(dot(metres,float2(.155,.062)))+.45*sin(dot(metres,float2(.054,-.109)));
    float fresh = saturate(.39+.44*age+.18*Patch.y);
    pigment *= lerp(float3(.79,.89,.94),float3(.85,1.005,.67),fresh);
    pigment *= .93+.23*age;
    pigment += float3(.005,.011,.006)*saturate(.35+fleck);
    pigment *= clamp(.94+.76*Patch.x+1.04*Patch.y+.84*Patch.z,.25,1.78);
    // Hainan only. At regional scale the pale leaf tips are much
    // brighter than the closed woodland. Project the vertical derivative
    // off the sight line so steep triangles do not trigger an early fade.
    if (HainanCanopy>.5 && Lift.y>.5) {
        float3 stepY=cross(ddy(World.xyz)*.01,ToEye.xyz);
        float span=length(stepY)*FramePixels.y;
        float distant=smoothstep(1800.,6800.,span);
        float yellow=smoothstep(.035,.31,(pigment.r-pigment.b)/max(.005,pigment.g));
        pigment*=lerp(float3(1.,1.,1.),float3(.34,.50,.82),distant*yellow);
    }
}
return saturate(pigment*(1. + wear - .24*wet));
""", -490, Tint=paint, Grain=grit, Sheet=roof, Rain=rain, Kind=uv, Lift=elev, Patch=leaves, World=pos,
                Plan=plan, ToEye=eye, Matte=(paint,'A'), Optical=optical, FramePixels=node('ViewSize',2050),
                HainanCanopy=node('ScalarParameter',2250,parameter_name='HainanCanopy',default_value=0.)), prop.MP_BASE_COLOR)
    link(custom("""
if(Optical>.5 && Kind.x<-.5 && Lift.y>.5) {
    if(Kind.x< -4.5) return clamp(Matte*(1.-.20*Rain),.08,.34);
    if(Kind.x> -1.5) {
        float film=Rain*saturate(.812+.376*Grain.x);
        float base=Matte+.055*Grain.y+.072*Grain.z;
        return clamp(base*(1.-(Matte>.77 ? .17 : .51)*film),.10,.96);
    }
    float tide=1.-smoothstep(.17,1.24,Lift.x+.24*Grain.y+.12*Grain.z);
    return clamp(Matte+.105*Grain.y+.083*Grain.z-.22*Rain-.19*tide,.14,.97);
}
if(Optical>.5 && ((abs(Kind.x-4.)<.1 && Matte<.365) ||
    (Lift.y>.5 && (abs(Kind.x-7.)<.1 || abs(Kind.x)<.1) && Matte<.245 && Kind.y<.48)))
    return clamp(Matte*.78+.038*Grain.y-.10*Rain,.09,.31);
if(Optical>.5 && abs(Kind.x-8.)<.1)
    return clamp(Matte-.13*Sheet.x+.14*Grain.x+.09*Grain.z-.34*Rain,.14,.97);
return clamp(Matte + .14*Grain.z + .17*Grain.y - Rain*.29,.09,.98);
""", -240, scalar=True, Matte=(paint, 'A'), Sheet=roof, Grain=grit, Rain=rain, Kind=uv,
                Lift=elev, Optical=optical), prop.MP_ROUGHNESS)
    link(custom('return saturate(Kind.y);', 25, scalar=True, Kind=uv), prop.MP_METALLIC)
    link(custom("""
if (Kind.x>8.5) return Tint.rgb*6.;
// A weak diffuse sky term keeps the back of thin blades readable.
// The watch sun controls the term so grass stays dark after sunset.
float tip=smoothstep(-.03,.22,Lift.x);
return Tint.rgb*(Kind.x>4.5 && Kind.x<5.5 && Lift.y>1.5 ? (.036+.074*tip)*Daylight : 0.);
""", 260, Tint=paint, Kind=uv, Lift=elev,
                Daylight=node('ScalarParameter',1440, parameter_name='BladeLight',default_value=0.)),
         prop.MP_EMISSIVE_COLOR)
    link(custom("""
// A narrow folded blade transmits light through both sides. Keep the
// authored upward normal on the reverse face as the view moves past.
if(Optical>.5 && Kind.x<-.5 && Lift.y>.5) {
    float slope=Kind.x< -4.5 ? .006 : (Kind.x> -1.5 ? .038 : .083);
    return normalize(float3(Grain.zy*slope,1.));
}
if (Kind.x>4.5 && Kind.x<5.5 && Lift.y>1.5)
    return Face*normalize(float3(.14*Grain.zy,1.));
if(Optical>.5 && abs(Kind.x-8.)<.1)
    return normalize(float3(Sheet.yz+.056*Grain.zy,1.));
if(Optical>.5 && ((abs(Kind.x-4.)<.1 && Matte<.365) ||
    (Lift.y>.5 && (abs(Kind.x-7.)<.1 || abs(Kind.x)<.1) && Matte<.245 && Kind.y<.48)))
    return normalize(float3(.008*Grain.zy,1.));
float2 leafSlope = Kind.x>4.5 && Kind.x<5.5 ? .92*Patch.xy : float2(0.,0.);
return normalize(float3(Grain.zy*.13+Grain.xx*.026+leafSlope,1.));
""", 470, Grain=grit, Sheet=roof, Matte=(paint,'A'), Kind=uv, Patch=leaves, Lift=elev, Optical=optical, Face=node('TwoSidedSign',1660)),
         prop.MP_NORMAL)
    link(custom("""
float strength = .62+.72*Rain;
if (Kind.x > 4.5 && Kind.x < 5.5) {
    // Displacements in centimetres. Roots are immobile, only the crown bends.
    float h = saturate((Lift.x-.25)*.085);
    float advect = dot(World.xy,float2(.0013,.00053));
    float gust = sin(WatchTime*1.27 + Lift.x*.14 - advect) + .4*sin(WatchTime*2.75-.67*advect);
    float flutter = sin(WatchTime*4.3-2.5*advect+Plan.x*1.38-Plan.y*2.36+Lift.x);
    if(Lift.y>1.5) {
        // The upper 20 cm flex in the passing breeze. The vertex
        // position is object-local and root motion stays exactly zero.
        float blade=saturate(Lift.x*4.);
        return strength*blade*blade*float3(1.3*gust+.74*flutter,.58*gust,-.24*abs(flutter));
    }
    return strength*h*h*float3(9.7*gust,3.8*gust+2.3*flutter,1.84*flutter);
}
if (Kind.x > 5.5 && Kind.x < 6.5) {
    float tail = saturate((Plan.x-.66)*.278);
    float swell = sin(WatchTime*4.96-Plan.x*2.22);
    return strength*tail*float3(0.,13.*swell,10.*swell+7.*sin(WatchTime*2.43));
}
return float3(0.,0.,0.);
""", 740, WatchTime=watch, Plan=plan, Lift=elev, Kind=uv, Rain=rain, World=pos),
         prop.MP_WORLD_POSITION_OFFSET)
    finish()


def survey_inputs(group='Survey'):
    import runpy
    from pathlib import Path
    return runpy.run_path(str(Path(__file__).with_name('ground_map.py')))['inputs'](node,edit,pos,group)


def land():
    start('M_Land')
    import runpy
    from pathlib import Path
    scans = runpy.run_path(str(Path(__file__).with_name('surfaces.py')))['surfaces'](node,edit,pos,uv)
    overlay=survey_inputs()
    # All field pavements use one M_Land instance, independent of the
    # terrain survey, ocean and orbital scenes. Bind no extra textures.
    ramp=runpy.run_path(str(Path(__file__).with_name('ramp_shade.py')))['aircraft'](node,overlay)
    rock, cliff_inputs = runpy.run_path(str(Path(__file__).with_name('cliff.py')))['limestone'](node,edit,noise)
    overlay.update(cliff_inputs)
    overlay.update(survey_inputs('Crown'))
    furrows, harvest = runpy.run_path(str(Path(__file__).with_name('farmland.py')))['cultivated']()
    farm = custom(furrows, -1410, -830, PointWS=pos, Kind=uv, GridWS=overlay['GridWS'],
                  Survey=overlay['Survey'], MapCoord=overlay['MapCoord'])
    # The terrain survey and raised pavement share this material but have
    # different instances. Keep calibration, IR, roads and all site art out.
    optical = node('ScalarParameter', 1320, -2930, parameter_name='OpticalPaint', default_value=1.)
    soil = custom("""
bool basa = abs(GridWS.x+1536.)<.5 && abs(GridWS.y+3072.)<.5;
bool palawan = abs(GridWS.x+2048.)<.5 && abs(GridWS.y+2048.)<.5;
bool guam = abs(GridWS.x+752.)<.5 && abs(GridWS.y+1512.)<.5;
if (!(basa || palawan || guam) || Optical<.5 || Amount<=0. ||
    Kind.x<.99 || Kind.x>2.01 || abs(Kind.y)>1.01) return float3(0.,0.,0.);
// The RGB mosaic at Basa still contains older access lanes and roof prints
// in the grass beyond the 03 threshold. Fade within the approach lights.
float2 metres = .01*PointWS.xy;
float endGrass = smoothstep(2660.,2820.,metres.x)*(1.-smoothstep(3150.,3350.,metres.x));
endGrass *= 1.-smoothstep(92.,135.,abs(metres.y));
return float3(1.,smoothstep(1.,2.,Kind.x),basa?endGrass:0.);
""", -1210, -2070, GridWS=overlay['GridWS'], Amount=overlay['Amount'],
                  Optical=optical, Kind=uv, PointWS=pos)
    def scan(channel):
        return {name:scans[name+channel] for name in ('Apron','Meadow','Road')}
    shared = """
float2 p = PointWS.xy*.01;
float2 soilAxes = float2(.862*p.x + .504*p.y, -.504*p.x + .862*p.y);
float2 wheel = p*float2(.032,1.7);
float2 gravel = soilAxes + float2(p.y*.28,p.x*.15);
float2 upland = float2(.353*p.x-.936*p.y,.936*p.x+.353*p.y);
""" + noise('regional','soilAxes*.019') + noise('swath','upland*.058') + """
// Warp the middle and smaller frequency bands to avoid square patches.
// Tighter spatial warping on coral prevents the dry pigment appearing
// as long liquid streaks over reclaimed land in a close sensor view.
float warp=(Kind.x>1.5 && Kind.x<2.5 && Kind.y>1.5)?.34:1.;
float2 parcel = gravel + warp*float2(23.*swath,31.*regional);
float2 grass = float2(.64*parcel.x-.77*parcel.y, .77*parcel.x+.64*parcel.y);
""" + noise('brush','grass*.113') + noise('clumps','parcel*.29') + """
float2 weeds = upland + float2(1.83*brush,1.37*clumps);
float2 wisps = float2(.897*weeds.x-.442*weeds.y,.442*weeds.x+.897*weeds.y);
float2 rows = float2(.042*p.x,.54*p.y+.038*p.x+.54*regional+.15*swath);
""" + noise('reed','weeds*.98',reclaimed=True) + noise('blades','wisps*2.85') + noise('rowTone','rows') + noise('fleck','gravel*7.1') + noise('pores','wisps*36.') + noise('stain','wheel')
    # x is a pigment multiplier, y is the local water film, z is a height proxy.
    surface = custom(shared + """
float wet = Rain*saturate(.67 + .67*regional + .56*clumps - .22*fleck);
float shade = 1. + .17*regional + .1*clumps + .18*fleck + .14*pores;
float bump = .35*fleck + .33*pores;
float pixel = max(.0001, length(fwidth(p)));
float fine = 1.-smoothstep(.19,1.,pixel);
if (Soil.x>.5) {
    // The same 14 m triangle can span vegetation and a dry river bar.
    // Cross-fade on the interpolated cover instead of switching the whole
    // lighting response at the midpoint of each triangle.
    float stone = Soil.y;
    float root = .26*swath+.33*brush+.22*clumps+.40*reed+.46*blades+.11*rowTone;
    float grains = .14*swath+.27*clumps+.24*reed+.41*fleck+.26*pores;
    shade += .08*regional + lerp(root,grains,stone);
    shade -= .14*smoothstep(.13,.43,brush+.42*reed+.19*swath);
    bump += lerp(.46*fleck+.44*pores+.54*reed+.37*blades+.22*brush,
                 .68*fleck+.28*clumps+.22*reed,stone)+Farm.y;
    wet *= lerp(.39,.82,stone);
} else if (Kind.x<.5) {
    // Uneven cast concrete, dark joint sealant and marginal spalling.
    float2 cell = p/5.;
    float2 edge = abs(frac(cell+.5)-.5)*5.;
    float d = min(edge.x,edge.y);
    float2 tile = floor(cell);
    float tint = frac(dot(tile,float2(.184,.398)) + .043*tile.x*tile.y) - .5;
    float damage = .57 + .65*fleck + .39*clumps;
    float seam = saturate((.014-d)/pixel+.5)*min(1.,.03/pixel);
    float rim = (1.-smoothstep(.015,.12+pixel,d))*min(1.,.095/pixel);
    // A few panels have brighter replacement aggregate. Dark spalling
    // collects in short runs along just one edge of older concrete.
    float laid = frac(dot(tile,float2(.517,.836))+.0391*tile.x*tile.y);
    float fresh = smoothstep(.949,.978,laid);
    float chips = (1.-smoothstep(.06,.26+pixel,d))*min(1.,.36/pixel)
                *smoothstep(.15,.39,clumps+.59*brush+.35*reed);
    shade += fine*(.135*tint - .57*seam - .21*rim*damage) + .24*stain;
    shade += .17*brush + .13*reed + .13*blades + .16*rowTone;
    shade += (1.-smoothstep(.86,3.7,pixel))*(.21*fresh-.39*chips+.11*swath);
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
    float2 track = soilAxes + float2(4.2*regional+.53*brush,6.7*regional+.26*swath);
    float strip = floor(track.x/107.);
    float2 uvLot = float2(track.x/107.,track.y/(29.+18.*frac(strip*.478))+strip*.713);
    float2 lot = floor(uvLot);
    float2 margins = abs(frac(uvLot+.5)-.5)*float2(107.,37.);
    float border = min(margins.x,margins.y);
    float id = frac(dot(lot,float2(.2319,.6412))+.0437*lot.x*lot.y);
    float fence = (1.-smoothstep(.43,1.07+pixel,border))*min(1.,2.5/pixel);
    float furrow = sin(track.y*3.88+4.*id+regional)*.069*(1.-smoothstep(.28,1.4,pixel));
    float agriculture = smoothstep(.08,.86,-Kind.y)*(1.-smoothstep(5.,38.,pixel));
    // Basa follows the existing survey parcel axes, including in the
    // control exposure. Avoid crossing them with a second field grid.
    if (abs(GridWS.x+1536.)<.5 && abs(GridWS.y+3072.)<.5) agriculture=0.;
    shade += agriculture*((id-.5)*.48 + furrow - .41*fence + .095*rowTone);
    bump += agriculture*(furrow-.13*fence)+Farm.y;
    wet *= .39;
} else if (Kind.x<2.5) {
    if (Kind.y>1.5) {
        // Crushed coral fill. Fine aggregate and patchy, oxidized runoff
        // interrupt the much broader colour variation in the coast grid.
        // Wind and runoff break up the thin crust in the exposed areas.
        // Reuse the same filtered world-space bands for hue and roughness.
        float scoured = smoothstep(.08,.39,brush+.64*clumps+.29*swath);
        float chalk = smoothstep(.16,.47,clumps-.76*brush+.48*reed);
        shade += .23*swath + .18*brush + .18*clumps + .38*reed + .21*blades;
        shade += .18*chalk - .18*scoured;
        shade -= .14*smoothstep(.23,.45,swath+.69*brush+.36*reed);
        bump += .21*clumps + .39*reed + .52*fleck + .12*(chalk-scoured);
        wet *= .68;
    } else {
        shade += .31*regional + .38*clumps + .62*fleck + .29*stain;
        bump += .72*fleck + .42*clumps;
    }
} else if (Kind.x<3.5) {
    // Different aggregate size and a longitudinal binder streak on asphalt.
    shade += .45*stain + .42*pores + .25*fleck + .19*blades + .12*reed;
    shade += .32*rowTone + .15*swath + .16*brush;
    bump += .26*pores;
} else {
    shade = 1. + .16*fleck + .12*pores;
}
// Road dust, compacted wheel paths and intermittent edge erosion.
// Distances follow the clipped street instead of the airfield axes.
// The signed fraction lets narrow earth tracks use a single worn pair
// while wider asphalt roads show two. Average out below pixel scale.
float lane = Kind.y+3.;
float2 laneDelta = float2(ddx(lane),ddy(lane));
float lanePixel = max(.0001,abs(laneDelta.x)+abs(laneDelta.y));
// The long aggregate streaks follow the airfield. Derive the street
// tangent from its cross-section so diagonal asphalt does not pick up
// the same uninterrupted striations as the parallel runway.
float2 alongLane = ddx(p)*laneDelta.y - ddy(p)*laneDelta.x;
float skew = alongLane.y*alongLane.y/max(1.e-14,dot(alongLane,alongLane));
if (Kind.y < -1.5 && Kind.x>1.5 && Kind.x<3.5) {
    float dirt = Kind.x<2.5?1.:0.;
    float wander = .092*brush+.062*swath+.029*reed;
    float crossRoad = abs(lane+wander);
    float away = lerp(abs(crossRoad-.49),crossRoad,dirt);
    float rut = abs(away-lerp(.216,.485,dirt));
    float band = lerp(.060,.130,dirt);
    float wear = 1.-smoothstep(band*.43,band+lanePixel*.45,rut);
    float margin = smoothstep(.67,.995,crossRoad+.13*clumps+.075*reed);
    float shoulder = smoothstep(-.26,.28,brush-.74*clumps-.34*swath);
    float visible = lerp(.48,.62,dirt)*(1.-smoothstep(.22,.83,lanePixel));
    float acrossGrain = .18*(1.-dirt)*smoothstep(.015,.33,skew);
    shade -= acrossGrain*(.45*stain+.32*rowTone);
    float contact = wear*min(1.,band*2./lanePixel);
    float eroded = margin*(.41+.59*shoulder);
    float dry = lerp(.046,-.055,dirt);
    shade += visible*(dry+.12*clumps+.12*reed-.23*eroded
               +lerp(-.126,.29,dirt)*contact+.14*shoulder*margin);
    bump -= visible*(.052*eroded+.044*contact);
    wet += Rain*visible*(.18*contact-.09*margin);
}
return float3(max(.18,shade),saturate(wet),bump);
""", -510, -860, PointWS=pos, Kind=uv, Rain=rain, Farm=farm, Soil=soil, GridWS=overlay['GridWS'])
    link(custom("""
float3 dry = Tint.rgb * Finish.x;
if (Soil.x>.5) {
    float m = clamp(dot(Meadow.rgb,float3(.22,.71,.07))/.148,.30,1.83);
    float3 turf = dry*float3(.68,.78,.62);
    float seed = saturate(.63+.47*(Finish.x-1.)+.25*(m-1.));
    float3 lawn = lerp(float3(.070,.111,.043),float3(.210,.162,.082),seed);
    turf = lerp(turf,lawn*Finish.x,saturate(Kind.y)*.84);
    dry = lerp(turf,dry,Soil.y)*(1.+(.39-.18*Soil.y)*(m-1.));
} else if (Kind.x>1.5 && Kind.x<2.5 && Kind.y>1.5) {
    float mineral = 1.-smoothstep(.61,.94,Finish.x);
    dry *= lerp(float3(1.,1.,1.),float3(1.07,.85,.78),mineral);
    float greenCover = smoothstep(.10,.91,Kind.y-2.+.43*(.97-Finish.x));
    float3 scrub = float3(.119,.151,.096)*Finish.x;
    dry = lerp(dry,scrub,.89*greenCover);
    float grit = dot(Apron.rgb,float3(.22,.71,.07))/.051;
    dry *= clamp(.77+.23*grit,.65,1.33);
} else if (Kind.x > .5 && Kind.x < 1.5) {
    float straw = saturate((Finish.x-1.11)*.68);
    dry *= float3(.65,.77,.63);
    dry = lerp(dry, dry.g*float3(1.08,.88,.49),straw);
    float m = dot(Meadow.rgb,float3(.22,.71,.07))/.148;
    float mottling = saturate(.72 + .58*(Finish.x-1.) + .26*(m-1.));
    float3 grass = lerp(float3(.072,.112,.046),float3(.235,.161,.082),mottling);
    dry = lerp(dry,grass*Finish.x,saturate(Kind.y)*.84);
    dry *= clamp(.47+.53*m,.31,1.8);
} else if (Kind.x<.5 || (Kind.x>2.5 && Kind.x<3.5)) {
    float l = dot(Kind.x<.5?Apron.rgb/.051:Road.rgb/.103,float3(.22,.71,.07));
    dry *= .82*clamp(.47+.53*l,.27,1.82);
}
// Georeferenced pigment supplies the large-scale reflectance while the
// high-frequency detail, roughness and normals still come from local scans.
float footprint = max(.001,length(fwidth(PointWS.xy*.01)));
float detail = 1.-smoothstep(.8,5.5,footprint);
float localPattern = clamp(1.+(.28+.29*detail)*(Finish.x-1.),.62,1.48);
// Keep the spectral response of the terrain instead of washing out mapped
// deep foliage with high-roughness meadow grain.
float3 pigment = Survey.rgb*float3(1.02,1.10,1.035);
float leafy = smoothstep(.006,.06,Survey.g-Survey.r);
pigment = lerp(pigment,pigment*float3(.93,1.02,.86),leafy);
float seeWater = smoothstep(.018,.09,Survey.b-Survey.r);
float wetEdge = smoothstep(.004,.08,Survey.g-Survey.r)*seeWater;
float paved = smoothstep(.28,.59,dot(pigment,float3(.22,.71,.07)));
// Suppress inherited footprints along coasts and beneath three-dimensional pavement.
float strength = Amount*MapCoord.z*(1.-.91*wetEdge)*(1.-.43*paved);
if (Kind.y>0. && Kind.y<1.5) {
    // Eliminate duplicate taxiways where hand-graded concrete is a few
    // metres from the laser returns. Preserve darker grass and drainage.
    float suppress = lerp(.61,.89,smoothstep(.86,.91,Amount))*
        (1.-.95*smoothstep(.068,.21,min(Survey.r,Survey.b)));
    strength*=lerp(1.,suppress,Soil.x>.5?smoothstep(0.,.06,Kind.y):1.);
}
float closeGround = (Kind.x>.5 && Kind.x<1.5) ? detail : 0.;
if (Soil.x>.5) closeGround = detail*(1.-.46*Soil.y);
float scanned = clamp(dot(Meadow.rgb,float3(.22,.71,.07))/.148,.24,2.);
localPattern*=1.+closeGround*.20*(scanned-1.);
dry = lerp(dry,pigment*localPattern,strength);
if (Kind.x>1.5 && Kind.x<2.5 && Kind.y>1.5) {
    // Reclaimed reef ground only. Preserve the survey's large colour fields,
    // then add the metre-scale texture missing between the dry grid nodes.
    float green = saturate(Kind.y-2.);
    float fines = 1.-smoothstep(.84,3.4,footprint);
    float mineral = smoothstep(.89,1.24,Finish.x);
    float chalk = smoothstep(.98,1.33,Finish.x-.53*Finish.z);
    float growth = smoothstep(.14,.77,green + .42*(.94-Finish.x)+.26*Finish.z);
    float3 substrate = lerp(float3(.208,.188,.176),float3(.353,.339,.312),mineral);
    float3 scrub = lerp(float3(.069,.107,.084),float3(.117,.159,.119),mineral);
    float3 fill = lerp(substrate,scrub,growth);
    fill = lerp(fill,float3(.458,.436,.396),chalk*(.44-.31*growth));
    dry = lerp(dry,fill,(.14+.17*fines)*(1.-wetEdge));
    dry *= (1.+clamp(Finish.x-1.,-.52,.48)*(.09+.21*fines));
    dry *= float3(.91,.956,1.018);
}
if (Kind.x>.5 && (Kind.x<1.5 || Soil.x>.5) && Kind.y>0.) {
    // Only airfield turf has a positive drying coefficient. Let interrupted
    // mowing passes and bleached margins survive underneath survey colour.
    float2 ground = .01*PointWS.xy;
""" + noise('cut', 'ground*float2(.0062,.026)') + noise('stubble', 'ground*float2(.021,.161)') + """
    float mown = smoothstep(0.,.024,Kind.y)*(1.-smoothstep(1.4,7.,footprint))*(1.-Soil.y);
    // Broad mower lanes keep their scale in world metres. Short
    // brush marks break up their edges in the near shoulder.
    float track = ground.y+1.7*cut+.44*stubble+.071*Finish.z;
    float swept = sin(.493*track+.27*sin(ground.x*.018));
    float cutTone = clamp(1.74*swept,-1.,1.);
    float wear = smoothstep(.10,.44,cut+.67*stubble+.21*(Finish.x-1.));
    float margin = 1.-smoothstep(29.,78.,abs(track)+13.*cut);
    float sunbleach = saturate(wear*.54+margin*(.33+.37*stubble));
    float3 hay = max(.042,dot(dry,float3(.25,.64,.11)))*float3(1.46,1.08,.60);
    dry = lerp(dry,hay,mown*sunbleach);
    float grain = clamp(scanned-1.,-.7,.74);
    float swath = smoothstep(-.14,.17,swept+.22*stubble);
    float edge = (1.-smoothstep(.01,.13,abs(swept)))*(1.-smoothstep(.10,.64,footprint));
    // At Puerto Princesa the exposed east shoulder dries unevenly.
    // Leave intermittent track pairs in surviving grass. Blend them
    // into the existing fine and coarse patches ahead of the coast.
    bool princesa = abs(GridWS.x+2048.)<.5 && abs(GridWS.y+2048.)<.5 && abs(GridWS.z-8192.)<.5;
    if (princesa) {
        float east = smoothstep(2110.,2540.,ground.x);
        float faded = east*(.66+.32*smoothstep(-.36,.29,cut+.64*stubble));
        float tufts = clamp(1.38*stubble-.84*cut+.34*(Finish.x-1.),-1.,1.);
        cutTone = lerp(cutTone,tufts,faded);
        swath = lerp(swath,saturate(.5+.66*tufts),faded);
        edge *= 1.-faded;
    }
    dry *= 1.+mown*(cutTone*(.128+.094*cut)+.29*stubble+.20*cut);
    dry *= 1.+mown*closeGround*((.21+.14*swath)*grain-.14*edge);
    dry *= lerp(float3(1.,1.,1.),float3(.93,1.04,.88),mown*swath);
    // Puerto Princesa. The Philippine survey bake warms the grass beside
    // the civil apron. Ease that cast at constant luminance, retaining the
    // greener patches and the dry run out to the eastern threshold.
    if (princesa) {
        float west = smoothstep(0.,105.,ground.x)*(1.-smoothstep(681.,1300.,ground.x));
        float side = smoothstep(25.,58.,abs(ground.y))*(1.-smoothstep(128.,181.,abs(ground.y)));
        float excess = (Survey.r-Survey.g)/max(.01,Survey.r);
        float bias = smoothstep(0.,.15,excess)*(1.-smoothstep(.17,.53,excess));
        float shift = west*side*bias*strength*min(.10*dry.r,.16*dry.g);
        dry += float3(-1.,.29726,0.)*shift;
    }
}
float3 soilBase = dry;
""" + harvest + """
if (Soil.x>.5) {
    // Continue the silt colour across mixed cover. The legacy all-rock
    // gravel flag alone showed the outline of individual survey triangles.
    dry = lerp(dry,soilBase,smoothstep(1.12,1.65,Kind.x));
    float3 luma = float3(.2126,.7152,.0722);
    float light = dot(dry,luma);
    float pale = smoothstep(.14,.40,dot(Survey.rgb,luma))*
        (1.-smoothstep(.055,.20,abs(Survey.g-Survey.r)))*MapCoord.z;
    float sediment = smoothstep(.04,.12,-Kind.y)*Soil.y*pale;
    dry = lerp(dry,light*float3(1.055,1.005,.804),.56*sediment);
    // Shoulder the high albedo of sunlit bare soil. Keep the local
    // variation of the scans, including finer grains above the knee.
    float excess = max(0.,light-.18);
    float diffuse = light-excess+excess/(1.+2.35*excess);
    float grit = clamp(.10*(scanned-1.)+.073*(Finish.x-1.),-.13,.13);
    dry *= lerp(1.,diffuse/max(.001,light)*(1.+detail*grit),pale);
    if (Soil.z>0.) {
        // Preserve greener strips and blend old built footprints into the
        // mown approach. Physical runway markings use the pavement instance.
        float leaf = smoothstep(.035,.23,(Survey.g-Survey.r)/max(.025,Survey.g));
        float3 grass = lerp(float3(.100,.112,.052),float3(.058,.098,.036),leaf);
        float grain = clamp(.92+.48*(Finish.x-1.)+.30*(scanned-1.),.56,1.44);
        dry = lerp(dry,grass*grain,Soil.z*(.994-.30*leaf)*MapCoord.z);
    }
}
""" + rock + """
// At the two Bautista thresholds integrate the nominal 1.78 m stripe
// width across a pixel. Work on both faces so subpixel coverage does
// not depend on which side of the painted edge wins the depth test.
float2 stripeStep = max(.001, fwidth(PointWS.xy*.01));
if (Kind.y>11.5 && Kind.y<12.5 && Kind.x>2.5 && Kind.x<4.5) {
    float endX = abs(1300.-abs(PointWS.x*.01-1300.)-21.5);
    float fade = smoothstep(.48,1.12,stripeStep.y)*
        (1.-smoothstep(3.56,7.,max(stripeStep.x,stripeStep.y)));
    if (endX<15.+.5*stripeStep.x && fade>0.) {
        // Cumulative covered length of six bars per side. The inner edge
        // starts at 2.4 - 1.78/2. Adjacent bars have equal painted and clear spans.
        float2 edge = PointWS.y*.01+float2(-.5,.5)*stripeStep.y;
        float2 q = clamp((abs(edge)-1.51)/3.56,0.,6.);
        float2 area = sign(edge)*1.78*(floor(q)+saturate(2.*frac(q)));
        float longitudinal = saturate(.5+(15.-endX)/stripeStep.x);
        float ink = saturate((area.y-area.x)/stripeStep.y)*longitudinal;
        // Use the existing pavement on the clear side and the local
        // asphalt tone beneath raised paint. Ease partial white coverage
        // to match softened optical contrast. Close-up wear is unchanged.
        float3 tar = Kind.x>3.5 ? float3(.082,.080,.092) : dry;
        float3 white = float3(.595,.582,.498);
        dry = lerp(dry,lerp(tar,white,ink*(.48+.52*ink)),fade);
    }
}
// The field renderer paints the soft sky occlusion separately for each
// group of stems. Sunlight still casts directional shadows through foliage.
float contact = (1.-Shelter.r)*ShadeCoord.z*ShadeWeight;
dry *= 1.-float3(.92,.87,.79)*contact;
""" + ramp + """
return saturate(dry*lerp(float3(1.,1.,1.),float3(.54,.58,.65),Finish.y));
""", -430, Tint=paint, Finish=surface, Kind=uv, PointWS=pos, Farm=farm, Soil=soil, **overlay, **scan('Color')), prop.MP_BASE_COLOR)
    link(custom("""
float r = Kind.x<.5?Apron.r:Kind.x<2.5?Meadow.r:Road.r;
if (Kind.x>1.5 && Kind.x<2.5 && Kind.y>1.5) r=Apron.r;
return clamp(lerp(Matte*.70+r*.30,.15,Finish.y)+.14*Finish.z,.08,.99);
""", -120, scalar=True, Finish=surface, Matte=(paint, 'A'), Kind=uv, **scan('Rough')), prop.MP_ROUGHNESS)
    link(custom('return 0.;', 130, scalar=True, Kind=uv), prop.MP_METALLIC)
    # Avoid a mirror-like lobe across dry soil in the first minutes
    # after sunrise. Preserve damp pavement and wet exposed rock.
    link(custom("""
float turf = saturate(1.-abs(Kind.x-1.));
float coverage = lerp(.37,.124,turf);
return lerp(coverage,.5,saturate(Finish.y*1.43));
""", 180, scalar=True, Kind=uv, Finish=surface), prop.MP_SPECULAR)
    link(custom("""
float2 slope = float2(ddx(Finish.z),ddy(Finish.z));
float2 a = ddx(PointWS.xy);
float2 b = ddy(PointWS.xy);
float det = a.x*b.y - a.y*b.x;
float2 g = float2(b.y*slope.x-a.y*slope.y,a.x*slope.y-b.x*slope.x) * sign(det) / max(.03,abs(det));
float2 textureSlope = Kind.x<.5?Apron.xy:Kind.x<2.5?Meadow.xy:Road.xy;
if (Kind.x>1.5 && Kind.x<2.5 && Kind.y>1.5) textureSlope=Apron.xy;
float slopeGain = Kind.x>3.5?.07:Kind.x<1.5?.61:.38;
float2 normalSlope = textureSlope*(Soil.x>.5?lerp(.57,.38,Soil.y):slopeGain);
return normalize(float3(normalSlope+clamp(-g*(1.7-.68*Finish.y),-.31,.31),1.));
""", 370, PointWS=pos, Finish=surface, Kind=uv, Soil=soil, **scan('Slope')), prop.MP_NORMAL)
    finish()


def sea():
    start('M_Water')
    overlay=survey_inputs('Water')
    tile_origin = node('TextureCoordinate', 1000, coordinate_index=1)
    clock = node('Time', 560)
    watch = node('ScalarParameter', 780, parameter_name='WatchTime', default_value=-1.)
    # Broad swell, wind sea and the local capillary ripples propagate independently.
    # Omega^2 = g*k for gravity waves. Keep at least three samples per wavelength.
    # Restrict short waves to pixels with enough angular resolution.
    groups = [
        (138., -.42, .019, (.73, 1.022, 1.56, 1.814)),
        (51.7, .28, .026, (.81, 1.127, 1.31, 1.67)),
        (28.4, -.92, .027, (.71, 1.043, 1.55, 1.817)),
        (11.37, -.11, .032, (.75, 1., 1.47, 1.91)),
        (3.2, .39, .045, (.93, 1.19, 1.42, 2.02)),
        (.63, .98, .043, (.85, 1.2, 1.62, 2.25))]
    code = """
float2 p = PointWS.xy*.01;
float t = WatchTime >= 0. ? WatchTime : GameSeconds;
float extent = max(length(ddx(p)),length(ddy(p)));
float2 slope = float2(0.,0.);
float2 fetch = float2(sin(p.y*.032+p.x*.009+.32*t),sin(p.x*.029-p.y*.019+.083*t));
p += 2.8*fetch;
float ridge = 0.;
float2 drift = p-float2(1.87,-.54)*t;
""" + noise('current','drift*.0017') + noise('large','drift*.0063') + noise('crest','drift*.029') + noise('capillary','drift*.138') + noise('glitter','drift*.47') + """
p += 71.*float2(current,large)+17.*float2(crest,.47*large+current)+4.*float2(capillary,crest);
float2 waveNoise = float2(large+.77*capillary,crest+glitter);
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
    float4 phase = (p.x*dx+p.y*dy)*freq+float4(2.3,7.5,-1.4,3.7)*waveNoise.x+float4(-3.8,3.,4.7,1.8)*waveNoise.y-t*{vec(sqrt(9.81*v) for v in k)} + float4(.7,2.1,4.2,1.5);
    float4 visible = 1.-smoothstep(.68,2.5,extent*freq);
    float4 z = sin(phase)*visible;
    float4 tilt = cos(phase)*visible*(1.+.38*z);
    slope += {energy}*float2(dot(tilt,dx),dot(tilt,dy));
    ridge += {(.15,.24,.22,.17,.13,.06)[i]} * dot(z,float4(1.,1.,1.,1.));
    p += {wavelength * .005} * float2(dot(z,dx),dot(z,dy));
}}
"""
    waves = custom(code + """
slope += float2(.017*current+.023*large,.01*large+.024*crest)+waveNoise*.041;
slope *= (.61+.58*Rain)*clamp(.88+.72*large+.43*crest,.35,1.42);
float foam = smoothstep(1.15-.32*Rain,1.62-.27*Rain,ridge)*saturate(.17+1.75*slope.x);
slope *= .95+.13*fetch.x+.15*fetch.y;
if (abs(Bank.x)>.5) {
    // Short, wind-aligned wavelets on the reef. Fade below the pixel
    // footprint to avoid rows of sparkles in the wider orbital frames.
    float2 wind = float2(.872,-.49);
    float phaseM = dot(.01*PointWS.xy,wind)+.86*crest+.31*capillary;
    float chop = sin(phaseM*2.04-4.473*t)*(.031*(1.-smoothstep(.31,1.13,extent)));
    chop += sin(phaseM*3.45-5.817*t+1.7*large)*(.022*(1.-smoothstep(.18,.69,extent)));
    slope += wind*chop;
}
return float3(slope,foam);
""", -520, -830, PointWS=pos, WatchTime=watch, GameSeconds=clock, Rain=rain, Bank=uv)
    link(custom("""
// The survey sampler still uses the original UVs and mip choice. At
// Scarborough's shallow inner edge, piecewise linear interpolation of
// sparse 10 m colour and depth samples gave right-angle transitions at
// close range. Evaluate a cubic B-spline using four bilinear reads from
// the same chart. Keep the default sample on the outer breaker line,
// beside missing chart values and above the chart resolution.
float4 chart = Texture2DSample(Hydro,HydroSampler,MapCoord.xy);
float2 shelf = .01*PointWS.xy;
float footprint = max(length(ddx(shelf)),length(ddy(shelf)));
float refine = 0.;
if (Bank.x<-.5) {
    float km=max(0.,Bank.x+5.);
    refine = smoothstep(.13,.26,km)*(1.-smoothstep(1.6,2.15,km))*
             (1.-smoothstep(1.75,7.5,footprint))*MapCoord.z*saturate(4.*Amount);
}
[branch] if (refine>.001 && chart.a>.5) {
    float2 grid = 2048.*MapCoord.xy-.5;
    float2 i = floor(grid), f = frac(grid);
    float2 g = 1.-f;
    float2 a = g*g*g/6.;
    float2 b = (4.+f*f*(3.*f-6.))/6.;
    float2 c = (4.+g*g*(3.*g-6.))/6.;
    float2 d = f*f*f/6.;
    float2 lo = (i-.5+b/(a+b))/2048.;
    float2 hi = (i+1.5+d/(c+d))/2048.;
    float4 p00 = Texture2DSampleLevel(Hydro,HydroSampler,lo,0.);
    float4 p10 = Texture2DSampleLevel(Hydro,HydroSampler,float2(hi.x,lo.y),0.);
    float4 p01 = Texture2DSampleLevel(Hydro,HydroSampler,float2(lo.x,hi.y),0.);
    float4 p11 = Texture2DSampleLevel(Hydro,HydroSampler,hi,0.);
    float2 w = c+d;
    float4 filtered = lerp(lerp(p00,p10,w.x),lerp(p01,p11,w.x),w.y);
    float confidence = min(min(p00.a,p10.a),min(p01.a,p11.a));
    chart = lerp(chart,filtered,refine*smoothstep(.39,.61,confidence));
}
float3 Survey = chart.rgb;
float Sounding = chart.a;
""" + noise('lake','shelf*.0023') + noise('depth','shelf*.0121') + noise('shoals','shelf*.073') + """
float3 water = Tint.rgb*clamp(.92+Chop.x*.58+Chop.y*.39+lake*.39+depth*.26+shoals*.20,.41,1.31);
water *= float3(.61,.82,.93);
// Blend the station-independent survey using the local scene offset. Exclude
// inherited land pixels and bright vessels where water crosses a mapped quay.
float waterMask = smoothstep(.003,.049,max(Survey.b-Survey.r,Survey.g-Survey.r)) *
                  (1.-smoothstep(.088,.27,Survey.r));
float2 margin = min(MapCoord.xy,1.-MapCoord.xy);
float insideChart = smoothstep(.006,.155,min(margin.x,margin.y));
// Blend offshore water into a common base instead of drawing the outline
// of each image. Retain depth measurements on the shallow atolls.
float bedDetail = abs(Bank.x)>.5 ? smoothstep(.24,.68,Sounding) : 0.;
float chartMix = Amount*MapCoord.z*waterMask*lerp(insideChart,1.,bedDetail);
float3 measured = Survey.rgb*float3(.64,.84,.92) *
    clamp(.98+.47*Chop.x+.37*Chop.y+.13*lake+.09*depth+.11*shoals,.62,1.4);
water = lerp(water,measured,.83*chartMix);
if (abs(Bank.x)<.5) {
    float fringe=0.;
    if (Bank.y>1000.) {
        float distanceM=Bank.y-2048.;
        // Breakers advance toward the mapped strand while debris trails the
        // previous crest. Keep the shoal texture independent of surface flow.
        float2 bottom = shelf+float2(6.*depth,9.*shoals);
        float2 film = shelf + float2(.52,-.37)*WatchTime+1.4*Chop.xy;
""" + noise('knoll','bottom*.026') + noise('coral','bottom*.154') + noise('spray','film*.34') + """
        float wash=distanceM+10.*depth+3.2*shoals+3.*Chop.x+1.9*spray;
        float shelfWeight=1.-smoothstep(6.,107.,wash);
        float surfWeight=1.-smoothstep(9.,63.,wash);
        float resolution=length(fwidth(shelf));
        float profile=cos(.282*wash+1.19*WatchTime+.9*knoll);
        float crest=smoothstep(.57,.96,profile+spray*.48)*
                    (1.-smoothstep(1.65,9.,resolution));
        float rip=saturate(.37+.72*shoals+.61*depth+1.35*Chop.x+.8*Chop.y+spray);
        float backwash=(1.-smoothstep(-4.,18.,wash))*(.36+.4*rip);
        fringe=saturate(rip*(backwash+surfWeight*(.11+.66*crest)));
        float lightBed = smoothstep(.035,.174,water.g-water.r);
        float patches=smoothstep(.09,.42,knoll+coral*.56+.29*shoals);
        float relief=clamp(1.+.28*knoll+.22*coral+.18*spray-.43*patches,.42,1.32);
        water*=lerp(1.,relief,.83*lightBed);
        float3 bank=lerp(float3(.027,.143,.155),float3(.126,.228,.207),
                         smoothstep(-.24,.29,depth-.4*knoll+.2*coral));
        water=lerp(water,bank*relief,.71*shelfWeight);
    }
    float breaking = Chop.z*(.37+.52*Rain);
    // The east Hainan inlet has suspended sediment even where the chart
    // drops off. The seabed response alone was making the bay as dark as
    // open water. Retain its observed blue-green variation in the column.
    // Limit the effect to the 9216 m survey, fading into the open sea.
    if (abs(GridWS.z-9216.)<.5) {
        float inlet = insideChart*MapCoord.z*saturate(Amount*2.);
        float waterOnly = smoothstep(.004,.038,Survey.g-Survey.r)*
                      (1.-smoothstep(.045,.105,Survey.r));
        float3 suspended = clamp(Survey.rgb,float3(.003,.032,.049),float3(.023,.093,.116));
        suspended *= float3(.59,1.04,1.24);
        float mixing = saturate(.68+.21*lake+.23*depth+.13*shoals);
        float scatter = clamp(.93+.13*Chop.x+.12*Chop.y+.18*lake+.12*depth,.69,1.18);
        water += lerp(float3(.006,.046,.084),suspended,waterOnly)*mixing*scatter*inlet;
        // Short fetch inside the basin. Storm waves and vessel wakes
        // remain visible, with fewer high-contrast crests in light winds.
        breaking *= 1.-inlet*(.77-.49*Rain);
    }
    return lerp(water,float3(.72,.84,.86),saturate(breaking+fringe));
}
// Submerged detail is stationary in the local tile, independent of the
// surface wave clock. Break up gently curved chains with small coral heads.
float2 seabed = shelf - TileOrigin.xy;
float2 reef = float2(.81*seabed.x+.586*seabed.y,-.586*seabed.x+.81*seabed.y);
""" + noise('bankShape','reef*.0057') + noise('spur','seabed*.018') + """
float2 lobes = reef + float2(19.*spur,24.*bankShape);
""" + noise('pinnacle','lobes*.061') + noise('polyp','(lobes+float2(3.4*pinnacle,2.7*spur))*.216') + """
// Alpha encodes an inverted 1/8 m depth. The darkest values represent
// unsurveyed or deep water. Suppress boundaries across missing data.
float chartDepth=(1.-Sounding)*31.875;
float available=MapCoord.z*(1.-smoothstep(23.,30.,chartDepth))*saturate(Amount*4.);
float waterDepth=lerp(Bank.y,chartDepth,available);
float channel = abs(bankShape+.32*spur+.08*pinnacle);
float chain = 1.-smoothstep(.035,.152,channel);
float heads = smoothstep(.18,.42,pinnacle+.34*polyp+.18*spur);
float colonies = heads*(.22+.78*chain);
float transmission = 1.-smoothstep(10.,19.,waterDepth);
float3 bottomTone = Tint.rgb*float3(.61,.82,.93);
float3 lagoon = bottomTone*clamp(.92+.47*Chop.x+.33*Chop.y+.13*lake+.13*depth+
                              .087*shoals+.085*polyp+.15*spur,.57,1.32);
float surf = 0.;
if (Bank.x<0.) {
    // Scarborough. The shallow sand platform surrounds a sheltered,
    // much deeper lagoon. Distance from the open sea is in km. Unlike
    // a depth threshold it does not turn isolated coral heads into beach.
    float offshoreKm = max(0.,Bank.x+5.);
    float platform = 1.-smoothstep(1.12,2.15,offshoreKm);
    // Sub-texel coral fingers follow the bed rather than the moving
    // surface. They modulate only the sand to cyan transition.
    float lobesM = refine*(.47*pinnacle+.29*polyp+.16*spur);
    float shelfMask = platform*(1.-smoothstep(4.1,7.3,waterDepth+lobesM));
    float sandMask = platform*(1.-smoothstep(2.3,5.25,waterDepth+.23*spur+.12*pinnacle+lobesM));
    sandMask *= 1.-.90*available*smoothstep(.146,.319,Survey.g);
    // The shallow reef flat has a stronger green channel than the
    // surrounding lagoon. Keep the measured colour variation under
    // the wash and let darker coral break up the submerged rim.
    float brightBed = smoothstep(.06,.31,Survey.g);
    float shallowBed = available*waterMask*(1.-smoothstep(2.,5.,waterDepth));
    float3 mineral = lerp(float3(.094,.164,.115),float3(.135,.281,.191),brightBed);
    float3 sand = lerp(float3(.132,.173,.192),mineral,shallowBed);
    sand *= .95+.18*pinnacle+.16*spur+.11*polyp;
    sand *= 1.+shallowBed*(.21*bankShape+.19*spur+.12*polyp-.24*colonies);
    lagoon = lerp(lagoon,sand,.88*sandMask);
    float3 shoal = measured*(.94+.12*spur+.07*polyp-.12*heads);
    lagoon = lerp(lagoon,shoal,chartMix*(1.-.47*sandMask));
    // Recover the two local depth derivatives in metres, independent
    // of the camera heading. Use the 10 m chart where present, without
    // treating the missing-depth sentinel as a cliff.
    float2 u = ddx(seabed), v = ddy(seabed);
    float det = u.x*v.y-u.y*v.x;
    float zx = ddx(waterDepth), zy = ddy(waterDepth);
    float2 slope = float2(zx*v.y-zy*u.y,zy*u.x-zx*v.x)*sign(det)/max(.00001,abs(det));
    float relief = clamp(dot(slope,float2(-1.48,-.92)),-.18,.17);
    float blue = 1.-smoothstep(10.,16.,waterDepth);
    float inner = (1.-shelfMask)*blue;
    lagoon *= lerp(float3(1.,1.,1.),float3(.89,.74,1.09),shelfMask);
    lagoon *= 1.+available*blue*relief-.14*colonies*transmission;
    lagoon += inner*float3(.001,.008,.017);
    float headsUnderwater = (1.-platform)*(1.-smoothstep(4.1,9.6,waterDepth));
    lagoon = lerp(lagoon,float3(.004,.034,.068),.69*headsUnderwater);
    // Narrow, broken crests on the ocean face. Only wave motion moves
    // the wash. The relief remains attached to the survey frame.
    float pixel = max(length(u),length(v));
    float exposed = 1.-smoothstep(.171,.342,offshoreKm);
    float breaker = 1.-smoothstep(.65,3.65+.077*min(pixel,42.),abs(waterDepth-5.2+.72*spur+.52*polyp));
    // A derivative of bilinear 10 m depth changes discontinuously at
    // chart joins. For the outer breakers only, take a 4 m centered
    // difference across the same chart. Keep the original water depth,
    // colour and lighting, and the existing slope near missing soundings.
    float2 surfSlope = slope;
    float chord = (1.-smoothstep(.13,.26,offshoreKm)) *
                  (1.-smoothstep(1.25,3.75,pixel)) * smoothstep(.50,.65,Sounding) * available;
    [branch] if (chord>0. && breaker>0.) {
        float2 h = float2(.2/2048.,0.);
        float ax = Texture2DSampleLevel(Hydro,HydroSampler,MapCoord.xy-h,0.).a;
        float bx = Texture2DSampleLevel(Hydro,HydroSampler,MapCoord.xy+h,0.).a;
        float ay = Texture2DSampleLevel(Hydro,HydroSampler,MapCoord.xy-h.yx,0.).a;
        float by = Texture2DSampleLevel(Hydro,HydroSampler,MapCoord.xy+h.yx,0.).a;
        float lo = min(min(ax,bx),min(ay,by));
        float hi = max(max(ax,bx),max(ay,by));
        float support = smoothstep(.40,.68,lo)*(1.-smoothstep(.09,.18,hi-lo));
        float2 chordSlope = float2(ax-bx,ay-by)*(31.875/4.);
        surfSlope = lerp(slope,chordSlope,chord*support);
    }
    float steep = smoothstep(.074,.28,length(surfSlope));
    float windward = smoothstep(-.095,.15,dot(surfSlope,float2(.78,-.626)));
    float ripple = saturate(.38+1.34*Chop.x+.96*pinnacle+.76*polyp+.55*spur+.66*bankShape);
    surf = lerp(.23,.59,windward)*steep*exposed*breaker*ripple;
    return lerp(lagoon,float3(.72,.84,.86),saturate(surf+Chop.z*(.13+.22*Rain)));
} else {
    // Darker bommies against the blue-green island shelf.
    lagoon *= 1.-transmission*(.47*colonies+.22*heads+.13*chain);
}
// Incidence on the coarse reef edge breaks the wave face into irregular
// streaks. The open-water spectrum above remains in motion over a fixed bed.
float shallow=1.-smoothstep(1.2,13.,waterDepth);
// The submerged features stay fixed to the bathymetry. Preserve
// the muted bank edge and coral heads under the chart overlay.
float3 reefColour=measured*(.88+.14*shallow+.13*spur+.08*polyp-.19*heads);
reefColour *= 1.-.16*heads*transmission;
lagoon=lerp(lagoon,reefColour,chartMix);
float foam = saturate(surf+Chop.z*(.13+.22*Rain));
return lerp(lagoon,float3(.72,.84,.86),foam);
""", -400, Chop=waves, Tint=paint, PointWS=pos, WatchTime=watch, Bank=uv, TileOrigin=tile_origin, Rain=rain, **overlay), prop.MP_BASE_COLOR)
    link(custom('return normalize(float3(-Chop.xy,1.));', -180, Chop=waves), prop.MP_NORMAL)
    link(custom("""
float footprint=length(fwidth(.01*PointWS.xy));
float ocean=.087*smoothstep(.08,1.2,footprint)+.052*smoothstep(1.5,5.5,footprint);
return clamp(.219+.19*Matte+.36*Chop.z+.082*Rain+ocean+.19*length(Chop.xy),.17,.84);
""", 50, scalar=True, Matte=(paint, 'A'), Chop=waves, Rain=rain, PointWS=pos), prop.MP_ROUGHNESS)
    link(node('Constant', 310, -480, r=.159), prop.MP_SPECULAR)
    finish()


if __name__=='__main__':
    solid()
    land()
    sea()
