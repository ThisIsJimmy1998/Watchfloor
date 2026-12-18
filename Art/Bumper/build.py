"""Yulin quay arch fender. X along quay, -Y seaward, Z deck datum."""
import bpy
from math import tau, cos, sin
from pathlib import Path
from random import Random
from bake import bake

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0
rng = Random(23)
mats = {}
for name, rough, metal in [('rubber',.8,0),('dark',.64,0),('steel',.52,.73)]:
    m = bpy.data.materials.new(name)
    m.roughness, m.metallic = rough, metal
    m.use_nodes = True
    nodes = m.node_tree.nodes
    color = nodes.new('ShaderNodeVertexColor')
    color.layer_name = 'Color'
    bsdf = nodes.get('Principled BSDF')
    bsdf.inputs['Roughness'].default_value = rough
    bsdf.inputs['Metallic'].default_value = metal
    m.node_tree.links.new(color.outputs[0], bsdf.inputs['Base Color'])
    mats[name] = m


def sweep(name, kind, profile, levels, pos=(0,0,0), forward=False):
    # Profile is counterclockwise in the plane normal to the sweep.
    verts, faces, colors = [], [], []
    n = len(profile)
    for j,(h,scale,shade) in enumerate(levels):
        for k,(u,v,col) in enumerate(profile):
            x,y,z = pos
            verts.append((x+u*scale, y-h, z+v*scale) if forward
                         else (x+u*scale,y+v*scale,z+h))
            factor = shade*rng.uniform(.89,1.11)
            colors.append(tuple(((factor*c/255+.055)/1.055)**2.4 for c in col)+(1,))
            if j:
                a,b = n*(j-1)+k, n*(j-1)+(k+1)%n
                faces.append((a,b,b+n,a+n))
    faces.extend([tuple(reversed(range(n))),tuple(range(len(verts)-n,len(verts)))])
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    mesh.materials.append(mats[kind])
    attr = mesh.color_attributes.new(name='Color', type='FLOAT_COLOR', domain='POINT')
    for p,c in zip(attr.data,colors):
        p.color = c
    for f in mesh.polygons:
        f.use_smooth = f.index < len(faces)-2
    bpy.context.collection.objects.link(bpy.data.objects.new(name,mesh))


def grey(v):
    return (v,v+2,v+4)


def mirror(half):
    return half+[(-u,v,c) for u,v,c in reversed(half)]


# Wide root, elastic shoulders and open cavity beneath the contact panel.
outer = [(-.55,-.11,grey(21)),(-.55,-.23,grey(32)),(-.515,-.26,grey(43)),
         (-.433,-.275,grey(21)),(-.403,-.34,grey(30)),(-.37,-.49,grey(38)),
         (-.386,-.58,grey(42)),(-.43,-.637,grey(28)),(-.43,-.7,grey(20))]
inner = [(.295,-.105,grey(17)),(.195,-.445,grey(20)),(.14,-.5,grey(15))]
sweep('Hollow arch','rubber',mirror(outer)+mirror(inner),
      [(-3.4,.965,.62),(-3.367,1,.9),(-3.18,1,.75),(-2.65,1,.82),
       (-1.66,1,1.1),(-.79,1,1),(-.438,1,1.1),(-.4,.973,.76)])

plate = mirror([(-.435,-.675,grey(24)),(-.435,-.733,grey(43)),(-.407,-.761,grey(63)),
                (-.334,-.765,grey(53)),(-.304,-.756,grey(34)),(-.289,-.765,grey(50)),
                (-.16,-.765,grey(58)),(-.077,-.765,grey(34))])
sweep('Replaceable face','dark',plate,
      [(-3.29,.968,.69),(-3.265,1,.86),(-2.96,1,.71),(-2.84,1,1.04),
       (-2.16,1,.89),(-2.12,1,1.31),(-2.08,1,1.02),(-1.7,1,.92),
       (-1.3,1,1.13),(-.54,1,.87),(-.5,.976,.72)])
sweep('Central wear strip','rubber',mirror([(-.06,-.75,grey(20)),(-.06,-.792,grey(32)),
       (-.046,-.81,grey(49))]),[(-3.25,.96,.78),(-3.21,1,.94),(-2.12,1,1.44),
       (-1.8,1,.8),(-.58,1,1.08),(-.54,.96,.73)])

rust, steel, zinc = (125,75,42),(98,99,99),(153,156,155)
sweep('Galvanised header','steel',mirror([(-.78,.05,steel),(-.78,-.157,rust),
       (-.756,-.18,zinc),(-.59,-.18,steel)]),
      [(-.43,.98,.65),(-.413,1,.95),(-.227,1,1),(-.2,.97,1.19)])


def bolt(x,h,d,r):
    hexagon = [(r*cos(i*tau/6),r*sin(i*tau/6),steel if i%2 else zinc) for i in range(6)]
    sweep('Anchor stud','steel',hexagon,[(d,1.2,.5),(d+.025,1.2,.84),
          (d+.03,.94,1.12),(d+.069,.94,.91),(d+.077,.75,1.15)],(x,0,h),True)


for s in (-1,1):
    # Continuous narrow retaining bars clamp the foot of the extrusion.
    sweep('Clamp bar','steel',mirror([(-.056,-.23,rust),(-.056,-.276,steel),
          (-.048,-.286,zinc)]),[(-3.33,1,.55),(-2.6,1,.73),(-1.55,1,.95),(-.38,1,1)],
          (.488*s,0,0))
    for h in (-3.18,-2.3,-1.46,-.59):
        bolt(.488*s,h,.275,.041)
    bolt(.65*s,-.315,.175,.058)
    bolt(.23*s,-.315,.175,.05)

# Small paint transfers broken up by longitudinal motion against the hull.
for sign in (-1,1):
    for j in range(8):
        h = rng.choice((-2.12,-1.3,-2.84))+rng.uniform(-.095,.095)
        w = rng.uniform(.028,.088)
        d = rng.uniform(.002,.01)
        tint = rng.choice([(96,88,76),grey(34),grey(87)])
        sweep('Contact abrasion','dark',[(-w,-d,grey(54)),(-w*.21,-d,tint),
              (w,-d*.66,grey(56)),(w*.2,d,tint),(-w*.52,d,tint)],
              [(.762,1,.6),(.767,1,1)],(sign*rng.uniform(.17,.2),0,h),True)

bpy.ops.wm.save_as_mainfile(filepath=str(Path(__file__).with_name('Bumper.blend')),compress=True)
bake()
