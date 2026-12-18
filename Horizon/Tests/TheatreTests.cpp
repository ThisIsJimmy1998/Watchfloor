// From Horizon: clang++ -std=c++20 -fno-rtti -fno-exceptions -Wall -Wextra -Werror Tests/TheatreTests.cpp Unreal/Source/Horizon/Simulation/ReefWatch.cpp -o /tmp/theatre && /tmp/theatre
#include "../Unreal/Source/Horizon/Simulation/Theatre.h"
#include <cstdlib>
#include <iostream>

namespace {
using namespace Reef;
constexpr int H = 3600;
constexpr int ReefSite = 0, Yulin = 1;
constexpr auto Total = Target::Aircraft;
constexpr auto Destroyers = Target::Radomes;
constexpr auto Frigates = Target::Ships;

#define REQUIRE(x) do { if (!(x)) { \
    std::cerr << "TheatreTests.cpp:" << __LINE__ << " failed " #x "\n"; \
    std::abort(); } } while (false)

void Until(Theatre& t, int end) {
    REQUIRE(end >= t.At(0).View().now && end <= Watch::Day);
    while (t.At(0).View().now < end) {
        const int now = t.At(0).View().now;
        const int event = t.NextEvent();
        REQUIRE(event>now && event<=Watch::Day);
        const int next = std::min(event,end);
        t.Advance(next-now);
        REQUIRE(t.At(0).View().now==next && t.At(1).View().now==next);
    }
}

void RoundTrip(const Theatre& t) {
    Theatre resumed(~t.At(0).Seed());
    REQUIRE(resumed.Load(t.Save()));
    REQUIRE(resumed.Save()==t.Save() && resumed.Extensions()==t.Extensions());
    REQUIRE(resumed.NextEvent()==t.NextEvent() && resumed.Score()==t.Score());
    for (int site : {ReefSite,Yulin}) {
        const Watch& a=t.At(site);
        const Watch& b=resumed.At(site);
        REQUIRE(a.Seed()==b.Seed() && a.North()==b.North() && a.Answers()==b.Answers());
        REQUIRE(a.Berths()==b.Berths() && a.NextPass()==b.NextPass());
        REQUIRE(a.View().phase==b.View().phase && a.View().phaseEnd==b.View().phaseEnd);
        REQUIRE(a.View().shots.size()==b.View().shots.size());
        REQUIRE(a.View().reports.size()==b.View().reports.size());
        for (int i=0; i<3; ++i)
            REQUIRE(a.View().pirs[i].deadline==b.View().pirs[i].deadline);
    }
}

void Schedule() {
    Theatre t;
    auto& reef=t.At(ReefSite);
    auto& north=t.At(Yulin);
    REQUIRE(!reef.North() && north.North());
    const auto& p=north.View().pirs;
    REQUIRE(p[0].opens==0 && p[0].deadline==8*H);
    REQUIRE(p[1].opens==0 && p[1].deadline==15*H);
    REQUIRE(p[2].opens==12*H && p[2].deadline==23*H);
    REQUIRE(reef.Task() && t.NextEvent()==600);
    Until(t,600);
    REQUIRE(reef.Available(Sensor::SAR) && !north.Available(Sensor::SAR));
    REQUIRE(t.NextEvent()==960);
    Until(t,960);
    REQUIRE(t.NextEvent()==3000);
    Until(t,3000);
    REQUIRE(!reef.Available(Sensor::SAR) && north.Available(Sensor::SAR));
    REQUIRE(north.Capture(Total,Sensor::SAR)==1);
    REQUIRE(north.Capture(Destroyers,Sensor::SAR)==2);
    REQUIRE(!north.Capture(Frigates,Sensor::SAR));
    REQUIRE(reef.View().shots.empty());
    Until(t,5400);
    REQUIRE(reef.Available(Sensor::EO) && !north.Available(Sensor::EO));
    REQUIRE(reef.Recall() && north.Task());
    Until(t,3*H);
    REQUIRE(reef.View().phase==Phase::Service && north.View().phase==Phase::Station);
    RoundTrip(t);
    Until(t,8*H);
    REQUIRE(north.Capture(Total,Sensor::IR));
    t.Advance(1);
    REQUIRE(!north.Capture(Total,Sensor::IR));
    REQUIRE(north.Capture(Destroyers,Sensor::IR));
    Until(t,10*H+H/2);
    REQUIRE(reef.Task());
    Until(t,12*H);
    REQUIRE(north.View().phase==Phase::Returning);
    REQUIRE(reef.Available(Sensor::IR) && !north.Available(Sensor::IR));
    Until(t,12*H+3000);
    REQUIRE(north.Capture(Frigates,Sensor::SAR));
    Until(t,15*H+3000);
    REQUIRE(!north.Capture(Destroyers,Sensor::SAR));
    REQUIRE(north.Capture(Frigates,Sensor::SAR));
    RoundTrip(t);
}

