#pragma once
#include <algorithm>
#include <cmath>
#include <cstdint>

// Geometry and shader parameters from 98f2c95 target-vehicles.js.
// A seek and a paused watch use the same closed form.
// Float32 attributes match smokeGeometry's packed arrays.
namespace WatchSmoke
{
inline double Hash(std::uint32_t A,std::uint32_t B,std::uint32_t C=0)
{
    auto V=A*0x27d4eb2du ^ B*0x165667b1u ^ C*0x9e3779b1u;
    V=(V^(V>>15))*0x85ebca6bu;
    V=(V^(V>>13))*0xc2b2ae35u;
    return double(V^(V>>16))/4294967296.;
}
inline double Hermite(double V){ return V*V*(3.-2.*V); }
inline double Lerp(double U,double V,double Mix){ return U+(V-U)*Mix; }
inline double Lump(double U,double V)
{
    const unsigned I=unsigned(U),J=unsigned(V);
    const double A=Hermite(U-I),B=Hermite(V-J);
    return Lerp(Lerp(Hash(71,I,J),Hash(71,I+1,J),A),
        Lerp(Hash(71,I,J+1),Hash(71,I+1,J+1),A),B);
}
constexpr int Resolution=64;
// Trim only fully transparent margins of each camera-facing disc. The
// comparator verifies this octagon encloses the bilinear support of every
// original texel. These are pixel edges, ordered counterclockwise.
struct FCorner { double U,V; };
inline constexpr FCorner Edge[]={{64.,42.},{32.,63.5},{15.,60.},{3.,43.},
    {9.5,12.},{28.,0.},{45.,3.},{64.,32.}};
constexpr int Sides=int(sizeof(Edge)/sizeof(FCorner));
inline std::uint8_t Texel(int X,int Y)
{
    const double U=2.*X/(Resolution-1)-1.,V=2.*Y/(Resolution-1)-1.;
    const double A=std::atan2(V,U);
    const double R=std::hypot(U,V)/(.8+.12*std::sin(3.*A+1.)+.08*std::sin(7.*A));
    const double Mask=std::pow(Hermite(std::max(0.,1.-R)),.55)*(.82+.18*Lump(X/9.,Y/9.));
    return std::uint8_t(255.*Mask+.5);
}
struct FParticle
{
    float East,South,Height,Phase,Radius,Span,Rate;
};
inline FParticle Seed(double R,int Count,int Index)
{
    const double A=Index*2.39996,D=R*.86*std::sqrt((Index+.5)/Count);
    const double Size=R*(.2+.15*Hash(81,Index)),Length=R*1.1;
    const double Base=6.+std::pow(Hash(82,Index),1.5)*std::min(70.,R*.22)+Size*.12;
    return {float(std::cos(A)*D),float(std::sin(A)*D*.72),float(Base),
            float(Hash(83,Index)),float(Size),float(Length),float((3.5/Length)*(.7+.6*Hash(84,Index)))};
}
struct FPuff
{
    float East,South,Height,Radius,Opacity,Tone;
};
inline FPuff Sample(const FParticle& Seedling,float Seconds,bool Infrared)
{
    // Reproduce the packed vertex shader's two separate float operations,
    // including wraparound at the end of a puff's life.
    const float Clock=Seedling.Phase+Seconds*Seedling.Rate;
    const float Age=Clock-std::floor(Clock),Travel=(Age-.5f)*Seedling.Span;
    const float Rise=Seedling.Height+Age*Seedling.Radius*.5f;
    const float Tint=Seedling.Phase*7.31f;
    return {Seedling.East+.92f*Travel,Seedling.South-.39f*Travel,Rise,
        Seedling.Radius*(.62f+.6f*Age),
        (Infrared?.24f:.85f)*std::pow(std::sin(3.14159f*Age),.7f),
        std::min(1.12f,.8f+.3f*(Tint-std::floor(Tint))+.12f*Rise/(Seedling.Radius+1.f))};
}
}
