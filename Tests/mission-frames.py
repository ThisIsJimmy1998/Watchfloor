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
parser.add_argument('--retina',action='store_true')
args=parser.parse_args()
run=args.run
size=(3840,2160) if args.uhd else (3456,2168) if args.retina else (1600,900)
scale=min(size[0]/1440,size[1]/900)
W,H=size[0]/scale,size[1]/scale
span=min(W-80,1496)
left=(W-span)/2
top=(H-900)/2+116
photo=span-366
base=top+630
side=left+photo+14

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

# Match the three displayed video panels independently to the three sources.
# Exclude the lower thirds, microphone icons, mouth and any active captions.
def feed(image):
    w,h=image.size
    return signature(image.crop((.10*w,.13*h,.90*w,.55*h)))

def refs(aspect):
    faces=[]
    for i in range(3):
        with Image.open(art/f'{i}.png') as source:
            w,h=source.size
            assert w>=1200 and h>=675
            x=max(0,(w-h*aspect)/2)
            y=max(0,(h-w/aspect)/2)
            faces.append(feed(source.crop((x,y,w-x,h-y))))
    return faces

def match(image,faces,expected):
    face=feed(image)
    matches=[correlation(face,a) for a in faces]
    assert matches[expected]>.90 and np.argmax(matches)==expected,(expected,matches)
    return round(matches[expected],4)

art=Path(__file__).resolve().parents[1]/'Content/Art/Call'
script=read(art/'script.json')
assert len(script)==3 and len({clip['name'] for clip in script})==3
for idx,clip in enumerate(script):
    source=np.fromfile(art/f'{idx}.pcm',dtype='<i2')
    assert abs(len(source)/24-clip['duration'])<20 and np.max(np.abs(source))>1000
    assert len(clip['times'])==len(clip['line']) and clip['times']==sorted(clip['times'])
    assert 0<=clip['times'][0]<clip['times'][-1]<clip['duration']
lead=refs(photo/630)
guests=refs(352/198)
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
    assert meta['voice']==index and (meta['queued']>0)==(index>=0)
    assert meta['fresh']==(i<=3) and meta['rail']==(4<=i<=6)
    assert meta['longitude']<124.9 if i==7 else abs(meta['longitude']-125)<.001
    with Image.open(run/f'QA-{i:02d}.png') as frame:
        assert frame.size==size
        if index>=0:
            assert meta['font']==24 and meta['lines']>=2
            assert meta['speaking'] and 0<meta['age']<meta['end']
            clip=script[index]
            assert meta['end']==round(clip['duration']) and meta['chars']==len(clip['line'])
            assert 8<meta['shown']<meta['chars']
            assert meta['shown']==sum(t<=meta['age'] for t in clip['times'])
            assert meta['queued']<=((art/f'{index}.pcm').stat().st_size-meta['end']*48*.2)
            primary=match(area(frame,left,top,left+photo,base),lead,index)
            remote=[]
            for slot_number,person in enumerate(j for j in range(3) if j!=index):
                row=top+212*slot_number
                remote.append(match(area(frame,side,row,side+352,row+198),guests,person))
            words=luminance(area(frame,left+29,base-85,left+photo-30,base-20))
            assert np.mean(words>170)>.012,('briefing words',i)
            priorities=luminance(area(frame,side+10,top+465,side+342,base))
            for row in np.array_split(priorities,3):
                assert np.mean(row>125)>.012,('opening PIR, priority and LTIOV',i)
            print('Briefer',index+1,'camera correlations',primary,*remote)
        elif i in (4,6):
            right=W-min(40,W*.0215)
            panel=luminance(area(frame,right-350,132,right,707))
            assert np.mean(panel>135)>.012 and np.median(panel)<65,('PIR rail',i)
print('Mission handover, live PIR rail, manual replay, pan and resume passed',size)
