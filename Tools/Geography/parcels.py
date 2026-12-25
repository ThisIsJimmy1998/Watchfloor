"""Add plausible internal field subdivisions to mapped cultivated areas in Pampanga.

The land-use mask, colours and grain come from separate geographic sources.
The below-resolution plot boundaries and planting directions are illustrative.
"""
import numpy as np
from scipy import ndimage as ndi


def mosaic(rgb, mask, x, y):
    # Each region has a local furrow direction. Use long deformation waves
    # instead of repeating the same rectangle at every road intersection.
    rng=np.random.default_rng(51813)
    pitch=float(x[1]-x[0])
    row=rng.uniform(0.,1.,(457,431,5)).astype('f4')
    palette=np.array([[93,103,51],[145,134,72],[135,115,83],
                      [83,113,58],[138,136,76],[87,100,71],
                      [163,137,97],[63,90,51],[111,116,55]],'f4')
    x=x[None,:].astype('f4')
    for start in range(0,len(y),128):
        sl=slice(start,start+128)
        v=y[sl,None].astype('f4')
        sx=x+8.3*np.sin(.007*v+.004*x)+16.*np.sin(v*.0027-.005*x)
        sy=v+5.7*np.sin(.013*x+.003*v)+10.*np.sin(.008*v-.002*x)
        # Group adjacent smallholdings within wider irrigation strips.
        u=.9063*sx-.4226*sy
        h=.4226*sx+.9063*sy
        index=np.floor(u/363.).astype('i4')%457
        across=u%363.
        count=3+np.floor(row[index,0,0]*3.)
        width=363./count
        parcel=np.minimum(np.floor(across/width),count-1)
        bank=(index*7+parcel.astype('i4'))%457
        along=h+row[bank,0,1]*207.+u*.02+(across%width)*(row[bank,0,2]-.5)*.44
        length=22.+row[bank,0,3]*39.
        strip=np.floor(along/length).astype('i4')%431
        tag=row[bank,strip]
        edge_u=np.abs((across+width*.5)%width-width*.5)
        edge_v=np.abs((along+length*.5)%length-length*.5)
        edge=np.minimum(edge_u,edge_v)
        # Linear highlights beside an earthen bank stop fields becoming a
        # uniform grid of dark outlines. Omit divisions within larger plots.
        border=np.exp(-np.square(edge/(1.05+.93*tag[...,0])))
        border*=np.minimum(1.,tag[...,2]*3.5)
        rim=np.exp(-np.square((edge-2.5)/1.2))
        grain=np.cos((along+u*.036)*1.03)*3. + np.cos(u*1.21)*1.64
        hue=palette[np.minimum(8,(tag[...,1]*9).astype('i4'))]
        strength=mask[sl]*np.clip(.22+.79*tag[...,3],0.,1.)
        for ch in range(3):
            band=rgb[sl,:,ch]
            band+=strength*(.39*(hue[...,ch]-band)+grain+11.*rim)
            band*=1.-strength*border*(.28 if ch==1 else .39)
            # Short gaps in the bank expose a soil service path.
            band+=strength*(tag[...,4]>.83)*border*(59. if ch==0 else 41.)


def add_plots(rgb,cover,active,x,y):
    farming=ndi.gaussian_filter(((cover==40)*1.+(cover==30)*.33).astype('f4'),2.7)
    # Double the smooth exclusion at graded surfaces. Do not paint the runway.
    farming*=active*np.clip((x[None,:]-2960.)/330.+np.maximum(0.,(abs(y[:,None])-550.)/140.),0.,1.)
    mosaic(rgb,farming,x,y)
