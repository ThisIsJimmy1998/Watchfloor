#pragma once
#include <algorithm>
#include <cmath>

// The watch supplies topocentric angles in degrees. An absent moon keeps
// fixed studio, radar, infrared and photographic lighting paths unchanged.
struct FNavigationLight
{
    double Elevation=-100., Bearing=0., Fraction=0.;

    bool Active() const { return Elevation>=-90. && Elevation<=90.; }

    static double Fade(double Start,double End,double Value)
    {
        const double K=std::clamp((Value-Start)/(End-Start),0.,1.);
        return K*K*(3.-2.*K);
    }
    static double Day(double Sun) { return Fade(-5.,12.,Sun); }
    static double Gain(double Sun,bool Field)
    {
        return 1.8+Day(Sun)*((Field?-.10:-.73)-1.8);
    }
    // The physical sun continues through the horizon. Ease its direct
    // contribution to zero so a low sun cannot light geometry from below.
    // Diffuse light scattered by the upper atmosphere outlasts the direct
    // beam. Limit this term to forward optical views during twilight.
    static double Twilight(double Sun)
    {
        return Fade(-7.,-.5,Sun)*(1.-Fade(.5,9.,Sun));
    }
    static double SunPower(double Sun) { return Fade(-3.,0.,Sun); }
    double MoonPower(double Sun,double Cloud) const
    {
        if(!Active()) return 0.;
        const double Disc=std::clamp(Fraction,0.,1.);
        const double Altitude=std::max(0.,std::sin(Elevation*0.017453292519943295));
        const double Air=Altitude/(.19+.81*Altitude);
        const double Clear=1.-.86*std::clamp(Cloud,0.,1.);
        return .092*Disc*Disc*Air*Clear*(1.-Fade(-6.,2.,Sun));
    }
};
