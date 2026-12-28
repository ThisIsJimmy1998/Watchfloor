"""Check -WatchWakes native captures in a coordinate frame moving with each hull.

Pass the eight-frame Run directory. Use --uhd for a 3840 x 2160 run.
The final read of each contact is a fresh replay of the first instant.
"""
import argparse
import json
import math
import subprocess
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

if not __debug__:
    raise RuntimeError('Run with assertions enabled.')

# One quarter metre per sample. Rows run from the afterdeck to the stern
# wash and columns run port to starboard. Camera centres may differ.
AFT, CROSS = np.mgrid[-49:128:.25, -56:56:.25]


def registered(pic, row, length):
    o = row['object']
    width = row['width']
    distance = min(15000., max(550., 2.2*width))
    # The mean breaking surface is about 1.9 m below the chart datum.
    scale = pic.width/width * (distance/(distance+1.9))
    a = math.radians(o['heading'])
    bx, bz = math.sin(a), -math.cos(a)
    east = o['x'] - row['panX'] - (.488*length+AFT)*bx - CROSS*bz
    south = o['z'] - row['panZ'] - (.488*length+AFT)*bz + CROSS*bx
    x = (pic.width-1)*.5 + east*scale
    y = (pic.height-1)*.5 + south*scale
    visible = (x >= 0) & (y >= 0) & (x < pic.width-1) & (y < pic.height-1)
    # Average the native speckle and TAA coverage on a fixed physical
    # scale. A translating grain field must not pass as rippling water.
    y8 = pic.convert('L').filter(ImageFilter.GaussianBlur(.43*scale))
    data = np.asarray(y8, dtype=np.float32)
    i = np.clip(x.astype(int), 0, pic.width-2)
    j = np.clip(y.astype(int), 0, pic.height-2)
    fx, fy = x-i, y-j
    a = data[j,i]*(1-fx) + data[j,i+1]*fx
    b = data[j+1,i]*(1-fx) + data[j+1,i+1]*fx
    return np.where(visible, a*(1-fy)+b*fy, np.nan)


def verify(root, size, first, mode, seed, asset, pir, key, kind, length, beam):
    frames, rows = [], []
    for j, offset in enumerate((0., .33, .83, 0.)):
        n = first+j
        stem = root/f'QA-{n:02d}'
        row = json.loads(stem.with_suffix('.json').read_text())
        assert (row['step'], row['mode'], row['seed'], row['asset'], row['pir'], row['key'],
                row['object']['kind']) == (n, mode, seed, asset, pir, key, kind), (n, row)
        if j:
            assert abs(row['t']-rows[0]['t']-offset) < .006, (n, row)
            assert abs(row['object']['heading']-rows[0]['object']['heading']) < .1
            p, q = rows[0]['object'], row['object']
            travelled = math.hypot(p['x']-q['x'], p['z']-q['z'])
            if offset:
                assert travelled > .5, (n, 'stationary target')
            else:
                assert travelled < .001 and max(abs(rows[0][k]-row[k]) for k in ('panX', 'panZ')) < .01
        with Image.open(stem.with_suffix('.png')) as pic:
            assert pic.size == size, (n, pic.size)
            frames.append(registered(pic, row, length))
        rows.append(row)
    frames = np.stack(frames)
    valid = np.isfinite(frames).all(axis=0)

    def region(mask):
        keep = valid & mask
        assert keep.sum() > .8*mask.sum(), (mode, 'cropped mask', keep.sum(), mask.sum())
        return keep

    trail = (AFT > 9.) & (AFT < 116.)
    foam = region(trail & (abs(CROSS) < .56*beam))
    sea = region(trail & (abs(CROSS) > 2.12*beam) & (abs(CROSS) < 2.67*beam))
    deck = region((AFT < -6.) & (AFT > -42.) & (abs(CROSS) < .37*beam))
    radar = mode == 'SAR'
    contrast = frames[:,foam].mean(axis=1) - frames[:,sea].mean(axis=1)
    assert contrast.min() > (6. if radar else 28.), (mode, 'wake too faint', contrast)
    assert min(frames[:,foam].std(axis=1)) > (4. if radar else 17.), (mode, 'featureless trail')

    # Compare the two independent sub-second changes, then compare the
    # replay against the first instant under identical camera settings.
    diffs = np.abs(frames[[1,2,3]] - frames[[0,1,0]])
    wake, water, hull = (diffs[:,m].mean(axis=1) for m in (foam, sea, deck))
    print(f'{mode} wake minus sea {contrast.round(2)}. Mean absolute changes at '
          f'+.33, +.50, replay: wake {wake.round(2)}, sea {water.round(2)}, deck {hull.round(2)}')
    assert (wake[:2] > water[:2]+(1.6 if radar else 5.)).all(), (mode, 'no movement beyond sea noise')
    # A uniform brightness change can increase absolute differences on a
    # bright wake more than on the surrounding sea. Test pattern changes
    # independently after removing both gain and offset.
    pattern = frames[:,foam]
    pattern = (pattern-pattern.mean(axis=1,keepdims=True))/pattern.std(axis=1,keepdims=True)
    change = np.abs(pattern[[1,2,3]] - pattern[[0,1,0]]).mean(axis=1)
    print(f'{mode} normalized wake pattern changes {change.round(3)}')
    assert min(change[:2]) > .075, (mode, 'no structural change')
    assert wake[2] < min(wake[:2])*.42 and wake[2] < 4., (mode, 'unstable replay')
    # Require changes over separate lengths, so one moving glint or a
    # displaced stern cannot stand in for an evolving trail.
    for j in range(2):
        changing = 0
        for lo in (10., 31., 52., 73., 94.):
            mask = foam & (AFT >= lo) & (AFT < lo+21.)
            if mask.any() and diffs[j,mask].mean() > max(water[j], wake[2])+(1. if radar else 4.):
                changing += 1
        assert changing >= 3, (mode, 'localised change only', changing)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('root', type=Path)
    parser.add_argument('--uhd', action='store_true')
    args = parser.parse_args()
    target = (3840, 2160) if args.uhd else (1600, 900)
    assert not (args.root/'Failure.txt').exists()
    assert len(list(args.root.glob('QA-*.png'))) == 8
    subprocess.run(['node', Path(__file__).with_name('wake-lens.mjs'),
                    args.root, str(target[0])], check=True)
    verify(args.root, target, 1, 'SAR', 42, 'ICEYE-X49', 'PIR-1', 'COMBATANTS', 'destroyer', 157., 17.)
    verify(args.root, target, 5, 'EO', 218, 'LEGION-6', 'PIR-2', 'SAG', 'cruiser', 180., 20.)
