"""Barrel roof maintenance bay, game +Z facing the apron. Run with bpy.
Use --bake for subsequent edits. The Door collection is exported in its
own frame. Its Blender preview position is one of the inner track stops.
"""
from pathlib import Path
import sys
import bpy
import bmesh
from mathutils import Vector

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / 'MaintenanceHall.blend'
OUTPUT = ROOT.parents[1] / 'frontend/src/maintenance-hall-mesh.js'

# sRGB, SAR, IR. Order is shared with the local paint shader.
PAINT = {
    'Wall': ('b5b6ab', .73, .52),
    'Roof': ('898f8e', .89, .59),
    'RoofPatch': ('939995', .86, .57),
    'Fascia': ('596c71', .92, .57),
    'Zinc': ('adb6b3', .94, .57),
    'Channel': ('455356', .94, .54),
    'Foundation': ('757770', .53, .51),
    'Door': ('819394', .86, .53),
    'DoorWear': ('60767a', .82, .55),
    'Glass': ('3f5964', .21, .4),
    'Skylight': ('98b3b8', .32, .44),
    'Ochre': ('da9a38', .72, .55),
    'Seal': ('283539', .32, .47),
    'Liner': ('333d40', .68, .46),
    'Slab': ('525657', .46, .48),
    'Truss': ('697476', .95, .49),
    'Lamp': ('ffe9b8', .38, .84),
    'Cabinet': ('8c4836', .79, .51),
    'Membrane': ('666c6b', .51, .61),
    'Louvers': ('384748', .9, .55),
}
DOOR = Vector((-12, -32.65, 0))


def part(group, name, vertices, faces, paint):
    points = [Vector((x, -z, y)) for x,y,z in vertices]
    center = sum(points, Vector()) / len(points)
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata([p-center for p in points], [], faces)
    assert not mesh.validate()
    mesh.update()
    for f in mesh.polygons:
        key = paint if isinstance(paint, str) else paint[f.index]
        if key not in mesh.materials:
            mesh.materials.append(bpy.data.materials[key])
        f.material_index = mesh.materials.find(key)
    bm = bmesh.new()
    bm.from_mesh(mesh)
    assert all(e.is_contiguous for e in bm.edges)
    if bm.calc_volume(signed=True) < 0:
        bmesh.ops.reverse_faces(bm, faces=list(bm.faces))
        bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.location = center + DOOR if group == 'Door' else center
    if group not in bpy.data.collections:
        bpy.context.scene.collection.children.link(bpy.data.collections.new(group))
    bpy.data.collections[group].objects.link(obj)


