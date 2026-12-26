"""Check rendered WatchVariants subjects and motion. Run in addition to frames.py.

Pass --reference <reviewed run> for a structural comparison of each subject.
Alternatively use --reference <previous report.json> for the compact baseline.
Only use a reference from the same camera and scenery revision.
"""
import argparse
import json
import math
from pathlib import Path
import sys

import numpy as np
from PIL import Image

ROOT = next(p for p in Path(__file__).resolve().parents if (p/'Tests/variant_views.py').exists())
sys.path.insert(0, str(ROOT/'Tests'))
from variant_views import looks, verify_views

WIDTHS = {cue['step']:cue['width'] for cue in looks()}


def check(condition, message):
    if not condition:
        raise ValueError(message)


def point(rec):
    # Orbital scenes face north. The selected airfield views are oblique and
    # follow the aircraft's ground point. Estimate the vertical displacement in
    # an intentionally generous aperture, not an exact screen projection.
    o = rec['object']
    scale = 1600 / rec['width']
    return (800 + scale * (o['x'] - rec['panX']),
            450 + scale * (o['z'] - rec['panZ'] - .85 * o.get('alt', 0)))


def read(run, rec, size):
    with Image.open(run / f"QA-{rec['step']}.png") as img:
        check(img.size == size, f'wrong resolution {img.size}')
        scale = size[0] / 1600
        x, y = (round(c*scale) for c in point(rec))
        d = round(90*scale)
        check(d <= x <= size[0]-d and d <= y <= size[1]-d, 'outside sensor')
        return np.asarray(img.crop((x-d,y-d,x+d,y+d)).convert('RGB'), dtype=np.int16)


def blocks(rgb):
    # Suppress film grain and radar speckle before measuring local detail.
    y = rgb @ np.array([.299, .587, .114], dtype=np.float32)
    k = len(y)//36
    return y.reshape(36,k,36,k).mean(axis=(1,3))


def signature(rec, rgb):
    # The native minimum lens width increases at 4K for some sensors.
    # Average the same world footprint at either resolution, leaving the
    # larger on-screen neighborhood for the independent visibility checks.
    center = len(rgb)//2
    d = min(center, round(center * WIDTHS[rec['step']] / rec['width']))
    cut = slice(center-d,center+d)
    y = rgb[cut,cut] @ np.array([.299, .587, .114], dtype=np.float32)
    edges = np.rint(np.linspace(0,len(y),19)).astype(int)
    widths = np.diff(edges)
    sums = np.add.reduceat(np.add.reduceat(y,edges[:-1],axis=0),edges[:-1],axis=1)
    return (sums/np.outer(widths,widths)).flatten()


def color_center(rgb, kind):
    # Relative channel tests for blue-grey fighters on concrete, light UAV
    # wings on the apron, and the cruiser deck on dark sea. These measure
    # color features in specific review shots, not general model recognition.
    r,g,b = np.moveaxis(rgb, 2, 0)
    if kind == 'fighter':
        mask = (b-r >= 2) & (np.minimum.reduce([r,g,b]) > 45)
        minimum, maximum, radius = 1200, 23000, 55
    elif kind == 'uav':
        mask = (b-r > -12) & (b > 175)
        minimum, maximum, radius = 75, 2400, 30
    elif kind == 'cruiser':
        mask = np.minimum.reduce([r,g,b]) > 83
        minimum, maximum, radius = 1700, 16000, 24
    else:
        return None
    scale = len(rgb)/180
    yy, xx = np.nonzero(mask)
    area = len(xx)/(scale**2)
    check(minimum <= area <= maximum, f'{kind} pixel count {area:.0f} out of range')
    dx, dy = xx.mean()/scale - 90, yy.mean()/scale - 90
    check(math.hypot(dx,dy) <= radius, f'{kind} misaligned by ({dx:.1f}, {dy:.1f})')
    return (float(dx),float(dy),area)


def inspect(rec, rgb, ref=None):
    scale = len(rgb)/180
    y = blocks(rgb)
    span = float(np.ptp(np.percentile(y,[1,99])))
    median = float(np.median(y))
    check(3 < median < 246, 'clipped center')
    # Only the open-water dawn LHD has very little available light.
    dark = rec['key']=='SORTIE' and rec['variant']=='benign' and rec['mode']=='EO'
    check(y.std() > (1.6 if dark else 4) and span > (8 if dark else 24),
          f'insufficient subject contrast ({span:.1f})')
    a,b = (np.abs(np.diff(y, axis=i)).mean() for i in (0,1))
    check(min(a,b) > .5 and max(a,b) < 5*min(a,b), 'striped or featureless center')
    chroma = float(np.ptp(rgb,axis=2).mean())
    check(chroma < 1 if rec['mode']=='SAR' else chroma > .5, 'unexpected sensor color')
    sig = signature(rec,rgb)
    o = rec['object']
    metric = dict(step=rec['step'], key=rec['key'], variant=rec['variant'], mode=rec['mode'],
                  kind=o['kind'], t=rec['t'], median=round(median,2), span=round(span,2),
                  expected=[round(v,2) for v in point(rec)], signature=np.rint(sig).astype(int).tolist())
    if o.get('phase') or 'kn' in o:
        metric['object'] = o
    feature = color_center(rgb, o['kind'])
    if feature:
        dx,dy,area = feature
        x,y0 = point(rec)
        metric.update(measured=[round(round(x*scale)/scale+dx,2),
                                round(round(y0*scale)/scale+dy,2)], area=round(area))
    if ref is not None:
        check(np.std(ref) > 0, 'blank reference')
        corr = float(np.corrcoef(sig,ref)[0,1])
        check(corr > .65, f'subject mismatch (correlation {corr:.3f})')
        metric['reference_correlation'] = round(corr,6)
    return metric


