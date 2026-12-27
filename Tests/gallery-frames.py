"""Verify real 900p or 4K hangar and OPFOR inspection frames from -WatchGalleryQA."""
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
parser.add_argument('--shipping', action='store_true',
                    help='Compare the source shot list when shipping omits the editor log.')
args = parser.parse_args()
run = args.run
width, height = (3840, 2160) if args.uhd else (1600, 900)
slot = (run / 'Current.txt').read_text().strip()
assert re.fullmatch(r'[0-9a-fA-F]{32}', slot)
assert [p.name for p in run.iterdir() if p.is_dir() and re.fullmatch(r'[0-9a-fA-F]{32}', p.name)] == [slot]
assert not (run / 'Failure.txt').exists() and not list((run / slot).glob('Frame-*'))
world = json.loads((run / slot / 'Exercise.json').read_text())
before = json.loads((run / 'Before.txt').read_text())
after = json.loads((run / slot / 'Watch.txt').read_text())
assert before == after, 'The watch changed during a read-only inspection'
assert world['seed'] == before['seed'] == 42 and world['id'] == before['id']
assert before['time'] == before['high'] == 1800 and not before['heavy']
assert not any(before['record'].get(k) for k in ('orders', 'shots', 'reports', 'fixes', 'escalations', 'intercepts'))

names = """hangar mq9-optics mq9-pusher-a wing-steady mq9-pusher-b wing-flash mq9-nose mq9-port
mq9-starboard mq9-fold mq9-port-fold mq9-starboard-fold mq4-optics mq4-nose rq4-nose rq170-nose
rq180-nose battery-overhead battery-flag-a search-a engagement-a battery-flag-b search-b engagement-b
pack-0 pack-1 pack-2 pack-3 director-parked tracker-parked laser director-tracking tracker-tracking laser-flag""".split()
files = {name: run / f'QA-{i:02}.png' for i, name in enumerate(names, 1)}
assert set(run.glob('QA-*.png')) == set(files.values())
if args.shipping:
    # Shipping disables UE_LOG. Verify the independent camera schedule against the
    # ordered source probes and check the complete render sequence below.
    source=Path('Source/Watchfloor/GalleryCheck.inl').read_text()
    visits=source.split('static constexpr FVisit Visits[]={',1)[1].split('};',1)[0]
    order=re.findall(r'\{EVisit::(?:Still|Panel|Probe),\w+,TEXT\("([a-z0-9-]+)"\)\}',visits)
    assert order==names, 'The game and image checker disagree on inspection order'
else:
    assert (run / 'frames.txt').read_text().splitlines() == [f'QA-{i:02} {name}' for i, name in enumerate(names, 1)]
pairs = {
    'mq9-pusher-a': 'mq9-pusher-b',
    'wing-steady': 'wing-flash',
    'mq9-nose': 'mq9-fold',
    'mq9-port': 'mq9-port-fold',
    'mq9-starboard': 'mq9-starboard-fold',
    'battery-flag-a': 'battery-flag-b',
    'search-a': 'search-b',
    'engagement-a': 'engagement-b',
    'director-parked': 'director-tracking',
    'tracker-parked': 'tracker-tracking',
}

def check_roster(pixels):
    # The five card symbols use the chart artwork even for old saves that
    # lack a flying wing. Distinguish the long fuselage and the broad wing.
    scale = width / 1600
    areas, heights = [], []
    for i in range(5):
        x = 23 + i * ((1600 - 82) / 5 + 9)
        def region(left, top, right, bottom):
            return pixels[round(top*scale):round(bottom*scale), round((x+left)*scale):round((x+right)*scale), :3]
        symbol = region(12, 817, 52, 855)
        rows, cols = np.where((symbol[..., 1] > 120) & (symbol[..., 2] > 160))
        area = len(rows) / scale**2
        assert area > 40 and np.ptp(cols) / scale > 21, (i, 'missing aircraft silhouette', area)
        areas.append(area)
        heights.append((np.ptp(rows) + 1) / scale)
        assert region(53, 807, 58, 866)[..., 1].max() < 110, (i, 'symbol or caption overlaps gutter')
        for top in (810, 843):
            assert (region(60, top, 290, top+21)[..., 1] > 140).sum() > 32*scale**2, (i, 'missing caption', top)
    assert heights[0] > max(heights[1:]) + 1, ('MQ-9 profile', heights)
    assert areas[3] > 1.2 * max(areas[:3] + areas[4:]), ('RQ-170 wing', areas)

# Retain only sampled pixels, even with 4K frames. Compare each clean view
# with actual HUD strip colors from its corresponding player-facing screen.
held = {}
for name, path in files.items():
    with Image.open(path) as image:
        assert image.size == (width, height), (name, image.size)
        step = 4 if args.uhd else 2
        pixels = np.asarray(image)
        if name == 'hangar':
            check_roster(pixels)
        rgb = pixels[::step, ::step, :3].astype(np.int16)
        del pixels
    h, w = rgb.shape[:2]
    bars = np.vstack([rgb[:4], rgb[-4:]])
    panel = name in {'hangar', 'battery-overhead', 'laser'}
    if panel:
        ink = np.median(bars, axis=(0, 1))
    matched = np.mean(np.max(abs(bars - ink), axis=2) < 10)
    assert matched > .6 if panel else matched < .8, (name, 'HUD coverage', matched)
    center = rgb[h//6:5*h//6, w//4:3*w//4]
    low, high = np.percentile(center.mean(axis=2), (1, 99))
    assert high - low > 10, (name, 'flat center', low, high)
    if name in pairs:
        held[pairs[name]] = center.copy()
    if name in held:
        delta = np.max(abs(center - held.pop(name)), axis=2)
        moved = np.mean(delta >= 15)
        assert moved > .001, (name, 'no visible change', moved)
        print(f'{name:22s}  {moved:6.2%} changed center pixels')
assert not held
print(f'{run}   {len(files)} frames, {len(pairs)} motion pairs, unchanged seed 42 watch')
