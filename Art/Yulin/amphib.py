"""Yulin east pier • Type 075 • build with python amphib.py using bpy 5.
Blender X forward, Y port, Z up. Waterline pivot amidships. 1 unit = 1 m.
The original lhd variant has empty landing spots and a tender with two tugs.
"""
from math import cos,sin,pi,tau,exp,sqrt
from pathlib import Path
from random import Random
import bpy
from mathutils import Vector as V

OUT=Path(__file__).resolve().with_name('Amphib.blend')
X,Y,Z=V((1,0,0)),V((0,1,0)),V((0,0,1))
SIDES=(-1,1)
PAINT=dict(side='a0afbb',low='889ba7',deck='596671',house='b2bfc9',roof='74818b',
           flight='444e57',boot='212b32',anti='8d4539',dark='2a2e32',glass='182b38',
           panel='81909a',dome='dcdfdd',stack='868e95',rust='896c59',stain='82919a',
           inner='7d868d',bulkhead='8a949c')
WHITE='e4e6e2'
RED='b53a2e'
GOLD='c9a437'
rng=Random(481)

def rgb(code):
    return tuple(c/3294.6 if c<11 else ((c/255+.055)/1.055)**2.4 for c in bytes.fromhex(code))

def start():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version=0
    for key,code in PAINT.items():
        m=bpy.data.materials.new(key)
        m.diffuse_color=(*rgb(code),1)
        m.roughness=dict(glass=.121,flight=.815,dome=.347,stack=.484).get(key,.618)
        m.metallic=.036 if key in ('flight','dome','glass') else .183
        m.use_nodes=True
        b=m.node_tree.nodes.get('Principled BSDF')
        b.inputs['Roughness'].default_value=m.roughness
        b.inputs['Metallic'].default_value=m.metallic
        layer=m.node_tree.nodes.new('ShaderNodeVertexColor')
        layer.layer_name='Color'
        layer.location=(-415,181)
        m.node_tree.links.new(layer.outputs['Color'],b.inputs['Base Color'])

verts=[]
faces=[]
data=[]

def patch(points,paint,normal=None,tint=None,smooth=False):
    p=[V(t) for t in points]
    if normal is not None and (p[1]-p[0]).cross(p[2]-p[0]).dot(normal)<0:
        p.reverse()
    i=len(verts)
    verts.extend(p)
    faces.append(tuple(range(i,i+len(p))))
    data.append((paint,tint,smooth))

def flush(name):
    """Keep hard edges, per-material sensor classes and baked corner pigments."""
    me=bpy.data.meshes.new(name)
    me.from_pydata(verts,[],faces)
    lookup={}
    for pid,(mat,color,smooth) in enumerate(data):
        if mat not in lookup:
            lookup[mat]=len(me.materials)
            me.materials.append(bpy.data.materials[mat])
        me.polygons[pid].material_index=lookup[mat]
        me.polygons[pid].use_smooth=smooth
    me.update()
    attr=me.color_attributes.new(name='Color',type='FLOAT_COLOR',domain='CORNER')
    for f,(mat,tint,_) in zip(me.polygons,data):
        base=rgb(tint if isinstance(tint,str) else PAINT[mat])
        factor=tint if isinstance(tint,float) else 1
        for i in f.loop_indices:
            x,y,z=verts[me.loops[i].vertex_index]
            grain=.024*sin(4.39*x+11.2*y+z)+.038*sin(1.432*x-3.2*z)
            ao=1.
            if mat=='flight':
                dx=max(0,x-48,-16-x)
                dy=max(0,abs(y+12.9)-4.4)
                ao-=.32*exp(-.105*(dx*dx+dy*dy))
                r=sqrt((y-7)**2+((x+109)%34-17)**2)
                if -104<x<91:
                    ao-=.19*exp(-((r-3)/1.913)**2)
            if mat in ('side','low','stain'):
                ao-=.18*exp(-((z-1.24)/1.2)**2)+.13*exp(-((z-14.12)/.82)**2)
            if mat in ('house','bulkhead','stack'):
                ao-=.14*exp(-((z-15)/1.221)**2)
            attr.data[i].color=(*(min(1.,v*factor*ao*(1+grain)) for v in base),1.)
    bpy.context.scene.collection.objects.link(bpy.data.objects.new(name,me))
    verts.clear()
    faces.clear()
    data.clear()


