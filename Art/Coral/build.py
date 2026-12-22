"""Generate limestone outcrops in metres with Blender + NumPy."""
from pathlib import Path
import bpy
import numpy as np
from bake import PEAKS, bake

# Major exposed beds (centre, half axes, azimuth, elevation).
BEDS = {
    'a': [(-1,.36,2.61,1.04,-.25,.9),(1.9,-.47,1.62,.9,-.1,.76),
          (-1.67,-1.24,1.6,.69,-.34,.6),(.8,1.58,1.39,.57,.16,.51)],
    'b': [(-1.52,-.3,1.04,2.17,-.48,1.03),(.57,.56,.78,1.94,-.43,.79),
          (2.1,-.67,1.28,.87,.29,.8),(-2.71,.94,1.04,.73,.16,.59),
          (-.18,-1.71,.95,.52,.21,.52)],
    'c': [(.27,-.12,2.13,1.79,.55,.7),(-2.24,-.49,1.31,.92,.39,.48),
          (2.39,.7,1.18,.62,-.32,.51),(-.81,1.8,1.5,.55,-.04,.39)]
}


def sat(x):
    return np.clip(x,0,1)


def horizon(h):
    """Approximate ambient occlusion from eight horizon angles."""
    sky = 0
    for u,v in ((0,1),(1,0),(1,1),(-1,1)):
        for sign in (1,-1):
            slope = np.zeros_like(h)
            for step in (1,2,4,7,13):
                rise = np.roll(h,(sign*u*step,sign*v*step),axis=(0,1))-h
                slope = np.maximum(slope,rise/(step*.054*np.hypot(u,v)))
            sky += 1-slope/np.sqrt(1+slope*slope)
    return sky/8


def crown(key):
    rng = np.random.default_rng(ord(key)*1103)
    j,i = np.indices((117,153))
    def jitter():
        return rng.uniform(-1,1,i.shape)
    x = (i-76+.37*(j%2)+.21*jitter())*.055
    y = (j-58+.19*jitter())*.055

    def noise(u,v):
        lattice = rng.uniform(-1,1,(256,256))
        a,b = np.floor(u).astype(int),np.floor(v).astype(int)
        f,g = u-a,v-b
        f,g = f*f*(3-2*f),g*g*(3-2*g)
        return ((1-g)*((1-f)*lattice[a,b]+f*lattice[a+1,b])+
                g*((1-f)*lattice[a,b+1]+f*lattice[a+1,b+1]))

    # Distort joint lines and ledge boundaries before cutting the gullies.
    u = x+.32*noise(1.6*x,1.3*y)+.085*noise(6*x,7*y)
    v = y+.31*noise(x,1.4*y)+.081*noise(7*x,5*y)
    h = .19-.25*((u/3.8)**2+(v/2.8)**2)+.17*noise(u,v)
    for cx,cy,rx,ry,angle,peak in BEDS[key]:
        c,s = np.cos(angle),np.sin(angle)
        a = ((u-cx)*c+(v-cy)*s)/rx
        b = ((v-cy)*c-(u-cx)*s)/ry
        d = (abs(a)**3+abs(b)**3)**(1/3)
        h = np.maximum(h,peak-.21*d-.65*sat((d-.74)*3.4)+a*.11)
    angle = dict(a=.25,b=1.13,c=-.66)[key]
    s,c = np.sin(angle),np.cos(angle)
    p = x*c-y*s
    q = y*c+x*s
    fissure = abs(noise(.57*p,1.14*q)+.15*noise(3*p,4*q))
    h -= .49*sat(1-fissure/.17)**2
    h -= .21*sat(1-abs(noise(1.72*u,1.39*v))/.13)
    h += .15*noise(1.59*p,3.48*q)+.075*noise(5*p,6*q)
    # Differential weathering of dipping strata and small solution pans.
    h += .031*np.sin(27*(h+.075*p-.043*q))
    pits = sat((-noise(4*u,4*v)-.39)*2.3)
    h -= .205*pits**2
    h += jitter()*.036
    rim = np.hypot(x/4,y/3)+.113*noise(1.2*x,1.5*y)+.024*noise(4*x,4*y)
    h = np.minimum(h, .42-6*(rim-.815))
    h = np.maximum(-.55,h*PEAKS[key]/h.max())
    h[[0,-1],:] = h[:,[0,-1]] = -.55

    sky = horizon(h)
    veins = np.sin(27*(h+.075*p-.043*q))
    chalk = sat(.24+.62*h+.43*noise(1.7*x,1.7*y)+.27*noise(6*x,6*y))
    warmth = noise(2*u,2*v)
    light = (116+82*chalk+10*veins+14*jitter()-27*pits)
    light *= (.25+.91*sky)*(.68+.32*sat((h+.18)*4))
    rgb = np.stack([light*(1.05+.035*warmth),light,light*(.91-.047*warmth)],axis=2)
    rgb = ((np.clip(rgb,0,255)/255+.055)/1.055)**2.4

    # Alternate diagonals follow the staggered sampling. Discard submerged skirt.
    a = np.arange(h.size).reshape(h.shape)[:-1,:-1]
    b,d = a+1,a+h.shape[1]
    e = d+1
    odd = j[:-1,:-1]%2
    faces = np.stack([(a,b,np.where(odd,e,d)),(np.where(odd,a,b),e,d)],axis=-1)
    faces = faces.reshape(3,-1).T
    faces = faces[h.ravel()[faces].max(axis=1)>-.55]
    keep,idx = np.unique(faces.ravel(),return_inverse=True)
    def fit(values,extent):
        w = values.ravel()[keep]
        return extent*(2*(w-w.min())/np.ptp(w)-1)
    points = np.stack([fit(x,4),fit(y,3),h.ravel()[keep]],axis=1)
    return points,idx.reshape(-1,3),rgb.reshape(-1,3)[keep]


def build(key):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version = 0
    points,faces,rgb = crown(key)
    mesh = bpy.data.meshes.new('Reef limestone')
    mesh.from_pydata(points.tolist(),[],faces.tolist())
    colors = mesh.color_attributes.new(name='Color',type='FLOAT_COLOR',domain='POINT')
    for point,col in zip(colors.data,rgb):
        point.color = (*col,1)
    for part,rough in [('dry',.88),('wash',.49)]:
        m = bpy.data.materials.new('Limestone '+part)
        m.roughness = rough
        m.use_nodes = True
        nodes = m.node_tree.nodes
        color = nodes.new('ShaderNodeVertexColor')
        color.layer_name = 'Color'
        bsdf = nodes.get('Principled BSDF')
        bsdf.inputs['Roughness'].default_value = rough
        m.node_tree.links.new(color.outputs[0],bsdf.inputs['Base Color'])
        mesh.materials.append(m)
    for f in mesh.polygons:
        f.use_smooth = f.normal.z > .13
        f.material_index = int(f.center.z<.055)
    # Split sharply folded gullies where interpolated normals would reverse.
    for _ in range(12):
        mesh.update()
        normals = mesh.corner_normals
        split = [f for f in mesh.polygons if f.use_smooth and
                 sum(f.normal.dot(normals[i].vector) for i in f.loop_indices)<.04]
        if not split:
            break
        for f in split:
            f.use_smooth = False
    obj = bpy.data.objects.new('Crown '+key,mesh)
    bpy.context.collection.objects.link(obj)
    path = Path(__file__).with_name('coral_'+key+'.blend')
    bpy.ops.wm.save_as_mainfile(filepath=str(path),compress=True)
    bake(key)


for key in PEAKS:
    build(key)
