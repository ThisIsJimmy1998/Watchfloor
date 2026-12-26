// clang++ -std=c++20 -O2 -ISource/Watchfloor Tests/WeatherStageTests.cpp -o /tmp/weather-stage
#include "WeatherInk.h"
#include "ChartLens.h"
#include <cassert>
#include <cstdio>
using namespace WatchWeather;

static void TickTests()
{
    for(int Speed:{1,10,50,100,1000})
    {
        const double Period=Speed>=100?.075:Speed>=10?.10:.15;
        double MaxLag=0.,MaxAtPublish=0.;
        int Count=0;
        for(int Sign:{-1,1}) for(int Hz:{24,30,59,60,90,120,144}) for(bool Jitter:{false,true})
        {
            const int Rate=Sign*Speed;
            FWeatherStage Stage;
            double Shown=42000.,Now=Shown,Next=-1.;
            int Done=0;
            for(int Tick=0;Tick<25*Hz;++Tick)
            {
                Now+=double(Rate)/Hz*(Jitter?.72+.04*((13*Tick+3)%15):1.);
                auto S=Stage.Step(Now,Shown,Rate,338,true);
                assert(S.First==Done && S.End>=Done && S.End<=338);
                if(Done) assert(Next==S.Time);
                if(S.Publish)
                {
                    assert(S.End==338 && (Now-S.Time)*Sign>=0.);
                    Shown=S.Time;
                    MaxAtPublish=std::max(MaxAtPublish,(Now-Shown)/Rate);
                    Done=0;
                }
                else
                {
                    assert((S.Time-Now)*Sign>0.);
                    Done=S.End;
                    Next=S.Time;
                }
                double Lag=(Now-Shown)/Rate;
                assert(Lag>=0. && Lag<=Period+1.e-9);
                MaxLag=std::max(MaxLag,Lag);
                ++Count;
            }
        }
        std::printf("%4dx %d signed ticks, max age %.3f ms, max at upload %.3f ms\n",Speed,Count,1000.*MaxLag,1000.*MaxAtPublish);
    }
}

static void InterruptTests()
{
    FWeatherStage Stage;
    constexpr int Pairs=47;
    auto Half=[&](){auto S=Stage.Step(600.07,600.,1,Pairs,true);
        assert(S.First==0 && S.End>0 && S.End<Pairs && !S.Publish);};
    auto Immediate=[&](double Now,int Rate,bool Stable){
        auto S=Stage.Step(Now,600.,Rate,Pairs,Stable);
        assert(S.Publish && !S.First && S.End==Pairs && S.Time==Now);
    };
    Half(); Immediate(600.07,0,true);      // Pause
    Half(); Immediate(600.07,-1,false);    // Direction
    Half(); Immediate(600.07,1000,false);  // Playback speed
    Half(); Immediate(600.07,1,false);     // View, resize, P even under H
    Half(); Immediate(600.06,1,true);      // Rewind into partial frame
    Half(); Immediate(599.92,1,true);      // Backwards seek
    Half(); Immediate(1802.,1,true);       // Forward seek
    Half(); auto Same=Stage.Step(600.,600.,1,Pairs,true);
    assert(!Same.Publish && Same.First==Same.End);
    Half(); auto Frozen=Stage.Step(600.07,600.,1,Pairs,true);
    assert(!Frozen.Publish && Frozen.First==Frozen.End);
    auto Upper=Stage.Step(86400.,86399.98,1,Pairs,true);
    assert(Upper.Publish && Upper.Time==86400.);
    auto Lower=Stage.Step(0.,.02,-1,Pairs,true);
    assert(Lower.Publish && Lower.Time==0.);
}

static void PixelTests()
{
    FWeather Field;
    Field.Seed=38529u; Field.Base=.38; Field.Gain=2.3; Field.East=.201; Field.North=-.123; Field.Count=1;
    Field.Systems[0]={EKind::Typhoon,19,126,.05,-.1,-99,999,1,296,0,0,0,0,.19,.31};
    FRaster Full,Sliced;
    FRelief Relief;
    auto Serial=[](int N,const auto& Fn){for(int I=0;I<N;++I) Fn(I);};
    FChartLens Lens;
    for(int Pairs:{1,2,3,4,5,6,7,8,9,21,33,46,47,48,50,52,338,450})
    {
        int W=180,H=2*Pairs;
        Lens.Set(19.,H,23.,.1,0.,false,0.);
        auto Inverse=[&](double X,double Y,double& U,double& V){
            double Z;
            return Lens.Inverse((X-.5)*W,(Y-.5)*H,126.,U,V,Z);
        };
        Sliced.Project(W,H,Inverse,Serial);
        Full.Project(W,H,Inverse,Serial);
        for(double Time:{600.1,599.95})
        {
            std::vector<float> A(W*H*4),B(W*H*4,-1.f);
            auto Target=[](auto& V){return [&V](int K,FInk C){
                V[4*K]=C.R; V[4*K+1]=C.G; V[4*K+2]=C.B; V[4*K+3]=C.A;
            };};
            Full.Paint(Field,Relief,1798329600.,Time,23.f,1.f,false,Target(A),Serial);
            Sliced.Paint(Field,Relief,1798329600.,422.3,23.f,1.f,false,Target(B),Serial,0,Pairs/2);
            for(int I=0;I<Pairs;I+=3)
                Sliced.Paint(Field,Relief,1798329600.,Time,23.f,1.f,false,Target(B),Serial,I,std::min(I+3,Pairs));
            assert(A==B);
        }
    }
}
int main()
{
    TickTests(); InterruptTests(); PixelTests();
    std::puts("Weather deadlines, interruptions, exact float channels and row coverage passed.");
}
