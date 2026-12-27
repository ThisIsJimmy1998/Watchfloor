"""Check the parked optical feed at both solar horizon crossings, including the actual pixels."""
from pathlib import Path
import json
import sys
import numpy as np
from PIL import Image

if not __debug__:
    raise RuntimeError('Enable assertions for image verification.')
run = Path(sys.argv[1])
size = (3840, 2160) if '--uhd' in sys.argv[2:] else (1600, 900)
load = lambda path: json.loads(path.read_text(encoding='utf-8-sig'))
times = [14400, 32400, 35000, 35336, 35337, 35700, 36700, 39600, 50400,
         64800, 77400, 79100, 80200, 80587, 80588, 80900, 85000]
assert not (run/'Failure.txt').exists() and not list(run.rglob('Frame-*.png'))
assert len(list(run.glob('QA-*.png'))) == len(list(run.glob('QA-*.json'))) == len(times)
slot = run/(run/'Current.txt').read_text().strip()
watch = load(slot/'Watch.txt')
assert watch['time'] == watch['high'] == times[-1] and watch['seed'] == 42
for key in ('orders', 'airReports', 'shots', 'reports'):
    assert not watch['record'].get(key), key
sun, moon, frames = {}, {}, {}
for n, t in enumerate(times, 1):
    data = load(run/f'QA-{n:02}.json')
    assert data['step'] == n and data['t'] == t and data['mode'] == 'EO', data
    sun[n], moon[n] = data['solar']['elevation'], data['moon']['altitude']
    assert 0 <= data['moon']['lit'] <= 1 and 0 <= data['cloud'] <= 1
    assert -90 <= sun[n] <= 90 and -90 <= moon[n] <= 90
    with Image.open(run/f'QA-{n:02}.png') as image:
        assert image.size == size, (n, image.size, size)
        # Compare the view away from the bezel, including sky and pavement.
        crop = image.crop((size[0]//8, size[1]//6, 7*size[0]//8, 5*size[1]//6))
        frames[n] = np.asarray(crop.convert('RGB').resize((480, 240), Image.Resampling.BOX), dtype=np.float32)
    print(f'{n:02}  {t:5}  sun {sun[n]:7.3f}  moon {moon[n]:6.2f}  mean {frames[n].mean():6.2f}  contrast {frames[n].std():5.2f}')
assert sun[4] > 0 > sun[5] and sun[14] < 0 < sun[15]
assert moon[8] < 0 < moon[9] and moon[10] > 50
assert frames[1].mean() > frames[8].mean() + 25
assert frames[1].std() > 12 and frames[10].std() > 1
for n in (4, 14):
    assert abs(sun[n] - sun[n+1]) < .005
    error = np.abs(frames[n] - frames[n+1])
    print('Horizon', n, 'MAE', round(float(error.mean()), 2), '95th', np.percentile(error, 95))
    assert error.mean() < 4 and np.percentile(error, 95) < 12, n
print('Verified sunset and sunrise through the same parked EO camera without a logged decision.')
