// Run from the project root with clang++ -std=c++20 Tests/SimTests.cpp
// Source/Watchfloor/Simulation/WatchSim.cpp -o /tmp/WatchSimTests && /tmp/WatchSimTests
#include "../Source/Watchfloor/Simulation/WatchSim.h"

#include <array>
#include <cassert>
#include <cmath>
#include <iostream>
#include <limits>
#include <random>
#include <string>

using namespace wf;

namespace {
void sameReplay(const Sim& source) {
    const auto saved=source.save();
    Sim restored(-165);
    assert(restored.load(saved));
    assert(restored.save()==saved);
    assert(restored.now==source.now && restored.seed==source.seed);
    assert(restored.score()==source.score() && restored.extensions==source.extensions);
    assert(restored.log.size()==source.log.size());
    assert(restored.shots.size()==source.shots.size());
    assert(restored.reports.size()==source.reports.size());
    for (size_t i=0;i<source.log.size();++i) {
        assert(restored.log[i].text==source.log[i].text);
        assert(restored.log[i].time==source.log[i].time);
    }
    for (int i=0;i<15;++i) {
        const auto& a=source.assets[i];
        const auto& b=restored.assets[i];
        assert(a.phase==b.phase && a.fuel==b.fuel && a.lift==b.lift && a.eta==b.eta);
        assert(a.loc.lat==b.loc.lat && a.loc.lon==b.loc.lon && a.pir==b.pir);
        const auto ca=source.camera(i), cb=restored.camera(i);
        assert(ca.status==cb.status && ca.along==cb.along && ca.count==cb.count);
    }
}
void rosterAndOrders() {
    Sim s;
    assert(s.assets.size()==15 && s.fields.size()==3 && s.pirs.size()==6);
    assert(s.assets[3].phase==Phase::Hold && s.assets[4].phase==Phase::Hold);
    assert(s.fields[0].heading==206.64685 && s.fields[1].heading==92.52698 && s.fields[2].heading==65.73208);
    for (int i=0;i<6;++i) {
        assert(s.open(i)==(i<3));
        assert(s.truth(i,0)>=1 && s.truth(i,0)<=5);
        assert(s.truth(i,0)!=s.truth(i,Day));
    }
    assert(!s.task(-1,0) && !s.task(7,0) && !s.task(0,-1) && !s.task(0,4));
    assert(!s.task(0,1,true) && !s.cycleMode(6));
    assert(s.risk(5,0)<s.risk(1,0));
    assert(s.risk(4,0,true)<s.risk(4,0));
    assert(s.eta(4,1,true)<s.eta(4,1));
    assert(s.task(4,1,true));
    const double eta=s.assets[4].eta;
    while (!s.camera(4).live && s.now<eta) s.advance(s.nextEvent()-s.now);
    assert(s.now<eta && s.camera(4).canCapture);
    s.advance(eta-s.now);
    assert(s.assets[4].phase==Phase::Station && s.camera(4).site==1);
    assert(std::abs(s.assets[4].loc.lon-s.pirs[1].loc.lon)>.5);
    assert(s.capture(4));
    assert(s.task(4,2));
    assert(s.recall(4) && !s.task(4,1));
    sameReplay(s);
}
void departures() {
    // Every aircraft on the ground and all six destinations. The second
    // half of the day is compared at equal elapsed launch time.
    for (int asset : {0,1,2,5,6}) {
        Sim reference;
        assert(reference.task(asset,0));
        const double lift=reference.assets[asset].lift;
        assert(lift==40 && reference.camera(asset).along==35);
        for (int pir=0;pir<6;++pir) {
            Sim s;
            const double start=s.pirs[pir].issued;
            s.advance(start);
            assert(s.task(asset,pir));
            assert(!s.capture(asset));
            assert(s.assets[asset].lift==start+lift);
            Sim base=reference;
            for (int step=0;step<400;++step) {
                Camera c=s.camera(asset), r=base.camera(asset);
                assert(c.live && !c.canCapture && c.field==s.assets[asset].field && c.site==-1);
                assert(c.along==r.along && c.lateral==r.lateral && c.height==r.height);
                assert(c.pitch==r.pitch && c.yaw==r.yaw && c.fov==r.fov);
                assert(s.assets[asset].loc.lat==base.assets[asset].loc.lat);
                assert(s.assets[asset].loc.lon==base.assets[asset].loc.lon);
                assert(c.height>=1.35 && c.along>=35 && c.along<5580);
                if (step==160) assert(s.assets[asset].phase==Phase::Climb && c.along==1195);
                s.advance(.25);
                base.advance(.25);
            }
            assert(s.now-s.assets[asset].lift==60);
            assert(s.assets[asset].phase==Phase::Transit);
            assert(!s.camera(asset).live && s.camera(asset).field==-1);
            sameReplay(s);
        }
    }

    Sim s;
    assert(s.task(0,0) && s.task(1,1) && s.task(2,0) && s.task(5,2));
    assert(s.assets[0].lift==s.assets[2].lift && s.assets[1].lift==140);
    assert(s.assets[1].phase==Phase::Queued && s.assets[5].phase==Phase::Queued);
    assert(s.recall(5) && s.assets[5].phase==Phase::Ready);
    s.advance(45.125);
    auto before=s.camera(0);
    assert(s.task(0,2));
    assert(s.camera(0).along==before.along && s.camera(0).height==before.height);
    s.advance(54.874);
    assert(s.camera(0).live);
    s.advance(100-s.now);
    assert(!s.camera(0).live && s.assets[1].phase==Phase::Roll);
    s.advance(99.999);
    assert(s.camera(1).live);
    s.advance(200-s.now);
    assert(!s.camera(1).live);
    sameReplay(s);
}
void recovery() {
    Sim s;
    assert(s.task(2,2));
    s.advance(61);
    assert(s.recall(2));
    assert(s.camera(2).live && s.assets[2].phase==Phase::Climb);
    s.advance(39);
    assert(s.assets[2].phase==Phase::Return && !s.camera(2).live);
    const double stop=s.assets[2].eta;
    s.advance(stop-s.now-120);
    assert(s.assets[2].phase==Phase::Landing);
    assert(s.camera(2).field==1 && s.camera(2).along==-5400 && s.camera(2).height>280);
    s.advance(90);
    assert(s.camera(2).along==0 && s.camera(2).height==1.35);
    s.advance(30);
    assert(s.assets[2].phase==Phase::Service && !s.task(2,0));
    s.advance(6*3600);
    assert(s.assets[2].phase==Phase::Ready && s.assets[2].fuel==s.assets[2].endurance);
    assert(s.task(2,3));
    sameReplay(s);
}
void collectionAndScore() {
    Sim s;
    assert(!s.camera(7).live && !s.capture(7));
    assert(s.nextEvent()==120);
    s.advance(120);
    assert(s.camera(7).live && s.camera(7).quality==2);
    s.advance(60.125);
    assert(s.camera(7).quality==3 && s.capture(7));
    const auto original=s.shots[0];
    assert(!s.report(0));
    assert(!s.analyze(0,-1) && !s.analyze(0,10));
    assert(s.analyze(0,original.camera.count) && s.report(0,2));
    assert(s.analyze(0,0)); // filing freezes the earlier assessment
    assert(s.reports[0].estimate==original.camera.count);
    s.advance(240-s.now);
    assert(!s.camera(7).live && s.score()==0);
    s.advance(60.125);
    assert(s.score()>0 && s.pirs[0].complete && s.reports[0].delivered);
    const int first=s.score();
    assert(s.report(0,2,2));
    assert(s.analyze(0,original.camera.count) && s.report(0,2,1));
    s.advance(1800);
    assert(s.score()==first);
    s.advance(4*3600);
    assert(s.truth(0,s.now)!=original.camera.count);
    assert(s.shots[0].camera.count==original.camera.count);
    assert(s.extend(0) && !s.extend(0));
    assert(s.extend(1) && s.extensions==0 && !s.extend(2));
    s.advance(10*3600-s.now);
    assert(!s.report(0,1,0) && s.report(0,1,1));
    assert(s.camera(0).night && s.camera(6).night);
    sameReplay(s);
    s.advance(300000);
    assert(s.now==Day && s.nextEvent()==Day && !s.capture(0) && !s.report(0));
    sameReplay(s);
}
void coverageAndDeadlines() {
    Sim s;
    std::array<bool,8> seen{};
    const auto all=s.passes;
    for (const auto& p:all) {
        assert(p.start>=s.now && p.end>p.start && p.end<=Day);
        s.advance((p.start+p.end)/2-s.now);
        const auto c=s.camera(p.asset);
        assert(c.pir==p.pir && c.live && c.count==s.truth(p.pir,s.now));
        seen[p.asset-7]=true;
        if (s.pirs[p.pir].complete || !c.canCapture || c.quality<s.pirs[p.pir].level) continue;
        assert(s.capture(p.asset));
        int shot=int(s.shots.size())-1;
        assert(s.analyze(shot,c.count));
        assert(s.report(shot,2,0));
    }
    for (bool active:seen) assert(active);
    s.advance(Day);
    assert(s.score()==100);
    sameReplay(s);

    Sim a;
    a.advance(180);
    assert(a.capture(7) && a.analyze(0,a.truth(0,180)));
    a.advance(a.pirs[0].deadline-a.now-119);
    assert(a.report(0));
    auto extended=a;
    assert(extended.extend(0));
    a.advance(120); extended.advance(120);
    assert(!a.pirs[0].complete && a.score()==0);
    assert(extended.pirs[0].complete && extended.score()>0);
}
void malformedSaves() {
    Sim s;
    assert(s.task(0,2));
    const auto saved=s.save();
    for (const auto& x:{"", "WF2 0 -1 0", "WF2 2 1 0 extra", "WF2 3 2 1\n2 1 0 0 2\n",
                        "WF2 42 8 1\n2 2 -1 3 0\n","WF2 2 0 1\n1 1 0 0 0\n",
                        "WF2 2 0 1\n0 1 2147483647 2 0\n","WF2 42 86401 0\n","WF2 2 nan 0\n"}) {
        assert(!s.load(x));
        assert(s.save()==saved);
    }
    s.advance(-5);
    s.advance(std::numeric_limits<double>::quiet_NaN());
    assert(s.now==0);
}
void mixedOrders() {
    // Exercise off-grid timestamps and the exact event instants across many
    // overlapping departures, recalls, acquisitions, and submission attempts.
    for (int seed=0;seed<24;++seed) {
        Sim s(seed);
        std::minstd_rand g(1+seed);
        while (s.now<Day) {
            for (int action=0;action<5;++action) {
                const int a=int(g()%7), p=int(g()%6);
                switch (g()%8) {
                case 0: case 1: case 2: s.task(a,p,(g()%4)==0); break;
                case 3: s.recall(a); break;
                case 4: s.cycleMode(a); break;
                case 5: s.extend(p); break;
                case 6: case 7: {
                    const int asset=int(g()%15);
                    if (s.capture(asset)) {
                        const int shot=int(s.shots.size())-1;
                        assert(s.analyze(shot,int(g()%6)));
                        s.report(shot,int(g()%3),int(g()%3));
                    }
                    break;
                }
                }
            }
            assert(s.nextEvent()>s.now);
            for (int a=0;a<15;++a) {
                const auto c=s.camera(a);
                const auto& state=s.assets[a];
                assert(std::isfinite(state.loc.lat) && std::isfinite(state.loc.lon));
                assert(state.fuel>=0 && state.fuel<=state.endurance);
                if (c.canCapture) assert(c.live && c.pir>=0 && s.open(c.pir));
                if (state.phase==Phase::Climb) assert(s.now>=state.lift && s.now<state.lift+LaunchSeconds);
                if (state.phase==Phase::Transit) assert(c.field==-1);
            }
            assert(s.score()>=0 && s.score()<=100);
            s.advance((g()%2)==0 ? s.nextEvent()-s.now : .001+double(g()%1200000)/1000);
        }
        sameReplay(s);
    }
}
void repeatability() {
    int lost=0;
    for (int seed=-18;seed<=100;++seed) {
        Sim s(seed);
        assert(s.task(0,1));
        assert(s.task(5,0));
        s.advance(15.125);
        assert(s.cycleMode(0));
        s.advance(65.375);
        assert(s.task(5,1));
        auto byTick=s;
        while (byTick.now<Day) byTick.advance(77.125);
        s.advance(Day);
        assert(s.log.size()==byTick.log.size());
        for (size_t i=0;i<s.log.size();++i) {
            assert(s.log[i].time==byTick.log[i].time && s.log[i].text==byTick.log[i].text);
        }
        if (s.assets[0].phase==Phase::Lost) ++lost;
        else assert(s.assets[0].phase==Phase::Service || s.assets[0].phase==Phase::Ready);
        sameReplay(s);
    }
    assert(lost>0 && lost<119);
}
}

int main() {
    rosterAndOrders();
    departures();
    recovery();
    collectionAndScore();
    coverageAndDeadlines();
    malformedSaves();
    repeatability();
    mixedOrders();
    std::cout << "WatchSim passed. 30 departures, all satellite passes, reporting, recovery, 119 seeded watches and 24 mixed-order replays.\n";
}