def solid(bottom,top,paint,tint=None,roof=None):
    mid=sum(bottom+top,V())/(2*len(bottom))
    for i,p in enumerate(bottom):
        j=(i+1)%len(bottom)
        pts=[p,bottom[j],top[j],top[i]]
        patch(pts,paint,sum(pts,V())/4-mid,tint)
    patch(bottom,paint,bottom[0]-mid,tint)
    patch(top,roof or paint,top[0]-mid,tint if not roof else None)

def rect(x,y,z,l,w,paint='flight',tint=None):
    patch([(x+i*l*.5,y+j*w*.5,z) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]],paint,Z,tint)

def block(x,y,z,l,w,h,paint='house',tint=None,roof=None):
    lower=[V((x+i*l*.5,y+j*w*.5,z)) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]]
    solid(lower,[p+Z*h for p in lower],paint,tint,roof)

def bevel(x,y,z,l,w,cut):
    r,b=l*.5,w*.5
    return [V((x+i,y+j,z)) for i,j in [(-r,-b+cut),(-r+cut,-b),(r-cut,-b),(r,-b+cut),
                                      (r,b-cut),(r-cut,b),(-r+cut,b),(-r,b-cut)]]

def tier(x,y,z,l,w,h,paint='house',cut=.57,taper=.38,rake=0.,roof='roof'):
    lower=bevel(x,y,z,l,w,cut)
    top=bevel(x+rake,y,z+h,l-2*taper,w-2*taper,cut)
    solid(lower,top,paint,roof=roof)
    return lower,top

def tube(a,b,r,paint='house',n=6,r2=None,tint=None):
    a,b=V(a),V(b)
    d=(b-a).normalized()
    u=d.orthogonal().normalized()
    v=d.cross(u)
    ring=[u*cos(tau*i/n)+v*sin(tau*i/n) for i in range(n)]
    solid([a+p*r for p in ring],[b+p*(r2 or r) for p in ring],paint,tint)

def post(x,y,z,r,h,paint='house',n=8,r2=None,tint=None):
    tube((x,y,z),(x,y,z+h),r,paint,n,r2,tint)

def dome(x,y,z,r):
    post(x,y,z,r*.62,.34,'panel',12)
    for j in range(5):
        t=j*pi/10
        t1=(j+1)*pi/10
        post(x,y,z+.34+r*sin(t),r*cos(t),r*(sin(t1)-sin(t)),'dome',16,max(.069,r*cos(t1)))

def rail(a,b,h=.95,n=5):
    a,b=V(a),V(b)
    for k in range(n+1):
        c=a.lerp(b,k/n)
        tube(c,c+Z*h,.043,'house',4)
    for f in (.48,1):
        tube(a+Z*h*f,b+Z*h*f,.046,'house',5)


def width(x):
    bow=max(0,(x-71.1)/47.4)
    stern=max(0,(-x-106.65)/11.85)
    return max(.12,18*max(0,1-bow**2)**.72*(1-.04*stern**2))

def shell(x,z,s):
    b=width(x)
    bow=max(0,(x-71.1)/47.4)
    stern=max(0,(-x-106.65)/11.85)
    base=b*.9*(1-.58*bow**1.1)*(1-.04*stern)
    return V((x-7*bow**2*(1-z/15),s*(base+(b-base)*max(0,z/15)**2.2),z))

