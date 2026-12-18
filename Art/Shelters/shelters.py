"""Build both Fiery Cross fighter shelters with bpy. Blender -Y faces the apron.
The row supplies the shared service annex, lamps, door tracks and apron markings.
"""
from pathlib import Path
from math import pi, sin, cos
import sys
import bpy

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT.parent/'Yulin'))
import amphib as yard
from amphib import X, Y, Z, SIDES, block, flush, patch, post, rng

PALETTE = dict(render='b9b5a8', roofGrey='aeb4b9', roofDark='4d555c',
               glass='2d3f4b', door='7b8288', void='16181a', steel='8a9096',
               galv='b9bec2', dark='33373b', white='e7e8e3', plant='e0a21c',
               roofRed='9a5646', rockDark='57544d', stripe='e6c376', roofFlat='8d8a80')


def face(x, y, z, width, height, mat, tint=None):
    a, b = x-width/2, x+width/2
    patch([(a,y,z),(b,y,z),(b,y,z+height),(a,y,z+height)], mat, -Y, tint)


def roof():
    # Half ellipse of the original 26 m vault. Slightly raised folded joints
    # run down the slope, with darker double flanges on the five arch ribs.
    def at(i, y, lift=0):
        t = pi*i/32
        return ((13+lift*.5625)*cos(t), y, 9+(1.8+lift)*sin(t))

    def strip(y, width, lift, mat, tint):
        a, b = y-width/2, y+width/2
        for i in range(32):
            patch([at(i,a,lift), at(i,b,lift), at(i+1,b,lift), at(i+1,a,lift)], mat, Z, tint)
            if lift:
                for j,s in ((a,-1),(b,1)):
                    patch([at(i,j),at(i+1,j),at(i+1,j,lift),at(i,j,lift)], mat, s*Y, tint*.72)

    strip(0,34.8,0,'roofGrey',.97)
    for s in SIDES:
        for i in range(32):
            patch([(0,17.4*s,9),at(i,17.4*s),at(i+1,17.4*s)],'roofGrey',s*Y,.84)
        block(0,s*17.17,8.918,25.98,.46,.085,'steel')
    for j in range(-2,3):
        strip(j*6.12,.28,.16,'steel',.94)
    for j in (-17.32,-15.3,-9.18,-3.06,3.06,9.18,15.3,17.32):
        strip(j,.105,.055,'roofGrey',.75)
    for i in range(1,32):
        # Longitudinal lap seams.
        patch([at(i-.046,-17.4,.015),at(i+.046,-17.4,.015),
               at(i+.046,17.4,.015),at(i-.046,17.4,.015)],'roofGrey',Z,.65)
    flush('01 • Barrel roof and rolled ribs')

    # Ridge extractor with a flashed square curb, inset throat and storm cap.
    block(0,6.8,10.704,1.78,1.021,.142,'roofDark')
    post(0,6.8,10.846,.607,.289,'galv',20)
    post(0,6.8,11.135,.51,.279,'dark',20)
    for i in range(3):
        post(0,6.8,11.15+i*.09,.617,.039,'steel',20,.555)
    post(0,6.8,11.41,.686,.069,'steel',20)
    post(0,6.8,11.479,.686,.071,'galv',20,.142)
    flush('02 • Ridge extractor')


def shell():
    block(0,5.5,0,25.5,23,9,'render')
    block(0,-11.5,8,25.5,11,1,'render')
    block(0,-11.5,0,21.5,11,.3,'rockDark')
    for s in SIDES:
        block(s*11.75,-11.5,0,2,11,8,'render')
        block(s*12.787,0,0,.096,33.982,.88,'render',.58)
        block(s*12.846,0,8.72,.24,34.46,.25,'steel')
        for i in range(8):
            y = -16.72+i*4.78
            block(s*12.761,y,.88,.113,.208,7.84,'render',.79)
            if i in (0,7):
                post(s*12.876,y,.07,.104,8.65,'steel')
                for z in (.77,4.28,8.39):
                    post(s*12.876,y,z,.122,.11,'galv')
        for j in range(5):
            x = s*(1.3+2.49*j)
            block(x,17.036,6.81,1.98,.11,.85,'dark')
            for i in range(5):
                block(x,17.11,6.85+.15*i,1.89,.134,.067,'steel')
    flush('03 • Concrete shell, rear louvres and valley drainage')


