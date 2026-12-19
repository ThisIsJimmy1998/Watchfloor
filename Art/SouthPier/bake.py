"""Bake the Yulin south workshops with the common WFR1 validator."""
from pathlib import Path
import sys

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
import export
from Workshop import workshop

# Length, span, eaves, bay count, one-based open doors and roof colour.
SPECS = {71: (70,34,10,3,(), 'blue'),
         72: (90,34,11,4,(2,3), 'grey'),
         73: (60,26,8,2,(2,), 'blue')}


def bake(seed):
    l,w,h,_,_,paint = SPECS[seed]
    name = 'south_'+str(seed)
    bounds = ((-l/2-.5,0,-w/2-1.025),(l/2+.5,h+w*.11+.7,w/2+1.0775))
    tones = {k:v[1:] for k,v in workshop.PALETTE.items()}
    tones['rust'] = tones[paint]
    export.ASSETS[name] = ('SouthPier/'+name+'.blend',tones,bounds)
    blob = export.encode(name)
    export.validate(name,blob)
    n = export.HEADER.unpack_from(blob)[1]
    assert n<=20000
    export.OUTPUT.mkdir(parents=True,exist_ok=True)
    path = export.OUTPUT/(name+'.wfr')
    path.write_bytes(blob)
    assert path.read_bytes()==blob


if __name__=='__main__':
    for key in SPECS:
        bake(key)
