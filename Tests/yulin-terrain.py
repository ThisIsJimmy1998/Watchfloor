"""Measure matched Tests/air-radar.sh --yulin-only --retina frames before and after a terrain update.

Pass the two private FootprintRun directories. Measurements describe the
selected terrain patches in this view only, not absolute geographic accuracy.
"""
import argparse
import json
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, minimum_filter


# Coordinates in the 3456 x 2168 capture, clear of the HUD and reticle.
SHORE = ((670, 538, 1425, 927), (910, 985, 1300, 1385))
LAND = ((70, 530, 445, 740), (125, 1045, 445, 1270), (2030, 547, 2200, 815))


def load(folder):
    data = json.loads((folder/'QA-01.json').read_text())
    assert data['asset'] == 'RQ170-1' and data['key'] == 'SUBS' and data['mode'] == 'EO'
    assert abs(data['width']-12000) < .01
    with Image.open(folder/'QA-01.png') as image:
        assert image.size == (3456, 2168)
        return data, np.asarray(image.convert('RGB'))


def water(rgb):
    r, g, b = rgb.astype(np.int16).transpose(2, 0, 1)
    return (b-g > 8) & (g-r > 5) & (r < 90)


def shore_curvature(rgb):
    # Measure sharp turns using the divergence of the normalized gradient
    # of a softened water mask. This excludes texture inside the land.
    edge = gaussian_filter(water(rgb).astype(float), 1.5)
    dy, dx = np.gradient(edge)
    magnitude = np.maximum(1.e-7, np.hypot(dy, dx))
    curve = np.gradient(dx/magnitude, axis=1) + np.gradient(dy/magnitude, axis=0)
    use = (np.abs(edge-.5) < .17) & (magnitude > .15)
    return np.abs(curve[use])


def local_detail(rgb):
    # Band-pass contrast. Suppress single-pixel sensor grain and broad shading.
    y = rgb @ np.array([.2126, .7152, .0722])
    return gaussian_filter(y, 1.5) - gaussian_filter(y, 6)


def check(before, after):
    ref, a = load(before)
    current, b = load(after)
    assert ref == current, 'Different camera or time'
    curves = [np.concatenate([shore_curvature(frame[y:Y, x:X]) for x, y, X, Y in SHORE])
              for frame in (a, b)]
    for frame, label in zip(curves, ('before', 'after')):
        print(label, frame.size, 'shore samples, %.2f%%' % (100*np.mean(frame > .2)),
              'with local curvature above 0.2 per pixel')
    details = ([], [])
    for x, y, X, Y in LAND:
        tiles = [frame[y:Y, x:X] for frame in (a, b)]
        # Exclude bright clouds and open water with a margin in both frames.
        keep = minimum_filter(np.logical_and.reduce([
            ~water(tile) & (tile.mean(axis=2) < 175) for tile in tiles
        ]), size=17)
        for values, tile in zip(details, tiles):
            values.append(local_detail(tile)[keep])
    scores = [np.std(np.concatenate(regions)) for regions in details]
    print('Land detail contrast %.2f to %.2f (%+.1f%%)' % (*scores, 100*(scores[1]/scores[0]-1)))
    assert min(map(len, curves)) > 5000
    assert np.mean(curves[1] > .2) < np.mean(curves[0] > .2)
    assert scores[1] > scores[0]


if __name__ == '__main__':
    if not __debug__:
        raise SystemExit('Enable assertions for image verification.')
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('before', type=Path)
    parser.add_argument('after', type=Path)
    args = parser.parse_args()
    check(args.before, args.after)
