"""Check a -WatchSensorQA -WatchInterceptQA run at its native output resolution."""
import argparse
import json
from pathlib import Path

import numpy as np
from PIL import Image
from feed_pixels import check_ready, shutter_box, warning_box, warning_clock


def difference(root, step):
    clocks = []
    def image(i):
        with Image.open(root / f'QA-{i:02}.png') as picture:
            scale = picture.width/1600
            def crop(box):
                return np.asarray(picture.crop(tuple(round(c*scale) for c in box)).convert('RGB'), dtype=np.int16)
            check_ready(crop(shutter_box()))
            clocks.append(warning_clock(crop(warning_box(True)), True))
            return np.asarray(picture.convert('L'), dtype=np.int16)
    delta = np.abs(image(step) - image(step + 1))
    assert (clocks[0] != clocks[1]).sum() < 10*(delta.shape[1]/1600)**2, (step, 'paused countdown moved')
    return delta


def silhouette(delta, body):
    """Require local contrast above the surrounding sky, sea or deck noise."""
    height, width = delta.shape
    x, y = round(body['u']*width), round(body['v']*height)
    r = round(width*(.043 if body['wing'] else .061))
    region = delta[max(0, y-2*r):y+2*r, max(0, x-2*r):x+2*r]
    yy, xx = np.ogrid[-min(2*r, y):min(2*r, height-y), -min(2*r, x):min(2*r, width-x)]
    inner = (np.abs(xx) < r) & (np.abs(yy) < r)
    noise = region[~inner]
    changed = region > max(12, 4*float(np.median(noise)))
    baseline = changed[~inner].mean()
    net = (changed[inner].mean()-baseline)*inner.sum()*(1600/width)**2
    # Require a broad silhouette as well as a strong, contiguous core.
    core = changed[inner & (np.abs(xx) < .29*r) & (np.abs(yy) < .29*r)]
    columns = np.count_nonzero((changed & inner).sum(axis=0) > (baseline+.06)*2*r)
    assert net > (310 if body['wing'] else 630), ('missing contrast', net, baseline)
    assert core.mean()-baseline > .11 and columns > .48*r, ('small or absent airframe', core.mean(), columns)
    return net


def verify(root, uhd=False):
    trials = [('MQ9-3', 15210, 15420), ('RQ170-1', 6540, 6720), ('MQ4C-1', 9590, 9780)]
    # Independent reference for 16:9 shots. Lead clears the right edge at +11.
    expected = {0: [(.410, .400), (.206, .281)], 6: [(.749, .396), (.573, .319)],
                11: [(1.077, .429), (.951, .324)], 45: [(.420, .378), (.620, .290)]}
    records = {n: json.loads((root / f'QA-{n:02}.json').read_text()) for n in range(1, 25)}
    assert not (root / 'Failure.txt').exists()
    assert len({r['slot'] for r in records.values()}) == 3
    total = 0
    for trial, (collector, start, loss) in enumerate(trials):
        index = 8*trial + 1
        slot = root / records[index]['slot']
        assert slot.parent == root and not list(slot.glob('Frame-*'))
        watch = json.loads((slot / 'Watch.txt').read_text())
        assert watch['time'] == start+45 and watch['seed'] == 42
        log = watch['record']
        assert len(log['orders']) == 1 and not log['reports'] and not log['shots']
        [call] = log['intercepts']
        assert (call['asset'], call['patrol'], call['t'], call['lossAt']) == (collector, 'QRA-LS', start, loss)
        assert not call.get('choice')
        for pair, (age, points) in enumerate(expected.items()):
            n = index + 2*pair
            live, control = records[n], records[n+1]
            assert (live['step'], control['step'], live['asset'], live['t'], live['loss']) == (
                n, n+1, collector, start+age, loss)
            assert live['slot'] == slot.name and live['control'] == 0 and control['control'] == 2
            assert not control['patrol'] and len(live['patrol']) == (1 if age == 11 else 2)
            for k in ('slot', 't', 'asset', 'loss', 'bearing', 'pitch', 'fov', 'field'):
                assert live[k] == control[k], (n, k)
            assert live['field'] == 4200 and 47 < live['fov'] < 48
            delta = difference(root, n)
            h, w = delta.shape
            assert (w, h) in [(1600, 900), (3840, 2160)], (n, w, h)
            assert not uhd or w == 3840, (n, 'expected 4K frames')
            observed = {body['wing']: body for body in live['patrol']}
            assert set(observed) == ({True} if age == 11 else {True, False})
            # Removing the jets must not brighten the rest of the sky or
            # remove clouds from the target. Sample beyond both wing tips.
            background = delta[::4, ::4]
            outside = np.ones(background.shape, dtype=bool)
            y, x = np.ogrid[:h:4, :w:4]
            net = []
            for wing, body in observed.items():
                u, v = points[wing]
                assert abs(body['u']-u) < .002 and abs(body['v']-v) < .002, (n, body)
                assert 900 < body['opticalMetres'] < 4900 and 180 < body['depth'] < 350
                assert (body['bank'] < 0) == (age == 45)
                net.append(round(silhouette(delta, body)))
                outside &= (x-u*w)**2+(y-v*h)**2 > (w*(.055 if wing else .081))**2
                total += 1
            noise = background[outside]
            assert noise.mean() < 1.5 and np.percentile(noise, 99) < 18, (n, 'changed background')
            print(f'{n:02}  {collector}  +{age:2}s   local contrast in 1600px equivalents {net}')
    assert total == 21
    print('Verified 21 projected jets, 12 matched controls, three unchanged decisions and no exposures.')


if __name__ == '__main__':
    if not __debug__:
        raise SystemExit('Assertions must be enabled')
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('run', type=Path)
    parser.add_argument('--uhd', action='store_true')
    args = parser.parse_args()
    verify(args.run, args.uhd)
