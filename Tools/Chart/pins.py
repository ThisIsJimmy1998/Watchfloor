"""Translate Watchfloor's five original inline path sets to native Core Graphics.

Run from the project root. Source files are read straight from the browser
revision. No SVG, JS or parser ships as part of the native renderer.
"""
from pathlib import Path
from subprocess import check_output
import re

source = check_output(['git','show','98f2c95:frontend/src/tracking-art.js'],text=True)
def path(d):
    tokens = re.findall(r'[MmLlHhVvQqCcZz]|-?(?:\d*\.)?\d+',d)
    i=0
    x=y=x0=y0=0.
    cmd=''
    while i<len(tokens):
        if tokens[i].isalpha():
            cmd=tokens[i]; i+=1
        op=cmd.upper()
        count={'M':2,'L':2,'H':1,'V':1,'Q':4,'C':6,'Z':0}[op]
        values=[float(n) for n in tokens[i:i+count]]
        i+=count
        if op=='Z':
            yield 'CGPathCloseSubpath(P);'
            x,y=x0,y0
            continue
        if op in 'HV':
            if op=='H': x=(x if cmd=='h' else 0.)+values[0]
            else: y=(y if cmd=='v' else 0.)+values[0]
            op='L'
            values=[x,y]
        else:
            if cmd.islower():
                values=[v+(y if j%2 else x) for j,v in enumerate(values)]
            x,y=values[-2:]
        if op=='M':
            x0,y0=x,y
            cmd='l' if cmd=='m' else 'L'
        func={'M':'MoveToPoint','L':'AddLineToPoint','Q':'AddQuadCurveToPoint','C':'AddCurveToPoint'}[op]
        yield 'CGPath'+func+'(P,nullptr,'+','.join(f'{v:g}' for v in values)+');'

lines=['// Generated from Watchfloor 98f2c95 by Tools/Chart/pins.py.','// Units match the original 50 by 50 chart art. The nose points up.']
for model,key in enumerate(('cloud','mist','dusk','graphite','pearl')):
    art=source.split('  '+key+': {',1)[1].split('\n  }',1)[0]
    lines+=['case '+str(model)+': // '+key]
    for kind in ('outline','enamel','trim','prop')[:4 if not model else 3]:
        d=art.split('path d="')[1].split('"')[0] if kind=='prop' else art.split(kind+": '")[1].split("'")[0]
        lines+=['    '+s for s in path(d)]
        lines+=['    Paint('+kind.capitalize()+');']
    if model==0:
        lines+=['    CGPathAddEllipseInRect(P,nullptr,CGRectMake(-1.28,11.82,2.56,2.56));','    Paint(Hub);']
    lines+=['    break;']
Path('Source/Watchfloor/AircraftPaths.inl').write_text('\n'.join(lines)+'\n')
