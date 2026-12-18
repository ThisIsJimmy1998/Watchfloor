"""Export edited reef crowns from the Blender sources."""
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import export

PEAKS = dict(a=1.18, b=1.32, c=1.04)


def bake(key):
    name = 'coral_' + key
    export.ASSETS[name] = ('Coral/'+name+'.blend', {'Limestone':(.50,.55)},
                           ((-4,-.55,-3),(4,PEAKS[key],3)))
    blob = export.encode(name)
    export.validate(name,blob)
    assert export.HEADER.unpack_from(blob)[1] <= 14800
    export.OUTPUT.mkdir(exist_ok=True,parents=True)
    path = export.OUTPUT/(name+'.wfr')
    path.write_bytes(blob)
    assert path.read_bytes() == blob


if __name__ == '__main__':
    for key in PEAKS:
        bake(key)