def portal():
    block(0,-17.885,7.8,23,1.77,.5,'roofGrey',.8)
    block(0,-18.728,7.842,22.981,.134,.399,'steel')
    face(0,-18.8,7.824,22.94,.079,'roofDark')
    for k in range(-2,3):
        x = k*3.9
        block(x,-17.426,9.21,3.192,.106,.504,'dark')
        for j in range(-1,2):
            face(x+j*1.032,-17.491,9.264,.977,.395,'glass',rng.uniform(.86,1.21))
        block(x,-17.49,9.168,3.278,.228,.064,'galv')
    for s in SIDES:
        x = s*11.49
        block(x,-17.19,0,1.29,.45,8.68,'render',1.11)
        block(s*12.33,-17.08,0,.17,.31,8.95,'steel')
        block(s*10.81,-17.35,0,.16,.68,7.86,'steel')
        block(x,-17.47,0,.78,.16,1.69,'dark')
        for j in range(3):
            block(x,-17.565,.36+j*.43,.76,.07,.22,'plant')
        block(x,-17.49,2.19,.49,.21,.66,'roofRed')
        face(x,-17.601,2.29,.358,.45,'roofRed',1.31)
        face(x,-17.607,2.52,.183,.056,'white')
        block(s*10.49,-17.89,8.58,.79,.92,.28,'dark')
        face(s*10.49,-18.359,8.619,.703,.191,'white')
        # Rain streaks beneath the drip edge.
        for j in range(13):
            u = x+rng.uniform(-.56,.56)
            patch([(u,-17.419,8.66),(u+.051,-17.419,8.66),
                   (u,-17.419,rng.uniform(6,8.1))],'render',-Y,.78)
    flush('04 • Clerestory, door hood, lights and guarded jambs')


def closed():
    block(0,-17.1,0,21.5,.2,8,'door')
    for k in (-1,0,1):
        block(k*5.375,-17.22,0,.18,.06,7.831,'dark')
    for k,mat in enumerate(('steel','roofGrey','steel','roofFlat')):
        x = (k-1.5)*5.375
        block(x,-17.25,.34,5.11,.1,7.53,mat)
        block(x,-17.328,.39,5.106,.06,.52,'roofDark')
        for i in range(-12,13):
            face(x+i*.2,-17.311,.97,.038,6.71,mat,.695)
        for j in range(-2,3):
            block(x+j,-17.32,.97,.075,.089,6.71,'galv')
        block(x,-17.374,5.54,4.71,.09,.67,'dark')
        for j in range(4):
            face(x+(j-1.5)*1.154,-17.423,5.601,1.077,.55,'glass',rng.uniform(.8,1.24))
        for z in (.92,5.47,6.21):
            block(x,-17.368,z,5.106,.15,.057,'galv')
        for j in SIDES:
            block(x+j*2.343,-17.386,1.13,.106,.103,.45,'dark')
            for h in (.48,.783):
                face(x+j*2.33,-17.364,h,.102,.082,'steel')
        for j in range(18):
            u = x+rng.uniform(-2.48,2.48)
            patch([(u,-17.316,.966),(u+.06,-17.316,.966),
                   (u,-17.316,rng.uniform(1.01,1.57))],mat,-Y,.57)
    flush('05 • Four sliding door leaves and kick plates')


def opened():
    block(0,-6.1,.3,21.5,.2,7.7,'void')
    block(0,-11.55,.3,20.91,10.9,.01,'rockDark')
    block(0,-11.55,.31,.25,10.9,.012,'stripe')
    block(0,-6.38,1.36,20.3,.11,.51,'roofDark',.58)
    block(0,-6.68,5.83,19,.41,.14,'steel',.39)
    for s in SIDES:
        block(s*10.64,-11.5,.31,.21,11,7.59,'dark')
        block(s*10.524,-11.49,1.06,.16,10.91,.46,'render',.42)
        block(s*10.453,-11.49,1.38,.08,10.91,.22,'plant',.69)
        for x in (3,7):
            block(s*x,-11.5,7.92,.103,11,.08,'dark')
    for k in range(4):
        y = -16+3.4*k
        tint = .67-.147*k
        block(0,y,7.71,21.3,.26,.29,'steel',tint)
        block(0,y,7.68,21.3,.39,.056,'galv',tint)
        for s in SIDES:
            block(s*10.486,y,.31,.21,.27,7.37,'steel',tint)
            block(s*10.373,y,.31,.063,.37,7.37,'galv',tint)
            block(s*6,y,7.56,1.27,.172,.12,'white',tint)
    flush('05 • Recessed bay, roof purlins and guide stripe')


if __name__ == '__main__':
    yard.PAINT = PALETTE
    for name, build in (('Open',opened),('Closed',closed)):
        yard.start()
        rng.seed(219)
        roof()
        shell()
        portal()
        build()
        for obj in bpy.context.scene.objects:
            assert not obj.data.validate()
        bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/(name+'.blend')), compress=True)
