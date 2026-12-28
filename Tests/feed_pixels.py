"""Read the shutter and aircraft warning in logical feed coordinates."""
import numpy as np


def shutter_box(width=1600):
    cx=width//2-40
    return cx-40,788,cx+40,868


def shutter_levels(tile):
    # A 33 px disc, dark gap and 39 px ring. Keep probes off the
    # antialiased edges at both 1x and 2.4x display densities.
    h,w=tile.shape[:2]
    assert h==w and w>=80, ('shutter crop',w,h)
    y,x=np.indices((h,w))
    d=np.hypot(x+.5-w/2,y+.5-h/2)*80/w
    green=tile[:,:,1]
    return green[d<30],green[(d>34.5)&(d<36.5)],green[(d>38.5)&(d<39.5)]


def check_ready(tile):
    core,gap,rim=shutter_levels(tile)
    assert (core>170).mean()>.95, 'missing active shutter disc'
    assert (gap<np.median(core)-95).mean()>.9, 'missing shutter well'
    assert (rim>140).mean()>.9, 'missing shutter rim'


def check_clean(tile):
    # A natural picture can be bright or dark here. Reject a circular HUD
    # overlay even if averaging across a whole row would hide its presence.
    core,gap,rim=shutter_levels(tile)
    assert not ((rim>140).mean()>.65 and (gap<110).mean()>.8 and
                ((core>170).mean()>.9 or (core<110).mean()>.8)), 'shutter in saved image'


def warning_red(tile):
    r,g,b=np.moveaxis(tile.astype(np.int16,copy=False),2,0)
    return (r>145) & (r>g+60) & (r>b+60) & (g<b+20)


def warning_box(pending):
    return (448,578,1152,766) if pending else (1160,746,1568,790)


def warning_clock(tile, pending):
    """Check the red call or proceeded strip and return only the timer glyphs."""
    scale=tile.shape[1]/(704 if pending else 408)
    def crop(l,t,r,b):
        return tile[round(t*scale):round(b*scale),round(l*scale):round(r*scale)].astype(np.int16,copy=False)
    if pending:
        assert warning_red(crop(15,9,56,44)).sum()>65*scale**2, 'missing warning triangle'
        assert warning_red(crop(57,9,352,45)).sum()>480*scale**2, 'missing red J-20 heading'
        assert warning_red(crop(22,60,514,84)).sum()>500*scale**2, 'missing radio call'
        assert (crop(20,87,514,112)[:,:,1]>150).sum()>400*scale**2, 'missing translation'
        assert warning_red(crop(560,22,682,45)).sum()>55*scale**2, 'missing loss label'
        # The native input suites hit (centre +/- 167, H-173).
        left, right=crop(39,133,331,165), crop(373,133,665,165)
        assert left.mean()<110 and (left[:,:,1]>150).sum()>100*scale**2, 'Proceed button'
        assert (right[:,:,1]-right[:,:,0]>35).mean()>.8 and (right[:,:,1]<100).sum()>100*scale**2, 'Retask button'
        digits=warning_red(crop(560,48,680,91))
    else:
        assert warning_red(crop(0,2,6,42)).mean()>.4, 'missing red warning stripe'
        assert warning_red(crop(29,7,294,38)).sum()>220*scale**2, 'missing J-20 reminder'
        digits=warning_red(crop(307,7,395,38))
    assert digits.sum()>(260 if pending else 60)*scale**2, 'missing red countdown'
    return digits
