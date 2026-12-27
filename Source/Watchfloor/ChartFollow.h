#pragma once
#include "ChartLens.h"
#include <array>

// Invert the live lens at a sparse set of positions and find corresponding
// pixels in the last complete projection. Narrow edge cells avoid wrapping.
struct FChartFollow
{
    static constexpr int NX=12,NY=8,Stride=NX+3,Count=Stride*(NY+3);
    struct FPoint {float X,Y,U,V;};
    std::array<FPoint,Count> Grid;
    static double Axis(int I,int Steps,double Length,double Start=4.)
    {
        if(!I) return 0.;
        if(I==Steps+2) return Length;
        return Start+(Length-4.-Start)*(I-1)/Steps;
    }
    bool Build(const FChartLens& Base,double BaseLon,const FChartLens& Live,double LiveLon,
               double Width,double Height)
    {
        if(Width<64. || Height<64.) return false;
        // In a steep orbit most of the upper canvas can be sky. Keep
        // it fixed. Spend the same number of cells on the visible Earth.
        double Top=4.;
        if(Live.Sp>std::sin(.82))
        {
            double Bottom=Height-4.;
            for(int Pass=0;Pass<9;++Pass)
            {
                const double Y=(Top+Bottom)*.5;
                double E,N,V,F,Limb;
                if(Live.Surface(0.,Y-.5*Height,E,N,V,F,Limb)) Bottom=Y;
                else Top=Y;
            }
            if(Bottom>Height-36.) return false;
        }
        int Hits=0;
        for(int J=0;J<=NY+2;++J) for(int I=0;I<=NX+2;++I)
        {
            const double X=Axis(I,NX,Width),Y=Axis(J,NY,Height,Top);
            const double U=X-.5*Width,V=Y-.5*Height;
            double A,B,Z,M,N;
            double DX=0.,DY=0.;
            if(Live.Inverse(U,V,LiveLon,A,B,Z) &&
               Base.Plot(90.-180.*B,360.*A-180.-BaseLon,0.,M,N,Z))
            {
                DX=M-U;
                DY=N-V;
                // Never stretch a cached map through a seek or a large turn.
                if(!(std::abs(DX)<3. && std::abs(DY)<3.)) return false;
                ++Hits;
            }
            Grid[J*Stride+I]={float(X),float(Y),
                float(std::clamp(X+DX,.5,Width-.5)/Width),
                float(std::clamp(Y+DY,.5,Height-.5)/Height)};
        }
        return Hits>Count/2;
    }
};
