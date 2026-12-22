"""Yulin marine stores. Run with bpy 5.3 or Blender -b -P build_stores.py.

Origin is the center of the slab at grade. +X runs along the ridge.
The existing apron and bollards remain external. Shutters form a separate group.
Coordinates map from Blender (X,Y,Z) to the site's local (X,Z,-Y).
"""
from pathlib import Path
import math
import random
import sys

import bpy
from mathutils import Vector

root = Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0
scene = bpy.context.scene
rng = random.Random(51)
pick, uniform = rng.choice, rng.uniform

# Dry salt bloom, rain streaking and galvanizing use object-space coordinates.
# Each finish also carries a linear diffuse color for the game mesh baker.
def finish(name, tint, rough=.72, metal=.05, wear=.25, streak=(1.,1.,1.)):
    mat = bpy.data.materials.new(name)
    def linear(i):
        return ((i / 255. + .055) / 1.055) ** 2.4 if i > 10 else i/3294.6
    color = tuple(linear(i) for i in bytes.fromhex(tint))
    mat.diffuse_color = (*color,1.)
    mat.roughness = rough
    mat.metallic = metal
    mat.use_nodes = True
    graph = mat.node_tree
    shader = graph.nodes['Principled BSDF']
    shader.location = (400,200)
    shader.inputs['Base Color'].default_value = mat.diffuse_color
    shader.inputs['Metallic'].default_value = metal
    shader.inputs['Roughness'].default_value = rough
    graph.nodes['Material Output'].location = (745,200)
    if wear:
        def node(kind,x,y):
            item = graph.nodes.new('ShaderNode'+kind)
            item.location = (x,y)
            return item
        link = graph.links.new
        uv = node('TexCoord',-910,80)
        scale = node('VectorMath',-680,80)
        scale.operation = 'MULTIPLY'
        scale.inputs[1].default_value = streak
        link(uv.outputs['Object'],scale.inputs[0])
        tex = node('TexNoise',-445,80)
        tex.inputs['Scale'].default_value = 1.27
        tex.inputs['Detail'].default_value = 5.8
        tex.inputs['Roughness'].default_value = .68
        link(scale.outputs[0],tex.inputs['Vector'])
        ramp = node('ValToRGB',-165,115)
        for stop,t,p in zip(ramp.color_ramp.elements,(1-wear,1+wear*.71),(.25,.74)):
            stop.color = (*(min(1.,c*t) for c in color),1.)
            stop.position = p
        link(tex.outputs['Fac'],ramp.inputs[0])
        link(ramp.outputs[0],shader.inputs['Base Color'])
        bump = node('Bump',60,-145)
        bump.inputs['Distance'].default_value = .012
        bump.inputs['Strength'].default_value = .22
        link(tex.outputs['Fac'],bump.inputs['Height'])
        link(bump.outputs['Normal'],shader.inputs['Normal'])
    return mat

zinc = finish('Zinc • folded edge','9ca7aa',.48,.5)
tin = finish('Anodized trim','66767b',.53,.35)
dark = finish('Deep blue enamel','354854',.63,.26)
shade = finish('Recess shadow','19242b',.94,0,0)
black = finish('Rubber seal','24272a',.89,0,0)
clad = [finish('Marine blue • coil '+str(i),c,.57,.19,.32,(2.6,.28,1))
        for i,c in enumerate(['557b9c','5b83a6','5f86a7','577fa3','6086a5','658bac'])]
seam = finish('Standing seam','486987',.49,.24)
cap = finish('Blue ridge flashing','416080',.58,.29)
rooflight = finish('Weathered translucent GRP','a0b9bf',.36,.11,.25,(3,.45,1))
paint = [finish('Salted render '+str(i),c,.86,.02,.35,(2,2,.31))
         for i,c in enumerate(['b9b6ac','c2bfb3','b8b5a9','b4b4a8'])]
wall = paint[0]
plinth = finish('Footing • water line','85837b',.96,0,.52,(2,2,.56))
runoff = finish('Iron runoff','93664c',.86,.06)
glass = [finish('Wired glazing '+str(i),c,.23,.18,.18,(1,1,.33))
         for i,c in enumerate(['405462','354855','435868','354854'])]
