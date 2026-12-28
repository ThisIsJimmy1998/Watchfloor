#pragma once
#include <algorithm>
#include <cmath>

namespace WatchLens
{
// The cue can frame a moving contact more widely than the authored extent.
// Step from the displayed span and never store travel beyond either end stop.
inline float StepSiteZoom(double Span,double Extent,double Narrow,double Wide,double Factor)
{
    const double Next=std::clamp(Span/std::max(.01,Factor),Narrow,Wide);
    return std::clamp(float(Extent/Next),.025f,128.f);
}

inline double SiteRange(double Span,bool Plan)
{
    return std::clamp(Span*(Plan?2.2:1.14),550.,15000.);
}

struct GroundOffset { double East=0.,South=0.; bool Valid=false; };

// Intersect the displayed ray with the same horizontal datum as the
// evidence ruler. U and V are expressed as fractions of viewport width,
// positive to the right and down, measured from the centre.
inline GroundOffset GroundAt(double U,double V,double Span,double Azimuth,double Pitch,bool Plan)
{
    if(!(Span>0.)) return {};
    constexpr double Rad=.017453292519943295;
    const double Bearing=Azimuth*Rad, Dip=-Pitch*Rad;
    const double S=std::sin(Dip),C=std::cos(Dip);
    const double Depth=S+V*Span*C/SiteRange(Span,Plan);
    // Ignore sky and grazing rays instead of jumping to a distant point.
    if(!(Depth>.01)) return {};
    const double Across=U*Span*S/Depth, Ahead=-V*Span/Depth;
    return {std::cos(Bearing)*Across+std::sin(Bearing)*Ahead,
            std::sin(Bearing)*Across-std::cos(Bearing)*Ahead,true};
}
}
