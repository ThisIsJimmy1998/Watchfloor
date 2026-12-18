"""Build Yulin • coastal harbor, bpy 5.3. Use --preview to render."""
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

def noise(x,y,s,seed):
    a,b=x/s,y/s
    i,j=np.floor(a).astype(int),np.floor(b).astype(int)
    f,g=a-i,b-j
    grid=np.random.default_rng(seed).normal(size=(np.ptp(i)+2,np.ptp(j)+2))
    return (grid[i,j]*(1-f)+grid[i+1,j]*f)*(1-g)+(grid[i,j+1]*(1-f)+grid[i+1,j+1]*f)*g

def elevation(x,y):
    # Steep headlands encircle a reclaimed flat and a natural channel.
    n=noise(x,y,175,17)*.56+noise(x,y,54,16)*.33+noise(x,y,15,12)*.15
    ridge=np.maximum.reduce([-x-680+112*np.sin(y/220),y-696+73*np.cos(x/168),
                             x-906+120*np.sin(y/180)])
    west=np.maximum.reduce([-x-793,x+410,y-753,-y-569])
    north=np.maximum.reduce([-x-793,x-749,y-753,400-y])
    flat=np.minimum(west,north)
    ridge=np.maximum(ridge,np.minimum(-x-642,620-abs(y))+68)
    ridge=np.maximum(ridge,y-571)
    slope=ridge+95*n
    h=np.minimum(np.minimum(slope,flat+6)*.69,322+56*n)
    h=np.where((y<-600)&(abs(x)<530),-50,h)
    h=np.where((y<-1100)&(abs(x)<930),-50,h)
    return np.maximum(h,65-np.hypot((x-605)*.67,y+515)*.73+18*n)

def surface(name,x,y,z,colors,base):
    nr,nc=x.shape
    V.extend(zip(x.flat,y.flat,z.flat))
    for j in range(nr-1):
        for i in range(j*nc,j*nc+nc-1):
            F.append((i,i+1,i+1+nc,i+nc)); C.append(base)
    ob=flush(name,True)
    attr=ob.data.color_attributes.new(name='Color',type='FLOAT_COLOR',domain='POINT')
    attr.data.foreach_set('color',np.column_stack([colors.reshape(-1,3),np.ones(x.size)]).astype('f').ravel())
    m=ob.data.materials[0]; nt=m.node_tree
    node=nt.nodes.new('ShaderNodeVertexColor'); node.layer_name='Color'
    surf=nt.nodes.get('Principled BSDF')
    nt.links.new(node.outputs['Color'],surf.inputs['Base Color'])
    surf.inputs['Roughness'].default_value=.45 if 'Water' in name else .99
    surf.inputs['Specular IOR Level'].default_value=.12
    bump=nt.nodes.new('ShaderNodeBump'); bump.inputs['Strength'].default_value=.3
    tex=nt.nodes.new('ShaderNodeTexNoise'); tex.inputs['Scale'].default_value=.36
    nt.links.new(nt.nodes.new('ShaderNodeTexCoord').outputs['Object'],tex.inputs[0])
    nt.links.new(tex.outputs['Fac'],bump.inputs['Height'])
    nt.links.new(bump.outputs[0],surf.inputs['Normal'])

def landscape():
    xs=np.r_[np.arange(-2550,-1350,100),np.arange(-1350,1451,14),np.arange(1550,2650,100)]
    ys=np.r_[np.arange(-1850,-950,100),np.arange(-950,1351,14),np.arange(1450,2450,100)]
    x,y=np.meshgrid(xs,ys)
    z=elevation(x,y)
    n=noise(x,y,92,46)*.16+noise(x,y,35,21)*.12+noise(x,y,12,88)*.24
    colors=np.array([rgb(c) for c in ['283f26','3a5933','607d40','849052']])
    a=np.stack([np.interp(n,[-.54,-.08,.34,.69],v) for v in colors.T],axis=-1)
    slope=np.hypot(*np.gradient(z))/14
    a[slope>1.25]=rgb('827964')
    a[z<4]=rgb('c6b992')
    surface('Highlands | tropical forest',x,y,z,a,'446737')
    # Canopy clusters on the visible faces.
    for i,j in zip(*np.where((z>6)&(abs(x)<1170)&(abs(y)<950)&(slope<1.16))):
        if u(0,1)>.54: continue
        X,Y,Z=x[i,j],y[i,j],z[i,j]
        p=ring(X,Y,u(7,16),5,u(0,1))
        ztop=Z+u(4,11)
        cap=[(X+.74*(a-X),Y+.74*(b-Y),ztop+u(-1,1)) for a,b in p]
        for k in range(5):
            j2=(k+1)%5
            face([(*p[k],Z-8),(*p[j2],Z-8),cap[j2],cap[k]],pick(['3b592e','29482c','466532','526b37']))
            face([cap[k],cap[j2],(X,Y,ztop+4)],pick(['3c5a34','38552a','567340','455e37']))
    flush('Evergreen canopy')
    axis=np.r_[-5500,np.arange(-1680,1681,24),5500]
    x,y=np.meshgrid(axis,axis)
    height=elevation(x,y)
    n=noise(x,y,132,38)*.067+noise(x,y,36,42)*.043+noise(x,y,20,49)*.02
    depth=np.clip(.28+.15*np.sin(y/220)+n+np.maximum(0,height+35)*.016,0,1)
    colors=np.array([rgb(c) for c in ['0b294c','103f60','1c606f','368e90','82b7ac','d2d6b8']])
    a=np.stack([np.interp(depth,[0,.21,.44,.7,.86,1],v) for v in colors.T],axis=-1)
    a[np.maximum(abs(x),abs(y))>1600]=rgb('0b294c')
    surface('Water | harbor and inlet',x,y,x*0,a,'194867')

