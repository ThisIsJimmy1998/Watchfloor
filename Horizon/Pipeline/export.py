"""Bake evaluated Blender objects to a compressed indexed mesh for the native renderer."""
from pathlib import Path
import math
import struct
import sys
import zlib

import bpy

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT/'Unreal/Content/Watchfloor/Meshes'
ASSETS = {'Reef':'Reef','Dome':'Reef','Dragon':'Air','Reaper':'Air','Support':'Sea','Triton':'Air','GlobalHawk':'Air','Sentinel':'Air','WhiteBat':'Air','Frigate':'Sea','Destroyer':'Sea','Yulin':'Yulin','Basa':'Basa','Falcon':'Air','FalconClean':'Air'}
VERTEX = struct.Struct('<3f3b4B')


def export(name):
    path = ROOT / ASSETS[name] / (name + '.blend')
    bpy.ops.wm.open_mainfile(filepath=str(path), load_ui=False)
    deps = bpy.context.evaluated_depsgraph_get()
    # Split the water from opaque objects so its animated normal never affects a vessel.
    sections = [({}, bytearray()), ({}, bytearray())]
    for entry in deps.object_instances:
        obj = entry.object
        if obj.type not in {'MESH', 'CURVE', 'FONT', 'SURFACE'} or obj.hide_render:
            continue
        mesh = obj.to_mesh()
        if not mesh:
            continue
        ocean = obj.name.lower().startswith(('water |','sea |','ocean |'))
        vertices, indices = sections[int(ocean)]
        mat = entry.matrix_world.copy()
        normal_mat = mat.to_3x3().inverted_safe().transposed()
        transform = [mat @ v.co for v in mesh.vertices]
        normal = [(normal_mat @ n.vector).normalized() for n in mesh.corner_normals]
        colors = mesh.color_attributes.get('Color')
        palette = [(*m.diffuse_color[:3], m.roughness) if m else (.4,.4,.4,.74)
                   for m in mesh.materials] or [(.4,.4,.4,.74)]
        flip = mat.to_3x3().determinant() < 0
        mesh.calc_loop_triangles()
        for tri in mesh.loop_triangles:
            base = palette[tri.material_index]
            loops = tuple(tri.loops)
            if flip:
                loops = loops[::-1]
            for loop in loops:
                i = mesh.loops[loop].vertex_index
                co, n = transform[i], normal[loop]
                rgb = colors.data[i if colors.domain=='POINT' else loop].color if colors else base
                # Reflect Y to translate right-handed Blender to Unreal. UE front faces wind clockwise.
                key = VERTEX.pack(co.x*100,-co.y*100,co.z*100,round(n.x*127),round(-n.y*127),
                                  round(n.z*127), *(max(0,min(255,round(v*255))) for v in (*rgb[:3],base[3])))
                indices.extend(struct.pack('<I', vertices.setdefault(key,len(vertices))))
        obj.to_mesh_clear()
    assert sections[0][0], name
    data = bytearray()
    for vertices, indices in sections:
        data.extend(struct.pack('<II',len(vertices),len(indices)//4))
        data.extend(b''.join(vertices))
        data.extend(indices)
    packed = struct.pack('<4sI',b'WFM1',len(data))+zlib.compress(data,6)
    OUTPUT.mkdir(parents=True,exist_ok=True)
    (OUTPUT/(name+'.wfm')).write_bytes(packed)
    print(name, [(len(v),len(i)//12) for v,i in sections], len(packed),'bytes',flush=True)


if __name__ == '__main__':
    for asset in sys.argv[1:] or ASSETS:
        export(asset)
