"""Re-export editable Yulin pier equipment."""
from pathlib import Path
import sys
HERE = Path(__file__).resolve().parent
sys.path.insert(0,str(HERE.parent))
import export

# P and silver service-main colours from scenes-yulin and target-works.
TINTS = {'steel':('8a9096',.95,.58),'galv':('b9bec2',.95,.6),
         'dark':('33373b',.7,.5),'pipe':('9aa3a8',.9,.55),
         'main':('7f878c',.9,.55),'rust':('915837',.95,.58),
         'yellow':('d39e42',.95,.58),'red':('ac4634',.9,.55),
         'rubber':('25282b',.25,.55),'white':('e7e8e3',.9,.5)}

LIMITS = {'fuel_gantry': (20000,((-15,0,-.77),(15,7,5.5))),
          'pipe_end': (400,((-1.35,.3,-.5),(1.25,1,.5))),
          'pipe_rack': (4000,((-1.825,0,-6.3),(1.825,1.10,6.3)))}


def bake(name):
    limit, bounds = LIMITS[name]
    export.ASSETS[name] = ('FuelPier/'+name+'.blend',{k:v[1:] for k,v in TINTS.items()},bounds)
    blob = export.encode(name)
    export.validate(name,blob)
    assert export.HEADER.unpack_from(blob)[1]<=limit
    export.OUTPUT.mkdir(exist_ok=True,parents=True)
    path = export.OUTPUT/(name+'.wfr')
    path.write_bytes(blob)
    assert path.read_bytes()==blob


if __name__=='__main__':
    for key in LIMITS:
        bake(key)
