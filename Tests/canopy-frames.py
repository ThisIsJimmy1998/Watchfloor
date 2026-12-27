"""Check the optional optical glass comparison on the existing traffic frames."""
import argparse
import json
import math
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter


def project(record, width, height):
    # Invert the recorded 3 m airframe anchor, with the same residual roll
    # as Sensor.cpp, for a lens registration independent of screen corners.
    contact, = record['contacts']
    row, t = contact['row'], record['t']
    assert row['pitch'] == row['bank'] == row['agl'] == 0 and row['gear'] == 1
    dx, dy = row['x']-35., row['y']+68.
    pitch = math.radians(record['elevation'])
    bank = math.radians(.13*math.sin(t*1.83)+.04*math.cos(t*5.1)+.065*.085*math.sin(t*41))
    c, s, cp, sp = math.cos(bank), math.sin(bank), math.cos(pitch), math.sin(pitch)
    focal = .5*width/math.tan(math.radians(record['fov']*.5))
    u, v = (contact['u']-.5)*width/focal, (.5-contact['v'])*height/focal
    lat, up = u*c+v*s, -u*s+v*c
    forward = cp-up*sp
    yaw = math.atan2(dy, dx)-math.atan2(lat, forward)
    eye = 3.-math.hypot(dx, dy)*(sp+up*cp)/math.hypot(forward, lat)
    assert 1.1 < eye < 1.5
    ca, sa = math.cos(yaw), math.sin(yaw)
    angle = math.radians(row['yaw'])
    co, si = math.cos(angle), math.sin(angle)

    def screen(xyz):
        x, z, y = np.asarray(xyz).T
        x, y = dx+co*x-si*y, dy+si*x+co*y
        depth = x*ca+y*sa
        a, b = y*ca-x*sa, (z-eye)*cp-depth*sp
        k = focal/(depth*cp+(z-eye)*sp)
        return np.stack([width*.5+k*(a*c-b*s), height*.5-k*(a*s+b*c)], axis=-1)

    assert np.linalg.norm(screen([0., 3., 0.])-[contact['u']*width, contact['v']*height]) < .001
    return row, screen


def footprint(record, size):
    row, screen = project(record, *size)
    name = 'visit_'+row['type'].lower()
    raw = Path('Content/Art/Models', name+'.wfr').read_bytes()
    n = int.from_bytes(raw[4:8], 'little')
    first = n-55*37
    xyz = np.ndarray((n, 3), '<f4', raw, 12, (24, 4))[first:]
    faces = np.frombuffer(raw, '<u4', offset=12+n*24).reshape(-1, 3)[-3888:].astype(int)-first
    assert faces.min() == 0 and faces.max() == len(xyz)-1
    xy = screen(xyz)
    margin = math.ceil(.012*size[0])
    lo = np.floor(xy.min(0)).astype(int)-margin
    hi = np.ceil(xy.max(0)).astype(int)+margin
    assert (lo > 0).all() and (hi < size).all()
    shape = Image.new('L', tuple(hi-lo))
    draw = ImageDraw.Draw(shape)
    for tri in (xy-lo)[faces]:
        draw.polygon(tri.ravel().tolist(), fill=1)
    inner = np.asarray(shape.filter(ImageFilter.MinFilter(3))) > 0
    surround = np.asarray(shape.filter(ImageFilter.MaxFilter(13))) == 0
    # Original pilot() helmet station in traffic-aircraft.js, including
    # the F-22's wider gold-tinted bubble. Never learn it from the pixels.
    x, y, length, high = {'F16': (4.93, 2.399, 3.48, .716), 'F22': (6.85, 2.65, 3.76, .741),
                          'F35': (5.94, 2.53, 3.32, .68)}[row['type']]
    head = np.array([x-length*.464, y+high*.668+.017, 0.])
    cx, cy = screen(head)-lo
    r = np.linalg.norm(screen(head+[0., high*.209, 0.])-screen(head))
    yy, xx = np.ogrid[:inner.shape[0], :inner.shape[1]]
    helmet = inner & ((xx+.5-cx)**2+(yy+.5-cy)**2 < r*r)
    assert inner.sum() > 800 and helmet.sum() > 65
    return tuple([*lo, *hi]), inner, helmet, surround


def verify(shot, inner, helmet, surround, control, live, blank0, blank1):
    delta = np.abs(live-control)
    blank = np.abs(blank0-blank1)
    active = (delta[inner] >= 6).mean()
    seat = (delta[helmet] >= 6).mean()
    spill = (delta[surround] >= 6).mean()
    empty = (blank[inner] >= 6).mean()
    detail = np.ptp(np.percentile(live[inner], [10, 90]))
    print('QA-%02d   glass %.1f%%   helmet %.1f%%   surround %.1f%%   empty %.1f%%   range %.1f' %
          (shot, 100*active, 100*seat, 100*spill, 100*empty, detail))
    assert active > .21 and seat > .16, (shot, 'no optical change over the cockpit and pilot')
    assert spill < .04 and empty < .025, (shot, 'off-target pixels or unpaired background')
    assert detail > 8., (shot, 'flat fill over the cockpit')


def run(baseline, live):
    for i in (1, 3, 9, 15):
        pictures = []
        for j in (i, i+1):
            records = []
            for folder in (baseline, live):
                meta = json.loads((folder/f'QA-{j:02}.json').read_text(encoding='utf-8-sig'))
                meta.pop('slot')
                assert meta['step'] == j and meta['control'] == j-i and not meta['capture']
                records.append(meta)
                with Image.open(folder/f'QA-{j:02}.png') as src:
                    if not pictures:
                        size = src.size
                        assert size in ((1600, 900), (3840, 2160))
                        box, inner, helmet, surround = footprint(meta, size)
                    assert src.size == size
                    pictures.append(np.asarray(src.crop(box).convert('L'), dtype=np.int16))
            assert records[0] == records[1], (j, 'camera or aircraft pose changed')
        verify(i, inner, helmet, surround, *pictures)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('opaque', type=Path)
    parser.add_argument('glass', type=Path)
    args = parser.parse_args()
    run(args.opaque, args.glass)
