"""Silent offscreen radio check, including small-window menu legibility."""
import argparse
import json
from pathlib import Path

import numpy as np
from PIL import Image

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('run', type=Path)
parser.add_argument('--hd', action='store_true')
args = parser.parse_args()
run = args.run
width, height = (1600,900) if args.hd else (960,540)
scale = width / 1600
slot = run / (run/'Current.txt').read_text().strip()
assert slot.parent == run and set(run.glob('*/Watch.txt')) == {slot/'Watch.txt'}
save = json.loads((slot/'Watch.txt').read_text())
assert save['seed'] == 42 and save['time'] == save['high'] == 270
assert not list(slot.glob('Frame-*')) and 'radio' not in json.dumps(save).lower()
for field in ('shots','reports','orders','intercepts'):
    assert not save['record'].get(field),field

def crop(a, x, y, w, h):
    return a[round(y*scale):round((y+h)*scale),round(x*scale):round((x+w)*scale)]

pictures = {}
for n in range(1,10):
    row = json.loads((run/f'QA-{n:02}.json').read_text())
    assert row['step']==n and row['slot']==slot.name and row['volume']==0
    assert row['t']==(0 if n<=3 else 21 if n==4 else 270)
    assert row['speed']==(0 if n==2 else 1) if n!=5 else row['speed']>=100
    assert row['captions']==(n!=8)
    count = 1 if n<=3 else 2 if n<=5 else 3
    assert row['queued']==count and row['bytes']==[103872,124608,94656][count-1],row
    with Image.open(run/f'QA-{n:02}.png') as im:
        assert im.size==(width,height)
        pixels = pictures[n] = np.asarray(im.convert('L'),dtype=np.int16)
    if n in (1,4,6):
        assert {1:'Monitor tower',4:'cleared for takeoff',6:'cleared to land'}[n] in row['line']
        text = crop(pixels,403,715,794,31)
        assert np.median(text)<65 and (text>155).sum()>140*scale**2,('caption',n)
    else:
        assert not row['line']

# Menu coordinates are virtual 1600 x 900 units. Check four audio buttons and
# all three shortcut rows. Clear horizontal bands separate each label.
for n in (7,8,9):
    menu = pictures[n]
    for region in [(550,592,240,30),(810,592,240,30),
                   (550,634,240,30),(810,634,240,30),
                   (547,672,506,21),(547,696,506,22),(547,726,506,22)]:
        text = crop(menu,*region)
        assert (text>135).sum()>60*scale**2,(n,region)
    for y in (585,628,669,694,722):
        assert crop(menu,548,y,504,2).max()<110,('overlap',n,y)
change = np.abs(pictures[7]-pictures[8])
assert (crop(change,805,590,248,36)>20).sum()>100*scale**2
assert crop(change,547,590,248,36).max()<5
assert np.array_equal(crop(pictures[7],547,590,506,36),crop(pictures[9],547,590,506,36))
print(f'Passed 9 frames at {width} x {height}, 3 silent PCM queues, pause and seek, menu toggles and empty watch record.')