amber = finish('Safety enamel','e7aa3a')
red = finish('Fire cabinet','aa4638')
lamp = finish('Opal glass','e6e2d5',.29,.1,0)
vertices, polygons, finishes = [], [], []

def poly(points, mat):
    polygons.append(tuple(range(len(vertices),len(vertices)+len(points))))
    vertices.extend(points)
    finishes.append(mat)

def part(title):
    mesh = bpy.data.meshes.new(title)
    mesh.from_pydata(vertices,[],polygons)
    slots = {m:i for i,m in enumerate(dict.fromkeys(finishes))}
    for m in slots:
        mesh.materials.append(m)
    mesh.polygons.foreach_set('material_index',[slots[m] for m in finishes])
    if mesh.validate():
        raise ValueError('Invalid geometry in '+title)
    mesh.update()
    ob = bpy.data.objects.new(title,mesh)
    scene.collection.objects.link(ob)
    vertices.clear()
    polygons.clear()
    finishes.clear()

def loft(a,b,mat,ends=True):
    if ends:
        poly(a[::-1],mat)
        poly(b,mat)
    for i in range(len(a)):
        poly([a[i-1],a[i],b[i],b[i-1]],mat)

def box(x,y,z,w,d,h,mat):
    p = [(x+i*w*.5,y+j*d*.5,z) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]]
    loft(p,[(i,j,z+h) for i,j,_ in p],mat)

def drum(x,y,z,r,h,mat,n=12,r2=None):
    def circle(radius,H):
        return [(x+radius*math.cos(i*math.tau/n),y+radius*math.sin(i*math.tau/n),H) for i in range(n)]
    loft(circle(r,z),circle(r2 or r,z+h),mat)

def front(x,y,z,w,h,mat):
    poly([(x-w/2,y,z),(x+w/2,y,z),(x+w/2,y,z+h),(x-w/2,y,z+h)],mat)

