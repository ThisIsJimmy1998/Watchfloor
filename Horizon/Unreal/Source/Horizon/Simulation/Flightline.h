#pragma once

#include <cmath>
#include <limits>

namespace Reef {

struct Traffic {
    double x, y, z;           // metres, runway centreline +X
    double pitch, roll;       // degrees, positive pitch raises the nose
    double speed, throttle;   // metres per second, normalized thrust command
    bool visible;
    int flight;               // zero-based departure index
};

namespace FlightlineDetail {
inline constexpr double Period = 90.0;
inline constexpr double Lift = 18.5;
inline constexpr double MainGearAft = 1.26;
inline constexpr double MainRadius = 0.345;
inline constexpr double Rad = 0.017453292519943295;

// Quintic easing with zero first and second derivatives at both ends.
inline double Ease(double t, double start, double finish) {
    if (t <= start) return 0.0;
    if (t >= finish) return 1.0;
    const double u = (t-start)/(finish-start);
    return u*u*u*(10.0+u*(6.0*u-15.0));
}

inline double LocalTime(double seconds) {
    return seconds>=0.0 && std::isfinite(seconds) ? std::fmod(seconds,Period) : -1.0;
}
}

// For a translucent or dithered material. Opaque callers can just use visible.
inline double DepartureOpacity(double seconds) {
    const double t = FlightlineDetail::LocalTime(seconds);
    return t<0.0 ? 0.0 : 1.0-FlightlineDetail::Ease(t,58.0,68.0);
}

// Visual approximation, sampled at simulation time without accumulating frame error.
// The rollout and initial climb share position, velocity and forward acceleration
// at liftoff. The wheel path is the reference until the nose finishes rotating.
inline Traffic Departure(double seconds) {
    using namespace FlightlineDetail;
    const double t = LocalTime(seconds);
    if (t<0.0) return {};

    // Integrated ground acceleration. Increasing drag softens the acceleration
    // as the aircraft approaches rotation speed.
    const double ground = t<Lift ? t : Lift;
    const double g2 = ground*ground;
    const double run = g2*(2.325-0.00025*g2);
    const double v0 = ground*(4.65-0.001*g2);
    const double air = t-ground;
    constexpr double tau = 23.0;
    constexpr double gain = tau*(4.65-0.003*Lift*Lift);
    const double rise = -std::expm1(-air/tau);
    const double forward = v0+gain*rise;
    const double distance = v0*air+gain*(air-tau*rise);

    // Ease into a 9-degree flight path over the first few hundred metres.
    const double slope = std::tan(9.0*Rad);
    const double climb = -std::expm1(-distance/235.0);
    const double height = slope*(distance-235.0*climb);
    const double pitch = 13.5*Ease(t,16.0,21.0)-2.0*Ease(t,25.0,38.0);
    const double angle = pitch*Rad;
    const double roll = Ease(t,22.0,27.0)*(0.88*std::sin(0.85*air)+0.42*std::sin(1.63*air));
    const double throttle = 0.92+0.08*Ease(t,0.0,1.5)-0.21*Ease(t,28.0,36.0);

    // Keep the main axle one tire radius above the pavement until liftoff.
    const double x = -1000.0+run+distance+MainGearAft*(std::cos(angle)-1.0)+MainRadius*std::sin(angle);
    const double z = 4.0+height+MainGearAft*std::sin(angle)+MainRadius*(1.0-std::cos(angle));
    const double speed = std::hypot(forward,forward*slope*climb);
    constexpr int maxFlight = (std::numeric_limits<int>::max)();
    const int index = seconds/Period>=maxFlight ? maxFlight : int(seconds/Period);
    return {x,0.0,z,pitch,roll,speed,throttle,t<68.0,index};
}
}
