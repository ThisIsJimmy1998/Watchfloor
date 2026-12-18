"""Basa apron and landscape • bpy 5.3 • pass --preview for a camera render."""
import math
import random
import sys
from pathlib import Path
from math import sin, cos, pi, hypot, tau
import bpy
import numpy as np
from mathutils import Vector

ROOT = Path(__file__).resolve().parent
rng = random.Random(409)
u, pick = rng.uniform, rng.choice
chalk, lime, azure, iron = 'ede9de','bdbcae','4b8894','37454a'
ash, slab, tar, gold, red = '929792','bdbcb3','596262','f2b435','c54e38'
glass, snow, lawn, shale = '26404e','faf9ef','849159','6c7466'
runway = ['9c9e99','a8a9a3','a4a69f','9fa19e','a6a7a4']
paving = ['c2bfb2','c7c5bb','b6b6ae','bbbcb7','bfbbb1']
greens = ['475e32','63773e','566c36','39532e','778446']
V, F, C = [], [], []
materials = {}

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    materials.clear()
    bpy.context.preferences.filepaths.save_version=0

def rgb(color):
    s=np.array(list(bytes.fromhex(color)))/255.
    return tuple(np.where(s<=.04045,s/12.92,((s+.055)/1.055)**2.4))

def material(c):
    if c not in materials:
        m=bpy.data.materials.new('Finish '+c)
        m.diffuse_color=(*rgb(c),1)
        m.use_nodes=True
        node=m.node_tree.nodes.get('Principled BSDF')
        node.inputs['Base Color'].default_value=m.diffuse_color
        node.inputs['Roughness'].default_value=.86
        if c in runway+paving+[ash,lime,'b2ae91','898e61','8d9065',tar,shale]:
            nt=m.node_tree
            tex=nt.nodes.new('ShaderNodeTexNoise')
            tex.inputs['Scale'].default_value=.24
            tex.inputs['Detail'].default_value=4.
            nt.links.new(nt.nodes.new('ShaderNodeTexCoord').outputs['Object'],tex.inputs[0])
            ramp=nt.nodes.new('ShaderNodeValToRGB')
            for stop,k in zip(ramp.color_ramp.elements,[.45,1.22]):
                stop.color=(*(k*i for i in rgb(c)),1.)
            nt.links.new(tex.outputs['Fac'],ramp.inputs[0])
            nt.links.new(ramp.outputs['Color'],node.inputs['Base Color'])
        materials[c]=m
    return materials[c]

def flush(name, smooth=False):
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(V,[],F)
    slots={c:i for i,c in enumerate(dict.fromkeys(C))}
    for c in slots:
        mesh.materials.append(material(c))
    mesh.polygons.foreach_set('material_index',np.array([slots[c] for c in C],dtype='i'))
    if smooth: mesh.shade_smooth()
    mesh.update()
    ob=bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(ob)
    V.clear(); F.clear(); C.clear()
    return ob

def face(points,c):
    F.append(tuple(range(len(V),len(V)+len(points))))
    V.extend(points); C.append(c)

def ring(x,y,r,n,angle=0):
    return [(x+r*cos(i*tau/n+angle),y+r*sin(i*tau/n+angle)) for i in range(n)]

def solid(points,z,h,c,top=None):
    p=len(V); n=len(points)
    V.extend((x,y,z) for x,y in points)
    V.extend((x,y,z+h) for x,y in (top or points))
    F.extend([tuple(range(p+n-1,p-1,-1)),tuple(range(p+n,p+2*n))])
    for i in range(n):
        a,b=p+i,p+(i+1)%n
        F.append((a,b,b+n,a+n))
    C.extend([c]*(n+2))

def drum(x,y,z,r,h,c,n=12,r2=None):
    solid(ring(x,y,r,n),z,h,c,ring(x,y,r2,n) if r2 else None)

def rect(x,y,w,d,a=0):
    return [(x+i*cos(a)-j*sin(a),y+i*sin(a)+j*cos(a))
             for i,j in [(-w/2,-d/2),(w/2,-d/2),(w/2,d/2),(-w/2,d/2)]]

def box(x,y,z,w,d,h,c,a=0):
    solid(rect(x,y,w,d,a),z,h,c)

def tile(x,y,z,w,d,c,a=0):
    face([(i,j,z) for i,j in rect(x,y,w,d,a)],c)

def line(x,y,X,Y,z,w,c,h=0):
    args=((x+X)*.5,(y+Y)*.5,z,hypot(X-x,Y-y),w)
    angle=math.atan2(Y-y,X-x)
    if h: box(*args,h,c,angle)
    else: tile(*args,c,angle)

def path(points,z,w,c,h=0,loop=False):
    for a,b in zip(points,points[1:]+points[:int(loop)]):
        line(*a,*b,z,w,c,h)