def motion(records, metrics):
    for n in [*range(68,77), *range(79,82), 86,87]:
        a,b = records[n-1],records[n]
        before,after = metrics[n-1],metrics[n]
        o,p = a['object'],b['object']
        delta = math.hypot(p['x']-o['x'], p['z']-o['z'])
        change = np.mean(np.abs(np.subtract(before['signature'],after['signature'])))
        check(b['t'] > a['t'] and delta > 5, f'frame {n} stationary')
        if n < 85:
            check(change > 2, f'frame {n} frozen')
        after.update(seconds=b['t']-a['t'], displacement_m=round(delta,2),
                     aperture_change=round(float(change),2))
        if n in (86,87):
            # The same ship must have moved in the right direction in the
            # pixels, even if the sidecars were updated independently.
            shift = np.subtract(after['measured'],before['measured'])
            predicted = np.subtract(after['expected'],before['expected'])
            error = np.linalg.norm(shift-predicted)
            check(error < 18, f'frame {n} cruiser displacement error {error:.1f} px')
            check(np.corrcoef(before['signature'],after['signature'])[0,1] > .65,
                  f'frame {n} different ship or missing deck')
            after.update(shift_px=shift.round(2).tolist(), shift_error_px=round(float(error),2))
    check(metrics[71]['measured'][1] > metrics[72]['measured'][1]+55 and
          metrics[72]['measured'][1] > metrics[73]['measured'][1]+22 and
          metrics[75]['measured'][1] > metrics[74]['measured'][1]+90,
          'fighter climb or return missing from images')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('run', type=Path)
    parser.add_argument('--reference', type=Path)
    parser.add_argument('--output', type=Path)
    parser.add_argument('--uhd', action='store_true')
    args = parser.parse_args()
    check(__debug__, 'Python optimization disables variant_views assertions')
    records = {n:json.loads((args.run/f'QA-{n}.json').read_text()) for n in range(54,98)}
    verify_views(list(records.values()))
    size = (3840,2160) if args.uhd else (1600,900)
    refs = {}
    if args.reference and args.reference.is_file():
        refs = {m['step']:m for m in json.loads(args.reference.read_text())['frames']}
        check(set(refs) == set(records), 'incomplete reference')
    elif args.reference:
        with Image.open(args.reference/'QA-54.png') as first:
            ref_size = first.size
        check(ref_size in ((1600,900),(3840,2160)), 'unexpected reference size')
        ref_rows = {n:json.loads((args.reference/f'QA-{n}.json').read_text()) for n in records}
        verify_views(list(ref_rows.values()))
    metrics, seen = {}, set()
    for n,rec in records.items():
        try:
            baseline = None
            if refs:
                check(all(refs[n][k] == rec[k] for k in ('key','variant','mode','t')), 'wrong reference')
                baseline = refs[n]['signature']
            elif args.reference:
                r = ref_rows[n]
                check(r['mode'] == rec['mode'], 'reference sensor changed')
                baseline = signature(r, read(args.reference,r,ref_size))
            metric = inspect(rec, read(args.run,rec,size), baseline)
            # A moving ship can retain an identical local signature when
            # translated. A duplicate at the same screen position is suspect.
            sig = (tuple(metric['signature']),tuple(round(c/20) for c in point(rec)))
            check(sig not in seen, 'duplicated subject aperture')
            seen.add(sig)
            metrics[n] = metric
        except ValueError as exc:
            raise ValueError(f'frame {n}: {exc}') from exc
    motion(records,metrics)
    if args.output:
        args.output.write_text(json.dumps(dict(resolution=size, coordinates='1600x900 equivalent',
                                              frames=list(metrics.values())))+'\n')
    for n,m in metrics.items():
        if 'measured' in m:
            print(f"{n} {m['kind']:8s} {m['object'].get('phase',''):8s} {m['measured']} "
                  f"{m.get('displacement_m','-')} m   local delta {m.get('aperture_change','-')}")
        if m['mode']=='EO' and m['median'] < 15:
            print(f"Dim view {n}, local median {m['median']}/255")
    if args.reference:
        print('Minimum reference correlation', min(m['reference_correlation'] for m in metrics.values()))
    print(f'Checked 44 subject apertures at {size}, 30 PIR answers, fighter and UAV stages and cruiser motion.')


if __name__=='__main__':
    main()
