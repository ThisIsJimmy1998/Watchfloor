// Independent of Unreal. Exercise the same departure in daylight and darkness,
// at sub-frame resolution, including replay at the two edges of the feed.
#include "../Source/Watchfloor/Simulation/WatchSim.h"

#include <array>
#include <cmath>
#include <cstdlib>
#include <iostream>
#include <numbers>

namespace {
constexpr int Hz = 128;
constexpr double Minute = 60;
static_assert(wf::LaunchSeconds == Minute);

void require(bool condition, const char* message) {
    if (!condition) {
        std::cerr << "Flight continuity failure: " << message << '\n';
        std::exit(1);
    }
}

void checkVelocity(double current, double previous, double low, double high, double acceleration) {
    constexpr double tol = 1.e-7;
    require(std::isfinite(current) && low-tol <= current && current <= high+tol, "speed outside envelope");
    require(Hz * std::abs(current-previous) <= acceleration+tol, "abrupt acceleration");
}

// Recover the ground track independently from the moving map coordinates.
// A camera held at the right location over a different simulation path is a failure.
void checkTrack(const wf::Sim& game, int index, const wf::Camera& c) {
    const auto& point = game.assets[index].loc;
    const auto& runway = game.fields[c.field];
    constexpr double rad = std::numbers::pi / 180.;
    const double north = (point.lat-runway.loc.lat)*rad*6371000;
    const double east = (point.lon-runway.loc.lon)*rad*6371000*std::cos(runway.loc.lat*rad);
    const double heading = runway.heading*rad;
    const double offset = std::hypot(north-c.along*std::cos(heading), east-c.along*std::sin(heading));
    require(offset < .01, "map and airfield no longer coincide");
}

void replayEdge(const wf::Sim& source, int index, bool expectLive) {
    wf::Sim replay;
    require(replay.load(source.save()), "load at boundary");
    require(replay.now == source.now && replay.assets[index].lift == source.assets[index].lift, "replay time");
    const auto a = source.camera(index), b = replay.camera(index);
    require(a.live == expectLive && b.live == expectLive && a.status == b.status, "feed at boundary");
    require(a.field == b.field && a.night == b.night && a.cloudy == b.cloudy &&
            a.along == b.along && a.height == b.height && a.pitch == b.pitch, "replayed navigation frame");
    if (expectLive) {
        const double cut = replay.assets[index].lift + Minute;
        replay.advance(cut-replay.now);
        require(!replay.camera(index).live, "reload extended launch window");
    }
}

void compare(int index, int field) {
    wf::Sim day(173), night(521);
    // Launch clocks are fractional. The launch overlaps two different weather
    // cells in each exercise, testing that weather is fixed throughout departure.
    day.advance(3590.125);
    night.advance(39590.125);
    require(day.task(index,0) && night.task(index,2), "distinct routes");
    const auto daySky = day.camera(index).cloudy, nightSky = night.camera(index).cloudy;
    auto prev = day.camera(index);
    double vx=0, vz=0, pitchRate=0;
    const int count = int((day.assets[index].lift-day.now + Minute) * Hz);
    for (int i=1; i<count; ++i) {
        day.advance(1./Hz);
        night.advance(1./Hz);
        if (i == count-24*Hz) require(night.task(index,3), "night retask");
        if (i == count-1) require(night.recall(index), "late recall");
        const auto c = day.camera(index), q = night.camera(index);
        require(c.live && q.live && !c.night && q.night, "day/night availability");
        require(c.field == field && q.field == field && c.cloudy == daySky && q.cloudy == nightSky, "field or weather drift");
        require(c.along == q.along && c.height == q.height && c.pitch == q.pitch &&
                c.lateral == 0 && q.lateral == 0 && c.yaw == 0 && q.yaw == 0, "retask altered flight");
        checkTrack(day,index,c);
        checkTrack(night,index,q);

        const double speed = (c.along-prev.along)*Hz, climb = (c.height-prev.height)*Hz;
        const double rotation = (c.pitch-prev.pitch)*Hz;
        checkVelocity(speed,vx,0,88,1.45);
        checkVelocity(climb,vz,0,5.7,2.85);
        checkVelocity(rotation,pitchRate,-.79,1.50,1.2);
        vx=speed; vz=climb; pitchRate=rotation; prev=c;
        if (day.now == day.assets[index].lift) replayEdge(day,index,true);
    }

    for (wf::Sim* s : {&day,&night}) {
        const double cut = s->assets[index].lift + Minute;
        s->advance(std::nextafter(cut,0.)-s->now);
        require(s->assets[index].phase == wf::Phase::Climb, "early feed cutoff");
        replayEdge(*s,index,true);
        s->advance(cut-s->now);
        const auto phase = s == &day ? wf::Phase::Transit : wf::Phase::Return;
        require(s->assets[index].phase == phase && s->camera(index).field == -1, "incorrect handoff");
        replayEdge(*s,index,false);
        s->advance(std::nextafter(cut,cut+1.)-s->now);
        replayEdge(*s,index,false);
    }
}
}

int main() {
    constexpr std::array<int,3> aircraft{0,2,6};
    for (int field=0;field<3;++field) compare(aircraft[field],field);
    std::cout << "Flight continuity passed at 128 Hz for three airfields, daylight and night, retask, recall and exact replay edges.\n";
}
