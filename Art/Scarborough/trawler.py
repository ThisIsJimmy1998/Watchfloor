"""Scarborough MILITIA. Build both deck arrangements using Blender 5.3.
Metres at the waterline. Nose +X, port +Y. The WFR baker supplies the three
yard blues separately without changing the decks or sensor responses.
"""
from math import sin, cos, tau, pi, exp
from pathlib import Path
import sys
import bpy
from mathutils import Vector as V

ROOT = Path(__file__).resolve().parent
PAINT = dict(side='2f5d8a',deck='5f6f72',white='e4e6e2',roof='b4b8b3',
             glass='18222b',dark='25282b',cream='cfcfc2',stack='2c2e30',
             boot='15171a',anti='6a2620',rust='7d4a34',tarp='6f7558',
             rope='b8a77a',tyre='1a1b1d',stripe='d9dcd8',funnel='2f5d8a',
             skiff='d2641f',steel='738084',hatch='748588',seal='344045')
SIDES=(-1,1)
verts,faces,tags=[],[],[]


def setup():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version=0
    for key,code in PAINT.items():
        m=bpy.data.materials.new(key)
        m.diffuse_color=(*[((i/255+.055)/1.055)**2.4 for i in bytes.fromhex(code)],1)
        m.roughness={'glass':.16,'tyre':.8,'tarp':.91,'steel':.42,'side':.49}.get(key,.64)
        m.metallic=.38 if key=='steel' else .08
        m.use_nodes=True
        tree=m.node_tree
        color=tree.nodes.new('ShaderNodeVertexColor')
        color.layer_name='Color'
        color.location=(-500,150)
        bs=tree.nodes['Principled BSDF']
        bs.inputs['Metallic'].default_value=m.metallic
        bs.inputs['Roughness'].default_value=m.roughness
        tree.links.new(color.outputs[0],bs.inputs['Base Color'])


def face(points, key):
    faces.append(tuple(range(len(verts),len(verts)+len(points))))
    verts.extend(points)
    tags.append(key)


def finish(name,smooth=False):
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(verts,[],faces)
    palette={k:i for i,k in enumerate(dict.fromkeys(tags))}
    for k in palette:mesh.materials.append(bpy.data.materials[k])
    mesh.polygons.foreach_set('material_index',[palette[k] for k in tags])
    if mesh.validate():raise ValueError(name)
    if smooth:mesh.shade_smooth()
    mesh.update()
    colors=mesh.color_attributes.new(name='Color',type='FLOAT_COLOR',domain='CORNER')
    for poly,key in zip(mesh.polygons,tags):
        rgb=mesh.materials[poly.material_index].diffuse_color[:3]
        for j in poly.loop_indices:
            x,y,z=mesh.vertices[mesh.loops[j].vertex_index].co
            t=1+.06*sin(x*4.4+z*.47)+.04*cos(12*x-y*3.4)+.055*sin(5*y+1.7*z)
            if key in ('side','boot','anti'):
                t*=1-.26*exp(-abs(z)*1.6)-.13*(.5+.5*sin(x*23))*exp(-abs(z-1.5))
            if key in ('white','deck','cream'):t*=.94-.16*exp(-abs(z-2.9)*3)
            if key=='tarp':t*=1.14 if poly.normal.z>.7 else .8
            if key=='glass':t*=1.2+.48*cos(x+3*z)
            colors.data[j].color=(*(min(1.,v*t) for v in rgb),1.)
    ob=bpy.data.objects.new(name,mesh)
    bpy.context.scene.collection.objects.link(ob)
    verts.clear();faces.clear();tags.clear()


def loft(a,b,key,top=None):
    face(a[::-1],key)
    face(b,top or key)
    for i in range(len(a)):
        face([a[i-1],a[i],b[i],b[i-1]],key)


