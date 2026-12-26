"""In-memory fault checks for the 900p PIR smoke test. No source image is changed."""
import copy
import json
from pathlib import Path
import sys

import numpy as np
import pir_smoke as smoke

run = Path(sys.argv[1])
rows = {n:json.loads((run/f'QA-{n}.json').read_text()) for n in range(54,98)}
metrics = {n:smoke.inspect(r, smoke.read(run,r,(1600,900))) for n,r in rows.items()}
smoke.motion(rows,metrics)


def rejects(label, fun, *args):
    try:
        fun(*args)
    except ValueError as exc:
        print(label, 'rejected,', exc)
        return
    raise AssertionError('Undetected fault in '+label)


rejects('Blackout', smoke.inspect, rows[84], np.zeros((180,180,3),dtype=np.int16))
rejects('Dazzle', smoke.inspect, rows[61], np.full((180,180,3),255,dtype=np.int16))
stripes = np.broadcast_to((30+170*(np.arange(180)//10%2))[:,None,None], (180,180,3))
rejects('Radar stripes', smoke.inspect, rows[77], stripes)
rejects('Color substituted for radar', smoke.inspect, rows[62], smoke.read(run,rows[61],(1600,900)))
rejects('Radar subject swapped', smoke.inspect, rows[62], smoke.read(run,rows[77],(1600,900)),
        metrics[62]['signature'])
rejects('Airframe absent', smoke.inspect, rows[71], smoke.read(run,rows[93],(1600,900)))
wrong = copy.deepcopy(metrics)
wrong[79]['signature'] = wrong[78]['signature']
rejects('Frozen UAV', smoke.motion, rows, wrong)
wrong = copy.deepcopy(metrics)
wrong[86]['measured'] = wrong[85]['measured']
rejects('Frozen cruiser', smoke.motion, rows, wrong)
wrong = copy.deepcopy(metrics)
wrong[72]['measured'] = wrong[71]['measured']
rejects('Fighter fails to climb', smoke.motion, rows, wrong)
