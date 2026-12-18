// Standalone, from Horizon:
// clang++ -std=c++20 -fno-exceptions -fno-rtti -Wall -Wextra -Werror Tests/FullDay.cpp Unreal/Source/Horizon/Simulation/ReefWatch.cpp -o /tmp/full_day && /tmp/full_day
#include "../Unreal/Source/Horizon/Simulation/ReefWatch.h"
#include <algorithm>
#include <cstdlib>
#include <iostream>
#include <tuple>
#include <utility>

namespace {
using namespace Reef;
constexpr int Hour = 3600;
constexpr int Minute = 60;

#define CHECK(condition) do { if (!(condition)) { \
    std::cerr << "FullDay.cpp:" << __LINE__ << " failed " #condition "\n"; \
    std::abort(); } } while (false)

auto Fields(const Shot& s) {
    return std::tie(s.id,s.time,s.target,s.sensor,s.quality,s.count,s.uncertain,s.coversSubject);
}
auto Fields(const Report& r) {
    return std::tie(r.shotId,r.filed,r.arrival,r.count,r.target,r.confidence,r.channel,
                    r.supplemental,r.uncertain);
}
auto Fields(const SceneCounts& c) {
    return std::make_tuple(c.aircraft,c.radomes,c.ships);
}

void Compare(const Watch& original, const Watch& resumed) {
    const State& a = original.View();
    const State& b = resumed.View();
    CHECK(std::tie(a.now,a.phaseEnd,a.extensions,a.phase) ==
          std::tie(b.now,b.phaseEnd,b.extensions,b.phase));
    CHECK(Fields(original.Scene()) == Fields(resumed.Scene()));
    CHECK(original.Save() == resumed.Save());
    CHECK(original.NextEvent() == resumed.NextEvent());
    CHECK(original.NextPass() == resumed.NextPass());
    CHECK(original.Cloudy() == resumed.Cloudy());
    for (Sensor sensor : {Sensor::EO,Sensor::IR,Sensor::SAR}) {
        CHECK(original.Available(sensor) == resumed.Available(sensor));
        CHECK(original.Quality(sensor) == resumed.Quality(sensor));
    }
    for (Channel channel : {Channel::Direct,Channel::Courier})
        CHECK(original.Arrival(channel) == resumed.Arrival(channel));
    for (unsigned i=0; i<a.pirs.size(); ++i) {
        const Requirement& p = a.pirs[i];
        const Requirement& q = b.pirs[i];
        CHECK(std::tie(p.target,p.opens,p.deadline,p.extended) ==
              std::tie(q.target,q.opens,q.deadline,q.extended));
        CHECK(std::string(p.question) == q.question);
    }
    CHECK(a.shots.size() == b.shots.size() && a.reports.size() == b.reports.size());
    for (unsigned i=0; i<a.shots.size(); ++i) CHECK(Fields(a.shots[i]) == Fields(b.shots[i]));
    for (unsigned i=0; i<a.reports.size(); ++i) CHECK(Fields(a.reports[i]) == Fields(b.reports[i]));
    Result x{}, y{};
    CHECK(original.Outbrief(x) == (a.now == Watch::Day));
    CHECK(resumed.Outbrief(y) == (b.now == Watch::Day));
    CHECK(x.score==y.score && x.points==y.points && Fields(x.truth)==Fields(y.truth));
}

// Simulate a process restart after every decision and event. This exercises the
// serialized session payload, independent of Unreal screenshots or disk I/O.
void Autosave(Watch& w) {
    Watch fresh(999);
    const auto session = w.Save();
    CHECK(fresh.Load(session));
    Compare(w,fresh);
    w = std::move(fresh);
}

void Until(Watch& w, int time, int rate) {
    CHECK(w.View().now<=time && time<=Watch::Day);
    while (w.View().now < time) {
        const int next = w.NextEvent();
        CHECK(w.View().now<next && next<=Watch::Day);
        const int stop = std::min(time,next);
        Watch jump = w;
        jump.Advance(stop-w.View().now);
        while (w.View().now<stop) w.Advance(std::min(rate,stop-w.View().now));
        Compare(w,jump);
        Autosave(w);
    }
}

void ReportShot(Watch& w, int id, int count, bool uncertain, Confidence certainty, Channel channel) {
    CHECK(w.Interpret(id,count,uncertain));
    Autosave(w);
    int expected = w.Arrival(channel);
    CHECK(w.File(id,certainty,channel));
    CHECK(w.View().reports.back().arrival == expected);
    Autosave(w);
}

