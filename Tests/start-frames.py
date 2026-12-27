"""Check the private start, completed review and same-world restart run."""
import argparse, json, re
from pathlib import Path
from PIL import Image
import numpy as np
if not __debug__:
    raise RuntimeError('Assertions must be enabled')
p=argparse.ArgumentParser(description=__doc__)
p.add_argument('run',type=Path)
m=p.add_mutually_exclusive_group()
for option in ('narrow','handheld','uhd'):
    m.add_argument('--'+option, action='store_true')
a=p.parse_args()
size=(1280,800) if a.handheld else (1440,900) if a.narrow else (3840,2160) if a.uhd else (1600,900)
s=size[1]/900
w=size[0]/s

def slot(pointer):
    name=(a.run/(pointer+'.txt')).read_text().strip()
    assert re.fullmatch('[0-9A-Fa-f]{32}',name)
    return a.run/name

def frame(n,x,y,width,height):
    with Image.open(a.run/f'QA-{n:02}.png') as image:
        assert image.size==size
        region=image.crop(tuple(round(v*s) for v in (x,y,x+width,y+height)))
        return np.asarray(region.convert('L'),dtype=np.float32)

assert not (a.run/'Failure.txt').exists()
assert len(list(a.run.glob('QA-*.png')))==8
now,prior=slot('Current'),slot('Previous')
assert now!=prior and set(a.run.glob('*/Watch.txt'))=={now/'Watch.txt',prior/'Watch.txt'}
assert (now/'Exercise.json').read_bytes()==(prior/'Exercise.json').read_bytes()
assert json.loads((now/'Exercise.json').read_text())['seed']==2147483646
for folder,t in ((prior,86400),(now,0)):
    record=json.loads((folder/'Watch.txt').read_text(encoding='utf-8-sig'))
    assert record['time']==record['high']==t and record['seed']==2147483646
    assert not list(folder.glob('Frame-*')) and record['record']['seq']==0
    assert not any(record['record'].get(k) for k in ('shots','orders','reports','intercepts','fixes'))
for n in range(1,9):
    assert frame(n,0,0,w,900).std()>8,n
assert (frame(1,w/2-300,801,600,37)>125).sum()/s**2>220,'invalid seed notice'
x=w/2-597
panels=[frame(n,x+468,340,702,365) for n in (4,5,6)]
assert (panels[1]>125).sum()/s**2>1300,'OPFOR detail'
assert np.mean(abs(panels[0]-panels[1]))>2,'log still open'
assert np.mean(abs(panels[1]-panels[2]))<1,'OPFOR results differ across return routes'
right=w-min(40,w*.0215)
rail=frame(7,right-350,132,350,575)
assert np.median(rail)<65 and np.mean(rail>135)>.012,'missing restart rail'
area=lambda n:frame(n,w/2-340,175,680,525)
assert np.mean(abs(area(7)-area(8)))>6,'PIR did not open'
print('Verified ten-digit title entry, both completed-watch routes and same-world restart at',size)
