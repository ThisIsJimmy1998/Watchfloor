"""Register real Metal night frames to the original, independently decoded Earth lights.
Requires Python, NumPy and Pillow. All images and exercise files are opened read-only.
"""
import argparse
from datetime import datetime
from hashlib import sha256
from io import BytesIO
import json
from pathlib import Path
import subprocess
import numpy as np
from PIL import Image

if not __debug__:
    raise SystemExit('Assertions must be enabled.')
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('run',type=Path)
parser.add_argument('--before',type=Path,help='paired fallback night QA directory')
parser.add_argument('--clock',action='store_true',help='inspect a completed 43-frame clock run')
parser.add_argument('--expect',choices=['full','fallback','either'],default='full')
parser.add_argument('--source',type=Path,help='optional local copy of the Git Earth lights image')
parser.add_argument('--small',type=Path,help='optional copy of the original lower resolution atlas')
parser.add_argument('--uhd',action='store_true')
parser.add_argument('--json',action='store_true')
args=parser.parse_args()

def reference(path,filename,digest,shape):
    data=path.read_bytes() if path else subprocess.check_output(
        ['git','show','98f2c95:watchfloor/web/assets/'+filename])
    assert sha256(data).hexdigest()==digest,(filename,'wrong atlas')
    # Only the authenticated 91,125,000-pixel image exceeds Pillow's warning level.
    original=Image.MAX_IMAGE_PIXELS
    try:
        Image.MAX_IMAGE_PIXELS=max(91125000,original or 0)
        with Image.open(BytesIO(data)) as im:
            assert im.mode=='L' and im.size==shape
            return np.asarray(im)
    finally:
        Image.MAX_IMAGE_PIXELS=original

