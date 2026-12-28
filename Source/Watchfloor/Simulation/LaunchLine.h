#pragma once
#include <algorithm>
#include <cmath>

// Metres forward from the threshold and to its right. Tangents follow the
// same links as FlightWorld's Lane ribbons. The first point is behind the
// solid hold markings, the final tangent is exactly down the runway.
namespace WatchLaunch {
struct Point { double x,y; };
struct Pose { double x,y,yaw; };
struct Link {
    Point start,bend,control1,control2,end;
};
inline constexpr Link Paths[]={
    {{36.42,-100.},{37.70,-19.},{37.87,-8.51},{46.34,0.},{56.84,0.}}, // Basa 21
    {{-17.81,-109.},{-17.,-26.},{-16.88,-13.},{-2.,0.},{20.,0.}},     // Bautista 09
    {{112.,130.31},{166.,71.07},{197.,37.06},{179.,0.},{218.,0.}}       // Andersen 06R
};
inline double RollStart(int field) { return std::max(35.,Paths[field].end.x); }
inline Pose At(const Link& line,double t) {
    const auto& a=line.bend; const auto& b=line.control1;
    const auto& c=line.control2; const auto& d=line.end;
    const double r=1.-t;
    auto value=[=](double A,double B,double C,double D) {
        return r*r*r*A+3*r*r*t*B+3*r*t*t*C+t*t*t*D;
    };
    auto tangent=[=](double A,double B,double C,double D) {
        return r*r*(B-A)+2*r*t*(C-B)+t*t*(D-C);
    };
    return {value(a.x,b.x,c.x,d.x),value(a.y,b.y,c.y,d.y),
        std::atan2(tangent(a.y,b.y,c.y,d.y),tangent(a.x,b.x,c.x,d.x))*57.29577951308232};
}
struct Curve {
    static constexpr int Steps=96;
    double arc[Steps+1]{};
    explicit Curve(const Link& link) {
        auto prior=At(link,0.);
        for(int i=1;i<=Steps;++i) {
            const auto here=At(link,double(i)/Steps);
            arc[i]=arc[i-1]+std::hypot(here.x-prior.x,here.y-prior.y);
            prior=here;
        }
    }
};
inline Pose Taxi(int field,double progress) {
    static const Curve bends[]={Curve(Paths[0]),Curve(Paths[1]),Curve(Paths[2])};
    const auto& line=Paths[field]; const auto& path=bends[field];
    const double dx=line.bend.x-line.start.x,dy=line.bend.y-line.start.y;
    const double straight=std::hypot(dx,dy), arc=path.arc[Curve::Steps];
    const double travel=std::clamp(progress,0.,1.)*(straight+arc+RollStart(field)-line.end.x);
    if(travel<straight)
        return {line.start.x+dx*travel/straight,line.start.y+dy*travel/straight,
            std::atan2(dy,dx)*57.29577951308232};
    const double s=travel-straight;
    if(s>=arc) return {line.end.x+s-arc,0.,0.};
    const int i=int(std::upper_bound(path.arc,path.arc+Curve::Steps+1,s)-path.arc);
    const double t=(i-1+(s-path.arc[i-1])/(path.arc[i]-path.arc[i-1]))/Curve::Steps;
    return At(line,t);
}
}
