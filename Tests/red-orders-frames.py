"""Check the end-of-watch tab, stages, estimates, last issued order and return to history."""
import argparse
import json
from pathlib import Path
import numpy as np
from PIL import Image

if not __debug__:
    raise RuntimeError('Assertions must be enabled')
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('run',type=Path)
mode=parser.add_mutually_exclusive_group()
mode.add_argument('--narrow',action='store_true')
mode.add_argument('--handheld',action='store_true')
mode.add_argument('--uhd',action='store_true')
args=parser.parse_args()
size=(1280,800) if args.handheld else (1440,900) if args.narrow else (3840,2160) if args.uhd else (1600,900)
scale=min(size[0]/1440,size[1]/900)
origin=size[0]/scale/2-597
def rect(image,x,y,w,h):
    return np.asarray(image.crop(tuple(round(v*scale) for v in
        (origin+x,y,origin+x+w,y+h))),dtype=np.int16)
def bright(block):
    return (block.mean(axis=2)>125).sum()/scale**2
def mint(block):
    r,g,b=np.moveaxis(block,-1,0)
    return ((g>155)&(b>130)&(g>r+38)).sum()/scale**2
expected={2:(0,0,4,'D1 0020Z','UMBRA-07'),3:(0,-1,4,'',''),4:(1,0,3,'D1 0749Z','CAPELLA-14'),
          5:(2,0,7,'D1 1234Z','CAPELLA-13'),6:(2,6,7,'D1 2241Z','ICEYE-X49')}
prior=None
for n in range(1,9):
    name='QA-%02d'%n
    d=json.loads((args.run/(name+'.json')).read_text(encoding='utf-8-sig'))
    if n==1:score=d['score']
    assert d['step']==n and d['high']==86400 and d['t']==(86399 if n==8 else 86400),d
    if n<8:assert d['score']==score,d
    assert d['tab']==(2 if n in expected else 1 if n==7 else 0),d
    with Image.open(args.run/(name+'.png')) as file:
        assert file.size==size,(name,file.size,size)
        frame=file.convert('RGB')
    if n in expected:
        assert tuple(d[key] for key in ('stage','move','count','issued','target'))==expected[n],d
        # No JSON-only success. Stage underline, selected row, order title,
        # rationale/effect and scrollable estimate must actually be painted.
        for i in range(3):
            assert bright(rect(frame,401*i+13,262,240,43))>165,(n,i,'stage title')
            accent=mint(rect(frame,401*i+8,311,376,5))
            assert (accent>380)==(i==d['stage']),(n,i,'active stage',accent)
        for i in range(d['count']):
            y=382+i*47
            assert bright(rect(frame,12,y+7,404,29))>100,(n,i,'order label')
            selected=mint(rect(frame,0,y+3,5,37))
            assert (selected>30)==(i==d['move']),(n,i,'order selection',selected)
        assert bright(rect(frame,472,343,698,41))>180,(n,'decision heading')
        if n==3:
            assert bright(rect(frame,471,394,675,296))>2600,(n,'estimate')
        else:
            assert bright(rect(frame,472,422,700,270))>1300,(n,'rationale')
            r,g,b=np.moveaxis(rect(frame,470,515,180,180),-1,0)
            assert ((r>162)&(r>b+35)&(r>g+12)).sum()/scale**2>10,(n,'effect')
    if n<8:
        assert bright(rect(frame,6,766,208,44))>80,(n,'export action')
        assert bright(rect(frame,250,766,205,44))>80,(n,'history action')
    detail=rect(frame,469,340,704,365)
    if prior is not None:
        assert np.mean(abs(detail-prior))>2.0,(n,'stale detail panel')
    prior=detail
print('Verified final-only OPFOR decisions, estimate, all stages and return to history at',size)
