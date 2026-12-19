"""Yulin fuel pier. Coordinates in game X,Y,Z metres, Y up."""
from math import cos,sin,tau
from random import Random
import bpy
from mathutils import Vector as V
from bake import bake,HERE,TINTS

X,Y,Z = V((1,0,0)),V((0,1,0)),V((0,0,1))
S = (-1,1)


def part(name):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(points,[],faces)
    for m in mats.values():
        mesh.materials.append(m)
    attr = mesh.color_attributes.new(name='Color',type='FLOAT_COLOR',domain='POINT')
    for dst,col in zip(attr.data,cols):
        dst.color = col
    for f,(k,smooth) in zip(mesh.polygons,skins):
        f.use_smooth = smooth
        f.material_index = list(mats).index(k)
    bpy.context.collection.objects.link(bpy.data.objects.new(name,mesh))
    for buf in (points,faces,skins,cols):
        buf.clear()


def loft(k,rings,smooth=False,cap=True):
    n = len(rings[0][0])
    start = len(points)
    rgb = [((v+14.025)/269.025)**2.4 for v in bytes.fromhex(TINTS[k][0])]
    for j,(ring,tone) in enumerate(rings):
        for i,(x,y,z) in enumerate(ring):
            points.append((x,-z,y))
            # Main skins meet across module boundaries without a change of tint.
            if k in ('pipe','main') and n==24 and (abs(z)>6.29 or abs(z)==.5):
                scale = .91+.14*y
            else:
                scale = tone*rand(.935,1.06)*(.71 if y<.15 else 1)
            cols.append(tuple(c*scale for c in rgb)+(1,))
            if j:
                a,b = start+(j-1)*n+i,start+(j-1)*n+(i+1)%n
                faces.append((a,b,b+n,a+n))
                skins.append((k,smooth))
    if cap:
        faces.extend((tuple(reversed(range(start,start+n))),tuple(range(len(points)-n,len(points)))))
        skins.extend([(k,False)]*2)


def box(k,x,y,z,w,h,d,t=1):
    loft(k,[([(x+a*w/2,y+j*h,z+b*d/2) for a,b in [(-1,1),(1,1),(1,-1),(-1,-1)]],
             t*(.78 if not j else 1)) for j in (0,1)])


def tube(k,a,b,r,n=8,t=1,cap=True):
    a,b = V(a),V(b)
    axis = (b-a).normalized()
    u = axis.cross(Y if abs(axis.y)<.9 else Z).normalized()
    v = axis.cross(u)
    disk = [(u*cos(tau*i/n)+v*sin(tau*i/n))*r for i in range(n)]
    loft(k,[([p+q for q in disk],t) for p in (a,b)],True,cap)


def hose(k,path,r,n=8):
    path = list(map(V,path))
    u = X if abs(path[0].x-path[1].x)<.001 else Z
    rings = []
    for j,p in enumerate(path):
        axis = (path[min(len(path)-1,j+1)]-path[max(0,j-1)]).normalized()
        v = axis.cross(u).normalized()
        u = v.cross(axis)
        rings.append(([p+r*(u*cos(tau*i/n)+v*sin(tau*i/n)) for i in range(n)],rand(.78,1.08)))
    loft(k,rings,True,False)


MAINS = [(-1,.65,.35,'pipe'),(1,.55,.25,'main')]


def terminal():
    for x,y,radius,k in MAINS:
        tube(k,(x,y,-.5),(x,y,.5),radius,24)
    part('Capped closure • unit run')


def rack():
    box('dark',0,0,0,3.65,.34,.59)
    box('steel',0,.34,0,3.61,.051,.56,.77)
    for x,y,radius,k in MAINS:
        # Open ends mate exactly to adjacent 12.6 m modules.
        tube(k,(x,y,-6.3),(x,y,6.3),radius,24,cap=False)
        for z in (-4.1,3.88):
            tube(k,(x,y,z),(x,y,z+.042),radius+.014,24,.68,False)
            tube('steel',(x,y,z+.043),(x,y,z+.062),radius+.008,24,1.2,False)
        for s in S:
            box('galv',x+.392*s,.27,0,.116,y-.19,.34)
            tube('steel',(x+.383*s,y-.045,0),(x+.383*s,y+.125,0),.046,6)
            box('rust',x+.395*s,.39,.172,.052,.098,.01,.84)
        # Split strap, dark liner and offset flange joint with stud circle.
        tube('dark',(x,y,-.19),(x,y,.19),radius+.037,24)
        tube('galv',(x,y,-.17),(x,y,.17),.45 if x<0 else .37,24)
        z = -2.25*x
        for s in S:
            tube('steel',(x,y,z+s*.013),(x,y,z+s*.094),radius+.084,24)
            tube('galv',(x,y,z+s*.099),(x,y,z+s*.166),radius+.028,24)
        tube('dark',(x,y,z-.013),(x,y,z+.013),radius+.066,24)
        for i in range(10):
            a = tau*i/10
            u,v = x+cos(a)*(radius+.057),y+sin(a)*(radius+.057)
            tube('steel',(u,v,z-.134),(u,v,z+.134),.024,6,.62)
    for x in (-1.66,-.354,.354,1.66):
        for z in (-.178,.178):
            tube('rust',(x,.391,z),(x,.408,z),.069,8,.67)
            tube('galv',(x,.408,z),(x,.451,z),.048,6)
    part('Twin mains • zinc collars and split joints')


