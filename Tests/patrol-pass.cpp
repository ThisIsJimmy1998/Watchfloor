// clang++ -std=c++17 Tests/patrol-pass.cpp -o /tmp/patrol-pass && /tmp/patrol-pass
#include "../Source/Watchfloor/Localities/PatrolPass.h"
#include "../Source/Watchfloor/SensorSteering.h"
#include <cassert>
#include <cstdio>

int main()
{
    // The rendered camera compresses the same cue to 4788 m. Verify the
    // projected points at 16:9 and an ultrawide aspect ratio independently.
    WatchEscort::Lens L{0.,4200.,4200.,WatchLens::SiteRange(4200.,false),0.,0.,312.,-12.};
    const auto U=[&](const WatchEscort::Pose& P){return .5+P.Across*L.Range/(P.Depth*L.Span);};
    const auto V=[&](const WatchEscort::Pose& P){return .5-P.Above*L.Range/(P.Depth*L.Span);};
    const double Expected[][3]={{0.,.41,.206},{6.,.74909,.57282},{11.,1.07688,.95081},{45.,.42026,.61972}};
    for(const auto& Trial:Expected)
    {
        L.Age=Trial[0];
        for(int Wing=0;Wing<=1;++Wing)
        {
            const auto P=WatchEscort::At(L,Wing);
            assert(std::abs(U(P)-Trial[Wing+1])<.0001);
            for(const double Aspect:{16./9.,21./9.,32./9.})
                assert((.5-V(P))*Aspect<.49 && V(P)<.49);
            assert((P.Roll<0.)==(L.Age==45.));
            for(const double Slant:{21368.,35862.,66874.})
            {
                const double Metres=P.Depth*Slant/L.Range;
                assert(Metres>900. && Metres<4900.);
            }
            // A thirty-second pause must never move either mesh.
            for(int Sample=0;Sample<1800;++Sample)
            {
                const auto Again=WatchEscort::At(L,Wing);
                assert(Again.Depth==P.Depth && Again.Across==P.Across && Again.Above==P.Above &&
                    Again.Yaw==P.Yaw && Again.Roll==P.Roll && Again.Pitch==P.Pitch);
            }
        }
    }
    for(int Wing=0;Wing<=1;++Wing)
    {
        L.Age=0.;
        auto Last=WatchEscort::At(L,Wing);
        for(int I=1;I<=240*60;++I)
        {
            L.Age=I/60.;
            const auto P=WatchEscort::At(L,Wing);
            assert(std::abs(U(P)-U(Last))<.004 && std::abs(V(P)-V(Last))<.001);
            assert(std::abs(P.Yaw-Last.Yaw)<.2 && std::abs(P.Roll-Last.Roll)<.2);
            Last=P;
        }
    }
    // Real gimbal displacement and zoom must move the formation off-axis.
    for(double Bearing:{0.,94.,187.,312.})
    {
        L.Age=0.; L.Bearing=Bearing;
        L.Span=L.Extent; L.Range=WatchLens::SiteRange(L.Span,false);
        const double A=Bearing*.017453292519943295;
        L.East=.44*L.Span*std::cos(A); L.South=.44*L.Span*std::sin(A);
        assert(U(WatchEscort::At(L,0))<0.);
        L.East=L.South=0.;
        L.Span*=.5; L.Range=WatchLens::SiteRange(L.Span,false);
        assert(std::abs(U(WatchEscort::At(L,0))-.32)<1.e-8 && U(WatchEscort::At(L,1))<0.);
    }
    std::puts("Patrol projection, turn continuity, pause, steering and zoom verified.");
}
