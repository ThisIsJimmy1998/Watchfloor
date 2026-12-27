"""Compare unmodified player QA renders over georegistered crop and channel masks.

Use AFTER --before BEFORE [--uhd]. Use --identity only to self-test against
the same input twice. Both directories must be complete seed-42 player runs.
"""
import argparse
import json
from pathlib import Path
import struct
import zlib

import numpy as np
from PIL import Image, ImageDraw

if not __debug__:
    raise SystemExit('Assertions must be enabled')
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('after',type=Path)
parser.add_argument('--before',required=True,type=Path)
parser.add_argument('--uhd',action='store_true')
parser.add_argument('--identity',action='store_true',help='Check unchanged reference input only')
parser.add_argument('--project',type=Path,default=Path.cwd())
args=parser.parse_args()
size=(3840,2160) if args.uhd else (1600,900)
scale=size[0]/1600
art=args.project/'Content/Art/Relief'
def read(path):
    return json.loads(path.read_text(encoding='utf-8-sig'))
def metadata(run):
    assert not (run/'Failure.txt').exists()
    slot=run/(run/'Current.txt').read_text().strip()
    assert slot.parent==run
    state=read(slot/'Watch.txt');world=read(slot/'Exercise.json')
    assert state['seed']==world['seed']==42 and state['time']==86400
    assert world['id']==state['id']
    return world['id'],world['epoch']
assert metadata(args.before)==metadata(args.after),'Run seed, date or scenario changed'
def pixels(run,number):
    path=run/f'QA-{number:02d}.png'
    with Image.open(path) as img:
        assert img.format=='PNG' and img.size==size,(path,img.format,img.size)
        return np.asarray(img.convert('RGB'))
def payload(name,fmt):
    data=(art/name).read_bytes()
    return struct.unpack_from(fmt,data),zlib.decompress(data[struct.calcsize(fmt):])
