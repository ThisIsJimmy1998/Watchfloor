"""Verify cinematic, PNG still and independent layer toggles from the private map run.
Run on a completed Tests/map-render.sh or packaged map suite. This program never writes.
"""
import argparse
import json
from pathlib import Path
import numpy as np
from PIL import Image

parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('run',type=Path)
parser.add_argument('--characterize',action='store_true',help='Print differences in an earlier build without failing on overlays')
parser.add_argument('--uhd',action='store_true',help='Require the 4K version of this run')
args=parser.parse_args()
run=args.run
if not __debug__:raise RuntimeError('Enable assertions')
def get(path):return json.loads(path.read_text(encoding='utf-8-sig'))
slot=run/(run/'Current.txt').read_text().strip()
assert slot.parent==run and not (run/'Failure.txt').exists()
before,after=get(run/'Before.txt'),get(slot/'Watch.txt')
assert before['record']==after['record'] and after['seed']==42
assert not after['record']['shots'] and not after['record']['reports']
assert not list(run.rglob('Frame-*.png')) and not list(run.rglob('Screen-*.png'))

def meta(i):return get(run/f'QA-{i:02}.json')
def read(i):
    with Image.open(run/f'QA-{i:02}.png') as im:
        assert im.size in ((1600,900),(3840,2160))
        if args.uhd:assert im.size==(3840,2160)
        return np.asarray(im.convert('RGB'),dtype=np.uint8)

def sample(frame,x0,y0,x1,y1):
    k=frame.shape[0]/900
    return frame[round(k*y0):round(k*y1),round(k*x0):round(k*x1)].astype('i2')
def cyan(frame,*rect):
    r,g,b=sample(frame,*rect).transpose(2,0,1)
    return float(((g>142)&(b>161)&(b-r>36)).sum()/(frame.shape[0]/900)**2)
def amber(frame,*rect):
    r,g,b=sample(frame,*rect).transpose(2,0,1)
    return float(((r>144)&(g>116)&(b<155)&(r-b>58)).sum()/(frame.shape[0]/900)**2)

failures=[]
def require(test,name,measure):
    print('OK' if test else 'DELTA',name,measure)
    if not test:failures.append(name)
assert len(list(run.glob('QA-*.png')))==len(list(run.glob('QA-*.json')))==42
a,b=meta(21),meta(29)
for d in (a,b):
    assert (d['view'],d['t'],d['layers'],d['range'],d['whole'])==(1,15210,127,382,True)
assert a['hidden'] and not a['export'] and not b['hidden'] and b['export']
# Step 21 enters H. Escape returns to the same Earth preset at 22.
# Step 29 exercises the Save view button and the same Snapshot render
# branch as P, with the PNG destination restricted to isolated QA.
regular,hidden,still=map(read,(20,21,29))
assert regular.shape==hidden.shape==still.shape
for i in (20,21,22,28,29,30):
    image=read(i)
    ui=sample(image,0,0,1600,60)
    text=float((ui.max(axis=2)>140).sum()/(image.shape[0]/900)**2)
    row=meta(i)
    assert row['hidden']==(i==21) and row['export']==(i==29) and row['layers']==127
    require(text<20 if i in (21,29) else text>220,f'{i} header',round(text,1))
    if i==22:
        assert row['view']==1 and row['t']==15210
        for rect in ((740,100,899,137),(500,280,520,308),(1015,77,1570,121),(0,790,1600,900)):
            delta=abs(sample(image,*rect)-sample(regular,*rect)).mean()
            require(delta<.15,f'{i} restored control or track {rect}',round(float(delta),4))
del image
# The two satellites above the limb at this instant have bright cores
# against clear sky. These positions are shared by all 16:9 map runs.
for i,image in ((20,regular),(21,hidden),(29,still)):
    dots=[cyan(image,x-8,y-6,x+8,y+6) for x,y in ((851,111),(511,295))]
    require(min(dots)>10 if i==20 else max(dots)<1,f'{i} satellite centres',dots)
# The cyan route above Earth must disappear in both clean views. The
# nearest rasterized atmospheric halo ends below this test rectangle.
for i,image in ((21,hidden),(29,still)):
    r,g,b=sample(image,740,109,880,123).transpose(2,0,1)
    length=((g>25)&(b-r>16)).any(axis=0).mean()
    require(length<.05,f'{i} visible path fraction',round(float(length),3))
# A 3D site belongs to the ordinary PNG. Check the real SAM ring region
# around Hainan, with the weather field, camera and watch time held fixed.
patch=(736,395,802,485)
for i,image in ((21,hidden),(29,still)):
    r,g,b=sample(image,*patch).transpose(2,0,1)
    reds=((r-g>40)&(r-b>33)&(r>83)).sum()/(image.shape[0]/900)**2
    require(reds<40 if i==21 else reds>100,f'{i} red air defence radii',round(float(reds),1))
R,G,B=(sample(still,*patch)-sample(hidden,*patch)).transpose(2,0,1)
added=((R>24)&(R-G>23)&(R-B>23)).sum()/(still.shape[0]/900)**2
require(added>70,'29 site radius present only on regular PNG',round(float(added),1))
# Main clouds survive both modes. Eliminate blank or unrelated frames.
clouds=sample(hidden,810,164,910,282)
assert clouds.std()>22
assert abs(sample(still,895,164,947,258)-sample(hidden,895,164,947,258)).mean()<1
del regular,hidden,still,image
for i,mask in ((38,84),(39,68),(40,4)):
    row=meta(i)
    assert row['t']==14630 and row['view']==2 and row['layers']==mask
    image=read(i)
    path=cyan(image,1080,184,1120,220)
    require(path>12 if i==38 else path<4,f'{i} LEGION orbit line',round(path,1))
    # ICEYE-X49 is beside the left view rail. It is not selected.
    core=cyan(image,96,353,111,364)
    require(core>10,f'{i} ICEYE-X49 pin',round(core,1))
    name=cyan(image,122,351,202,365)
    require(name>15 if i<40 else name<5,f'{i} ICEYE-X49 name',round(name,1))
    task=amber(image,603,543,746,557)
    require(task>30,f'{i} PIR-3 cue',round(task,1))
    legend=cyan(image,1050,418,1120,434)
    require(legend>15 if i<40 else legend<4,f'{i} optional MQ-4C tag',round(legend,1))
# All seven layers return together without a further seek.
assert meta(33)['t']==meta(42)['t']==14630 and meta(33)['layers']==meta(42)['layers']==127
a,b=read(33),read(42)
delta=np.mean([abs(a[i:i+64].astype('i2')-b[i:i+64]).mean() for i in range(0,len(a),64)])
require(delta<.5,'42 all restored layers',round(float(delta),4))
print('Visibility deltas',len(failures))
if failures and not args.characterize:raise SystemExit(', '.join(failures))