def circle(x,y,r,z,w,c,n=32,start=0,end=tau):
    path([(x+r*cos(t),y+r*sin(t)) for t in np.linspace(start,end,n+1)],z,w,c)

def save(name):
    count=sum(len(o.data.loop_triangles) for o in bpy.context.scene.objects if o.type=='MESH')
    print(name,count,'triangles',flush=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/(name+'.blend')),compress=True)

def building(x,y,w,d,h,c=None):
    c=c or pick([lime,'d2cdb6','d5d1c6','ccc6b7'])
    box(x,y,3.7,w,d,h,c)
    for i in range(int(h/4)):
        for s in [-1,1]:
            tile_z=6.1+4*i
            face([(x-w*.44,y+s*(d/2+.06),tile_z),(x+w*.44,y+s*(d/2+.06),tile_z),
                  (x+w*.44,y+s*(d/2+.06),tile_z+1.2),(x-w*.44,y+s*(d/2+.06),tile_z+1.2)][::-s],glass)
    box(x,y,3.7+h,w+1,d+1,.57,pick([chalk,lime,'acb7b7','a06e59','8f9e98']))
    for i in (-1,1):
        box(x+i*w*.27,y+d*.24,4.27+h,3,3,1.25,ash)
    box(x,y-d/2-1,6.5,w*.25,2.5,.38,chalk)

def palm(x,y):
    h=u(6,15)
    drum(x,y,3.65,.38,h,'817455',4,.21)
    a=u(0,tau)
    for j in range(7):
        t=a+j*tau/7
        d=u(3,5.5); dx,dy=cos(t),sin(t)
        z=h+3.65; m=z+u(.4,2.1)
        left=(x+d*.5*dx-dy,y+d*.5*dy+dx,m)
        right=(x+d*.5*dx+dy,y+d*.5*dy-dx,m)
        face([(x,y,z),right,left],pick(greens))
        face([right,(x+d*dx,y+d*dy,z-u(.5,2.5)),left],pick(greens))

def hangar(x,y,w,d,h):
    box(x,y,4,w,d,h,lime)
    box(x,y-d/2,4,w*.88,.6,h*.91,iron)
    if rng.random()<.76:
        for k in range(6):
            box(x+w*.142*(k-2.5),y-d/2-.39,4,w*.14,.37,h*.89,ash)
    box(x,y-d/2-.5,4+h*.91,w*.93,1,.65,chalk)
    for s in [-1,1]:
        box(x+s*w*.49,y,4,2,d,h+1,ash)
        box(x,y+s*d*.44,h+4,w,1,.85,iron)
    c=pick([chalk,'a7b5b7','7a8f90','c3c5bb'])
    for k in range(10):
        x0,x1=k/10,(k+1)/10
        a,b=x+w*(x0-.5)*1.04,x+w*(x1-.5)*1.04
        z,Z=4+h+3.6*sin(pi*x0),4+h+3.6*sin(pi*x1)
        face([(a,y-d*.52,z),(b,y-d*.52,Z),(b,y+d*.52,Z),(a,y+d*.52,z)],c)
        for s in [-1,1]:
            Y=y+s*d*.5
            face([(a,Y,3+h),(b,Y,3+h),(b,Y,Z),(a,Y,z)][::-s],lime)
    for i in (-1,0,1):
        tile(x,y+i*d*.3,7.75+h,w*.13,1.8,glass)
        for s in [-1,1]:
            box(x+s*(w/2+2),y+i*d*.3,4,4,3,2.5,chalk)

def grove(x,y):
    r=u(2.6,7); h=u(2,5)
    p=ring(x,y,r,5,u(0,1))
    cap=[(x+(a-x)*.74,y+(b-y)*.74) for a,b in p]
    for i in range(5):
        a,b=p[i],p[(i+1)%5]
        m,n=cap[i],cap[(i+1)%5]
        face([(*a,3.6),(*b,3.6),(*n,3.6+h),(*m,3.6+h)],pick(greens))
        face([(*m,3.6+h),(*n,3.6+h),(x,y,4+h+r*.4)],pick(greens))

