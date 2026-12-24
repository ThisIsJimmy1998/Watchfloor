"""Western Subic fabrication halls. Metres relative to the quay surface."""
from pathlib import Path
import random
import sys

here = Path(__file__).resolve().parent
sys.path.insert(0, str(here.parent))
from site_kit import Site

palette = {
    'zinc': ('c3c6c4', .83, .46, 'roof'),
    'oxide': ('acafbf', .78, .51, 'roof'),
    'salt': ('d6d4c8', .67, .48, 'paint'),
    'rust': ('95624b', .63, .57, 'steel'),
    'rib': ('798485', .75, .52, 'steel'),
    'storm': ('47565a', .69, .49, 'steel'),
    'vent': ('212d34', .26, .36, 'rubber'),
    'glass': ('526f7b', .28, .34, 'glass'),
    'light': ('ffda96', .39, .7, 'light'),
    'resin': ('e4e4d6', .53, .56, 'fabric'),
    'skirt': ('938f82', .54, .52, 'concrete'),
    'teal': ('3f7779', .68, .55, 'paint'),
    'ochre': ('d39842', .65, .56, 'paint'),
}


def workshop(name, length, width, h, doors, finish):
    rng = random.Random(doors)
    kit = Site(palette)
    box = kit.box
    a, b = length / 2, width / 2
    box('Cladding', 'salt', (0, h/2, 0), (length, h, width))
    box('Plinth', 'skirt', (0, .68, 0), (length+.18, 1.38, width+.18))
    runs = doors * 10
    step = (length+1.2)/runs
    for side in (-1, 1):
        ridge = side*b/2
        # Closed gable beneath the individually replaced roof sheets.
        vertices = [(x,y,z) for x in (-a,a) for y,z in
                    [(h-.08,ridge-b/2),(h+2.28,ridge),(h-.08,ridge+b/2)]]
        kit.mesh('Gable', 'salt', vertices,
                 [(2,1,0),(3,4,5),(1,4,3,0),(2,5,4,1),(0,3,5,2)])
        for slope in (-1, 1):
            def panel(label, mat, x, dx, start, end, lift, tint=1):
                verts = [(x+u*dx, h+2.38-2.3*t+lift, ridge+slope*t*b/2)
                         for u,t in [(0,start),(0,end),(1,end),(1,start)]]
                kit.mesh(label, mat, verts, [(0,1,2,3) if slope>0 else (3,2,1,0)], tint)

            for i in range(runs):
                x = -a-.6+i*step
                mat = 'zinc' if rng.random()<.13 else finish
                panel('Galvanised sheet', mat, x, step-.08, 0, 1, 0, rng.uniform(.82,1.13))
                panel('Fold', 'rib', x+step-.08, .08, 0, 1, 0)
                if i%4 == 2:
                    panel('Skylight frame', 'storm', x+.29, step-.58, .23, .82, .057)
                    panel('Skylight', 'resin', x+.43, step-.86, .25, .8, .099)
                elif rng.random()<.4:
                    panel('Oxidation', 'rust', x+.14, .16, rng.uniform(.32,.88), .98, .045)
        box('Ridge flashing', 'salt', (0,h+2.39,ridge), (length+1.32,.17,.57))
        for i in range(doors):
            x = length*((i+.5)/doors-.5)
            if i == (0 if side<0 else doors-1):
                continue
            box('Ridge ventilator', 'vent', (x,h+2.62,ridge), (16,1.11,2.3))
            box('Rain hood', finish, (x,h+3.25,ridge), (16.6,.24,3.17), bevel=.09)
            for j in range(-3,4):
                box('Louver support', 'rib', (x+2.45*j,h+2.71,ridge), (.16,.87,2.42))
        box('Gutter', 'storm', (0,h,side*(b+.14)), (length+1.31,.36,.47))
        box('Ribbon glazing', 'glass', (0,h-1.47,side*(b+.04)), (length-.41,1.74,.16))
        box('Sill', 'teal', (0,h-2.45,side*(b+.12)), (length-.26,.24,.36))
        for j in range(doors*8+1):
            x = (length-.48)*(j/(doors*8)-.5)
            if j%4:
                box('Mullion', 'zinc', (x,h-1.47,side*(b+.15)), (.105,1.79,.12))
            else:
                box('Stanchion', 'rib', (x,h/2,side*(b+.13)), (.31,h,.41))
                if j%8==0:
                    kit.beam('Drain', 'zinc', (x,.22,side*(b+.42)), (x,h,side*(b+.42)), .13, 6)
        for j in range(11):
            z = (width-.55)*(j/10-.5)
            box('Girt', 'rib', (side*(a+.05),h/2,z), (.28,h,.16))
            if j%5==2 or j%5==3:
                box('Louver', 'vent', (side*(a+.13),h-2.6,z), (.23,2.48,2.83))
                for k in range(4):
                    box('Blade', 'rib', (side*(a+.26),h-3.5+k*.57,z), (.22,.16,2.94))
    box('Valley', 'storm', (0,h+.14,0), (length+1.28,.28,.59))
    for i in range(doors):
        x = length*((i+.5)/doors-.5)
        box('Recess', 'vent', (x,2.81,b+.08), (7.35,5.62,.21))
        opening = 4.03 if i==1 else .08
        box('Roller shutter', 'rib', (x,(opening+5.6)/2,b+.22), (6.96,5.6-opening,.12))
        for k in range(1,12):
            if k*.46>opening:
                box('Slat', 'storm', (x,k*.46,b+.29), (6.94,.061,.08))
        for side in (-1,1):
            box('Jamb', 'teal', (x+side*3.68,2.9,b+.2), (.22,5.8,.43))
            box('Guard', 'ochre', (x+side*3.97,.56,b+.64), (.27,1.12,.29))
            kit.beam('Canopy brace', 'storm', (x+side*4.25,4.6,b), (x+side*4.25,5.89,b+3), .096, 5)
        box('Awning', finish, (x,5.96,b+1.83), (10.25,.21,3.95))
        box('Fascia', 'teal', (x,5.86,b+3.8), (10.31,.36,.17))
        box('Striplight', 'light', (x,5.77,b+1.95), (2.9,.17,.35))
    kit.save(here/(name+'.blend'), here.parents[1]/'frontend'/'src'/('subic-works-'+name+'.js'))


workshop('fabrication', 105, 39, 10, 4, 'oxide')
workshop('stores', 99, 32, 11, 3, 'zinc')