void Coverage() {
    // Frozen REEF1 save from before coverage was tracked. SAR at D1 0010Z.
    const std::string legacy = "REEF1 3320567724\n42 600\n600 C 0 2 0\n";
    Watch covered;
    CHECK(covered.Load(legacy) && covered.Save()==legacy);
    CHECK(covered.View().shots.front().coversSubject && covered.View().shots.front().quality==2);
    Watch missed(42);
    missed.Advance(600);
    CHECK(missed.Quality(Sensor::SAR)==2);
    CHECK(missed.Capture(Target::Aircraft,Sensor::SAR,false)==1);
    CHECK(!missed.View().shots.front().coversSubject && missed.View().shots.front().quality==0);
    CHECK(missed.Quality(Sensor::SAR)==2);
    Autosave(missed);
    for (Watch* w : {&covered,&missed}) {
        ReportShot(*w,1,w->Scene().aircraft,false,Confidence::Confirmed,Channel::Direct);
        Until(*w,Watch::Day,1000);
        Result result{};
        CHECK(w->Outbrief(result));
        CHECK(result.score==(w==&covered ? 34 : 5));
    }
}

std::string Run(unsigned seed, int rate, int secondsLate) {
    Watch w(seed);
    const auto truth = w.Scene();
    Autosave(w);
    CHECK(w.Task());
    Autosave(w);
    Until(w,10*Minute,rate);
    CHECK(w.View().phase == Phase::Transit && w.Available(Sensor::SAR));
    CHECK(!w.Capture(Target::Ships,Sensor::SAR));
    CHECK(w.NextEvent()==16*Minute);
    Until(w,16*Minute,rate);
    CHECK(!w.Available(Sensor::SAR));
    Until(w,90*Minute,rate);
    CHECK(w.View().phase==Phase::Station && w.Available(Sensor::EO));
    CHECK(w.Capture(Target::Aircraft,Sensor::EO)==1);
    Autosave(w);
    CHECK(!w.File(1,Confidence::Confirmed,Channel::Direct));
    ReportShot(w,1,truth.aircraft,true,Confidence::Probable,Channel::Direct);
    CHECK(w.Interpret(1,-2,false));
    Autosave(w);
    CHECK(w.View().shots.front().uncertain && w.View().shots.front().count==-2);
    CHECK(w.View().reports.front().count==truth.aircraft && w.View().reports.front().uncertain);

    Until(w,6*Hour+10*Minute,rate);
    CHECK(w.Available(Sensor::SAR) && !w.Capture(Target::Aircraft,Sensor::SAR));
    CHECK(w.Capture(Target::Radomes,Sensor::SAR)==2);
    Autosave(w);
    ReportShot(w,2,truth.radomes,false,Confidence::Confirmed,Channel::Courier);
    CHECK(w.NextEvent()==6*Hour+16*Minute);
    Until(w,6*Hour+16*Minute,rate);
    CHECK(w.NextEvent()==7*Hour+10*Minute);
    Until(w,9*Hour+30*Minute,rate);
    CHECK(w.View().phase==Phase::Returning && !w.Available(Sensor::IR));
    Until(w,11*Hour,rate);
    CHECK(w.View().phase==Phase::Service && !w.Task());
    Until(w,12*Hour,rate);
    CHECK(w.View().phase==Phase::Ready && w.Task());
    Autosave(w);
    Until(w,13*Hour+30*Minute,rate);
    CHECK(w.Quality(Sensor::EO)==0 && w.Quality(Sensor::IR)>0);
    CHECK(w.Capture(Target::Ships,Sensor::IR)==3);
    Autosave(w);
    const auto justified = w.Quality(Sensor::IR)==2 ? Confidence::Confirmed : Confidence::Probable;
    Until(w,21*Hour+secondsLate,rate);
    ReportShot(w,3,truth.ships,false,justified,Channel::Courier);
    CHECK(w.View().reports.size()==3 && w.View().reports.back().arrival==22*Hour+secondsLate);
    for (const auto& r : w.View().reports) CHECK(!r.supplemental);

    // A late courier remains in flight and becomes timely when an extension is granted.
    Watch extension = w;
    CHECK(extension.Extend(Target::Ships));
    CHECK(extension.View().pirs[2].deadline==Watch::Day);
    Autosave(extension);
    Until(extension,Watch::Day,rate);
    Result rescued{};
    CHECK(extension.Outbrief(rescued) && rescued.score==100);

    Until(w,Watch::Day,rate);
    CHECK(w.View().phase==Phase::Ready && w.NextEvent()==Watch::Day);
    Result result{};
    CHECK(w.Outbrief(result) && Fields(result.truth)==Fields(truth));
    CHECK(result.points[0]==34 && result.points[1]==33);
    CHECK(result.points[2]==(secondsLate ? 0 : 33));
    CHECK(result.score==(secondsLate ? 67 : 100));
    const auto final = w.Save();
    CHECK(!w.Task() && !w.Interpret(3,0,false) && !w.File(3,justified,Channel::Direct));
    CHECK(final==w.Save());
    return final;
}
}

int main() {
    Coverage();
    for (unsigned seed : {0u,1u,42u,98u,123456u,0xffffffffu}) {
        for (int late : {0,1}) {
            const auto expected = Run(seed,1,late);
            for (int speed : {10,50,100,1000})
                CHECK(Run(seed,speed,late)==expected);
        }
    }
    std::cout<<"60 full watches and 60 extension branches passed across 5 clock rates.\n";
}
