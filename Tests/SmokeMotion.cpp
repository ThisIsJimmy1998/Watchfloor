// Feed the original-geometry comparator in smoke-motion.mjs. C++17, no engine.
#include "../Source/Watchfloor/Localities/SmokeMotion.h"
#include <array>
#include <chrono>
#include <cstdio>
#include <cstdlib>

namespace
{
struct Screen {int R,N;};
constexpr Screen Sites[]={{300,14},{220,9},{520,16},{420,12},{190,8},{560,24},{380,14},{420,14}};
constexpr float Times[]={0.f,3660.f,10815.f,11923.5f,23770.f,23778.f,62153.75f,86399.875f,23770.f};

template<class T> void Emit(const T& V)
{
    if(std::fwrite(&V,sizeof(V),1,stdout)!=1)std::abort();
}
void Timing()
{
    using namespace WatchSmoke;
    using Clock=std::chrono::steady_clock;
    constexpr int Frames=301;
    std::array<double,Frames> US{};
    double Checksum=0.;
    for(int Frame=0;Frame<Frames;++Frame)
    {
        const auto Start=Clock::now();
        // All 676 billboards in DREDGE. Include fresh shader seeds each read.
        for(int J=5;J<8;++J)
        {
            const int Count=Sites[J].N*13;
            for(int I=0;I<Count;++I)
            {
                const auto P=Sample(Seed(Sites[J].R,Count,I),23770.f+Frame/30.f,false);
                Checksum+=P.East+P.South+P.Height+P.Radius+P.Opacity+P.Tone;
            }
        }
        US[Frame]=std::chrono::duration<double,std::micro>(Clock::now()-Start).count();
    }
    std::sort(US.begin(),US.end());
    std::fprintf(stderr,"676 puffs. CPU seeds + motion only, %.2f us median and %.2f us p95, check %.0f.\n",
        US[Frames/2],US[Frames*95/100],Checksum);
}
}

int main()
{
    using namespace WatchSmoke;
    static_assert(sizeof(FParticle)==7*sizeof(float)&&sizeof(FPuff)==6*sizeof(float));
    double Area=0.;
    for(int K=0;K<Sides;++K)
    {
        const FCorner P=Edge[K],Q=Edge[(K+1)%Sides];
        Area+=(P.U*Q.V-P.V*Q.U)*.5;
    }
    if(Area<=0. || Area>Resolution*Resolution*.67) std::abort();
    for(int Y=0;Y<Resolution;++Y)
        for(int X=0;X<Resolution;++X)
        {
            const auto Byte=Texel(X,Y);
            if(Byte)for(int K=0;K<Sides;++K)
            {
                const FCorner P=Edge[K],Q=Edge[(K+1)%Sides];
                // Entire two-texel support, not only the occupied centre.
                for(double U:{X-.5,X+1.5})for(double V:{Y-.5,Y+1.5})
                    if((Q.U-P.U)*(V-P.V)<=(Q.V-P.V)*(U-P.U))std::abort();
            }
            Emit(Byte);
        }
    std::fprintf(stderr,"Transparent margin reduction %.3f%%.\n",100.*(1.-Area/(Resolution*Resolution)));
    for(auto Site:Sites)
        for(int I=0;I<Site.N*13;++I)
        {
            const auto Particle=Seed(Site.R,Site.N*13,I);
            Emit(Particle);
            for(float Seconds:Times)for(bool IR:{false,true})Emit(Sample(Particle,Seconds,IR));
        }
    Timing();
}
