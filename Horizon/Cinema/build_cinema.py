"""Run with bpy 5.3 or blender -b -t 3 -P build_cinema.py. Pass -- --draft to test."""
import sys
from math import radians, sin, cos
from pathlib import Path
import bpy
from mathutils import Vector, Euler

ROOT=Path(__file__).resolve().parent
DRAFT='--draft' in sys.argv
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
scene=bpy.context.scene
scene.name='Horizon • reef patrol'
scene.render.engine='CYCLES'
scene.render.threads_mode='FIXED'
scene.render.threads=3
scene.cycles.samples=3 if DRAFT else 12
scene.cycles.max_bounces=4
scene.cycles.use_denoising=True
scene.cycles.sample_clamp_indirect=4
scene.render.resolution_x=1920
scene.render.resolution_y=1080
scene.render.resolution_percentage=40 if DRAFT else 100
scene.render.image_settings.file_format='JPEG'
scene.render.image_settings.quality=95
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'

def asset(path):
    group=bpy.data.collections.new(path.split('/')[-1]+' | library')
    with bpy.data.libraries.load(str(ROOT.parent/(path+'.blend')),link=True) as (source,target):
        target.objects=source.objects
    for item in target.objects:
        if item.type=='MESH':
            group.objects.link(item)
    return group

def place(group,loc=(0,0,0),angles=(0,0,0)):
    item=bpy.data.objects.new(group.name.split(' |')[0],None)
    item.instance_type='COLLECTION'
    item.instance_collection=group
    item.location=loc
    item.rotation_euler=Euler(tuple(map(radians,angles)))
    scene.collection.objects.link(item)
    return item

place(asset('Reef/Reef'))
bpy.ops.mesh.primitive_plane_add(size=60000,location=(0,0,-.4))
sea=bpy.context.object
sea.name='Open ocean • horizon extension'
sea.data.materials.append(next(m for m in bpy.data.materials if '194867' in m.name))
water=sea.data.color_attributes.new(name='Color',type='FLOAT_COLOR',domain='POINT')
for point in water.data: point.color=(.0044,.022,.065,1)
tower=asset('Reef/Dome')
for x in (1370,1450,1530):
    place(tower,(x,122,4))
ship=asset('Sea/Support')
for x in (530,830,1130):
    place(ship,(x,108,0))
jet=asset('Air/Dragon')
for x in range(-640,-449,38):
    place(jet,(x,48,4.02),(0,0,-90))

def camera(name,eye,target,lens,frame):
    data=bpy.data.cameras.new(name)
    data.lens=lens
    data.clip_end=35000
    obj=bpy.data.objects.new(name,data)
    scene.collection.objects.link(obj)
    obj.location=eye
    obj.rotation_euler=(Vector(target)-Vector(eye)).to_track_quat('-Z','Y').to_euler()
    marker=scene.timeline_markers.new(name,frame=frame)
    marker.camera=obj
    return obj

hero=camera('Patrol',(535,-1960,1170),(135,20,-552),20,1)
flight=camera('Flightline',(-686,-2,24),(-633,49,5),54,2)
scene.frame_end=2
scene.camera=hero
scene.frame_set(1)
craft=place(asset('Air/Reaper'),hero.location+hero.rotation_euler.to_matrix()@Vector((2.3,-2.84,-15.8)),(-23,-5,-33))
hero.data.dof.use_dof=True
hero.data.dof.focus_object=craft
hero.data.dof.aperture_fstop=16

world=bpy.data.worlds.new('Trade winds')
scene.world=world
world.use_nodes=True
nodes=world.node_tree.nodes
sky=nodes.new('ShaderNodeTexSky')
sky.sun_disc=False
sky.sun_elevation=radians(19)
sky.sun_rotation=radians(62)
sky.aerosol_density=1.6
bg=nodes['Background']
world.node_tree.links.new(sky.outputs[0],bg.inputs[0])
bg.inputs[1].default_value=.113
sun=bpy.data.lights.new('Low sun','SUN')
sun.energy=7.8
sun.angle=.028
sun.color=(1,.72,.47)
source=bpy.data.objects.new('Sunset',sun)
scene.collection.objects.link(source)
source.location=(-1400,145,540)
source.rotation_euler=(-source.location).to_track_quat('-Z','Y').to_euler()
# A bounded layer of maritime haze with physically distance-dependent attenuation.
bpy.ops.mesh.primitive_cube_add(size=2,location=(0,0,600))
mist=bpy.context.object
mist.name='Marine haze'
mist.scale=(5100,5100,610)
mist.display_type='WIRE'
m=bpy.data.materials.new('Suspended sea salt')
m.use_nodes=True
nt=m.node_tree
nt.nodes.remove(nt.nodes.get('Principled BSDF'))
scatter=nt.nodes.new('ShaderNodeVolumeScatter')
scatter.inputs['Density'].default_value=.000052
scatter.inputs['Color'].default_value=(.74,.86,1,1)
scatter.inputs['Anisotropy'].default_value=.32
nt.links.new(scatter.outputs[0],nt.nodes['Material Output'].inputs['Volume'])
mist.data.materials.append(m)

for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        space=area.spaces.active
        space.clip_end=20000
        space.region_3d.view_perspective='CAMERA'
        space.overlay.show_overlays=False
        space.shading.color_type='MATERIAL'
scene.render.filepath='//Patrol.jpg'
if not DRAFT:
    bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'Horizon.blend'),relative_remap=True,compress=True)
    bpy.ops.file.make_paths_relative()
    bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'Horizon.blend'),compress=True)
for frame,cam in enumerate((hero,flight),1):
    scene.frame_set(frame)
    scene.camera=cam
    scene.render.filepath=str(ROOT/(cam.name+('.draft' if DRAFT else '')+'.jpg'))
    bpy.ops.render.render(write_still=True)