def rect(x,y,z,l,w,r=0):
    a,b=l/2,w/2
    if r:
        corners=[(-a+r,-b),(a-r,-b),(a,-b+r),(a,b-r),(a-r,b),(-a+r,b),(-a,b-r),(-a,-b+r)]
    else:corners=[(-a,-b),(a,-b),(a,b),(-a,b)]
    return [(x+i,y+j,z) for i,j in corners]


def box(x,y,z,l,w,h,key,r=0,top=None):
    loft(rect(x,y,z,l,w,r),rect(x,y,z+h,l,w,r),key,top)


def rod(a,b,r,key='cream',n=6,r2=None):
    a,b=V(a),V(b)
    axis=(b-a).normalized()
    u=axis.orthogonal().normalized()
    v=axis.cross(u)
    d=[u*cos(tau*i/n)+v*sin(tau*i/n) for i in range(n)]
    loft([a+r*t for t in d],[b+(r2 or r)*t for t in d],key)


def drum(x,y,z,r,h,key='dark',n=8,r2=None):
    rod((x,y,z),(x,y,z+h),r,key,n,r2)


def deck(x):
    return 2.8+(2.6 if x>0 else .5)*(abs(x)/25)**2.4


def half(x):
    bow=max(0,(x-7)/18)
    stern=max(0,(-17-x)/8)
    return max(.12,4.5*(1-bow**1.7)**.9*(.7+.3*(1-stern**2)**.6))


def shell(x,z,s):
    bow=max(0,(x-7)/18)
    stern=max(0,(-17-x)/8)
    t=min(1,z/deck(x))
    low=max(.1,half(x)*.97*(1-.5*bow**1.4)*(1-.12*stern))
    return (x+(1.2*stern**2-3.6*bow**2)*min(1.3,1-t),
            s*(low+(half(x)-low)*max(0,t)**1.5),z)


def hull():
    # Original sheer, stem rake, waterline and transom with finer longitudinal sampling.
    stations=[-25+i*.5 for i in range(101)]
    for s in SIDES:
        rows=[]
        for x in stations:
            h=deck(x)
            rows.append([shell(x,z,s) for z in [-1.2,0,.5,1.31,2.072,2.52,h,h+1]])
        for i in range(len(stations)-1):
            a,b=rows[i],rows[i+1]
            for j,mat in enumerate(['anti','boot','side','side','stripe' if -24.5<=stations[i]<20 else 'side','side','side']):
                face([a[j],b[j],b[j+1],a[j+1]][::-s],mat)
            x,X=stations[i:i+2]
            h,H=deck(x),deck(X)
            y,Y=s*(half(x)-.09),s*(half(X)-.09)
            face([(x,y,h),(X,Y,H),(X,Y,H+1),(x,y,h+1)][::s],'cream')
            face([(x,y,h+1),(X,Y,H+1),b[-1],a[-1]][::s],'roof')
            if i%4==0 and -24<x<24:
                rod((x,y,h),(x,y,h+1),.052,'cream',4)
            if s==1:
                face([(x,-y,h),(X,-Y,H),(X,Y,H),(x,y,h)],'deck')
        for x in [18.85,19.07,19.29]:
            pts=[]
            for dx,z in [(-.094,1.22+abs(x-19)),(.085,1.18),(.117,deck(x)*.8),(-.12,deck(x)*.8)]:
                X,Y,Z=shell(x+dx,z,s)
                pts.append((X,Y+s*.019,Z))
            face(pts[::-s],'rust')
    for s in SIDES:
        x=s*25
        for a,b in zip([-1.2,0,.5,deck(x)],[0,.5,deck(x),deck(x)+1]):
            face([shell(x,a,-1),shell(x,a,1),shell(x,b,1),shell(x,b,-1)][::s],
                 'anti' if a<0 else 'boot' if a==0 else 'side')
    finish('01 | Flared shell, bulwarks and rubbed paint')

    for side in SIDES:
        for i in range(7):
            x=-17.5+i*5.4
            # Hanging pneumatic tyre compressed against plating.
            def sample(k,j):
                t=k*tau/16
                a=j*tau/6
                r=.51+.16*cos(a)
                X=x+r*sin(t)
                z=1.484+r*cos(t)
                X,Y,Z=shell(X,z,side)
                return (X,side*min(4.581,abs(Y)+.097+.102*sin(a)),Z)
            base=len(verts)
            verts.extend(sample(k,j) for k in range(16) for j in range(6))
            for k in range(16):
                for j in range(6):
                    f=base+k*6
                    g=base+(k+1)%16*6
                    faces.append((f+j,g+j,g+(j+1)%6,f+(j+1)%6)[::side])
                    tags.append('tyre')
    finish('02 | Tyre fenders',True)
    for side in SIDES:
        for i in range(7):
            x=-17.5+i*5.4
            a,b,z=shell(x,2.09,side)
            rod((a,b,z),(x,side*(half(x)-.035),deck(x)+1),.035,'tyre',4)
    finish('03 | Fender suspension')


