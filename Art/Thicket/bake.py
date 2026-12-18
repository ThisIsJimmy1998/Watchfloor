"""Re-export edited Blender thickets."""
from pathlib import Path
import sys
import math
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import export

HEIGHTS = {'a':5.7,'b':5.95,'c':5.45}


def bake(key):
    name = 'thicket_'+key
    export.ASSETS[name] = ('Thicket/'+name+'.blend', {'Evergreen':(.39,.39)},
                           ((-3,0,-3),(3,HEIGHTS[key],3)))
    blob = export.encode(name)
    export.validate(name,blob)
    nv = export.HEADER.unpack_from(blob)[1]
    assert nv <= 7000
    for row in export.VERTEX.iter_unpack(blob[12:12+nv*24]):
        assert math.dist(row[:3],(0,3,0)) < 4.4
    export.OUTPUT.mkdir(exist_ok=True,parents=True)
    path = export.OUTPUT/(name+'.wfr')
    path.write_bytes(blob)
    assert path.read_bytes() == blob


if __name__ == '__main__':
    for k in HEIGHTS:
        bake(k)
