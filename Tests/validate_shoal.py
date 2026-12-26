"""Check Scarborough's close water interpolation against the original 10 m survey.

Use Tools/Geography's existing environment. The optional --image input is the
unmodified local T_Scarborough.png produced by coastal_survey.py. These checks
audit the depth and tint masks, independent of weather, lighting or exposure.
"""
import argparse
from pathlib import Path
import struct
import zlib
import numpy as np
from PIL import Image
from scipy import ndimage as nd

ROOT=next(p for p in Path(__file__).resolve().parents if (p/'Watchfloor.uproject').is_file())


def smooth(a,b,x):
    x=np.clip((x-a)/(b-a),0.,1.)
    return x*x*(3.-2.*x)


def sample(tex,u,v):
    return nd.map_coordinates(tex,[v,u],order=1,mode='nearest')


def kernel(q):
    f=q-np.floor(q)
    g=1.-f
    return g**3/6., (4.+f*f*(3.*f-6.))/6., (4.+g*g*(3.*g-6.))/6.,f**3/6.


def cubic4(tex,u,v):
    # Reconstruct a separable cubic with four bilinear lookups.
    def pair(q):
        a,b,c,d=kernel(q)
        i=np.floor(q)
        return i-1.+b/(a+b),i+1.+d/(c+d),c+d
    x0,x1,wx=pair(u)
    y0,y1,wy=pair(v)
    taps=[sample(tex,x,y) for y in (y0,y1) for x in (x0,x1)]
    p,q,r,s=taps
    return ((1.-wx)*p+wx*q)*(1.-wy)+((1.-wx)*r+wx*s)*wy,np.minimum.reduce(taps)


def check_kernel(z):
    rng=np.random.default_rng(3728)
    u,v=rng.uniform(2.,2045.,size=(2,20000))
    x,y=np.floor(u).astype(int),np.floor(v).astype(int)
    wx,wy=kernel(u),kernel(v)
    truth=sum(wx[i]*wy[j]*z[y+j-1,x+i-1] for i,j in np.ndindex(4,4))
    result,_=cubic4(z,u,v)
    assert np.max(abs(result-truth))<1.e-11
    print('20,000 test coordinates match the direct 16-texel cubic')


def triangle(z,u,v):
    i,j=np.floor(u).astype(int),np.floor(v).astype(int)
    a,b=u-i,v-j
    return ((1.-np.maximum(a,b))*z[j,i]+np.maximum(a-b,0.)*z[j,i+1]+
            np.maximum(b-a,0.)*z[j+1,i]+np.minimum(a,b)*z[j+1,i+1])


def distance():
    buf=(ROOT/'Content/Art/Localities/scarborough.wft').read_bytes()
    tag,w,h,l,t,d=struct.unpack_from('<4sHHiii',buf)
    assert (tag,w,h,l,t,d)==(b'WFL1',530,501,-15000,-13000,34)
    depth=-np.frombuffer(zlib.decompress(buf[20:]),[('z','<i2'),('rgb','u1',3)]).reshape(h,w)['z']*.25
    n=316
    x,y=np.meshgrid(np.linspace(0,w-1.-.0001,n+1),np.linspace(0,h-1.-.0001,n+1))
    z=triangle(depth,x,y)
    border=np.minimum.reduce([x,y,w-1.-x,h-1.-y])
    fade=smooth(0.,2.+(.13*min(w,h)-2.)*smooth(7.,24.,z),border)
    ocean=32.+(np.minimum(z,32.)-32.)*fade>=21.
    dx,dy=d*(w-1)/n,d*(h-1)/n
    # Eight-neighbour distance on BankArt's regular chart mesh.
    a=np.where(ocean,0.,4000.)
    for sign in (1,-1):
        for j in (range(1,n) if sign>0 else range(n-1,0,-1)):
            for i in (range(1,n) if sign>0 else range(n-1,0,-1)):
                a[j,i]=min(a[j,i],a[j,i-sign]+dx,a[j-sign,i]+dy,
                           min(a[j-sign,i-1],a[j-sign,i+1])+np.hypot(dx,dy))
    return lambda x,y: triangle(a,(x-l)/dx,(y-t)/dy)*.001


def check_view(tag,cx,cy,width,alpha,green,km):
    # All three scripted views use the same actual DREDGE scene offset.
    cx+=(117.826-117.836)*111195.*np.cos(np.radians(15.108))
    cy-=(15.108-15.1234)*111195.
    height=width*9./16.
    uu,vv=(cx+15360.)*.1-.5,(cy+14336.)*.1-.5
    # Evaluate the gradient on each side of a 10 m join at 0.5 m spacing.
    u,v=np.meshgrid(np.arange(np.ceil(uu-width*.05),uu+width*.05),
                    np.arange(np.ceil(vv-height*.05),vv+height*.05))
    def masks(i,j):
        dist=km(i*10.+5.-15360.,j*10.+5.-14336.)
        raw=sample(alpha,i,j)
        g0=sample(green,i,j)
        soft,valid=cubic4(alpha,i,j)
        g1,_=cubic4(green,i,j)
        blend=smooth(.13,.26,dist)*(1.-smooth(1.6,2.15,dist))*smooth(.39,.61,valid)*(raw>.5)
        z0,z1=(1.-raw)*31.875,(1.-raw-blend*(soft-raw))*31.875
        assert np.all(z0[dist<.13]==z1[dist<.13])
        def sand(z,g):
            return (1.-smooth(2.3,5.25,z))*(1.-.9*smooth(.146,.319,g))
        return sand(z0,g0),sand(z1,g0+blend*(g1-g0))
    was,now=masks(u,v)
    diff=lambda a,b,c:abs(a-2.*b+c)
    old,new=0.,0.
    for x,y in ((0.05,0.),(0.,0.05)):
        lo0,lo1=masks(u-x,v-y)
        hi0,hi1=masks(u+x,v+y)
        old+=diff(lo0,was,hi0).mean()
        new+=diff(lo1,now,hi1).mean()
    print('QA',tag,'join discontinuity',round(old,5),'to',round(new,5),
          'sand mask mean',round(was.mean(),4),'to',round(now.mean(),4))
    assert abs(now.mean()-was.mean())<.035
    if tag in (61,95):
        assert new<.55*old


def main(path):
    tex=np.asarray(Image.open(path))
    assert tex.shape==(2048,2048,4)
    alpha=tex[:,:,3]/255.
    green=((tex[:,:,1]/255.+.055)/1.055)**2.4
    check_kernel(alpha)
    km=distance()
    for shot in ((61,-330.,-20.,740.),(64,340.,185.,780.),(95,-185.,210.,845.)):
        check_view(*shot,alpha,green,km)


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--image',type=Path,default=ROOT/'Saved/Survey/T_Scarborough.png')
    main(parser.parse_args().image)
