"""Check the watch written by navigation or a live PIR issue under the pointer."""
import argparse
import json
from pathlib import Path

from PIL import Image, ImageStat

if not __debug__:
    raise SystemExit('Enable assertions for this test.')
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('run', type=Path)
parser.add_argument('test', choices=['operations', 'boundary'])
parser.add_argument('--uhd', action='store_true')
args = parser.parse_args()
run = args.run
navigate = args.test == 'operations'
expected = 12 if navigate else 3
size = (3840, 2160) if args.uhd else (1600, 900)
assert not (run/'Failure.txt').exists()
slot = run/(run/'Current.txt').read_text().strip()
assert slot.parent == run and not list(run.rglob('Frame-*.png'))
watch = json.loads((slot/'Watch.txt').read_text(encoding='utf-8-sig'))
assert watch['seed'] == 42 and watch['time'] == watch['high'] == (27000 if navigate else 9000)
record = watch['record']
assert not record['shots'] and not record['reports'] and not record.get('airReports')
assert len(record['orders']) == record['seq'] == (0 if navigate else 1)
if not navigate:
    order = record['orders'][0]
    assert (order['pir'], order['asset'], order['t'], order['profile']) == ('PIR-4', 'MQ9-1', 9000, 'close')
assert set(run.glob('QA-*.png')) == {run/f'QA-{n:02}.png' for n in range(1, expected+1)}
for n in range(1, expected+1):
    with Image.open(run/f'QA-{n:02}.png') as image:
        assert image.size == size and ImageStat.Stat(image.convert('L')).stddev[0] > 8, n
print(f'{args.test} verified in {expected} views at {size} with {record["seq"]} recorded decisions.')
