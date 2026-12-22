"""Fiery Cross. Game coordinates, centre at grade, front +Z."""
from pathlib import Path
from math import tau,sin,cos
from random import Random
import bpy
from bake import palette,bake

sides = (-1,1)


def group(name):
    for key,(pts,faces,colors) in parts.items():
        mesh = bpy.data.meshes.new(name+' '+key)
        mesh.from_pydata(pts,[],faces)
        attr = mesh.color_attributes.new(name='Color',type='FLOAT_COLOR',domain='POINT')
        for v,c in zip(attr.data,colors):
            v.color = c
        if key not in mats:
            m = bpy.data.materials.new(key)
            m.roughness = .23 if key=='glass' else .64 if palette[key][1]>.8 else .88
            m.metallic = .44 if key in ('galv','steel','door') else 0
            m.use_nodes = True
            color = m.node_tree.nodes.new('ShaderNodeVertexColor')
            color.layer_name = 'Color'
            shader = m.node_tree.nodes.get('Principled BSDF')
            shader.inputs['Roughness'].default_value = m.roughness
            shader.inputs['Metallic'].default_value = m.metallic
            m.node_tree.links.new(color.outputs[0],shader.inputs['Base Color'])
            mats[key] = m
        mesh.materials.append(mats[key])
        bpy.context.collection.objects.link(bpy.data.objects.new(mesh.name,mesh))
    parts.clear()


def solid(k,loop,y,h,t=1,slope=0):
    pts,faces,colors = parts.setdefault(k,([],[],[]))
    start,n = len(pts),len(loop)
    rgb = [((v/255+.055)/1.055)**2.4 for v in palette[k][0]]
    for level in (0,1):
        for x,z in loop:
            alt = y+h*level+slope*(z-loop[0][1])
            pts.append((x,-z,alt))
            light = t*r(.9,1.06)*(1 if level else .79)*(.62 if alt<.1 else 1)
            colors.append(tuple(v*light for v in rgb)+(1,))
    faces.append(tuple(range(start,start+n)))
    faces.append(tuple(reversed(range(start+n,start+2*n))))
    for i in range(n):
        a,b = start+i,start+(i+1)%n
        faces.append((a,a+n,b+n,b))


def box(k,x,z,y,w,d,h,t=1,slope=0):
    solid(k,[(x+i*w/2,z+j*d/2) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]],
          y-slope*d/2,h,t,slope)


def pipe(k,x,z,y,radius,h,n=8):
    solid(k,[(x+radius*cos(tau*i/n),z+radius*sin(tau*i/n)) for i in range(n)],y,h)


def window(x,z,s,y,w,h):
    box('dark',x,z,y,w,.097,h)
    box('glass',x,z+s*.044,y+.065,w-.12,.044,h-.13,r(.8,1.64))
    for u in (-.48,0,.48):
        box('galv',x+w*u,z+s*.08,y,.069,.08,h)
    for v in (.03,h*.73,h-.03):
        box('steel',x,z+s*.08,y+v-.03,w,.07,.06)


def drain(x,z,s,h):
    pipe('galv',x,z,.12,.092,h-.12)
    for y in (.34,3.3,h-.28):
        box('steel',x,z-.067*s,y,.234,.25,.067)


def gate(x,z,y,w,s=1):
    box('dark',x,z,y,w+.14,.1,2.29)
    box('door',x,z+s*.06,y+.05,w,.099,2.17)
    box('galv',x+w*.34,z+s*.135,y+.92,.058,.081,.29)
    box('dark',x,z+s*.126,y+.19,w*.74,.04,.46)
    for i in range(5):
        box('steel',x,z+s*.16,y+.23+i*.085,w*.74,.048,.034)


