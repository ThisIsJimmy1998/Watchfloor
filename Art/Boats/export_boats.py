"""Validate and encode only the two surfaced boat meshes."""
import sys
from pathlib import Path
import bpy
from boats import BOATS,TONES

sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import export as pipeline


def main():
    for name,(half,beam,top) in {'ssbn':(67.5,6.258,13.2),'ssn':(55,5.508,12.2)}.items():
        pipeline.ASSETS[name]=('Boats/'+name+'.blend',TONES,((-half,-1.4,-beam),(half,top,beam)))
        data=pipeline.encode(name)
        pipeline.validate(name,data)
        raised=[o for o in bpy.context.scene.objects if o.name.startswith('03')]
        assert len(raised)==int(BOATS[name].hump)
        if raised:
            me=raised[0].data
            assert sum(p.material_index==me.materials.find('hatch') and p.normal.z>.99
                       for p in me.polygons)==12
        out=pipeline.OUTPUT/(name+'.wfr')
        out.write_bytes(data)
        assert out.read_bytes()==data


if __name__=='__main__':
    main()
