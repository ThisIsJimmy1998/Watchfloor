"""Validate the native HUD and day-long WatchCellQA protocol in an isolated player."""
import json, sys
from pathlib import Path
from PIL import Image
root=Path(sys.argv[1])
dims=(3456,2168) if '--retina' in sys.argv else (3840,2160) if '--uhd' in sys.argv else (1600,900)
run=json.loads((root/'Cells.json').read_text())
assert run['time']==86400 and run['seed'] in (42,14)
assert run['red']>=4 and run['white']>=1 and run['fallback']==1,run
imgs=sorted(root.glob('QA-*.png'))
assert len(imgs)==6
for file in imgs:
 with Image.open(file) as im: assert im.size==dims
watch=next(root.glob('*/Watch.txt')).read_text()
assert 'private-fixture-only' not in watch
record=json.loads(watch)['record']
assert record['command']==1 and record['commandSeed']==137
log=record['agents']
assert any(r.get('orders') and r['plan'] in ('recon','maneuver') for r in log)
assert any(r['asset']=='MQ9-1' for r in record['orders'])
assert any(r.get('ruling') and r['source']=='model' for r in log)
assert run['red']+run['white']+1==len(log)
assert len(set((r['t'],r['role'],r.get('event')) for r in log))==len(log)
print('Offline fixture',run,'frames',len(imgs),dims)
