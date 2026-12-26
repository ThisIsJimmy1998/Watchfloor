"""Build the Guam tower using the unmodified 4242bba tower.wfr office and cab.

The 50 m height is the mapped Andersen tower height in guam.json / Andersen.wft
(© OpenStreetMap contributors, ODbL 1.0). Its floor layout is illustrative.
Run from the project root with the Python standard library.
"""
from pathlib import Path
import argparse
import hashlib
import struct

MODELS = Path('Content/Art/Models')
SOURCE = '1ce0c0d56a9bf034014c826e5c300c14b18c164b3d8a1798906d3942bb6a7c83'


def build(data):
    if hashlib.sha256(data).hexdigest() != SOURCE:
        raise ValueError('Tower mesh changed. Verify the shaft section and mast before rebaking.')
    magic,n,count=struct.unpack_from('<4sII',data)
    assert magic==b'WFR1' and len(data)==12+24*n+4*count
    vertices=bytearray(data[12:12+24*n])
    faces=list(struct.iter_unpack('<III',data[12+24*n:]))
    heights=[v[0] for v in struct.iter_unpack('4xf16x',vertices)]
    upper,lower,pipes,ring=set(),set(),set(),[]
    for t in faces:
        lo,hi=min(heights[i] for i in t),max(heights[i] for i in t)
        if lo>=13.199:
            upper.update(t)
            if lo<16.499:
                assert hi<=16.501
                ring.append(t)
        elif hi>13.201:
            # Continuous vertical pipes run up the outside of the shaft.
            assert abs(lo-8.01)<.001 and abs(hi-26.4)<.001
            pipes.update(i for i in t if heights[i]>26.)
        else:
            lower.update(t)
    assert len(ring)==488 and not (upper|pipes)&lower
    # Raise the cab and upper floors intact. Extend only the vertical
    # pipe ends and the tip of the existing aerial to reach the datum.
    for i in upper|pipes:
        z=heights[i]
        struct.pack_into('<f',vertices,24*i+4,z+13.2+(.8 if z==36. else 0.))
    # Copy four complete shaft levels with their own indexed windows,
    # sills, soffits, normals, material values and illumination flags.
    template=sorted({i for t in ring for i in t})
    for level in range(4):
        lookup={}
        for i in template:
            v=bytearray(data[12+24*i:12+24*(i+1)])
            struct.pack_into('<f',v,4,heights[i]+level*3.3)
            lookup[i]=len(vertices)//24
            vertices.extend(v)
        faces.extend(tuple(lookup[i] for i in tri) for tri in ring)
    header=struct.pack('<4sII',magic,len(vertices)//24,len(faces)*3)
    return header+vertices+b''.join(struct.pack('<III',*t) for t in faces)


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--out',type=Path,default=MODELS/'tower_andersen.wfr')
    args=p.parse_args()
    result=build((MODELS/'tower.wfr').read_bytes())
    args.out.write_bytes(result)
    print(args.out,len(result),'bytes')