def prism(group, name, section, z, depth, paint):
    n = len(section)
    verts = [(x,y,z+d) for d in (-depth/2,depth/2) for x,y in section]
    faces = [(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
    part(group, name, verts, faces+[tuple(reversed(range(n))),tuple(range(n,2*n))], paint)


def box(group, name, x, y, z, width, height, depth, paint, slope=0):
    # y measures from the floor to the bottom centre.
    prism(group, name, [(x+i*width, y+j*height+i*width*slope)
                        for i,j in ((-.5,0),(.5,0),(.5,1),(-.5,1))], z, depth, paint)


def arc(x):
    return 27 - 7*(x/50)**2


def envelope():
    xs = [i*6.25 for i in range(-8,9)]
    deck = [(x,arc(x)) for x in xs]
    soffit = [(x,h-.48) for x,h in reversed(deck)]
    colors = ['RoofPatch' if i in (2,9,13) else 'Roof' for i in range(16)]
    prism('Roof','Vault',deck+soffit,0,65.4,
          colors + ['Fascia'] + ['Liner']*16 + ['Fascia','Fascia','Fascia'])
    for s in (-1,1):
        skin = [(x,arc(x)-.36) for x in xs]
        foot = 15.6 if s == 1 else .12
        prism('Envelope','Gable',[(-49.72,foot),(49.72,foot)]+list(reversed(skin)),
              s*31.61,.78,['Channel']*19+(['Liner','Wall'] if s==1 else ['Wall','Liner']))
        box('Envelope','Long wall',49.51*s,0,0,.94,19.72,63.8,
            ['Foundation','Wall' if s==1 else 'Liner','Channel','Wall' if s==-1 else 'Liner','Wall','Wall'])
        box('Envelope','Jamb',48.66*s,.14,31.42,1.32,15.61,1.08,'Fascia')
        box('Roof','Box gutter',50.23*s,19.34,0,.67,.69,65.44,'Fascia')
        box('Envelope','Plinth',49.98*s,.05,0,.48,1.23,63.78,'Foundation')
        for z in (-30,-15,0,15,30):
            box('Envelope','Downpipe',50.18*s,.17,z,.33,19.44,.36,'Zinc')
            box('Envelope','Leader head',50.26*s,18.41,z,.53,.98,.85,'Channel')
        for z in (-21,0,21):
            box('Envelope','Clerestory',50*s,13.4,z,.31,2.58,17.6,'Fascia')
            box('Envelope','Glazing',50.14*s,13.62,z,.18,2.04,17.1,'Glass')
            box('Envelope','Hood',50.24*s,15.89,z,.88,.19,17.92,'Zinc')
        for z in (-31.99,31.99):
            box('Envelope','Louver bank',s*27,18.42,z,17,2.68,.33,'Louvers')
            for h in (18.74,19.57,20.4):
                box('Envelope','Blade',s*27,h,z*1.006,17.23,.21,.42,'Zinc')
        # Raised translucent strips on individual roof facets.
        for x in (s*15.625,s*34.375):
            h = (arc(x-3.125)+arc(x+3.125))/2
            slope = (arc(x+3.125)-arc(x-3.125))/6.25
            for z in (-17,0,17):
                box('Roof','Curb',x,h-.12,z,3.46,.53,12.36,'Channel',slope)
                box('Roof','Rooflight',x,h+.37,z,3.05,.22,11.92,'Skylight',slope)
                box('Roof','Mullion',x,h+.49,z,3.21,.16,.26,'Zinc',slope)
    box('Roof','Ridge exhaust',0,26.81,0,3.72,1.06,51,'Louvers')
    box('Roof','Monitor cap',0,27.83,0,4.63,.26,51.84,'Zinc')
    box('Envelope','Slab',0,.02,0,98.48,.24,63.98,'Slab')
    box('Envelope','Head channel',0,15.63,32.46,119,.62,1.14,'Channel')
    box('Envelope','Drip edge',0,16.21,32.53,119.2,.21,1.44,'Zinc')
    box('Envelope','Rear plinth',0,.03,-31.94,99.74,1.12,.43,'Foundation')
    for x in (-35,0,35):
        box('Envelope','Receiving bay',x,.09,-32.14,10.34,6.14,.49,'Channel')
        box('Envelope','Roller',x,.17,-32.37,9.65,5.67,.19,'DoorWear')
        box('Envelope','Overdoor',x,6.12,-32.59,11.22,.42,1.73,'Zinc')
        box('Envelope','Security lamp',x,5.98,-33.12,2.72,.24,.39,'Lamp')
    for s in (-1,1):
        box('Envelope','Rail support',59.02*s,.17,31.97,.41,15.57,.32,'Fascia')
        box('Envelope','Post guard',59.02*s,.08,31.89,.6,1.57,.51,'Ochre')
    for z in (32.30,32.65):
        box('Envelope','Runner',0,.03,z,119,.24,.19,'Channel')
        box('Envelope','Guide',0,15.61,z,118.82,.14,.22,'Seal')


def shop():
    for z in (-19,4,24):
        box('Shop','Bottom chord',0,16.35,z,98.64,.47,.43,'Truss')
        for i in range(-4,4):
            a,b = 12*i,12*(i+1)
            h,k = (16.45,arc(b)-.32) if i%2 else (arc(a)-.32,16.45)
            box('Shop','Web strut',(a+b)/2,(h+k)/2,z,12.12,.44,.32+.04*(i%2),'Truss',(k-h)/12)
        for x in (-48.68,48.68):
            box('Shop','Stanchion',x,.18,z,1.02,19.91,1.15,'Truss')
        for x in (-30,0,30):
            box('Shop','Strip light',x,16.04,z,6,.36,.61,'Lamp')
    for x in (-38,-19,0,19,38):
        box('Shop','Service bay',x,.19,-29.38,16,6,4,'Channel')
        box('Shop','Mezzanine',x,6.11,-29.26,16.54,.39,4.52,'Truss')
        box('Shop','Shutter',x,.24,-27.36,10,4.86,.34,'Seal')
        box('Shop','Task light',x,5.28,-27.28,4,.22,.65,'Lamp')
        box('Shop','Tool chest',x+6.27,.21,-25.83,2.47,2.78,3.44,'Cabinet')
    for x in (-34,-17,17,34):
        box('Shop','Clearance line',x,.23,4,.23,.05,53,'Ochre')


def annex():
    box('Annex','Office',-55,0,0,10,7.2,51.2,['Foundation','Wall','Membrane','Wall','Wall','Wall'])
    box('Annex','Fascia',-55,6.79,0,10.47,.48,51.85,'Fascia')
    box('Annex','Flat roof',-55,7.25,0,9.42,.08,50.66,'Membrane')
    for z in (-18,-6,6,18):
        box('Annex','Window',-60,3.67,z,.36,1.83,9,'Glass')
        box('Annex','Awning',-60.41,5.42,z,1.38,.19,9.44,'Zinc')
    for z in (-18,-11,16):
        box('Annex','Air handler',-55.97,7.29,z,3.19,1.65,4.34,'Zinc')
        box('Annex','Intake',-57.53,7.65,z,.19,1.04,3.94,'Louvers')
        box('Annex','Fan',-55.97,8.89,z,2.36,.14,2.45,'Channel')
    box('Annex','Stores',-55,.15,25.56,6.01,4.61,.42,'DoorWear')
    box('Annex','Canopy',-55,4.71,26.34,7.72,.34,2.11,'Zinc')


def leaf():
    def panel(name,x,y,z,w,h,d,paint):
        box('Door',name,x,y,z,w,h,d,paint)
    panel('Leaf',0,.28,-.05,24,15.32,.17,'Door')
    panel('Kick plate',0,.32,.041,23.94,1.24,.035,'DoorWear')
    panel('Window channel',0,11.03,.045,23.87,2.42,.034,'Channel')
    for i in range(-2,3):
        panel('Glass',i*4.8,11.27,.063,4.36,1.94,.029,'Glass')
    for i in range(6):
        panel('Stile',(i-2.5)*4.71,.3,.082,.24,15.24,.106,'Zinc')
    for y in (1.53,6.32,10.96,13.38,15.27):
        panel('Girt',0,y,.054,23.98,.19,.076,'Fascia')
    panel('Emergency exit',-9.48,.29,.084,1.96,3.31,.044,'Seal')
    panel('Hatch',-9.48,.33,.109,1.65,3.04,.036,'DoorWear')
    panel('Vision panel',-9.48,2.02,.127,.93,.81,.014,'Glass')
    panel('Edge warning',11.48,.37,.049,.31,10.57,.036,'Ochre')


def model():
    for name,(hexcode,sar,ir) in PAINT.items():
        mat = bpy.data.materials.new(name)
        mat.diffuse_color = [((v/255+.055)/1.055)**2.4 for v in bytes.fromhex(hexcode)] + [1]
        mat['SAR'], mat['IR'] = sar,ir
    envelope()
    shop()
    annex()
    leaf()
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type == 'VIEW_3D':
                space = area.spaces.active
                space.region_3d.view_location = (-4,0,10)
                space.region_3d.view_distance = 135
                space.shading.color_type = 'MATERIAL'


def bake():
    deps = bpy.context.evaluated_depsgraph_get()
    palette = list(PAINT)
    sections = [({},[]),({},[])]
    for obj in sorted(bpy.context.scene.objects, key=lambda o:o.name):
        if obj.type != 'MESH' or obj.hide_render:
            continue
        door = obj.name in bpy.data.collections['Door'].objects
        points, triangles = sections[door]
        part = obj.evaluated_get(deps)
        mesh = part.data
        mesh.calc_loop_triangles()
        indices = []
        for v in mesh.vertices:
            p = part.matrix_world @ v.co
            if door:
                p -= DOOR
            key = tuple(round(k*1000) for k in (p.x,p.z,-p.y))
            indices.append(points.setdefault(key, len(points)))
        for tri in mesh.loop_triangles:
            mat = mesh.materials[tri.material_index]
            triangles.extend([*(indices[i] for i in tri.vertices),palette.index(mat.name)])
    colors = []
    for name in palette:
        mat = bpy.data.materials[name]
        colors.extend(round(255*v) for v in (*mat.diffuse_color[:3],mat['SAR'],mat['IR']))
    for points,triangles in sections:
        print(len(points), 'positions,', len(triangles)//4, 'triangles')
    assert sum(len(t)//4 for p,t in sections) <= 3300
    with OUTPUT.open('w') as out:
        print('// Generated by Art/MaintenanceHall/build.py --bake. Coordinates in millimetres.', file=out)
        def table(name, values, width):
            print(f'export const {name} = [', file=out)
            for i in range(0, len(values), width):
                print('  ' + ','.join(map(str, values[i:i+width])) + ',', file=out)
            print('];', file=out)
        table('finishes', colors, 5)
        for (p,t),(xyz,faces) in zip(sections,[('points','faces'),('doorPoints','doorFaces')]):
            table(xyz,[n for point in p for n in point],18)
            table(faces,t,24)


if __name__ == '__main__':
    if '--bake' in sys.argv:
        bpy.ops.wm.open_mainfile(filepath=str(SOURCE))
    else:
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.context.preferences.filepaths.save_version = 0
        model()
        bpy.ops.wm.save_as_mainfile(filepath=str(SOURCE), compress=True)
    bake()