def house():
    box(-9,0,2.8,13,6.6,2.5,'white',.5,'roof')
    loft(rect(-7.1,0,5.3,7.8,5.8,.5),rect(-7.3,0,7.7,7.4,5.4,.5),'white','roof')
    box(-7.32,0,7.66,7.78,5.78,.09,'roof',.48)
    for s in SIDES:
        for j in range(9):box(-14.5+1.36*j,s*3.309,4.1,.85,.038,.6,'glass')
        for j in range(6):
            x=-10+j*1.08
            face([(x-.445,2.82*s,6.4),(x+.445,2.82*s,6.4),(x+.445,2.75*s,7.25),(x-.445,2.75*s,7.25)][::-s],'glass')
        box(-8,3.4*s,5.3,9,.5,.2,'white')
        for level in [5.91,6.42]:rod((-12.4,s*3.55,level),(-3.6,s*3.55,level),.038,'cream',5)
        for j in range(7):drum(-12.4+1.46*j,s*3.55,5.5,.044,.93,'cream',5)
        box(-9.6,s*1.46,7.7,1.64,1.37,.31,'roof',.08)
        for i in range(7):box(-10.23+i*.208,s*1.46,8.015,.115,1.12,.036,'seal')
        box(-8,s*3.97,2.855,13.4,.118,.027,'cream')
        # Side access, hinge dogs, drain and exterior ladder.
        box(-12.31,3.34*s,3.04,.96,.08,2.02,'roof')
        box(-12.31,3.39*s,3.09,.83,.05,1.91,'cream')
        box(-12.31,3.43*s,4.28,.48,.04,.42,'glass')
        box(-12.61,3.44*s,3.95,.17,.08,.055,'steel')
        for dx in [-.25,.25]:drum(-14.88+dx,3.45*s,3.1,.026,2.43,'cream',5)
        for j in range(9):rod((-15.13,3.45*s,3.22+j*.266),(-14.63,3.45*s,3.22+j*.266),.024,'steel',5)
    for i in range(5):
        Y=-1.8+i*.9
        face([(-3.37,Y-.38,6.4),(-3.37,Y+.38,6.4),(-3.51,Y+.38,7.25),(-3.51,Y-.38,7.25)],'glass')
        box(-15.51,Y,4.1,.04,.63,.6,'glass')
    for dx in [-15.5,-2.5]:
        box(dx,0,3.05,.13,1,1.9,'roof')
        box(dx,0,4.21,.17,.58,.53,'glass')
    # Raked blue stack, black cap and charred twin uptakes.
    loft(rect(-13.4,0,5.3,2,1.6,.25),rect(-13.68,0,8.1,1.72,1.32,.22),'funnel')
    box(-13.68,0,7.81,1.81,1.43,.32,'stack',.24)
    for s in SIDES:drum(-13.68,.31*s,8.07,.236,.19,'stack',12)
    # A single small boat, starboard of the exhaust.
    def cradle(z,scale):
        return [(-13.6+scale*x,-2.1+scale*y,z) for x,y in
                [(-1.8,-.48),(.78,-.56),(1.42,-.35),(1.8,0),(1.42,.35),(.78,.56),(-1.8,.48)]]
    loft(cradle(5.33,.79),cradle(5.93,1),'skiff','dark')
    for i in [-1,-.35,.37]:box(-13.6+i,-2.1,5.94,.21,.93,.054,'skiff')
    box(-4.6,0,7.7,.5,.5,.7,'dark')
    finish('04 | Pilothouse, stack, boat and deck fittings')

