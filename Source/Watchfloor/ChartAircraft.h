#pragma once
#include <cstdint>
#include <cmath>
namespace WatchPins
{
// Model order is MQ-9, MQ-4C, RQ-4, RQ-170 and RQ-180.
bool PaintAircraft(int Model,int Width,double Degrees,double Scale,std::uint8_t* RGBA);
// X/Y are the pointer pixel centre in texel space, with texel 0 centred at 0.
// Sample the same four neighbours as the translucent map texture. Transparent
// corners and faint antialias fringes leave the underlying marker accessible.
inline bool AircraftInk(const std::uint8_t* RGBA,int Width,double X,double Y)
{
    if(!(X>=0. && Y>=0. && X<Width-1 && Y<Width-1)) return false;
    const int I=int(X),J=int(Y);
    const auto* A=RGBA+4*(J*Width+I)+3;
    const auto* B=A+4*Width;
    const double U=X-I,V=Y-J;
    return (A[0]*(1.-U)+A[4]*U)*(1.-V)+(B[0]*(1.-U)+B[4]*U)*V>=64.;
}
}
