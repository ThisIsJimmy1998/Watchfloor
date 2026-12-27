"""Inspect an isolated -WatchPlanningQA -WatchLibraryAlertQA run."""
import argparse
import json
from pathlib import Path
import re

from PIL import Image
import numpy as np


def region(image, bounds):
    scale = min(image.width / 1440, image.height / 900)
    pixels = image.crop(tuple(round(x * scale) for x in bounds)).convert('L')
    return np.asarray(pixels, dtype=np.int16)


def inspect(run, size):
    assert not (run / 'Failure.txt').exists()
    name = (run / 'Current.txt').read_text(encoding='utf-8-sig').strip()
    assert re.fullmatch('[0-9A-Fa-f]{32}', name)
    slot = run / name
    save = json.loads((slot / 'Watch.txt').read_text(encoding='utf-8-sig'))
    log = save['record']
    assert save['seed'] == 42 and save['time'] == save['high'] == 48479
    assert [s['asset'] for s in log['shots']] == ['PNEO-4', 'LEGION-6']
    assert [s['availableAt'] for s in log['shots']] == [32320, 14785]
    assert not log.get('reports') and len(log['orders']) == 1
    assert [(e['contact'], e['t']) for e in log['airReports']] == [('AIR-01', 48479)]
    assert len(list(slot.glob('Frame-*.png'))) == 2
    assert set(run.glob('QA-*.png')) == {run / f'QA-{i:02d}.png' for i in range(2, 14) if i != 5}
    logical = size[0] / min(size[0] / 1440, size[1] / 900)
    x, end = 488, logical - 380
    action = (x + 18, 144, x + 158, 166)
    timers = {}
    for i in (2, 3, 6, 7, 9, 10, 11, 12, 13):
        with Image.open(run / f'QA-{i:02d}.png') as image:
            assert image.size == size
            active = i in (2, 3, 7, 9, 10, 12)
            bright = (region(image, action) > 155).mean()
            assert bright > .60 if active else bright < .06, (i, 'action', bright)
            if active:
                assert (region(image, (x + 106, 84, end - 160, 104)) > 158).mean() > .015
                assert (region(image, (x + 14, 105, end - 52, 121)) > 119).mean() > .012
                assert (region(image, (end - 41, 88, end - 9, 117)) > 155).mean() > .009
            if i in (9, 10, 12):
                timers[i] = region(image, (end - 150, 84, end - 51, 104))
                assert (timers[i] > 140).mean() > .035
            if i >= 7:
                # Include image pixels on both cards, away from hover and metadata.
                parts = [region(image, (left + 34, 210, left + 246, 334))
                         for left in (32, logical / 2 + 8)]
                if i == 7:
                    first = parts
                    assert all(p.std() > 9 for p in parts)
                else:
                    for before, after in zip(first, parts):
                        assert np.abs(before - after).mean() < .5, (i, 'obscured or shifted thumbnail')
    assert np.abs(timers[9] - timers[10]).mean() > 1.5
    assert np.abs(timers[12] - timers[10]).mean() < .5
    print('Pass, order, delivery, contact deadline, replay suppression and both thumbnail positions verified.', size)


if __name__ == '__main__':
    if not __debug__:
        raise SystemExit('Assertions must be enabled')
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('run', type=Path)
    parser.add_argument('width', type=int)
    parser.add_argument('height', type=int)
    args = parser.parse_args()
    inspect(args.run, (args.width, args.height))
