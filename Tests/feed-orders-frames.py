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
        ink((33,684,205,718))
        for k in range(5):
            x=40+88*k
            ink((x,729,x+73,765),10)
    if i in (8,9,10,15,16,18,19,21,23):
        assert row['panel'] and row['offer']==('PIR-2b' if i in (16,23) else 'PIR-1')
        ink((1127,98,1340,136))
        ink((1175,208,1408,241))
        ink((1129,253,1566,330),90)
        ink((1139,354,1550,384))
        if i in (18,19,21,23):
            ink((1420,144,1564,176))
print('Passed 24 frames with paused speed choice, collector switch, task-only hold, launch, stale cancel, retask and recall.')