def dockworks():
    shore=[(-793,-569),(-515,-569),(-425,-480),(-425,428),(-342,510),(168,510),
           (240,423),(638,423),(749,523),(749,753),(-793,753)]
    solid(shore,-7,10.58,'948f7e')
    path(shore,3.58,9,ash,.16,True)
    path(shore,3.74,1.2,lime,.38,True)
    for y in [-300,-50,200]:
        box(-190,y,.25,476,16,3.45,lime)
        box(-190,y,3.7,476,12,.18,ash)
        for x in range(-416,49,10):
            tile(x,y,3.9,5,.32,chalk)
            for s in [-1,1]:
                box(x,y+8*s,.12,1.1,.8,3.7,iron)
                if x%20==4: drum(x,y+6.8*s,3.7,.52,1.16,gold,6)
        for x in [-384,-306,-232,-154,-76,2]:
            box(x,y+6,3.71,4,2,2.5,chalk)
            drum(x+3,y+6,3.71,.17,12,ash,6)
            box(x+3,y+6,15.7,2,1,.5,iron)
        for s in [-1,1]:
            tile(-190,y+5*s,3.91,475,.3,gold)
            for x in [-362,-290,-215,-140,-65,16]:
                drum(x,y+7*s,-4,1.3,5,shale,8)
        for x in [20,35]: tile(x,y,3.92,2,11,gold)
    flush('Berths | pile caps, fenders and bollards')
    # Backlands and paved marshalling area
    for x in range(-770,-428,20):
        for y in range(-470,501,20):
            if x>-520 and y>420: continue
            tile(x,y,3.64,19.94,19.94,pick(paving))
    for x in range(-750,731,20):
        for y in range(532,733,20): tile(x,y,3.61,19.98,19.98,pick(paving))
    for x in range(256,637,20):
        for y in range(437,532,20): tile(x,y,3.63,19.9,19.9,pick(paving))
    for x in [-736,-606,-480]:
        tile(x,-2,3.68,16,945,tar)
        for y in range(-465,468,18): tile(x,y,3.71,.47,9,chalk)
    for y in [-418,-300,-175,-50,75,200,325,419]:
        tile(-610,y,3.72,358,14,tar)
        for x in range(-770,-435,19): tile(x,y,3.74,10,.45,chalk)
    for y in [545,632,719]:
        tile(-13,y,3.72,1450,14,tar)
        for x in range(-730,695,18): tile(x,y,3.74,9,.42,chalk)
    flush('Apron | logistics roads')
