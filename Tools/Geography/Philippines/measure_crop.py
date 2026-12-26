"""Measure the licensed Pampanga crop sample and reproduce the parcel parameters.

The March 2017 Sugarcane_LAREC_Mill_District image is a nearby material
reference. See Philippines/README.md for the download and CC BY 4.0 credit.
This extracts statistics only. No pixels or coordinates from the photograph
are placed in the scene.
"""
import argparse
import hashlib
import json
import math
from pathlib import Path
import numpy as np
import rasterio
from scipy import ndimage as ndi

ROOT=next(p for p in Path(__file__).resolve().parents if (p/'Watchfloor.uproject').is_file())
SHA='663f00180b7c57cb4e4ea54be70d883fd2a561ef097f43ba04f187e400435f4f'
# Centres of clear 51.2 m windows in the same rotated reference used in
# luzon.cultivation. Stay inside the plots, clear of roofs, trees and roads.
WINDOWS=((142,340),(210,350),(176,553),(230,582),(385,151),(451,136),
         (525,235),(623,247),(438,460),(469,503),(579,449),(613,460),
         (735,384),(715,477),(501,923),(435,907),(780,654),(818,651))

def analyse(farm,cx,cy):
    # Reproject the sample centre directly onto the 5 cm source, then area
    # filter to 10 cm for the spectrum. Use a Hann taper to avoid leakage.
    t=math.radians(24)
    vx,vy=(cx-1173*.5)*farm.width/1173,(cy-1050*.5)*farm.height/1050
    col=round(farm.width*.5+vx*math.cos(t)-vy*math.sin(t))
    row=round(farm.height*.5+vx*math.sin(t)+vy*math.cos(t))
    block=farm.read(window=rasterio.windows.Window(col-512,row-512,1024,1024),
                    out_shape=(3,512,512),resampling=rasterio.enums.Resampling.average)
    assert block.shape==(3,512,512) and (block.max(axis=0)>0).mean()>.999
    light=np.einsum('ijk,i->jk',block,[.2126,.7152,.0722])
    window=np.hanning(len(light))
    fine=light-ndi.gaussian_filter(light,6.)
    power=abs(np.fft.fft2(fine*window[None,:]*window[:,None]))**2
    axis=np.fft.fftfreq(len(light),.10)
    frequency=np.hypot(axis[None,:],axis[:,None])
    ring=(frequency>=1./2.30)&(frequency<=1./.75)
    j,i=np.unravel_index(np.argmax(power*ring),power.shape)
    period=1./frequency[j,i]
    peak=power[j,i]/np.median(power[ring])
    # Linear-light contrasts at the scales of a near, wide and oblique view.
    linear=np.power((light/255.+.055)/1.055,2.4)
    gaps=[]
    for s in (.1,.32,1.5):
        small=ndi.gaussian_filter(linear,s*5.)
        coarse=ndi.gaussian_filter(linear,max(4.,s*20.))
        gaps.append(np.std(small-coarse)/np.mean(linear))
    return (period,peak,*gaps,*np.mean(block,axis=(1,2)))

def sample(path):
    assert hashlib.sha256(path.read_bytes()).hexdigest()==SHA
    with rasterio.open(path) as f:
        assert f.shape==(21012,23465) and np.allclose(f.res,(.05,.05))
        values=np.asarray([analyse(f,*centre) for centre in WINDOWS])
    # Ignore spectra with no distinct row direction. Slight changes in
    # sample quantization cannot promote a weak spectral peak to a row.
    ordered=values[values[:,1]>1000.]
    if len(ordered)<8:
        raise ValueError('Too few resolved crop windows')
    periods=np.percentile(ordered[:,0],[10,50,90]).round(4).tolist()
    contrast=np.percentile(ordered[:,2],[25,50,75]).round(4).tolist()
    # Preserve local brightness. Soil colour ratios are used only as a
    # weak chromatic endpoint for the desaturated cut-grass highlights.
    rgb=values[:,5:8]
    light=((rgb/255.+.055)/1.055)**2.4
    dry=light[rgb[:,0]>rgb[:,1]+2.]
    hue=np.median(dry/(dry@np.array([.2126,.7152,.0722]))[:,None],axis=0)
    print(len(ordered),'of',len(WINDOWS),'resolved windows, row pitch [m]',periods,
          'linear RMS',contrast,'dry tone',hue.round(4))
    return dict(samples=len(ordered),periods=periods,contrast=contrast,dry=hue.round(4).tolist())


def belts():
    # Reproduce the plan in parcels.mosaic, independent of the photographed
    # crops. The warped -1536..10752, +/-3072 m frame occupies belts -8..30.
    table=np.random.default_rng(51813).uniform(0.,1.,(457,431,5)).astype('f4')
    strips=[]
    for belt in range(-8,31):
        index=belt%457
        count=3+int(table[index,0,0]*3.)
        width=363./count
        entries=[]
        for lane in range(5):
            a=table[(index*7+lane)%457,0]
            entries.append([round(float(t),6) for t in (a[1]*207.,(a[2]-.5)*.44,22.+a[3]*39.,width)])
        strips.append(entries)
    return strips

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('source',type=Path)
    p.add_argument('--out',type=Path,default=ROOT/'Tools/Art/crop_profile.json')
    a=p.parse_args()
    data=sample(a.source)
    data['belts']=belts()
    a.out.write_text(json.dumps(data,indent=None,separators=(',',':')).replace(']],[[',']],\n[[')+'\n')
