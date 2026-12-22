"""Re-export edited Blender dune plants."""
from pathlib import Path
import sys
import math
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import export

BEDS = {"a":(2.38,1.28,.91), "b":(1.96,1.54,.79), "c":(2.65,1.12,.86)}


def bake(key):
    x,z,y = BEDS[key]
    name = 'spinifex_'+key
    export.ASSETS[name] = ('Spinifex/'+name+'.blend', {'Dune':(.36,.49)},
                           ((-x,-.16,-z),(x,y,z)))
    blob = export.encode(name)
    export.validate(name,blob)
    nv = export.HEADER.unpack_from(blob)[1]
    assert nv <= 6300
    for row in export.VERTEX.iter_unpack(blob[12:12+nv*24]):
        assert math.dist(row[:3],(0,0,0)) < 3.3
    export.OUTPUT.mkdir(exist_ok=True,parents=True)
    path = export.OUTPUT/(name+'.wfr')
    path.write_bytes(blob)
    assert path.read_bytes() == blob


if __name__ == '__main__':
    for k in BEDS:
        bake(k)
