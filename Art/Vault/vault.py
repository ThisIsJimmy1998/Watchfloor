"""Run python Art/Vault/vault.py with bpy. Maintenance hangars face Blender -Y."""
from pathlib import Path
from math import pi, sin, cos, sqrt
import sys
import bpy

ART = Path(__file__).resolve().parents[1]
sys.path[:0] = [str(ART),str(ART/'Yulin'),str(ART/'Shelters')]
import export
import amphib as yard
from amphib import X,Y,Z,SIDES,patch,block,flush,post,tube,rng,rect
from shelters import PALETTE, face

yard.PAINT = dict(PALETTE,render='a9a59a',concrete='9a9b97')
TONES = dict(export.SHELTER,concrete=(.16,.56))


def barrel():
    def at(x,k,lift=0):
        t = k*pi/32
        return x,(25.4+lift)*cos(t),17+(7+lift)*sin(t)

    # Zinc sheets with individual sun fading and a rolled standing seam.
    for j in range(48):
        a,b = [-31.4+i*62.8/48 for i in (j,j+1)]
        fade = rng.uniform(.87,1.06)
        for k in range(32):
            tone = fade*rng.uniform(.94,1.04)*(.79 if k<3 or k>28 else 1)
            patch([at(a,k),at(b,k),at(b,k+1),at(a,k+1)],'roofGrey',Z,tone)
            patch([at(a,k,.019),at(a+.072,k,.019),at(a+.072,k+1,.019),at(a,k+1,.019)],
                  'roofGrey',Z,.56)
    for k in range(32):
        patch([at(-31,k,-.18),at(31,k,-.18),at(31,k+1,-.18),at(-31,k+1,-.18)],
              'roofDark',-Z,.32)
    for x in [-31.19,-23,-15,-7,1,9,17,25,31.19]:
        a,b = x-.17,x+.17
        for k in range(32):
            patch([at(a,k,.105),at(b,k,.105),at(b,k+1,.105),at(a,k+1,.105)],
                  'roofGrey',Z,.85)
            for u,s in [(a,-1),(b,1)]:
                patch([at(u,k),at(u,k+1),at(u,k+1,.105),at(u,k,.105)],'steel',X*s,.74)
    for s in SIDES:
        for k in range(32):
            patch([(31*s,0,17),at(31*s,k),at(31*s,k+1)],'roofGrey',X*s,.83)
        for i in range(-23,24):
            h = 7*sqrt(1-(i/25.4)**2)
            block(31.035*s,i,17,.085,.063,h-.06,'steel',.89)
    flush("01 Rolled metal barrel and reinforced arches")


def shell():
    block(0,24.79,0,62,.42,17,'render')
    block(0,-24.79,13.26,62,.42,3.74,'render')
    for s in SIDES:
        block(30.79*s,0,0,.42,49.16,17,'render')
        block(s*30,-24.79,0,2,.42,13.26,'render')
        block(31.03*s,0,0,.18,49.98,.58,'render',.56)
        block(31.08*s,0,16.63,.28,50.4,.36,'steel')
        for j in range(11):
            block(31.04*s,j*4.95-24.75,.58,.14,.22,16.05,'render',.79)
        for j in range(-4,5):
            y = 4.95*j+2.42
            block(s*31.045,y,12.3,.116,3.45,1.81,'dark')
            for i in range(7):
                block(s*31.115,y,12.36+.243*i,.164,3.34,.094,'steel',.84)
        # Rain leaders continue from the box gutter to protected shoes.
        block(0,25.23*s,16.6,62.77,.56,.41,'steel')
        block(0,25.49*s,16.88,62.78,.13,.14,'galv')
        for x in ([-30.64,30.64] if s<0 else [-30.64,-15,0,15,30.64]):
            y = 25.14*s if s>0 else 24.85*s
            if s<0:
                x = 31.29*(1 if x>0 else -1)
            post(x,y,.06,.132,16.65,'steel')
            for z in (.48,4,8,12,16.44):
                post(x,y,z,.167,.118,'galv')
            post(x,y,.024,.182,1.31,'roofDark')
        for j in range(-4,5):
            x = 62*j/9
            y = 25*s
            block(x,y+s*.063,13.68,5.22,.144,2.08,'dark')
            for i in range(4):
                u = x+(i-1.5)*1.265
                face(u,y+s*.141,13.79,1.182,1.846,'glass',rng.uniform(.82,1.31)) if s<0 else patch(
                    [(u+dx,y+.141,h) for dx,h in [(-.591,13.79),(.591,13.79),(.591,15.636),(-.591,15.636)]],
                    'glass',Y,rng.uniform(.82,1.31))
            block(x,y+s*.155,14.98,5.17,.052,.069,'steel')
            block(x,y+s*.119,13.61,5.35,.357,.106,'galv')
            block(x-3.11,y+s*.07,13.29,.17,.16,3.31,'steel')
            if s>0:
                block(x-3.11,25.05,.51,.17,.15,12.75,'render',.82)
                for n in range(10):
                    u = x+rng.uniform(-2.56,2.56)
                    patch([(u,25.018,13.62),(u+.096,25.018,13.62),(u,25.018,rng.uniform(10,13))],
                          'render',Y,.77)
    flush("02 Concrete envelope, ventilation grilles and storm drains")


