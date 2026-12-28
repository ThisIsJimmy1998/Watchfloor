"""Verify every presented frame from shutter press through preview recovery.

Run after planning-frames.py, which separately checks the actual full
exposures for HUD contamination, camera metadata and release timing.
"""
import argparse
from pathlib import Path
import numpy as np
from PIL import Image
from feed_pixels import check_ready, shutter_box

if not __debug__:
    raise SystemExit('Assertions must be enabled')
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('run', type=Path)
parser.add_argument('--uhd', action='store_true')
args = parser.parse_args()
size = (3840,2160) if args.uhd else (1600,900)
run = args.run
assert not (run/'Failure.txt').exists()
assert not list(run.glob('Screen-*.png'))
assert len(list(run.glob('Hold-*'))) == 4
for n, prior, when in [(1,25,10720.),(2,35,14785.)]:
    rows = [r.split() for r in (run/f'Hold-{n:02}.txt').read_text().splitlines()]
    assert len(rows)>=4 and [int(r[0]) for r in rows]==list(range(1,len(rows)+1))
    assert [r[1] for r in rows]==['preview']+['hold']*(len(rows)-3)+['read','return']
    assert {float(r[3]) for r in rows}=={when}, (n, 'watch advanced')
    assert len({r[2] for r in rows})==1, (n,'exposure reached the display')
    assert int(rows[0][2],16)!=0
    with Image.open(run/f'Hold-{n:02}.png') as held, Image.open(run/f'QA-{prior:02}.png') as live:
        assert held.size==live.size==size
        frozen, before = [np.asarray(img.convert('RGB').resize((1600,900),Image.Resampling.BOX),dtype=float) for img in (held,live)]
    # Reject a frozen blank or a frozen site frame with no viewfinder.
    assert np.abs(frozen[87:804]-before[87:804]).mean()<5.,(n,'view changed at shutter')
    # The picture extends through both gradients. Probe the Map key and
    # Reset button here, where the instrument wells remain dark.
    for well in (frozen[35:86,45:130],frozen[811:845,837:871]):
        assert well.mean()<65 and (well[:,:,1]>145).sum()>20,(n,'missing controls')
    x,y,r,b=shutter_box()
    check_ready(before[y:b,x:r])
    assert np.abs(frozen[y:b,x:r]-before[y:b,x:r]).mean()>3.,(n,'button did not engage')
    r,g,b=np.moveaxis(frozen[820:836,752:768],-1,0)
    assert ((g>145)&(b>130)&(g>r+40)).sum()>120,(n,'shutter light')
    print(f'Exposure {n} at {when:.0f} s, {len(rows)} identical preview frames through readback and return, {size}.')
