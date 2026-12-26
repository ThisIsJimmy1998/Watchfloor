#pragma once
#include <algorithm>
#include <cmath>

// All coordinates used here are the analyst's estimate and the displayed
// lens. No scene objects, hidden track, scoring data or decision requests.
namespace WatchCue
{
inline constexpr double Radians=0.017453292519943295, EarthKm=6371.0088;
struct Geo { double Lat,Lon; };
struct ImagePoint { double X=0,Y=0; bool Visible=false; };

// Same sphere as geo.js. Range rings are geographic, not circles drawn
// around a screen point. They can fall partly behind an oblique sensor.
inline Geo Destination(Geo Start,double Bearing,double Km)
{
    const double D=Km/EarthKm, B=Bearing*Radians, L=Start.Lat*Radians;
    const double P=std::asin(std::clamp(std::sin(L)*std::cos(D)+std::cos(L)*std::sin(D)*std::cos(B),-1.,1.));
    return {P/Radians,Start.Lon+std::atan2(std::sin(B)*std::sin(D)*std::cos(L),std::cos(D)-std::sin(L)*std::sin(P))/Radians};
}

struct Lens
{
    Geo Origin;
    double East,South,Range,Yaw,Pitch,Fov,Width,Height;

    ImagePoint Project(Geo Point) const
    {
        // world-frame.js uses azimuthal equidistant metres east and south.
        const double A=Origin.Lat*Radians, B=Point.Lat*Radians, D=(Point.Lon-Origin.Lon)*Radians;
        const double X=std::sin(D)*std::cos(B);
        const double N=std::cos(A)*std::sin(B)-std::sin(A)*std::cos(B)*std::cos(D);
        const double M=std::hypot(X,N);
        const double Z=std::sin(A)*std::sin(B)+std::cos(A)*std::cos(B)*std::cos(D);
        const double Scale=M>1e-15?EarthKm*1000.*std::atan2(M,Z)/M:0.;
        const double E=X*Scale-East, S=-N*Scale-South;
        const double Y=Yaw*Radians, P=Pitch*Radians;
        const double Along=E*std::sin(Y)-S*std::cos(Y), Across=E*std::cos(Y)+S*std::sin(Y);
        const double Depth=Range+Along*std::cos(P);
        if(!(Depth>.01 && Fov>0. && Fov<180. && Width>0. && Height>0.)) return {};
        const double K=.5*Width/(Depth*std::tan(.5*Fov*Radians));
        const double U=Width*.5+K*Across, V=Height*.5+K*Along*std::sin(P);
        return {U,V,std::isfinite(U) && std::isfinite(V)};
    }

    // Clip before dashing. A long line near the horizon must never
    // trigger an unbounded number of drawing calls.
    bool Clip(ImagePoint& A,ImagePoint& B) const
    {
        if(!A.Visible || !B.Visible) return false;
        const double DX=B.X-A.X,DY=B.Y-A.Y;
        double Lo=0.,Hi=1.;
        const auto Edge=[&](double D,double Offset)
        {
            if(D==0.) return Offset>=0.;
            const double Ratio=Offset/D;
            if(D<0.) Lo=std::max(Lo,Ratio);
            else Hi=std::min(Hi,Ratio);
            return Lo<=Hi;
        };
        if(!Edge(-DX,A.X) || !Edge(DX,Width-A.X) ||
           !Edge(-DY,A.Y-71.) || !Edge(DY,Height-90.-A.Y)) return false;
        B={A.X+Hi*DX,A.Y+Hi*DY,true};
        A={A.X+Lo*DX,A.Y+Lo*DY,true};
        return true;
    }
};
}
