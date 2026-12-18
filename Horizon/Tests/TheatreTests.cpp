// From Horizon: clang++ -std=c++20 -fno-rtti -fno-exceptions -Wall -Wextra -Werror Tests/TheatreTests.cpp Unreal/Source/Horizon/Simulation/ReefWatch.cpp -o /tmp/theatre && /tmp/theatre
#include "../Unreal/Source/Horizon/Simulation/Theatre.h"
#include "../Unreal/Source/Horizon/Simulation/WatchSlot.h"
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
        REQUIRE(a.View().aircraft==b.View().aircraft && a.TransitSeconds()==b.TransitSeconds());
        REQUIRE(a.View().shots.size()==b.View().shots.size());
        for (unsigned i=0; i<a.View().shots.size(); ++i) {
            const auto& x=a.View().shots[i];
            const auto& y=b.View().shots[i];
            REQUIRE(x.aircraft==y.aircraft && x.sensor==y.sensor && x.quality==y.quality);
        }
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

void FleetProfiles() {
    static_assert(Fleet.size()==7);
    for (int site : {ReefSite,Yulin}) {
        const int other=1-site;
        for (int id=0; id<7; ++id) {
            Theatre t;
            const auto& profile=Fleet[id];
            auto& w=t.At(site);
            REQUIRE(t.CanTask(site,id) && t.Task(site,id));
            REQUIRE(!t.CanTask(other,id) && !t.Task(other,id));
            REQUIRE(!t.Task(site,(id+1)%7) && t.CanTask(other,(id+1)%7));
            REQUIRE(w.View().aircraft==id && w.TransitSeconds()==profile.transit);
            REQUIRE(w.View().phaseEnd==profile.transit && !w.Available(Sensor::Radar));
            RoundTrip(t);
            Until(t,profile.transit);
            REQUIRE(w.View().phase==Phase::Station);
            REQUIRE(w.View().phaseEnd==profile.transit+profile.station);
            REQUIRE(w.Available(Sensor::EO)==(id!=4 && id!=6));
            REQUIRE(w.Available(Sensor::IR)==(id!=4 && id!=6));
            REQUIRE(w.Available(Sensor::Radar)==(id!=5));
            REQUIRE(w.Quality(Sensor::Radar)==(id!=5 ? 1 : 0));
            int frame=w.Capture(Target::Aircraft,Sensor::Radar);
            if (id==5) {
                REQUIRE(frame==0);
                frame=w.Capture(Target::Aircraft,Sensor::IR);
            } else {
                REQUIRE(frame==1);
                REQUIRE(w.View().shots.front().quality==((id==3 && site==ReefSite) ? 0 : 1));
            }
            REQUIRE(frame==1 && w.View().shots.front().aircraft==id);
            REQUIRE(w.Interpret(frame,w.Answers()[0],true));
            REQUIRE(w.File(frame,Confidence::Probable,Channel::Courier));
            RoundTrip(t);
            Until(t,profile.transit+profile.station);
            REQUIRE(w.View().phase==Phase::Returning && !t.CanTask(other,id));
            REQUIRE(!w.Available(Sensor::Radar));
            Until(t,2*profile.transit+profile.station);
            REQUIRE(w.View().phase==Phase::Service && !t.Task(other,id));
            const int release=2*profile.transit+profile.station+profile.service;
            REQUIRE(w.View().phaseEnd==release);
            Until(t,std::min(release-1,Watch::Day));
            REQUIRE(!t.CanTask(other,id));
            if (release<Watch::Day) {
                t.Advance(1);
                REQUIRE(w.View().phase==Phase::Ready && w.View().aircraft==-1);
                REQUIRE(t.Task(other,id));
            }
            RoundTrip(t);
        }
    }
}

void FleetExclusivity() {
    Theatre fleet;
    REQUIRE(!fleet.Task(2,0) && !fleet.Task(-1,0));
    REQUIRE(!fleet.CanTask(0,-1) && !fleet.Task(1,7));
    REQUIRE(fleet.Task(Yulin,0));
    REQUIRE(!fleet.At(ReefSite).Task());
    Theatre copy=fleet;
    Theatre moved=std::move(copy);
    REQUIRE(!moved.At(ReefSite).Task());
    moved.Advance(60);
    REQUIRE(moved.At(Yulin).Recall());
    moved.Advance(60+Fleet[0].service);
    REQUIRE(moved.At(ReefSite).Task());
    REQUIRE(!fleet.At(ReefSite).Task());
    RoundTrip(moved);
    Theatre loaded;
    REQUIRE(loaded.Load(fleet.Save()));
    REQUIRE(!loaded.Task(ReefSite,0) && loaded.Task(ReefSite,3));
    loaded.Advance(600);
    REQUIRE(loaded.At(0).Capture(Target::Aircraft,Sensor::SAR)==1);
    REQUIRE(loaded.At(0).View().shots.front().aircraft==-1);
    RoundTrip(loaded);

    // Seed and time agree. Both sites are ready now, but their logs put one
    // aircraft in two places during the first sortie.
    Theatre a,b;
    REQUIRE(a.Task(0,4) && b.Task(1,4));
    a.Advance(Watch::Day);
    b.Advance(Watch::Day);
    auto before=loaded.Save();
    REQUIRE(!loaded.Load(a.At(0).Save()+b.At(1).Save()));
    REQUIRE(loaded.Save()==before);
    REQUIRE(!loaded.At(1).Load(a.At(0).Save()));

    Theatre night;
    night.Advance(10*H);
    REQUIRE(night.Task(0,6) && night.Task(1,5));
    night.Advance(Fleet[5].transit);
    REQUIRE(night.At(1).Quality(Sensor::EO)==0 && night.At(1).Quality(Sensor::IR)>0);
    night.Advance(Fleet[6].transit-Fleet[5].transit);
    REQUIRE(night.At(0).Capture(Target::Ships,Sensor::Radar)==1);
    RoundTrip(night);
}

