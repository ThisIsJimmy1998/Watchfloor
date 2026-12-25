"""Restore the seven Dragon meshes from the owner's 4242bba Blender export.

Run with Python 3 from a checkout containing the original Git history.
Each part retains the parked aircraft's origin for the sortie-rig.js pivots.
"""
from collections import Counter
from struct import iter_unpack, unpack_from

from restore import MODELS, RELEASE, original

ASSETS = ['dragon_body', 'dragon_nose', 'dragon_port', 'dragon_starboard',
          'dragon_nose_door', 'dragon_port_door', 'dragon_starboard_door']


def geometry(data):
    magic, count, indices = unpack_from('<4sII', data)
    end = 12 + count * 24
    if magic != b'WFR1' or len(data) != end + indices * 4 or indices % 3:
        raise ValueError('Invalid Dragon mesh')
    vertices = [data[i:i + 24] for i in range(12, end, 24)]
    # Compare full vertex records, including paint, normals and sensor tones.
    faces = Counter((vertices[a], vertices[b], vertices[c])
                    for a, b, c in iter_unpack('<III', data[end:]))
    return Counter(vertices), faces


if __name__ == '__main__':
    pieces = {name: original(RELEASE, 'Unreal/Content/Models/' + name + '.wfr')
              for name in ASSETS}
    vs, fs = geometry((MODELS / 'dragon.wfr').read_bytes())
    for data in pieces.values():
        vertices, faces = geometry(data)
        vs.subtract(vertices)
        fs.subtract(faces)
    if any(vs.values()) or any(fs.values()):
        raise ValueError('Assembled Dragon differs from the parked model')
    for name, data in pieces.items():
        (MODELS / (name + '.wfr')).write_bytes(data)
    print('Verified and restored', len(pieces), 'Dragon sections')