def rig(cargo):
    xm=16.4 if cargo else 9.
    h=deck(xm)
    for x,z,H,r,w,mat in [(xm,h,9.5,.32,3.2,'cream'),(-7.4,7.7,4.6,.18,2.6,'white')]:
        drum(x,0,z,r,H,mat,12,r*.5)
        rod((x,-w/2,z+H*.78),(x,w/2,z+H*.78),.08,mat)
        for s in SIDES:rod((x,0,z+H*.65),(x,s*w*.41,z+H*.78),.037,mat,4)
        for k in range(3):
            drum(x,0,z+H*(.2+.23*k),r*(.98-.12*k),.12,'steel')
    box(-7.1,0,10.23,.3,1.8,.35,'white')
    box(xm,0,h+6.4,1.2,1.2,.2,'cream')
    rod((xm-.4,0,h+1.6),(xm-8.6,0,h+4.6),.16,'cream',10)
    rod((xm,0,h+8.7),(xm-8.6,0,h+4.6),.057,'dark',5)
    box(xm-.29,0,h+1.29,.4,.57,.53,'steel')
    drum(xm,0,h,.55,.5,'cream')
    for s in SIDES:
        rod((xm,0,h+7.4),(xm+2,s*(half(xm+2)-.2),deck(xm+2)+1),.047,'dark',4)
        rod((-19.5,s*3.5,deck(-19.5)),(-20.3,s*2.6,deck(-19.5)+5.4),.26,'cream',9)
        box(-19.5,s*3.5,deck(-19.5),.96,.9,.18,'steel')
        drum(21.6,s*.8,deck(21.6),.22,.8,'dark')
        drum(21.6,s*.8,deck(21.6)+.71,.28,.09,'steel')
    box(-20.3,0,deck(-19.5)+5.1,.5,5.6,.5,'cream')
    box(-23.6,0,deck(-23.6),.7,4.4,.6,'dark')
    box(-17.4,0,2.8,1.6,2.6,1.1,'dark',.12)
    box(19.4,0,deck(19.4),1.6,2.8,.9,'dark',.12)
    for X in [-17.4,19.4]:
        Z=deck(X)+.88
        rod((X,-1.08,Z),(X,1.08,Z),.33,'steel',12)
        for j in [-.98,-.4,.4,.98]:rod((X,j-.05,Z),(X,j+.05,Z),.43,'dark',12)
    finish('05 | Derrick, foremast, gallows and winches')


