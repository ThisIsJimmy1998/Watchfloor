"""Check paired Metal views of same-field collectors, transforms and watch isolation."""
import argparse
import json
import math
from pathlib import Path
import re

import numpy as np
from PIL import Image

if not __debug__:
    raise RuntimeError('Run without Python optimization to enable checks.')
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('run', type=Path)
parser.add_argument('--uhd', action='store_true')
args = parser.parse_args()
run = args.run
width, height = (3840, 2160) if args.uhd else (1600, 900)
scale = width / 1600


def read(n):
    with Image.open(run / f'QA-{n:02}.png') as src:
        assert src.size == (width, height), (n, src.size)
        return np.asarray(src.convert('L'), dtype=np.int16)


# Seed 42, close departure from Basa, two recalls to Andersen. Freeze the
# original flightAt poses and the surveyed ground coordinates to centimetres.
# Time, observer, companion, phase, x, y, height, gear, crop radius, pixel floor.
cases = [
    (0, 'MQ9-1', 'MQ9-2', 'hold', 113, -123.5, 0, 1, 130, 500),
    (0, 'MQ9-2', 'RQ170-1', 'hold', 139, -123.5, 0, 1, 130, 500),
    (70, 'MQ9-1', 'MQ9-2', 'taxi', 80.02, -92.4, 0, 1, 130, 500),
    (109, 'MQ9-1', 'MQ9-2', 'roll', 268.41, 0, 0, 1, 130, 500),
    (132, 'MQ9-1', 'MQ9-2', 'roll', 1189.56, 0, 0, 1, 95, 200),
    (138, 'MQ9-1', 'MQ9-2', 'climb', 1557.72, 0, 27.24, 1, 80, 100),
    (173, 'MQ9-1', 'MQ9-2', 'climb', 4632.46, 590.39, 260.49, .5580224, 42, 10),
    (200, 'MQ9-1', 'MQ9-2', 'climb', 5120.97, 3574.84, 455.59, 0, 38, 7),
    (12692, 'RQ180-1', 'MQ4C-1', 'rollout', 1758.8, 0, 0, 1, 130, 200),
    (12860, 'RQ180-1', 'MQ4C-1', 'taxi-in', 835, 276, 0, 1, 130, 200),
    (13320, 'RQ180-1', 'RQ4-1', 'taxi-in', 1334.05, 276, 0, 1, 130, 200),
    (13510, 'MQ4C-1', 'RQ180-1', 'hold', 3281, 343, 0, 1, 85, 60),
]
count = len(cases) * 2
for suffix in ('json', 'png'):
    assert len(list(run.glob('QA-*.' + suffix))) == count
records = {i: json.loads((run / f'QA-{i:02}.json').read_text()) for i in range(1, count + 1)}
slot = (run / 'Current.txt').read_text().strip()
assert re.fullmatch('[0-9a-fA-F]{32}', slot)
assert not (run / 'Failure.txt').exists() and not list((run / slot).glob('Frame-*'))
world = json.loads((run / slot / 'Exercise.json').read_text())
before = json.loads((run / 'Before.txt').read_text())
after = json.loads((run / slot / 'Watch.txt').read_text())
assert world['id'] == before['id'] == after['id']
assert world['seed'] == before['seed'] == after['seed'] == 42
assert before['time'] == before['high'] == 0
assert after['time'] == after['high'] == cases[-1][0]
assert before['record'] == after['record']
log = after['record']
assert not any(log.get(k) for k in ('shots', 'reports', 'escalations', 'fixes', 'intercepts'))
assert [o['asset'] for o in log['orders']] == ['MQ9-2', 'MQ4C-1', 'RQ4-1']
first, *recalls = log['orders']
assert first['pir'] == 'PIR-2' and first['profile'] == 'close'
assert all(o['t'] == 0 and o['runway'] for o in log['orders']) and all(o['rtb'] for o in recalls)

# Metres from original deployed tread datum to the WFR mesh origin.
centres = dict(MQ9=2.268625, MQ4=2.973752, RQ4=2.892352, RQ170=1.118065, RQ180=1.843887)


def check_mesh(row, mesh, t):
    centre = centres[row['type']]
    pitch, yaw, roll = (math.radians(row[k]) for k in ('pitch', 'yaw', 'bank'))
    sp, sy, sr = map(math.sin, (pitch, yaw, roll))
    cp, cy, cr = map(math.cos, (pitch, yaw, roll))
    x = row['x'] - centre * (cr * sp * cy + sr * sy)
    y = row['y'] + centre * (cy * sr - cr * sp * sy)
    z = row['agl'] + centre * cp * cr
    assert math.hypot(mesh['x'] - x, mesh['y'] - y) < .025, (t, row, mesh)
    # A rotating main tyre lifts the body slightly about its ground contact.
    assert abs(mesh['z'] - z) < (.75 if pitch else .025), (t, row, mesh)
    g = row['gear']
    down = g * g * (3 - 2 * g)
    assert mesh['legs'] == (3 if down > .001 else 0), (t, row, mesh)
    if down > .001:
        fold = 1.941 if row['type'] == 'MQ9' else math.pi / 2
        assert abs(mesh['nose'] + math.degrees(fold * (1 - down))) < .02, (t, row, mesh)
    if row['type'] == 'MQ9':
        angle = math.degrees(t * 41 if row['running'] else .5)
        assert abs(math.remainder(mesh['rotor'] - angle, 360)) < .05, (t, row, mesh)