def annex():
    block(-36,0,0,10,40,6.12,'render')
    block(-36,0,6.12,9,39,.035,'roofFlat')
    for j in range(-9,10):
        rect(-36,j*2,6.167,8.98,.067,'roofFlat',.64)
    for s in SIDES:
        block(-36,19.89*s,6.12,10,.22,.21,'render')
        block(-36,20.05*s,0,10,.12,.51,'render',.68)
        block(-36,20.064*s,.12,3.1,.15,3.49,'door')
        block(-36,20.37*s,3.61,3.8,.91,.17,'steel')
        for j in range(12):
            block(-36,20.148*s,.32+.25*j,2.99,.038,.05,'roofDark')
    block(-40.88,0,6.12,.24,39.95,.21,'render')
    block(-41.05,0,0,.11,40,.46,'render',.58)
    for j in range(8):
        y = j*5-17.5
        block(-41.034,y,2.58,.119,3.72,1.84,'dark')
        for k in (-1,0,1):
            block(-41.09,y+k*1.18,2.67,.04,1.092,1.66,'glass',rng.uniform(.78,1.23))
        block(-41.18,y,2.48,.38,3.83,.12,'galv')
        block(-41.09,y+2.27,.46,.19,.25,5.66,'render',.88)
    flush("03 West lean-to and roller shutters")


def leaves(opened):
    block(0,-25.3,13.26,76,.5,.5,'steel')
    block(0,-25.6,13.68,76,1.26,.16,'galv')
    block(0,-26.17,13.28,76,.118,.44,'roofDark')
    for s in SIDES:
        block(s*29.13,-25.041,0,.24,.093,13.25,'dark')
        for z in (.55,1.19,1.83):
            block(s*29.13,-25.109,z,.235,.056,.26,'plant')
        for j in range(3):
            tube((s*(30+j*.26),-25,15.54+j*.35),(s*(33+j*2.2),-25.42,13.81),.114,'steel',4)
    for i in range(4):
        x = 14.5*(i-1.5)+(7.1775 if i>=2 else -7.1775)*opened
        y = -25.45-.35*(i%2)
        block(x,y+.15,.043,14.5,.3,13.207,'door',.77)
        block(x,y-.048,.11,14.42,.11,.67,'roofDark')
        for k in range(-2,3):
            u = x+k*2.9
            tint = rng.uniform(.89,1.14)
            face(u,y-.02,.79,2.87,12.22,'door',tint)
            for j in range(-4,5):
                face(u+j*.296,y-.035,.79,.055,12.15,'door',tint*.66)
            block(u-1.324,y-.076,.37,.177,.124,12.8,'galv',.92)
            block(u,y-.064,9.62,2.31,.093,1.72,'dark')
            for s in SIDES:
                face(u+s*.536,y-.124,9.704,.986,1.53,'glass',rng.uniform(.81,1.29))
            for n in range(13):
                v = u+rng.uniform(-1.22,1.22)
                patch([(v,y-.042,.78),(v+.074,y-.042,.78),(v,y-.042,rng.uniform(.92,1.65))],
                      'door',-Y,rng.uniform(.49,.83))
            block(u,y-.104,.24,.62,.08,.31,'dark')
            for s in SIDES:
                face(u+s*.201,y-.152,.34,.091,.091,'steel')
        for h in (.819,4.82,9.53,11.32,12.97):
            block(x,y-.139,h,14.43,.092,.092,'steel',1.22)
        for s in SIDES:
            block(x+7.13*s,y-.072,.12,.16,.16,13.08,'steel')
            block(x+6.91*s,y-.12,1.09,.105,.131,.78,'dark')
    for y in (-25.3,-25.65):
        block(0,y,.062,76,.17,.052,'steel',.68)
    flush("04 Four tracked doors, upper runner and apron rails")


def interior():
    block(0,0,0,61.4,49.93,.113,'concrete',.23)
    block(0,24.53,.12,61.38,.11,16.87,'void')
    for s in SIDES:
        block(30.51*s,0,.12,.11,49.15,16.87,'void')
        block(30.38*s,0,.12,.14,49.14,1.44,'render',.17)
        block(30.38*s,0,1.56,.15,49.14,.21,'plant',.26)
    for x in range(-30,31,6):
        rect(x,0,.122,.041,49.92,'dark')
    for y in range(-24,25,6):
        rect(0,y,.123,60,.047,'dark')
    for x in (-23,-15,-7,1,9,17,25):
        block(x,0,16.19,.24,49.12,.33,'steel',.29)
        for s in SIDES:
            block(x,24.25*s,.12,.37,.42,16.14,'steel',.29)
        for j in range(20):
            y = (j-10)*2.41
            def upper(v):
                return 16.58+7*sqrt(1-(v/25.4)**2)
            a,b = (y,y+2.41) if j%2 else (y+2.41,y)
            tube((x,a,16.43),(x,b,upper(b)),.14,'steel',4,tint=.24)
            tube((x,a,upper(a)),(x,b,upper(b)),.18,'steel',4,tint=.31)
    flush("05 Interior slab, lower chords and Warren roof trusses")


def build(opened):
    name = 'vault_open' if opened else 'vault_closed'
    yard.start()
    rng.seed(5179)
    barrel()
    shell()
    annex()
    leaves(opened)
    interior()
    for obj in bpy.context.scene.objects:
        assert not obj.data.validate()
    source = 'Vault/'+name+'.blend'
    bpy.ops.wm.save_as_mainfile(filepath=str(ART/source),compress=True)
    export.ASSETS[name] = (source,TONES,((-41.37,0,-25.555),(38,24.105,26.23)))
    blob = export.encode(name)
    export.validate(name,blob)
    nv = export.HEADER.unpack_from(blob)[1]
    verts = list(export.VERTEX.iter_unpack(blob[12:12+nv*24]))
    assert nv<=48500 and all(x*x+y*y+z*z<53*53 for x,y,z,*_ in verts)
    export.OUTPUT.mkdir(parents=True,exist_ok=True)
    path = export.OUTPUT/(name+'.wfr')
    path.write_bytes(blob)
    assert path.read_bytes()==blob


if __name__ == '__main__':
    build(True)
    build(False)