def utilities():
    for x in range(-700,701,85):
        tile(x-42,628,3.67,9,187,tar)
        for y in (588,675):
            if x in (-190,-105,490):
                for i in [-1,1]:
                    for j in [-1,1]:
                        a,b=x+16*i,y+16*j
                        drum(a,b,3.72,13,11,lime,14)
                        drum(a,b,14.72,13,1.4,chalk,14,11)
            else:
                for t in [-1,1]:
                    building(x,y+15*t,u(34,66),u(16,22),pick([7,13,17,21,27,31]))
    for y in [-358,-238,-112,12,138,262,369]:
        for x in [-670,-542]:
            if x==-542 and y in [-238,138]:
                for i in range(7):
                    for j in range(9):
                        box(x-42+i*14,y-32+j*8,3.72,12.1,2.6,pick([2.7,5.4,8.1]),pick([red,ash,azure,shale,'8c5a49','556e79']))
            elif x==-670:
                for b in (-19,19): building(x,y+b,u(57,87),29,u(7,21))
            else:
                building(x,y,81,66,12)
                for i in range(-3,4):
                    tile(x+i*11,y,16.34,2,58,'778587')
    for x in [287,382,477,572]:
        building(x,492,76,41,15)
        box(x,471,3.68,56,1.4,11,iron)
        for i in range(-3,4):
            box(x+7.5*i,470,3.69,6.9,1.1,10,ash)
    flush('Shore facilities | depots, fuel and quarters')
    for x in [258,433,608]:
        for i in (-1,1):
            for j in (-1,1):
                box(x+12*i,443+j*8,3.7,2.4,2.4,23,'aa5437')
            box(x+12*i,443,26,2.8,25,3.2,gold)
            box(x+12*i,443,29,2.2,2.2,21,'bc5c37')
            box(x+12*i,419,33,2.4,89,2.3,'d28832')
            for y in (375,463):
                face([(x+12*i,443,50),(x+12*i,y,35),(x+12*i,y,33)],iron)
        box(x,443,28,25,16,4.7,'b55230')
        box(x,443,50,26,2.4,2.2,gold)
        box(x,454,29,17,12,9,lime)
        box(x,434,29,9,6,6,glass)
        box(x,395,33,26,3,1.1,gold)
        for i in (-1,1): drum(x+i*4,395,15,.13,18,iron,4)
        box(x,395,15,12,3,2,gold)
    for y in range(-440,399,16):
        box(-425,y,0,1.2,2,3.9,iron)
        drum(-428,y,3.85,.68,1.24,gold,6)
        if min(abs(y-a) for a in (-300,-50,200))<22: continue
        palm(-468,y)
        if rng.random()<.58:
            box(-446,y,3.8,5,10,4,pick([ash,azure,shale]))
    for y in [532,708]:
        for x in range(-696,711,17):
            if rng.random()<.73: palm(x,y)
    for x in (-721,-620,-494):
        for y in range(-443,397,13):
            if rng.random()<.52:palm(x,y)
    flush('Waterfront | cranes, palms and stores')
    for y in [-380,-125,151,351]:
        a=-452
        for x in [a-8,a+8]:
            for b in [y-7,y+7]:
                box(x,b,3.8,1.5,1.5,19,azure)
            box(x,y,22.8,2,19,1.5,azure)
        box(a,y,24,19,16,3,iron)
        drum(a,y,27,5,4,gold)
        box(a+12,y,31,52,2.6,3,'d68b35')
        box(a-8,y,29,10,9,7,lime)
        box(a+5,y,29,6,6,4,glass)
        drum(a,y,34,1,9,red,6)
        face([(a,y,43),(a+36,y,34),(a+32,y,34)],iron)
        drum(a+32,y,15,.18,16,iron,4)
        box(a+32,y,14,2,3,1,gold)
    for x in range(-745,-543,45):
        tile(x,-516,3.62,44,64,ash)
        building(x,-516,28,41,10)
    for x in [-740,-694,-633,-588,-540]:
        for y in [477,510]: building(x,y,31,21,8)
    for x in [-473,-375,-260,-140,-20,95]:
        for t in [1,-1]:
            for y in [551,617,697]:
                box(x+12*t,y,3.8,8,3.4,2.6,pick([chalk,azure,ash]))
    flush('Terminal | cranes and service annex')


def breakwater():
    points=[(981,-452),(722,-552),(531,-516),(322,-714),(-30,-714)]
    path(points,-6,22,shale,9)
    path(points,3,16,lime,.55)
    path(points,3.55,9,ash,.16)
    for (x,y),(a,b) in zip(points,points[1:]):
        for t in np.arange(0,1,6/hypot(x-a,y-b)):
            drum(x+t*(a-x),y+t*(b-y)-11,-1.5,u(3,8),u(2.8,5.5),pick([shale,lime,ash]),5,2.1)
    for x,y in [(-30,-714),(625,438),(-446,-462)]:
        drum(x,y,3.68,6,21,snow,14,4)
        drum(x,y,12,5.4,6,red,14,5)
        drum(x,y,24.7,6,1,red)
        drum(x,y,25.7,3,4,glass)
        drum(x,y,29.7,4,2.3,red,12,1)
    flush('Mole | navigation lights and rock fill')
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
    bpy.ops.object.camera_add(location=(1050,-2150,2230))
    cam=bpy.context.object
    cam.rotation_euler=(Vector((0,100,20))-cam.location).to_track_quat('-Z','Y').to_euler()
    cam.data.type='ORTHO'
    cam.data.ortho_scale=2300
    cam.data.clip_end=20000
    cam.data.clip_start=1
    scene.camera=cam
    scene.view_settings.view_transform='AgX'
    scene.view_settings.look='AgX - Medium High Contrast'
    scene.render.filepath='//Yulin.jpg'
    for area in bpy.context.screen.areas:
        if area.type=='VIEW_3D':
            space=area.spaces.active
            space.clip_end=25000
            space.clip_start=.5
            space.region_3d.view_perspective='CAMERA'
            space.overlay.show_overlays=False
            space.shading.color_type='MATERIAL'

if __name__=='__main__':
    reset()
    landscape()
    dockworks()
    utilities()
    breakwater()
    lighting()
    s=bpy.context.scene
    s.render.image_settings.file_format='JPEG'
    s.render.image_settings.quality=95
    save('Yulin')
    if '--preview' in sys.argv: bpy.ops.render.render(write_still=True)