(magic,w,h,datum,span,nb,nr),data=payload('Basa.wft','<4sHHffII')
assert (magic,w,h)==(b'WFT2',1169,573) and abs(span-2708.255)<.01 and len(data)==7*w*h+24*nb+20*nr
cells=np.frombuffer(data,np.dtype([('z','<i2'),('shore','i1'),('rgb','u1',3),('cover','u1')]),w*h).reshape(h,w)
cover=cells['cover'];level=cells['z'].astype(float)*.25-datum
buildings=np.frombuffer(data,'<f4',nb*6,7*w*h).reshape(-1,6)
roads=np.frombuffer(data,'<f4',nr*5,7*w*h+nb*24).reshape(-1,5)
(magic,nx,ny,left,top,pitch,scene),raw=payload('Basa.wfc','<4sHHhhHH')
assert (magic,left,top,pitch,scene)==(b'WFC1',-2100,-2880,4,0)
canopy=np.frombuffer(raw,'u1').reshape(ny,nx)
# Independently reconstruct eligible banks in local metres. Never select
# water itself or ground beside a built or planted cell.
r,c=np.indices(cover.shape);X=(c-w//2)*14+1600;Y=(r-h//2)*14
bare=(cover==60)&(14*np.abs(c-w//2)<=6454)&(14*np.abs(r-h//2)<=2282)
bare&=(cells['shore']*8.>86)&((X< -400)|(X>3010)|(np.abs(Y)>680))
disc=np.arange(-7,8)**2
gravel=np.zeros_like(bare)
for j,i in zip(*np.where(bare)):
    region=np.s_[j-7:j+8,i-7:i+8]
    if np.isin(cover[j-1:j+2,i-1:i+2],(40,50)).any():continue
    wet=(cover[region]==80)&(cells['shore'][region]>0)
    gravel[j,i]=np.any(wet&((disc[None,:]+disc[:,None])<=49)&(np.abs(level[region]-level[j,i])<=4.))
assert gravel.sum()==1332,'Check the local field survey version'
# Separate road centerlines and roof footprints from the field swatches.
# The lookup atlases are analytic masks only. No screenshot is altered.
def occupancy():
    a=Image.new('L',(6400,3072))
    stencil=ImageDraw.Draw(a)
    def point(x,y):return (round((x+2048)/2),round((y+3072)/2))
    for x,y,u,v,width in roads:
        stencil.line([point(x,y),point(u,v)],fill=1,width=max(1,round(.25*width)))
    for x,y,length,width,angle,_ in buildings:
        a1=np.deg2rad(angle);cs=np.cos(a1);sn=np.sin(a1)
        stencil.polygon([point(x+i*length*cs-j*width*sn,y+i*length*sn+j*width*cs)
                         for i,j in ((.5,.5),(-.5,.5),(-.5,-.5),(.5,-.5))],fill=2)
    return np.asarray(a)
occ=occupancy()
def terrain_indices(x,y):
    fy=y/14+h//2;fx=(x-1600)/14+w//2
    j=np.floor(fy).astype(int);i=np.floor(fx).astype(int)
    assert i.min()>0 and j.min()>0 and i.max()+1<w and j.max()+1<h
    a=fx-i;b=fy-j
    return i,j,1-np.maximum(a,b),np.maximum(0.,a-b),np.maximum(0.,b-a),np.minimum(a,b)
def interpolate(data,ij):
    i,j,p,q,r,s=ij
    return p*data[j,i]+q*data[j,i+1]+r*data[j+1,i]+s*data[j+1,i+1]
def project(number):
    # Sample untouched native pixels at about one location per two
    # design pixels. Exclude UI rails, telemetry, the reticle and sky.
    start,end=(15,884) if number==49 else (214,799)
    step=round(2*scale)
    py,px=np.mgrid[round(start*scale):round(end*scale):step,round(39*scale):round(1561*scale):step]
    sx=(px+.5)/scale;sy=(py+.5)/scale
    if number==49:
        pos,height,tilt,yaw,bank,focal=1300.,.68*6600.,-90.,-206.64685,0.,.68*1600.
    else:
        elapsed,yaw,tilt,zoom={42:(54.,-52.,-26.,.83),46:(46.,12.,-72.,.75)}[number]
        t=129.+elapsed
        pos=35+29*40+58*elapsed+.25*elapsed**2
        height=1.35+5.7*(elapsed-2.*(1.-np.exp(-elapsed*.5)))
        height+=.085*(.005*np.sin(t*51.)+.004*np.sin(t*77.))
        tilt+=.085*(.045*np.sin(t*34.)+.026*np.sin(t*53.))
        yaw+=.028*np.sin(t*1.9)+.027*np.cos(t*.73)
        bank=.13*np.sin(t*1.83)+.04*np.cos(t*5.1)+.065*.085*np.sin(t*41.)
        focal=800.*zoom/np.tan(np.deg2rad(33.5))
    yaw,tilt,bank=np.deg2rad([yaw,tilt,bank])
    u=(sx-800.)/focal;v=(450.-sy)/focal
    u,v=u*np.cos(bank)+v*np.sin(bank),v*np.cos(bank)-u*np.sin(bank)
    f=np.cos(tilt)-v*np.sin(tilt)
    dx=f*np.cos(yaw)-u*np.sin(yaw);dy=f*np.sin(yaw)+u*np.cos(yaw)
    dz=np.sin(tilt)+v*np.cos(tilt)
    z=0.
    for _ in range(5):
        depth=(height-z)/-dz
        x=pos+dx*depth;y=dy*depth
        ij=terrain_indices(x,y)
        z=interpolate(level,ij)
    # All accepted samples use the regular 14 m section, never the skirt.
    valid=(np.abs(y)<2320)&(x> -1240)&(x<8000)
    if number!=49:valid&=(np.abs(sx-800)>72)|(np.abs(sy-450)>52)
    nonfield=(x< -300)|(x>3170)|(np.abs(y)>670)
    veg=canopy[np.floor((y-top)/pitch).astype(int).clip(0,ny-1),np.floor((x-left)/pitch).astype(int).clip(0,nx-1)]
    obj=occ[np.rint((y+3072)/2).astype(int).clip(0,3071),np.rint((x+2048)/2).astype(int).clip(0,6399)]
    openarea=valid&nonfield&(veg<4)&(obj==0)
    crop=openarea&(interpolate(cover==40,ij)>.995)
    masks={}
    if number==49:
        masks['gravel']=openarea&(interpolate(gravel,ij)>.9)&(interpolate(cover==60,ij)>.999)
        masks['water']=valid&(interpolate(cover==80,ij)>.98)
        masks['buildings']=valid&(obj==2)&(interpolate(cover==50,ij)>.96)
        masks['runway']=valid&(np.abs(y)<15.)&(x>200)&(x<2400)
    else:
        masks['crop']=crop
        masks['road']=valid&(obj==1)
        if number==42:masks['woods']=valid&(veg>=12)&(interpolate(cover==10,ij)>.95)
        if number==46:masks['grass']=openarea&(interpolate(cover==30,ij)>.995)
    return py,px,masks

def luma(data):return data@np.array([.2126,.7152,.0722])
def corr(a,b):
    x=a-a.mean();y=b-b.mean()
    return np.mean(x*y)/np.sqrt(np.mean(x*x)*np.mean(y*y))
def summary(values):return [round(float(i),4) for i in values]
report={}
for number in (42,46,49):
    py,px,masks=project(number)
    a=pixels(args.before,number)[py,px].astype(np.float32)
    b=pixels(args.after,number)[py,px].astype(np.float32)
    if args.identity:assert np.array_equal(a,b)
    if number==46:
        # QA-47 disables SurveyWeight without moving the camera.
        ca=pixels(args.before,47)[py,px].astype(np.float32)
        cb=pixels(args.after,47)[py,px].astype(np.float32)
        # The standalone editor and packaged player can have a small
        # exposure difference across a whole frame. Estimate a single
        # neutral offset from unchanged road and grass, without using
        # any crop samples. Keep the full raw error and hue checks.
        diff=cb-ca
        black=float(np.median(diff[masks['road']|masks['grass']]))
        delta=float(np.mean(np.abs(diff)))
        residual=float(np.mean(np.abs(diff-black)))
        agreement=float(corr(luma(ca),luma(cb)))
        off=diff[masks['crop']]
        drift_gr=float((off[:,1]-off[:,0]).mean())
        report['47-disabled']={'raw':round(delta,4),'offset':black,'residual':round(residual,4),
                               'luma_r':round(agreement,5),'crop_gr':round(drift_gr,4)}
        assert abs(black)<=2. and delta<2. and residual<.8 and agreement>.995,('QA-47',report)
        assert abs(drift_gr)<.4,('survey disabled colour',report)
        assert np.mean(np.abs(a-ca))>3.5 and np.mean(np.abs(b-cb))>3.5,('missing survey',report)
    for key,mask in masks.items():
        p=a[mask];q=b[mask]
        assert len(p)>180,(number,key,len(p))
        l0=luma(p);l1=luma(q)
        drift=float(abs((l1-l0).mean()));reg=float(corr(l0,l1))
        change=np.max(np.abs(p-q),axis=1)
        changed=float((change>=3).mean())
        d=(q[:,1]-q[:,0])-(p[:,1]-p[:,0]) if key!='gravel' else (q[:,2]-q[:,0])-(p[:,2]-p[:,0])
        gain=float(d.mean())
        report[f'{number}-{key}']={'n':len(p),'gain':round(gain,4),'large':round(changed,4),
                                  'luma_shift':round(drift,4),'luma_r':round(reg,5)}
        assert reg>.965 and drift<2.5,(number,key,report)
        if key in ('crop','gravel'):
            if not args.identity:
                if number==46:
                    report['46-crop']['over_disabled']=round(gain-drift_gr,4)
                    assert gain-drift_gr>.2,('crop contrast versus survey disabled',report)
                assert gain>(2. if key=='gravel' else .2),(number,key,'weak hue correction',report)
                assert changed>(.20 if key=='gravel' else .04),(number,key,'insufficient coverage',report)
            # Green and exposed straw should both remain visible.
            if key=='crop':
                gr=q[:,1]-q[:,0]
                assert np.mean(gr<-1)>.04 and np.mean(gr>=5)>.10,('crop variation',report)
            else:
                assert np.median(l1)>87.,('dim gravel',report)
        else:
            assert abs(gain)<1.5 and np.mean(np.abs(p-q))<2.,('control changed',number,key,report)
print(json.dumps(report,indent=2))
