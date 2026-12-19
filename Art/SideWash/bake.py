"""Export Blender colour alpha as the Unreal side foam density channel."""
from pathlib import Path
import sys
import struct

HERE = Path(__file__).resolve().parent
sys.path.insert(0,str(HERE.parent))
import export
import bpy

NAME = 'wash_side'


def bake():
    # The common exporter uses nonzero IR for physical surfaces. Validate
    # that mesh first, then replace IR with density, including real zeroes.
    export.ASSETS[NAME] = ('SideWash/wash_side.blend',{'Foam':(.45,1.)},
                           ((-60,.04,-10.14124),(49,.58,10.22316)))
    blob = bytearray(export.encode(NAME))
    n = export.HEADER.unpack_from(blob)[1]
    assert n<=8500
    alpha = {}
    for obj in bpy.context.scene.objects:
        if obj.type!='MESH' or obj.hide_render:
            continue
        colors = obj.data.color_attributes['Color']
        for v,c in zip(obj.data.vertices,colors.data):
            key = struct.pack('<fff',*export.axes(obj.matrix_world @ v.co))
            density = export.byte(c.color[3])
            assert alpha.setdefault(key,density)==density
    export.validate(NAME,blob)
    for j in range(12,12+24*n,24):
        assert blob[j+15]==export.byte(.45)
        blob[j+19] = alpha[bytes(blob[j:j+12])]
    mask = blob[31:12+n*24:24]
    assert min(mask)==0 and max(mask)==255 and len(set(mask))>150
    print(len(set(mask)),'density levels;',mask.count(0),'feather vertices')
    export.OUTPUT.mkdir(exist_ok=True,parents=True)
    path = export.OUTPUT/(NAME+'.wfr')
    path.write_bytes(blob)
    assert path.read_bytes()==blob


if __name__=='__main__':
    bake()