for pair, (t, eye, name, phase, px, py, pz, gear, radius, minimum) in enumerate(cases):
    i = pair * 2 + 1
    live, control = records[i], records[i + 1]
    for key in ('rows', 'target', 'fov', 'zoom', 'azimuth', 'elevation', 'score', 'u', 'v'):
        assert live[key] == control[key], (i, key)
    for j in (i, i + 1):
        rec = records[j]
        assert rec['step'] == j and rec['control'] == (j == i + 1)
        assert rec['t'] == t and rec['observer'] == eye and rec['slot'] == slot
        assert not rec['capture'] and .75 <= rec['zoom'] <= 16
        rows = {a['id']: a for a in rec['rows']}
        meshes = {a['id']: a for a in rec['meshes']}
        assert len(rec['rows']) == len(rows) == len(meshes) == len(rec['meshes'])
        assert rows.keys() == meshes.keys() and eye not in meshes
        assert rows[name] == rec['target'] and meshes[name] == rec['model']
        for uid, row in rows.items():
            model = meshes[uid]
            # Check actual native section counts, not just a switch in
            # the view. The same paused pair must carry the same service.
            support = {'hold': 'ready', 'parked': 'turnaround'}.get(row['phase'], '')
            assert row['support'] == model['support'] == support, (j, uid, row, model)
            assert model['standVertices'] == {'ready': 6560, 'turnaround': 31425, '': 0}[support]
            assert abs(model['standZ'] - (-.064 if support and t > 12000 else 0.)) < .002
            assert model['copy'], (j, uid, 'spinning-to-parked rotor or shared stage material')
            assert model['hidden'] == (uid == name and j == i + 1)
            assert model['bound'] and abs(model['weather'] - rec['weather']) < .0021
            assert model['clock'] == (t + 3600 * (10 if t > 12000 else 8)) % 86400
            beat = (t + row['offset']) % 1.2
            white = .55 < beat < .62 or .7 < beat < .77
            on = row['running']
            assert model['position'] == (on and not white)
            assert model['flash'] == (on and white)
            assert model['beacon'] == (on and beat < .12)
            assert model['tail'] == on and model['landing'] == (on and row['gear'] > .8)
            assert model['sweep'] == (row['type'] == 'MQ9' and on)
            assert model['blades'] == (row['type'] == 'MQ9' and not on)
            check_mesh(row, model, t)
        row = rows[name]
        assert row['phase'] == phase and abs(row['gear'] - gear) < .00001
        assert math.dist((row['x'], row['y'], row['agl']), (px, py, pz)) < .01
    # Angle, propeller and tread pose must stay frozen during suppression.
    frozen = [{**m, 'hidden': False} for m in control['meshes']]
    assert frozen == live['meshes'], i
    x, y = round(live['u'] * width), round(live['v'] * height)
    assert .3 < live['u'] < .7 and .3 < live['v'] < .7
    delta = np.abs(read(i) - read(i + 1))
    if i in (1, 3):
        # Inside the projected pickup and below the wing, clear of the
        # aircraft centre. A held truck must disappear with its aircraft.
        left, right, top, bottom = (297, 433, 480, 525) if i == 1 else (6, 209, 419, 506)
        bed = delta[round(top * scale):round(bottom * scale), round(left * scale):round(right * scale)]
        pixels = np.count_nonzero(bed > 12) / scale**2
        assert pixels > 275, (i, pixels, 'missing holding-pad pickup')
    r = round(radius * scale)
    nearby = delta[max(0, y-3*r):y+3*r, max(0, x-3*r):x+3*r]
    signal = delta[y-r:y+r, x-r:x+r]
    threshold = max(4, 3 * float(np.median(nearby)))
    changed = np.count_nonzero(signal > threshold) / scale**2
    if t in (173, 200):
        # Distant targets are just a few dozen pixels across. Insist on
        # local contrast concentrated at the projected aircraft centre.
        outside = np.count_nonzero(nearby > threshold) / scale**2 - changed
        assert changed > .75 * outside, (i, name, changed, outside)
    print(f'Frame {i:02}  {name:8}  {phase:8}  ({x}, {y})  {changed:.0f} changed pixels at 1600 equivalent')
    assert changed >= minimum, (i, name, changed, threshold)
print(f'Verified {count} frames in {run}, five Blue types, gear and propeller motion, no duplicate observer or changed decisions.')
