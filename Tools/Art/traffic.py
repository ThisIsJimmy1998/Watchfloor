"""Blender generator for exercise vessels, deck fittings, harbour equipment and aerial silhouettes.

Rebake with a Python environment containing bpy and numpy. --blend saves editable files in
the requested folder in addition to the runtime meshes. All dimensions refer to the game's
recognition guide in Rules/Engine/src/target-data.js. These are fictional silhouettes.
"""
import argparse
from math import cos, pi, sin
from pathlib import Path
from random import Random

ASSETS = """roro hospital minelayer auxiliary cable tender tug bulk replenishment tanker survey
heavylift cranebarge barge missileboat fishing drone netpen pontoon surfcrest""".split()

def make(name):
    import bpy
    from mathutils import Vector
    from bake import export
    from restore import MODELS
    bpy.ops.wm.read_factory_settings(use_empty=True)
    vertices, faces, colors = [], [], []
    rng = Random(name)
    white, grey, dark, steel, deck, black, glass = 'd9d8cc','727c83','475259','898e8a','575d59','20262c','273d46'
    red, yellow, rust, blue, orange = 'bd3926','d9a246','723c2b','335873','d36c2c'
    def face(indices,tint):
        faces.append(indices)
        colors.append(tint)

    def loft(sections,tint,top=None):
        first = len(vertices)
        for row in sections:
            vertices.extend(row)
        n = len(sections[0])
        face(list(range(first,first+n))[::-1],tint)
        for j in range(len(sections)-1):
            i = first+j*n
            for k in range(n):
                q = (k+1)%n
                face([i+k,i+q,i+q+n,i+k+n],tint)
        i = len(vertices)-n
        face(list(range(i,i+n)),top or tint)

    def box(x,y,z,l,w,h,tint):
        loft([[(x+u*l*.5,y+v*w*.5,a) for u,v in ((-1,-1),(1,-1),(1,1),(-1,1))]
              for a in (z,z+h)],tint)

    def rod(a,b,r,tint,n=8):
        a,b=Vector(a),Vector(b)
        d=(b-a).normalized()
        u=d.orthogonal().normalized()
        v=d.cross(u)
        loft([[p+r*(u*cos(j*pi*2/n)+v*sin(j*pi*2/n)) for j in range(n)] for p in (a,b)],tint)

    def ring(x,y,z,r,tint,thick=.12):
        for j in range(28):
            rod(*[(x+r*cos(i*pi/14),y+r*sin(i*pi/14),z) for i in (j,j+1)],thick,tint,5)

    def tank(x,y,z,h,r,tint,n=18):
        rod((x,y,z),(x,y,z+h),r,tint,n)

    def hull(l,w,h,tint,top,y=0,flat=False):
        # Starboard and port sections joined through a rounded stem, flared topside and low transom.
        shape = [(-.49,-.86),(-.42,-1),(.33,-1),(.45,-.98),(.49,-.9),(.49,.9),(.45,.98),(.33,1),(-.42,1),(-.49,.86)] if flat else [
            (-.5,-.68),(-.475,-.92),(-.4,-.99),(-.26,-1),(.18,-1),(.28,-.982),(.36,-.845),(.43,-.61),(.478,-.30),(.5,-.024),
            (.5,.024),(.478,.30),(.43,.61),(.36,.845),(.28,.982),(.18,1),(-.26,1),(-.4,.99),(-.475,.92),(-.5,.68)]
        def row(z,k,wide):
            return [(a*l*k,y+b*w*.5*wide,z) for a,b in shape]
        loft([row(-2,.915,.70),row(.57,.965,.93)],rust)
        loft([row(.56,.965,.93),row(h*.75,1.,1.),row(h,1.,1.)],tint,top)
        for sign in (-1,1):
            for i, (a,b) in enumerate(zip(shape,shape[1:])):
                if a[1]*sign < 0 or b[1]*sign < 0: continue
                u,v=[(q[0]*l,y+q[1]*w*.5,h+.78) for q in (a,b)]
                rod(u,v,.085,steel,5)
                n = max(1,int((u[0]-v[0] if sign>0 else v[0]-u[0])/3.9))
                for j in range(n):
                    s,t = u[0]+(v[0]-u[0])*j/n,u[1]+(v[1]-u[1])*j/n
                    rod((s,t,h),(s,t,h+.84),.078,steel,5)
            for i in range(5):
                a=(i*.14-.34)*l
                box(a,y+sign*w*.427,h,1.2,.72,.17,black)
                for d in (-1,1): tank(a+d*.29,y+sign*w*.427,h,.58,.18,dark)

    def tower(x,w,z,h,tint):
        levels=max(2,int(round(h/2.6)))
        h=2.65
        for i in range(levels):
            span=w*(.76 if i<levels-1 else 1.08)
            width=w*(.8 if i<levels-1 else .61)
            a=z+i*h
            box(x,0,a,width,span,h,tint)
            box(x,0,a+h-.15,width+.55,span+.6,.24,white)
            for k in range(10):
                box(x+width*.50,(k-4.5)*span*.095,a+1.1,.17,span*.074,.94 if i==levels-1 else .54,glass)
            for sign in (-1,1):
                for j in range(5): box(x+width*(j-2)*.162,sign*span*.5,a+1.1,.54,.13,.72,glass)
        roof=z+levels*h
        for y in [-.26*w,.26*w]:
            box(x,y,roof,2.4,1.65,1.22,steel)
            rod((x,y,roof+1.2),(x,y,roof+4.2),.08,black)
        tank(x,0,roof,7,.36,white)
        for i in range(2):
            box(x,0,roof+4+i*2,.27,5-i*2,.25,white)
        tx=x-w*.48
        box(tx,0,roof-4,w*.23,w*.25,5,dark)
        box(tx,0,roof+.35,w*.235,w*.255,1.3,orange)
        for j in [-1,1]:
            tank(tx,j*w*.066,roof+1.4,1.35,.36,black)
        for side in (-1,1):
            box(x,side*w*.415,z+2,4.4,1.2,1.6,orange)

    def crane(x,y,z,d=1,scale=1.):
        tank(x,y,z,10*scale,1.65*scale,steel)
        a=z+10*scale
        tip=(x+17*d*scale,y,a+6*scale)
        box(x,y,a,5*scale,3*scale,2.3*scale,yellow)
        rod((x,y,a),tip,.68*scale,yellow)
        rod((x-1*d*scale,y,a),(x-1*d*scale,y,a+8*scale),.39*scale,yellow)
        rod((x-1*d*scale,y,a+8*scale),tip,.085*scale,black,5)
        rod(tip,(tip[0],y,a),.073*scale,black,5)
        box(tip[0],y,a-1,.39,.52,.92,steel)

    def helicopter(x,y,z,w):
        ring(x,y,z+.06,w*.425,white,.139)
        for s in [-1,1]: box(x,y+s*2.55,z,8,.49,.13,white)
        box(x,y,z,.48,5,.16,white)

    if name=='drone':
        # Long slender fuselage, straight high aspect wings and V-tail.
        rows=[]
        for x,w,h in [(-5.5,.09,1.41),(-3,.32,1.48),(1,.58,1.5),(3.7,.57,1.65),(5,.27,1.7),(5.5,.02,1.65)]:
            rows.append([(x,w*cos(i*pi/9),h+w*sin(i*pi/9)) for i in range(18)])
        loft(rows,'939c9d')
        for k in (-1,1):
            for root,length,z,up,d in [(.45,10,1.66,.27,1.22),(-3.78,2.28,1.55,1.72,.81)]:
                points=[(root-d,0,z),(root+d,0,z),(root+.3*d,k*length,z+up),(root-.5*d,k*length,z+up)]
                if k<0: points.reverse()
                loft([[(a,b,c+h) for a,b,c in points] for h in (0,.125)],'adb2af')
            rod((-.55,0,1.46),(-.55,k*1.38,.29),.094,steel)
            rod((-.55,k*1.38-.12,.29),(-.55,k*1.38+.12,.29),.29,black,14)
            for y in [2.41,3.69]:
                box(.25,k*y,1.24,1.84,.23,.49,grey)
        rod((3.67,0,1.46),(3.84,0,.21),.067,steel)
        rod((3.84,-.11,.21),(3.84,.11,.21),.21,black,14)
        tank(4.2,0,.81,.53,.25,glass)
    elif name=='netpen':
        for r in (13.,14.): ring(0,0,.18,r,'687f76',.28)
        for k in range(20):
            x,y=13.5*cos(pi*k*.1),13.5*sin(pi*k*.1)
            tank(x,y,0,.65,.51,orange,6)
            if k<10: rod((x,y,.24),(-x,-y,.24),.064,dark,4)
        box(-13.5,0,0,1.83,8,.67,'aa9872')
    elif name=='pontoon':
        box(0,0,-.45,11.86,4,1.63,'82785c')
        for i in range(-7,8):
            box(i*.73,0,1.2,.699,3.94,.137,'a69b7f' if i%2 else '938973')
        for d in (-1,1):
            box(0,d*1.98,.74,12,.19,.23,orange)
            for x in (-5,5): tank(x,d*1.75,1.3,.48,.21,black)
    elif name=='surfcrest':
        # Wavelength is one scene unit, then scaled by the game's deep-water dispersion law.
        for i in range(9):
            for k in range(22):
                y=(k-10.5)*.031*(1+i*.28)
                x=-i-y*y*.43+rng.uniform(-.039,.039)
                if rng.uniform(0,1)>(.94-i*.052): continue
                box(x,y,.04,.058*rng.random()+.012,.042*(1+i*.28),.033,rng.choice(['57999b','b0c4bc','7fb1ab','81a9ad']))
    elif name=='missileboat':
        for y in (-3.6,3.6):
            hull(43,4.5,2.65,'4a6d82','5c7d85',y)
            box(-11,y,3.4,9,3.45,2.5,'697782')
            for k in range(4): box(-11,y-1.35+k*.9,5.92,8.47,.6,.085,steel)
        box(0,0,2.44,33,11.4,1.08,'607e87')
        tower(6,7,3.48,5.2,'65848e')
    elif name=='fishing':
        hull(28,7,2.38,'417571',dark)
        tower(4,5,2.34,4.7,white)
        for k in range(-5,6):
            box(-7,k*.29,2.4,8,.28,.64+rng.random()*.44,'668777')
            tank(rng.uniform(-11,-4),-2.44,2.43,rng.uniform(.54,.85),.34,orange)
        for y in (-2.5,2.5): rod((-9,y,2.43),(-12,y,10.),.14,white)
        rod((-12,-2.5,10),(-12,2.5,10),.14,white)
    elif name in ('roro','hospital'):
        hull(181,26,8,white,grey)
        box(-4,0,8,137,23,11.5,white)
        for side in (-1,1):
            box(-4,side*12.,5,133,2.6,1.1,blue)
            for i in range(3):
                for j in range(-16,17):
                    box(-5+j*3.81,side*11.49,10.2+3*i,2.39,.09,1.04,glass)
            for j in range(5): box(j*13-23,side*10.5,19.55,8.23,1.92,.96,orange)
        tower(43,18.9,19.5,5.3,white)
        box(-48,0,19.5,8.7,7.4,7,blue)
        box(-48,0,26.5,8.8,7.48,1.23,dark)
        if name=='roro':
            box(-87,0,2.33,1.44,15.7,13.75,steel)
            for j in range(-3,4):box(-87.8,j*2.4,2.41,.4,.33,13.7,grey)
        else:
            for x in (-24,11):
                box(x,0,19.54,14,4,.17,red)
                box(x,0,19.54,4,14,.18,red)
            for y in (-11.64,11.64):
                box(0,y,13,9,.17,2.8,red)
                box(0,y,10,2.8,.18,9,red)
    elif name in ('barge','cranebarge'):
        hull(80,28,2.1,dark,'6e5b49',flat=True)
        for side in [-1,1]:box(0,side*10,2.15,67,.32,.43,grey)
        if name=='cranebarge':crane(-15,0,2.13,1,2.25)
    elif name=='tug':
        hull(32,11,2.65,black,dark)
        tower(3,8,2.68,6,white)
        for s in (-1,1):
            for k in range(6): tank(-11+k*4.2,s*5.38,1.35,1.21,.94,dark)
    else:
        l,w,h,tx,tint,top={
            'minelayer':(114,15.,5,30,grey,steel),'auxiliary':(118,17.,6.,38,grey,deck),
            'cable':(139,24,7.3,21,blue,grey),'tender':(153,24.,7,34,grey,steel),
            'bulk':(208,32.,10.5,-72,'39414a','744130'),'replenishment':(178,25.,7.7,45,grey,steel),
            'tanker':(181,28,9.35,-57,'623a31','8b4936'),'survey':(77,14.,4.3,12,white,'4e7f6c'),
            'heavylift':(170,40.,5.7,51,blue,'6c6559')
        }[name]
        hull(l,w,h,tint,top)
        tower(tx,min(w*.78,19.),h,min(17.,l*.105),white if tint!=grey else steel)
        for i in (-1,1):
            for j in range(5): box(l*(.387-.025*j),i*(w*.24),h+.08,2.9,.47,.45,dark)
        if name=='bulk':
            for j in range(6):
                x=-45+j*22.8
                box(x,0,h,19.5,24,2.44,dark)
                for i in range(7):box(x+(i-3)*2.68,0,h+2.44,2.5,24,.23,'814e3d')
            for i in range(4): crane(-33.5+i*22.8,0,h,1)
        if name=='tanker':
            for i in range(-6,7):
                y=i*.69
                rod((-44,y,h+1.58),(61,y,h+1.58),.25,steel)
                rod((24,y,h+2.18),(24,12 if i>0 else -12,h+2.18),.27,white)
            for i in range(7):
                box(-38+i*15,0,h,.62,17,1.4,dark)
                for side in (-1,1): tank(-38+i*15,side*8.72,h,1.25,1.42,grey)
            crane(-17,-7,h,1,.66)
        if name=='cable':
            helicopter(49,0,h,18)
            for i in [-34,-9]: tank(i,0,h,2.33,9.5,steel,32); ring(i,0,h+2.32,8.7,yellow,.48)
            rod((-64,-4,h+2),(-64,4,h+2),4.53,yellow,24)
            crane(-23,7,h,1)
        if name=='survey':
            for i in (-1,1): rod((-27,5*i,h),(-33,5*i,h+12),.36,yellow)
            rod((-33,5,h+12),(-33,-5,h+12),.36,yellow)
            crane(-12,3,h,-1,.67)
        if name=='tender':
            for i in (-40,-4): crane(i,3,h,1,1.28)
        if name=='minelayer':
            for i in (-5,-4,-2,-1,1,2,4,5): box(-19,i,h,69,.19,.36,dark)
            crane(9,0,h,1,.67)
        if name in ('auxiliary','replenishment'):
            for x in (-15,16):
                for side in (-1,1):
                    tank(x,side*w*.29,h,16,.8,dark)
                    for j in range(4): rod((x+j*.39,side*w*.29,h+13),(x+j*.39,side*w*.46,h+1),.12,black)
                box(x,0,h+14,1.26,w*.9,1.61,steel)
            if name=='replenishment': helicopter(-63,0,h,21.)
        if name=='heavylift':
            for i in [-1,1]:
                box(-19,i*16,h,109,1.5,1.45,steel)
                for j in [-54,-17,27]: tank(j,i*15.5,h,5,2.61,yellow)
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(vertices,[],faces)
    mesh.update()
    model=bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(model)
    slots={}
    for poly,tint in zip(mesh.polygons,colors):
        if tint not in slots:
            mat=bpy.data.materials.new(tint)
            mat.diffuse_color=(*[(int(tint[i:i+2],16)/255.)**2.2 for i in (0,2,4)],1)
            mat.roughness=.63 if tint!=glass else .2
            mat.metallic=.27 if tint in (steel,grey) else .06
            slots[tint]=len(mesh.materials)
            mesh.materials.append(mat)
        poly.material_index=slots[tint]
    bpy.context.view_layer.update()
    if args.blend:
        args.blend.mkdir(exist_ok=True,parents=True)
        bpy.ops.wm.save_as_mainfile(filepath=str(args.blend.resolve()/(name+'.blend')),compress=True)
    export(MODELS/(name+'.wfr'))

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--blend',type=Path)
    parser.add_argument('names',nargs='*')
    args=parser.parse_args()
    # vessels.mjs now restores the original detailed shipyard designs.
    # Explicit names can still regenerate the alternate Blender studies.
    for name in args.names or ['barge', 'missileboat', 'fishing', 'drone', 'netpen', 'pontoon', 'surfcrest']:
        make(name)
