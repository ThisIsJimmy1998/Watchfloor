"""Native surface finish for the two fictional OPFOR recognition models.

Use Tools/Art/exhibit.mjs for the matching mesh and ShoreData.inl.
The original shore-scene.js uses 6.5 m units, with east, up and south
axes. Preserve that projection as the user orbits the exhibit.
"""
from pathlib import Path
import runpy


def mottling(name, coord):
    # All four corners in parallel, with the original .xyx hash. Keeping
    # this in the custom node avoids a dependency on external shader files.
    return f"""
float {name};
{{
    float2 p={coord}, cell=floor(p), t=frac(p);
    t=t*t*(3.-2.*t);
    float4 x=cell.x+float4(0.,1.,0.,1.);
    float4 y=cell.y+float4(0.,0.,1.,1.);
    float4 a=frac(x*.1131), b=frac(y*.1217), c=frac(x*.1061);
    float4 warpHash=a*(c+17.73)+b*(a+17.73)+c*(b+17.73);
    float4 k=frac((a+b+2.*warpHash)*(c+warpHash));
    {name}=lerp(lerp(k.x,k.y,t.x),lerp(k.z,k.w,t.x),t.y)-.5;
}}
"""


def finish_code():
    return """
float3 at=float3(Plane.y,Lift.x,-Plane.x)/6.5;
float3 face=cross(ddx(at),ddy(at));
float3 axis=abs(face)*rsqrt(max(1.e-16,dot(face,face)));
float code=floor((Lift.y-1.)*64.+.5);
bool battery=code>=16.;
float kind=code-(battery?16.:0.);
bool natural=kind>=7. && kind<=10.;
float2 q=(natural || axis.y>.65)?at.xz:(axis.x>.75?at.zy:at.xy);
float footprint=length(fwidth(q));
float3 pigment=Tint.rgb;
float matte=.74;
""" + mottling('patches','q*3.7') + mottling('grit','q*185.') + """
grit*=1.-smoothstep(.004,.015,footprint);
float wet=1.-smoothstep(.055,.21,at.y+.065*patches+.018*grit);
float wear=0.;
if (kind>.5) {
""" + mottling('broad','q*1.13') + mottling('mid','q*11.7') + mottling('stone','q*43.') + """
    stone*=1.-smoothstep(.012,.044,footprint);
    float field=.55*broad+.27*patches+.18*mid;
    float stain=smoothstep(.105,.31,field+.16*stone+.08*grit);
    wear=.19*mid+.22*stone-.25*stain;
    wet=.37*stain;
    if (natural) {
""" + mottling('grass','q*31.') + mottling('soilNoise','q*.61+7.3') + """
        float dry=smoothstep(-.23,.34,field+.15*mid+.11*stone);
        float3 turf=battery?lerp(float3(.07,.104,.05),float3(.19,.165,.08),dry)
                           :lerp(float3(.085,.115,.06),float3(.21,.2,.11),dry);
        turf*=1.+.42*grass*(1.-.5*dry)+.2*stone;
        float bare=smoothstep(0.,.16,soilNoise+.25*mid+.12*stone-.5+(battery?.03:.22));
        float3 soil=(battery?float3(.3,.158,.088):float3(.22,.18,.12))*(1.+.2*mid+.3*stone+.2*grit);
        float3 ground=lerp(turf,soil,bare);
        float h=at.y+.04*field+.022*mid+.012*stone;
        float strand=battery?.14:.15;
        float beach=1.-smoothstep(strand-.045,strand+.025,h);
        float3 sand=(battery?float3(.4,.33,.22):float3(.31,.275,.21))*(1.+.1*mid+.14*stone+.2*grit);
        float wrack=(1.-smoothstep(0.,.013,abs(h-.6*strand)))*smoothstep(-.15,.2,mid);
        ground=lerp(ground,sand*(1.-.3*wrack),beach);
        float steep=1.-smoothstep(.84,.965,axis.y);
        float3 rock=battery?float3(.23,.2,.17):float3(.2,.195,.18);
        ground=lerp(ground,rock*(1.+.75*stone+.4*mid+.3*grit),steep*(1.-.2*beach));
        ground*=lerp(.56,1.,smoothstep(.012,.085,h));
        float inside=kind==7.?0.:smoothstep(.1,.55,1.-Edge.y+.3*mid+.22*stone+.16*broad);
        float3 laid=pigment*(1.+.14*mid+.36*stone+.1*broad+.3*grit);
        if(kind>=9.) {
            float rut=1.-smoothstep(.02,.085,abs(abs(Edge.x+.03*broad)-.125)+.02*stone);
            laid*=1.-.27*rut;
            if(kind==9.) {
                float crown=(1.-smoothstep(.01,.07,abs(Edge.x)))*smoothstep(-.1,.3,mid+.6*broad);
                laid=lerp(laid,ground,.4*crown);
            }
        }
        pigment=lerp(ground,laid,inside);
        wear=0.;
        wet=.12*stain*inside;
        patches*=.5;
    } else if(kind==11.) {
        float damp=1.-smoothstep(.03,.15,at.y+.05*patches);
        float weed=1.-smoothstep(0.,.05,abs(at.y-.07+.03*mid));
        pigment=lerp(pigment*(1.+.3*mid+.3*stone),float3(.055,.075,.04),.45*weed);
        wear=-.3*damp;
        wet=.7*damp;
    } else if(kind==3. || kind==4.) {
        float across=kind==3.?abs(Edge.x)-.293:Edge.x;
        float gap=abs(abs(across+.032*broad+.013*mid)-.133);
        float tracks=1.-smoothstep(.011,.082,gap+.015*stone);
        float shoulder=smoothstep(.231,.317,abs(across)+.018*stone);
        wear+=.11*broad+.19*shoulder-(.21+.32*field)*tracks;
        wet+=.08*tracks;
    } else if(kind==5.) {
        float bare=smoothstep(.08,.38,.38*mid+.59*stone+.36*grit+.21*patches);
        pigment=lerp(pigment,float3(.088,.093,.087),.13+.77*bare);
    } else if(kind==1.) {
        float2 period=float2(.85,.8125);
        float2 cell=frac((q-float2(0.,2.5))/period);
        float2 rim=min(cell,1.-cell)*period;
        float joint=1.-smoothstep(.001,.016,min(rim.x,rim.y)+.012*stone+.007*grit);
        wet+=.19*joint;
        wear+=.15*broad-.23*joint;
    }
    grit*=.52;
} else {
""" + mottling('runs','q*float2(54.,5.8)') + mottling('oxide','q*float2(22.,3.1)') + mottling('bleach','q*float2(15.,9.)') + """
    runs*=1.-smoothstep(.012,.04,footprint);
    float salt=4.*wet*(1.-wet)*smoothstep(-.18,.33,runs+.3*grit);
    float roof=smoothstep(.67,.94,axis.y);
    float rust=smoothstep(.24,.59,oxide+.38*runs+.16*grit+.42*patches);
    rust*=lerp(.65,.23,roof)*smoothstep(.029,.219,dot(pigment,float3(.24,.59,.17)));
    pigment=lerp(pigment,float3(.173,.074,.035),rust)+float3(.056,.054,.05)*salt;
    wear=lerp(.29*runs-.12*rust,.36*bleach-.16*rust,roof);
    matte-=roof*.13;
}
float3 worn=pigment*max(.15,1.+.28*patches+wear+.35*grit-.5*wet);
float3 albedo=lerp(worn,dot(worn,float3(.24,.60,.16)).xxx,.14);
return float4(saturate(albedo),clamp(matte+.26*patches+.12*grit+.19*wear-.38*wet,.2,1.));
"""


def bake():
    import unreal as u
    m=runpy.run_path(str(Path(__file__).with_name('materials.py')))
    m['start']('M_Shore')
    node,edit=m['node'],m['edit']
    attrs=m['start'].__globals__
    finish=m['custom'](finish_code(),-230,-775,Tint=attrs['paint'],Edge=attrs['uv'],
                       Plane=node('TextureCoordinate',475,coordinate_index=1),
                       Lift=node('TextureCoordinate',650,coordinate_index=2))
    finish.set_editor_property('output_type',u.CustomMaterialOutputType.CMOT_FLOAT4)
    for colour,y,output in [(True,-230,u.MaterialProperty.MP_BASE_COLOR),(False,10,u.MaterialProperty.MP_ROUGHNESS)]:
        part=node('ComponentMask',y,-340,r=colour,g=colour,b=colour,a=not colour)
        assert edit.connect_material_expressions(finish,'',part,'')
        m['link'](part,output)
    m['finish']()


if __name__=='__main__':
    bake()
