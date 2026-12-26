"""Compare real Metal frames at mapped UTC times, including a rewind."""
from pathlib import Path
import json
import sys
import numpy as np
from PIL import Image

if not __debug__:
    raise RuntimeError('Assertions must be enabled')
run=Path(sys.argv[1])
size=(3840,2160) if '--uhd' in sys.argv else (1600,900)
assert not (run/'Failure.txt').exists()
assert len(list(run.glob('QA-*.png')))==43
rows={}
def frame(i):
    path=run/f'QA-{i:02}'
    meta=json.loads(path.with_suffix('.json').read_text(encoding='utf-8-sig'))
    assert meta['step']==i
    rows[i]=meta
    with Image.open(path.with_suffix('.png')) as im:
        assert im.size==size
        return np.asarray(im.convert('RGB').resize((800,450),Image.Resampling.LANCZOS),dtype=np.float32)
def delta(a,b):
    return np.abs(a-b).mean()
def land(a):
    return a[173:276,335:465]
def luma(a):
    return a @ [.2126,.7152,.0722]
def luminance(a):
    return luma(land(a)).mean()

frames={i:frame(i) for i in range(1,44)}
# Projected home slots for the initial watch. At Earth scale Bautista
# is one row lower to clear the southernmost aircraft parked at Basa.
# Look for the bright blue enamel of each airframe in its own box.
for i,points in ((1,[(671,371),(671,405),(671,439),(603,540),(1333,475)]),
                 (6,[(837,443),(837,471),(837,499),(826,536),(988,464)])):
    assert rows[i]['t']==0 and rows[i]['view']==int(i==6)
    with Image.open(run/f'QA-{i:02}.png') as im:
        chart=np.asarray(im.convert('RGB').resize((1600,900),Image.Resampling.BOX),dtype=np.int16)
    for px,py in points:
        red,green,blue=chart[py-9:py+10,px-11:px+12].transpose(2,0,1)
        bright=(green>164)&(blue>182)&(blue-red>42)&(blue-green>9)
        assert bright.sum()>20 and bright.any(axis=0).sum()>=11 and bright.any(axis=1).sum()>=7,(
            i,px,py,'aircraft displaced or hidden under a label',bright.sum())
assert all(rows[i]['view']==1 and not rows[i]['weather'] for i in range(7,24))
assert all(rows[i]['weather'] for i in range(25,44))
assert rows[26]['rate']==5 and rows[27]['rate']==5
assert [rows[i]['t'] for i in (11,12,13,14)]==[34200,34230,34260,34320]
day,night,sunrise=map(luminance,[frames[8],frames[17],frames[21]])
print(f'Regional luminance, midday {day:.2f}, night {night:.2f}, morning {sunrise:.2f}')
assert day>night+10 and sunrise>night+3
changes=[delta(frames[i],frames[i+1]) for i in (11,12,13)]
print('Dusk changes at intervals of 30, 30 and 60 exercise seconds',changes)
assert min(changes)>.001
assert delta(frames[12],frames[22])<.03, 'Lighting changed after rewind'
assert delta(frames[22],frames[23])<.001, 'Lighting changed on pause'
assert delta(frames[24],frames[25])>7, 'Missing weather'
assert delta(frames[26],frames[27])>1, 'Stationary fast-forward weather'
assert delta(frames[25],frames[29])>.1, 'No weather travel across 90 seconds'
assert delta(frames[29],frames[30])<.01, 'Weather shifted on pause'
# Most of the Earth preset is empty space. Measure changes inside the
# projected disc, with a margin for the limb. Reject star-only changes.
assert [rows[i]['t'] for i in range(31,44)]==list(range(0,86400,7200))+[86340]
assert all(rows[i]['view']==1 and not rows[i]['layers'] for i in range(31,44))
y,x=np.ogrid[:450,:800]
earth=np.hypot(x-399.5,y-224.5)<150
for i in range(31,43):
    motion=np.abs(frames[i][earth]-frames[i+1][earth])
    assert motion.mean()>1 and np.percentile(motion,95)>5,(i,'fixed globe',motion.mean())
    assert delta(frames[i][:,:200],frames[i+1][:,:200])<.01,(i,'moving sky')
assert min(np.std(luma(a)) for a in frames.values())>3
slot=run/(run/'Current.txt').read_text().strip()
data=json.loads((slot/'Watch.txt').read_text())
assert not any(data['record'].get(k) for k in ('orders','shots','reports','intercepts','fixes','escalations'))
print('Verified 43 frames, time-varying cloud cover, dawn, dusk, pause, rewind and no decisions.')
