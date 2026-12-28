"""Validate a -WatchTransitionQA Metal session, independent of the player save."""
import argparse
import json
from pathlib import Path
import re

import numpy as np
from PIL import Image
from feed_pixels import check_clean, check_ready, shutter_box, shutter_levels, warning_box, warning_clock, warning_red

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('run', type=Path)
parser.add_argument('--uhd', action='store_true')
args = parser.parse_args()
if not __debug__:
    raise SystemExit('Assertions must be enabled')
run = args.run
size = (3840, 2160) if args.uhd else (1600, 900)
scale = size[0] / 1600


def pixels(source, box=None):
    with Image.open(source if isinstance(source, Path) else run / f'QA-{source:02}.png') as image:
        assert image.size == size, (source, image.size)
        if box:
            image = image.crop(tuple(round(c*scale) for c in box))
        return np.asarray(image.convert('RGB'), dtype=np.int16)


def read(path):
    return json.loads(path.read_text(encoding='utf-8-sig'))


assert not (run / 'Failure.txt').exists()
assert set(run.glob('QA-*.png')) == {run / f'QA-{n:02}.png' for n in range(1,46)}
for n in range(1,46):
    a = pixels(n, (180,130,1420,720))
    assert a.mean(axis=2).std() > 1, f'No visible content in frame {n}'
rows = {n:read(run / f'QA-{n:02}.json') for n in range(26,46)}
for n,r in rows.items():
    assert r['step'] == n and re.fullmatch(r'[A-Fa-f0-9]{32}',r['slot'])
    expected = 28 if 28 <= n <= 37 else 38 if 38 <= n <= 43 else 26
    assert r['slot'] == rows[expected]['slot'], n
    if 28 <= n <= 43:
        assert r['shots'] == r['reports'] == 0, n

# Regular QA filed and saved a report before time review. Check the rendered
# photo, its calibration and the decision log after changing slots twice.
current = run / (run / 'Current.txt').read_text().strip()
previous = run / (run / 'Previous.txt').read_text().strip()
orbital = run / rows[28]['slot']
loss = run / rows[38]['slot']
assert current.name == rows[26]['slot'] and previous.parent == run
assert len({current,previous,orbital,loss}) == 4
for folder in (current,previous,orbital,loss):
    watch,exercise = read(folder / 'Watch.txt'),read(folder / 'Exercise.json')
    assert exercise['seed'] == watch['seed'] == 42 and watch['id'] == exercise['id']
    record = watch['record']
    if folder in (orbital,loss):
        assert not record['shots'] and not record['reports'] and not list(folder.glob('Frame-*'))
    else:
        [shot] = record['shots']
        [report] = record['reports']
        assert (shot['asset'],shot['pir'],shot['t']) == ('LEGION-6','PIR-3',14785)
        assert report['cites'] == [shot['id']] and report['delivery']['status']=='delivered'
        assert len(shot['finding']['answers']) == 3
        assert (folder / 'Exercise.json').read_bytes() == (current / 'Exercise.json').read_bytes()
for name in ('Frame-0001.png','Frame-0001.png.view'):
    assert (current / name).read_bytes() == (previous / name).read_bytes()
assert read(current / 'Assessment.json')['score'] == 22
assert read(current / 'Watch.txt')['time'] == 86400
assert rows[26]['t']==14785
for n in (27,44,45):
    r = rows[n]
    assert r['score']==22 and r['shots']==r['reports']==1 and r['t']==86400
for box in ((0,0,1600,55),(0,840,1600,900)):
    strip = pixels(current / 'Frame-0001.png',box)
    assert strip.mean()>50 and strip.std()>3, 'HUD in saved frame'
check_clean(pixels(current/'Frame-0001.png',shutter_box()))
assert np.abs(pixels(17,(100,170,945,690))-pixels(44,(100,170,945,690))).mean()<8, 'Replayed photograph differs'

times = [14631.509,14669.509,14684.259,14684.509,14785,15001,15104.132,15104.133,15114.132,15135.132]
for n,t in enumerate(times,28):
    r = rows[n]
    assert r['asset']=='LEGION-6' and abs(r['t']-t)<1e-6
    assert r['live'] and r['capture']==(31<=n<=34)
    if n<=30 or n>=35:
        assert r['preview']['phase']==('approach' if n<=30 else 'idle' if n==37 else 'release')
        assert r['preview']['regional']==(n in (28,36,37))==(r['scene']=='GROUND_TRACK')
    else:
        assert not r['preview']
assert rows[37]['span']==40000 and 'opens' not in rows[37]['preview']
assert sum(abs(rows[36][k]-rows[37][k]) for k in ('lat','lon'))>.1
assert np.abs(pixels(36,(250,180,1350,720))-pixels(37,(250,180,1350,720))).mean()>1, 'Ground track stopped'
# The shutter changes between the last preview and first collection,
# then becomes unavailable immediately after the final inclusive pass.
shutter = shutter_box()
for a,b in ((30,31),(34,35)):
    assert np.abs(pixels(a,shutter)-pixels(b,shutter)).mean() > 1, (a,b,'shutter did not change')
for n in (31,34):
    check_ready(pixels(n,shutter))
for n in (30,35):
    core,_,_=shutter_levels(pixels(n,shutter))
    assert (core<170).mean()>.95,(n,'shutter active outside pass')

for n,remaining in enumerate((210,165,225,1),38):
    r = rows[n]
    event = r['intercept']
    assert r['live'] and r['lostAt']==-1
    assert event['patrol']=='QRA-LS' and event['asset']==r['asset']=='MQ9-3'
    assert event['lossAt']-r['t']==remaining and bool(event.get('choice'))==(n>=40)
    if n<40:
        check_ready(pixels(n,shutter))
for a,b,pending in [(38,39,True),(40,41,False)]:
    x,y=(warning_clock(pixels(i,warning_box(pending)),pending) for i in (a,b))
    assert (x!=y).sum() > (100 if pending else 20)*scale**2, (a,b,'countdown unchanged')
for n in (42,43):
    r=rows[n]
    assert not r['live'] and not r['capture'] and not r['intercept']
    assert r['state']=='lost' and r['asset']=='MQ9-3' and r['t']==r['lostAt']==15480
    assert np.count_nonzero(pixels(n,(610,534,990,636)).mean(axis=2)>138) > 400*scale**2
    assert not warning_red(pixels(n,(1467,753,1555,784))).any(), 'countdown after feed loss'
center=(526,527,1074,649)
assert np.abs(pixels(42,center)-pixels(43,center)).mean() < 1, 'Reloaded loss screen changed'
assert np.abs(pixels(37,center)-pixels(42,center)).mean() > 2, 'Loss looks like orbital ground track'
[call]=read(loss / 'Watch.txt')['record']['intercepts']
assert (call['t'],call['choice'],call['responded'],call['lossAt'])==(15210,'proceed',15255,15480)
print('Verified 45 frames, orbital shutter boundaries, both red countdowns, actual loss, reload and score 22.')
