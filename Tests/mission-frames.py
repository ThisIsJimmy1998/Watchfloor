"""Verify the native 3-channel intro, handover, replay, pan and first PIR."""
import argparse
import json
from pathlib import Path
import re
import numpy as np
from PIL import Image

if not __debug__:
    raise RuntimeError('Assertions must be enabled')
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('run',type=Path)
parser.add_argument('--uhd',action='store_true')
args=parser.parse_args()
run=args.run
size=(3840,2160) if args.uhd else (1600,900)
scale=size[1]/900
W,H=size[0]/scale,900
span=min(W-112,1512)
left=(W-span)/2
top=(H-830)/2+70
photo=min(.36*span,526)
base=top+636

def read(p):
    return json.loads(p.read_text(encoding='utf-8-sig'))

def area(im,l,t,r,b):
    return im.crop(tuple(round(p*scale) for p in (l,t,r,b)))

def luminance(image):
    return np.asarray(image.convert('L'),dtype=np.float32)

def signature(image):
    return luminance(image.resize((64,60),Image.Resampling.BOX)).reshape(-1)

def correlation(a,b):
    return float(np.corrcoef(a,b)[0,1])

# Exclude edge gradients and channel graphics. Compare each displayed
# face to all three distinct atlas crops, so a wrong column cannot pass.
def reference(atlas,index):
    vheight=508*636/photo
    first=(1024-vheight)*.37
    x=index*512+2
    return signature(atlas.crop((x+508*.1,first+vheight*.2,x+508*.9,first+vheight*.7)))

atlas=Path(__file__).resolve().parents[1]/'Content/Art/cast.png'
with Image.open(atlas) as source:
    assert source.size==(1536,1024)
    faces=[reference(source,i) for i in range(3)]
assert not (run/'Failure.txt').exists()
assert len(list(run.glob('QA-*.png')))==7
assert len(list(run.glob('QA-*.json')))==7
slot_name=(run/'Current.txt').read_text().strip()
assert re.fullmatch('[a-fA-F0-9]{32}',slot_name)
slot=run/slot_name
assert list(run.glob('*/Watch.txt'))==[slot/'Watch.txt']
assert not list((run/'Saves').glob('*/Shelf.json'))
assert not list(slot.glob('Frame-*'))
saved=read(slot/'Watch.txt')
assert saved['seed']==42 and saved['time']==saved['high']==0
record=saved['record']
assert record['seq']==0 and not any(record.get(k) for k in ['shots','orders','reports','fixes','intercepts','escalations'])
for i,index in enumerate([0,1,2,-1,0,-1,-1],1):
    meta=read(run/f'QA-{i:02d}.json')
    assert meta['step']==i and meta['index']==index
    assert meta['time']==meta['high']==0 and meta['rate']==int(i<=3)
    assert meta['portrait']==meta['active']==(index>=0)
    assert meta['fresh']==(i<=3) and meta['rail']==(4<=i<=6)
    assert meta['longitude']<124.9 if i==7 else abs(meta['longitude']-125)<.001
    with Image.open(run/f'QA-{i:02d}.png') as frame:
        assert frame.size==size
        if index>=0:
            assert 1<=meta['lines'] and meta['lines']*meta['font']*1.4<=250
            face=signature(area(frame,left+photo*.1,top+636*.2,left+photo*.9,top+636*.7))
            matches=[correlation(face,a) for a in faces]
            assert matches[index]>.90 and np.argmax(matches)==index,(i,matches)
            words=luminance(area(frame,left+photo+54,top+171,W-left-54,top+421))
            assert np.mean(words>125)>.022,('briefing words',i)
            print('Speaker',index+1,'portrait correlation',round(matches[index],4))
        elif i in (4,6):
            right=W-min(40,W*.0215)
            panel=luminance(area(frame,right-350,132,right,707))
            assert np.mean(panel>135)>.012 and np.median(panel)<65,('PIR rail',i)
print('Mission handover, live PIR rail, manual replay, pan and resume passed',size)
