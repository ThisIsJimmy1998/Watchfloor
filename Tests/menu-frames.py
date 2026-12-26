"""Validate the independent title-to-airfields menu test."""
from pathlib import Path
import sys

import numpy as np
from PIL import Image

run = Path(sys.argv[1])
assert set(run.iterdir()) == {run / f'Menu-{i:02d}.png' for i in range(1, 48)}, 'Unexpected files or missing frame'


def frame(i, region=(100, 125, 1500, 755)):
    with Image.open(run / f'Menu-{i:02d}.png') as source:
        assert source.size == (1600, 900), (i, source.size)
        return np.asarray(source.convert('L').crop(region), dtype=np.int16)


for i in range(1, 48):
    assert frame(i).std() > 2, f'No scene detail in {i}'
for a, b in [(1, 2), (2, 3), (3, 4), (4, 5), (5, 6), (6, 7), (7, 8), (8, 9),
             (9, 10), (10, 11), (11, 12), (12, 13), (13, 14), (14, 15), (15, 16),
             (17, 18), (18, 19), (19, 20), (20, 21), (21, 22), (25, 26), (26, 27),
             (28, 29), (29, 30), (30, 31), *((i, i+1) for i in range(31, 47))]:
    delta = np.abs(frame(a) - frame(b)).mean()
    assert delta > .75, f'No camera or page change between {a} and {b}'
for a, b in [(1, 29), (1, 31), (2, 6), (2, 9), (2, 30), (10, 19), (12, 14), (12, 16), (12, 18),
             (2, 32), (33, 39), (33, 43), (38, 44), (33, 45), (2, 46), (1, 47)]:
    assert np.abs(frame(a) - frame(b)).mean() < 8, f'Cannot restore {a} in {b}'
bar = (22, 827, 992, 881)
for a, b in [(22, 23), (24, 25), (27, 28)]:
    assert np.abs(frame(a, bar) - frame(b, bar)).mean() > 4, f'Controls failed to toggle in {b}'
assert np.abs(frame(23) - frame(24)).mean() < 8, 'An invisible Back button accepted a click'
print(f'Verified the title, nine airfield views, six coasts, controls, hidden overlays and both return paths in {run}.')
