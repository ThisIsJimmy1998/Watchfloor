// clang++ -std=c++20 -O2 -ISource/Watchfloor Tests/MapWeatherTests.cpp -o /tmp/map-weather
#include "WeatherInk.h"
#include "ChartLens.h"
#include <cassert>
#include <cstdio>

int main()
{
    using namespace WatchWeather;
    FWeather W;
    W.Seed=38529u; W.Base=.38; W.Gain=2.3; W.East=.201; W.North=-.123; W.Count=3;
    W.Systems[0]={EKind::Typhoon,19,126,.05,-.1,-99,999,1,296,0,0,0,0,.19,.31};
    W.Systems[1]={EKind::Front,-19,-63,.19,.12,1,21,.98,0,1003,76,.3,.1};
    W.Systems[2]={EKind::Cluster,28,110,-.05,.24,2,15,.92,224};
    // 98f2c95 wide-weather.js worldDensity on the same synthetic weather.
    constexpr double Cases[][4]={
        {19,126,0,.6682427521235627},{19.35,126.2,0,1.},{20,124,20,.18573966049478474},
        {-17.1,-61.8,10,.8345123282542},{27.6,111.92,8,.7541029436382829},
        {-54,170,7,0},{57,179,4,.1768284178109055},{-88,260,20,.4181436891082314},
        {89,112,13,.44911001952005386},{41,-179.1,16,.4799960989641281},
        {21,-173.1,11,0},{10,118,20.75,.5667555403915677},
        {6.25,123.125,18.85,.41174422557554663},{12,177.3,23.5,.47755625624530706}
    };
    for(const auto& P:Cases)
    {
        const FInstant F(W,P[2]);
        assert(std::abs(F.World(P[0],P[1])-P[3])<1.e-10);
        assert(std::abs(F.World(P[0],P[1]+360.)-P[3])<1.e-10);
        assert(F.World(P[0],-180.)==F.World(P[0],180.));
        assert(F.World(90.,P[1])==F.World(90.,0.));
    }
    assert(FInk::Chart(.12f,0.f,0.f).A==0.f);
    const auto Light=FInk::Chart(.64f,0.f,0.f),Storm=FInk::Chart(.98f,0.f,0.f);
    assert(Light.G>Light.R && Light.G>Light.B && Storm.R>Storm.G && Storm.B>Storm.G);
    FChartLens Lens;
    FRaster Raster; FRelief Relief;
    auto Serial=[](int N,const auto& Work){for(int I=0;I<N;++I) Work(I);};
    Lens.Set(19.,96.,23.,.1,0.,false,0.);
    Raster.Project(160,96,[&](double U,double V,double& X,double& Y)
    {
        double Z;
        return Lens.Inverse((U-.5)*160.,(V-.5)*96.,126.,X,Y,Z);
    },Serial);
    auto Render=[&](double Time,bool Cinema)
    {
        std::vector<std::uint8_t> Bytes;
        Raster.Paint(W,Relief,1798329600.,Time,23.f,0.f,Cinema,[&](int,FInk P)
        {
            for(float Channel:{P.R,P.G,P.B,P.A})
            {
                assert(Channel>=0.f && Channel<=1.f);
                Bytes.push_back(std::uint8_t(Channel*255.f+.5f));
            }
        },Serial);
        return Bytes;
    };
    const auto Original=Render(23.,false);
    assert(Original!=Render(23.,true));
    assert(Original!=Render(626.,false));
    assert(Original==Render(23.,false));
    assert(Original!=Render(26540.,false));
    assert(Original==Render(23.,false));
    std::puts("Planning weather, chart colours, cyclic longitude and replay passed.");
}
