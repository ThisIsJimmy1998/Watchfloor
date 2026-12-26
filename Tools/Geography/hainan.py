"""Supplementary forest art over the unmodified Watchfloor harbour grids.

Use the geography environment from Tools/Geography/README.md from the project
root. ODbL-derived road and footprint masks © OpenStreetMap contributors and
Overture Maps Foundation. WorldCover, GLO-30 and CHMv2 credits in ATTRIBUTION.md.
No photographic texture is copied. All shade is procedural and terrain-relative.
"""
import argparse
from pathlib import Path
import struct
import sys
import zlib
import numpy as np
from scipy import ndimage as ndi
from PIL import Image,ImageDraw

sys.path.insert(0,str(Path('Tools/Geography').resolve()))
from survey import ROOT,legacy,project

LOCAL=ROOT/'Content/Art/Localities'


def smooth(a,b,x):
    t=np.clip((x-a)/(b-a),0.,1.)
    return t*t*(3.-2.*t)


def terrain(name):
    d=(LOCAL/(name+'.wft')).read_bytes()
    magic,w,h,x,y,step=struct.unpack_from('<4sHHiii',d)
    assert magic==b'WFL1'
    grid=np.ndarray((h,w),dtype='<i2',buffer=zlib.decompress(d[20:]),strides=(5*w,5))*.25-2
    assert step==(12 if name=='yulin-west' else 20)
    safe=ndi.minimum_filter(grid,size=3)>-2.
    def sample(X,Y):
        u,v=(X-x)/step,(Y-y)/step
        i,j=np.floor(u).astype(int),np.floor(v).astype(int)
        a,b=u-i,v-j
        A,B,C,D=grid[j,i],grid[j,i+1],grid[j+1,i],grid[j+1,i+1]
        height=A*(1.-np.maximum(a,b))+B*np.maximum(a-b,0.)+C*np.maximum(b-a,0.)+D*np.minimum(a,b)
        dx=np.where(a>b,B-A,D-C)/step
        dy=np.where(a>b,D-B,C-A)/step
        dry=safe[j,i]&safe[j,i+1]&safe[j+1,i]&safe[j+1,i+1]
        return height,np.hypot(dx,dy),dry
    return sample


def clearance(name,x0,y0,nx,ny):
    """Keep mapped buildings and roads, plus the hand-placed yards, unobstructed."""
    src=(LOCAL/(name+'.wfv')).read_bytes()
    magic,n,m=struct.unpack_from('<4sii',src)
    assert magic==b'WFV1'
    data=zlib.decompress(src[12:])
    roofs=np.frombuffer(data,dtype='<f4',count=n*6).reshape(-1,6)
    roads=np.frombuffer(data,dtype='<f4',offset=n*24).reshape(m,5)
    mask=Image.new('L',(nx,ny))
    pen=ImageDraw.Draw(mask)
    def poly(points):
        pen.polygon(np.rint(np.array(points)-[x0,y0]).astype(int).ravel().tolist(),255)
    def box(x,y,l,w,deg):
        t=np.radians(deg)
        u=.5*l*np.array([np.cos(t),np.sin(t)])
        v=.5*w*np.array([-np.sin(t),np.cos(t)])
        p=np.array([x,y])
        poly([p-u-v,p+u-v,p+u+v,p-u+v])
    for x,y,l,w,b,_ in roofs:
        box(x,y,l+6.,w+6.,b)
    for x,y,u,v,w in roads:
        pen.line([x-x0,y-y0,u-x0,v-y0],255,width=int(w+5.))
    if name=='yulin-west':
        for i in range(5):
            box(-172+i*45,32+i*170,166 if i%2 else 114,130,74)
        # Protect the long road along the service halls, the returning
        # quays and each dry-dock court independently of its DEM height.
        box(-126.5,455.5,1220.,103.,74.2)
        box(88.,-346.,850.,275.,-35.76)
        box(312.,-525.,515.,284.,-35.76)
        box(-212.,-121.,245.,105.,-48.)
        # Existing planted rows on the service bank.
        u=np.array([281.,993.])/np.hypot(281.,993.)
        v=np.array([-u[1],u[0]])
        for start,end in ((115.,489.),(570.,707.),(864.,922.)):
            p=np.array([-267.,-41.])+u*(start+end)*.5-v*152.5
            box(*p,end-start,32.,np.degrees(np.arctan2(u[1],u[0])))
    else:
        # Five finger piers, uninterrupted vehicle apron and warehouse strip.
        box(307.,-457.,1310.,277.,23.03)
        for i in range(5):
            x=80.+i*175.
            box(x,.425*x-785.,171.,112.,23.)
        for x in (8.,239.,460.,699.):
            box(x-50.,.425*x-922.,62.,35.,23.)
        for x in (28.,282.,512.):
            axis=np.array([1.,.425])/np.hypot(1.,.425)
            p=np.array([0.,-785.])+x*axis-104.*np.array([-axis[1],axis[0]])
            box(*p,114.,39.,23.)
        # Preserve the full stepped wall, including both access gaps and
        # the established brush screens at the front of the cut.
        u=np.array([1.,.425])/np.hypot(1.,.425)
        v=np.array([-u[1],u[0]])
        p=np.array([0.,-785.])+u*305.-v*148.
        box(*p,856.,54.,23.03)
    return np.asarray(mask)>0


