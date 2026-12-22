"""Fiery Cross fuel storage. Run with bpy. Metres, Z up, outlet on -Y."""
from pathlib import Path
from math import sin, cos, tau, pi, exp
from random import Random
import bpy
from mathutils import Vector as V

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0
rng = Random(361)
X,Y,Z = V((1,0,0)), V((0,1,0)), V((0,0,1))
paint = {}
for name, shade, metal, rough in [
        ('enamel','e4e4dc',.07,.54), ('steel','7d898c',.56,.53),
        ('galv','bbc5c7',.48,.41), ('dark','414749',.34,.62),
        ('pipe','959c98',.38,.53), ('plant','d79b33',.16,.55)]:
    m = bpy.data.materials.new(name)
    paint[name] = V([((v/255+.055)/1.055)**2.4 for v in bytes.fromhex(shade)])
    m.diffuse_color = (*paint[name],1)
    m.roughness, m.metallic = rough, metal
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get('Principled BSDF')
    bsdf.inputs['Roughness'].default_value = rough
    bsdf.inputs['Metallic'].default_value = metal
    attr = m.node_tree.nodes.new('ShaderNodeVertexColor')
    attr.layer_name = 'Color'
    attr.location = (-520,280)
    m.node_tree.links.new(attr.outputs['Color'],bsdf.inputs['Base Color'])

def circle(a):
    return X*cos(a)+Y*sin(a)


