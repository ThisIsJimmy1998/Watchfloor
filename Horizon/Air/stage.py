"""Temporary photographic stage, added after the editable asset is saved."""
import bpy
from mathutils import Vector as V

def shoot(root,name,draft=False):
    scene=bpy.context.scene
    scene.render.engine='CYCLES'
    scene.cycles.samples=3 if draft else 18
    scene.cycles.max_bounces=3
    scene.cycles.use_denoising=True
    scene.render.threads_mode='FIXED'
    scene.render.threads=3
    scene.render.resolution_percentage=100
    scene.render.resolution_x=864 if draft else 1920
    scene.render.resolution_y=540 if draft else 1200
    scene.render.image_settings.file_format='PNG'
    scene.view_settings.look='AgX - Medium High Contrast'
    scene.world=bpy.data.worlds.new('Softbox')
    scene.world.color=(.42,.49,.6)
    air=name=='Reaper'
    bpy.ops.mesh.primitive_plane_add(size=600,location=(0,0,-19 if air else -.001))
    m=bpy.data.materials.new('Cyclorama')
    m.diffuse_color=(.126,.196,.274,1) if air else (.184,.223,.264,1)
    m.use_nodes=True
    m.node_tree.nodes.get("Principled BSDF").inputs["Base Color"].default_value=m.diffuse_color
    bpy.context.object.data.materials.append(m)
    for p,power,size,color in [((7,-6,13),2850,7,(1,.915,.77)),((-6,8,9),3100,6,(.78,.87,1)),((-7,-6,4),900,5,(.77,.9,1))]:
        bpy.ops.object.light_add(type='AREA',location=p)
        light=bpy.context.object
        light.rotation_euler=(-V(p)).to_track_quat('-Z','Y').to_euler()
        light.data.energy=power
        light.data.shape='DISK'
        light.data.size=size
        light.data.color=color
    bpy.ops.object.camera_add()
    cam=scene.camera=bpy.context.object
    cam.data.lens=64
    cam.location=(18,-25,12) if air else (26,-28,14)
    cam.rotation_euler=(V((-1,-1,.2) if air else (0,0,1.72))-cam.location).to_track_quat('-Z','Y').to_euler()
    scene.render.filepath=str(root/(name+('-draft' if draft else '')+'.png'))
    bpy.ops.render.render(write_still=True)
