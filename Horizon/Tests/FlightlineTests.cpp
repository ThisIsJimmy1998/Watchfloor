// From Horizon: clang++ -std=c++20 -fno-exceptions -fno-rtti -Wall -Wextra -Werror Tests/FlightlineTests.cpp -o /tmp/flightline && /tmp/flightline
#include "../Unreal/Source/Horizon/Simulation/Flightline.h"
#include <cstdlib>
#include <iostream>

namespace {
using namespace Reef;
#define CHECK(condition) do { if (!(condition)) { \
    std::cerr << "FlightlineTests.cpp:" << __LINE__ << " failed " #condition "\n"; \
    std::abort(); } } while (false)

bool Close(double a,double b,double epsilon=1.e-8) {
    return std::abs(a-b)<epsilon;
}

// Independent geometry from the gear-down Falcon mesh. Account for the full
// tyre half-width on the low side during the small in-flight roll corrections.
double Clearance(Traffic p,double x,double y,double radius,double halfWidth) {
    const double pitch=p.pitch*std::acos(-1.)/180.;
    const double roll=p.roll*std::acos(-1.)/180.;
    const double axle=p.z-4.+x*std::sin(pitch)+
        (radius*std::cos(roll)-y*std::sin(roll))*std::cos(pitch);
    return axle-radius-halfWidth*std::abs(std::sin(roll));
}

void Track() {
    auto start=Departure(0);
    CHECK(start.visible && start.flight==0 && start.speed==0 && start.x==-1000 && start.z==4);
    CHECK(Departure(.01).speed>0 && Departure(.01).x>start.x);
    CHECK(Departure(16).pitch==0 && Departure(16.01).pitch>0);
    CHECK(Departure(18.5).x<0 && Close(Departure(18.5).pitch,6.75));
    CHECK(Departure(33).x>1200 && Departure(33).z>120);
    auto last=start;
    for (int i=1; i<9000; ++i) {
        const double t=i/100.;
        const auto p=Departure(t);
        CHECK(p.y==0 && p.x>last.x && p.z>=last.z);
        CHECK(p.speed>last.speed && p.speed-last.speed<.05);
        CHECK(p.throttle>=0 && p.throttle<=1 && std::abs(p.throttle-last.throttle)<.002);
        CHECK(std::abs(p.pitch-last.pitch)<.052 && std::abs(p.roll-last.roll)<.025);
        CHECK(p.pitch>=0 && p.pitch<=13.5 && std::abs(p.roll)<1.31);
        const double averageSpeed=std::hypot(p.x-last.x,p.z-last.z)*100;
        CHECK(Close(averageSpeed,(last.speed+p.speed)/2,.04));
        for (double y : {-1.198,1.198}) {
            double gap=Clearance(p,-1.26,y,.345,.114);
            CHECK(t<=18.5 ? Close(gap,0) : gap>0);
        }
        double nose=Clearance(p,2.86,0,.234,.077);
        CHECK(t<=16 ? Close(nose,0) : nose>0);
        CHECK(p.visible==(t<68));
        const double alpha=DepartureOpacity(t);
        CHECK(alpha>=0 && alpha<=1 && alpha<=DepartureOpacity((i-1)/100.));
        CHECK((alpha>0)==p.visible);
        last=p;
    }
}

void Boundaries() {
    for (double t : {16.,18.5,21.,22.,25.,27.,28.,36.,38.,58.,68.}) {
        constexpr double dt=1.e-5;
        const auto a=Departure(t-dt), b=Departure(t), c=Departure(t+dt);
        CHECK(Close((b.x-a.x)/dt,(c.x-b.x)/dt,.001));
        CHECK(Close((b.z-a.z)/dt,(c.z-b.z)/dt,.001));
        CHECK(Close((b.pitch-a.pitch)/dt,(c.pitch-b.pitch)/dt,.001));
    }
    CHECK(DepartureOpacity(58)==1 && DepartureOpacity(63)==.5 && DepartureOpacity(68)==0);
    for (int n=1; n<=960; ++n) {
        double time=90.*n;
        CHECK(!Departure(time-.001).visible && Departure(time).visible);
        CHECK(Departure(time).flight==n);
        auto repeated=Departure(time+19.25), first=Departure(19.25);
        CHECK(repeated.x==first.x && repeated.z==first.z && repeated.pitch==first.pitch);
    }
    for (double t : {-1.,std::numeric_limits<double>::infinity(),
                     std::numeric_limits<double>::quiet_NaN()}) {
        CHECK(!Departure(t).visible && DepartureOpacity(t)==0);
    }
}
}

int main() {
    Track();
    Boundaries();
    for (double t : {0.,12.,16.,17.75,18.5,19.5,21.,24.,32.,58.,68.}) {
        auto p=Reef::Departure(t);
        std::cout<<t<<"s x="<<p.x<<" z="<<p.z<<" pitch="<<p.pitch<<" speed="<<p.speed<<'\n';
    }
    std::cout<<"Flightline continuity, tyre clearance and departure cycles passed.\n";
}
