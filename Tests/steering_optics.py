"""Fit the horizontal lens directly to two native rotations of the same airfield."""
from math import cos, radians, sin, tan

import numpy as np
from PIL import Image


def basis(row):
    # Paused holding camera, including the small common residual bank
    # in PointCamera. Use the reported attitude but no assumed lens angle.
    p, y = map(radians, (row['el'], row['az']))
    t = row['time']
    r = radians(.13*sin(t*1.83) + .04*cos(t*5.1) + .065*.085*sin(t*41.))
    cp, cy, cr, sp, sy, sr = cos(p), cos(y), cos(r), sin(p), sin(y), sin(r)
    return np.array([[cp*cy, cp*sy, sp],
                     [sr*sp*cy-cr*sy, sr*sp*sy+cr*cy, -sr*cp],
                     [-cr*sp*cy-sr*sy, -cr*sp*sy+sr*cy, cr*cp]])


def fit_angle(source, target, before, after, pitch):
    h, w = source.shape
    step = max(3, round(w/500))
    # Avoid the rails, instruments and reticle. The yaw pair keeps the
    # distant skyline. The pitch pair samples the near ground below it.
    if pitch:
        y, x = np.mgrid[round(.65*h):round(.82*h):step, round(.16*w):round(.84*w):step]
        mask = np.abs(x-w*.5) > .12*w
    else:
        y, x = np.mgrid[round(.36*h):round(.70*h):step, round(.13*w):round(.55*w):step]
        mask = (np.abs(x-w*.5) > .08*w) & (np.abs(x-w*.28) > .11*w)
    x, y = x[mask], y[mask]
    original = source[y, x].astype(np.float32)
    x, y = x+.5-w*.5, h*.5-y-.5
    m = basis(before) @ basis(after).T
    u, v, z = x*m[1, 0]+y*m[2, 0], x*m[1, 1]+y*m[2, 1], x*m[1, 2]+y*m[2, 2]

    def error(angle):
        # Rotate each sampled ray into the other camera, then compare
        # against bilinear luminance from that actual image.
        f = w*.5/tan(radians(angle*.5))
        scale = f/(u+m[0, 0]*f)
        px = w*.5-.5+(v+m[0, 1]*f)*scale
        py = h*.5-.5-(z+m[0, 2]*f)*scale
        ok = ((px > 0) & (px < w-1) & (py > .10*h) & (py < .865*h) &
              ((np.abs(px-w*.5) > .07*w) | (np.abs(py-h*.5) > .08*h)))
        if np.count_nonzero(ok) < original.size*.5:
            return float('inf')
        px, py = px[ok], py[ok]
        ix, iy = px.astype(np.int32), py.astype(np.int32)
        dx, dy = px-ix, py-iy
        a = (1-dx)*target[iy, ix] + dx*target[iy, ix+1]
        b = (1-dx)*target[iy+1, ix] + dx*target[iy+1, ix+1]
        d = original[ok] - ((1-dy)*a+dy*b)
        # A small common exposure shift and isolated moving objects must
        # not dominate the estimate from the fixed terrain.
        return np.minimum(np.abs(d-np.median(d)), 32.).mean()

    coarse = min(range(52, 94), key=error)
    best, field = min((error(a), a) for a in np.arange(coarse-1, coarse+1.01, .05))
    separation = min(error(field-1), error(field+1))-best
    return field, best, separation


def verify_angle(run, rows):
    def luma(n):
        with Image.open(run/f'QA-{n:02d}.png') as frame:
            return np.asarray(frame.convert('L'))

    base = luma(11)
    h, w = base.shape
    assert abs(rows[11]['aspect']-h/w) < 1e-5
    assert abs(rows[11]['fov']-67.) < .001
    for n, axis in ((12, 'pitch'), (14, 'yaw')):
        angle, residual, gap = fit_angle(base, luma(n), rows[11], rows[n], n==12)
        assert abs(rows[n]['fov']-rows[11]['fov']) < .001
        assert abs(angle-rows[n]['fov']) < .25, (axis, angle, rows[n]['fov'])
        assert residual < 9 and gap > .6, (axis, residual, gap)
        print(f'{axis} fitted horizontal field {angle:.2f}°, residual {residual:.2f}, one-degree margin {gap:.2f}')