def hull():
    openings=[(-90,-76,8.6,12.4),(-44,-32,8.6,12.4),(38,50,8.6,12.4),
              (-67,-61,6.5,9.4),(27,33,6.5,9.4),(60,64,9,12)]
    xs=sorted(set([-118.5,-117,-115,-112,-109,71.1]+list(range(-106,72,4))+
                  [round(118.5-47.4*(j/30)**1.52,4) for j in range(31)]+
                  [k for a,b,c,d in openings for k in (a,b)]))
    zs=[-1.6,.28,.8,1.5,3.7,6.5,8.6,9,9.4,12,12.4,13.71,14.19,14.71,15]
    for s in SIDES:
        for u,v in zip(xs,xs[1:]):
            for a,b in zip(zs,zs[1:]):
                if any(i<=u and v<=j and k<=a and b<=l for i,j,k,l in openings):
                    continue
                mat='anti' if b<.5 else 'boot' if b<=.8 else 'low' if b<4 or b==14.19 else 'side'
                patch([shell(x,z,s) for x,z in [(u,a),(v,a),(v,b),(u,b)]],mat,Y*s)
        for x0,x1,z0,z1 in openings:
            x=(x0+x1)*.5
            w=x1-x0
            outer=[shell(t,h,s) for t,h in [(x0,z0),(x1,z0),(x1,z1),(x0,z1)]]
            inner=[p-Y*s*3 for p in outer]
            patch(inner,'dark',Y*s)
            for i in range(4):
                patch([outer[i-1],outer[i],inner[i],inner[i-1]],'inner',sum(outer,V())/4-outer[i])
            if z0==6.5:
                block(x,16.35*s,6.334,6.18,3.37,.166,'panel')
                for xx in (x-2.4,x+2.4):
                    rail((xx,15*s,6.5),(xx,17.97*s,6.5),.91,2)
                block(x,14.1*s,6.5,1.2,.09,2.15,'bulkhead')
            if w>=12:
                # Launch cradles, boats and paired hoist legs recessed into the shell.
                tier(x,s*15.67,9.1,w*.69,1.93,1.02,'low',.422,-.138,0,'deck')
                tier(x+.83,s*15.67,10.12,w*.284,1.47,1.37,'house',.209,.167)
                block(x+.83,s*16.394,10.781,w*.232,.043,.439,'glass')
                for dx in [-.249,.249]:
                    tube((x+dx*w,14.95*s,8.65),(x+dx*w,16.56*s,12.02),.109,'house')
                    tube((x+dx*w,16.56*s,12.02),(x+dx*w,16.56*s,10.02),.038,'dark')
            for off in [0,.23]:
                block(x,s*17.5,z1+off,w+.38,.17,.083,'panel')
        for x in range(-113,70,5):
            p=shell(x,13.42,s)
            block(x,p.y,13.37,2.8,.123,.17,'low')
            for k in (-.97,0,.97):
                block(x+k,p.y+.08*s,13.37,.51,.111,.157,'dark')
        for x in [-106,-93,-64,-51,-19,7,25,56,73,87,97]:
            p=shell(x,10.93,s)
            for k in [-.58,0,.74]:
                q=shell(x+k*.6,5.08+rng.random()*2,s)
                patch([shell(u,z,s)+Y*.037*s for u,z in
                       [(x+k-.28,10.93),(x+k+.22,10.93),(x+k+.036,q.z),(x+k-.056,q.z)]],
                      'stain' if x!=97 else 'rust',s*Y)
            if x==97:
                tube(p-Y*s*.48,p+Y*s*.31,1.08,'dark',12)
                tube(p+Y*s*.31,p+Y*s*.61,.476,'panel',10)
        for x in (-107,-72,-49,-24,12,53,67):
            for dx in (-.5,.5):
                post(x+dx,s*17.47,15,.167,.428,'dark')
                post(x+dx,s*17.47,15.428,.248,.092,'low')
    for x,s in [(-118.5,-1),(118.5,1)]:
        for a,b in zip(zs,zs[1:]):
            patch([shell(x,a,-1),shell(x,a,1),shell(x,b,1),shell(x,b,-1)],
                  'side' if b>.8 else 'boot',X*s)
    for x0,x1 in zip(xs,xs[1:]):
        patch([shell(x0,-1.6,-1),shell(x0,-1.6,1),shell(x1,-1.6,1),shell(x1,-1.6,-1)],'anti',-Z)
    flush('01  •  Hull and recessed boat bays')
    # Broad well-dock gate with vertical seam, two horizontal beams and a threshold.
    block(-118.58,0,1.4,.167,23,8.6,'dark')
    for j in range(12):
        y=-10.55+j*1.919
        block(-118.691,y,1.59,.073,1.76,8.21,'inner',.639)
    for z in (1.47,4.2,7,9.86):
        block(-118.752,0,z,.136,23.47,.224,'panel')
    for y in [-11.5,0,11.5]:
        block(-118.761,y,1.4,.134,.258,8.6,'bulkhead')
    block(-117.9,0,.9,2,26,.4,'house')
    for s in SIDES:
        for j in range(3):
            block(-118.593,s*(12.46+j),9.67,.217,.65,1.26,'dark')
        block(-118.584,s*10.091,12.384,.17,8.09,.674,'low')
        for j in range(5):
            block(-118.696,s*(7.024+1.52*j),12.45,.115,.896,.511,'glass')
    flush('02  •  Well dock and stern')


