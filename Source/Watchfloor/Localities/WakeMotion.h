#pragma once
#include <cmath>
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
}
