"""Inspect the sensor controls and confirm a fresh watch logged no decisions."""
import argparse
import json
from pathlib import Path
import re

import numpy as np
from PIL import Image

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('run', type=Path)
parser.add_argument('--uhd', action='store_true')
args = parser.parse_args()
if not __debug__:
    raise SystemExit('Assertions must be enabled')
run = args.run
size = (3840,2160) if args.uhd else (1600,900)
scale = size[0]/1600


def read(file):
    return json.loads(file.read_text(encoding='utf-8-sig'))


def pixels(n, box):
    with Image.open(run/f'QA-{n:02}.png') as frame:
        assert frame.size == size
        crop = tuple(round(c*scale) for c in box)
        return np.asarray(frame.crop(crop).convert('RGB'), dtype=np.int16)


def gold(n, box):
    r,g,b = np.moveaxis(pixels(n,box),2,0)
    return np.count_nonzero((r>150)&(r>g+24)&(g>b+22))/scale**2


def delta(a,b,box):
    return np.abs(pixels(a,box)-pixels(b,box)).mean()


assert not (run/'Failure.txt').exists()
assert set(run.glob('QA-*.png')) == {run/f'QA-{i:02}.png' for i in range(1,41)}
folder = (run/'Current.txt').read_text().strip()
assert re.fullmatch(r'[0-9A-Fa-f]{32}',folder)
slot = run/folder
assert set(run.glob('*/Watch.txt')) == {slot/'Watch.txt'}
before,after,world = read(run/'Before.txt'), read(slot/'Watch.txt'), read(slot/'Exercise.json')
assert before['id']==after['id']==world['id'] and before['seed']==after['seed']==world['seed']==42
assert before['time']==0 and after['time']==after['high']==51301
assert before['record']==after['record'] and after['record']['seq']==0
assert not any(after['record'].get(k) for k in ('orders','intercepts','shots','reports','fixes','escalations'))
assert not list(slot.glob('Frame-*'))
rows = {i:read(run/f'QA-{i:02}.json') for i in range(1,41)}
scores = {}
for i,r in rows.items():
    assert r['slot']==folder and r['step']==i
    expected = 3437 if i<=3 else 10719 if i==4 else 51301 if i>=39 else 14785
    assert r['t']==expected and r['score']==scores.setdefault(expected,r['score'])
    nav=27<=i<=31
    assert r['asset']==('ICEYE-X49' if i<=3 else 'PNEO-4' if i==4 else 'MQ9-3' if nav else 'LEGION-6')
    assert r['pir']==('PIR-2b' if i==21 else 'PIR-2' if 19<=i<=22 else 'PIR-3')
    assert r['capture']!=nav
    if i<=4:
        assert r['commercial'] and r['delay']==21600 and r['previewGsd']>r['gsd']
        assert r['mode']==('SAR' if i<=3 else 'EO')
    if 6<=i<=18:
        assert abs(r['span']-10000)<.1 and r['extent']==1400
    if 19<=i<=22:
        assert r['dazzle']>.5
    if i>=39:
        assert r['dark']
    # The open collector picker and clean view both suppress underlying
    # panels. Make sure invisible controls cannot consume the next click.
    top = pixels(i,(34,210,372,212))
    cyan = (top[:,:,1]>150)&(top[:,:,2]>120)&(top[:,:,1]-top[:,:,0]>50)
    if r['cursor'] or r['clean']:
        assert r['bottom']==0
    elif r['info']:
        assert r['bottom']>400 and cyan.mean()>.3, (i,'missing instrument panel')
    else:
        assert r['bottom']==203
    if r['cursor']:
        assert pixels(i,(414,100,1186,620)).std()>4
assert [rows[n]['cursor'] for n in (24,25,26,29,30,31)] == [
    'LEGION-6','MQ9-2','MQ9-3','MQ9-3','CAPELLA-14','LEGION-6']
assert rows[27]['bottom']==rows[28]['bottom']==436 and not rows[28]['guide']
assert rows[13]['info'] and not rows[14]['info']
assert rows[4]['bottom']>rows[5]['bottom'] and rows[39]['bottom']>rows[5]['bottom']
# Compare an actual 1.4 km outline at 10 km width with the hidden controls.
for box in [(684,387,692,513),(908,387,916,513),(688,383,912,391),(688,509,912,517)]:
    assert gold(6,box)>gold(8,box)+25, (box,'site frame not rendered')
assert gold(6,(1165,666,1567,734))>100
for box in [(530,90,537,789),(1063,90,1070,789),(400,296,1100,304),(400,596,1100,604)]:
    assert delta(6,7,box)>1, (box,'grid line missing')
panel = (34,210,372,465)
chooser = (414,100,1186,620)
for a,b,box in [(1,2,panel),(2,3,(1165,666,1567,734)),(7,8,panel),(8,9,panel),(9,10,chooser),
                (12,13,chooser),(13,14,panel),(14,15,panel),(15,16,(1165,666,1567,734)),
                (16,17,panel),(24,25,chooser),(25,26,chooser),(33,34,chooser),(36,37,panel),(39,40,panel)]:
    assert delta(a,b,box) > (.4 if (a,b) in [(24,25),(25,26)] else 2), (a,b,'no visible state change')
for a,b in [(10,11),(11,12),(10,24)]:
    # The same picker ignores I and B. The surrounding scenery may differ.
    assert delta(a,b,chooser)<1, (a,b,'collector menu changed unexpectedly')
print('Verified 40 frames, instrument readouts, frame and grid, keyboard and mouse selection, hidden controls, unchanged score at each time and an empty decision log after reload.')
