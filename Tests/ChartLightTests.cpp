// Build with clang++ -std=c++20 -O2 -ISource/Watchfloor Tests/ChartLightTests.cpp
#include "ChartLight.h"
#include <cassert>
#include <chrono>
#include <cstdio>
#include <vector>

using namespace WatchWeather;

int main()
{
    // Verify the real blend and cache policy through a complete watch, then
    // reverse and scrub it. No renderer or local exercise files needed.
    int Lower=-1,Upper=-1;
    int First=0,Second=0,Builds=0;
    auto CheckClock=[&](double T)
    {
        const auto Alpha=FChartLight::Blend(T,Lower,Upper,First,Second,[&](int Step,int)
        {
            assert(Step>=0 && Step<=288);
            ++Builds;
            return 1+Step;
        });
        const double Sample=First-1.+Alpha*(Second-First);
        assert(std::abs(Sample*300.-T)<.00001);
    };
    const auto Start=std::chrono::steady_clock::now();
    for(int T=0;T<=86400;++T) CheckClock(double(T));
    assert(Builds==289);
    for(int T=86400;T>=0;--T) CheckClock(double(T));
    assert(Builds==576);
    for(double T:{25.125,14.255,0.,622.316,250.45,18492.29,86400.,0.}) CheckClock(T);
    std::printf("172802 forward and reverse clock samples, 8 fractional seeks in %.2f ms\n",
                std::chrono::duration<double,std::milli>(std::chrono::steady_clock::now()-Start).count());

    // Emulate a rotating sun in a local east/north/up frame. Across all
    // five-minute boundaries, compare interpolation to a fresh light solve
    // at the same clock instant for grazing rays, ocean, terrain and lamps.
    FChartLens Lens; Lens.Set(13.,900.,65.,.64,0.,false,0.);
    auto Read=[&](double T,double Angle,float Mu,int Style)
    {
        const double H=(T/86400.)*6.283185307179586+Angle;
        const double E=std::sin(H),Z=std::cos(H);
        const FChartLight Sky(Lens,E,0.,Z);
        if(Style==0) return Sky.Surface(Mu,float(Z),1.f,0.f,2.f,7.f,12.f);
        if(Style==1) return Sky.Surface(Mu,float(Z),0.f,0.f,46.f,86.f,59.f);
        if(Style==2) return Sky.Surface(Mu,float(Z),0.f,.48f,95.f,100.f,108.f);
        return Sky.Rim(0.,-347.,.0027);
    };
    auto Interpolate=[](FInk A,FInk B,float K)
    {
        return FInk{Mix(A.R,B.R,K),Mix(A.G,B.G,K),Mix(A.B,B.B,K),1.f};
    };
    auto Peak=[](FInk A,FInk B)
    {
        return 255.*std::max({std::abs(A.R-B.R),std::abs(A.G-B.G),std::abs(A.B-B.B)});
    };
    int Count=0;
    double Worst=0.,Sum=0.,Boundary=0.;
    for(int Type=0;Type<4;++Type) for(float Mu:{.05f,.38f,.84f,1.f})
    for(int I=0;I<288;++I)
    {
        const double Begin=I*300.;
        auto Sample=[&](double T){return Read(T,.037,Mu,Type);};
        const auto A=Sample(Begin),B=Sample(Begin+300.);
        for(int K=1;K<20;++K)
        {
            const auto Now=Sample(Begin+15.*K),Blend=Interpolate(A,B,K/20.f);
            const double Error=Peak(Now,Blend);
            Worst=std::max(Worst,Error); Sum+=Error; ++Count;
        }
        const auto Before=Interpolate(Sample(Begin-300.),A,.999999f);
        const auto After=Interpolate(A,B,.000001f);
        Boundary=std::max(Boundary,Peak(Before,After));
    }
    std::printf("%d dawn/day/dusk/night lighting checks, max %.4f, mean %.4f, worst boundary %.6f / 255\n",
                Count,Worst,Sum/Count,Boundary);
    assert(Sum/Count<.5 && Boundary<.001);
    const FChartLight Dawn(Lens,1.,0.,0.);
    assert(Dawn.Rim(0.,0.,.03).R==0.f);

    // Integer repeats wrap both flow fields across the antimeridian.
    // Test broad chart views and the highest magnification separately.
    const auto& Field=FRelief::Shared();
    double Variation=0.,Flat=0.,Error=0.,Delta=0.;
    const FChartLight Day(Lens,.6,0.,.8),Night(Lens,-.6,0.,-.8);
    for(int J=0;J<128;++J) for(int I=0;I<256;++I)
    {
        const float U=(I+.5f)/256.f,V=(J+.5f)/128.f;
        const auto Swell=Field.SeaState(U,V,85.f);
        const auto Wrapped=Field.SeaState(U+1.f,V,85.f);
        const auto Distant=Field.SeaState(U,V,.1f);
        Error=std::max(Error,double(std::abs(Wrapped.Flow-Swell.Flow)));
        Variation+=Swell.Flow*Swell.Flow;
        Flat+=Distant.Flow*Distant.Flow;
        auto Water=[&](const FChartLight& Sky,float Sun,float Sea,FRelief::FSwell Value)
        {
            return Sky.Surface(.62f,Sun,Sea,.12f,3.f,9.f,13.f,Value);
        };
        assert(Peak(Water(Day,.8f,0.f,{}),Water(Day,.8f,0.f,Swell))==0.);
        assert(Peak(Water(Night,-.8f,1.f,{}),Water(Night,-.8f,1.f,Swell))==0.);
        Delta+=Peak(Water(Day,.8f,1.f,{}),Water(Day,.8f,1.f,Swell));
    }
    std::printf("Sea flow RMS %.4f, distant %.4f, longitude wrap %.6f, day change %.3f / 255\n",
                std::sqrt(Variation/32768.),std::sqrt(Flat/32768.),Error,Delta/32768.);
    assert(Variation>Flat*1.5 && Error<.001 && Delta>32768.*.12 && Delta<32768.*3.);
}