// Independent bitwise CRC so structurally invalid archives can still pass the
// checksum gate. This tests identifier validation on untrusted inputs.
std::string PackSlot(const std::string& body) {
    std::uint32_t checksum=0xffffffffu;
    for (unsigned char c : body) {
        checksum^=c;
        for (int bit=0; bit<8; ++bit)
            checksum=(checksum&1) ? (checksum>>1)^0xedb88320u : checksum>>1;
    }
    return "WATCHSLOT1 "+std::to_string(~checksum)+"\n"+body;
}

void Archive() {
    using Lists = std::array<std::vector<std::string>,2>;
    Theatre source(51), restored(83);
    Lists ids, output;
    const auto empty=WatchSlot::Encode(source,ids);
    REQUIRE(!empty.empty() && WatchSlot::Decode(empty,restored,output));
    REQUIRE(restored.Save()==source.Save() && output==ids);

    REQUIRE(source.Task(0,4));
    Until(source,600);
    REQUIRE(source.At(0).Capture(Target::Aircraft,Sensor::SAR)==1);
    ids[0].push_back("0123456789abcdefABCDEF0123456789");
    const auto first=WatchSlot::Encode(source,ids);
    REQUIRE(WatchSlot::Decode(first,restored,output));
    REQUIRE(output==ids && restored.Save()==source.Save());
    Until(source,3000);
    REQUIRE(source.At(1).Capture(Total,Sensor::SAR)==1);
    ids[1].push_back("DEADBEEF000011112222333344445555");
    Until(source,4500);
    REQUIRE(source.At(0).Capture(Target::Aircraft,Sensor::Radar)==2);
    ids[0].push_back("0123456789abcdefABCDEF012345678a");
    REQUIRE(source.At(0).Interpret(2,3,true));
    REQUIRE(source.At(0).File(2,Confidence::Probable,Channel::Direct));
    const auto valid=WatchSlot::Encode(source,ids);
    const auto replay=source.Save();
    REQUIRE(valid==PackSlot(ids[0][0]+ids[0][1]+"\n"+ids[1][0]+"\n"+replay));
    REQUIRE(WatchSlot::Decode(valid,restored,output));
    REQUIRE(output==ids && restored.Save()==replay && !restored.CanTask(1,4));
    REQUIRE(WatchSlot::Encode(restored,output)==valid);

    // Restore a different watch first so even a partial replacement is detected.
    REQUIRE(WatchSlot::Decode(first,restored,output));
    const auto before=restored.Save();
    const auto original=output;
    auto reject=[&](const std::string& text) {
        REQUIRE(!WatchSlot::Decode(text,restored,output));
        REQUIRE(restored.Save()==before && output==original);
    };
    reject(replay);
    reject(valid+"\n");
    for (unsigned i=0; i<valid.size(); ++i) {
        auto modified=valid;
        modified[i]^=1;
        reject(modified);
        reject(valid.substr(0,i));
    }
    auto wrong=ids;
    wrong[1].push_back(wrong[0].back());
    wrong[0].pop_back();
    REQUIRE(WatchSlot::Encode(source,wrong).empty());
    reject(PackSlot(wrong[0][0]+"\n"+wrong[1][0]+wrong[1][1]+"\n"+replay));
    const auto prefix=ids[0][0]+ids[0][1]+"\n";
    for (const auto& bad : std::vector<std::string>{
        "../"+std::string(29,'F'), "..\\"+std::string(29,'A'), std::string(32,'G'),
        std::string(32,'\0'), std::string(31,'0'), std::string(33,'F'), ""}) {
        auto invalid=ids;
        invalid[1][0]=bad;
        REQUIRE(WatchSlot::Encode(source,invalid).empty());
        reject(PackSlot(prefix+bad+"\n"+replay));
    }
    reject(PackSlot(prefix+ids[1][0]+"\n"+replay+"!"));
    REQUIRE(WatchSlot::Decode(empty,restored,output));
    REQUIRE(output[0].empty() && output[1].empty());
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
    Archive();
    FleetProfiles();
    FleetExclusivity();
    Schedule();
    Extensions();
    RejectCorruption();
    Campaigns();
    std::cout<<"Two-site schedules, extensions, replay and scoring passed across 512 seeds.\n";
}
