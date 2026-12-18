"""Export the editable fender with the shared WFR encoder."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import export


def bake():
    name = 'pneumatic'
    export.ASSETS[name] = ('Fender/Pneumatic.blend',
                           {'rubber': (.25,.55), 'dark': (.7,.5), 'steel': (.95,.58)},
                           ((-3.25,-1.25,-1.75),(3.25,2.25,1.75)))
    blob = export.encode(name)
    export.validate(name, blob)
    assert export.HEADER.unpack_from(blob)[1] <= 16000
    export.OUTPUT.mkdir(exist_ok=True, parents=True)
    path = export.OUTPUT / (name + '.wfr')
    path.write_bytes(blob)
    assert path.read_bytes() == blob


if __name__ == '__main__':
    bake()
