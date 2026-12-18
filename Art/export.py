"""Bake the original Yulin and Fiery Cross assets to WFR1.

Run with a Python environment containing bpy, e.g. python Art/export.py [dragon stores amphib].
Coordinates are metres, +Y up. Sensor intensities follow frontend/src/target-*.js.
"""
from pathlib import Path
import math
import struct
import sys

import bpy
from mathutils import Vector

ROOT = Path(__file__).resolve().parent
OUTPUT = ROOT.parent / 'Unreal/Content/Models'
HEADER = struct.Struct('<4sII')
VERTEX = struct.Struct('<3f3b7B2x')  # xyz, normal, SAR, linear RGB, IR, roughness, metalness

# target-vehicles.js JET, TYRE and navigation lights, in SAR/IR order.
JET = {
    'skin': (.95,.62), 'panel': (.95,.62), 'belly': (.95,.60), 'radome': (.70,.58),
    'glass': (.60,.40), 'frame': (.90,.60), 'metal': (1.,.92), 'petal': (1.,.98),
    'pipe': (.30,1.), 'duct': (.25,.50), 'cap': (.90,.58), 'leg': (.95,.50),
    'mark': (.95,.62), 'line': (.95,.62), 'tyre': (.55,.50),
    'port': (.54,.52), 'starboard': (.54,.52),
}
# Match target-works.js surface classes independently of the optical paint.
STORES = {
    'Marine blue': (.92,.70), 'Standing seam': (.92,.70), 'Blue ridge': (.92,.70),
    'Weathered translucent': (.95,.60), 'Wired glazing': (.50,.42),
    'Salted render': (.70,.55), 'Footing': (.70,.55), 'Recess': (.12,.40),
    'Zinc': (.95,.60), 'Anodized trim': (.90,.60), 'Deep blue': (.90,.70),
    'Rubber seal': (.25,.55), 'Safety enamel': (.95,.62), 'Fire cabinet': (.90,.55),
    'Opal glass': (.50,.42), 'Iron runoff': (.92,.70),
}

# target-ships-naval.js N. Deck markings keep their underlying material.
NAVAL = {
    'side': (.88,.55), 'low': (.88,.55), 'deck': (.38,.50), 'house': (.95,.60),
    'roof': (.80,.55), 'flight': (.36,.52), 'boot': (.85,.50), 'anti': (.80,.45),
    'dark': (.90,.50), 'glass': (.90,.50), 'panel': (.97,.60), 'dome': (.70,.55),
    'stack': (.95,.80), 'rust': (.88,.55), 'stain': (.88,.55), 'inner': (.88,.55),
    'bulkhead': (.88,.55),
}

ASSETS = {
    'amphib': ('Yulin/Amphib.blend', NAVAL, ((-118.9,-1.6,-18.035),(118.5,44.7,18.035))),
    'dragon': ('FieryCross/Dragon.blend', JET, ((-11,0,-7.5),(11,5.9,7.5))),
    'stores': ('Yulin/Stores.blend', STORES, ((-75.917,0,-25.77),(75.917,18.58,26.035))),
}


def byte(f):
    return max(0, min(255, round(f * 255)))


def surface(material, tones):
    # Allow named variants like "Marine blue • coil 3". Fail on unmapped finishes.
    for prefix, (sar, ir) in tones.items():
        if material.name == prefix or material.name.startswith(prefix+' '):
            return byte(sar), byte(ir), byte(material.roughness), byte(material.metallic)
    raise ValueError('Missing sensor response for '+material.name)


def axes(v):
    return v.x, v.z, -v.y


def encode(name):
    source, tones, _ = ASSETS[name]
    bpy.ops.wm.open_mainfile(filepath=str(ROOT/source), load_ui=False)
    deps = bpy.context.evaluated_depsgraph_get()
    vertices = {}
    indices = bytearray()
    for instance in deps.object_instances:
        obj = instance.object
        if obj.type != 'MESH' or obj.hide_render:
            continue
        mesh = obj.to_mesh()
        try:
            world = instance.matrix_world.copy()
            normal_matrix = world.to_3x3().inverted().transposed()
            mirrored = world.to_3x3().determinant() < 0
            points = [axes(world @ v.co) for v in mesh.vertices]
            colors = mesh.color_attributes.get('Color')
            if colors is None or colors.domain not in ('CORNER','POINT'):
                raise ValueError('Missing linear Color on '+obj.name)
            palette = [surface(m,tones) for m in mesh.materials]
            normals = mesh.corner_normals
            mesh.calc_loop_triangles()
            for triangle in mesh.loop_triangles:
                sar, ir, roughness, metallic = palette[triangle.material_index]
                corners = tuple(triangle.loops)
                # X,Z,-Y is a rotation. Only mirrored instances need a winding flip.
                for corner in corners[::-1] if mirrored else corners:
                    i = mesh.loops[corner].vertex_index
                    normal = axes((normal_matrix @ normals[corner].vector).normalized())
                    color = colors.data[corner if colors.domain=='CORNER' else i].color
                    # Preserve nonzero dark duct and nozzle channels after quantization.
                    rgb = [max(int(c>0),byte(c)) for c in color[:3]]
                    key = VERTEX.pack(*points[i], *(round(v*127) for v in normal), sar,
                                      *rgb, ir, roughness, metallic)
                    index = vertices.setdefault(key,len(vertices))
                    indices.extend(struct.pack('<I',index))
        finally:
            obj.to_mesh_clear()
    return HEADER.pack(b'WFR1',len(vertices),len(indices)//4) + b''.join(vertices) + indices


def validate(name, data):
    magic, nv, ni = HEADER.unpack_from(data)
    assert magic == b'WFR1' and nv and ni and ni%3 == 0 and VERTEX.size == 24
    end = HEADER.size + nv*VERTEX.size
    assert len(data) == end+ni*4
    rows = list(VERTEX.iter_unpack(memoryview(data)[HEADER.size:end]))
    idx = struct.unpack_from(f'<{ni}I',data,end)
    assert max(idx)<nv and len(set(idx)) == nv
    for row in rows:
        assert all(map(math.isfinite,row[:3]))
        assert abs(math.hypot(*row[3:6])-127)<.87
        assert row[6] and any(row[7:10]) and row[10] and row[11]
    points = [Vector(row[:3]) for row in rows]
    normals = [Vector(row[3:6]) for row in rows]
    for j in range(0,ni,3):
        a,b,c = idx[j:j+3]
        cross = (points[b]-points[a]).cross(points[c]-points[a])
        assert cross.length > 1e-11, (name,'degenerate',j//3)
        assert cross.normalized().dot(normals[a]+normals[b]+normals[c]) >= -2, (name,'winding',j//3)
    bounds = [tuple(f(p[i] for p in points) for i in range(3)) for f in (min,max)]
    for measured, expected in zip(bounds, ASSETS[name][2]):
        assert math.dist(measured, expected)<.01, (name,bounds)
    print(name, nv, 'vertices,', ni//3, 'triangles,', len(data), 'bytes,', bounds,flush=True)


if __name__ == '__main__':
    args = sys.argv[1:]
    for asset in args or ASSETS:
        blob = encode(asset)
        validate(asset,blob)
        OUTPUT.mkdir(parents=True,exist_ok=True)
        path = OUTPUT/(asset+'.wfr')
        path.write_bytes(blob)
        assert path.read_bytes() == blob
