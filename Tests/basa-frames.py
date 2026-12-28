"""Revisit the three reported bearings, elevations and fields of view."""
from pathlib import Path
import argparse,json
import numpy as np
from PIL import Image

opts=argparse.ArgumentParser(description=__doc__)
opts.add_argument('run',type=Path)
opts.add_argument('--uhd',action='store_true')
args=opts.parse_args()
if not __debug__: raise RuntimeError("Run with assertions enabled")
assert not (args.run/'Failure.txt').exists()
assert len(list(args.run.glob('QA-*.png')))==6
for pair,(height,az,pitch) in enumerate([(179.4,0,-27.1),(256.3,102,-53.3),(341.5,31,-50.3)]):
    rows=[]
    frames=[]
    for clean in (False,True):
        p=args.run/f'QA-{pair*2+1+int(clean):02d}'
        row=json.loads(p.with_suffix('.json').read_text())
        assert row['field']==0 and row['clean']==clean and 0<row['time']-row['lift']<60
        assert abs(row['agl']-height)<.4 and abs(row['fov']-82.9)<.1
        assert abs((row['az']-az+180)%360-180)<.1 and abs(row['el']-pitch)<.1
        rows.append(row)
        with Image.open(p.with_suffix('.png')) as im:
            if args.uhd: assert im.size==(3840,2160)
            frames.append(np.asarray(im.convert('RGB').resize((800,450),Image.Resampling.BOX),dtype=np.int16))
    assert rows[0]['time']==rows[1]['time']
    diff=np.abs(frames[1]-frames[0])
    assert diff[0:55].mean()>8 and diff[155:290,230:570].mean()<6
    assert frames[1].std()>14
    if pair==1:
        # The road traverses the centre of the historic false water polygon.
        # Keep its line of sight dry at either aspect, retaining real pools.
        r,g,b=frames[1].transpose(2,0,1)
        blue=(b>r+2)&(g>r+4)
        assert blue[240:385,:].mean()>.012
        assert blue[280:305,350:490].mean()<.02
print('Verified paired HUD and clean EO frames on all three reported Basa sight lines.')
