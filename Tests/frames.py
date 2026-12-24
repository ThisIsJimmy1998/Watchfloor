"""Optional pixel-level assertions for an editor or unpacked game QA session."""
import argparse
from pathlib import Path

import numpy as np
from PIL import Image

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('run', type=Path, nargs='?', default=Path('Saved/QA/Run'))
args = parser.parse_args()
slot = args.run / (args.run / 'Current.txt').read_text().strip()


def load(path):
    with Image.open(path) as source:
        assert source.size == (1600, 900), (path, source.size)
        return np.array(source.convert('RGB'))


def view(n):
    return load(args.run / f'QA-{n:02d}.png')[80:800, 40:1560]


def chroma(frame):
    return np.ptp(frame, axis=2).mean()


for frame in range(1, 25):
    img = view(frame)
    assert img.std() > 2, f'Blank frame {frame}'
    if frame in (4, 5, 6, 8, 9, 12, 13, 14, 15, 17, 18, 21, 23):
        middle = img[100:-100, 100:-100]
        assert middle.std() > 2, f'No scene detail in {frame}'

# The first capture is made by clicking the actual button. Check that the
# saved exposure is a full frame and that the HUD bars are both absent.
still = load(slot / 'Frame-0001.png')
for strip in (still[:55], still[-60:]):
    assert strip.mean() > 50 and strip.std() > 3, 'UI bars in saved exposure'
assert (slot / 'Frame-0001.png.view').is_file()
assert (slot / 'Watch.txt').read_text().startswith('WF2 42 86400 ')
summary = (slot / 'Debrief.txt').read_text()
assert 'Assessed 4   Actual 4   Delivered' in summary
assert '00:00:40Z   MQ9-1 airborne.' in summary and '00:01:40Z   MQ9-1 launch feed ended.' in summary
assert chroma(view(18)) > 4 + chroma(view(19)), 'No change from EO to IR'
assert view(23).mean() < view(5).mean() * .7, 'Night launch is too bright'
print('Verified 24 views, clean capture, exposure metadata, one-minute cutoff, delivered report and debrief.')
