"""Check the 90 native live views in -WatchQA -WatchPairs."""
import argparse
import json
import math
from pathlib import Path

import numpy as np
from PIL import Image
from variant_views import ROOT, looks


def check(run, size):
    reference = {row['step']: row for row in looks()}
    cases = (ROOT/'Source/Watchfloor/PairCases.inl').read_text().splitlines()
    assert len(cases) == 30 and len(list(run.glob('QA-*.png'))) == 90
    assert not (run/'Failure.txt').exists()
    seen = set()
    for i, line in enumerate(cases):
        step, seed, _, t, asset, pir, key, variant = json.loads('[' + line.strip()[1:-2] + ']')
        assert (key, variant) not in seen
        seen.add((key, variant))
        ref = reference[step]
        assert (key, variant, seed, pir) == (ref['key'], ref['variant'], ref['seed'], ref['pir'])
        pictures = []
        for j, mode in enumerate(('EO', 'IR', 'SAR')):
            stem = run/f'QA-{3*i+j+1:02d}'
            row = json.loads(stem.with_suffix('.json').read_text())
            assert (row['look'], row['seed'], row['t'], row['asset'], row['pir'],
                    row['key'], row['variant'], row['mode']) == (step, seed, t, asset, pir,
                    key, variant, mode), stem
            assert row['objects'] and not row['ccd'], stem
            if not j:
                first = row
                centre = min(row['objects'], key=lambda o: math.hypot(o['x'], o['z']))
                assert math.hypot(row['panX']-centre['x'], row['panZ']-centre['z']) < 1, stem
            else:
                assert len(first['objects']) == len(row['objects']), stem
                for a, b in zip(first['objects'], row['objects']):
                    assert a['kind'] == b['kind'], stem
                    for k in ('x', 'z', 'heading', 'kn', 'alt'):
                        assert abs(a.get(k, 0)-b.get(k, 0)) < .01, (stem, k)
                for k in ('panX','panZ','width'):
                    assert abs(first[k]-row[k]) < .1, (stem, k, first[k], row[k])
            assert -89.91 <= row['pitch'] <= -1.99, stem
            for k in ('pitch', 'bearing'):
                assert abs(first[k]-row[k]) < .002, (stem, k, first[k], row[k])
            with Image.open(stem.with_suffix('.png')) as image:
                assert image.size == size
                # Suppress grain. Night EO can be nearly black. Require
                # central contrast on each active radar image as well.
                y = np.array(image.convert('L').resize((400,225)), dtype=float)
                assert y.std() > .35, (stem, y.std())
                if mode == 'SAR':
                    assert y[72:153,152:248].std() > 1.2, (stem, 'flat radar return')
                assert all(np.abs(y-other).mean() > 2 for other in pictures), (stem, 'repeated image')
                pictures.append(y)
    assert seen == {(row['key'], row['variant']) for row in reference.values()}
    print('Verified 30 answers at matched EO, IR and SAR positions and times in 90 independently rendered views.')


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled.')
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('run', type=Path)
    parser.add_argument('--uhd', action='store_true')
    parser.add_argument('--retina', action='store_true')
    args = parser.parse_args()
    check(args.run, (3840,2160) if args.uhd else (3456,2168) if args.retina else (1600,900))
