"""Build the two fixed Fiery Cross station towers' shared mesh. Run with bpy, then
python Art/export.py reef_dome. Dimensions in metres with Blender Z up.
"""
from math import cos, sin, tau
from pathlib import Path
from random import Random

import bpy
import bmesh
from mathutils import Vector

root = Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0
scene = bpy.context.scene
scene.unit_settings.system = 'METRIC'
rng = Random(690752)
up = Vector((0, 0, 1))


def radial(a):
    return Vector((cos(a), sin(a), 0))


def paint(name, code, rough=.73, metal=0):
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*[((c + 14.025) / 269.025)**2.4 for c in bytes.fromhex(code)], 1)
    m.roughness, m.metallic = rough, metal
    m.use_nodes = True
    shader = m.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Roughness'].default_value = rough
    shader.inputs['Metallic'].default_value = metal
    node = m.node_tree.nodes.new('ShaderNodeVertexColor')
    node.layer_name = 'Color'
    m.node_tree.links.new(node.outputs['Color'], shader.inputs['Base Color'])
    return m


shell = paint('white', 'e7e8e3', .44)
plaster = paint('cream', 'cfc8b4')
cement = paint('concrete', '9a9b97', .86)
alloy = paint('concrete guard', 'c5c8be', .42, .42)
trim = paint('cream flashing', '838984', .48, .36)
slate = paint('cream hatch', '5a686a', .54, .25)
shadow = paint('cream reveal', '303a39')
oxide = paint('concrete runoff', '926443')
verts, faces, finishes = [], [], []


def face(points, material, shade=1., smooth=False):
    faces.append(range(len(verts), len(verts)+len(points)))
    verts.extend(points)
    finishes.append((material, shade, smooth))


def finish(name, centre=None):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    col = mesh.color_attributes.new(name='Color', type='FLOAT_COLOR', domain='CORNER')
    keys = list(dict.fromkeys(m for m, _, _ in finishes))
    for m in keys:
        mesh.materials.append(m)
    for p, (m, shade, smooth) in zip(mesh.polygons, finishes):
        p.material_index = keys.index(m)
        p.use_smooth = smooth
        for i, k in enumerate(p.loop_indices):
            s = shade[i] if isinstance(shade, tuple) else shade
            col.data[k].color = (*(c*s for c in m.diffuse_color[:3]), 1)
    if centre is not None:
        mesh.normals_split_custom_set_from_vertices([(v-centre).normalized() for v in verts])
    ob = bpy.data.objects.new(name, mesh)
    scene.collection.objects.link(ob)
    verts.clear()
    faces.clear()
    finishes.clear()


# Clip the geodesic skin at the deck. Keep each joint on a common chord
# with a recessed strip shared by the adjacent composite panels.
centre = up*14
bm = bmesh.new()
bmesh.ops.create_icosphere(bm, subdivisions=4, radius=6.5)
for f in bm.faces:
    corners = [centre+v.co for v in f.verts]
    panel = []
    for a,b in zip(corners, corners[1:]+corners[:1]):
        if a.z >= 9.59:
            panel.append(a)
        if (a.z >= 9.59) != (b.z >= 9.59):
            panel.append(a.lerp(b, (9.59-a.z)/(b.z-a.z)))
    if not panel:
        continue
    mid = sum(panel, Vector()) / len(panel)
    tint = rng.uniform(.93, 1.03) * min(1., .78 + (mid.z-9.59)*.095)
    inner = [p.lerp(mid, .068) for p in panel]
    joint = [p.lerp(centre, .0013) if p.z < 20.49 and max(abs(p.x),abs(p.y))<6.49
             else p for p in panel]
    face(inner, shell, tint, True)
    for i in range(len(panel)):
        face([joint[i-1], joint[i], inner[i], inner[i-1]], shell,
             (.48*tint, .48*tint, tint, tint), True)
bm.free()
finish('Bonded composite • recessed panel joints', centre)


def ring(r, z, r2, z2, m, low=1., high=1., n=96):
    for i in range(n):
        a,b = radial(i*tau/n), radial((i+1)*tau/n)
        x,y = (low[i-1], low[i]) if isinstance(low,list) else (low,low)
        u,v = (high[i-1], high[i]) if isinstance(high,list) else (high,high)
        pts = [r*a+z*up, r*b+z*up, r2*b+z2*up, r2*a+z2*up]
        face(pts[:3] if not r2 else pts, m, (x,y,v) if not r2 else (x,y,v,u))


