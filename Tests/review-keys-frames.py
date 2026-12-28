"""Check the delivered PNG, reviewer controls, logical pan and private save."""
import argparse
import json
from pathlib import Path
import re

import numpy as np
from PIL import Image
from feed_pixels import check_clean, check_ready, shutter_box

if not __debug__:
    raise RuntimeError('Assertions must be enabled')
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('run',type=Path)
parser.add_argument('--uhd',action='store_true')
args=parser.parse_args()
run=args.run
size=(3840,2160) if args.uhd else (1600,900)
scale=size[1]/900
width=min(994,551*size[0]/size[1])
height=width*size[1]/size[0]
left=30+(994-width)/2
top=154+(551-height)/2

def read(path):
    return json.loads(path.read_text(encoding='utf-8-sig'))

def bounds(x,y,w,h):
    return tuple(round(p*scale) for p in (x,y,x+w,y+h))

def signature(image,rectangle):
    # Downsample in the original pixel grid to suppress differences in
    # texel sampling at each output density. The central field excludes HUD.
    region=image.crop(rectangle).convert('L').resize((96,54),Image.Resampling.BOX)
    return np.asarray(region,dtype=np.float32)[2:-2,2:-2]

def compare_photo(source,image,zoom,pan):
    w,h=source.size
    u=.5+pan/(width*zoom)
    v=.5+pan/(height*zoom)
    r=.5/zoom
    expected=signature(source,(round((u-r)*w),round((v-r)*h),round((u+r)*w),round((v+r)*h)))
    presented=signature(image,bounds(left,top,width,height))
    error=float(np.mean(np.abs(expected-presented)))
    corr=float(np.corrcoef(expected.ravel(),presented.ravel())[0,1])
    assert error<6 and corr>.95,('wrong presented photo or crop',zoom,pan,error,corr)
    return error

def pan_error(before,after,shift):
    # A pan of exactly 60 logical pixels must also move the displayed
    # texture by 60 (900p) or 144 (4K) physical pixels in both directions.
    a=signature(before,bounds(left+8+shift,top+8+shift,width-84,height-84))
    b=signature(after,bounds(left+8,top+8,width-84,height-84))
    return float(np.mean(np.abs(a-b)))

slot_name=(run/'Current.txt').read_text().strip()
assert re.fullmatch(r'[0-9a-fA-F]{32}',slot_name)
slot=run/slot_name
assert not (run/'Failure.txt').exists() and not list(run.glob('Screen-*.png'))
assert list(run.glob('*/Watch.txt'))==[slot/'Watch.txt']
watch=read(slot/'Watch.txt')
assert watch['seed']==42 and watch['time']==watch['high']==14785
record=watch['record']
assert record['seq']==1 and not any(record.get(k) for k in ('orders','reports','fixes','intercepts','escalations'))
shot,=record['shots']
assert (shot['asset'],shot['pir'],shot['t'],shot['availableAt'])==('LEGION-6','PIR-3',14785,14785)
assert not shot.get('finding') and not shot.get('bumped')
saved,=(run/'Saves').glob('*/Shelf.json')
meta=read(saved)
assert not meta['quick'] and 'N Mf 03' in meta['name']
assert read(saved.parent/'Watch.txt')['record']==record
photo=slot/'Frame-0001.png'
calibration=slot/'Frame-0001.png.view'
for path in (slot,saved.parent):
    assert {f.name for f in path.glob('Frame-*')}=={photo.name,calibration.name}
for path in (photo,calibration):
    assert path.read_bytes()==(saved.parent/path.name).read_bytes()
values=[float(t) for t in calibration.read_text().split()]
assert len(values)==6 and np.isfinite(values).all() and values[0]>0 and 0<values[2]<180

steps=range(1,19)
for ext in ('png','json'):
    assert set(run.glob('QA-*.'+ext))=={run/f'QA-{n:02}.{ext}' for n in steps}
scores=set()
errors=[]
with Image.open(photo) as source:
    assert source.size==size
    for n in steps:
        row=read(run/f'QA-{n:02}.json')
        assert (row['step'],row['slot'],row['t'],row['high'],row['rate'])==(n,slot_name,14785,14785,0)
        assert row['seq']==int(n>1)
        if n>1:
            scores.add(row['score'])
        reviewing=4<=n<=12 or n==15
        assert row['image']==reviewing
        assert row['note']==(n==11) and row['title']==(n==17)
        assert row['measure']==(n in (8,9)) and row['tone']==(n==10)
        if n==15:
            assert row['source']>=0
        with Image.open(run/f'QA-{n:02}.png') as image:
            assert image.size==size
            if reviewing:
                zoom=1.5 if n in (5,6) else 1
                pan=60 if n==6 else 0
                assert row['glass']==zoom
                assert abs((row['x']-.5)*width*zoom-pan)<.001
                assert abs((row['y']-.5)*height*zoom-pan)<.001
                errors.append(compare_photo(source,image,zoom,pan))
            elif n==1:
                # The shutter removes the player controls from the full PNG.
                bar=bounds(43,33,265,55)
                assert np.abs(signature(source,bar)-signature(image,bar)).mean()>10
                box=tuple(round(k*scale) for k in shutter_box())
                check_ready(np.asarray(image.crop(box).convert('RGB')))
                check_clean(np.asarray(source.crop(box).convert('RGB')))
assert len(scores)==1
with Image.open(run/'QA-05.png') as before, Image.open(run/'QA-06.png') as after:
    error=pan_error(before,after,60)
    stationary=pan_error(before,after,0)
    assert error<1 and stationary>3,(error,stationary)
print(f'{size}   18 checks, native note and title, unchanged exposure, max display error {max(errors):.2f}, '
      f'{round(60*scale)} px pan residual {error:.2f} versus unmoved {stationary:.2f}')