def fire():
    box('wall',0,-7.83,0,33.53,.34,6.5)
    box('wall',0,7.82,4.68,33.53,.36,1.82)
    box('void',0,0,6.39,33.54,15,.1)
    for s in sides:
        box('wall',s*16.88,0,0,.24,15.95,6.5)
        box('render',s*16.92,0,0,.29,16,.53)
        for i in range(19):
            box('render',s*17,i*.83-7.47,.53,.1,.06,5.97)
        # Alternating rectangular gable courses concealed beneath the eave.
        for i in range(18):
            box('wall',s*16.88,0,6.5+.094*i,.24,16-.89*i,.094)
        for z in (-5,0,5):
            box('dark',s*17.06,z,4.51,.1,2.52,1.18)
            for j in range(7):
                box('steel',s*17.14,z,4.56+.16*j,.14,2.6,.06)
    for i in range(5):
        x = i*8.5-17
        if i in (0,4):
            x *= .95
        w = 1.7 if i in (0,4) else 3.4
        box('wall',x,7.83,0,w,.34,4.68)
        box('render',x,8,0,w,.19,.51)
        box('red',x,8.06,1.07,.57,.22,.82,.84)
        box('white',x,8.18,1.52,.32,.042,.08)
        window(i*6.8-13.6,-8.02,-1,5.2,5,.81)
        window(i*6.8-13.6,8.02,1,5.2,5,.81)
    gate(0,-8.02,.05,1.3,-1)
    group('Enclosure')
    for x in (-12.75,-4.25,4.25,12.75):
        box('roofDark',x,8.48,4.68,5.7,1.12,.26)
        box('white',x,8.86,4.61,1.08,.16,.07)
        for s in sides:
            box('steel',x+s*2.53,8,.06,.14,.23,4.61)
            box('dark',x+s*2.45,7.99,.06,.06,.13,4.61)
        if abs(x)>10:
            box('void',x,-5.6,0,6.3,.2,6.4)
            box('dark',x,1.22,0,6.32,13.56,.072,.63)
            for s in sides:
                box('void',x+s*2.87,1.08,0,.25,13.47,6.4)
                box('plant',x+s*2.11,2,.072,.114,11.92,.011,.49)
                for z in (-4,0,4):
                    box('steel',x+s*2.7,z,.07,.15,.24,6.2,.14)
        else:
            box('door',x,7.87,.05,5.05,.16,4.63)
            for j in range(27):
                box('door',x,7.979,.12+j*.168,4.94,.065,.052,.63 if j%4 else .37)
            for u in (-1.68,-.56,.56,1.68):
                box('dark',x+u,8.021,2.03,.97,.07,.44)
                box('glass',x+u,8.059,2.08,.88,.032,.34,1.45)
        box('rubber',x,8.08,.06,5,.22,.05)
    group('Appliance bays')
    for s in sides:
        slope = -s*1.76/8.7
        def sheet(k,x,u,w,d,y,h,t):
            box(k,x,u*s,8.26-1.76*u/8.7+y,w,d,h,t,slope)
        for i in range(35):
            sheet('roofRed',i-17,4.35,1,8.7,-.055,.135,r(.84,1.23))
            for m in (-.34,0,.34):
                sheet('roofRed',i-17+m,4.35,.046,8.7,.078,.052,.72)
        for x in (-11.9,-1.7,8.5):
            sheet('steel',x,3.65,2.16,2.94,.129,.044,.63)
            sheet('galv',x,3.65,1.87,2.61,.17,.04,1.24)
            for offset in (-.53,0,.53):
                sheet('steel',x+offset,3.65,.042,2.61,.21,.03,1)
        box('roofRed',0,s*8.55,6.23,34.4,.4,.32,.61)
        box('dark',0,s*8.56,6.55,34.21,.24,.018)
        for x in (-16.62,-7.64,7.64,16.62):
            drain(x,s*8.24,s,6.39)
            for m in (.21,.36):
                box('render',x+m,s*8.006,4.88,.098,.028,r(.73,1.45),.52)
    box('roofRed',0,0,8.06,27.88,1,.45,.8)
    for x in (-8.5,8.5):
        pipe('galv',x,0,8.4,.49,.56,16)
        for i in range(3):
            pipe('steel',x,0,8.51+.124*i,.55,.064,16)
    group('Standing seam roof')