def box(a, radius, lateral, z, depth, width, height, m, shade=1.):
    x,y = radial(a), radial(a+tau/4)
    c = radius*x + lateral*y + z*up
    axes = [depth*x/2, width*y/2, height*up/2]
    for i,w in enumerate(axes):
        u,v = axes[i-2], axes[i-1]
        for s in (-1,1):
            p = c+s*w
            face([p-u-s*v,p+u-s*v,p+u+s*v,p-u+s*v], m, shade)


# Splash zone and long vertical streaks under the balcony weeps.
wet = [rng.uniform(.38,.70) for _ in range(96)]
dry = [rng.uniform(.92,1.01) for _ in wet]
stain = [rng.uniform(.40,.58) if i%8==7 else rng.uniform(.66,.81) for i in range(96)]
ring(5,0,5,.56,cement,.37,wet)
ring(5,.56,4.97,.61,cement)
ring(4.97,.61,4.97,1.48,plaster,wet,dry)
ring(4.97,1.48,4.97,4.42,plaster,dry,dry)
ring(4.97,4.42,5,4.49,trim,.55,.8)
ring(5,4.49,5,4.65,plaster)
ring(5,4.65,4.97,4.69,plaster)
ring(4.97,4.69,4.97,7.4,plaster,dry,dry)
ring(4.97,7.4,4.97,8.97,plaster,dry,stain)
ring(4.97,8.97,6.4,9,cement,.46,.72)
ring(6.4,9,6.4,9.47,cement,wet,dry)
ring(6.4,9.47,6.4,9.56,alloy)
ring(6.4,9.56,6.35,9.6,cement)
ring(6.35,9.6,4.92,9.6,cement,1.,.64)
ring(4.92,9.6,4.92,9.76,trim)
ring(4.92,9.76,0,9.76,trim)
finish('Cast drum • marine render and gallery')

for i in range(36):
    a = tau*i/36
    box(a,6.22,0,10.14,.052,.052,1.1,alloy)
    box(a,6.22,0,9.64,.15,.13,.08,trim)
    if i%3==0:
        box(a,5.48,0,8.87,1.18,.24,.3,cement,.74)
        box(a,5.16,0,8.61,.5,.24,.32,cement,.68)
        box(a,6.404,0,9.33,.012,.095,.065,shadow)
        face([6.414*radial(a)+y*radial(a+tau/4)+z*up
              for y,z in [(-.052,9.3),(.012,rng.uniform(9,9.22)),(.043,9.3)]], oxide)
for z in [10.11,10.67]:
    r = 6.22
    for j in range(6):
        a,b = tau*j/6,tau*(j+1)/6
        ring(r+.033*cos(a),z+.033*sin(a),r+.033*cos(b),z+.033*sin(b),alloy,n=72)
finish('Gallery • scuppers, stanchions and handrails')

for i in range(8):
    a = tau*i/8
    for z in (3.28,6.83):
        box(a,4.95,0,z,.14,1.16,.94,trim)
        box(a,5.03,0,z,.04,1.04,.84,shadow)
        for j in range(7):
            box(a,5.07,0,z+.115*j-.345,.102,1.04,.054,slate)
        box(a,5,0,z+.49,.32,1.26,.075,plaster)
    if i%2:
        a += tau/16
        box(a,5.06,0,4.5,.13,.13,9,trim)
        for z in (.74,2.62,4.5,6.38,8.26):
            box(a,5.035,0,z,.23,.19,.076,alloy)
finish('Air intake banks and downpipes')

a = -tau/4
box(a,5,0,1.23,.22,1.64,2.46,cement)
box(a,5.13,0,1.23,.08,1.43,2.31,shadow)
for s in (-1,1):
    box(a,5.17,s*.348,1.23,.078,.677,2.23,slate)
    box(a,5.24,s*.095,1.13,.08,.034,.32,alloy)
box(a,5.34,0,.073,.84,1.83,.146,cement)
box(a,5.18,0,2.52,.69,1.96,.095,trim)
box(a,5.05,-1.54,1.49,.76,.61,.87,trim)
for x in (-1.69,-1.48):
    box(a,5.05,x,.54,.08,.08,1.08,slate)
finish('Service entrance and cable risers')

bpy.ops.wm.save_as_mainfile(filepath=str(root/'ReefDome.blend'))