void Extensions() {
    Theatre t;
    REQUIRE(t.Extensions()==2);
    Until(t,5*H-1);
    REQUIRE(!t.Extend(Yulin,Total));
    Until(t,5*H);
    REQUIRE(t.Extend(Yulin,Total) && !t.Extend(Yulin,Total));
    REQUIRE(t.At(Yulin).View().pirs[0].deadline==12*H);
    REQUIRE(t.Extensions()==1);
    Theatre bothNorth=t;
    REQUIRE(t.Extend(ReefSite,Target::Aircraft) && t.Extensions()==0);
    Until(t,12*H);
    REQUIRE(!t.Extend(Yulin,Destroyers) && !t.Extend(ReefSite,Target::Radomes));
    RoundTrip(t);
    Until(bothNorth,20*H);
    REQUIRE(bothNorth.Extend(Yulin,Frigates));
    REQUIRE(bothNorth.At(Yulin).View().pirs[2].deadline==Watch::Day);
    REQUIRE(!bothNorth.Extend(ReefSite,Target::Ships));
    RoundTrip(bothNorth);
    // Even individually valid site logs cannot create a third shared extension.
    // At 18:56Z the Yulin pass has just closed. The next standalone
    // reef extension opens at 19:00Z, before the 20:00Z weather update.
    Theatre available;
    Until(available,18*H+56*60);
    Until(t,18*H+56*60);
    REQUIRE(available.NextEvent()==19*H);
    REQUIRE(t.NextEvent()==20*H);
    RoundTrip(t);
    // A real aircraft arrival at the same instant must still be announced.
    Theatre arrival;
    Until(arrival,5*H);
    REQUIRE(arrival.Extend(Yulin,Total));
    REQUIRE(arrival.Extend(ReefSite,Target::Aircraft));
    Until(arrival,17*H+H/2);
    REQUIRE(arrival.At(Yulin).Task());
    Until(arrival,18*H+56*60);
    REQUIRE(arrival.NextEvent()==19*H);
    Until(t,20*H);
    const auto original=t.Save();
    REQUIRE(!t.Load(t.At(0).Save()+bothNorth.At(1).Save()));
    REQUIRE(t.Save()==original);
}

void RejectCorruption() {
    Theatre t(9);
    REQUIRE(t.At(0).Task());
    Until(t,3000);
    REQUIRE(t.At(1).Capture(Total,Sensor::SAR)==1);
    const auto valid=t.Save();
    auto reject=[&](const std::string& data) {
        REQUIRE(!t.Load(data));
        REQUIRE(t.Save()==valid);
    };
    for (unsigned i=0; i<valid.size(); ++i) {
        auto changed=valid;
        changed[i]^=1;
        reject(changed);
        reject(valid.substr(0,i));
    }
    reject(t.At(1).Save()+t.At(0).Save());
    reject(valid+"\n");
    Theatre other(10);
    Until(other,3000);
    reject(t.At(0).Save()+other.At(1).Save());
    Theatre future=t;
    future.Advance(1);
    reject(future.At(0).Save()+t.At(1).Save());
    REQUIRE(!t.At(1).Load(t.At(0).Save()) && !t.At(0).Load(t.At(1).Save()));
    RoundTrip(t);
}

void File(Watch& w, Target what, int count, int expectedId) {
    int id=w.Capture(what,Sensor::SAR);
    REQUIRE(id==expectedId);
    REQUIRE(w.Interpret(id,count,false));
    REQUIRE(w.File(id,Confidence::Confirmed,Channel::Courier));
}

void Campaigns() {
    bool saw[4][4]{};
    for (unsigned seed=0; seed<512; ++seed) {
        Theatre t(seed);
        auto& north=t.At(Yulin);
        const auto slots=north.Berths();
        int total=0, destroyers=0, frigates=0;
        for (auto ship : slots) {
            REQUIRE(ship==Hull::Empty || ship==Hull::Destroyer ||
                    ship==Hull::Frigate || ship==Hull::Auxiliary);
            total+=ship!=Hull::Empty;
            destroyers+=ship==Hull::Destroyer;
            frigates+=ship==Hull::Frigate;
        }
        REQUIRE(total==2 || total==3);
        saw[destroyers][frigates]=true;
        const std::array<int,3> expected{total,destroyers,frigates};
        REQUIRE(north.Answers()==expected);
        const auto scene=t.At(ReefSite).Scene();
        REQUIRE(t.Score()==-1);
        Until(t,600);
        File(t.At(0),Target::Aircraft,scene.aircraft,1);
        Until(t,3000);
        File(north,Total,total,1);
        File(north,Destroyers,destroyers,2);
        Until(t,6*H+600);
        File(t.At(0),Target::Radomes,scene.radomes,2);
        Until(t,12*H+600);
        File(t.At(0),Target::Ships,scene.ships,3);
        Until(t,12*H+3000);
        RoundTrip(t);
        Theatre wrong=t, skipped=t;
        File(wrong.At(1),Frigates,(frigates+1)%4,3);
        File(north,Frigates,frigates,3);
        Until(t,Watch::Day-1);
        REQUIRE(t.Score()==-1);
        t.Advance(1);
        REQUIRE(t.Score()==100 && t.NextEvent()==Watch::Day);
        wrong.Advance(Watch::Day);
        skipped.Advance(Watch::Day);
        REQUIRE(wrong.Score()==86 && skipped.Score()==83);
        REQUIRE(north.Berths()==slots && north.Answers()==expected);
        Result debrief{};
        REQUIRE(north.Outbrief(debrief));
        const auto [reportedTotal,reportedDestroyers,reportedFrigates]=debrief.truth;
        REQUIRE(reportedTotal==total && reportedDestroyers==destroyers && reportedFrigates==frigates);
        RoundTrip(t);
        RoundTrip(wrong);
    }
    // No class present, mixed classes, and all three of either class.
    REQUIRE(saw[0][0] && saw[1][1] && saw[3][0] && saw[0][3]);
}
}

int main() {
    Schedule();
    Extensions();
    RejectCorruption();
    Campaigns();
    std::cout<<"Two-site schedules, extensions, replay and scoring passed across 512 seeds.\n";
}
