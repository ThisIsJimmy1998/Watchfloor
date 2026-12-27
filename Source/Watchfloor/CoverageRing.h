#pragma once
#include "ChartLens.h"
#include <array>

// The collector's 2 km annulus in coverage.js. Work in physical pixels so
// a tilted, moving rim gets the same antialiasing at every display scale.
namespace WatchCoverage
{
inline double Ramp(double A,double B,double Value)
{
    const double U=std::clamp((Value-A)/(B-A),0.,1.);
    return U*U*(3.-2.*U);
}

struct FArc
{
    struct FDirection
    {
        double E,N,V;
        FDirection operator+(FDirection B) const {return {E+B.E,N+B.N,V+B.V};}
        FDirection operator*(double K) const {return {E*K,N*K,V*K};}
    };
    struct FSection
    {
        double X=0.,Y=0.,NX=0.,NY=0.,Radius=0.,Pixel=0.,Mask=0.,Feather=0.,CoreWidth=0.;
        // One radial derivative in screen pixels. Wider diagonals retain
        // their opacity between fragment centres, as in fwidth(length(p)).
        double Width() const {return CoreWidth;}
        double Extent() const {return std::max(Feather,1.25*Width());}
        double Ticks() const {return Mask*(1.-Ramp(.018,.055,Pixel));}
        static constexpr int Half=7,Points=2*Half+1;
        template<class TPoint> void Profile(TPoint Point) const
        {
            const double W=Width(),R=1.25*W,D=Extent()-R;
            const double Stops[Half+1]={0.,.25*W,.5*W,W,R,R+.27*D,R+.73*D,R+D};
            for(int I=0;I<=Half;++I)
            {
                const double Offset=Stops[I];
                const double Core=1.-Ramp(.25*W,1.25*W,Offset);
                const double Haze=1.-Ramp(0.,Feather,Offset);
                const float Alpha=float(Mask*(.36*Core+.075*Haze));
                Point(Half+I,X+NX*Offset,Y+NY*Offset,Alpha);
                if(I) Point(Half-I,X-NX*Offset,Y-NY*Offset,Alpha);
            }
        }
    };

    const FChartLens& Lens;
    FDirection Center,East,North;
    double SA,CA;
    static constexpr double RimAltitude=2.;
    FArc(const FChartLens& Camera,double Lat,double RelativeLon,double Km):Lens(Camera)
    {
        const double Phi=Lat*Lens.Rad,L=RelativeLon*Lens.Rad;
        const double S=std::sin(Phi),C=std::cos(Phi),D=std::sin(L),B=std::cos(L);
        Center={C*D,Lens.C*S-Lens.S*C*B,Lens.S*S+Lens.C*C*B};
        East={B,Lens.S*D,-Lens.C*D};
        North={-S*D,Lens.C*C+Lens.S*S*B,Lens.S*C-Lens.C*S*B};
        SA=std::sin(Km/6371.0088);
        CA=std::cos(Km/6371.0088);
    }
    bool At(double Angle,double Scale,double OriginX,double OriginY,FSection& Out) const
    {
        const double S=std::sin(Angle),C=std::cos(Angle);
        const auto P=Center*CA+(North*C+East*S)*SA;
        double X,Y,Facing;
        if(!Lens.Screen(P.E,P.N,P.V,RimAltitude,X,Y,Facing) || Facing<=0.) return false;
        // Differentiate the same perspective division along the circle
        // and radially. No adjacent-pixel sampling or second map texture.
        const double R=Lens.Earth+RimAltitude*Lens.Km;
        const auto Depth=[&](FDirection V){return Lens.Cp*V.V-Lens.Sp*(Lens.Sh*V.E+Lens.Ch*V.N);};
        const double Factor=Scale*R/(Lens.Depth-R*Depth(P));
        const auto Slope=[&](FDirection V,double& U,double& W)
        {
            U=Factor*(Lens.Focus*(Lens.Ch*V.E-Lens.Sh*V.N)+X*Depth(V));
            W=Factor*(-Lens.Focus*(Lens.Sp*V.V+Lens.Cp*(Lens.Sh*V.E+Lens.Ch*V.N))+Y*Depth(V));
        };
        double DX,DY,RX,RY;
        Slope((East*C+North*(-S))*SA,DX,DY);
        Slope(P+Center*(-1./CA),RX,RY);
        const double Length=std::sqrt(DX*DX+DY*DY);
        if(Length<1.e-6) return false;
        const double NX=DY/Length,NY=-DX/Length;
        const double Radius=std::max(1.e-6,std::abs(NX*RX+NY*RY));
        const double Span=std::abs(NX)+std::abs(NY),Pixel=Span/Radius;
        // At grazing angles the inside of a wide stroke can fold over
        // itself. Limit the feather to half the local curvature radius.
        // The perspective term parallel to the tangent drops out here.
        double AX,AY;
        Slope(Center*CA+P*(-1.),AX,AY);
        const double Bend=Length*Length/std::max(1.e-6,std::abs(NX*AX+NY*AY));
        const double Feather=std::min({.1*Radius,.5*Bend,24.*Scale});
        Out={(OriginX+X)*Scale,(OriginY+Y)*Scale,NX,NY,Radius,Pixel,
             Ramp(.02,.23,Facing)*(1.-Ramp(.07,.16,Pixel)),Feather,std::min(.4*Bend,Span)};
        return true;
    }
};
}
