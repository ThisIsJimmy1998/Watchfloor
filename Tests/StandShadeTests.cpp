// No engine or platform headers. Check nearest-first selection, the
// heading convention and the near and far ends of the 250 m fade.
#include <string>
#include <cassert>
#include <iostream>
#define TEXT(x) x
#include "../Source/Watchfloor/World/StandShade.h"
#undef TEXT

int main()
{
    StandShade::Nearest Vehicles;
    auto Add=[&](double X,double Y) { Vehicles.Consider(X,Y,0.,5.,2.,0.,0.); };
    Add(500.,0.); Add(-501.,0.);
    assert(Vehicles.Count==0);
    Add(499.,0.); Add(375.,0.); Add(450.,0.); Add(400.,0.);
    Add(0.,375.); Add(250.,0.); Add(-450.,0.);
    assert(Vehicles.Count==4 && Vehicles.Items[0].Strength==1.);
    assert(Vehicles.Items[1].Strength==.5 && Vehicles.Items[1].X==375.);
    assert(Vehicles.Items[2].Y==375. && Vehicles.Items[3].X==400.);
    using std::string;
    for(const string Type:{"MQ9","MQ4","RQ4","RQ170","RQ180"})
    for(const string State:{"ready","start","parked","turnaround","repair",""})
    {
        StandShade::Nearest Base,Turned,Far;
        for(int I=0;I<3;++I) {
            const double X=I==2?1200.:135.;
            auto& Set=I==0?Base:I==1?Turned:Far;
            Set.Collect(Type,State,X,15.,I==1?1.5707963267948966:0.,135.,15.);
        }
        assert(!Far.Count && Base.Count==Turned.Count);
        assert(Base.Count==(State.empty()?0:State=="repair"?4:State=="turnaround"?3:1));
        for(int I=0;I<Base.Count;++I) {
            const auto& A=Base.Items[I];
            const auto& B=Turned.Items[I];
            assert(std::abs((A.X-135.)-(B.Y-15.))<1.e-7);
            assert(std::abs((A.Y-15.)+(B.X-135.))<1.e-7);
            assert(std::abs(B.Angle-A.Angle-1.5707963267948966)<1.e-7);
            assert(A.Strength==1. && A.Length>0. && A.Width>0.);
            if(Type=="MQ9" && State=="ready") {
                assert(std::abs(A.X-120.11624598)<1.e-7 && A.Y==26.);
                assert(A.Length==5.27 && A.Width==1.94 && std::abs(A.Angle+.6)<1.e-8);
            }
        }
    }
    std::cout<<"Verified 25 equipment layouts, clear stands, turn, ordering and range fade.\n";
}
