"""From a native project root, check a private 3840x2160 TrafficRun. Reads images only."""
import argparse
import json
import math
from pathlib import Path

import numpy as np
from PIL import Image

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('run', type=Path)
parser.add_argument('--baseline', action='store_true', help='expect the pre-animation stationary rims')
parser.add_argument('--viewer', type=Path, help='write a new local-only inspection HTML file')
args = parser.parse_args()
models = Path('Content/Art/Models')


def vertices(name):
    raw = (models/(name+'.wfr')).read_bytes()
    assert raw[:4] == b'WFR1'
    count = int.from_bytes(raw[4:8], 'little')
    return np.frombuffer(raw, offset=12, count=6*count, dtype='<f4').reshape(-1, 6)[:, [0, 2, 1]].astype(float)


def meta(n):
    return json.loads((args.run/f'QA-{n:02}.json').read_text(encoding='utf-8-sig'))


def image(n):
    with Image.open(args.run/f'QA-{n:02}.png') as src:
        assert src.size == (3840, 2160)
        return np.asarray(src.convert('L'), dtype=np.int16)


def projection(m):
    # Reconstruct the holding lens from the signed telemetry. Recover the
    # camera Z from the aircraft's recorded three-metre anchor, never a
    # wheel or a detected image feature. Ground at the eye can be graded.
    contact, = m['contacts']
    obj, t = contact['row'], m['t']
    assert obj['agl'] == obj['pitch'] == obj['bank'] == 0 and obj['gear'] == 1
    yaw = math.radians(obj['yaw'])
    c, s = math.cos(yaw), math.sin(yaw)
    body = np.array([[c, s, 0], [-s, c, 0], [0, 0, 1]])
    location = np.array([obj['x']-35., obj['y']+68., 0.])
    az = math.radians(m['azimuth'] - {'MQ9-1':206.64685, 'MQ9-3':92.52698}[m['asset']])
    el = math.radians(m['elevation'])
    ca, sa, ce, se = math.cos(az), math.sin(az), math.cos(el), math.sin(el)
    lens = 1920/math.tan(math.radians(.5*m['fov']))
    roll = math.radians(.13*math.sin(t*1.83)+.04*math.cos(t*5.1)+.065*.085*math.sin(t*41))
    cr, sr = math.cos(roll), math.sin(roll)
    forward = location[0]*ca + location[1]*sa
    angle = ((.5-contact['v'])*2160*cr - (contact['u']-.5)*3840*sr)/lens
    location[2] = forward*(se+angle*ce)/(ce-angle*se)-3.
    assert 1.1 < -location[2] < 1.5

    def project(points):
        x, y, z = np.moveaxis(points@body+location, -1, 0)
        d = x*ca+y*sa
        dy, dz = y*ca-x*sa, z*ce-d*se
        scale = lens/(d*ce+z*se)
        return np.stack((1920+(dy*cr-dz*sr)*scale, 1080-(dy*sr+dz*cr)*scale), axis=-1)

    anchor = [contact['u']*3840, contact['v']*2160]
    assert np.linalg.norm(project([0, 0, 3])-anchor) < .02
    return obj, project


def wheel_phase(luma, project):
    # Sample the eight 0.048R studs at the original .338R from the axle.
    # The two planes of the KC-130 main tires project differently as it
    # moves. Bilinear samples in plane coordinates undo that perspective.
    alpha = np.linspace(0, math.tau, 1440, endpoint=False)
    r = .58
    phases = []
    for cy in (-2.11, 2.11):
        for cx in (-.2759, -1.6041):
            ring = np.stack((cx+r*.338*np.sin(alpha), np.full_like(alpha, cy-.48*r*.72),
                             r+r*.338*np.cos(alpha)), axis=-1)
            x, y = project(ring).T
            i, j = x.astype(int), y.astype(int)
            dx, dy = x-i, y-j
            samples = (1-dy)*((1-dx)*luma[j, i]+dx*luma[j, i+1])+dy*((1-dx)*luma[j+1, i]+dx*luma[j+1, i+1])
            moment = 2*np.mean(samples*np.exp(8j*alpha))
            assert abs(moment) > 5., ('missing lug detail', cx, cy, abs(moment))
            phases.append(math.degrees(np.angle(moment))/8)
    return np.asarray(phases)


def prop_phase(luma, background, project, t):
    # Outer port KC-130 propeller, hub 1. Sample in front of the sky
    # above and below the wing to exclude the nacelle and the fuel tank.
    a = np.linspace(-math.pi, math.pi, 1440, endpoint=False)
    r = 1.61
    sweep = np.stack((np.full_like(a, 7.91), -10.29+r*np.sin(a), 4.867+r*np.cos(a)), axis=-1)
    x, y = np.rint(project(sweep)).astype(int).T
    change = (background[y, x]-luma[y, x]).clip(-10, 68)
    free = np.abs(np.cos(a)) > .74
    harmonic = 2*np.mean((change[free]-change[free].mean())*np.exp(6j*a[free]))
    assert abs(harmonic) > 6., ('missing six-blade exposure', t)
    phase = math.degrees(np.angle(harmonic))/6
    # aircraft-finish.js adds the same quadratic twist to each sector.
    expected = math.degrees(.44+t*38.021+.18*(r/2.06)**2)
    assert abs(math.remainder(phase-expected, 60.)) < 3., (t, phase, expected)
    return phase


