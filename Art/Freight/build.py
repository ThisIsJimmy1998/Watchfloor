"""Stackable dry freight containers. Blender +X loading end, Z up."""
from math import cos,sin,tau
from random import Random
import bpy
from bake import HERE,SPECS,bake,mesh

box,face,panel,part = mesh.box,mesh.face,mesh.panel,mesh.part
S = (-1,1)
P = 'enamel'


def end(x,y,z,w,h,k,t=1):
    p = [(x,y+d*w/2,z+e*h) for d,e in ((-1,0),(1,0),(1,1),(-1,1))]
    face(p[::1 if x>0 else -1],k,t)


def frame(a):
    # Only corner castings touch the planes of adjacent boxes in a stack.
    for s in S:
        for t in S:
            x,y = s*(a-.091),t*1.138
            box(x,y,.112,.164,.144,2.36,P,.81)
            for z in (0,2.47):
                box(x,y,z,.178,.16,.118,'iron',.79)
                # Oblong fitting apertures in three exposed planes.
                arc = [(cos(i*tau/8),sin(i*tau/8)) for i in range(8)]
                face([(x+.062*u,y+.034*v,z+.12) for u,v in arc],'seal')
                face([(s*(a-.001),y+.045*u,z+.061+.029*v) for u,v in arc][::s],'seal')
                face([(x+.045*u,t*1.22,z+.06+.03*v) for u,v in arc][::-t],'seal')
        for z,h in ((.017,.139),(2.456,.114)):
            box(0,s*1.17,z,2*a-.354,.093,h,P,.64 if z<1 else .94)
            box(s*(a-.081),0,z,.15,2.125,h,P,.71)
    face([(x*a,y*1.165,.094) for x,y in ((1,-1),(-1,-1),(-1,1),(1,1))],'dark')
    part('Rails, posts and corner fittings')


def sides(a,n,r):
    step = (2*a-.326)/n
    start = int(n*.095)
    # A roll-formed sheet with angular returns and dirt in the lower folds.
    profile = [(0,1.197,.98),(.38,1.197,.93),(.51,1.153,.59),(.87,1.153,.51),(1,1.197,.89)]
    for s in S:
        for i in range(n):
            x = -a+.163+i*step
            def pt(q,z):
                return (x+q[0]*step,s*q[1],z)
            shade = r(.83,1.05)
            label = start<=i<start+round(n*.18)
            for p,q in zip(profile,profile[1:]):
                face([pt(p,.133),pt(q,.133),pt(q,2.48),pt(p,2.48)][::-s],P,
                     [p[2]*shade*.71,q[2]*shade*.67,q[2]*shade,p[2]*shade])
                if label:
                    # Wrap faded transfers around each physical fold.
                    pts = [(u,v+s*.004,z) for u,v,z in
                           (pt(p,1.65),pt(q,1.65),pt(q,2.08),pt(p,2.08))]
                    face(pts[::-s],'film',r(.74,.94))
            if start<=i<start+3:
                # A worn geometric shipping stripe, confined to raised flats.
                y = s*1.207
                hue = 'red' if i==start else 'roofDark'
                face([(x+step*u,y,z) for u,z in
                      ((.015,1.71),(.223,1.71),(.378,2.02),(.17,2.02))][::-s],hue)
            if i%2==0:
                u = x+step*r(.075,.232)
                h = r(.07,.51)
                face([(u,s*1.2,.16),(u+.022,s*1.2,.16),(u+.018,s*1.2,.16+h)][::-s],
                     'patina' if i%6==0 else P,[.38,.47,.8])
            if i%7==2:
                panel(x+.04,s*1.2,2.46-r(.08,.32),.012,.117,'patina')
        # Stencilled data patch, small breather cover and forklift pockets.
        for t in S:
            x = t*(a-.39)
            panel(x,s*1.207,2.235,.124,.145,'dark')
            for k in range(3):
                panel(x,s*1.209,2.25+.042*k,.105,.015,'galv',.76)
            if n<30:
                panel(t*1.03,s*1.218,.04,.34,.097,'seal')
        panel(a-.84,s*1.201,1.95,.37,.114,'film')
        for i in range(6):
            panel(a-.975+i*.052,s*1.204,1.968,.026,.072,'iron',.42)
    part('Pressed side sheets • faded owners panels')


