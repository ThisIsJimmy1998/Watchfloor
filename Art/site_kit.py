"""Author local scenery in Blender. Game metres are X east, Y up, Z south."""
from pathlib import Path
import base64
import json
import math
import struct

import bpy
from mathutils import Vector


def to_blender(p):
    x, y, z = p
    return (x, -z, y)


def linear(c):
    return c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4


class Site:
    def __init__(self, palette):
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.context.preferences.filepaths.save_version = 0
        self.palette = palette
        self.materials = {}

    def material(self, key, tint):
        pair = (key, round(tint, 2))
        if pair not in self.materials:
            color, sar, ir, finish = self.palette[key]
            color = color.lstrip('#')
            rgb = [min(1., linear(int(color[i:i+2],16)/255) * tint) for i in (0,2,4)]
            m = bpy.data.materials.new(key)
            m.diffuse_color = (*rgb, 1.)
            m.roughness = {'glass': .17, 'alloy': .35, 'steel': .54, 'paint': .53}.get(finish,.8)
            m.metallic = {'alloy': .6, 'steel': .35}.get(finish, 0.)
            m['sar'], m['ir'], m['finish'] = sar, ir, finish
            self.materials[pair] = m
        return self.materials[pair]

    def mesh(self, name, material, vertices, faces, tint=1, smooth=False):
        geo = bpy.data.meshes.new(name)
        geo.from_pydata([to_blender(v) for v in vertices], [], list(faces))
        geo.update()
        geo.materials.append(self.material(material, tint))
        if smooth:
            for poly in geo.polygons:
                poly.use_smooth = True
        obj = bpy.data.objects.new(name, geo)
        bpy.context.collection.objects.link(obj)
        return obj

    def box(self, name, material, center, size, yaw=0, bevel=0, tint=1):
        a,b,c = (v/2 for v in size)
        vertices = [(-a,-b,-c),(a,-b,-c),(a,b,-c),(-a,b,-c),
                    (-a,-b,c),(a,-b,c),(a,b,c),(-a,b,c)]
        faces = [(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]
        obj = self.mesh(name, material, vertices, faces, tint)
        obj.location = to_blender(center)
        obj.rotation_euler.z = yaw
        if bevel:
            trim = obj.modifiers.new('Worn edges', 'BEVEL')
            trim.width = min(bevel, .48*min(size))
            trim.segments = 1
        return obj

    def beam(self, name, material, start, end, radius, sides=10, tint=1):
        a,b = Vector(start),Vector(end)
        axis = (b-a).normalized()
        if axis.length == 0:
            raise ValueError(name)
        u = axis.orthogonal().normalized()
        v = axis.cross(u)
        ring = [(math.cos(t*math.tau/sides)*u + math.sin(t*math.tau/sides)*v)*radius for t in range(sides)]
        faces = [(i,(i+1)%sides,(i+1)%sides+sides,i+sides) for i in range(sides)]
        faces.extend([tuple(reversed(range(sides))),tuple(range(sides,sides*2))])
        return self.mesh(name, material, [p+r for p in (a,b) for r in ring], faces, tint)

    def save(self, path_to_blend, path_to_JS):
        # One compact indexed buffer per kit. Bake modifier geometry and
        # split by actual corner normal and material, including hard edges.
        bpy.context.view_layer.update()
        bpy.ops.wm.save_as_mainfile(filepath=str(Path(path_to_blend).resolve()), compress=True)
        export(path_to_JS)


def export(path):
    graph = bpy.context.evaluated_depsgraph_get()
    palette, materials, ids = [], {}, {}
    points, indices = bytearray(), bytearray()
    for obj in bpy.context.scene.objects:
        if obj.type != 'MESH' or obj.hide_render:
            continue
        active = obj.evaluated_get(graph)
        geo = active.to_mesh()
        geo.calc_loop_triangles()
        transform = active.matrix_world
        normal = transform.to_3x3().inverted().transposed()
        for tri in geo.loop_triangles:
            material = geo.materials[tri.material_index]
            if material.name not in materials:
                materials[material.name] = len(palette)
                palette.append([*[round(x,5) for x in material.diffuse_color[:3]], material['sar'], material['ir'], material['finish']])
            offsets = []
            for k in tri.loops:
                x, y, z = transform @ geo.vertices[geo.loops[k].vertex_index].co
                nx, ny, nz = (normal @ geo.corner_normals[k].vector).normalized()
                vertex = struct.pack('<iiibbbH', round(x*1000), round(z*1000), -round(y*1000),
                                     round(nx*127), round(nz*127), -round(ny*127), materials[material.name])
                if vertex not in ids:
                    ids[vertex] = len(ids)
                    points.extend(vertex)
                offsets.append(ids[vertex])
            if len(set(offsets)) == 3:
                indices.extend(struct.pack('<HHH', *offsets))
        active.to_mesh_clear()
    if not indices:
        raise ValueError('Empty scenery')
    encoded = lambda data: base64.b64encode(data).decode('ascii')
    payload = dict(palette=palette, points=encoded(points), faces=encoded(indices))
    Path(path).write_text('// Blender scenery. Rebuild from Art/' + Path(bpy.data.filepath).parent.name +
                          '/build.py.\nexport default ' + json.dumps(payload, separators=(',', ':')) + ';\n')
    print(Path(path).name, len(ids), 'vertices,', len(indices)//6, 'triangles')