atlas=reference(args.source,'earth-lights.jpg','3fbc8aae3529dc1ebfcf3aa9361bd3dfc11d19950a6af6d8ed2df61bd8b0134d',(13500,6750))
fallback=reference(args.small,'earth-lights-small.jpg','4d2158f59123dadf0696a1cf8909c45018a1de8d0daab40da04122a5aa7f27c6',(3600,1800))
overview=((atlas.reshape(2250,3,4500,3).sum(axis=(1,3),dtype=np.uint16)+4)//9).astype(np.uint8)
load=lambda path:json.loads(path.read_text(encoding='utf-8-sig'))
size=(3840,2160) if args.uhd else (1600,900)
width,height=2048,1152
focal=.5*height/np.tan(np.deg2rad(21.5))
areas=[('Earth',18.,115.,57600,14400),('Hainan',19.2,109.72,57600,14400),
       ('Manila',14.6,120.98,57600,14400),('Chicago',41.88,-87.63,21600,64800)]

def observe(run):
    assert not (run/'Failure.txt').exists()
    n=43 if args.clock else 12
    assert len(list(run.glob('QA-*.png')))==len(list(run.glob('QA-*.json')))==n
    slot=run/(run/'Current.txt').read_text().strip()
    assert slot.parent==run
    state=load(slot/'Watch.txt')
    assert state['seed']==42 and not any(state['record'].get(k) for k in
        ('orders','shots','reports','intercepts','fixes','escalations'))
    return load(slot/'Exercise.json')['epoch']

def frame(run,i):
    meta=load(run/f'QA-{i:02d}.json')
    assert meta['step']==i and not meta['layers'] and meta['rate']==0
    with Image.open(run/f'QA-{i:02d}.png') as im:
        assert im.size==size,(i,im.size,size)
        rgb=np.asarray(im.convert('RGB'))
    return rgb,meta

def interp(image,x,y):
    i,j=np.floor(x).astype(int),np.floor(y).astype(int)
    fx,fy=x-i,y-j
    return ((1-fy)*((1-fx)*image[j,i]+fx*image[j,i+1])+
            fy*((1-fx)*image[j+1,i]+fx*image[j+1,i+1]))

def texture(image,lat,lon):
    h,w=image.shape
    x=w*((lon+180)%360)/360-.5
    y=np.clip(h*(90-lat)/180-.5,0,h-1.000001)
    # One periodic column is needed on each side only for the antimeridian.
    if x.min()<0 or x.max()>=w-1:
        image=np.pad(image,[(0,0),(1,1)],'wrap');x=x+1
    return interp(image,x,y)

def output(image,x,y):
    # Register at original raster texel centres, not at 4K canvas edges.
    return interp(image,(x+.5)*image.shape[1]/width-.5,(y+.5)*image.shape[0]/height-.5)

def correlation(a,b):
    x=a-a.mean();y=b-b.mean()
    return float((x*y).mean()/max(1e-9,np.sqrt((x*x).mean()*(y*y).mean())))

def rays(lat0,lon0,whole,distance):
    if whole: y,x=np.mgrid[178:974,626:1422]
    else: y,x=np.mgrid[7:1145:3,7:2041:3]
    if args.uhd:
        # Keep the same registered patch of Earth. Select centres of the
        # settled 2880 x 1620 plate before sampling the physical display.
        # Leave the fixed 2048 x 1152 star coordinates in sky() alone.
        x=(np.floor((x+.5)*2880/width)+.5)*width/2880-.5
        y=(np.floor((y+.5)*1620/height)+.5)*height/1620-.5
    # Trace camera rays into a sphere centred at the origin. At close
    # range its forward target is on the surface, from an oblique angle.
    c,s=np.cos(0. if whole else .64),np.sin(0. if whole else .64)
    u=(x+.5-width*.5)/focal;v=(height*.5-y-.5)/focal
    north=-distance*s;up=(0 if whole else 100)+distance*c
    denom=1+u*u+v*v
    b=up*(c-v*s)-north*(s+v*c)
    discriminant=b*b-denom*(up*up+north*north-10000)
    t=(b-np.sqrt(np.maximum(0,discriminant)))/denom
    e=t*u;n=north+t*(s+v*c);z=up+t*(v*s-c)
    c,s=np.cos(np.deg2rad(lat0)),np.sin(np.deg2rad(lat0))
    lat=np.rad2deg(np.arcsin(np.clip((n*c+z*s)*.01,-1,1)))
    lon=(lon0+np.rad2deg(np.arctan2(e,z*c-n*s))+180)%360-180
    valid=discriminant>0
    if whole:valid&=(discriminant>3200)&(np.abs(lat-18)<37)&(np.abs(lon-110)<48)
    else:valid&=(np.abs(lat-lat0)<2.2)&(np.abs(lon-lon0)<3.4)
    assert valid.sum()>25000
    return x[valid],y[valid],lat[valid],lon[valid]

def solar(lat,lon,t):
    # Solar direction at the recorded epoch, independent of the native cache.
    jd=(datetime.fromisoformat(epoch.replace('Z','+00:00')).timestamp()+t)/86400-10957.5
    a=np.deg2rad(357.528+.9856003*jd)
    sun=np.deg2rad(280.46+.9856474*jd+1.915*np.sin(a)+.02*np.sin(2*a))
    ob=np.deg2rad(23.439-4e-7*jd)
    dec=np.arcsin(np.sin(ob)*np.sin(sun))
    ra=np.arctan2(np.cos(ob)*np.sin(sun),np.cos(sun))
    hour=np.deg2rad(280.46061837+360.98564736629*jd+lon)-ra
    p=np.deg2rad(lat)
    return np.rad2deg(np.arcsin(np.sin(p)*np.sin(dec)+np.cos(p)*np.cos(dec)*np.cos(hour)))

def sky(rgb,previous=None):
    # The watch's fixed star positions are generated at chart resolution.
    # These columns never intersect the visible globe or its atmosphere.
    y,x=np.mgrid[48:1096,30:2020]
    k=(x*0x71437b5d+y*0xac4c1b51)&0xffffffff
    k=((k^(k>>16))*0x7feb352d)&0xffffffff
    k^=k>>15
    m=((k&2047)==83)&((x<=470)|(x>=1578))
    x=x[m];y=y[m];stars=21+((k[m]>>11)&63)
    b=output(rgb[:,:,2],x,y)
    bg=output(rgb[:,:,2],x+3,y)
    assert len(b)==455 and (b>bg+9).mean()>.8 and correlation(b,stars)>.67,'sky orientation changed'
    if previous is not None:assert np.max(abs(previous-b))<1.1,'sky moved'
    return b

def measurements(rgb,points,whole,expect):
    x,y,lat,lon=points
    R,G,B=[output(rgb[:,:,i],x,y) for i in range(3)]
    # The red excess of city light isolates it from cloud, moonlit
    # terrain and the blue graticule. No raw RGB match is expected.
    score=np.maximum(0,R-B+8)
    light=.2126*R+.7152*G+.0722*B
    ref=overview if whole else atlas
    high=texture(ref,lat,lon);low=texture(fallback,lat,lon)
    rh=correlation(high,score);rl=correlation(low,score)
    shift=.85 if whole else .22
    wrong=max(correlation(texture(ref,lat+dy,lon+dx),score)
              for dx,dy in ((shift,0),(-shift,0),(0,shift),(0,-shift)))
    assert rh>.57 and rh>wrong+.06,('misregistered lights',rh,wrong)
    bright=(high>80);dark=(high<4)&(low<4)
    assert bright.sum()>100 and dark.sum()>800
    contrast=float(score[bright].mean()-score[dark].mean())
    assert contrast>22 and score[dark].mean()<6,('flat or overlit',contrast,score[dark].mean())
    if expect!='either':
        sign=1 if expect=='full' else -1
        assert sign*(rh-rl)>(.004 if whole else .018),('unexpected atlas',rh,rl,expect)
    report=dict(samples=len(x),full_r=round(rh,4),fallback_r=round(rl,4),
                shifted_r=round(wrong,4),contrast=round(contrast,2))
    return report,score,light,high,low

epoch=observe(args.run)
if args.before:
    assert not args.clock and observe(args.before)==epoch
reports=[]
for n,(area,lat,lon,night,day) in enumerate(areas[:1] if args.clock else areas):
    whole=n==0
    first=1+3*n
    index=17 if args.clock else first
    img,meta=frame(args.run,index)
    assert meta['t']==night and meta['view']==int(whole) and not meta['weather']
    distance=382 if whole else meta['range']
    points=rays(lat,lon,whole,distance)
    stats,scores,light,hi,lo=measurements(img,points,whole,args.expect)
    stats['area']=area
    levels=sky(img) if whole else None
    if args.clock:
        for j in (38,39,40):
            windy,info=frame(args.run,j)
            assert info['weather'] and info['view']==1 and info['t']==(j-31)*7200
            sky(windy,levels)
            stats['weather_'+str(j)]=measurements(windy,points,True,'either')[0]
    else:
        assert abs(distance-(382 if whole else 65/1.18**11))<.0001
        assert meta['epoch']==epoch and meta['area']==area
        if args.expect!='either':assert meta['fallback']==(args.expect=='fallback')
        assert (meta['lat'],meta['lon'],meta['whole'],meta['heading'])==(lat,lon,whole,0)
        assert abs(meta['pitch']-(0 if whole else .64))<1e-6
        repeat,row=frame(args.run,index+2)
        assert {**row,'step':index}==meta
        assert np.array_equal(img,repeat),('night changed after rewind',area)
        del repeat
    daylight,info=frame(args.run,8 if args.clock else index+1)
    assert info['t']==day and not info['weather'] and info['view']==int(whole)
    if not args.clock:assert {**info,'step':index,'t':night}==meta
    if whole:sky(daylight,levels)
    x,y,_,_=points
    R,G,B=[output(daylight[:,:,i],x,y) for i in range(3)]
    dark=(hi<4)&(lo<4)
    diff=float(np.mean((.2126*R+.7152*G+.0722*B-light)[dark]))
    assert diff>10,(area,'day / night luminance',diff)
    day_el=solar(lat,lon,day);night_el=solar(lat,lon,night)
    assert day_el>15 and night_el< -15
    stats.update(day_delta=round(diff,2),sun=[round(float(night_el),2),round(float(day_el),2)])
    if args.before:
        baseline,old=frame(args.before,index)
        assert old['fallback'] and {**old,'fallback':False}==meta
        prior,old_score,_,_,_=measurements(baseline,points,whole,'fallback')
        signal=hi-lo;delta=scores-old_score
        focus=(np.abs(signal)>8)&(np.maximum(hi,lo)<155)
        change=correlation(signal[focus],delta[focus])
        assert focus.sum()>200 and change>.45,('atlas change registration',area,change)
        assert stats['full_r']>prior['full_r']+.004,('no gain against reference',area,stats,prior)
        stats.update(before_r=prior['full_r'],pair_r=round(change,4),paired=int(focus.sum()))
    reports.append(stats)
    if not args.json: print(area,stats,flush=True)
if args.json:print(json.dumps(reports,indent=2))
