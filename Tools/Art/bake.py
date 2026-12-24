"""Indexed export of evaluated model geometry. Input axes are the game's +X/+Y/+Z."""
from math import isfinite
import struct
import bpy


def export(path):
    vertex = struct.Struct('<3f3b9B')
    vertices = {}
    indices = bytearray()
    def byte(x):
        return max(0,min(round(x*255),255))
    for instance in bpy.context.evaluated_depsgraph_get().object_instances:
        obj = instance.object
        if obj.type != 'MESH' or obj.hide_render:
            continue
        mesh = obj.to_mesh()
        try:
            t = instance.matrix_world.copy()
            nm = t.to_3x3().inverted().transposed()
            reverse = t.to_3x3().determinant() > 0
            positions = [t @ v.co for v in mesh.vertices]
            normals = [(nm @ n.vector).normalized() for n in mesh.corner_normals]
            palette = []
            for mat in mesh.materials:
                rgb = [byte(c) for c in mat.diffuse_color[:3]]
                emissive = 9 if mat.name.startswith('fff2cc') else 0
                palette.append((210,*rgb,142,byte(mat.roughness),byte(mat.metallic),0,emissive))
            mesh.calc_loop_triangles()
            for tri in mesh.loop_triangles:
                assert tri.area > 1e-10, (obj.name,tri.index,tri.area)
                channels = palette[tri.material_index]
                corners = tuple(tri.loops)
                for i in corners[::-1] if reverse else corners:
                    p = positions[mesh.loops[i].vertex_index]
                    n = normals[i]
                    assert n.length > .99 and all(isfinite(x) for x in p)
                    key = vertex.pack(p.x,p.z,p.y,round(n.x*127),round(n.z*127),round(n.y*127),*channels)
                    indices += struct.pack('<I', vertices.setdefault(key,len(vertices)))
        finally:
            obj.to_mesh_clear()
    header = struct.pack('<4sII', b'WFR1',len(vertices),len(indices)//4)
    assert vertices and indices
    path.write_bytes(header+b''.join(vertices)+indices)
    print(path.name,len(vertices),'vertices',len(indices)//12,'triangles',flush=True)