def deck():
    xs=[-118.5,-116,-113,-110,-107]+list(range(-105,73,3))+[71.1+47.4*(1-(j/32)**1.52) for j in reversed(range(32))]
    for x0,x1 in zip(xs,xs[1:]):
        for i in range(18):
            q=i/9-1
            patch([(x,width(x)*v,15) for x,v in [(x0,q),(x1,q),(x1,q+1/9),(x0,q+1/9)]],
                  'flight',Z,rng.uniform(.917,1.081))
        for s in SIDES:
            if -117<=x0 and x1<=112.51:
                patch([(x,(width(x)-v)*s,15.063) for x,v in [(x0,.904),(x1,.904),
                      (x1,1.303),(x0,1.303)]],'flight',Z,WHITE)
    for j in range(27):
        x=-112+j*7.5
        rect(x,0,15.022,.087,32,tint=.711)
        for y in [13.7,.7,-7.5]:
            rect(x+3.5,y,15.014,6.94,2.56,tint=rng.uniform(.918,1.112))
        for y in range(-15,16,3):
            for dx in [1.83,5.61]:
                rect(x+dx,y,15.031,.22,.22,tint=.386)
    rect(-116.9,0,15.065,.4,32.6,tint=WHITE)
    rect(-9,7,15.051,204,.5,tint=WHITE)
    for x in range(-92,79,34):
        for i in range(64):
            patch([(x+r*cos(k*tau/64),7+r*sin(k*tau/64),15.087)
                   for r,k in [(7.1,i),(7.6,i),(7.6,i+1),(7.1,i+1)]],
                  'flight',Z,WHITE if i%6 else 'cfd3d1')
        rect(x,7,15.081,.5,11.4,tint=WHITE)
        rect(x,7,15.042,3.2,3.2,tint=.83)
        for j in range(17):
            y=rng.choice([-1,1])*rng.uniform(.904,3.124)+7
            rect(x+rng.uniform(-3.3,3.3),y,15.046+j*.0002,rng.uniform(.9,3.6),.11,tint=rng.uniform(.58,.97))
    for j in range(40):
        rect(-66+j*3.4,-6.6,15.061,2,.35,tint=WHITE if j%2 else RED)
    rect(-60,-1.5,15.063,80,.301,tint=GOLD)
    for x,y,l,w in [(66,-9.5,16,12),(-109.5,-6,17,13)]:
        rect(x,y,15.071,l,w,tint=.742)
        for i in range(-3,4):
            rect(x+i*l/8,y,15.081,.056,w,tint=.529)
        for s in SIDES:
            rect(x,y+s*w/2,15.088,l,.35,tint=GOLD)
            rect(x+s*l/2,y,15.09,.35,w,tint=GOLD)
            for j in range(7):
                rect(x+(j-3)*l/8,y+s*(w/2-.71),15.095,.486,.259,tint=.391)
    flush('03  •  Six landing spots, lifts and flight deck')


