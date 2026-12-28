#include "../Source/Watchfloor/SensorSteering.h"
#include <cassert>
#include <iostream>

// Forward projection from a world point, independent of the inverse.
int main()
{
    for(double Minimum:{160.,384.}) {
        constexpr double Extent=1400., Maximum=40000.;
        double Span=Extent;
        const auto Step=[&](double Factor) {
            const auto Zoom=WatchLens::StepSiteZoom(Span,Extent,Minimum,Maximum,Factor);
            Span=std::clamp(Extent/Zoom,Minimum,Maximum);
        };
        for(int i=0;i<40;++i) Step(1.25);
        assert(std::abs(Span-Minimum)<.001);
        Step(.8);
        assert(std::abs(Span-1.25*Minimum)<.001);
        for(int i=0;i<40;++i) Step(.8);
        assert(std::abs(Span-Maximum)<.01);
        Step(1.25);
        assert(std::abs(Span-.8*Maximum)<.01);
        Span=3600.; // wider automatic framing on a moving contact
        Step(.8);
        assert(std::abs(Span-4500.)<.001);
    }
    int Checked=0, Behind=0;
    for(bool Plan:{false,true}) for(double Tilt:{-89.99,-74.,-38.,-11.,-4.})
    for(double Yaw:{0.,37.,120.,270.,359.}) for(double Span:{50.,135.,2400.,17700.,40000.})
    for(double Aspect:{.5625,.625,.75}) for(double X:{-.46,-.25,0.,.13,.47})
    for(double Row:{-.41,-.17,0.,.11,.45})
    {
        const double V=Row*Aspect;
        const auto Base=WatchLens::GroundAt(X,V,Span,Yaw,Tilt,Plan);
        const auto Next=WatchLens::GroundAt(X,V,Span*.8,Yaw,Tilt,Plan);
        constexpr double Rad=.017453292519943295;
        const double A=Yaw*Rad, T=Tilt*Rad;
        auto Check=[&](const WatchLens::GroundOffset& Hit,double Width) {
            const double Range=std::clamp(Width*(Plan?2.2:1.14),550.,15000.);
            if(!Hit.Valid) {
                assert(-std::sin(T)+V*Width/Range*std::cos(T)<=.01000001);
                ++Behind;return;
            }
            const double Ahead=Hit.East*std::sin(A)-Hit.South*std::cos(A);
            const double Across=Hit.East*std::cos(A)+Hit.South*std::sin(A);
            const double Focal=3840.*Range/Width, Z=Range+Ahead*std::cos(T);
            assert(Z>0. && std::abs(Across*Focal/Z-X*3840.)<.00001);
            assert(std::abs(Ahead*std::sin(T)*Focal/Z-V*3840.)<.00001);
            ++Checked;
        };
        Check(Base,Span);Check(Next,Span*.8);
        if(!Base.Valid || !Next.Valid) continue;
        const double East=Base.East-Next.East,South=Base.South-Next.South;
        Check({Base.East-East,Base.South-South,true},Span*.8);
    }
    assert(Checked>10000 && Behind>0);
    std::cout << "Checked " << Checked << " sensor rays and " << Behind << " horizon exclusions.\n";
}