def wheel(x,y,z,r):
    hose('red',[(x+r*cos(i*tau/16),y+r*sin(i*tau/16),z) for i in range(17)],.024,6)
    for i in range(2):
        d = (X*cos(i*1.57)+Y*sin(i*1.57))*r
        p = V((x,y,z))
        tube('red',p-d,p+d,.018,6)
    tube('steel',(x,y,z-.32),(x,y,z+.04),.049)


def bridge():
    for s in S:
        x = 14*s
        box('dark',x,0,0,1,.25,1)
        box('steel',x,.25,0,1,.09,1)
        box('steel',x,.34,0,.19,5.66,.85,.74)
        for q in S:
            box('steel',x,.34,q*.418,.88,5.66,.104)
            for j in range(9):
                box('rust',x+rand(-.39,.39),rand(.35,5.36),q*.473,rand(.016,.075),rand(.05,.38),.009)
            for u in S:
                tube('dark',(x+u*.35,.29,q*.26),(x+u*.35,.43,q*.26),.068,6)
                box('steel',x+u*.23,.34,q*.26,.32,.44,.071)
            tube('steel',(x,4.39,q*.32),(x-s*1.62,6.09,q*.32),.124,8)
        # Ladder on the seaward face of one leg.
        if s>0:
            for q in S:
                box('galv',x+q*.29,.21,-.728,.061,6.76,.084)
                for j in range(4):
                    box('steel',x+q*.29,.49+1.71*j,-.59,.068,.092,.29)
            for j in range(21):
                tube('galv',(x-.29,.41+j*.307,-.7),(x+.29,.41+j*.307,-.7),.023,6)
    part('Anchor plates • portals and ladder')
    # Twin welded truss rails also form the upper walkway guard.
    for s in S:
        z = s*.45
        box('steel',0,6,z,30,.17,.1)
        box('dark',0,6.17,z,30,.048,.1)
        tube('yellow',(-15,6.96,z),(15,6.96,z),.04)
        tube('steel',(-15,6.59,z),(15,6.59,z),.029)
        for i in range(21):
            x = -14.878+1.4878*i
            box('steel',x,6.14,z,.082,.826,.084)
            if i<20:
                tube('steel',(x,6.18 if i%2 else 6.91,z),
                     (x+1.4878,6.91 if i%2 else 6.18,z),.057,6)
            box('steel',x,6.07,s*.493,.244,.227,.045,.78)
            for q in S:
                tube('galv',(x+q*.074,6.2,s*.51),(x+q*.074,6.2,s*.548),.029,6)
    for i in range(9):
        box('steel',0,6.118,(i-4)*.095,30,.031,.049,.78)
    for i in range(121):
        box('galv',i*.249-14.94,6.15,0,.047,.029,.85,.81)
    part('Galvanised catwalk • Warren frames and anti-slip grating')
    for s in S:
        x = 14*s
        tube('pipe',(x,1.65,.601),(x,6.04,.601),.105)
        tube('galv',(x,1.69,.59),(x,1.69,.93),.164,12)
        wheel(x,1.69,.968,.267)
        # Flexible bights hang between two fixed couplings.
        for j in range(2):
            z = .65+j*.174
            anchor = x-s*(2.92+j*.62)
            tube('steel',(anchor,5.72,z),(anchor,6.11,z),.13)
            box('steel',anchor,6,.51,.26,.14,.81)
            path = [(x,2.03+j*.47,z),(x-s*.27,2.01+j*.47,z)]
            for i in range(1,13):
                a = i*tau/48
                path.append((anchor+s*(abs(anchor-x)-.27)*(1-sin(a)),
                             5.72-(3.71-j*.47)*cos(a),z))
            hose('rubber',path[1:],.081)
            tube('galv',path[0],path[1],.104)
            tube('steel',(x,path[0][1],.573),path[0],.101)
            tube('galv',(anchor,5.55,z),(anchor,5.78,z),.103)
    part('Hose bights • coupling shoes and isolators')


