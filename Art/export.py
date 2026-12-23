"""Bake the Blender game assets to WFR1.

Run with a Python environment containing bpy, e.g. python Art/export.py [dragon stores amphib trawler0 trawler_cargo2].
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

# T and the trawler-specific tones in target-ships-small.js.
TRAWLER = {
    'side': (.9,.55), 'stripe': (.9,.55), 'deck': (.8,.5), 'hatch': (.8,.5),
    'seal': (.8,.5), 'white': (.9,.6), 'roof': (.75,.55), 'cream': (.9,.5),
    'glass': (.9,.5), 'dark': (.9,.5), 'stack': (.9,.95), 'boot': (.85,.5),
    'anti': (.8,.45), 'rust': (.88,.55), 'tarp': (.8,.5), 'rope': (.3,.5),
    'tyre': (.5,.5), 'funnel': (.9,.9), 'skiff': (.7,.5), 'steel': (.9,.5),
}
YARD_BLUES = ('2f5d8a','2c5576','35628c')

# W and cutter-specific surfaces from target-ships-merchant.js.
DREDGER = {
    'white': (.90,.58), 'cream': (.90,.58), 'roof': (.75,.55), 'glass': (.90,.50),
    'side': (.86,.55), 'boot': (.85,.50), 'deck': (.38,.50), 'repair': (.38,.50),
    'grey': (.60,.50), 'hatch': (.85,.50), 'yellow': (.92,.50), 'orange': (.80,.50),
    'rust': (.86,.55), 'stain': (.86,.55), 'dark': (.90,.50), 'pipe': (.90,.50),
    'navy': (.90,.95), 'steel': (.38,.50), 'cap': (.90,.95), 'pump': (.90,.75),
    'spud': (.95,.50), 'lane': (.38,.50), 'stripe': (.38,.50),
}

# BARRIER workboat, including the identifying deck colors in target-ships-small.js.
WORKBOAT = {
    'side': (.9,.55), 'deck': (.7,.50), 'inner': (.9,.55), 'white': (.9,.6),
    'roof': (.75,.55), 'glass': (.90,.50), 'dark': (.9,.5), 'cream': (.9,.5),
    'stack': (.9,.95), 'boot': (.85,.5), 'anti': (.8,.45), 'rope': (.3,.5),
    'tyre': (.5,.5), 'spheres': (.9,.4), 'frame': (.9,.5), 'rail': (.9,.5),
    'crate': (.5,.5), 'barrel': (.9,.5), 'rim': (.9,.5), 'ring': (.9,.5),
}
TENDER_BOUNDS = ((-9,-.9,-2.7486),(9,6.6,2.7486))

# Surface classes for the fixed Fiery Cross works. These use the same
# thermal and radar values as the original roofs, cladding and service gear.
SHELTER = {
    'render': (.7,.55), 'roofGrey': (.94,.72), 'roofDark': (.9,.7), 'glass': (.5,.42),
    'door': (.9,.6), 'void': (.12,.4), 'steel': (.95,.58), 'galv': (.95,.6),
    'dark': (.7,.5), 'white': (.9,.5), 'plant': (.95,.62), 'roofRed': (.6,.64),
    'rockDark': (.55,.55), 'stripe': (.1472,.46), 'roofFlat': (.45,.62),
}
SHELTER_BOUNDS = ((-13.09,0,-17.4),(13.09,11.55,18.8))
FARM_TANK = {
    'enamel': (.95,.50), 'steel': (.95,.58), 'galv': (.95,.60), 'dark': (.70,.50),
    'pipe': (.90,.55), 'plant': (.95,.62),
}
DOME = {'white': (.90,.50), 'cream': (.70,.54), 'concrete': (.16,.56)}
PUMP = {**FARM_TANK, 'render': (.70,.54), 'foot': (.16,.58), 'cement': (.16,.56),
        'roof': (.94,.72), 'blue': (.90,.60), 'glass': (.50,.42),
        'amber': (.95,.62), 'brick': (.90,.55)}

GENERATOR = {
    'wall': (.90,.80), 'roof': (.94,.72), 'steel': (.95,.58), 'galv': (.95,.60),
    'concrete': (.16,.56), 'door': (.90,.60), 'intake': (.90,.92), 'hot': (.90,.96),
    'tank': (.95,.50), 'pipe': (.90,.55), 'oxide': (.90,.55), 'label': (.95,.62),
}

PORTAL = {
    'paint': (.98,.58), 'steel': (.95,.58), 'dark': (.7,.5), 'plant': (.95,.62),
    'glass': (.5,.42), 'cable': (.6,.5), 'roof': (.94,.72),
}
CAISSON = {'plate': (.90,.50), 'galv': (.95,.60), 'rubber': (.50,.50), 'safety': (.90,.55)}

ASSETS = {
    'caisson': ('Caisson/Caisson.blend', CAISSON, ((-20.8,-1.3,-3.5),(20.8,5.6,3.5))),
    'ship_hall': ('ShipHall/ShipHall.blend', SHELTER, ((-70,0,-35.5),(67.135,29.08,36.05))),
    'shelter_open': ('Shelters/Open.blend', SHELTER, SHELTER_BOUNDS),
    'shelter_closed': ('Shelters/Closed.blend', SHELTER, SHELTER_BOUNDS),
    'farm_tank': ('Tank/FarmTank.blend', FARM_TANK, ((-9.12,0,-9.12),(9.12,12.84,9.78))),
    'reef_generator': ('Generator/Generator.blend', GENERATOR, ((-5.015,0,-3.415),(5.015,4.6,5.44))),
    'reef_pump': ('Tank/PumpHouse.blend', PUMP, ((-4.9825,0,-4.635),(4.95,4.02144,6.855))),
    'reef_dome': ('Radome/ReefDome.blend', DOME, ((-6.5,0,-6.5),(6.5,20.5,6.5))),
    'workboat': ('Channel/Workboat.blend', WORKBOAT, TENDER_BOUNDS),
    'workboat_spheres': ('Channel/WorkboatSpheres.blend', WORKBOAT, TENDER_BOUNDS),
    'dredger': ('Scarborough/Dredger.blend', DREDGER, ((-60.0235,-4,-11.11),(60.1373,30,11.11))),
    'amphib': ('Yulin/Amphib.blend', NAVAL, ((-118.9,-1.6,-18.035),(118.5,44.7,18.035))),
    'dragon': ('FieryCross/Dragon.blend', JET, ((-11,0,-7.5),(11,5.9,7.5))),
    'stores': ('Yulin/Stores.blend', STORES, ((-75.917,0,-25.77),(75.917,18.58,26.035))),
}


# All seven meshes retain the parked aircraft origin for pivoted animation.
DRAGON_PARTS = {
    'dragon_body': ((-11,1.33,-7.5),(11,5.9,7.5)),
    'dragon_nose': ((4.46744,0,-.164),(5.64,2.11053,.21055)),
    'dragon_port': ((-1.82178,0,-2.434),(.39397,2.40344,-1.68107)),
    'dragon_starboard': ((-1.82129,0,1.68188),(.39417,2.40351,2.434)),
    'dragon_nose_door': ((4.192,1.273,-.483),(5.614,1.827,-.227)),
    'dragon_port_door': ((-1.57906,1.52738,-2.62447),(.15898,2.54658,-2.256)),
    'dragon_starboard_door': ((-1.57910,1.52512,2.256),(.15817,2.54658,2.62447)),
}
for name, bounds in DRAGON_PARTS.items():
    ASSETS[name] = (*ASSETS['dragon'][:2], bounds)


def dragon_part(obj, world):
    # Split whole components (including doors and their fittings) using the
    # gaps between wheel bays, never by material shared with the airframe.
    if not any(c.name.endswith('Landing gear') for c in obj.original.users_collection):
        return 'dragon_body'
    corners = [axes(world @ Vector(p)) for p in obj.bound_box]
    # Each main door has a continuous outline named Seal in dragon.py.
    component = obj.name.partition('.')[0]
    if all(x > 2 for x,_,_ in corners):
        return 'dragon_nose_door' if component == 'Forward door' else 'dragon_nose'
    door = component in ('Main door', 'Door rib', 'Door fitting', 'Seal')
    for side, sign in [('port', -1), ('starboard', 1)]:
        if all(x < 2 and z*sign > 0 for x,_,z in corners):
            return 'dragon_'+side+('_door' if door else '')
    raise ValueError('Ambiguous landing gear component '+obj.name)


for suffix in ('', '_grey'):
    ASSETS['portal_base'+suffix] = ('Portal/Base.blend', PORTAL,
                                   ((-6.735,0,-6.1205),(6.735,14.3735,6.875)))
    ASSETS['portal_upper'+suffix] = ('Portal/Upper.blend', PORTAL,
                                    ((-9.49,10.15861,-3.215),(32.71738,40.96934,3.215)))

for prefix, source_file, height in [('trawler','Trawler',12.524),('trawler_cargo','TrawlerCargo',13.245)]:
    for tint in range(3):
        ASSETS[prefix+str(tint)] = ('Scarborough/'+source_file+'.blend', TRAWLER,
                                     ((-25,-1.2,-4.581),(25,height,4.581)))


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
    # Preserve the underlying weathering when recolouring painted steel.
    repaint = ()
    if tones is TRAWLER:
        repaint = ('side','funnel')
        new, old = YARD_BLUES[int(name[-1])], YARD_BLUES[0]
    elif tones is PORTAL and name.endswith('_grey'):
        repaint = ('paint',)
        new, old = 'b8bcbb', 'cd604a'
    if repaint:
        scales = tuple(((a+14.025)/(b+14.025))**2.4
                       for a,b in zip(bytes.fromhex(new),bytes.fromhex(old)))
    bpy.ops.wm.open_mainfile(filepath=str(ROOT/source), load_ui=False)
    deps = bpy.context.evaluated_depsgraph_get()
    vertices = {}
    indices = bytearray()
    for instance in deps.object_instances:
        obj = instance.object
        if obj.type != 'MESH' or obj.hide_render:
            continue
        world = instance.matrix_world.copy()
        if name in DRAGON_PARTS and dragon_part(obj, world) != name:
            continue
        mesh = obj.to_mesh()
        try:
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
                    if repaint and mesh.materials[triangle.material_index].name in repaint:
                        color = tuple(c*factor for c,factor in zip(color,scales))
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