def bake(name,source,out):
    west=name=='yulin-west'
    x0,y0,nx,ny=(-480,-896,1600,2048) if west else (-576,-1472,2304,1728)
    sample=terrain(name)
    rng=np.random.default_rng(100508 if west else 100509)
    # The local Yulin CHM does not overlap the recentered western tile.
    # Use only cover, grade and the game's vegetation pigment in that basin.
    x=x0+np.arange(0,nx,2)
    y=y0+np.arange(0,ny,2)
    _,rgb,cover=legacy(name,x,y)
    green=rgb[:,:,1].astype(float)-.65*rgb[:,:,0]-.35*rgb[:,:,2]
    trees=(cover==10)|(cover==95)
    urban=(cover==50)|(cover==80)
    if west:
        canopy=np.where(trees,3.+9.*smooth(1.,21.,green),0.)
    else:
        canopy=project(name,source,x,y)
    # Use the same triangle diagonal and vertex layout as CoastGrid.
    X,Y=np.meshgrid(x,y)
    Z,slope,dry=sample(X,Y)
    terrain_mask=dry&(Z>=-.001)
    if west:
        occupied=((X>-570)&(X<27)&(Y>-128)&(Y<1060))|((X>-180)&(X<636)&(Y< -219)&(Y>-736))
        # Restrict planting near the dock gates and the corner connection.
        usable=(X>-159)&(Y> -112)&(Y<505)&(X<465)
        usable|=(X>380)&(Y< -220)&(Y> -392)
        # Lower woodlots require both the existing colour layer
        # and WorldCover to support tree cover on the graded bench.
        usable&=(Z>.26)|((green>6.)&trees&(X> -130)&(Y> -42))
    else:
        q=.425*X-Y
        occupied=(X>-285)&(X<965)&(q>460)&(q<972)
        usable=((q>948)&(X<725))|((q>844)&(X>=725)&(X<1220))
        usable|=((X>980)&(X<1350)&(q>681))
        usable&=(Z>.3)|((Z>=0.)&(canopy>3.)&(q>946))
    blocked=clearance(name,x0,y0,nx,ny)
    clearance_m=ndi.distance_transform_edt(~blocked)[::2,::2]
    forest=ndi.gaussian_filter(trees.astype(float),2.6)
    leaf=ndi.gaussian_filter(np.clip(canopy/11.,0.,1.),1.5)
    support=terrain_mask&usable&~urban&(clearance_m>4.)&((forest>.35)|(leaf>.43))
    # The pre-existing random scatter already covers most woodland
    # outside the rectangular exclusion. Feather into it with low scrub.
    inside=ndi.distance_transform_edt(occupied)*2.
    boundary=ndi.distance_transform_edt(~occupied)*2.
    density=np.where(occupied,.86+.14*smooth(0.,18.,inside),.37*(1.-smooth(2.,95.,boundary)))
    density*=np.clip(.36+leaf*.53+forest*.21,0.,1.)
    density*=smooth(3.,7.,clearance_m)
    # Jitter the grid. A simple exclusion pass below leaves no close pairs.
    choice=support&(rng.random(X.shape)<density*.34)
    j,i=np.where(choice)
    order=rng.permutation(len(i))
    j,i=j[order],i[order]
    dx,dy=rng.uniform(-.94,.94,size=(2,len(i)))
    px=np.rint((x[i]+dx)*4.)*.25
    py=np.rint((y[j]+dy)*4.)*.25
    pz,steep,dry=sample(px,py)
    # Steep cuts take brush. Trees are limited to stable ledges.
    valid=dry&(pz>=-.001)&(steep<1.35)
    altitude=canopy[j,i]
    low=(steep>.58)|(altitude<4.)|(~occupied[j,i])|(clearance_m[j,i]<7.)|(pz<1.8)
    sizes=np.where(low,rng.uniform(1.55,3.8,len(i)),np.clip(altitude,4.2,14.2))
    kinds=np.where(low,0,rng.integers(1,4,len(i)))
    packed=[]
    used={}
    shade=np.zeros((ny,nx),dtype=np.float32)
    for k in np.flatnonzero(valid):
        a,b=int(px[k]//4),int(py[k]//4)
        radius=1.35 if low[k] else 2.45
        if any((px[k]-u)**2+(py[k]-v)**2<(radius+r)**2
               for da in (-2,-1,0,1,2) for db in (-2,-1,0,1,2)
               for u,v,r in used.get((a+da,b+db),())):
            continue
        used.setdefault((a,b),[]).append((px[k],py[k],radius))
        packed.append((int(px[k]*4.),int(py[k]*4.),int(np.rint(sizes[k]*10)),kinds[k]))
        # Directionless sky occlusion follows the actual new stem locations.
        u,v=px[k]-x0-.5,py[k]-y0-.5
        extent=3.2 if low[k] else 4.5+.36*sizes[k]
        x1,x2=int(u-extent),int(u+extent)+1
        y1,y2=int(v-extent),int(v+extent)+1
        d=(np.arange(y1,y2)[:,None]-v)**2+(np.arange(x1,x2)-u)**2
        shade[y1:y2,x1:x2]+=np.maximum(0.,1.-d/extent**2)**2*(41. if low[k] else 66.)
    # Vary leaf litter beneath existing crowns and soften the rectangular
    # transition between bare yard and canopy. Road surfaces stay clear.
    rolls=ndi.gaussian_filter(rng.standard_normal(leaf.shape),1.1)
    litter=terrain_mask*smooth(3.,8.,clearance_m)*np.maximum(forest,leaf)
    ground=litter*np.clip(15.+rolls*31.,1.,38.)*smooth(-.01,4.,Z)
    ground*=smooth(0.,49.,np.minimum.reduce([X-x0,Y-y0,x0+nx-X,y0+ny-Y]))
    shade+=ndi.zoom(ground,2,order=1)
    mask=255-np.minimum(99.,np.rint(shade)).astype('u1')
    assert mask.shape==(ny,nx)
    assert len(packed)>0
    records=np.array(packed,dtype=[('x','<i2'),('y','<i2'),('h','u1'),('s','u1')])
    header=struct.pack('<4siiHHI',b'WFH1',x0,y0,nx,ny,len(records))
    output=header+zlib.compress(records.tobytes()+mask.tobytes(),8)
    (out/(name+'.wfh')).write_bytes(output)
    print(name,'stems',len(records),'species',np.bincount(records['s']),'bytes',len(output))


if __name__=='__main__':
    args=argparse.ArgumentParser(description=__doc__)
    args.add_argument('--canopy',type=Path,required=True)
    args.add_argument('--out',type=Path,default=LOCAL)
    opts=args.parse_args()
    for place in ('yulin-west','yulin'):
        bake(place,opts.canopy,opts.out)