def windows(lower,upper,base,top):
    for i,p in enumerate(lower):
        j=(i+1)%8
        d=(lower[j]-p).cross(Z).normalized()
        n=max(1,round((p-lower[j]).length/1.284))
        def point(t,h):
            return lower[i].lerp(lower[j],t).lerp(upper[i].lerp(upper[j],t),h)+d*.04
        for k in range(n):
            patch([point((k+t)/n,h) for t,h in [(.075,base),(.92,base),(.92,top),(.075,top)]],
                  'glass',d)
        tube(point(0,top+.026),point(1,top+.026),.074,'roof',4)


def island():
    y=-12.9
    tier(16,y,15,64,8.8,6,cut=.84,taper=.2,rake=-.2)
    tier(16,y,21,56,8.2,5,cut=.831,taper=.32,rake=-.49)
    for x,l,h in [(32,20,3.6),(-5.5,11,3.2)]:
        lo,hi=tier(x,y,26,l,8.46,h,cut=1.064,taper=.24,rake=-.309)
        windows(lo,hi,.394,.769)
        tier(x-.309,y,26+h-.068,l-.08,8.426,.169,'panel',.876,.061)
        for s in SIDES:
            block(x,y+4.37*s,26,l-1.79,.893,.233,'roof')
            rail((x-l*.5+1,y+s*4.76,26.233),(x+l*.5-1,y+s*4.76,26.233),.93,int(l/2))
    for s in SIDES:
        for x in range(-12,47,3):
            p=y+4.359*s
            if x in (-12,3,15,36,42):
                block(x,p,15.17,1.379,.183,2.281,'bulkhead')
                block(x,p+.112*s,16.482,.653,.035,.453,'glass')
                block(x+.468,p+.153*s,16.04,.23,.064,.046,'dark')
            else:
                block(x,p,16.337,2.311,.127,1.403,'panel')
                for j in range(5):
                    block(x,p+.077*s,16.424+j*.259,2.183,.053,.098,'inner')
            block(x,y+s*4.291,18.516,.102,.117,1.721,'panel')
        for level,xx,n in [(19,10,11),(22.017,-8,16)]:
            for i in range(n):
                x=xx+2.615*i
                block(x,y+s*(4.32 if level==19 else 4.117),level,1.472,.117,.639,'glass')
        block(19,y+s*4.337,18.03,27,.91,.188,'roof')
        rail((5.6,y+s*4.764,18.211),(32.4,y+s*4.764,18.211),.91,16)
        for i in range(6):
            x=-9.4+1.882*i
            tube((x,y+s*4.023,20.81),(x,y+s*4.691,21.556),.427,'dome',10)
            post(x,y+s*4.55,20.366,.114,.594,'panel')
        for x in (25.646,29.19,37.58,41.3):
            post(x,y+s*3.249,29.68,.056,2.241,'house')
    flush('04  •  Island, bridge and flyco')
    for x,l,h in [(14.5,8,7),(4.5,7,6.4)]:
        tier(x,y,26,l,5.6,h,'stack',.694,.294,-.16*h,'dark')
        tier(x-.16*h,y,26+h-.61,l-.24,5.486,.673,'dark',.563,.041,-.074,'dark')
        for dx in [-1.41,1.41]:
            post(x-.16*h+dx,y,26+h,.987,.436,'stack',16)
            post(x-.16*h+dx,y,26+h+.434,.843,.084,'dark',16)
        for s in SIDES:
            for j in range(6):
                block(x-.496-j*.063,y+s*(2.711-.016*j),28.339+.364*j,l-2.11,.188,.178,'dark')
    tier(31.75,y,29.6,6.5,4.4,9,'house',.641,1,-.089)
    for s in SIDES:
        block(31.679,y+s*1.912,31.891,2.914,.258,2.246,'panel')
        block(31.679,y+s*2.044,32.094,2.614,.128,1.846,'roof')
        for x in (29.354,34.182):
            block(x,y+s*.519,32.367,.552,1.423,1.921,'panel')
        tube((31.8,y,36.12),(31.8,y+s*4,36.12),.154,'house')
        tube((31.8,y+s,34.14),(31.8,y+s*3.31,36.12),.109,'panel')
        post(31.8,y+s*3.89,36.1,.057,2.661)
    block(31.8,y,38.6,1.6,1.6,1.1,'panel')
    post(31.8,y,39.7,.161,5,'house',8,.061)
    for z,w in [(40.23,5.8),(41.89,3.2),(43.16,1.84)]:
        tube((31.8,y-w/2,z),(31.8,y+w/2,z),.071,'house')
    # Braced lattice and service platforms on the after tower.
    def lattice(i,h):
        w=1.289-.081*h
        return V((-5.5+(-1 if i%4<2 else 1)*w,y+(-1 if i%4 in (0,3) else 1)*w,29.2+h))
    for j in range(4):
        tube(lattice(j,0),lattice(j,9),.124)
        for k in [0,2,4,6]:
            tube(lattice(j,k),lattice(j+1,k+2),.073,'panel')
            tube(lattice(j+1,k),lattice(j,k+2),.073,'panel')
    for h in [3,6,9]:
        block(-5.5,y,29.2+h,2.58,5.8 if h!=9 else 3.28,.186,'roof')
    for x,dy,z,r in [(-5.5,0,38.4,1.5),(40,0,29.6,1.3),(19.5,0,26,1),
                     (-9.4,2,29.2,.9),(44,0,25.96,1.1)]:
        dome(x,y+dy,z,r)
    flush('05  •  Uptakes, mast, radomes and aerials')


