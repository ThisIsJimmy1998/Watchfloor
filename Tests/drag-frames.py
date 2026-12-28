"""Check -WatchSensorQA -WatchDragQA controller gestures and motion in the rendered feed."""
import argparse
import json
from math import cos, radians, sin, tan
from pathlib import Path
import re

import numpy as np
from PIL import Image

from steering_optics import basis
from feed_pixels import warning_box, warning_clock, warning_red


def axes(row):
    if not row['free']:
        return basis(row)  # holding pad, including suspension roll
    p, y = map(radians, (row['el'], row['az']))
    return np.array([[cos(p)*cos(y), cos(p)*sin(y), sin(p)],
                     [-sin(y), cos(y), 0.],
                     [-sin(p)*cos(y), -sin(p)*sin(y), cos(p)]])


def motion(before, moved, idle, a, b, planar=False):
    # Compare the same rays, excluding the HUD, in the unscaled player captures.
    # A frozen image, an inverted gesture and an idle camera still following
    # the cursor must each fail, even if the telemetry looks plausible.
    h, w = before.shape
    step = max(2, round(w/640))
    y, x = np.mgrid[round(.28*h):round(.79*h):step, round(.16*w):round(.73*w):step]
    if planar:
        u = x + w*(a['x']-b['x'])/a['span']
        v = y + w*(a['z']-b['z'])/a['span']
    else:
        f = w*.5/tan(radians(a['raster']*.5))
        rays = np.stack((np.full_like(x, f, dtype=float), x+.5-w*.5, h*.5-y-.5), axis=-1)
        q = rays @ (axes(a) @ axes(b).T)
        u = w*.5-.5+f*q[..., 1]/q[..., 0]
        v = h*.5-.5-f*q[..., 2]/q[..., 0]
    mask = ((u > .14*w) & (u < .83*w) & (v > .25*h) & (v < .84*h) &
            (abs(x-.5*w) > .08*w) & (abs(u-.5*w) > .08*w))
    assert mask.sum() > 3000, 'insufficient overlapping picture'
    y, x, v, u = (z[mask] for z in (y, x, v, u))
    old = before[y, x].astype(float)
    now = moved[y, x].astype(float)

    def error(d):
        return np.minimum(abs(d-np.median(d)), 40.).mean()

    def align(px, py):
        ix, iy = px.astype(int), py.astype(int)
        dx, dy = px-ix, py-iy
        top = (1-dx)*moved[iy, ix] + dx*moved[iy, ix+1]
        bottom = (1-dx)*moved[iy+1, ix] + dx*moved[iy+1, ix+1]
        return error(old-((1-dy)*top+dy*bottom))

    return error(old-now), align(u, v), error(now-idle[y, x])


