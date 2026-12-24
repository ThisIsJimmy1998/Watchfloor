"""Two apron landmarks. The cab and service details are interpretations at the original tower locations."""
from math import cos, sin, pi, tau
from pathlib import Path
from random import Random
import sys

here = Path(__file__).resolve().parent
sys.path.insert(0, str(here.parent))
from site_kit import Site


def tower(key, height, sides, concrete, trim, glass):
    rng = Random(height)
    art = Site({
        'render': (concrete, .64, .45, 'concrete'), 'sunshade': (trim, .76, .46, 'paint'),
        'laminated': (glass, .31, .36, 'glass'), 'rubber': ('20272b', .37, .47, 'rubber'),
        'slab': ('878482', .62, .49, 'concrete'), 'soffit': ('504f4b', .59, .44, 'concrete'),
        'handrail': ('b1b5b2', .85, .56, 'steel'), 'frame': ('44515a', .76, .53, 'steel'),
        'hatch': ('748085', .81, .49, 'alloy'), 'warning': ('b84736', .74, .56, 'paint'),
        'beacon': ('ff3923', .71, .76, 'light')
    })
    box, rod = art.box, art.beam
    north = key == 'jianqiao'
    step = tau / sides

    def point(i, r, y):
        theta = (i-.5)*step
        return (sin(theta)*r, y, cos(theta)*r)

    def skirt(label, material, y, top, r, outer=None, capped=False):
        if outer is None:
            outer = r
        for i in range(sides):
            art.mesh(label, material, [point(i,r,y),point(i+1,r,y),point(i+1,outer,top),point(i,outer,top)],
                     [(0,1,2,3)], rng.uniform(.93, 1.06))
        if capped:
            art.mesh(label+' roof', material, [point(i,outer,top) for i in range(sides)], [tuple(range(sides))])
            art.mesh(label+' underside', 'soffit', [point(i,r,y) for i in range(sides)], [tuple(reversed(range(sides)))])

    # Tall access core. Horizontal louvres on the southern tower and
    # continuous stair windows on the northern one break up the concrete.
    radius = 3.58 if north else 3.38
    flat = radius*cos(pi/sides)
    skirt('Splash course','soffit',0,1.32,radius+.12,capped=True)
    skirt('Stairwell','render',1.28,height-6,radius)
    for i in range(sides):
        a = step*i
        def panel(name, mat, y, r, w, h, d, offset=0, tint=1):
            box(name,mat,(r*sin(a)+offset*cos(a),y,r*cos(a)-offset*sin(a)),(w,h,d),a,tint=tint)
        if i % (2 if north else 3) == 0:
            panel('Shadow reveal','frame',height/2,flat,.98,height-13,.12)
            for j in range(6 if north else 7):
                y = 7.9+j*3.06
                panel('Landing window','laminated',y,flat+.072,.83,2.67,.05,tint=rng.uniform(.63,1.05))
                panel('Head flashing','sunshade',y+1.29,flat+.15,1.14,.14,.38 if north else .69)
                if not north:
                    panel('Storm louvre','handrail',y+.85,flat+.18,1,.09,.32)
        else:
            panel('Pour joint','slab',height/2,flat,.083,height-12,.07)
            if i % 2:
                rod('Rain leader','handrail',point(i,radius+.02,1.4),point(i,radius+.02,height-5.7),.075,8)
    skirt('Splayed transfer','slab',height-6.3,height-4.75,radius,5.23,True)
    skirt('Service walk','render',height-4.76,height-4.45,5.67,capped=True)
    skirt('Drip edge','frame',height-4.47,height-4.38,5.69,capped=True)
    skirt('Operator sill','sunshade',height-4.4,height-3.35,4.12,4.22,True)
    skirt('Rubber gasket','rubber',height-3.37,height-3.23,4.24,capped=True)
    skirt('Raked glazing','laminated',height-3.24,height-.53,4.21,5.05)
    for i in range(sides):
        rod('Mullion','frame',point(i,4.22,height-3.27),point(i,5.06,height-.48),.087,6)
        for t in (i,i+.5):
            rod('Stanchion','handrail',point(t,5.5,height-4.4),point(t,5.5,height-3.35),.045,6)
            for h in (3.38,3.92):
                rod('Gallery rail','handrail',point(t,5.5,height-h),point(t+.5,5.5,height-h),.036,6)
    skirt('Shade underside','soffit',height-.57,height-.43,5.55,capped=True)
    skirt('Eaves','sunshade',height-.44,height-.09,5.64,capped=True)
    skirt('Membrane','slab',height-.1,height,5.51,capped=True)
    box('Roof access','hatch',(-1.3,.54+height,1),(1.6,1.1,1.9),bevel=.065)
    for i in range(5):
        box('Vent grille','frame',(-1.3,height+.24+i*.145,1.97),(1.24,.065,.11))
    for i,(x,z,h) in enumerate([(1.6,-1,5),(-2,-1.5,3.4),(2.3,1.1,1.6)]):
        rod('Mast foot','frame',(x,height,z),(x,height+.36,z),.24,8)
        rod('Mast','handrail',(x,height+.35,z),(x,height+h,z),.066,8)
        if i == 0:
            rod('Beacon plinth','warning',(x,height+h-.67,z),(x,height+h-.28,z),.144)
            rod('Obstruction beacon','beacon',(x,height+h-.28,z),(x,height+h,z),.11)
    art.save(here/(key+'.blend'),here.parent.parent/'frontend'/'src'/('apron-tower-'+key+'.js'))


tower('jianqiao',32,8,'c3bbb1','658285','354957')
tower('lingshui',37,12,'cfcabf','798694','344e51')
