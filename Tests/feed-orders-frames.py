"""Validate private seed-42 feed orders, speed, pane placement and saves."""
from pathlib import Path
import argparse
import json

from PIL import Image
import numpy as np

parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('run',type=Path)
parser.add_argument('--uhd',action='store_true')
args=parser.parse_args()
run=args.run
size=(3840,2160) if args.uhd else (1600,900)
read=lambda f:json.loads(f.read_text(encoding='utf-8-sig'))
slot=run/(run/'Current.txt').read_text().strip()
assert slot.parent==run and set(run.glob('*/Watch.txt'))=={slot/'Watch.txt'}
assert not list(run.rglob('Frame-*')) and not list(run.rglob('Screen-*.png'))
watch=read(slot/'Watch.txt')
assert watch['time']==watch['high']==14580 and watch['seed']==42
log=watch['record']
assert not log['reports'] and not log['shots'] and not log.get('intercepts')
first,second,retask,recall=log['orders']
assert [(o['t'],o['asset'],o.get('pir')) for o in log['orders']]==[
    (0,'MQ9-1','PIR-1'),(1,'MQ9-2','PIR-2b'),(14500,'MQ9-2','PIR-1'),(14580,'MQ9-2',None)]
assert all(x['profile']=='close' for x in [first,second,retask])
assert first['search'] is False and 'search' not in second and 'search' not in retask and recall['rtb']
assert {p.name for p in run.glob('QA-*.png')}=={f'QA-{i:02}.png' for i in range(1,25)}
for i in range(1,25):
    row=read(run/f'QA-{i:02}.json')
    assert row['step']==i and row['slot']==slot.name
    assert row['orders']==(0 if i<3 else 1 if i<17 else 2 if i<22 else 3 if i<24 else 4)
    assert row['asset']==('MQ9-1' if i<14 else 'MQ9-2')
    assert row['cue']==('PIR-1' if i<21 else 'PIR-2b')
    assert row['speed']==(1 if i<7 else 10)
    if i==18: assert row['recall']=='cancel'
    if i in (19,21,23): assert row['recall']=='return'
    with Image.open(run/f'QA-{i:02}.png') as img:
        assert img.size==size
        luma=np.asarray(img.convert('L').resize((1600,900)))
    def ink(box,n=25):
        x,y,r,b=box
        assert (luma[y:b,x:r]>136).sum()>n,(i,box)
    if i in (5,6):
        x0,y0=1600-509,98
        ink((x0+13,y0+10,x0+185,y0+44))
        for k in range(5):
            x=x0+20+88*k
            ink((x,y0+55,x+73,y0+91),10)
    if i in (8,9,10,15,16,18,19,21,23):
        assert row['panel'] and row['offer']==('PIR-2b' if i in (16,23) else 'PIR-1')
        x,y,step,route=(round(row[k]) for k in ('x','y','stride','route'))
        n=row['rows']
        assert row['issued']==(3 if i<21 else 4)
        assert n==row['issued']+1 and x>800 and step>=42 and route+192<=880
        ink((x+14,y+10,x+140,y+44))
        ink((x+10,y+57,x+153,y+99))
        ink((x+25,y+103,x+665,y+128))
        for pos in range(n):
            mid=y+130+round((pos+.5)*step)
            ink((x+73,mid-18,x+320,mid+18),70)
            ink((x+352,mid-18,x+428,mid+18))
            ink((x+441,mid-18,x+580,mid+18),20)
        ink((x+14,route-86,x+670,route-58),65)
        ink((x+14,route,x+660,route+36),65)
        if i in (15,16,21):
            ink((x+35,route+146,x+110,route+177),300)
        if i in (18,19,21,23):
            ink((1420,y+61,1563,y+95))
print('Passed 24 frames with paused speed choice, collector switch, task-only hold, launch, stale cancel, retask and recall.')
