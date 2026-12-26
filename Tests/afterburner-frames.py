"""Check the original takeoff exhaust in the existing paired TrafficRun player views."""
import argparse
import json
from pathlib import Path

import numpy as np
from PIL import Image

if not __debug__:
    raise RuntimeError('Python optimization disables the frame checks.')
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('run', type=Path)
parser.add_argument('--uhd', action='store_true')
args = parser.parse_args()
w, h = (3840, 2160) if args.uhd else (1600, 900)
scale = w / 1600


def read(index):
    path = args.run / f'QA-{index:02}'
    with Image.open(path.with_suffix('.png')) as image:
        assert image.size == (w, h), (index, image.size)
        # The observer's view down the runway is unchanged in each pair.
        # Only this strip contains the fighters' aft sections.
        rgb = np.asarray(image)[round(.42*h):round(.61*h), :, :3].astype(np.int16)
    return json.loads(path.with_suffix('.json').read_text()), rgb


# Outlet offsets are relative to the existing test's 3 m projection anchor.
# Their scale is fixed by the player camera and the deterministic runway poses.
failed = []
for step, aircraft, offsets, high in [
    (1, 'F35', (187,), 44), (3, 'F22', (203, 273), 44),
    (9, 'F16', (188,), 49), (15, 'F35', (-190,), 44),
]:
    visible, shot = read(step)
    hidden, reference = read(step+1)
    assert visible['contacts'] == hidden['contacts'] and visible['t'] == hidden['t']
    assert visible['control'] == 0 and hidden['control'] == 1
    contact, = visible['contacts']
    row = contact['row']
    assert row['type'] == aircraft and row['phase'] == ('taxi-in' if step == 15 else 'roll')
    if step != 15:
        assert row['speed'] > 4
    # Reject sunlit metal and static scenery. A warm luminous core must be
    # present at each lip and extend aft, even in the flat twin-engine case.
    red, green, blue = shot.transpose(2, 0, 1)
    hot = (red > 155) & (red-blue > 22) & (red-reference[:, :, 0] > 34)
    y = round(h*contact['v'] + high*scale) - round(.42*h)

    def area(dx, radius=14):
        x = round(w*contact['u'] + dx*scale)
        half = round(radius*scale)
        return int(np.count_nonzero(hot[y-half:y+half, x-half:x+half]) / scale**2)

    counts = [area(o) for o in offsets]
    tail = area(offsets[-1] + (-56 if step == 15 else 55), 19)
    print(f"QA-{step:02} {aircraft} {row['phase']}   lips {counts}   plume {tail}")
    if step == 15:
        if max(*counts, tail) >= 35:
            failed.append((aircraft, 'unexpected taxi burn'))
    elif min(counts) < 80 or tail < 75:
        failed.append((aircraft, 'detached or absent afterburner'))
assert not failed, failed
