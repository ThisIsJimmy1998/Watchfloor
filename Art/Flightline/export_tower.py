"""Encode tower.wfr with the shared WFR encoder and works material responses."""
import sys
from pathlib import Path
import bpy
from tower import SURFACES

sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import export as pipeline


def main():
    tones={name:entry[1:] for name,entry in SURFACES.items()}
    pipeline.ASSETS['tower']=('Flightline/tower.blend',tones,((-24.122,0,-5.402),(5.402,36,15.9)))
    data=pipeline.encode('tower')
    pipeline.validate('tower',data)
    parts=sorted(bpy.context.scene.objects,key=lambda o:o.name)
    assert len(parts)==4
    assert max(v.co.z for v in parts[2].data.vertices)<28.2
    assert abs(min(v.co.z for v in parts[3].data.vertices)-28.08)<.02
    path=pipeline.OUTPUT/'tower.wfr'
    path.write_bytes(data)
    assert path.read_bytes()==data


if __name__=='__main__':
    main()
