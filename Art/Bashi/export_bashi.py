"""Export the five variants from Blender with the standard WFR1 encoder."""
from pathlib import Path
import sys
import bpy
from destroyer import VARIANTS

sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import export as pipeline

TONES={**pipeline.NAVAL,'hot':(.9,.98),'cap':(.9,.95),'helicopter':(.8,.7),
       'rotor':(.5,.55),'boat':(.8,.5),'lid':(.9,.5)}
EXTENTS={52:(78.5,8.509,33.6,64),54:(67,8.003,28.6,32),55:(90,10.005,39,112)}


def main():
    signatures={}
    for name,(ship,helo) in VARIANTS.items():
        l,b,h,count=EXTENTS[ship.kind]
        pipeline.ASSETS[name]=('Bashi/'+name+'.blend',TONES,((-l,-1.6,-b),(l,h,b)))
        blob=pipeline.encode(name)
        pipeline.validate(name,blob)
        objs=sorted(bpy.context.scene.objects,key=lambda obj:obj.name)
        assert any(o.name.startswith('06') for o in objs)==helo
        assert sum(f.material_index==objs[1].data.materials.find('lid')
                   for f in objs[1].data.polygons)==6*count
        coords=[tuple(v.co) for o in objs[:5] for v in o.data.vertices]
        assert signatures.setdefault(ship.kind,coords)==coords
        path=pipeline.OUTPUT/(name+'.wfr')
        path.write_bytes(blob)
        assert path.read_bytes()==blob


if __name__=='__main__':
    main()