contacts, hubs, props, stations = [], [], [], []
for n in range(1, 16, 2):
    scene, blank = meta(n), meta(n+1)
    assert scene['control'] == 0 and blank['control'] == 1
    for key in ('t', 'asset', 'contacts', 'azimuth', 'elevation', 'fov'):
        assert scene[key] == blank[key], (n, key)
    obj, project = projection(scene)
    live, control = image(n), image(n+1)
    for suffix in ('nose', 'port', 'starboard'):
        points = vertices('visit_'+obj['type'].lower()+'_'+suffix)
        assert abs(points[:, 2].min()) < .001
        uv = project(points[points[:, 2] < .0001])
        x, y = np.rint(uv[uv[:, 1].argmax()]).astype(int)
        x += 3 if uv[:, 0].mean() > x else -3
        rubber = np.s_[y-12:y-3, x-4:x+5]
        assert (control[rubber]-live[rubber]).mean() > 20., ('missing tread', n, suffix)
        # The first positive edge should be the tire meeting the runway,
        # not a stronger edge of the airframe shadow farther below.
        trace = live[y-9:y+8, x-4:x+5].mean(axis=1)
        edges = np.flatnonzero(np.diff(trace) > 8.)
        assert edges.size and abs(edges[0]-8.5) <= 3.5, ('tread edge', n, suffix, edges)
        contacts.append(edges[0]-8.5)
    if n in (11, 13):
        assert obj['type'] == 'KC130'
        stations.append(obj['x'])
        props.append(prop_phase(live, control, project, scene['t']))
        hubs.append(wheel_phase(live, project))
shift = math.remainder(props[1]-props[0], 60.)
predicted = math.remainder(math.degrees(7*38.021), 60.)
assert abs(shift-predicted) < 2., (shift, predicted)
print(f'{len(contacts)} landing gear contacts. Maximum measured tread edge offset {max(map(abs, contacts)):.1f} px.')
print(f'Outer propeller shift {shift:.2f} degrees, expected {predicted:.2f} degrees modulo 60.')
distance = stations[1]-stations[0]
assert abs(distance-31.21590675) < .001
observed = (hubs[1]-hubs[0]+22.5)%45.-22.5
rolling = math.remainder(math.degrees(distance/.58), 45.)
expected = 0. if args.baseline else rolling
errors = abs((observed-expected+22.5)%45.-22.5)
print(f'{distance:.4f} m runway travel. Predicted rolling lug shift {rolling:.2f} degrees modulo 45.')
print('Observed wheel shifts', np.round(observed, 2))
if args.viewer:
    # Keep the captures in their original private directory. This page
    # contains only local file references and measurements. No scripts.
    from html import escape
    rows = []
    for n in (11, 13):
        scene = meta(n)
        obj, project = projection(scene)
        centres = [(-.2759, -2.11, .58), (-1.6041, -2.11, .58),
                   (-.2759, 2.11, .58), (-1.6041, 2.11, .58)]
        cells = []
        for x, y, z in centres:
            u, v = project([x, y-.48*z*.72, z])
            radius = abs(v-project([x, y-.48*z*.72, z*2])[1])
            scale = 91/radius
            url = escape((args.run/f'QA-{n:02}.png').resolve().as_uri(), quote=True)
            cells.append(f'<td><div><img alt="Wheel detail" src="{url}" '
                         f'style="left:{114-u*scale:.3f}px;top:{106-v*scale:.3f}px;width:{3840*scale:.3f}px"></div></td>')
        rows.append(f'<tr><th>{obj["phase"].capitalize()}<br>{scene["t"]} s</th>{"".join(cells)}</tr>')
    headers = ''.join(f'<th>{x}</th>' for x in ('Port forward', 'Port aft', 'Starboard forward', 'Starboard aft'))
    angles = ''.join(f'<td>{a:.2f}°</td>' for a in observed)
    content = f'''<!doctype html><html lang="en"><meta charset="utf-8">
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src file:; style-src 'unsafe-inline'">
    <title>KC-130 wheel inspection</title><style>
    body{{background:#101b25;color:#ecf5fa;font:16px system-ui;margin:40px auto;width:1060px}}
    table{{border-spacing:8px}} th,td{{font-weight:500;text-align:center;line-height:1.5}}
    p{{color:#adcbdd}} div{{width:228px;height:212px;overflow:hidden;position:relative}} img{{position:absolute}}
    td{{color:#96e0ce}} h1{{font-weight:500;font-size:26px}}
    </style><h1>KC-130 main gear</h1><p>Frames 11 and 13 show {distance:.3f} m of travel.
    The expected lug movement is {rolling:.2f}° modulo 45°.</p>
    <table><tr><th>Time</th>{headers}</tr>{"".join(rows)}<tr><th>Shift</th>{angles}</tr></table>
    <p>Local inspection only. This page needs the original private TrafficRun on this computer.</p></html>'''
    import os
    with os.fdopen(os.open(args.viewer, os.O_CREAT|os.O_EXCL|os.O_WRONLY, 0o600), 'w', encoding='utf-8') as file:
        file.write(content)

assert np.median(errors) < 2.5 and errors.max() < 4., ('wheel rotation', observed, expected)