def equipment():
    for x,y,l,w,h in [(-24,-13.5,6.4,2.8,2),(-33,-14.4,3.2,1.7,1.1),(-37.5,-14.4,3.2,1.7,1.1)]:
        large=l>4
        paint='b5372c' if large else GOLD
        block(x,y,15.26,l,w,h-.26,'house',paint)
        cab=x+2.2 if large else x-.6
        block(cab,y,15+h-.024,l*.286,w*.92,h*.408,'glass')
        block(cab,y,15+h*1.408-.05,l*.318,w*.953,.083,'house',paint)
        for s in SIDES:
            for dx in [-.322,.322]:
                p=V((x+dx*l,y+s*w*.489,15+h*.229))
                tube(p-Y*s*.199,p+Y*s*.111,h*.229,'dark',14)
                tube(p,p+Y*s*.133,h*.134,'panel',12)
            if large:
                for j in range(3):
                    block(x-2.382+j*1.126,y+s*1.404,15.911,1.011,.041,.894,'bulkhead')
                block(x,y+s*1.418,15.642,l,.043,.147,'house',WHITE)
        for dy in [-.21,.21]:
            block(x+l*.501,y+w*dy,15+h*.574,.036,.21,.176,'dome')
    for x,y,d in [(100,-10.5,1),(-113,14,-1)]:
        post(x,y,15,1.717,.82,'roof',16)
        post(x,y,15.82,1.41,.977,'house',16,1.22)
        tier(x,y,16.797,2.644,2.28,2.134,'house',.339,.212)
        tube((x,y,17.644),(x+d*3.197,y,17.913),.248,'dark',10,.166)
        dome(x-.49*d,y,18.931,.663)
    for x,y in [(104,9),(-112,-14.6)]:
        post(x,y,15,.7,1,'house')
        block(x,y,16,2.4,2.8,1.9,'panel')
        for i in range(4):
            for j in range(3):
                p=V((x+1.196,y-.938+i*.637,16.31+.638*j))
                tube(p,p+X*.069,.228,'dark',8)
    flush('06  •  Deck tender, two tractors and corner stations')


def build():
    start()
    hull()
    deck()
    island()
    equipment()
    objects=list(bpy.context.scene.objects)
    bounds=[(min(v[i] for o in objects for v in o.bound_box),
             max(v[i] for o in objects for v in o.bound_box)) for i in range(3)]
    print('Amphib',bounds,sum(len(o.data.loop_triangles) for o in objects),'triangles')
    for o in objects:
        me=o.data
        assert not me.validate() and me.color_attributes['Color'].domain=='CORNER'
        assert min(t.area for t in me.loop_triangles)>1e-8,o.name
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT),compress=True)


if __name__=='__main__':
    build()
