"""Build the Horizon reef and freestanding tower in metres with bpy 5.3."""
import math
import random
import sys
from pathlib import Path
from math import sin, cos, pi, hypot, tau
import bpy
import numpy as np
from mathutils import Vector

ROOT = Path(__file__).resolve().parent
rng = random.Random(327)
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

def dome():
    reset()
    drum(0,0,0,14,1.2,lime,32)
    drum(0,0,1.2,10,18,chalk,32,7.7)
    for z in [5,10,15]:
        drum(0,0,z,10.6-z*.128,.45,ash,32)
    drum(0,0,19,11.2,1,ash,32)
    drum(0,0,20,10.8,3.5,chalk,32)
    drum(0,0,21,10.9,1.3,glass,32)
    drum(0,0,23.5,12,.65,snow,32)
    for x,y in ring(0,0,11.9,40): drum(x,y,24,.075,1.2,iron,5)
    path(ring(0,0,11.9,40),25,.12,iron,.12,True)
    box(0,-10,1.2,2.6,.5,3,iron)
    flush('Tower | gallery and concrete shaft')
    # Geodesic cladding
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4,radius=14,location=(0,0,34.5))
    ob=bpy.context.object
    ob.name='Radome | composite panels'
    for c in ['f6f4ef','eeede9','eae9e5','f2f1ed']: ob.data.materials.append(material(c))
    for p in ob.data.polygons: p.material_index=rng.randrange(4)
    bpy.ops.object.transform_apply(location=True,rotation=False,scale=False)
    save('Dome')

def save(name):
    count=sum(len(o.data.loop_triangles) for o in bpy.context.scene.objects if o.type=='MESH')
    print(name,count,'triangles',flush=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/(name+'.blend')),compress=True)

coast=[(-1660,-150),(-1610,-255),(-1530,-276),(1510,-276),(1610,-244),
       (1660,-150),(1660,82),(1610,184),(1530,222),(1360,222),(1300,192),
       (1300,78),(342,78),(342,278),(402,329),(940,329),(1060,310),(1190,320),
       (1245,348),(1190,372),(1040,376),(900,400),(358,400),(210,356),
       (-890,356),(-1200,326),(-1440,252),(-1580,142),(-1640,30)]

