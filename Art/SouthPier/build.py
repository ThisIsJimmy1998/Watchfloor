"""Build Yulin's southern pier sheds. +X along ridge, doors toward Blender -Y.

Run with Python + bpy. The scene owns the external driveway slabs, lines
and bollards. No quay furniture is baked into the individual structures.
"""
from random import Random
from math import floor
import bpy
from bake import SPECS, HERE, bake, workshop

part, face, box, panel = workshop.part, workshop.face, workshop.box, workshop.panel
sides = (-1,1)


def hash2(a,b):
    """The unsigned 32-bit hash in target-works.js."""
    mask = (1<<32)-1
    x = (((a^0x9e3779b9)*0x85ebca6b)^((b+0x7f4a7c15)*0xc2b2ae35))&mask
    x = ((x^(x>>15))*0x2c1b3c6d)&mask
    x = ((x^(x>>12))*0x297a2d39)&mask
    return (x^(x>>15))/(1<<32)


def salt_roof(seed,l,w,h,paint,rand):
    workshop.roof(l,w,h,paint,rand)
    peak = h+w*.11
    # Trim the shared vent cap to match the original d.shed silhouette.
    for v in bpy.context.collection.objects[-1].data.vertices:
        if v.co.z>peak+.7:
            v.co.z = peak+.7
    span = w/2+.7
    bays = floor(l/3.6+.5)
    pitch = l/bays

    def sheet(x,side,width,y0,y1,offset,mat,shade):
        pts = [(x+dx*width/2,y*side,peak-w*.11*y/span+offset)
               for dx,y in ((-1,y0),(1,y0),(1,y1),(-1,y1))]
        face(pts[::side],mat,shade)

    # Patches from the original seeded replacement coils. Laps below the
    # skylights retain broken traces of rust and a strip of cleaner enamel.
    for i in range(floor(l/14+.5)):
        side = 1 if hash2(seed,i)>.5 else -1
        x = (hash2(seed+7,i)-.5)*(l-8)
        y = w*(.18+.12*hash2(seed+3,i))
        width = 2+4*hash2(seed+9,i)
        sheet(x,side,width,y-.1*w,y+.1*w,.061,paint,1.22 if hash2(seed+5,i)>.45 else .82)
    for s in sides:
        for i in range(bays):
            x = -l/2+(i+.5)*pitch
            lap = span*(.68+rand(-.014,.014))
            sheet(x,s,pitch,.94*span,span,.067,paint,[.93,.93,.61,.68])
            sheet(x,s,pitch,lap,lap+.063,.073,paint,.49)
            sheet(x,s,pitch,lap+.063,lap+.113,.073,paint,1.23)
            for offset in (-.22,.22):
                y = rand(.65,.92)*span
                u = x+offset*pitch+rand(-.16,.16)
                sheet(u,s,rand(.025,.15),y,span,.077,
                      'rust' if rand(0,1)<.15 else paint,[1,.86,.39,.42])
            if i%3!=1:
                for offset in (-.12,.12):
                    sheet(x+offset*pitch,s,.057,.38,lap,.069,paint,.68)
        if s==1:
            continue
        # Ridge flashing pressure seams.
        for j in range(1,int(l*.82/3)):
            x = -.41*l+3*j
            face([(x+dx,y,peak+.162) for dx,y in
                  ((0,-.5),(.063,-.5),(.063,.5),(0,.5))],paint,.46)
    part('Marine exposure • repainted coils and overlapping sheets')


def access(l,w,h,n,rand):
    b = w/2
    for side in sides:
        # Cable tray below the high light strip, broken by rain straps.
        y = side*(b+.087)
        z = h*.8-.38
        box(0,y,z,l-.61,.117,.093,'steel',.7)
        panel(0,y+side*.067,z+.016,l-.63,.025,'galv')
        for j in range(round(l/7)):
            x = ((j+.5)/round(l/7)-.5)*l
            panel(x,y+side*.109,h*.868,.74*l/round(l/7),.063,'galv',.69)
            for t in sides:
                u = x+t*.34*l/round(l/7)
                length = rand(.51,1.66)
                panel(u,side*(b+.013),h*.8-.15-length,rand(.058,.32),length,
                      'render',[1,.88,.54,.56])
                # Ground-level weathering must stop at the bay openings.
                if side==1 or abs((u+l/2)%(l/n)-l/(2*n))>4:
                    panel(u,side*(b+.014),.49,rand(.22,.8),rand(.09,.4),
                          'render',[.48,.5,.81,.95])

    # Board joints in the warm lower render and exposed steel bay reveals.
    for i in range(n):
        center = -l/2+(i+.5)*l/n
        for sign in sides:
            u = center+sign*4.42
            box(u,-b-.055,.48,.16,.18,h*.8-.88,'render',.85)
            panel(u,-b-.159,.52,.115,h*.8-.99,'wall',1.16)
            box(center+sign*3.72,-b-.22,.73,.23,.14,.46,'dark')
            panel(center+sign*3.72,-b-.294,.79,.179,.32,'galv')
            for j in range(6):
                x = center+sign*rand(4.75,l/(2*n)-.82)
                panel(x,-b-.021,.485,rand(.12,.65),rand(.5,1.25),
                      'render',[.64,.67,1.16,1.17])
            for j in range(2):
                x = center+sign*(5.35+j*1.77)
                panel(x,-b-.02,.49,.035,5,'render',.63)
    # Gasketed entry doors and outdoor condenser packs on the inland wall.
    for side in sides:
        x = side*l*.29
        box(x,b+.064,0,1.62,.18,2.74,'dark')
        box(x,b+.184,.049,1.45,.11,2.591,'door')
        panel(x,b+.251,1.49,.95,.75,'glass')
        box(x-.56,b+.29,.97,.224,.127,.053,'galv')
        box(x,b+.387,2.8,2.14,.945,.131,'roofDark')
        box(x,b+.088,2.94,.69,.18,.116,'white')
        x += 2.9*side
        box(x,b+.08,.42,.134,.15,h*.8-.72,'steel')
        box(x,b+.31,2.86,1.58,.62,.98,'galv')
        panel(x,b+.63,2.96,1.32,.78,'dark')
        for j in range(8):
            panel(x,b+.643,3+j*.09,1.32,.039,'steel',1.15)
        for t in sides:
            box(x+t*.51,b+.32,2.75,.089,.66,.11,'roofDark')
        # Small salt bloom under the bracket.
        for j in range(4):
            length = rand(.55,1.77)
            panel(x-.58+j*.38,b+.016,2.75-length,.14,length,'render',[.9,.95,.57,.54])
    part('Clerestory mullions • fixed services and salt runoff')


def build(seed):
    l,w,h,n,opened,paint = SPECS[seed]
    assert opened==tuple(j+1 for j in range(n) if hash2(seed+11,j)>.7)
    workshop.reset()
    rand = Random(seed).uniform
    salt_roof(seed,l,w,h,paint,rand)
    workshop.envelope(l,w,h,n,rand)
    workshop.shutters(l,w,h,n,opened,rand)
    access(l,w,h,n,rand)
    path = HERE/('south_'+str(seed)+'.blend')
    bpy.ops.wm.save_as_mainfile(filepath=str(path),compress=True)
    bake(seed)


if __name__=='__main__':
    for seed in SPECS:
        build(seed)