def lighting():
    scene=bpy.context.scene
    scene.render.engine='CYCLES'
    scene.cycles.samples=5
    scene.cycles.use_denoising=True
    scene.cycles.max_bounces=2
    scene.render.threads_mode='FIXED'
    scene.render.threads=3
    scene.render.resolution_x=1920
    scene.render.resolution_y=1080
    scene.render.resolution_percentage=100
    scene.world=bpy.data.worlds.new('Maritime sky')
    scene.world.use_nodes=True
    bg=scene.world.node_tree.nodes['Background']
    bg.inputs[0].default_value=(.63,.78,.99,1)
    bg.inputs[1].default_value=.64
    bpy.ops.object.light_add(type='SUN',location=(-600,-1100,1350))
    sun=bpy.context.object
    sun.data.energy=4.8
    sun.data.angle=.04
    sun.data.color=(1,.95,.87)
    sun.rotation_euler=(-sun.location).to_track_quat('-Z','Y').to_euler()
    bpy.ops.object.camera_add(location=(360,-320,140))
    cam=bpy.context.object
    cam.rotation_euler=(Vector((0,110,5))-cam.location).to_track_quat('-Z','Y').to_euler()
    cam.data.lens=31
    cam.data.ortho_scale=3750
    cam.data.clip_end=20000
    cam.data.clip_start=1
    scene.camera=cam
    scene.view_settings.view_transform='AgX'
    scene.view_settings.look='AgX - Medium High Contrast'
    scene.render.filepath='//Basa.jpg'
    for area in bpy.context.screen.areas:
        if area.type=='VIEW_3D':
            space=area.spaces.active
            space.clip_end=25000
            space.clip_start=.5
            space.region_3d.view_perspective='CAMERA'
            space.overlay.show_overlays=False
            space.shading.color_type='MATERIAL'

def fields():
    tile(0,0,3.49,20000,20000,'887b54')
    for x in range(-2500,2501,125):
        for y in range(-1450,1451,95):
            tile(x,y,3.5,122,93,pick(['8b945c','9b9662','636f47','7b814e','a69b6b','708051']))
    for s in [-1,1]:
        for k,c in enumerate(['4f7059','667e75','839696','a9b2ae']):
            prev=None
            for x in range(-7300,7301,55):
                d=1250+1010*k
                z=(105+k*104)*(1+.19*sin(x*.003+k*17)+.085*cos(x*.006+6*k)+.31*sin(x*.0014+s*k)+u(-.023,.023))
                row=[(x,s*(d-530),0),(x,s*(d-320),z*.52),(x,s*d,z),(x,s*(d+520),0)]
                if prev:
                    for i in range(3):
                        face([prev[i],row[i],row[i+1],prev[i+1]][::s],c)
                prev=row
    flush('Foothills and rice fields',True)
    tile(0,22,3.54,2800,355,'a39a6a')
    for i in range(4600):
        tile(u(-1380,1380),u(-146,187),u(3.55,3.62),u(3,34),u(1,8),
             pick(['919258','b3a377','a59264','959156','aaa16c']),u(-.2,.2))
    for x in range(-1950,1951,6):
        for y in [-489,-315,344,372,466,502,590,643,695]:
            if u(0,1)<.8: grove(x,y+u(-47,47))
    for x in range(-450,450,12):
        palm(x,238)
        grove(x,322)
    for x in range(-1230,1231,33):
        for y in [-239,397]:
            building(x,y+u(-24,24),u(11,22),u(9,18),u(4,9))
    flush('Villages and tree line')

def strip():
    tile(0,0,3.8,2450,57,'847f74')
    box(0,0,3.82,2400,46,.16,'555853')
    for x in range(-1190,1200,20):
        for y in range(-20,21,5):
            tile(x,y,4,19.95,4.97,pick(['73736e','767671','70716e','70716b']))
    for s in [-1,1]:
        tile(0,s*22.45,4.03,2400,.64,snow)
        for x in range(-1200,1201,25):
            drum(x,s*25,3.8,.34,.32,iron,6)
            drum(x,s*25,4.12,.25,.26,'fff3b7',6)
        for i in range(6):
            for t in [-1,1]:
                tile(s*1170,t*(2.2+3.31*i),4.04,31,1.93,snow)
                drum(s*1200,t*(3+3.45*i),4.03,.24,.24,'5bc595',6)
        tile(s*1189,0,4.04,2,43,snow)
        for x in (752,887,1020):
            for t in [-1,1]:
                tile(x*s,t*13,4.04,36 if x==887 else 19,5 if x==887 else 2,snow)
        for i,digit in enumerate('09' if s<0 else '27'):
            for k,(dx,dy,w,d) in enumerate([(8,0,1.5,7),(4,3,8,1.35),(-4,3,8,1.35),(-8,0,1.5,7),(-4,-3,8,1.35),(4,-3,8,1.35),(0,0,1.5,7)]):
                if str(k) in {'0':'012345','9':'012356','2':'01346','7':'012'}[digit]:
                    tile(s*(1110-dx),s*(i*10-5+dy),4.05,w,d,snow)
        for i in range(120):
            tile(s*u(595,984),pick([-1,1])*u(2,6),4.016,u(10,110),u(.11,.37),pick(['585855','605f57','575652']),u(-.006,.006))
    for x in range(-1050,1051,60): tile(x,0,4.04,31,.88,snow)
    tile(0,83,3.94,2350,24,ash)
    tile(0,83,4.04,2310,.5,gold)
    for x in [-1155,-665,-400,45,575,1155]:
        tile(x,49,3.89,26,53,ash)
        tile(x,42,4.04,.56,80,gold)
        for s in [-1,1]:
            face([(x+s*13,23,3.91),(x+s*13,44,3.91),(x+s*34,23,3.91)][::-s],ash)
            face([(x+s*13,71,3.91),(x+s*13,50,3.91),(x+s*34,71,3.91)][::s],ash)
            circle(x+s*24,24,24,4.06,.48,gold,12,-pi/2 if s<0 else pi,0 if s<0 else 1.5*pi)
        for y in (51,53):tile(x,y,4.07,25,.45,gold)
    flush('Runway 09 27 and taxiway')

