"""Optional pixel-level assertions for an editor or unpacked game QA session."""
import argparse
import json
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


for frame in range(1, 42):
    img = view(frame)
    assert img.std() > 2, f'Blank frame {frame}'
    if frame in (4, 5, 6, 8, 9, 10, 11, 12, 13, 14, 15, 16, 19, 20, 22, 23, 29, 30, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41):
        middle = img[100:-100, 100:-100]
        assert middle.std() > 2, f'No scene detail in {frame}'

# The first capture is made by clicking the actual button. Check that the
# saved exposure is a full frame and that the HUD bars are both absent.
still = load(slot / 'Frame-0001.png')
for strip in (still[:55], still[-60:]):
    assert strip.mean() > 50 and strip.std() > 3, 'UI bars in saved exposure'
assert (slot / 'Frame-0001.png.view').is_file()
save = json.loads((slot / 'Watch.txt').read_text())
world = json.loads((slot / 'Exercise.json').read_text())
assessment = json.loads((slot / 'Assessment.json').read_text())
assert save['seed'] == 42 and save['time'] == 86400 and save['id'] == world['id']
assert len(world['satellites']) == 8 and all(len(s['route']) == 1441 for s in world['satellites'])
record = save['record']
assert len(record['shots']) == len(record['reports']) == 1
assert len(record['shots'][0]['finding']['answers']) == 3
assert record['reports'][0]['delivery']['status'] == 'delivered'
assert 'PIR-3' in (slot / 'Debrief.txt').read_text()
assert len(assessment['requirements']) == 6 and len(assessment['components']) == 9
assert chroma(view(12)) > 2 + chroma(view(13)), 'No change from EO to IR'
assert view(22).mean() < view(5).mean() * .7, 'Night launch is too bright'
prior = args.run / (args.run / 'Previous.txt').read_text().strip()
assert prior.is_dir() and prior != slot
assert (prior / 'Frame-0001.png').read_bytes() == (slot / 'Frame-0001.png').read_bytes()
assert (prior / 'Frame-0001.png.view').read_bytes() == (slot / 'Frame-0001.png.view').read_bytes()
assert json.loads((prior / 'Watch.txt').read_text())['time'] < save['time']
assert (prior / 'Exercise.json').read_bytes() == (slot / 'Exercise.json').read_bytes()
for seed in (17, 38):
    matches = [w for w in args.run.glob('*/Exercise.json') if json.loads(w.read_text())['seed'] == seed]
    assert matches and len(json.loads(matches[-1].read_text())['pirs']) == 8
assert np.abs(view(29).astype(float)-view(30)).mean() > 4, 'Aircraft selection unchanged'
assert np.abs(view(39).astype(float)-view(40)).mean() > 4, 'Exhibits identical'
print('Verified 41 views, clean capture, eight orbital tracks, restored worksheet, report and debrief.')