def ocean():
    # Variable density bathymetry grid. Sand shelf, deep channel, patch reefs and surf.
    xs=np.r_[np.linspace(-5500,-1950,12,endpoint=False),np.arange(-1950,1951,10),np.linspace(2100,5500,12)]
    ys=np.r_[np.linspace(-5500,-650,10,endpoint=False),np.arange(-650,771,10),np.linspace(900,5500,10)]
    x,y=np.meshgrid(xs,ys)
    dist=np.full_like(x,1e5)
    for (a,b),(i,j) in zip(coast,coast[1:]+coast[:1]):
        dx,dy=i-a,j-b
        f=np.clip(((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy),0,1)
        dist=np.minimum(dist,np.hypot(x-a-f*dx,y-b-f*dy))
    noise=np.random.default_rng(141)
    def field(scale):
        a=x/scale; b=y/scale
        i,j=np.floor(a).astype(int),np.floor(b).astype(int)
        f,g=a-i,b-j
        grid=noise.normal(size=(np.ptp(i)+2,np.ptp(j)+2))
        return (grid[i,j]*(1-f)+grid[i+1,j]*f)*(1-g)+(grid[i,j+1]*(1-f)+grid[i+1,j+1]*f)*g
    fine=field(10)
    n=field(120)*.5+field(40)*.34+field(22)*.25+fine*.16
    width=155+80*np.sin(x*.002+y*.004)+55*field(220)
    depth=1-dist/np.maximum(width+38*n,55)+.16*n
    channel=np.maximum.reduce([342-x,78-y,y-331,np.abs(y-254)-44+(x-1290)*.36])
    channel=np.where(x<1210,np.maximum.reduce([342-x,78-y,y-331]),channel)
    mix=np.clip(.65-channel/76,0,1)
    depth=mix*(.02+.26*np.exp(-dist/20)+.06*n)+(1-mix)*depth
    depth=np.maximum(depth,-.5+.075*n)
    colors=np.array([rgb(c) for c in ['0e2948','13385b','194d6b','19737e','218d90','4ea39f','8cc0b2','d3dfce']])
    a=np.stack([np.interp(depth,[-.63,-.26,0,.22,.48,.72,1,1.5],v) for v in colors.T],axis=-1)
    a*=np.maximum(.3,1+.074*fine[...,None])
    fade=np.clip(np.minimum(1930-abs(x),np.minimum(760-y,y+640))/135,0,1)[...,None]
    a=fade*a+(1-fade)*np.array(rgb('0e2948'))
    nr,nc=x.shape
    V.extend(zip(x.flat,y.flat,np.zeros(x.size)))
    for j in range(nr-1):
        for i in range(j*nc,j*nc+nc-1):
            F.append((i,i+1,i+1+nc,i+nc)); C.append('194867')
    ob=flush('Water | reef shelf and lagoon')
    attr=ob.data.color_attributes.new(name='Color',type='FLOAT_COLOR',domain='POINT')
    attr.data.foreach_set('color',np.column_stack([a.reshape(-1,3),np.ones(x.size)]).astype('f').ravel())
    m=ob.data.materials[0]; nt=m.node_tree
    node=nt.nodes.new('ShaderNodeVertexColor'); node.layer_name='Color'
    surf=nt.nodes.get('Principled BSDF')
    nt.links.new(node.outputs['Color'],surf.inputs['Base Color'])
    surf.inputs['Roughness'].default_value=.43
    surf.inputs['Specular IOR Level'].default_value=.17
    bump=nt.nodes.new('ShaderNodeBump'); bump.inputs['Strength'].default_value=.28
    tex=nt.nodes.new('ShaderNodeTexNoise'); tex.inputs['Scale'].default_value=.28
    nt.links.new(nt.nodes.new('ShaderNodeTexCoord').outputs['Object'],tex.inputs[0])
    nt.links.new(tex.outputs['Fac'],bump.inputs['Height'])
    nt.links.new(bump.outputs[0],surf.inputs['Normal'])

def island():
    solid(coast,-3,6.6,'b2ae91')
    path(coast,2.7,7,lime,1.15,True)
    path(coast,3.84,1.2,chalk,.7,True)
    for (a,b),(i,j) in zip(coast,coast[1:]+coast[:1]):
        if a==i==342 or a==i==1300 or b==j==78: continue
        angle=math.atan2(j-b,i-a)
        for k in np.arange(1,hypot(i-a,j-b),5.4):
            offs=u(3,7)
            x=a+k*cos(angle)+offs*sin(angle)
            y=b+k*sin(angle)-offs*cos(angle)
            drum(x,y,-.6,u(3,6),u(1.5,4),pick([ash,shale,lime,'868575']),4,u(.7,3))
    flush('Breakwater | precast armor and seawall')

def airstrip():
    box(0,-180,3.61,3070,76,.19,ash)
    box(0,-180,3.8,3000,60,.19,tar)
    for x in range(-1490,1500,20):
        for y in range(-205,-150,10): tile(x,y,4,19.94,9.96,pick(runway))
    for s in (-1,1):
        tile(0,-180+s*29,4.04,2990,.85,snow)
        for x in range(-1470,1471,30):
            tile(x,-180+s*33,3.83,1,.5,chalk)
        for i in range(-7,8):
            if i: tile(s*1468,-180+i*3.65,4.04,30,1.95,snow)
        tile(s*1487,-180,4.05,2.5,57,snow)
        for i in (150,300,450,600,750):
            for j in (-1,1):
                tile(s*(1490-i),-180+j*13,4.05,42 if i==300 else 22,6 if i==300 else 2,snow)
        for i in range(75):
            tile(s*u(1000,1270),-180+pick([-1,1])*u(2,6),4.01,u(15,125),u(.12,.53),pick(['777a76','818480','8c8d87']),u(-.004,.004))
        for i,digit in enumerate('09' if s<0 else '27'):
            y=-180+s*(i*10-5)
            for k,(dx,dy,w,d) in enumerate([(8,0,1.5,7),(4,3,8,1.35),(-4,3,8,1.35),(-8,0,1.5,7),(-4,-3,8,1.35),(4,-3,8,1.35),(0,0,1.5,7)]):
                if str(k) in {'0':'012345','9':'012356','2':'01346','7':'012'}[digit]:
                    tile(s*(1412-dx),y+s*dy,4.05,w,d,snow)
    for x in range(-1350,1351,60): tile(x,-180,4.05,32,1,snow)
    flush('Runway 09 27 | rubber, paint and pavement')
    box(-90,-60,3.65,2750,31,.24,ash)
    for x in (-1440,-1040,-310,360,960,1260):
        box(x,-110,3.65,34,105,.22,ash)
        for s in (-1,1):
            face([(x+17*s,-149,3.88),(x+17*s,-122,3.88),(x+44*s,-149,3.88)][::(-s)],ash)
            face([(x+17*s,-75,3.88),(x+17*s,-102,3.88),(x+44*s,-75,3.88)][::s],ash)
            if not ((x==-1440 and s==-1) or (x==1260 and s==1)):
                circle(x+s*32,-92,32,4.07,.52,gold,12,0 if s<0 else pi/2,pi/2 if s<0 else pi)
            circle(x+s*32,-148,32,4.07,.52,gold,12,-pi/2 if s<0 else pi,0 if s<0 else 1.5*pi)
        tile(x,-120,4.06,.52,56,gold)
        for dy in (-1,1): tile(x,-124+dy,4.055,32,.65,gold)
    tile(-90,-60,4.06,2700,.57,gold)
    box(-465,41,3.65,1620,174,.33,ash)
    for x in range(-1260,345,30):
        for y in range(-36,128,22):
            tile(x,y,4,29.92,21.9,pick(paving))
    tile(-465,-21,4.04,1610,.56,gold)
    for x in range(-640,-449,38):
        tile(x,19,4.05,.45,79,gold)
        for y in (37,41,45): tile(x,y,4.06,4,.4,gold)
        for s in (-1,1):
            tile(x+s*15,51,4.045,.36,40,snow)
            tile(x+s*12,31,4.045,6,.36,snow)
            circle(x+s*16,-5,16,4.06,.49,gold,12,pi if s>0 else -pi/2,1.5*pi if s>0 else 0)
    for x in [-1240,-1030,-850,-700,-390,-160,20,190,330]:
        tile(x,-20,4.04,.5,81,gold)
    flush('Flight line | taxiways and aircraft stands')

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

def campus():
    for x in range(-1225,-732,82): hangar(x,76,66,68,15)
    for x in range(-640,-449,38): hangar(x,99,32,36,10)
    for x in range(-359,-30,55): hangar(x,83,47,60,12)
    for x in [84,177,270]: hangar(x,73,76,80,18)
    flush('Shelters | rolling doors and vault roofs')
    for x in (-1345,-1310):
        for y in range(-22,130,47):
            tile(x,y,3.7,34,48,ash)
            building(x,y,22,29,9)
    for x in range(-1120,322,120):
        for y in [187,279]:
            tile(x,y,3.67,120,92,shale)
            tile(x,y,3.7,109,81,pick(['a6aa85','999f72','92986a','8a965e']))
            if x in (-1000,80) and y==279:
                for i in [-1,1]:
                    for j in [-1,1]:
                        drum(x+i*23,y+j*18,3.73,15,12,lime,18)
                        drum(x+i*23,y+j*18,15.73,15,.7,chalk,18,13)
                continue
            if x==-520 and y==279:
                tile(x,y,3.75,91,56,'618353')
                for i in range(-4,5,2): tile(x+9*i,y,3.76,9,53,'719055')
                path(rect(x,y,88,51),3.82,.6,chalk,loop=True)
                tile(x,y,3.82,.55,51,chalk)
                circle(x,y,9,3.82,.55,chalk)
                continue
            for a in [-26,26]:
                tile(x+a,y,3.75,49,72,pick(paving))
                for b in [-17,17]:
                    building(x+a,y+b,u(24,41),u(14,22),pick([5,8,9,12,13,16]))
    for y in [141,233,325]: tile(-440,y,3.82,1490,.42,chalk)
    for x in range(-1180,321,120): tile(x,233,3.82,.4,184,chalk)
    # Observation tower
    drum(-1390,78,3.7,10,33,chalk,10,6)
    for i in range(4): drum(-1390,78,12+6*i,10-i*.75,1,ash,10)
    drum(-1390,78,36,7,5,lime,10,13)
    drum(-1390,78,41,12,6,glass,10,14)
    drum(-1390,78,47,15,1.5,snow,10)
    drum(-1390,78,48.5,.48,13,red,8)
    flush('Garrison | service roads, quarters and control tower')

def port():
    box(823,13,3.64,921,127,.235,ash)
    box(820,65,3.84,961,26,.18,lime)
    for i in range(352,1299,18):
        box(i,78.6,1.1,2.2,1.5,3,iron)
        drum(i,75,4.02,.86,1.18,gold,8)
        tile(i,68,4.04,9,.65,snow)
    for x in (452,752,1052):
        building(x,6,95,53,13)
        for s in (-1,1): tile(x+s*50,6,3.93,1,79,gold)
        for j in range(10):
            for k in range(4):
                h=pick([2.8,5.6,8.4])
                a,b=x+73+j*14, -21+k*4.1
                box(a,b,3.9,12.2,2.55,h,pick(['7f9899','aa5540','596e7a','466f84','8d957e',lime]))
                tile(a,b,3.92+h,11.6,2.26,pick(['869490','a86250','456475',ash]))
        for j in range(7):
            for k in range(4):
                a,b=x+77+j*16,7+k*6
                if rng.random()<.43: box(a,b,3.9,13,5.4,3.5,lime)
        # Rail-mounted quay crane
        a=x+130
        for s in [-1,1]:
            for t in [-1,1]:
                box(a+8*s,54+8*t,4,2,2,18,'bc7239')
            box(a+8*s,54,22,2.5,21,3,gold)
            box(a+8*s,54,25,1.4,1.4,18,gold)
            box(a+8*s,55,31,1.4,58,1.5,'c18b40')
            for t in [-1,1]:
                A=a+8*s
                face([(A,54,43),(A,55+28*t,32),(A,55+28*t,31.5)],iron)
        box(a,54,25,18,15,5,'be743e')
        box(a,54,42,18,2,2,gold)
        box(a,37,29,11,11,6,lime)
        box(a,60,28,9,8,4,glass)
    flush('Port | freight terminal and quay')
    # Detached utilities, three clear hardstands for seeded evidence
    tile(1450,75,3.67,284,170,shale)
    for x in [1370,1450,1530]:
        drum(x,122,3.68,32,.32,lime,32)
        tile(x,63,3.78,9,64,ash)
        circle(x,122,27,4.02,.53,chalk)
        building(x,-2,38,20,6)
    tile(1450,37,3.88,277,12,ash)
    tile(1450,37,3.89,277,.4,chalk)
    for x in [365,1210]:
        y=350
        drum(x,y,3.65,11,.6,ash)
        drum(x,y,4,6,23,snow,12,4)
        drum(x,y,15,5.2,5,red,12,4.7)
        drum(x,y,27,6,1,red)
        drum(x,y,28,3,4,glass)
        drum(x,y,32,4,2,red,12,1)
    path([(-1530,-239),(1520,-239),(1597,-200),(1624,-122),(1624,77),(1580,155),
          (1510,186),(1362,186),(1324,157),(1324,38),(1271,38),(1271,44),(365,44),
          (322,135),(322,328),(390,365),(830,365),(1140,344)],3.92,10,tar)
    path([(-1530,-239),(-1600,-172),(-1590,-20),(-1530,132),(-1390,212),(-1200,288),(-1180,285)],3.72,10,tar)
    path([(-1528,132),(-1300,142),(-1180,142)],3.76,11,tar)
    for x in (-1496,-1430):
        for y in (-37,32,101):
            tile(x,y,3.73,63,61,ash)
            circle(x,y,23,3.79,.85,snow)
            for s in (-1,1): tile(x+s*6,y,3.79,2.5,20,snow)
            tile(x,y,3.79,11,2.5,snow)
    flush('Approach | perimeter road, pads and beacons')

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

def grove(x,y):
    r=u(2.6,7); h=u(2,5)
    p=ring(x,y,r,5,u(0,1))
    cap=[(x+(a-x)*.74,y+(b-y)*.74) for a,b in p]
    for i in range(5):
        a,b=p[i],p[(i+1)%5]
        m,n=cap[i],cap[(i+1)%5]
        face([(*a,3.6),(*b,3.6),(*n,3.6+h),(*m,3.6+h)],pick(greens))
        face([(*m,3.6+h),(*n,3.6+h),(x,y,4+h+r*.4)],pick(greens))

def landscape():
    for x in range(-1170,310,12):
        for y in [132,151,223,243,315,337]:
            if x%120==20 or rng.random()<.14: continue
            (palm if rng.random()<.6 else grove)(x+u(-2,2),y+u(-1,1))
    for x in np.arange(-1480,1501,6):
        if u(0,1)<.84: grove(x,u(-263,-250))
    for x in np.arange(-1350,1240,10):
        if min(abs(x-i) for i in (-1440,-1040,-310,360,960,1260))>60: grove(x,u(-133,-98))
    for (x,y),(a,b) in [
        ((-1560,-120),(-1545,90)),((-1260,175),(-1210,260)),
        ((-1350,168),(-1195,210)),((1320,-134),(1570,-134)),
        ((1340,164),(1550,172)),((1592,-105),(1596,94)),
        ((410,380),(900,380)),((390,344),(940,344)),
        ((230,337),(302,338)),((1295,-40),(1295,55))]:
        for t in np.arange(0,1,5/hypot(x-a,y-b)):
            (palm if rng.random()<.26 else grove)(x+t*(a-x)+u(-7,7),y+t*(b-y)+u(-6,6))
    flush('Landscape | coconut palms and scrub')

def maintenance():
    # Irregular mown patches, drainage shoulders and coastal grass.
    for x,y,w,d in [(-20,-228,2990,17),(-20,-255,2990,21),
                    (-500,345,1250,14),(1430,-87,298,130),(-1320,178,160,54)]:
        tile(x,y,3.63,w,d,'898e61')
        for i in range(int(w*d/160)):
            a=x+u(-.47,.47)*w
            b=y+u(-.43,.43)*d
            tile(a,b,u(3.642,3.663),u(2,9),u(.8,3),pick(['7b8457','90945f','95976c','858656']),u(-.4,.4))
    for x,X in zip([-1392,-992,-262,408,1008],[-1088,-358,312,912,1212]):
        tile((x+X)/2,-111,3.65,X-x,71,'8d9065')
        for i in range(int((X-x)*.48)):
            a,b=u(x,X),u(-139,-85)
            tile(a,b,u(3.652,3.677),u(2,9),u(.7,3),pick(['848757','9d9e6c','a3a179','7b875a','929665']),u(-.25,.25))
        for side in (-1,1):
            a=x if side<0 else X
            for b in [-146,-76]:
                face([(a,b,3.65),(a+side*29,b,3.65),(a+side*29,-111,3.65)][::(side if b<-111 else -side)],'8d9065')
    for x in range(-1480,1480,20):
        for s in (-1,1):
            tile(x,-180+s*37.4,3.81,18,.7,tar)
            tile(x,-180+s*35,3.81,.9,2,gold)
    # Ramp panel joints and faded guide lines
    for x in range(-1275,346,10): tile(x,42,4.009,.075,174,ash)
    for y in range(-45,128,10): tile(-465,y,4.01,1620,.075,ash)
    for x in list(range(-1225,-732,82))+list(range(-359,-30,55))+[84,177,270]:
        tile(x,5,4.06,.5,52,gold)
        for y in (15,24,30): tile(x,y,4.07,5,.5,gold)
        for s in [-1,1]: tile(x+20*s,21,4.04,.46,27,chalk)
    for x in [-1250,-1168,-1086,-1004,-922,-840,-758,-696,-404,-32,316]:
        for y in [10,24]:
            box(x,y,4,3.4,7.5,1.4,iron)
            box(x,y-2.3,5.4,3.1,2.3,1.3,pick([chalk,gold,shale]))
            box(x,y+1.2,5.4,3,4.5,1.55,pick([ash,lime,shale]))
            box(x,y-3.51,5.66,2.7,.16,.72,glass)
        drum(x,37,4,.25,17,ash,6)
        box(x,37,21,4,.7,1.4,iron)
        box(x,36.6,21,3.8,.3,1.1,chalk)
    # Shoulder hardstands, service structures and drums
    for x in [1352,1417,1482,1547]:
        tile(x,-76,3.74,59,90,ash)
        for y in [-44,-104]:
            building(x,y,41,21,7)
        for dx in [-13,13]:
            drum(x+dx,-75,3.75,9,5,lime,16)
            drum(x+dx,-75,8.75,9,1.5,chalk,16,8)
    flush('Airfield | ground equipment and shoulders')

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
    bpy.ops.object.camera_add(location=(1100,-3000,4000))
    cam=bpy.context.object
    cam.rotation_euler=(Vector((0,50,0))-cam.location).to_track_quat('-Z','Y').to_euler()
    cam.data.type='ORTHO'
    cam.data.ortho_scale=3750
    cam.data.clip_end=20000
    cam.data.clip_start=1
    scene.camera=cam
    scene.view_settings.view_transform='AgX'
    scene.view_settings.look='AgX - Medium High Contrast'
    scene.render.filepath='//Reef.png'
    for area in bpy.context.screen.areas:
        if area.type=='VIEW_3D':
            space=area.spaces.active
            space.clip_end=25000
            space.clip_start=.5
            space.region_3d.view_perspective='CAMERA'
            space.overlay.show_overlays=False
            space.shading.color_type='MATERIAL'

if __name__=='__main__':
    dome()
    reset()
    ocean()
    island()
    airstrip()
    campus()
    port()
    landscape()
    maintenance()
    lighting()
    save('Reef')
    if '--preview' in sys.argv:
        bpy.ops.render.render(write_still=True)