def holds(cargo):
    if not cargo:
        for x in [15,3.4]:
            z=deck(x)
            box(x,0,z,4.6,3.6,.55,'seal')
            box(x,0,z+.55,4.2,3.2,.12,'hatch')
            for j in range(4):box(x-1.65+j*1.1,0,z+.67,.085,3,.036,'steel')
            for s in SIDES:
                for j in [-1.5,0,1.5]:box(x+j,s*1.68,z+.44,.19,.18,.16,'steel')
        finish('06 | Two clear hatch covers')
        return
    # 13.2 x 6.2 m covered load: folded corners and taut bands at original stations.
    bottom=deck(8)
    top=bottom+2.5
    lashes=[3.6+3.1*i for i in range(4)]
    rings=[]
    for j in range(67):
        v=j/66
        X=1.6+v*13.2
        wav=sin(pi*v)*(.05*sin(X*7)+.028*cos(X*13))
        slack=min(1,min(abs(X-a) for a in lashes)*1.8)
        high=top-.038+.068*slack
        tx=X+.6-1.2*v
        ring=[(X,-3.1,bottom),(X,-3.07,bottom+.22),(tx-.2+.4*v,-2.65+wav,bottom+1.73),
              (tx,-2.5,high),(tx,-1.28,high+.03),(tx,0,high+.023),(tx,1.28,high+.018),
              (tx,2.5,high),(tx-.2+.4*v,2.65-wav,bottom+1.73),(X,3.07,bottom+.22),(X,3.1,bottom)]
        if rings:
            a=rings[-1]
            for i in range(10):face([a[i],ring[i],ring[i+1],a[i+1]],'tarp')
        rings.append(ring)
    face(rings[0],'tarp')
    face(rings[-1][::-1],'tarp')
    for x in lashes:
        box(x,0,top-.032,.14,5.1,.082,'rope')
        for s in SIDES:
            foot=deck(x)+.08
            face([(x-.07,s*3.18,foot),(x+.07,s*3.18,foot),
                  (x+.07,s*2.55,top+.04),(x-.07,s*2.55,top+.04)][::-s],'rope')
            box(x,s*3.18,foot-.13,.31,.28,.18,'dark')
    finish('06 | Olive cover with four lashings')


def presentation():
    s=bpy.context.scene
    s.render.threads_mode='FIXED'
    s.render.threads=3
    s.render.engine='CYCLES'
    s.cycles.samples=5
    s.cycles.use_denoising=True
    s.render.resolution_x=1500
    s.render.resolution_y=780
    s.render.resolution_percentage=100
    s.world=bpy.data.worlds.new('Harbor daylight')
    s.world.use_nodes=True
    s.world.node_tree.nodes['Background'].inputs[0].default_value=(.52,.64,.8,1)
    bpy.ops.object.light_add(type='SUN',location=(-24,-46,56))
    sun=bpy.context.object
    sun.rotation_euler=(-sun.location).to_track_quat('-Z','Y').to_euler()
    sun.data.energy=4
    sun.data.color=(1,.91,.76)
    sun.data.angle=.06
    bpy.ops.object.camera_add(location=(31,-90,58))
    cam=bpy.context.object
    cam.rotation_euler=(V((0,0,4.6))-cam.location).to_track_quat('-Z','Y').to_euler()
    cam.data.type='ORTHO'
    cam.data.ortho_scale=55
    s.camera=cam
    s.view_settings.look='AgX - Medium High Contrast'
    for area in bpy.context.screen.areas:
        if area.type=='VIEW_3D':
            space=area.spaces.active
            space.region_3d.view_perspective='CAMERA'
            space.overlay.show_overlays=False
            space.shading.color_type='VERTEX'


def build(cargo):
    setup()
    hull()
    house()
    rig(cargo)
    holds(cargo)
    presentation()
    s=bpy.context.scene
    meshes=[o.data for o in s.objects if o.type=='MESH']
    bounds=[(min(v.co[i] for m in meshes for v in m.vertices),max(v.co[i] for m in meshes for v in m.vertices)) for i in range(3)]
    print(bounds,sum(len(m.loop_triangles) for m in meshes))
    for mesh in meshes:
        for tri in mesh.loop_triangles:
            assert tri.area>1.e-10,(mesh.name,tri.index,tri.area)
    name='TrawlerCargo' if cargo else 'Trawler'
    bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/(name+'.blend')),compress=True)
    if '--preview' in sys.argv:
        bpy.ops.mesh.primitive_plane_add(size=400)
        mat=bpy.data.materials.new('Temporary sea')
        mat.use_nodes=True
        mat.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value=(.022,.137,.18,1)
        bpy.context.object.data.materials.append(mat)
        s.render.filepath=str(ROOT/(name+'.jpg'))
        s.render.image_settings.file_format='JPEG'
        bpy.ops.render.render(write_still=True)


if __name__=='__main__':
    for cargo in (False,True):build(cargo)
