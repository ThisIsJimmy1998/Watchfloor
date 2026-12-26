"""Check actual aircraft pixels against the same view with one layer hidden."""
import argparse
import json
from pathlib import Path

import numpy as np
from PIL import Image

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('run', type=Path)
parser.add_argument('--uhd', action='store_true')
args = parser.parse_args()
run = args.run
width, height = (3840, 2160) if args.uhd else (1600, 900)
scale = width / 1600


def read(n, mode='L'):
    with Image.open(run / f'QA-{n:02}.png') as src:
        assert src.size == (width, height), (n, src.size)
        return np.asarray(src.convert(mode), dtype=np.int16)


records = {i: json.loads((run / f'QA-{i:02}.json').read_text()) for i in range(1, 33)}
for i, rec in records.items():
    assert rec['step'] == i and rec['free'] == (22 <= i <= 31)
    assert rec['follow'] == (11 <= i <= 14) and rec['locked'] == (23 <= i <= 30)
    assert rec['capture'] == (i in (21, 32))
    assert rec['slot'] == records[1 if i <= 20 else 21]['slot']
    if i >= 21:
        assert rec['asset'] == 'MQ9-3'
    if i in (21, 22, 31, 32):
        assert rec['control'] == 0 and read(i).std() > 2
assert 10 < records[31]['fov'] < 20 and abs(records[31]['elevation'] - 4.8) < .1
assert records[1]['slot'] != records[21]['slot']
assert (run / 'Current.txt').read_text().strip() == records[21]['slot']
for i in (1, 21):
    slot = run / records[i]['slot']
    assert slot.parent == run and not list(slot.glob('Frame-*'))
    save = json.loads((slot / 'Watch.txt').read_text())
    world = json.loads((slot / 'Exercise.json').read_text())
    assert world['seed'] == save['seed'] == 42 and save['id'] == world['id']
    log = save['record']
    assert not log['shots'] and not log['reports']
    if i == 1:
        assert not log['orders'] and not log.get('intercepts')
    else:
        assert save['time'] == 15221 and len(log['orders']) == 1
        [call] = log['intercepts']
        assert (call['t'], call['asset'], call['patrol'], call['choice']) == (15210, 'MQ9-3', 'QRA-LS', 'proceed')

# Both captures in every comparison share the same clock, camera and source
# positions. Only the visitor layer or the Red aircraft layer is suppressed.
cases = [
    (1, 23, ['F35']), (3, 4573, ['F22']), (5, 7343, ['C17']), (7, 8327, ['E3']),
    (9, 9246, ['F16']), (11, 12108, ['KC130']), (13, 12115, ['KC130']),
    (15, 14081, ['F35']), (17, 14190, ['MALE']), (19, 14400, ['HALE']),
    (23, 15214, ['QRA-LS']), (25, 15217, ['QRA-LS', 'QRA-LS-2']),
    (27, 15219, ['QRA-LS', 'QRA-LS-2']), (29, 15221, ['QRA-LS-2'])]
for i, t, expected in cases:
    live, control = records[i], records[i+1]
    assert live['t'] == control['t'] == t
    assert live['control'] == 0 and control['control'] == (1 if i <= 15 else 2)
    for key in ('azimuth', 'elevation', 'fov', 'contacts', 'asset'):
        assert live[key] == control[key], (i, key)
    if i in (17,19):
        assert live['cloud']==control['cloud'] and 0.<=live['cloud']<.02
    contacts = live['contacts']
    names = [o['row']['type' if i < 21 else 'id'] for o in contacts]
    assert names == expected, (i, names)
    # At long range haze reduces luma contrast, but a grey aircraft
    # still changes chroma relative to the sky. Test all three channels.
    scouts = i in (17,19)
    if scouts:
        delta = np.max(np.abs(read(i, 'RGB') - read(i+1, 'RGB')), axis=2)
    else:
        delta = np.abs(read(i) - read(i+1))
    for name, obj in zip(names, contacts):
        x, y = round(obj['u'] * width), round(obj['v'] * height)
        assert 0 < x < width and 0 < y < height
        # Scouts subtend about 30 pixels at 1600. A local test catches a
        # missing distant model even if clouds or grain change elsewhere.
        scout = name in ('MALE', 'HALE')
        radius = round(scale * (38 if scout else 65 if i >= 23 else 135))
        def region(r):
            return delta[max(0, y-r):y+r, max(0, x-r):x+r]
        signal = region(radius)
        noise = region(3 * radius)
        # A small floor rejects low-level temporal noise. Use the larger
        # neighbourhood to adapt to the actual background in this pair.
        threshold = max(4, 3 * float(np.median(noise)))
        changed = np.count_nonzero(signal > threshold) / (scale * scale)
        minimum = 20 if scout else 75 if i >= 23 else 500
        if scout:
            # The annulus is eight times the area of the local crop.
            # Demand a concentration of signal at the projected centre.
            outside = np.count_nonzero(noise > threshold)/(scale * scale) - changed
            assert changed > outside * .75, (i, name, changed, outside)
        print(f'Frame {i:02}  {name:10}  ({x}, {y})  {changed:.0f} changed pixels at 1600 equivalent')
        assert changed >= minimum, (i, name, changed, threshold)
assert records[11]['contacts'][0]['row']['phase'] == 'lineup'
assert records[13]['contacts'][0]['row']['phase'] == 'roll'
assert records[29]['contacts'][0]['row']['bank'] > 0
print(f'Verified 32 frames in {run}, both scouts, six visitor types, a two-ship intercept and the restored decision.')
