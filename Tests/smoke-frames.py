"""Validate the optional paired EO and thermal screen images and report CPU frame intervals."""
import argparse
import json
import re
from pathlib import Path
import numpy as np
from PIL import Image

# Seed 38, MQ9-1, 23770, 1700 m span, 47.42502 degrees. Projected with
# the original 64x64 coverage, original puffs and sea-level depth limit.
# Each character is a 1/32 by 1/18 image cell. At least 90% of # samples
# exceed .70 opacity on IR as well as EO. 'e' is dense on EO only.
# Dots have maximum predicted opacity below .001. Ignore the boundaries.
GRID = """
.............-------ee-e----....
...........-----eee#####ee---...
........------ee#########ee---..
......----e-ee############e--...
.....----ee###############e--...
...----eeee###############e--...
..----ee#################ee--...
.----ee##################e---...
---ee###################ee---...
--ee#################eeee---....
-ee##########eee##eeeee-----....
eeee####eeeeeeeeeeee------......
##eee###eee----eeee-------......
#######ee---------------........
eeee#eeee--------------.........
#eeeeee----.---------...........
eeeeee----......................
eeee-----.......................
""".split()
assert len(GRID) == 18 and all(len(line) == 32 for line in GRID)
zones = np.repeat(np.repeat(np.array([list(line) for line in GRID]), 25, axis=0), 25, axis=1)


def frame(path, size):
    with Image.open(path) as img:
        assert img.size == size, (path, img.size)
        view = img.convert('RGB').resize((800, 450), Image.Resampling.BOX)
        pixels = np.asarray(view, dtype=np.int16)
    assert pixels.std() > 2., 'empty exposure'
    return pixels


def compare(visible, hidden, band):
    change = np.abs(visible-hidden).max(axis=2)
    dense = zones == '#'
    if band == 'EO':
        dense |= zones == 'e'
    clear = zones == '.'
    noise = float(np.quantile(change[clear], .95))
    threshold = max(4., noise + 2.)
    active = change > threshold
    signal, background = active[dense].mean(), active[clear].mean()
    print(f'{band} ΔRGB>{threshold:.0f} in {signal:.1%} of dense cells, {background:.1%} clear. '
          f'95th percentile clear-cell delta {noise:.1f}.')
    assert noise < 18, 'scene changed outside the projected screen'
    assert signal > background + .10, 'missing or unregistered obscurant'
    # Compare two separated regions. A single plume, overlay or timestamp
    # change must not suffice to pass with two other screens missing.
    for half in (slice(None,400), slice(400,None)):
        support = dense[:,half]
        assert active[:,half][support].mean() > background+.06, 'screen missing from one side'


def verify(run, size):
    assert not (run / 'Failure.txt').exists()
    names = {f'QA-{k:02}.png' for k in range(1,5)}
    assert {p.name for p in run.glob('QA-*.png')} == names
    slot = (run / 'Current.txt').read_text().strip()
    assert re.fullmatch('[a-fA-F0-9-]{32,36}',slot)
    watch = run / slot
    assert watch.parent == run and not list(watch.glob('Frame-*'))
    state = json.loads((watch/'Watch.txt').read_text())
    assert state['seed'] == 38 and state['time'] == 23770
    log = state['record']
    assert len(log['orders']) == 1 and not log['shots'] and not log['reports']
    order = log['orders'][0]
    assert (order['asset'],order['pir'],order['profile'],order['t']) == ('MQ9-1','PIR-1','close',0)
    screens = [(-330,20,560,24),(520,190,380,14),(60,240,420,14)]
    for index, mode in [(1,'EO'),(3,'IR')]:
        ms = []
        for step in [index, index+1]:
            rec = json.loads((run/f'QA-{step:02}.json').read_text())
            assert rec['step'] == step and rec['visible'] == (step%2==0)
            assert rec['slot'] == slot and rec['seed'] == 38 and rec['t'] == 23770
            assert (rec['asset'],rec['pir'],rec['site'],rec['mode']) == ('MQ9-1','PIR-1','DREDGE',mode)
            assert abs(rec['field']-1700.) < .1 and max(abs(rec['panX']),abs(rec['panZ'])) < .01
            assert abs(rec['azimuth']-47.42502)<.01 and abs(rec['elevation']-40.12192)<.01
            assert [(x['x'],x['z'],x['r'],x['n']) for x in rec['screens']] == screens
            samples = rec['intervalMs']
            assert len(samples)==9 and all(np.isfinite(v) and v>0 for v in samples)
            ms.append(float(np.median(samples)))
        off = frame(run/f'QA-{index:02}.png',size)
        on = frame(run/f'QA-{index+1:02}.png',size)
        print(f'{mode} settled wall intervals, off {ms[0]:.2f} ms, on {ms[1]:.2f} ms, '
              f'ratio {ms[1]/ms[0]:.2f}×. Nine intervals each.')
        compare(on,off,mode)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('run',type=Path)
    parser.add_argument('--uhd',action='store_true')
    options = parser.parse_args()
    verify(options.run,(3840,2160) if options.uhd else (1600,900))