def top(a,n,r):
    # Weathered roof with shallow trapezoidal raised swages.
    face([(x*(a-.141),y*1.146,2.504) for x,y in ((-1,-1),(1,-1),(1,1),(-1,1))],P,.74)
    step = (2*a-.5)/n
    for i in range(n):
        x = -a+.25+step*(i+.5)
        def rect(radius,span,z):
            return [(x+u*radius,v*span,z) for u,v in ((-1,-1),(1,-1),(1,1),(-1,1))]
        base = rect(step*.374,1.053,2.504)
        cap = rect(step*.235,.982,2.558)
        face(cap,P,[r(.81,1) for _ in range(4)])
        for j in range(4):
            face([base[j-1],base[j],cap[j],cap[j-1]],P,[.58,.63,.9,.89])
        for s in S:
            u = x+step*.424
            face([(u,s*1.116,2.509),(u-.028,s*1.116,2.509),
                  (u-.019,s*r(.34,1.02),2.509)][::s],
                 'patina' if i%5==1 else P,r(.4,.69))
    part('Swaged roof • salt and oxidation')


def doors(a):
    # Corrugated blind end and split gasket behind the two doors.
    for i in range(7):
        y = -1.08+i*2.16/7
        steps = [(0,.035),(.38,.035),(.5,.094),(.84,.094),(1,.035)]
        for p,q in zip(steps,steps[1:]):
            face([(-a+t,y+f*2.16/7,z) for (f,t),z in
                  ((q,.148),(p,.148),(p,2.46),(q,2.46))],P,
                 [.41,.48,1-p[1]*4,1-q[1]*4])
    end(a-.141,0,.143,2.16,2.32,'seal')
    for s in S:
        y = s*.534
        end(a-.126,y,.181,1.019,2.239,P,.83)
        for j in range(4):
            z = .291+.516*j
            # Bevelled pressed door panels.
            def loop(x,w,h):
                return [(x,y+v*w,z+.2+u*h) for v,u in ((-1,-1),(1,-1),(1,1),(-1,1))]
            base,cap = loop(a-.126,.46,.193),loop(a-.088,.42,.146)
            face(cap,P,[.68,.72,.89,.95])
            for k in range(4):
                face([base[k-1],base[k],cap[k],cap[k-1]],P,.59 if k==1 else .85)
            box(a-.069,s*1.014,z+.081,.061,.184,.128,'iron')
            end(a-.032,s*1.082,z+.05,.051,.199,'galv')
        for u in (.192,.826):
            v = s*u
            for j in range(6):
                def pt(i,z):
                    return (a-.051+.022*cos(tau*i/6),v+.022*sin(tau*i/6),z)
                face([pt(j,.122),pt(j+1,.122),pt(j+1,2.49),pt(j,2.49)],'galv',.91)
            for z in (.12,.795,1.47,2.373):
                box(a-.054,v,z,.085,.094,.091,'iron')
            box(a-.032,v+s*(.141 if u<.5 else -.141),.84,.052,.308,.045,'galv')
        end(a-.079,y,1.945,.371,.22,'film')
        for j in range(3):
            end(a-.077,y,1.974+.067*j,.29-.04*j,.031,'dark')
        end(a-.076,y,.393,.236,.196,'amber' if s==1 else 'iron')
    part('Doors • hinges, locking rods and cams')


def build(size):
    length,colour = SPECS[size]
    mesh.reset()
    # Preview the original palette without contaminating the linear gain.
    tree = mesh.materials[P].node_tree
    mix = tree.nodes.new('ShaderNodeMixRGB')
    mix.blend_type = 'MULTIPLY'
    mix.inputs[0].default_value = 1
    mix.inputs[2].default_value = tuple(((c+14.025)/269.025)**2.4 for c in bytes.fromhex(colour))+(1,)
    shader = tree.nodes.get('Principled BSDF')
    tree.links.new(shader.inputs[0].links[0].from_socket,mix.inputs[1])
    tree.links.new(mix.outputs[0],shader.inputs[0])
    r = Random(size*30).uniform
    a = length/2
    frame(a)
    sides(a,38 if size==40 else 20,r)
    top(a,size//2,r)
    doors(a)
    path = HERE/('freight_'+str(size)+'.blend')
    bpy.ops.wm.save_as_mainfile(filepath=str(path),compress=True)
    bake(size)


if __name__=='__main__':
    for key in SPECS:
        build(key)
