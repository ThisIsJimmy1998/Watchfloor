#pragma once
#include <cmath>

// The first eight pavement slots are shared with aircraft. At most four
// can go to ground equipment, nearest first. Keep ties in source order.
namespace StandShade
{
struct Vehicle
{
    double X,Y,Angle,Length,Width,Distance,Strength;
};
struct Nearest
{
    Vehicle Items[4]{};
    int Count=0;
    void Consider(double X,double Y,double Angle,double Length,double Width,double EyeX,double EyeY)
    {
        const double D=std::hypot(X-EyeX,Y-EyeY);
        if(!(D<500.) || !(Length>0.) || !(Width>0.) || !std::isfinite(Angle)) return;
        const double T=D<=250.?0.:(D-250.)/250.;
        int Index=Count;
        while(Index>0 && D<Items[Index-1].Distance) --Index;
        if(Index==4) return;
        if(Count<4) ++Count;
        for(int J=Count-1;J>Index;--J) Items[J]=Items[J-1];
        Items[Index]={X,Y,Angle,Length,Width,D,1.-T*T*(3.-2.*T)};
    }
    template<class String>
    void Collect(const String& Type,const String& State,double X,double Y,double Yaw,double EyeX,double EyeY)
    {
        const double Cos=std::cos(Yaw),Sin=std::sin(Yaw);
        const auto Place=[&](double U,double V,double Turn,double L,double W)
        {
            // Source positive yaw turns toward negative Z. Unreal positive
            // yaw turns from the aircraft nose toward the starboard wing.
            Consider(X+Cos*U-Sin*V,Y+Sin*U+Cos*V,Yaw-Turn,L,W,EyeX,EyeY);
        };
#include "StandOffsets.inl"
    }
};
}
