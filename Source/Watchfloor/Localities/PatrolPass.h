#pragma once
#include <algorithm>
#include <cmath>

// The optical site renderer compresses slant range but keeps the width
// of the target plane in metres. Project a nearby formation through that
// same lens. These are visual offsets, never map tracks or evidence.
namespace WatchEscort
{
struct Lens
{
    double Age=-1., Extent=0., Span=0., Range=0.;
    double East=0., South=0., Bearing=0., Pitch=0.;
};

struct Pose
{
    double Depth, Across, Above, Yaw, Pitch, Roll;
};

inline Pose At(const Lens& L,int Wing)
{
    constexpr double Rad=.017453292519943295;
    // At a nominal 4.2 km cue the two visual ranges are 4.4% and
    // 6.2% of the collector's slant. Use the authored extent here,
    // not the current zoom. Panning and zooming can lose the pair.
    const double Fraction=std::clamp(185./std::max(1.,L.Extent),.024,.19)*(1.+.41*Wing);
    const double Width=Fraction*L.Extent;
    const double Sin=std::sin(L.Bearing*Rad),Cos=std::cos(L.Bearing*Rad);
    const double Right=L.East*Cos+L.South*Sin;
    const double Up=(L.East*Sin-L.South*Cos)*std::sin(-L.Pitch*Rad);
    // Bank back past the cue with a stagger in height and trail. A
    // continuous turn still works in the widest search lens. Every
    // pose follows watch time, including pause and a mid-pass reload.
    const double T=L.Age,Phase=T*Rad*(180./42.);
    const double Arc=std::sin(Phase),Side=std::cos(Phase),Arc2=Arc*Arc;
    const double U=Arc*(.74+Arc2*(.235+Arc2*Arc2*Arc2))-(.09+.204*Wing)*Side;
    const double V=.056+.057*Wing+.013*std::sin(.46*T+.91*Wing);
    const double Depth=Fraction*(1.+.13*Arc2+.042*Arc);
    return {L.Range*Depth,Width*U-Right*Depth,Width*V-Up*Depth,
        Side*(48.+18.*Arc*Side-6.*Wing),3.+2.*std::sin(.31*T+.6*Wing),
        Side*(23.+13.*std::cos(.30*T+.7*Wing))};
}
}
