#pragma once

// Like the original exploit view, measure travel in logical pixels on
// frame A. A drag pans the image without changing an existing fix.
struct FWatchFixGesture
{
    int ShotIndex=-1;
    double StartX=0.,StartY=0.;
    void Press(int Frame,double X,double Y)
    {
        ShotIndex=Frame; StartX=X; StartY=Y;
    }
    void Cancel() { ShotIndex=-1; }
    bool Release(int Frame,double X,double Y,bool Inside)
    {
        const bool Same=ShotIndex>=0 && ShotIndex==Frame;
        Cancel();
        const double DX=X-StartX,DY=Y-StartY;
        return Inside && Same && DX*DX+DY*DY<25.;
    }
};
