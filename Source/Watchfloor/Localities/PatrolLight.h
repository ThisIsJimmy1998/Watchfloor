#pragma once
#include <algorithm>
#include <cmath>

// Aircraft lights from Watchfloor 98f2c95 frontend/src/blue-aircraft.js.
// Keep the optical profile independent of meshes and simulation time so
// the same lamp can be checked at any range, zoom, phase or resolution.
namespace PatrolLight
{
inline double Fade(double A,double B,double X)
{
    const double K=std::clamp((X-A)/(B-A),0.,1.);
    return K*K*(3.-2.*K);
}
struct Atmosphere
{
    double Night,Dim,Rain;
    Atmosphere(double Elevation,double Cloud)
    {
        Night=Fade(0.,.15687,.05234-std::sin(Elevation*.017453292519943295));
        // The field supplies cloud cover. Reuse the original fixed-cover
        // approximation in weather-visuals.js instead of changing weather.
        const double K=.5-std::sin(std::asin(1.-2.*std::clamp(Cloud,0.,1.))/3.);
        Rain=Fade(.62,.88,.12+.68*K);
        Dim=std::max(Rain,.83*Fade(.63,.98,Cloud));
    }
};
inline double Scale(double HalfSpan) { return std::clamp(.783+.018*HalfSpan,.89,1.214); }
inline bool Lit(int Slot,double Beat)
{
    if(Slot<3) return true;
    if(Slot==3) return Beat<.12;
    return (Beat>.55 && Beat<.62) || (Beat>.70 && Beat<.77);
}
struct Profile
{
    double Size,Diameter,Flash;
    Profile(int Slot,double ProjectedMetres,double Height,const Atmosphere& Sky)
    {
        constexpr double Width[]={1.1,1.1,1.,1.8,1.7,1.7};
        Size=Width[Slot]*ProjectedMetres;
        Flash=Slot>=3?1.:0.;
        const double Halo=std::min(4.61+Size*.539,10.42+.0052*Height)+2.41*Flash;
        const double Day=std::clamp(Size*.39,1.65,6.);
        Diameter=Day+(Halo*(1.+.167*Sky.Rain)-Day)*std::max(Sky.Night,.654*Sky.Dim);
    }
    // The existing premultiplied, depth-tested light material emits
    // vertex RGB additively. Bake the radial profile into a few rings.
    double Channel(double Value,double Radius,const Atmosphere& Sky) const
    {
        if(Radius>=1.) return 0.;
        const double R2=Radius*Radius;
        const double Core=std::exp(-(4.8+20.2*Fade(1.,11.,Size))*R2);
        const double Halo=(.28+.103*Flash+.113*Sky.Rain)*std::exp((-4.34+.763*Sky.Rain)*R2)*(1.-R2);
        const double Power=.32+.68*std::max(Sky.Night,.729*Sky.Dim);
        const double Range=std::clamp(Size*.538,.38+.322*std::max(Sky.Night,.438*Sky.Dim),1.);
        const double Dye=Value+(Value*Value-Value)*.744*Sky.Night;
        const double Light=Dye+(1.-Dye)*Core*(.26-.176*Sky.Night);
        return Light*(1.+1.65*Flash*Core)*std::min(1.,1.15*Core+Halo)*Power*Range;
    }
};
}
