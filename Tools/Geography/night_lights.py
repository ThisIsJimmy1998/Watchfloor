"""Pack the original 2016 NASA Black Marble grayscale atlas for the globe.

Run from Watchfloor Native. Reads the existing project revision or a local
copy of exactly the same source JPEG. No remote service or map provider.
"""
from pathlib import Path
import argparse
import hashlib
import io
import struct
import subprocess
import zlib
import numpy as np
from PIL import Image

SOURCE='98f2c9533eae6231639bd63841d2e5b542283f4d:watchfloor/web/assets/earth-lights.jpg'
SHA='3fbc8aae3529dc1ebfcf3aa9361bd3dfc11d19950a6af6d8ed2df61bd8b0134d'
W,H,SIDE,SCALE=13500,6750,16,3
HEADER=struct.Struct('<4sHHHHIII')

def read_source(path=None):
    data=path.read_bytes() if path else subprocess.check_output(['git','show',SOURCE])
    if hashlib.sha256(data).hexdigest()!=SHA:
        raise ValueError('Expected the original 2016 Black Marble 3 km grayscale JPEG')
    # Raise the Pillow warning threshold only after checking the exact file.
    limit=Image.MAX_IMAGE_PIXELS
    try:
        Image.MAX_IMAGE_PIXELS=W*H
        with Image.open(io.BytesIO(data)) as image:
            if image.size!=(W,H) or image.mode!='L':
                raise ValueError('The map must have one grayscale channel')
            return np.asarray(image)
    finally:
        Image.MAX_IMAGE_PIXELS=limit

def pack(gray):
    ny,nx=(H+SIDE-1)//SIDE,(W+SIDE-1)//SIDE
    # Keep the last partial tiles valid for adjacent bilinear reads.
    padded=np.pad(gray,((0,0),(0,nx*SIDE-W)),mode='wrap')
    padded=np.pad(padded,((0,ny*SIDE-H),(0,0)),mode='edge')
    tiles=padded.reshape(ny,SIDE,nx,SIDE).transpose(0,2,1,3)
    present=tiles.any(axis=(2,3))
    active=tiles[present]
    if len(active)>65535:
        raise ValueError('Tile index exceeds 16-bit capacity')
    # The source contains linear light intensities, not sRGB colour.
    # Match the old red-channel sampler. Keep every value, even 1/255.
    totals=gray.reshape(H//SCALE,SCALE,W//SCALE,SCALE).sum(axis=(1,3),dtype=np.uint16)
    level=((totals+4)//9).astype(np.uint8)
    bits=np.packbits(present,bitorder='little')
    raw=bits.tobytes()+active.tobytes()+level.tobytes()
    stream=zlib.compress(raw,9)
    head=HEADER.pack(b'WFN1',W,H,SIDE,SCALE,len(active),len(raw),len(stream))
    print(f'{len(active):,} occupied tiles of {present.size:,}, {len(raw):,} bytes plus {2*present.size:,} in-memory index')
    print(f'{np.count_nonzero(gray):,} nonzero samples of {gray.size:,}, decoded SHA-256 {hashlib.sha256(gray).hexdigest()}')
    return head+stream

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--source',type=Path)
    parser.add_argument('--output',type=Path,default=Path('Content/Art/Night.wfn'))
    args=parser.parse_args()
    packed=pack(read_source(args.source))
    args.output.parent.mkdir(parents=True,exist_ok=True)
    args.output.write_bytes(packed)
    print(f'{args.output} {len(packed):,} bytes, SHA-256 {hashlib.sha256(packed).hexdigest()}')
