"""Extract apron slab and grass boundaries from the project's licensed Guam raster.
NOAA NGS 2020 lidar and modified Copernicus Sentinel data. See ATTRIBUTION.md
and Tools/Geography/GuamImagery. Colour and geometry are for scenery only.
"""
from pathlib import Path
import argparse
import numpy as np
from scipy import ndimage as ndi
from survey import project

def measure(path):
    x=np.arange(275.,2125.,.5)+.25
    y=np.arange(-1080.,-680.,.5)+.25
    colour=project('Andersen',path,x,y,(1,2,3))
    r,g,_=colour.transpose(2,0,1)
    if np.mean((r>0.)&(g>0.))<.99:
        raise ValueError('Insufficient local survey coverage')
    light=(r>127.)&(g-r<16.)
    pavement=ndi.binary_closing(light,iterations=2)
    # Read the south edge of the continuous concrete band before identifying
    # the separate extensions. Do not join the end taxiways in the same pass.
    spine=np.flatnonzero((y>-805.)&(y<-784.)&(pavement.mean(1)>.96))
    if not len(spine):raise ValueError('Missing apron edge')
    root=round(float(y[spine[-1]]))
    mask=pavement&(y[:,None]>root+6.)&(x>351.)&(x<2098.)
    code,_=ndi.label(mask)
    pads=[]
    for i,(h,w) in enumerate(ndi.find_objects(code)):
        if h.stop-h.start<40 or w.stop-w.start<30 or y[h.start]>root+12.:continue
        rj,ri=np.nonzero(code[h,w]==i+1)
        # Fit orthogonal edges to robust interior profiles. The projected
        # intensity has small gaps and rounded or chipped concrete corners.
        y0=y[h][rj];x0=x[w][ri]
        tip=np.percentile(y0,99)
        mid=(y0>root+12.)&(y0<tip-4.)
        left,right=np.percentile(x0[mid],[1.,99.])
        end=np.percentile(y0[(x0>left+5.)&(x0<right-5.)],99.5)
        l,r1,f=[int(round(t)) for t in (left,right,end)]
        if l<350 or r1>2095 or r1-l<18 or f-root<30 or f> -700:
            raise ValueError('Check the apron slab extents')
        pads.append((l,r1,f))
    if len(pads)!=14 or any(a[1]+5>b[0] for a,b in zip(pads,pads[1:])):
        raise ValueError('Recheck separation of apron slabs')
    # Sample the two broad darker arms across the apron and the narrow
    # cross strip separately. Inset the cut to preserve the concrete edges.
    dark=(r<113.)&(g>r+5.)
    profile=dark[(y> -1010.)&(y< -874.)].mean(0)
    runs=ndi.find_objects(ndi.label(profile>.78)[0])
    arms=[]
    for w, in runs:
        if w.stop-w.start>55 and x[w.start]>300 and x[w.stop-1]<1220:
            arms.append((round(float(x[w.start]))+2,round(float(x[w.stop-1]))-2))
    if len(arms)!=2:raise ValueError('Check the two grass arms')
    a,b=arms[0];c,d=arms[1]
    # Leave room for the four static transports and the marked stands.
    b=min(b,374);c=max(c,1144);d=min(d,1206)
    dark_rows=dark[:,(x>b+40.)&(x<c-40.)].mean(1)
    yband=y[(dark_rows>.71)&(y>-975.)&(y< -910.)]
    if len(yband)<24:raise ValueError('Check central grass strip')
    top,base=round(float(yband.min()))+1,round(float(yband.max()))-1
    if not (320<a<b<381 and 1140<c<d<1209 and -970<top<-948 and -937<base<-925):
        raise ValueError('Recheck flightline margins')
    return root,pads,(a,b,c,d,top,base)

def generated(colour):
    root,pads,strip=measure(colour)
    return ('// Derived by Tools/Geography/andersen_ramp.py from 2020 NOAA NGS\n'
            '// Guam lidar and modified Copernicus Sentinel data. See ATTRIBUTION.md.\n'
            'constexpr double Front=%d.;\n'%root+
            'constexpr double West=%d.,WestEnd=%d.,East=%d.,EastEnd=%d.;\n'%strip[:4]+
            'constexpr double North=%d.,South=%d.;\n'%strip[4:]+
            'constexpr double Slabs[][3]={\n'+
            ''.join('    {%d.,%d.,%d.},\n'%s for s in pads)+'};\n')

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--colour',type=Path,required=True)
    p.add_argument('--out',type=Path,default=Path('Source/Watchfloor/World/AndersenSlabs.inl'))
    p.add_argument('--check',action='store_true')
    args=p.parse_args()
    text=generated(args.colour)
    if args.check:
        if args.out.read_text()!=text:raise ValueError('Andersen apron extents disagree with source')
    else:args.out.write_text(text)
