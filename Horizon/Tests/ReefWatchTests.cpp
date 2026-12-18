// Build from Horizon with clang++ -std=c++20 -fno-exceptions Tests/ReefWatchTests.cpp Unreal/Source/Horizon/Simulation/ReefWatch.cpp -o /tmp/reef_tests
#include "../Unreal/Source/Horizon/Simulation/ReefWatch.h"
#include <cassert>
#include <climits>
#include <iostream>

namespace {
using namespace Reef;
constexpr int H = 3600;

void MoveTo(Watch& w, int t) {
    assert(t >= w.View().now);
    w.Advance(t - w.View().now);
    assert(w.View().now == t);
}

void CheckReplay(const Watch& original) {
    Watch w(29);
    assert(w.Load(original.Save()));
    assert(w.Save() == original.Save());
    const auto& a = w.View();
    const auto& b = original.View();
    assert(a.now == b.now && a.phaseEnd == b.phaseEnd && a.phase == b.phase);
    assert(a.shots.size() == b.shots.size() && a.reports.size() == b.reports.size());
    assert(a.extensions == b.extensions && w.NextEvent() == original.NextEvent());
    assert(w.Cloudy() == original.Cloudy() && w.Scene().aircraft == original.Scene().aircraft);
    for (unsigned i = 0; i < a.shots.size(); ++i) {
        const auto& p = a.shots[i];
        const auto& q = b.shots[i];
        assert(p.id == q.id && p.time == q.time && p.quality == q.quality &&
               p.target == q.target && p.sensor == q.sensor && p.count == q.count &&
               p.uncertain == q.uncertain);
    }
    for (unsigned i = 0; i < a.reports.size(); ++i) {
        const auto& p = a.reports[i];
        const auto& q = b.reports[i];
        assert(p.arrival == q.arrival && p.filed == q.filed && p.count == q.count &&
               p.confidence == q.confidence && p.channel == q.channel &&
               p.supplemental == q.supplemental && p.uncertain == q.uncertain);
    }
}

void Flight() {
    Watch w;
    assert(!w.Recall() && w.Task() && !w.Task());
    assert(!w.Capture(Target::Aircraft, Sensor::IR));
    w.Advance(600);
    assert(w.Recall() && !w.Recall() && w.View().phaseEnd == 1200);
    MoveTo(w, 1200);
    assert(w.View().phase == Phase::Service && !w.Task());
    w.Advance(H);
    assert(w.Task());
    w.Advance(5400);
    assert(w.View().phase == Phase::Station && w.Available(Sensor::EO));
    assert(w.Capture(Target::Aircraft, Sensor::EO) == 1);
    assert(!w.Capture(Target::Radomes, Sensor::IR));
    MoveTo(w, 10*H);
    assert(w.Quality(Sensor::EO) == 0 && w.Quality(Sensor::IR) > 0);
    assert(w.Capture(Target::Ships, Sensor::IR) == 2);
    CheckReplay(w);
    MoveTo(w, 4800 + 11*H);
    assert(w.View().phase == Phase::Service);
    w.Advance(H);
    assert(w.Task() && w.Recall());
    w.Advance(1);
    assert(w.View().phase == Phase::Service);
    CheckReplay(w);
}

void Deadlines() {
    Watch w;
    assert(!w.Extend(Target::Aircraft));
    MoveTo(w, 600);
    int id = w.Capture(Target::Aircraft, Sensor::SAR);
    assert(id == 1 && !w.File(id, Confidence::Possible, Channel::Direct));
    assert(!w.Interpret(id, -1, false) && !w.Interpret(id, 21, true));
    assert(w.Interpret(id, -2, false) && w.View().shots.front().uncertain);
    MoveTo(w, 5*H+1);
    assert(w.File(id, Confidence::Possible, Channel::Courier));
    assert(w.Interpret(id, w.Scene().aircraft, false));
    assert(w.View().reports.front().count == -2 && !w.View().reports.front().supplemental);
    assert(w.File(id, Confidence::Confirmed, Channel::Courier));
    assert(w.View().reports.back().supplemental);
    Watch late = w;
    late.Advance(INT_MAX);
    Result result{};
    assert(late.Outbrief(result) && result.score == 0);
    assert(w.Extend(Target::Aircraft) && !w.Extend(Target::Aircraft));
    assert(w.View().pirs[0].deadline == 10*H);
    MoveTo(w, 10*H);
    assert(w.Extend(Target::Radomes));
    MoveTo(w, 19*H);
    assert(!w.Extend(Target::Ships));
    CheckReplay(w);
    w.Advance(INT_MAX);
    assert(w.Outbrief(result) && result.score == 34);

    Watch capped;
    MoveTo(capped, 19*H);
    assert(capped.Extend(Target::Ships) && capped.View().pirs[2].deadline == Watch::Day);
}

void PerfectWatch(unsigned seed) {
    Watch w(seed);
    auto scene = w.Scene();
    assert(scene.aircraft >= 2 && scene.aircraft <= 6);
    assert(scene.radomes >= 1 && scene.radomes <= 3);
    assert(scene.ships >= 1 && scene.ships <= 3);
    Result r{};
    assert(!w.Outbrief(r));
    assert(w.Task());
    int counts[] = {scene.aircraft, scene.radomes, scene.ships};
    int times[] = {600, 6*H+600, 12*H+600};
    for (int i = 0; i < 3; ++i) {
        MoveTo(w, times[i]-1);
        assert(!w.Available(Sensor::SAR) && w.NextEvent() == times[i]);
        w.Advance(1);
        assert(w.Available(Sensor::SAR) && w.NextPass() == times[i]);
        const int id = w.Capture(Target(i), Sensor::SAR);
        assert(id == i+1 && w.Interpret(id, counts[i], false));
        assert(w.File(id, Confidence::Confirmed, Channel::Direct));
        w.Advance(359);
        assert(w.Available(Sensor::SAR));
        w.Advance(1);
        assert(!w.Available(Sensor::SAR));
    }
    w.Advance(INT_MAX);
    assert(w.Outbrief(r) && r.score == 100);
    const auto before = w.Save();
    assert(!w.Interpret(1, 2, false) && !w.Task() && !w.Available(Sensor::SAR));
    assert(w.NextEvent() == Watch::Day && before == w.Save());
    CheckReplay(w);
}

void ClockAndSave() {
    Watch w(UINT32_MAX);
    assert(w.Task());
    auto largeStep = w;
    int passes = 0;
    while (w.View().now < Watch::Day) {
        const int next = w.NextEvent();
        assert(next > w.View().now);
        MoveTo(w, next);
        if (w.Available(Sensor::SAR)) ++passes;
    }
    largeStep.Advance(INT_MAX);
    assert(passes == 8 && w.Save() == largeStep.Save());
    assert(w.View().phase == Phase::Ready && largeStep.View().phase == Phase::Ready);
    CheckReplay(w);
    auto valid = w.Save();
    for (unsigned i = 0; i < valid.size(); ++i) {
        auto changed = valid;
        changed[i] ^= 1;
        assert(!w.Load(changed) && !w.Load(valid.substr(0, i)));
        assert(w.Save() == valid);
    }
    Watch invalid;
    invalid.Advance(-10);
    assert(!invalid.Extend(Target(-1)) && !invalid.Available(Sensor(20)));
    assert(!invalid.Interpret(INT_MIN, 1, false) && invalid.View().now == 0);
}
}

int main() {
    Flight();
    Deadlines();
    ClockAndSave();
    for (unsigned seed = 0; seed < 1000; ++seed) PerfectWatch(seed);
    std::cout << "ReefWatch tests passed across 1000 seeds.\n";
}
