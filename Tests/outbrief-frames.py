"""Inspect a -WatchPlanningQA -WatchOutbriefQA run given the PlanRun/<id> directory."""
import argparse
from datetime import datetime, timedelta
import json
from pathlib import Path
import numpy as np
from PIL import Image

if not __debug__:
    raise RuntimeError('Assertions must be enabled')
p = argparse.ArgumentParser(description=__doc__)
p.add_argument('run', type=Path)
run = p.parse_args().run
assert not (run/'Failure.txt').exists()
read = lambda name: json.loads(name.read_text(encoding='utf-8-sig'))
slot = run/(run/'Current.txt').read_text().strip()
fixture = run.parent.parent/'Fixture'
saved = read(slot/'Watch.txt')
assert saved['time'] == saved['high'] == 86400  # Review watch followed by a final +1 minute step.
assert saved['record'] == read(fixture/'Watch.txt')['record']
world = read(slot/'Exercise.json')
date = datetime.fromisoformat(world['epoch'].replace('Z','+00:00')) + timedelta(days=1)
result = read(slot/'Assessment.json')
expected = read(fixture/'Check.json')
for field in ['score','band','collection','tradecraft','delivery','captures','aircraft','components']:
    assert result[field] == expected[field], field
rows = result['requirements']
count = len(rows)
assert count == (8 if saved['heavy'] else 6)
assert sum(result['delivery'].values()) == count
assert len(list(run.glob('QA-*.png'))) == count + 22
assert result['score'] == round(result['tradecraft'] + result['collection'] + .00001)
for row, ref in zip(rows,expected['requirements']):
    for k in ['status','timeliness','delivery','corroborated']:
        assert row[k] == ref[k], (row['pir']['id'], k)
for pattern in ['Debrief*.txt','Assessment*.json','Watchfloor-outbrief-*.html']:
    first, second = slot.glob(pattern)
    if pattern.endswith('json'):
        assert read(first) == read(second)
    else:
        assert first.read_bytes() == second.read_bytes()
text = (slot/'Debrief.txt').read_text()
html = next(slot.glob('Watchfloor-outbrief-*.html')).read_text()
assert date.strftime('%Y-%m-%d   %H%MZ') in text
assert date.date().isoformat() in html
assert html.count('class="ob-tip"') == 9
assert all(r['pir']['id'] in text and r['pir']['id'] in html for r in rows)

def frame(i):
    with Image.open(run/f'QA-{i:02d}.png') as pic:
        return np.asarray(pic.convert('RGB'),dtype=np.int16)

def region(image,x,y,w,h):
    height,width = image.shape[:2]
    scale = min(width/1440, height/900)
    left = width/2 - 670*scale
    return image[round(y*scale):round((y+h)*scale),round(left+x*scale):round(left+(x+w)*scale)]

summary = frame(1)
assert region(summary,134,258,262,250).std() > 35
assert region(summary,568,184,760,450).std() > 30
for n in range(9):
    panel = frame(n+2)
    strip = region(panel,570,236+39*n+(57 if n>=5 else 0),3,22)
    assert strip[:,:,1].mean() > 150, n
    assert region(panel,585,662,738,120).std() > 30, n
for n in range(count):
    if (slot/'Frame-0001.png').exists() and n == count-1:
        break
    review = frame(n+11)
    strip = region(review,0,232+n*min(86,576/count),3,34)
    assert strip[:,:,1].mean() > 150, n
    assert region(review,402,338,462,391).std() > 27
if (slot/'Frame-0001.png').exists():
    assert (slot/'Frame-0001.png').read_bytes() == (fixture/'Frame-0001.png').read_bytes()
    assert region(frame(count+11),100,104,1140,682).std() > 28
for n in (13,14,15):
    assert region(frame(count+n),378,319,414,414).std() > 10
assert region(frame(count+16),16,260,1306,192).std() > 12
print('Verified',count,'requirements, nine criteria, OPFOR stages, timeline, two exports, original record and score',result['score'])
