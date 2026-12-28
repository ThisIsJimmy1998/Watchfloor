"""Check actual delivered pixels against the camera calibration and watch record."""
import argparse
import json
import math
from pathlib import Path

import numpy as np
from PIL import Image
from feed_pixels import check_clean, check_ready, shutter_box

parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('run',type=Path)
formats=parser.add_mutually_exclusive_group()
formats.add_argument('--uhd',action='store_true')
formats.add_argument('--narrow',action='store_true')
args=parser.parse_args()
if not __debug__:raise SystemExit('Assertions must be enabled')
run=args.run
logical=1440 if args.narrow else 1600
size=(3840,2160) if args.uhd else (logical,900)
assert not (run/'Failure.txt').exists()
slot=run/(run/'Current.txt').read_text().strip()
assert slot.parent==run and set(run.glob('*/Watch.txt'))=={slot/'Watch.txt'}
watch=json.loads((slot/'Watch.txt').read_text())
assert watch['seed']==42 and watch['time']==watch['high']==14785
log=watch['record']
assert not log['orders'] and not log['reports'] and not log.get('intercepts')
assert len(log['shots'])==4 and len({s['id'] for s in log['shots']})==4
assert len(list(run.glob('QA-*.png')))==6
assert len(list(slot.glob('Frame-*.png')))==4
assert len(list(slot.glob('Frame-*.png.view')))==4

def pixels(path):
    with Image.open(path) as image:
        assert image.size==size
        return np.asarray(image.convert('RGB').resize((logical,900),Image.Resampling.BOX),dtype=np.int16)

def width(path,east,south):
    height,pitch,fov,yaw,x,z=map(float,path.read_text().split())
    assert abs(pitch+90)<.02 and abs(yaw)<.01,(path,pitch,yaw)
    assert abs(east-x)<.02 and abs(south-z)<.02,(path,x,z)
    # Horizontal rays intersect the datum at the same slant distance.
    return 2*height*math.tan(math.radians(fov/2))/abs(math.sin(math.radians(pitch)))

def delta(a,b,offset=0):
    area=a[235:650,230+offset:logical-270+offset]
    return np.abs(area-b[235:650,230:logical-270]).mean()

photos=[]
live=[]
for n,zoom in enumerate((1,2.25,.25,2.25),1):
    row=json.loads((run/f'QA-{n:02}.json').read_text())
    shot=log['shots'][n-1]
    assert (row['step'],row['t'],row['id'],row['zoom'])==(n,14785,shot['id'],zoom)
    assert (shot['asset'],shot['pir'],shot['mode'],shot['t'])==('LEGION-6','PIR-3','EO',14785)
    assert not shot['bumped'] and shot['availableAt']==14785
    assert abs(row['elevation']-shot['elevation'])<.01 and 53<row['elevation']<54
    assert abs(row['pitch']+90)<.02
    crop=shot['crop']
    assert crop['zoom']==1 and crop['x']==crop['y']==0
    field=shot['extent']*min(1,.75*crop['width']/crop['height'])/crop['zoom']
    assert abs(field-1400)<.01 and abs(row['field']-field)<.01
    assert abs(row['span']-field/zoom)<.1,(n,'live field not restored',row['span'])
    east=96 if n==4 else 0
    assert abs(row['east']-east)<.02 and abs(row['south'])<.02
    assert abs(shot.get('aim',{}).get('x',0)-east)<.02
    path=slot/f'Frame-{n:04}.png'
    actual=width(path.with_suffix('.png.view'),east,0)
    assert abs(actual-field)<.1,(n,'calibration and record disagree',actual,field)
    delivered=pixels(path)
    for strip in (delivered[:54],delivered[-54:]):
        assert strip.mean()>50 and strip.std()>3,(n,'HUD in PNG')
    photos.append(delivered)
    preview=pixels(run/f'QA-{n:02}.png')
    # At this EO pass, GSD and NIIRS precede EL in the second telemetry row.
    elevation=preview[129:153,402:494,1]
    assert (elevation>155).sum()>45 and np.median(elevation)<130,(n,'live elevation')
    x,y,r,b=shutter_box(logical)
    check_ready(preview[y:b,x:r])
    check_clean(delivered[y:b,x:r])
    live.append(preview)
for i in (1,2):
    assert delta(live[0],live[i])>9,('preview did not zoom',i)
    err=delta(photos[0],photos[i])
    assert err<4,('recorded field changed with zoom',i,err)
assert delta(live[0],photos[0])<5,'nominal exposure detached from live image'
# A steered aim moves landmarks on the delivered PNG by a known amount.
# This positive control rejects a reused photo or a recalibrated crop.
expected=round(logical*96/1400)
errors={i:delta(photos[0],photos[3],i) for i in range(expected-3,expected+4)}
shift=min(errors,key=errors.get)
unmoved=delta(photos[0],photos[3])
assert abs(shift-expected)<=2 and errors[shift]<.55*unmoved,(errors,unmoved)
# One saved pixel per screen pixel in both single view and frame A. Use
# a native-resolution crop, including the physical 4K pixels, without resizing.
with Image.open(slot/'Frame-0004.png') as src:
    original=np.asarray(src.convert('RGB'),dtype=np.int16)
scale=size[1]/900
for n in (5,6):
    with Image.open(run/f'QA-{n:02}.png') as image:
        assert image.size==size
        screen=np.asarray(image.convert('RGB'),dtype=np.int16)
    frame_width=(logical-606) if n==5 else (logical-622)/2
    cx=round((30+frame_width/2)*scale)
    cy=round(429.5*scale)
    dx,dy=round(168*scale),round(90*scale)
    shown=screen[cy-dy:cy+dy,cx-dx:cx+dx]
    sx,sy=size[0]//2,size[1]//2
    assert shown.std()>8
    # An odd-sized image region may centre on either side of the middle pixel.
    # The Mac HUD imports the sRGB PNG as a sampled texture. The opaque
    # canvas pass presents linear light with display gamma 2.2. Test the
    # expected transfer at EACH pixel, without fitting to the screenshot.
    code=np.arange(256,dtype=np.float64)/255.
    light=np.where(code<=.04045,code/12.92,((code+.055)/1.055)**2.4)
    display=np.rint(255.*light**(1/2.2)).astype(np.int16)
    def residual(i,j):
        reference=original[sy-dy+j:sy+dy+j,sx-dx+i:sx+dx+i]
        err=np.abs(shown-display[reference])
        return err.mean(),err.max()
    mean,peak=min(residual(i,j) for i in range(-1,2) for j in range(-1,2))
    assert mean<.35 and peak<=1,(n,'A is not a pixel-aligned PNG crop',mean,peak)
    print(f'Frame {n}, native display error {mean:.3f} mean, {peak} maximum')
print('Four delivered 1400 m frames, three distinct live zooms. A 96 m slew moved landmarks by',shift,
      'logical pixels. Single and comparison views matched original pixels.')
