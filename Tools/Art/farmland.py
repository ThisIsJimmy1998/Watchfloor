"""Sub-texel Pampanga crop rows and field banks for the terrain material.

Rebuild the profile with Tools/Geography/Philippines/measure_crop.py. Row
spacing and contrast come from a nearby crop sample. Parcels below the
mapped land-cover resolution are illustrative, matching parcels.py.
"""
from pathlib import Path
import json


def cultivated():
    farm=json.loads(Path(__file__).with_name('crop_profile.json').read_text())
    assert len(farm['belts'])==39 and all(len(b)==5 for b in farm['belts'])
    table=',\n'.join('    float4('+','.join(str(v) for v in lane)+')'
                    for belt in farm['belts'] for lane in belt)
    low,mid,high=farm['periods']
    q1,_,q3=farm['contrast']
    code="""
// The negative channel is emitted only by WorldCover cropland. Reject
// mixed rock/soil triangles, roads, the runway, water and built surfaces.
float2 ground=PointWS.xy*.01;
float footprint=max(length(ddx(ground)),length(ddy(ground)));
float fields=smoothstep(.021,.136,-Kind.y)*(1.-smoothstep(.003,.014,abs(Kind.x-1.)));
float active=saturate((ground.x-2960.)/330.+max(0.,(abs(ground.y)-550.)/140.));
float water=smoothstep(.015,.068,Survey.b-Survey.r)*smoothstep(.006,.069,Survey.g-Survey.r);
float hard=smoothstep(.148,.25,min(Survey.r,Survey.b));
float mask=fields*active*MapCoord.z*(1.-water)*(1.-hard)*(1.-smoothstep(2.3,12.,footprint));
if (abs(GridWS.x+1536.)>.5 || abs(GridWS.y+3072.)>.5 || mask<=.0001)
    return float3(0.,0.,0.);
// Reproduce the warp, belt width and row offset from the original
// survey bake in metres. Only a few dozen strips intersect this chart.
static const float4 rowsByBelt[195]={
""" + table + """
};
float2 swing=ground+float2(8.3*sin(.007*ground.y+.004*ground.x)+16.*sin(.0027*ground.y-.005*ground.x),
                          5.7*sin(.013*ground.x+.003*ground.y)+10.*sin(.008*ground.y-.002*ground.x));
float u=dot(swing,float2(.9063,-.4226));
float v=dot(swing,float2(.4226,.9063));
float strip=floor(u/363.);
int first=5*clamp(int(strip)+8,0,38);
float width=rowsByBelt[first].w;
float across=u-363.*strip;
int lane=clamp(int(floor(across/width)),0,4);
float4 rule=rowsByBelt[first+lane];
float tx=across-width*lane;
float along=v+rule.x+u*.02+tx*rule.y;
float tier=floor(along/rule.z);
float ty=along-tier*rule.z;
float edge=min(min(tx,width-tx),min(ty,rule.z-ty));
// Differentiate ploughed beds, standing foliage and patches of stubble.
// The parcel key is independent of sun angle, projected size and camera.
float3 seed=frac(float3(first+lane,tier,tier+first)*float3(.1031,.11369,.13787));
seed+=dot(seed,seed.yzx+19.19);
float3 tag=frac((seed.xxy+seed.yzz)*seed.zyx);
float cut=smoothstep(.22,.87,tag.y);
float bearing=step(.83,tag.z);
float axis=lerp(along,tx,bearing);
float span=lerp(tx,ty,bearing);
float bend=.083*sin(span*.18+axis*.09)+.038*sin(span*.76+.4*axis);
""" + f"""
float pitch=lerp({low},{mid},saturate(2.*tag.x))+{high-mid:.6f}*saturate(2.*tag.x-1.);
float grain=lerp({q1},{q3},tag.z);
""" + """
float phase=(axis+bend+.43*tag.y)*(6.2831853/pitch);
float resolved=1.-smoothstep(.25,.49,footprint/pitch);
float tracks=1.-smoothstep(.19,.48,footprint/(pitch*5.));
float mass=.73+.27*sin(span*.101+tag.z*57.+.35*sin(axis*.83));
float furrow=sin(phase)*resolved*mass;
float runs=sin(phase*.2+tag.z*45.)*tracks;
// Windrows are interrupted by narrow diversion banks and occasional
// worn footpaths. Fade with pixel width to avoid a stippled far horizon.
float variation=.67+.33*sin(.072*ground.x-.13*ground.y+tag.x*8.);
float cover=min(1.,.52/max(.03,footprint));
float crest=(1.-smoothstep(.18,.53+.43*footprint,edge))*cover;
float lip=(1.-smoothstep(.085,.36+.46*footprint,abs(edge-.77)))*cover;
float turn=(1.-smoothstep(.24,1.6,edge));
float crown=crest*variation;
float shoulder=lip*variation;
float path=smoothstep(.68,.93,tag.x);
float band=(1.-turn)*grain*(1.76*furrow+.54*runs);
float tone=(tag.x-.5)*.23+band+lerp(-.43,.44,path)*crown+.24*shoulder;
// Centimetres feed the existing world-space terrain normal calculation.
float raised=5.2*crown-1.35*shoulder+(1.-turn)*(1.24*furrow+.55*runs);
float harvest=clamp(.39*cut+.38*crown*path+.13*shoulder-.20*(1.-cut),-.21,.72);
return float3(clamp(tone,-.58,.64),raised,harvest)*mask;
"""
    hue=','.join(str(v) for v in farm['dry'])
    finish="""
// Preserve illumination across the chart and its control exposure.
// Only shift the hue of measured crop detail, keeping its local value.
float3 strawHue=float3("""+hue+""");
float3 leafHue=float3(.62,1.17,.45);
float3 cropHue=lerp(leafHue,strawHue,step(0.,Farm.z));
float lightness=dot(dry,float3(.2126,.7152,.0722));
dry=lerp(dry,lightness*cropHue,abs(Farm.z))*(1.+Farm.x);
// Basa only. Preserve the crop signal left by the measured survey after
// adding warm stubble. Do not recolour dry plots or unplanted ground.
if (abs(GridWS.x+1536.)<.5 && abs(GridWS.y+3072.)<.5 && Amount>0. && MapCoord.z>0.) {
    const float3 weights=float3(.2126,.7152,.0722);
    if (abs(Kind.x-1.)<.014 && Kind.y<-.021) {
        // Only ease the illustrative stubble where the survey shows
        // strong green. Keep standing crops and the Farm.z exclusions.
        float pigmentG=(Survey.g-Survey.r)/max(.045,Survey.g+Survey.r);
        float growth=smoothstep(.005,.193,pigmentG);
        float measured=smoothstep(.004,.0115,max(0.,Survey.g-Survey.r)*pigmentG);
        float plants=smoothstep(.0,.085,abs(Farm.z))*(1.-(.72-.27*measured)*smoothstep(.045,.34,Farm.z));
        float3 leaf=dry*float3(.58,1.18,.92);
        leaf*=dot(dry,weights)/max(.0001,dot(leaf,weights));
        dry=lerp(dry,leaf,.63*plants*growth);
    } else if (abs(Kind.x-2.)<.008 && Kind.y<-.06) {
        // Only marked mineral bars adjacent to permanent inland water.
        // Neutral silt keeps the measured brightness, bands and shadow.
        float gravel=smoothstep(.06,.115,-Kind.y)*MapCoord.z;
        float pale=smoothstep(.035,.165,min(Survey.r,Survey.g));
        float3 stone=float3(1.02,1.,.94);
        stone*=dot(dry,weights)/dot(stone,weights);
        dry=lerp(dry,stone,.72*gravel*pale);
    }
}
"""
    return code,finish