def build(name, rows, finish, tone=1, closed=True, caps=False):
    """Sweep a profile along rows, with per-point shading in linear light."""
    n = len(rows[0])
    faces = [(i+j*n, (i+1)%n+j*n, (i+1)%n+(j+1)*n, i+(j+1)*n)
             for j in range(len(rows)-1) for i in range(n if closed else n-1)]
    if caps:
        faces.extend([tuple(reversed(range(n))), tuple(range(n*(len(rows)-1), n*len(rows)))])
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata([p for row in rows for p in row],[],faces)
    mesh.materials.append(bpy.data.materials[finish])
    for p in mesh.polygons:
        p.use_smooth = not caps or p.index < len(faces)-2
    color = mesh.color_attributes.new(name='Color', type='FLOAT_COLOR', domain='POINT')
    for i, c in enumerate(color.data):
        factor = tone(i%n,i//n) if callable(tone) else tone
        c.color = (*(paint[finish]*factor if isinstance(factor,(float,int)) else factor),1)
    bpy.context.scene.collection.objects.link(bpy.data.objects.new(name,mesh))


def rod(name, a, b, r, finish='steel', n=6, tone=1, caps=False):
    axis = (b-a).normalized()
    u = axis.orthogonal().normalized()
    v = axis.cross(u)
    rim = [(u*cos(i*tau/n)+v*sin(i*tau/n))*r for i in range(n)]
    build(name, [[p+q for q in rim] for p in (a,b)],finish,tone,caps=caps)


def drum(name, x, y, z, h, r, finish, tone=1, n=24):
    p = X*x+Y*y+Z*z
    rod(name,p,p+h*Z,r,finish,n,tone,True)


def lathe(name, profile, finish):
    build(name, [[circle(i*tau/96)*r+Z*z for i in range(96)] for r,z,_ in profile],
          finish,lambda i,j:profile[j][2]*(.98+.025*cos(i*2.1)))


def shell():
    lathe('Chime and seal',[(9.08,0,.34),(9.12,.15,.69),(9.12,.23,.93),
                            (9.02,.27,1),(9.02,.48,.89),(8.99,.52,.88)],'steel')
    lathe('Eaves',[(8.97,10.7,.34),(9.12,10.74,.49),(9.12,10.96,.76),
                   (9.06,11,.95),(8.97,11,.86)],'enamel')
    # Offset plate joints on successive strakes. Carry wash down from the rim.
    grain = [rng.random()**4 for _ in range(192)]
    for k in range(5):
        levels = [(.0,.64),(.018,.91),(.15,1),(.58,.995),(.967,.94),(.994,.77),(1,.63)]
        def weather(i,j):
            z = k+levels[j][0]
            stain = grain[i]*exp(-.85*(5-z)) + .19*grain[(i+3*k)%192]*(levels[j][0]**3)
            shade = levels[j][1]*(.996-.046*sin((i//16+k)*8.6)-.08*grain[i]
                     -.32*exp(-3*z)-.19*exp(-8*(5-z))-.042*sin(11*i+k))
            return paint['enamel']*shade - V((.21,.32,.37))*stain
        build('Welded course %d'%(k+1),
              [[circle(i*tau/192)*9+Z*(.27+2.09*(k+t)) for i in range(192)]
               for t,_ in levels], 'enamel', weather)
        for i in range(12):
            a = (i*16+(k%2)*8)*tau/192
            p = 9*circle(a)+(.27+k*2.09)*Z
            rod('Butt weld',p,p+2.09*Z,.018,'enamel',4,.67)


def roof():
    for k in range(16):
        a = k*pi/8
        radii = [.38,1.1,3.17,3.21,3.27,5.9,6.0,6.05,8.45,8.8,9]
        def patina(i,j):
            p = circle(a+i*pi/64)*radii[j]
            return (.947+.026*sin(k*9)+rng.uniform(-.029,.029)
                    -.43*exp(-((p-Y*5.85).length**2)/.93)
                    -.22*exp(-p.length)-.13*(i in (0,8))
                    -.12*(j in (3,6))-.10*(j==9))
        build('Roof plate',[[circle(a+i*pi/64)*r+Z*(12.44-.16*r) for i in range(9)]
                             for r in radii[::-1]],'enamel',lambda i,j:patina(i,10-j),False)
        rod('Standing seam',circle(a)*.46+Z*12.38,circle(a)*8.99+Z*11.01,.044,'galv',6,.78)
    for x,y,z,r in [(0,0,12.34,.5),(0,5.85,11.54,.9)]:
        drum('Flashing',x,y,z-.19,.23,r*.97,'steel',.68)
        drum('Neck',x,y,z,.35,r*.8,'dark')
        drum('Louvre',x,y,z+.16,.048,r*.91,'galv')
        drum('Hood',x,y,z+.33,.17,r,'enamel')
        drum('Hood hem',x,y,z+.32,.04,r*1.01,'steel')
    for i in range(12):
        p = circle(i*pi/6)*.73+Y*5.85
        drum('Hatch fastener',p.x,p.y,12.03,.057,.043,'steel',n=6)


def access():
    u = circle(-pi/4)
    v = Z.cross(u)
    def pt(r,t,h):
        return u*r+v*t+Z*h
    start = -pi/4+.047
    span = tau-.094
    for j in range(33):
        p = circle(start+span*j/32)*8.64
        rod('Stanchion',p+11*Z,p+12.08*Z,.042)
        rod('Socket',p+11*Z,p+11.22*Z,.079,'steel',6,.68,True)
    for z in [11.6,12.06]:
        build('Perimeter rail',[[circle(start+span*j/96)*(8.64+.036*cos(i*pi/3))+
                                 Z*(z-.036*sin(i*pi/3)) for i in range(6)]
                                for j in range(97)],'steel')
    for t in [-.36,.36]:
        rod('Ladder stile',pt(9.22,t,.12),pt(9.22,t,12.06),.045,'galv')
        for z in [.5,2.9,5.3,7.7,10.5]:
            rod('Stand off',pt(8.92,t,z),pt(9.24,t,z),.047)
        for h in [11.6,12.06]:
            rod('Return',pt(8.62,t*1.13,h),pt(9.25,t,h),.042,'plant')
    for j in range(36):
        z = .31+j*.306
        rod('Rung',pt(9.22,-.36,z),pt(9.22,.36,z),.027,'steel',5)
    def guard(a,h):
        return pt(9.45+.43*cos(a),.43*sin(a),h)
    for j in range(9):
        h = 2.46+1.2*j
        build('Safety hoop',[[guard((k-6)*pi/9,h)+
              (circle((k-6)*pi/9-pi/4)*cos(i*pi/2)-Z*sin(i*pi/2))*.032
              for i in range(4)] for k in range(13)],'plant' if j in (0,8) else 'steel')
    for j in range(-2,3):
        a = j*pi/4
        rod('Cage strap',guard(a,2.46),guard(a,12.06),.024)
    for y,r,w in [(8.93,.39,.22),(9.14,.303,.49),(9.54,.38,.09),(9.66,.38,.09)]:
        p = -y*Y+.7*Z
        rod('Outlet flange',p,p-w*Y,r,'pipe',16,.8,True)
    for i in range(10):
        a = i*tau/10
        p = -9.52*Y+.7*Z+.33*(X*sin(a)+Z*cos(a))
        rod('Stud',p,p-.26*Y,.031,'dark',6,1,True)


shell()
roof()
access()
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type == 'VIEW_3D':
            space = area.spaces.active
            space.shading.color_type = 'VERTEX'
            space.overlay.show_overlays = False
            space.region_3d.view_location = Z*6
            space.region_3d.view_distance = 31
bpy.ops.wm.save_as_mainfile(filepath=str(Path(__file__).resolve().with_name('FarmTank.blend')), compress=True)