def elevation():
    # Five clear openings, spaced 30 m apart. Recesses accept separate shutters.
    for x in [-60,-30,0,30,60]:
        box(x,-24.69,5.5,30,.61,7.51,pick(paint))
        for s in [-1,1]:
            X = x+s*9.25
            box(X,-24.68,0,11.5,.64,5.5,pick(paint))
            box(X,-25,.02,11.5,.18,.59,plinth)
            box(X,-25.03,3.48,11.5,.12,.17,tin)
            # Weathered wall cladding and corrugated door jambs.
            for i in range(15):
                px = X-5.22+i*.745
                front(px,-25.009,.63,.033,2.84,plinth)
            box(x+s*3.62,-25.04,0,.22,.34,5.6,tin)
            box(x+s*3.66,-25.21,1.26,.17,.09,.78,amber)
            box(x+s*3.66,-25.26,1.52,.17,.05,.21,black)
        box(x,-23.25,.01,7.6,.2,5.6,shade)
        box(x,-24.04,0,7,1.92,.1,plinth)
        box(x,-25.42,5.52,7.86,1.12,.24,dark)
        box(x,-25.99,5.71,7.96,.09,.1,zinc)
        box(x,-25.49,5.42,1.66,.22,.11,lamp)
        for a in [-3.31,3.31]:
            X = x+a
            poly([(X,-25.1,6.82),(X,-25.1,6.95),(X,-25.95,5.77),(X,-25.95,5.73)],tin)
        # Small side entrance, breaker panel, extinguisher and rain hood.
        X = x+6.12
        box(X,-25.14,0,1.28,.19,2.51,dark)
        front(X,-25.25,.06,1.08,2.33,tin)
        front(X,-25.26,1.37,.76,.7,glass[1])
        box(X+.4,-25.29,1.04,.2,.11,.055,zinc)
        box(X,-25.41,2.6,1.65,.82,.11,tin)
        box(X+1.37,-25.2,.77,.59,.37,.9,red)
        front(X+1.37,-25.39,1.34,.35,.14,lamp)
        box(x-6.18,-25.25,.71,1.42,.5,1.68,zinc)
        for k in range(7):
            front(x-6.18,-25.51,.91+.075*k,1.06,.032,dark)
        for a in (-.5,.5):
            drum(x-6.18+a,-25.31,0,.055,.87,tin,6)
    box(0,24.77,0,149.98,.46,13,wall)
    box(0,25,.01,149.98,.22,.57,plinth)
    part('01 | Receiving bays and service entrances')

    for s in [-1,1]:
        y = s*25
        for i in range(20):
            x = -71.25+i*7.5
            # Vertical ribs terminate above the roller openings.
            start = 5.78 if s<0 and abs(x-3.75-round((x-3.75)/30)*30)<.03 else .55
            box(x-3.75,y+s*.05,start,.21,.25,12.96-start,zinc)
            box(x,y+s*.045,10.17,5.89,.18,1.95,dark)
            for j in range(5):
                box(x+(j-2)*1.11,y+s*.15,10.28,1.03,.08,1.67,pick(glass))
            box(x,y+s*.2,11.16,5.72,.05,.065,tin)
            box(x,y+s*.15,10.09,6.06,.46,.11,zinc)
            box(x,y+s*.23,12.1,6.01,.58,.11,tin)
            for k in range(1,10):
                X=x-3.75+k*.75
                poly([(X-.026,y+s*.02,5.84),(X+.026,y+s*.02,5.84),
                      (X+.026,y+s*.02,10.1),(X-.026,y+s*.02,10.1)][::-s],plinth)
        for j in range(11):
            x=-74.7+14.94*j
            if s<0 and j%2: continue
            drum(x,y+s*.35,.11,.127,12.8,tin,9)
            drum(x,y+s*.35,12.13,.14,.58,zinc,9,.29)
            for z in [.8,4.24,8.21,11.52]:
                box(x,y+s*.25,z,.35,.46,.11,dark)
        box(0,y+s*.17,9.04,150,.23,.19,seam)
        box(0,y+s*.51,12.66,150.9,.46,.32,cap)
        box(0,y+s*.73,12.91,151,.08,.1,zinc)
    part('02 | Clerestory glazing, purlins and drainage')

def gable_ends():
    for s in [-1,1]:
        x = 75*s
        box(x-s*.21,0,0,.42,49.8,13,pick(paint))
        poly([(x,-25.65,13),(x,25.65,13),(x,0,17.5)][::s],wall)
        box(x,0,0,.24,50,.62,plinth)
        box(x,0,9.04,.31,50,.19,seam)
        box(x,0,12.86,.42,50,.17,tin)
        for j in range(9):
            y=-24+j*6
            box(x+s*.06,y,.59,.27,.26,12.32,zinc)
        box(x+s*.19,0,13.59,.28,6.5,2.18,shade)
        for j in range(10):
            box(x+s*.33,0,13.66+j*.21,.22,6.33,.094,tin)
        for y in [-15,-3,9,21]:
            box(x+s*.15,y,6.2,.25,4.71,1.46,shade)
            for j in range(8):
                box(x+s*.32,y,6.26+j*.175,.23,4.6,.057,zinc)
        for y in [-10,-6,4,8]:
            box(x+s*.36,y,.13,.75,2.6,1.64,tin)
            box(x+s*.44,y,.22,.86,2.47,1.42,zinc)
            for j in range(10):
                box(x+s*.89,y,.36+j*.11,.055,2.16,.058,dark)
        for z in [2.28,2.61]:
            box(x+s*.27,-1,z,.2,22,.16,zinc)
    part('03 | Gable vents, heat exchangers and cable trays')

