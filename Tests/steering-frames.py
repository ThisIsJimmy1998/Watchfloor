"""Check native aim changes and actual pixels from a paused orbital and airfield feed."""
import argparse
import json
from pathlib import Path
import re

import numpy as np
from PIL import Image
from steering_optics import verify_angle

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('run', type=Path)
sizes = parser.add_mutually_exclusive_group()
sizes.add_argument('--uhd', action='store_true')
sizes.add_argument('--ultrawide', action='store_true')
sizes.add_argument('--narrow', action='store_true')
args = parser.parse_args()
if not __debug__:
    raise SystemExit('Assertions must be enabled')
run = args.run
size = ((3840, 2160) if args.uhd else (3440, 1440) if args.ultrawide else
        (1440, 900) if args.narrow else (1600, 900))
assert not (run/'Failure.txt').exists()
assert set(run.glob('QA-*.png')) == {run/f'QA-{n:02}.png' for n in range(1, 17)}
slot = (run/'Current.txt').read_text().strip()
assert re.fullmatch(r'[0-9A-Fa-f]{32}', slot)
saved = json.loads((run/slot/'Watch.txt').read_text(encoding='utf-8-sig'))
assert saved['time']==saved['high']==14785 and saved['seed']==42
assert saved['record']['seq']==0 and not list((run/slot).glob('Frame-*'))
rows = {n:json.loads((run/f'QA-{n:02}.json').read_text(encoding='utf-8-sig')) for n in range(1, 17)}
frames = {}
for n,r in rows.items():
    assert r['time']==14785 and r['step']==n and r['score']==rows[1]['score']
    assert r['asset']==('LEGION-6' if n<=10 else 'MQ9-3')
    assert r['lock']==(n in (1,8,9,10,11,16)), (n,r)
    with Image.open(run/f'QA-{n:02}.png') as source:
        assert source.size==size
        frame = source.convert('L').resize((800,450), Image.Resampling.BOX)
        frames[n] = np.asarray(frame, dtype=np.int16)[120:340,200:600]
    if n<=10:
        wide = 3<=n<=7 or n==9
        expected = rows[1]['span'] * (1.25 if wide else 1.)
        assert abs(expected-r['span'])<.05, (n,r)
        # Projected shift at u=0.15 v=0.06. The locked wheel stays centred.
        dx = -.15 * .2 if 3<=n<=7 else 0.
        dz = -.06 * .2 if 3<=n<=7 else 0.
        if n==4:
            dx += .18
        if n in (6,7):
            dx += .06
        if n==7:
            dz -= .06 * r['aspect']
        assert abs(dx*expected-r['x'])<.05 and abs(dz*expected-r['z'])<.05, (n,r,dx,dz)
    else:
        base = rows[11]
        yaw = (r['az']-base['az']+180)%360-180
        assert abs(yaw+(.24*base['fov'] if n==14 else 0))<.002, (n,r)
        assert abs(r['el']-base['el']+(.18*base['fov'] if n==12 else 0))<.002, (n,r)
for a,b,c in ((1,3,8),(1,9,10),(3,4,5),(11,12,13),(11,14,15)):
    change = np.abs(frames[a]-frames[b]).mean()
    restore = np.abs(frames[a]-frames[c]).mean()
    assert change>2 and restore<change*.65, (a,b,c,change,restore)
    print(f'{a} to {b} change {change:.2f}, restored {c} residual {restore:.2f}')
verify_angle(run, rows)
print('16 steering frames verified with unchanged watch at', size)
