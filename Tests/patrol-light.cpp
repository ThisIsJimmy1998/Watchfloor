// Compile with c++ -std=c++17 Tests/patrol-light.cpp and run the result.
#include "../Source/Watchfloor/Localities/PatrolLight.h"
#include <cassert>
#include <cstdio>
#ifdef NDEBUG
#error Keep assertions enabled for the patrol lamp check.
#endif

int main()
{
    // Sample the original 98f2c95 point shader at the three model
    // scales. Include full sunlight, fading light, overcast and night.
    struct Sample { int Slot; double Span, Pixels, Height, Sun, Cloud, Diameter, Centre, Half; };
    const Sample Samples[]={
        {0,11.003,2.144,900,55.,.000303,1.65,.32,.0191752795},
        {1,18.934,.873,900,45.,.01711,1.65,.1857944976,.0146314476},
        {3,7.167,7.998,900,60.,.1,5.1205452396,.848,.0038386616},
        {4,7.167,11.668,900,-8.,.2,16.7706103691,2.65,.0041422080},
        {5,7.167,28.003,2160,-2.,.98,17.6216471834,1.93833614,.0066887044},
        {2,18.934,2.0952,2160,2.5,.9,3.6802960854,.6767862465,.0401214481}};
    for(const auto& S:Samples)
    {
        const PatrolLight::Atmosphere Sky(S.Sun,S.Cloud);
        const PatrolLight::Profile Lamp(S.Slot,PatrolLight::Scale(S.Span)*S.Pixels,S.Height,Sky);
        assert(std::abs(Lamp.Diameter-S.Diameter)<1e-8);
        assert(std::abs(Lamp.Channel(1.,0.,Sky)-S.Centre)<1e-8);
        assert(std::abs(Lamp.Channel(.12,.5,Sky)-S.Half)<1e-8);
        assert(Lamp.Channel(1.,1.,Sky)==0.);
    }
    for(int I=0;I<=1200;++I)
    {
        const double Beat=double(I)/1000.;
        const bool Flash=(I>550 && I<620) || (I>700 && I<770);
        for(int Slot=0;Slot<6;++Slot)
        {
            const bool On=Slot<3 || (Slot==3?I<120:Flash);
            assert(PatrolLight::Lit(Slot,Beat)==On);
        }
    }
    for(double Clouds:{0.,.36,.72,.92,1.})
        for(double Sun:{-75.,-3.,0.,4.,75.})
            for(double Pixels:{.02,.3,1.,3.,11.,25.,90.})
                for(int Slot=0;Slot<6;++Slot)
                {
                    const PatrolLight::Atmosphere Sky(Sun,Clouds);
                    const PatrolLight::Profile Lamp(Slot,Pixels,2160,Sky);
                    assert(Lamp.Diameter>=1.65 && Lamp.Diameter<=29.);
                    double Last=2.651;
                    for(int J=0;J<=100;++J)
                    {
                        const double Bright=Lamp.Channel(1.,J*.01,Sky);
                        assert(Bright>=0. && Bright<=Last+1e-10);
                        Last=Bright;
                    }
                }
    std::puts("Patrol lights verified across six original profiles, one full strobe cycle and 1050 optical settings.");
}