def roof():
    grade=4.5/25.7
    for s in [-1,1]:
        def seat(x,t,h=0):
            return (x,s*t,17.5-grade*t+h)
        def sheet(x,t,w,d,h,material):
            poly([seat(x-w*.5,t-d*.5,h),seat(x+w*.5,t-d*.5,h),
                  seat(x+w*.5,t+d*.5,h),seat(x-w*.5,t+d*.5,h)][::s],material)
        for i in range(200):
            x = (i-99.5)*.755
            sheet(x,12.85,.755,25.7,0,pick(clad))
            # Raised ribs with a darker leeward edge and worn seam tops.
            X = x+.3775
            poly([seat(X-.046,0),seat(X,0,.09),seat(X,25.7,.09),seat(X-.046,25.7)][::s],seam)
            poly([seat(X,0,.09),seat(X+.047,0),seat(X+.047,25.7),seat(X,25.7,.09)][::s],clad[5])
            if i%7==4:
                sheet(x,uniform(4,21),.66,uniform(2,6),.008,pick(clad))
            for _ in range(rng.choice([0,0,1,2])):
                t=uniform(17,22)
                w=uniform(.036,.19)
                poly([seat(x-w,t,.012),seat(x+w,t,.012),seat(x+.09,25.65,.012)][::s],pick([seam,clad[0],clad[2]]))
        for t in [7.83,16.95,24.81]:
            sheet(0,t,151,.09,.095,seam)
        for j in range(13):
            x=-69.375+j*11.25
            sheet(x,10.82,2.38,8.32,.117,cap)
            sheet(x,10.82,2.16,8.03,.13,rooflight)
            for t in [6.87,8.81,10.82,12.83,14.77]:
                sheet(x,t,2.24,.095,.15,zinc)
            for d in [-.42,.42]:sheet(x+d,10.82,.059,8,.154,zinc)
        for x in [-75.43,75.43]:
            sheet(x,12.85,.22,25.7,.111,cap)
            poly([seat(x,0,.11),seat(x,25.7,.11),seat(x,25.7,-.28),seat(x,0,-.28)][::(-s if x>0 else s)],tin)
        sheet(0,.34,151,.68,.16,cap)
    box(0,0,17.49,150.96,.36,.24,seam)
    part('04 | Standing-seam marine roof and rooflights')
    for i in range(7):
        x=-75+(i+.5)*150/7
        box(x,0,17.33,1.65,1.67,.37,cap)
        drum(x,0,17.66,.61,.55,tin,18)
        drum(x,0,17.82,.65,.5,shade,18)
        for j in range(3):
            drum(x,0,17.85+j*.15,.69,.046,zinc,18)
        drum(x,0,18.29,.85,.12,tin,20)
        drum(x,0,18.41,.85,.17,zinc,20,.32)
    part('05 | Ridge extractor assemblies')


def shutters():
    # A separate group for integrations that provide their own moving shutters.
    for index,x in enumerate([-60,-30,0,30,60]):
        bottom = .09 if index not in (1,4) else (2.94 if index==1 else 4.57)
        box(x,-24.97,bottom,6.98,.11,5.54-bottom,tin)
        for j in range(int((5.5-bottom)/.19)):
            front(x,-25.032,bottom+.19*j+.04,6.95,.032,dark)
            front(x,-25.034,bottom+.19*j+.08,6.95,.047,zinc)
        box(x,-25.09,bottom,6.99,.22,.105,black)
        for a in [-2.94,2.94]:
            box(x+a,-25.14,bottom+.14,.43,.09,.11,amber)
        if bottom<1:
            for k in range(-2,3):
                front(x+1.14*k,-25.06,1.68,.87,.38,shade)
                front(x+1.14*k,-25.073,1.73,.76,.28,glass[2])
        # Bay numbers stencilled on blue enamel plaques.
        box(x,-25.09,6.53,1.58,.13,1.86,cap)
        for j,(dx,dz,w,h) in enumerate([(0,.68,.79,.12),(.35,.33,.12,.65),
                (.35,-.33,.12,.65),(0,-.68,.79,.12),(-.35,-.33,.12,.65),
                (-.35,.33,.12,.65),(0,0,.79,.12)]):
            if str(j) in ['12','01346','01236','1256','02356'][index]:
                front(x+dx,-25.16,7.45+dz-h*.5,w,h,lamp)
    part('06 | Roller shutters')