def office():
    box('cream',0,0,0,34,13,7.2)
    box('render',0,0,0,34.03,13.04,.45)
    for s in sides:
        for y in (1.3,4.6):
            box('kerb',0,6.55*s,y-.22,31.9,.74,.22)
            for i in range(-3,4):
                if i or s<0 or y>2:
                    x = i*31/7
                    window(x,s*6.54,s,y,3.45,1.56)
                    box('cream',x,6.61*s,y+1.56,3.76,.48,.14)
                    for m in (-1.5,1.5):
                        box('render',x+m,s*6.514,y-.84,.13,.024,.61,.63)
        box('cream',-7.14,6.55*s,.4,1.32,.68,6.8,.74)
        for x in (-16.38,16.38):
            drain(x,6.76*s,s,7.31)
        for z in (-4,4):
            for y in (1.13,4.43):
                box('dark',s*17,z,y,.04,1.72,1.53)
                for i in range(10):
                    box('galv',s*17.08,z,y+.14*i,.15,1.78,.057)
    group('Office facades')
    box('cream',0,7.7,0,5,2.4,3.2)
    box('roofFlat',0,7.88,3.2,5.23,2.9,.136)
    box('fresh',0,10.9,0,7,4,.04)
    window(0,8.94,1,.09,3.77,2.67)
    for s in sides:
        box('galv',s*.97,9.04,.09,.104,.09,2.64)
        box('galv',s*.15,9.09,.89,.044,.084,.52)
        box('steel',0,10.8+s*1.62,.04,6.73,.052,.01)
    group('Vestibule')
    box('roofFlat',0,0,7.2,33.24,12.24,.04)
    for s in sides:
        box('cream',0,s*6.3,7.2,34,.4,.7)
        box('cream',s*16.8,0,7.2,.4,12.2,.7)
        box('kerb',0,s*6.3,7.9,34.04,.44,.072)
        box('kerb',s*16.8,0,7.9,.44,12.16,.072)
        box('roofFlat',0,s*5.95,7.24,33.1,.28,.021,.54)
        x = s*10.2
        box('cream',x,0,7.24,4,3.4,2.56)
        box('roofGrey',x,0,9.8,4.18,3.58,.14)
        gate(x,1.72,7.28,1.25)
        for n in range(5):
            box('steel',x,-1.73,8.37+n*.13,1.48,.12,.073)
    for i in range(5):
        box('roofFlat',i*6-11,0,7.24,.107,12.1,.032,.59)
    for i in range(30):
        box('roofFlat',r(-15.6,15.6),r(-5,5),7.242,r(.11,.51),r(.3,1.58),.011,r(.68,.87))
    group('Stair houses and membrane')
    for x in (-2.4,.4):
        box('dark',x,-2,7.25,2.63,1.85,.16)
        box('galv',x,-2,7.41,2.42,1.57,1.2)
        pipe('dark',x,-2,8.61,.62,.06,20)
        pipe('steel',x,-2,8.67,.18,.043,12)
        for i in range(-3,4):
            box('steel',x+i*.15,-2,8.72,.031,1.17-.09*abs(i),.033)
        for s in sides:
            box('dark',x,-2+s*.79,7.51,2.2,.05,.86)
            for j in range(7):
                box('galv',x,-2+s*.84,7.59+.118*j,2.21,.092,.046)
    for z in (-2.24,-1.97):
        box('steel',0,z,7.35,20,.104,.097)
    group('Condenser plant')


for builder in (fire,office):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version = 0
    r = Random(21).uniform
    mats,parts = {},{}
    builder()
    name = 'reef_'+builder.__name__
    path = Path(__file__).with_name(name+'.blend')
    bpy.ops.wm.save_as_mainfile(filepath=str(path),compress=True)
    bake(name)