def cabinet():
    x = -5.4
    box('dark',x,1.135,4,3.9,1,2.85)
    box('galv',x,2.088,4,4,.091,3)
    # Mains continue beneath the raised manifold. Cabinet feet clear
    # both the 3.65 m-wide saddle and its collar bolts at any phase.
    for u in (-7.31,-3.465):
        box('galv',u,0,4,.127,2.14,2.91)
        for z in (2.65,5.35):
            box('dark',u,0,z,.159,.19,.218)
            box('steel',u,.18,z,.153,1.99,.107)
        for j in range(7):
            box('steel',u,1.17+j*.111,4,.16,.04,2.19)
    for s in S:
        z = 4+s*1.405
        box('galv',x,1.12,z,3.77,.94,.071)
        # Lower kick plates between and beside the two pipe cutouts.
        for u,width in [(-5,1.02),(-6.9,.67)]:
            box('galv',u,.373,z,width,.747,.071,.81)
            box('steel',u,.378,z+s*.04,width,.13,.026,.69)
            for q in S:
                tube('dark',(u+q*width*.39,.44,z),(u+q*width*.39,.44,z+s*.079),.024,6)
        for u in (-6,-4):
            box('steel',u,1.122,z+s*.043,.84,.083,.062,.73)
        for i in range(3):
            u = x+(i-1)*1.21
            box('dark',u,1.21,z+s*.04,1.19,.769,.03)
            box('galv',u,1.235,z+s*.058,1.149,.72,.032,rand(.89,1.09))
            box('dark',u+.45,1.52,z+s*.078,.037,.183,.026)
            for j in range(3):
                box('steel',u,1.31+j*.063,z+s*.075,.64,.028,.026)
            for q in (-.43,.43):
                box('rust',u+q,1.127,z+s*.041,.034,.112,.008)
    # Manifold controls on the east flank.
    for z in (3.21,4.79):
        tube('pipe',(-3.25,.21,z),(-3.25,1.12,z),.089)
        for h in (.32,.96):
            tube('galv',(-3.25,h,z),(-3.25,h+.069,z),.136)
        tube('steel',(-3.51,1.12,z),(-3.02,1.12,z),.111)
        for k,r in [('dark',.131),('white',.11)]:
            tube(k,(-3.31,1.59,z),(-3.08 if k=='dark' else -3.067,1.59,z),r,16)
        tube('steel',(-3.25,1.12,z),(-3.25,1.56,z),.032)
        tube('dark',(-3.057,1.59,z),(-3.057,1.65,z+.052),.012,6)
        hose('red',[(-3.045,1.12+.226*cos(i*tau/16),z+.226*sin(i*tau/16))
                    for i in range(17)],.022,6)
        for d in (Y,Z):
            p = V((-3.045,1.12,z))
            tube('red',p-.227*d,p+.227*d,.018,6)
    for j in range(9):
        box('galv',x+(j-4)*.46,2.179,4,.051,.021,2.86,.72)
    part('Service enclosure • doors, vents and gauges')


def build(name):
    global points,faces,skins,cols,mats,rand
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version = 0
    points,faces,skins,cols,mats = [],[],[],[],{}
    rand = Random(725).uniform
    for key in TINTS:
        m = bpy.data.materials.new(key)
        metal = key in ('galv','steel','main','pipe')
        m.roughness = .55 if metal else .79
        m.metallic = .5 if metal else 0
        m.use_nodes = True
        tex = m.node_tree.nodes.new('ShaderNodeVertexColor')
        tex.layer_name = 'Color'
        shader = m.node_tree.nodes.get('Principled BSDF')
        shader.inputs['Roughness'].default_value = m.roughness
        shader.inputs['Metallic'].default_value = m.metallic
        m.node_tree.links.new(tex.outputs[0],shader.inputs['Base Color'])
        mats[key] = m
    if name=='pipe_end':
        terminal()
    elif name=='pipe_rack':
        rack()
    else:
        bridge()
        cabinet()
    bpy.ops.wm.save_as_mainfile(filepath=str(HERE/(name+'.blend')),compress=True)
    bake(name)


if __name__=='__main__':
    for key in ('pipe_rack','fuel_gantry','pipe_end'):
        build(key)
