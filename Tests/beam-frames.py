"""Compare emitted beam layers and workshop light in native Metal captures."""
import argparse
import json
from pathlib import Path
import re
import numpy as np
from PIL import Image

if not __debug__:
    raise RuntimeError('Python optimization disables the frame checks.')
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('run', type=Path)
parser.add_argument('--uhd', action='store_true')
args = parser.parse_args()
run = args.run
w, h = (3840, 2160) if args.uhd else (1600, 900)
assert sorted(run.glob('QA-*.png')) == [run / f'QA-{i:02}.png' for i in range(1, 18)]
slot = (run / 'Current.txt').read_text().strip()
assert re.fullmatch(r'[0-9a-fA-F]{32}', slot)
assert not (run / 'Failure.txt').exists() and not list((run / slot).glob('Frame-*'))
world = json.loads((run / slot / 'Exercise.json').read_text())
before = json.loads((run / 'Before.txt').read_text())
after = json.loads((run / slot / 'Watch.txt').read_text())
assert world['id'] == before['id'] == after['id']
assert world['seed'] == before['seed'] == after['seed'] == 42
assert before['time'] == before['high'] == 0
assert abs(after['time'] - 83318.932) < .00001 and after['high'] == after['time']
assert before['record'] == after['record'] and before['hold'] == after['hold']
assert not any(after['record'].get(k) for k in ('orders', 'shots', 'reports', 'fixes', 'escalations', 'intercepts'))


def frame(index):
    with Image.open(run / f'QA-{index:02}.png') as image:
        assert image.size == (w, h), (index, image.size)
        rgb = np.asarray(image)[:, :, :3]
    assert np.std(rgb[::12, ::12]) > 3, (index, 'empty frame')
    return rgb


def band(index):
    # Profile camera covers exactly 21 m horizontally. The original bright
    # core and sleeve are about 4.4 cm and 15 cm in radius at this distance.
    return frame(index)[h//2-r:h//2+r, int(.43*w):int(.77*w)].astype(np.int16)


def window(index):
    # Sample a pane away from the centre mullion, at identical framing.
    return np.median(frame(index)[h//2-r:h//2+r, w//2-r:w//2+r], axis=(0, 1))


r = round(.018*w)
cm = abs(np.arange(-r, r) + .5) * 2100 / w
for title, on, control in [('day', 3, 4), ('twilight', 11, 12)]:
    delta = band(on) - band(control)
    # The sleeve adds warm light. A solid sleeve would obscure the brighter
    # core, and an opaque tube would also lower the background's blue level.
    core = np.median(delta[cm <= 2.3], axis=(0, 1))
    sleeve = np.median(delta[(cm >= 7) & (cm <= 11)], axis=(0, 1))
    outside = np.median(delta[cm >= 24], axis=(0, 1))
    print(f'{title} RGB change at core {core}, sleeve {sleeve}, background {outside}')
    assert core[0] - outside[0] > 8, (title, 'missing core')
    assert core[1] - sleeve[1] > 3, (title, 'sleeve obscures core')
    assert sleeve[0] - outside[0] > 2, (title, 'missing sleeve')
    # Test the visible colour in the bright core. A warm, sunlit backdrop
    # clips red first, so the blue *change* alone may exceed the red change.
    lit = band(on)[cm <= 2.3]
    warmth = lit[:, :, 0] - lit[:, :, 2]
    assert sleeve[0] > sleeve[2] and np.median(warmth) > 20, (title, 'beam color')
    assert np.mean(warmth > 0) > .95, (title, 'cold core pixels')
day, dusk = window(5), window(13)
assert dusk[0] > day[0] + 4 and dusk[0] > dusk[2], (day, dusk, 'workshop lamp')
for index in (1, 2, 6, 7, 8, 9, 10, 14, 15, 16, 17):
    frame(index)
print(f'{run}   17 frames, 2 real pass windows, zero decisions or exposures')
