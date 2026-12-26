#include "../Source/Watchfloor/TrackSelection.h"
#include <cassert>
#include <cstdio>

int main()
{
    FTrackSelection Pick;
    Pick.Advance(false); assert(Pick.Focus<0);
    // The same physical desktop points in 900p and UHD must select the
    // same aircraft on both the Theatre and Earth presets at time zero.
    for(double Scale:{1.,2.4}) for(bool Earth:{false,true}) {
        Pick.Clear(); Pick.BeginFrame();
        const double X=Earth?837.42:671.48, Y=Earth?470.63:405.23, Step=Earth?28.:34.;
        Pick.Add(5,X,Y+Step);
        Pick.Add(1,X,Y);
        Pick.Add(0,X,Y-Step);
        Pick.Add(2,Earth?825.98:603.06,Earth?535.67:539.66);
        for(const auto& P:Pick.Visible)
            assert(Pick.Nearest(std::round(Scale*P.X)/Scale,std::round(Scale*P.Y)/Scale)==P.Id);
        assert(Pick.Nearest(X+23,Y)==1);
        assert(Pick.Nearest(X+24,Y)==-1);
        assert(Pick.Nearest(X,Y+Step*.5-.01)==1);
        assert(Pick.Nearest(X,Y+Step*.5+.01)==5);
        for(int i:{0,1,2,5,0}) { Pick.Advance(false); assert(Pick.Focus==i); }
        Pick.Advance(true); assert(Pick.Focus==5);
        Pick.Start(X,Y); assert(!Pick.Moved(X+4,Y));
        assert(Pick.Moved(X+4.1,Y));
        assert(Pick.Moved(X,Y));
        assert(!Pick.DoubleClick(X,Y,1.));
        assert(Pick.DoubleClick(X+2,Y,1.25));
        assert(!Pick.DoubleClick(X,Y,1.4));
        assert(!Pick.DoubleClick(X,Y+10,1.45));
        assert(!Pick.DoubleClick(X,Y+10,2.));
        Pick.Selected=5;
        Pick.Clear();
        assert(Pick.Selected<0 && Pick.Focus<0 && !Pick.Waiting);
    }
    for(float Width:{1440.f,1600.f,2100.f}) for(float Height:{900.f,1100.f})
        for(bool Alert:{false,true}) for(bool Plane:{false,true}) for(int N:{0,1,2}) {
            const auto R=FTrackSelection::Card(Width,Height,Alert,Plane,N);
            assert(R.X>=14 && R.Y>132 && R.Y+R.H<=Height-(Alert?247:109));
            assert(R.X+R.W<Width-R.X-560);
            assert(R.W-46-(Plane?185:101)-N*100-73>245);
        }
    std::puts("Verified chart hit positions, nearest track, keyboard cycle, drag, double-click and card bounds.");
}
