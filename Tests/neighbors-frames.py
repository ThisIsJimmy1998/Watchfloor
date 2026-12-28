"""Validate direct vs steered Scarborough and Yulin camera frames."""
import argparse
import json
from pathlib import Path
import numpy as np
from PIL import Image

if not __debug__:
    raise RuntimeError('Run with assertions enabled.')
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('run', type=Path)
parser.add_argument('--uhd', action='store_true')
parser.add_argument('--retina', action='store_true')
args = parser.parse_args()
size = (3840,2160) if args.uhd else (3456,2168) if args.retina else (1600,900)
assert len(list(args.run.glob('QA-*.png'))) == 8 and not (args.run/'Failure.txt').exists()


def read(n):
    stem = args.run/f'QA-{n:02d}'
    with Image.open(stem.with_suffix('.png')) as frame:
        assert frame.size == size
        image = np.array(frame.convert('L').resize((400,225)), float)
    return json.loads(stem.with_suffix('.json').read_text()), image


for step in (1,3,5,7):
    a, eye = read(step)
    b, direct = read(step+1)
    reef = step <= 3
    assert (a['key'], b['key']) == (('MILITIA','DREDGE') if reef else ('AMPHIB','SUBS'))
    assert a['mode'] == b['mode'] == ('EO' if step == 1 else 'SAR')
    assert a['seed'] == b['seed'] == (218 if reef else 15)
    assert a['t'] == b['t'] == (30180 if reef else 30660)
    for key in ('width', 'bearing', 'pitch'):
        assert abs(a[key]-b[key]) < .01, (step, key)
    assert -89.91 <= a['pitch'] <= -1.99, step
    other, = [v for v in a['neighbors'] if v['pir'] == b['pir']]
    assert [v['kind'] for v in other['objects']] == [v['kind'] for v in b['objects']]
    # Local north differs slightly between tangent planes at this separation.
    for axis, delta in [('x','dx'), ('z','dz')]:
        assert abs(a['pan'+axis.upper()]-other[delta]-b['pan'+axis.upper()]) < (6 if step == 7 else .01)
    corr = np.corrcoef(eye.ravel(), direct.ravel())[0,1]
    error = np.abs(eye-direct).mean()
    assert min(eye.std(),direct.std()) > 3 and corr > .90 and error < 6, (step, corr, error)
    print(f'{step} {a["key"]} to {b["key"]} at {a["width"]:.0f} m, correlation {corr:.3f}, error {error:.2f}')
