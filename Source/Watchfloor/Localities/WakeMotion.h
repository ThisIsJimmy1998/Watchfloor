#pragma once
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <string_view>

// The wave spacing follows vessel speed. The foam texture has its own
// watch clock. The renderer never feeds either value back to the simulation.
namespace WatchWake
{
inline int Steps(std::string_view Key,std::string_view Part)
{
    // yulin-harbour.js pose() rounds to half knots during the harbour
    // passage. scenes-sea.js company() switches wakes in tenths at sea.
    if(Key=="SORTIE" && Part=="fixed") return 2;
    if(Key=="COMBATANTS" || Key=="SAG" || Part=="moving") return 10;
    return 0;
}
inline double DrawSpeed(double Knots,int StepsPerKnot)
{
    if(StepsPerKnot<=0 || Knots<=0.) return Knots;
    return std::floor(Knots*StepsPerKnot+.5)/StepsPerKnot;
}
inline double Travel(double Seconds)
{
    // 98f2c95 target-water.js moves the longitudinal 14 m foam streak
    // by .2 cells per 200 seconds. M_Wake translates that band by .75
    // times WashTravel and all four of its noise periods repeat at 256.
    // Never reinterpret the whole watch at the new speed after a turn.
    constexpr double UnitsPerSecond=.2/200.*14./.75;
    return std::fmod(Seconds*UnitsPerSecond,256.);
}

// The old watch clock is still the slow drift of the underlying slick.
// Resolve faster local ripples in an independent periodic coordinate. Use
// the same scale for a hull throughout a voyage. Multiplying absolute time
// by the current speed would pop the entire pattern after each course leg.
struct Current
{
    double Rate=0., Offset=0.;
    double At(double Seconds) const
    {
        return std::fmod(Offset+Seconds*Rate,256.);
    }
};
inline Current Flow(double Length,std::uint32_t Seed,bool Towed)
{
    // A length-scaled estimate for the visible bubbles relative to the
    // hull. Navigation speed is conveyed by the separate crest spacing.
    const double Rate=Towed ? 1.45 : std::clamp(.185*std::sqrt(9.80665*Length),1.65,8.5);
    const std::uint32_t Mix=Seed*2654435761u;
    return {Rate,double(Mix>>8)/65536.};
}
inline double Wavelength(double MetresPerSecond)
{
    return 6.283185307179586*MetresPerSecond*MetresPerSecond/9.80665;
}
}