def apron():
    box(-18,170,3.65,960,152,.33,tar)
    for x in range(-492,462,12):
        for y in range(99,246,10):tile(x,y,4,11.94,9.96,pick(runway))
    tile(-18,114,4.04,946,.53,gold)
    for x in range(-304,-63,48):
        tile(x,141,4.05,.42,54,gold)
        for y in (139,143,147):tile(x,y,4.06,6,.42,gold)
        for s in [-1,1]:
            tile(x+17*s,149,4.05,.45,32,chalk)
            tile(x+14*s,133,4.05,6,.45,chalk)
            circle(x+12*s,126,12,4.06,.5,gold,12,pi if s>0 else -pi/2,1.5*pi if s>0 else 0)
            for j in range(5):
                box(x+18*s,181+11*j,4,.65,.65,10,iron)
        for i in range(12):
            a=i*pi/12
            b=(i+1)*pi/12
            X,Z=x-19*cos(a),14+5*sin(a)
            U,W=x-19*cos(b),14+5*sin(b)
            face([(X,178,Z),(U,178,W),(U,228,W),(X,228,Z)],chalk)
            for y in [178,228]:
                face([(X,y,Z-.7),(U,y,W-.7),(U,y,W),(X,y,Z)],azure)
        for y in [181,225]:
            box(x,y,13.32,37,.7,.66,iron)
        box(x,224,4,34,1.2,8.8,ash)
        for y in [174,190]:
            box(x+21,y,4,3.8,8,2,iron)
            box(x+21,y+1,6,3.6,5.8,1.65,pick([lime,azure,gold]))
    for x in [-450,-381,133,211,290,369,423]:
        hangar(x,199,46 if x>365 else 60,62,14)
    for x in [-425,-364,225,325]:
        circle(x,139,16,4.05,.7,chalk)
        for s in [-1,1]: tile(x+s*4,139,4.06,1.5,14,snow)
        tile(x,139,4.07,8,1.5,snow)
    flush('Flightline | curved maintenance shelters and hardstands')
    x,y=19,188
    building(x,209,91,31,11)
    drum(x,y,4,9,30,lime,8,6)
    for z in [11,19,27]:drum(x,y,z,9-z*.08,.75,azure,8)
    drum(x,y,34,7,4,chalk,8,12)
    drum(x,y,38,13,1,iron,8)
    drum(x,y,39,11,5,glass,8,12)
    for a,b in ring(x,y,11.45,8):drum(a,b,39,.29,5,ash,5)
    drum(x,y,44,13,1.3,chalk,8)
    drum(x,y,45.3,10,1,azure,8)
    for i in range(8): drum(x,y,46+i*1.5,.41,1.5,red if i%2 else snow,6)
    for a,b in ring(x,y,12.8,24):drum(a,b,39,.08,1,ash,5)
    path(ring(x,y,12.8,24),40,.14,ash,.14,True)
    for x in range(-920,901,76):
        tile(x,291,3.66,74,63,lime)
        building(x,294,u(32,58),u(20,44),u(7,17))
        for s in (-1,1): palm(x+s*31,276)
    tile(0,250,3.78,2050,15,tar)
    for x in range(-1000,1000,16):
        tile(x,250,3.8,9,.45,chalk)
        palm(x,262)
        if abs(x)>510:
            grove(x,u(155,225))
            palm(x,u(143,214))
    for x in [-461,-351,-39,74,169,252,404,448]:
        drum(x,166,4,.26,25,iron,7)
        box(x,166,29,5,1.2,2.6,ash)
        for i in range(-1,2): box(x+i*1.6,165.3,29.3,1.25,.34,2,snow)
    flush('Basa | operations, observation gallery and palms')

if __name__=='__main__':
    reset()
    fields()
    strip()
    apron()
    lighting()
    s=bpy.context.scene
    s.render.image_settings.file_format='JPEG'
    s.render.image_settings.quality=93
    save('Basa')
    if '--preview' in sys.argv: bpy.ops.render.render(write_still=True)
