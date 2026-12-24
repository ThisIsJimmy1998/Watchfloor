"""Fittings for the existing island churches, lights and La Union fish landing."""
from math import cos, sin, pi
from pathlib import Path
from random import Random
import sys

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
from site_kit import Site

rng = Random(334)
palette = {
    'coral': ('c9bda4', .56, .38, 'concrete'),
    'lime': ('e3dac3', .52, .35, 'concrete'),
    'basalt': ('675d52', .55, .45, 'brick'),
    'shade': ('28211c', .18, .28, 'wood'),
    'door': ('774231', .31, .43, 'wood'),
    'brass': ('b28c54', .83, .36, 'alloy'),
    'iron': ('443e38', .81, .38, 'steel'),
    'glass': ('365261', .37, .32, 'glass'),
    'oxide': ('a24b35', .67, .46, 'roof'),
    'zinc': ('798888', .83, .45, 'steel'),
    'blue': ('357886', .31, .48, 'paint'),
    'ochre': ('c38e41', .31, .46, 'paint'),
    'foam': ('d4cec1', .28, .35, 'paint'),
}


def save(site, name):
    site.save(HERE / (name + '.blend'), HERE.parents[1] / 'frontend/src' / ('batanes-works-' + name + '.js'))


def arch(site, x, y, z, r, depth, thickness, count, yaw=0):
    for i in range(count):
        # Tapered individual voussoirs, with the keystone proud of the face.
        key = i == count // 2
        points = []
        for d in (-depth/2, depth/2 + .075*key):
            for t, radius in ((.014, r), (.014, r+thickness), (.986, r+thickness), (.986, r)):
                angle = pi*(i+t)/count
                u = radius*cos(angle)
                points.append((x+u*cos(yaw)+d*sin(yaw), y+radius*sin(angle), z-u*sin(yaw)+d*cos(yaw)))
        site.mesh('Arch block', 'lime' if key else 'coral', points,
                  [(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)], rng.uniform(.69,1.08))


def parish():
    site = Site(palette)
    box, beam = site.box, site.beam
    for x in (-5.7, -1.9, 1.9, 5.7):
        arch(site, x, 4.4, -23.05, 1.02, .56, .39, 13)
        beam('Fanlight', 'glass', (x,4.4,-23.33), (x,4.4,-23.04), 1.03, 24)
        for j in range(1,8):
            a = pi*j/8
            beam('Radial grille','iron',(x,4.4,-23),(x+1.04*cos(a),4.4+1.04*sin(a),-23),.036,5)
        box('Recess','shade',(x,2.28,-23.02),(2.15,4.29,.19))
        for j in range(10):
            box('Hardwood','door',(x+(j-4.5)*.2,2.3,-22.91),(.192,4.08,.1),tint=rng.uniform(.65,1.12))
        for s in (-1,1):
            for h in (.67,2.23,3.99):
                box('Strap','iron',(x+.65*s,h,-22.83),(.72,.1,.075))
            beam('Knob','brass',(x+.17*s,1.57,-22.89),(x+.17*s,1.57,-22.69),.081,8)
            for k in range(8):
                box('Jamb','coral',(x+s*1.215,.48+k*.523,-23.06),(.38,.513,.55),
                    tint=rng.uniform(.67,1))
            box('Impost','lime',(x+s*1.215,4.33,-23.03),(.55,.18,.65))
        beam('Oculus','coral',(x,7.21,-23.36),(x,7.21,-22.99),1.11,24)
        beam('Oculus glass','glass',(x,7.21,-23.04),(x,7.21,-22.96),.84,24)
        for k in range(4):
            u,v=.86*cos(k*pi/4),.86*sin(k*pi/4)
            beam('Tracery','lime',(x-u,7.21-v,-22.94),(x+u,7.21+v,-22.94),.061,6)
    for x in (-7.6,-3.8,0,3.8,7.6):
        for y,w,h in ((.73,1.14,1.07),(1.32,.97,.17),(5.92,.94,.17),(8.72,1,.2)):
            box('Pilaster moulding','coral',(x,y,-22.96),(w,h,.89))
    for k in range(4):
        a=k*pi/2
        arch(site,-13+2.48*sin(a),14.65,-30+2.48*cos(a),1.82,1.24,.55,15,a)
    for x,y in ((0,12.25),(-13,21.1)):
        z=-24 if x==0 else -30
        box('Cross','iron',(x,y+1.25,z),(.17,2.96,.17))
        box('Cross arm','iron',(x,y+1.85,z),(1.73,.16,.18))
    save(site,'parish')


def landing():
    site = Site(palette)
    box,beam = site.box,site.beam
    for s in (-1,1):
        box('Foot','basalt',(-7.54,.43,3.1*s),(.47,.54,.48))
        box('Post','zinc',(-7.54,2.45,3.1*s),(.14,4.06,.14))
        beam('Knee brace','iron',(-7.54,3.3,3.1*s),(-7.54,4.39,1.95*s),.073,6)
        beam('Tie','zinc',(-7.54,3.3,3.1*s),(-6.4,4.4,3.1*s),.084,6)
        box('Shutter rail','iron',(-3.93,2.3,2.47*s),(.16,4.19,.13))
    box('Eave','zinc',(-7.61,4.37,0),(.2,.19,6.72))
    for i in range(25):
        box('Roll shutter','zinc',(-3.84,.34+.155*i,0),(.107,.137,4.83),tint=rng.uniform(.53,.84))
    for i in range(18):
        box('Standing seam','oxide' if i==4 else 'zinc',(-5.76,4.56,(i-8.5)*.38),(4.07,.074,.051))
    for k,(x,z,n) in enumerate(((-6.56,2.18,4),(-5.65,2.17,3),(-6.61,-1.99,2))):
        for j in range(n):
            mat=['blue','ochre','foam'][(k+j//2)%3]
            y=.17+j*.43
            box('Fish box',mat,(x,y+.19,z),(.79,.39,1.23),bevel=.034,tint=rng.uniform(.7,1.06))
            box('Lip',mat,(x,y+.401,z),(.84,.058,1.28))
            box('Handhold','shade',(x-.396,y+.27,z),(.028,.074,.32))
        box('Interior','glass',(x,y+.431,z),(.66,.011,1.11))
    save(site,'landing')


def keeper():
    # Local origin is at the shaft's outer radius along the door centreline.
    site = Site(palette)
    box = site.box
    box('Threshold','coral',(0,.83,.82),(2.08,.53,.73),bevel=.025)
    for k in range(5):
        box('Landing step','basalt',(0,.2+.084*k,2.82-.37*k),(2.08,.17+.169*k,.38),bevel=.018)
    for s in (-1,1):
        for j in range(5):
            for k in range(2+j):
                box('Lava stone','basalt',(1.21*s,.337+.225*k,2.82-.37*j),
                    (.33,.222,.366),tint=rng.uniform(.6,1.47))
        box('Door surround','lime',(.91*s,2.16,.17),(.23,2.31,.55))
        site.beam('Bracket','iron',(.91*s,2.57,.45),(.91*s,3.32,.76),.053,6)
    for i in range(9):
        box('Door','door',((i-4)*.162,2.17,.32),(.155,2.19,.096),tint=rng.uniform(.59,1.18))
    for y in (1.29,2.92):
        box('Hinge','iron',(-.37,y,.385),(.74,.088,.047))
    site.beam('Latch','brass',(.51,1.83,.36),(.51,1.83,.52),.073,8)
    save(site,'keeper')


parish()
landing()
keeper()
