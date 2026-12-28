"""Check -WatchFootprintQA -WatchAlignmentQA captures without starting the game."""
import argparse
import json
import math
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter


# Seed, observer, PIR, second, pan, width and independently computed lens
# geometry. The two SAR-only aircraft have no camera to switch back to.
CASES = (
    (17, 'RQ170-1', 'PIR-3', 6313, 1300, -3900, 12000, 240.890873, 40.422207, 23.403448, ('EO', 'IR')),
    (38, 'MQ9-3', 'PIR-1', 7380, 70, -45, 10240, 125.892827, 40.218454, 11.760315, ('EO', 'IR', 'SAR', 'EO')),
    (38, 'MQ4C-1', 'PIR-1', 5240, 70, -45, 1250, 243.859118, 45.120017, 21.425904, ('EO', 'ISAR', 'SAR', 'IR')),
    (38, 'RQ4-1', 'PIR-1', 5400, 70, -45, 2400, 99.038326, 11.835218, 86.491409, ('SAR',)),
    (38, 'RQ180-1', 'PIR-1', 15060, 70, -45, 2400, 244.227461, 39.509053, 28.704206, ('SAR',)),
)


# Two separate landmarks on each side of the sight. These boxes omit
# reticles and guides, which would still match with a rotated background.
LANDMARKS = {
    'MQ9-3': ((775, 479, 860, 548), (737, 389, 785, 443)),  # fill and dredger
    'MQ4C-1': ((500, 420, 671, 632), (893, 274, 1164, 510)),  # hull and floats
}


def edges(image, bounds):
    # The horizontal FOV stays fixed across aspect ratios. Compare edge
    # strength so the same hull can be dark on EO and bright on radar.
    x0, y0, x1, y1 = bounds
    scale = image.width/1600
    top = image.height/2 - 450*scale
    box = (x0*scale, top+y0*scale, x1*scale, top+y1*scale)
    clip = image.resize((x1-x0, y1-y0), Image.Resampling.LANCZOS, box=box)
    values = np.array(clip.filter(ImageFilter.GaussianBlur(1.2)), float)
    return np.hypot(*np.gradient(values))


def registration(a, b):
    sample = a[12:-12, 12:-12]
    sample = sample-sample.mean()
    energy = (sample*sample).sum()

    def score(dx, dy):
        other = b[12+dy:b.shape[0]-12+dy, 12+dx:b.shape[1]-12+dx]
        other = other-other.mean()
        return (sample*other).sum()/max(1., math.sqrt(energy*(other*other).sum()))

    best, x, y = max((score(x, y), x, y) for x in range(-6, 7) for y in range(-6, 7))
    wrong = max(score(x, y) for x, y in [(-12, 0), (12, 0), (0, -12), (0, 12)])
    assert best > .4 and best > wrong+.05 and math.hypot(x, y) < 3, (best, wrong, x, y)
    return math.hypot(x, y)


def check(run, yulin_only):
    assert not (run/'Failure.txt').exists(), run
    number = 0
    size = None
    residuals = []
    for seed, asset, pir, t, east, south, width, az, el, slant, modes in CASES:
        if yulin_only and number:
            break
        if yulin_only:
            modes = modes[:1]
        frames = {}
        ref = None
        distance = width * 1.14
        expected = dict(east=east, south=south, width=width, range=distance, azimuth=az,
                        elevation=el, slant=slant, bearing=(az+180)%360, pitch=-el,
                        fov=math.degrees(2*math.atan(width/(2000*slant))),
                        raster=math.degrees(2*math.atan(width/(2*distance))))
        for mode in modes:
            number += 1
            stem = run/f'QA-{number:02d}'
            data = json.loads(stem.with_suffix('.json').read_text())
            assert (data['step'], data['seed'], data['asset'], data['pir'], data['key'],
                    data['t'], data['mode']) == (number, seed, asset, pir,
                    'SUBS' if seed == 17 else 'DREDGE', t, mode), stem
            assert data['gsd'] > 0
            for k, value in expected.items():
                delta = .01 if k in ('width', 'range') else .002
                assert abs(data[k]-value) < delta, (stem, k, data[k], value)
                if ref:
                    assert abs(data[k]-ref[k]) < delta, (stem, k, data[k], ref[k])
            ref = ref or data
            with Image.open(stem.with_suffix('.png')) as image:
                size = size or image.size
                assert image.size == size and image.width >= 1280, (stem, image.size)
                # Sample only the scene. HUD text and shutter can mask a blank frame.
                gray = image.convert('L')
                if asset in LANDMARKS:
                    patches = [edges(gray, box) for box in LANDMARKS[asset]]
                    if not frames:
                        optical = patches
                    else:
                        residuals.extend(registration(a, b) for a, b in zip(optical, patches))
                scene = gray.resize((480, 270))
                y = np.array(scene, dtype=float)[76:205, 66:397]
                assert y.std() > 1, (stem, 'flat image')
                if mode == 'EO' and seed == 17:
                    assert y.std() > 12, (stem, 'flat Yulin terrain')
                for previous, frame in frames.items():
                    if previous != mode and {mode, previous} != {'ISAR', 'SAR'}:
                        assert np.abs(y-frame).mean() > 2, (stem, previous, 'repeated image')
                frames[mode] = y
        print(asset, '/'.join(modes), f"{ref['bearing']:.3f}° {ref['pitch']:.3f}° {ref['width']:.1f} m")
    for suffix in ('json', 'png'):
        assert len(list(run.glob(f'QA-*.{suffix}'))) == number
    if residuals:
        print(f'{len(residuals)} landmark comparisons, max offset {max(residuals):.2f} px at 1600 px width')
    print('PASS', number, 'calibrated airborne views at', size)


if __name__ == '__main__':
    if not __debug__:
        raise SystemExit('Enable assertions for image verification.')
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('run', type=Path)
    parser.add_argument('--yulin-only', action='store_true')
    args = parser.parse_args()
    check(args.run, args.yulin_only)