def patina():
    # Ambient weathering stored on the actual mesh, including at game export.
    for ob in scene.objects:
        mesh=ob.data
        colors=mesh.color_attributes.new(name='Color',type='FLOAT_COLOR',domain='CORNER')
        for m in mesh.materials:
            if m.get('vertex_tint'):continue
            nt=m.node_tree
            bs=nt.nodes.get('Principled BSDF')
            socket=bs.inputs['Base Color']
            v=nt.nodes.new('ShaderNodeVertexColor')
            v.layer_name='Color'
            v.location=(-190,455)
            if socket.is_linked:
                ramp=socket.links[0].from_node
                for stop in ramp.color_ramp.elements:
                    stop.color=(*(stop.color[i]/max(m.diffuse_color[i],.0001) for i in range(3)),1)
                mix=nt.nodes.new('ShaderNodeMixRGB')
                mix.location=(130,325)
                mix.blend_type='MULTIPLY'
                mix.inputs[0].default_value=1
                nt.links.new(v.outputs[0],mix.inputs[1])
                nt.links.new(ramp.outputs[0],mix.inputs[2])
                nt.links.new(mix.outputs[0],socket)
            else:
                nt.links.new(v.outputs[0],socket)
            m['vertex_tint']=True
        for p in mesh.polygons:
            base=mesh.materials[p.material_index].diffuse_color
            for loop in p.loop_indices:
                x,y,z=mesh.vertices[mesh.loops[loop].vertex_index].co
                value=1-.39*math.exp(-z*.8)-.23*math.exp(-abs(13-z)*1.9)
                value+=.04*math.sin(x*.34+y*.31+z)+.025*math.cos(x*5+y*2.5)
                colors.data[loop].color=(*(min(1.,c*value) for c in base[:3]),1)


def presentation():
    scene.render.engine='CYCLES'
    scene.render.threads_mode='FIXED'
    scene.render.threads=3
    scene.cycles.samples=6
    scene.cycles.use_denoising=True
    scene.cycles.max_bounces=3
    scene.render.resolution_x=1728
    scene.render.resolution_y=864
    scene.render.resolution_percentage=100
    scene.world=bpy.data.worlds.new('Hazy sky')
    scene.world.use_nodes=True
    scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.46,.59,.72,1.)
    scene.world.node_tree.nodes['Background'].inputs[1].default_value=.75
    bpy.ops.object.light_add(type='SUN',location=(-75,-64,81))
    sunlight=bpy.context.object
    sunlight.rotation_euler=(-sunlight.location).to_track_quat('-Z','Y').to_euler()
    sunlight.data.energy=4.3
    sunlight.data.color=(1,.91,.78)
    sunlight.data.angle=.052
    bpy.ops.object.camera_add(location=(117,-205,112))
    camera=bpy.context.object
    camera.rotation_euler=(Vector((3,0,7))-camera.location).to_track_quat('-Z','Y').to_euler()
    camera.data.lens=47
    scene.camera=camera
    scene.view_settings.look='AgX - Medium High Contrast'
    for area in bpy.context.screen.areas:
        if area.type=='VIEW_3D':
            space=area.spaces.active
            space.region_3d.view_perspective='CAMERA'
            space.overlay.show_overlays=False
            space.shading.color_type='MATERIAL'


if __name__=='__main__':
    elevation()
    gable_ends()
    roof()
    shutters()
    patina()
    presentation()
    print('Stores',sum(len(o.data.loop_triangles) for o in scene.objects if o.type=='MESH'),'triangles')
    bpy.ops.wm.save_as_mainfile(filepath=str(root/'Stores.blend'),compress=True)
    if '--preview' in sys.argv:
        # Temporary backing for visual review, never exported.
        bpy.ops.mesh.primitive_plane_add(size=1500,location=(0,0,-.01))
        bpy.context.object.data.materials.append(finish("Preview slab","a09c90",.94,0,.42))
        scene.render.filepath=str(root/'review.jpg')
        scene.render.image_settings.file_format='JPEG'
        bpy.ops.render.render(write_still=True)