def check(run, size):
    def load(path):
        return json.loads(path.read_text(encoding='utf-8-sig'))

    def image(n):
        with Image.open(run/f'QA-{n:02}.png') as frame:
            assert frame.size == size, (n, frame.size)
            return np.asarray(frame.convert('L'))

    assert not (run/'Failure.txt').exists()
    steps = range(1, 21)
    for ext in ('png', 'json'):
        assert set(run.glob(f'QA-*.{ext}')) == {run/f'QA-{n:02}.{ext}' for n in steps}
    rows = {n:load(run/f'QA-{n:02}.json') for n in steps}
    for n, r in rows.items():
        first = rows[1 if n < 12 else 12]
        assert r['step']==n and r['time']==(14785 if n < 12 else 15210)
        assert r['asset']==('LEGION-6' if n <= 5 else 'MQ9-3')
        assert r['slot']==first['slot'] and r['score']==first['score']
        assert r['lock']==(n in (1,5,6,11,12,14,20)), (n, r)
        assert r['free']==(13 <= n <= 19) and r['heading']==(n==14), (n, r)
        assert r['capture']==(n <= 5 or n in (12,20))
        assert abs(r['aspect']-size[1]/size[0]) < 1e-5 and r['raster'] > 0
        with Image.open(run/f'QA-{n:02}.png') as frame:
            assert frame.size == size
            frame.verify()
        if n <= 5:
            assert abs(r['span']-1400.) < .05
            frac = -.12 if n in (3,4) else 0.
            assert abs(r['x']-frac*r['span']) < .05 and abs(r['z']-.5*frac*r['span']) < .05, (n,r)
        elif n <= 11 or 14 <= n <= 19:
            field = n <= 11
            base = rows[6 if field else 14]
            f = 67. if field else 26.
            yaw = (r['az']-base['az']+180.)%360.-180.
            travel = n in (9,10,16,17,18,19)
            elevation = base['el']+(.06*f if travel else 0.)
            if n >= 18:
                elevation = 14.-(.06*f if n==19 else 0.)
            assert abs(r['fov']-f) < .001 and abs(r['raster']-f) < .001
            assert abs(yaw+(.12*f if travel else 0.)) < .002, (n, yaw)
            assert abs(r['el']-elevation) < .002, (n, r['el'], elevation)
    assert abs(rows[14]['el']) < .002 and abs(rows[13]['fov']-26) < .001
    for k in ('az','el','fov','span','x','z'):
        assert abs(rows[12][k]-rows[20][k]) < .002, ('return to cue', k)
    # The clock owns the playback state. The lower left now has just
    # the target count on the pad and in the airborne navigation view.
    scale = size[0]/1600
    timer = None
    for n in (6, 8, 11, 12, 13, 14, 16, 19, 20):
        with Image.open(run/f'QA-{n:02}.png') as frame:
            def crop(box):
                return np.asarray(frame.crop(tuple(round(c*scale) for c in box)).convert('RGB'), dtype=np.int16)
            if n <= 11 or rows[n]['free']:
                info = crop((37, 825, 358, 855))
                r, g, b = np.moveaxis(info, 2, 0)
                aqua = (g > 145) & (g > r+27) & (b > 134) & (b > r+22)
                assert aqua.sum() > 56*scale**2, (n, 'missing target count')
                assert warning_red(info).sum() < 30*scale**2, (n, 'duplicate red Live badge')
            if n >= 12:
                current = warning_clock(crop(warning_box(False)), False)
                if timer is not None:
                    assert (timer != current).sum() < 20*scale**2, (n, 'paused loss timer changed')
                timer = current
    assert rows[1]['slot'] != rows[12]['slot']
    assert (run/'Current.txt').read_text().strip()==rows[12]['slot']
    for n in (1,12):
        assert re.fullmatch(r'[0-9A-Fa-f]{32}', rows[n]['slot'])
        slot = run/rows[n]['slot']
        save = load(slot/'Watch.txt')
        log = save['record']
        assert save['time']==save['high']==rows[n]['time'] and save['seed']==42
        assert not log['shots'] and not log['reports'] and not list(slot.glob('Frame-*'))
        assert len(log['orders'])==int(n==12) and len(log.get('intercepts',[]))==int(n==12)
        if n==12:
            call, = log['intercepts']
            assert (call['asset'],call['choice'],call['t'])==('MQ9-3','proceed',15210)
    for i, j, name in ((2,3,'orbital'),(8,9,'pad'),(15,16,'airborne')):
        start = image(i)
        shift, aligned, idle = motion(start, image(j), image(j+1), rows[i], rows[j], i==2)
        print(f'{name} movement {shift:.2f}, ray-aligned {aligned:.2f}, released {idle:.2f}')
        assert shift > 1. and aligned < .75*shift and idle < .55*shift, name
        if i==8:
            h, w = start.shape
            middle = np.s_[round(.3*h):round(.77*h),round(.2*w):round(.8*w)]
            diff = start[middle].astype(float)-image(7)[middle]
            assert np.minimum(abs(diff),40.).mean() < .4*shift, 'HUD press moved the field'
    print('20 drag frames verified, including HUD exclusion, release, pitch stop, red reminder and cue return', size)


if __name__=='__main__':
    if not __debug__:
        raise SystemExit('Assertions must be enabled')
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('run', type=Path)
    parser.add_argument('--uhd', action='store_true')
    args = parser.parse_args()
    check(args.run, (3840,2160) if args.uhd else (1600,900))
