#include "WatchSim.h"
#include "LaunchLine.h"

#include <algorithm>
#include <cmath>
#include <cstdint>
#include <iomanip>
#include <locale>
#include <sstream>
#include <utility>

namespace wf {
namespace {

template<class T>
bool valid(const T& items,int i) { return i>=0 && i<int(items.size()); }
int siteFor(const std::string& key,bool moving) {
    if(moving && key!="MILITIA") return 5;
    if(key=="RADARS" || key=="FIGHTERS") return 0;
    if(key=="AMPHIB" || key=="SORTIE" || key=="SUBS") return 1;
    if(key=="DREDGE" || key=="MILITIA") return 2;
    return 5;
}
int tier(std::string value) {
    return value=="target" || value=="very_high" ? 3 : value=="classify" || value=="high" ? 2 :
           value=="medium" || value=="identify" ? 1 : 0;
}
Mode band(const std::string& value) {
    return value=="SAR" ? Mode::SAR : value=="ISAR" ? Mode::ISAR : value=="IR" ? Mode::IR : Mode::EO;
}
Phase condition(const J& r,double now) {
    auto phase=r["phase"].s(), visual=r["flight"]["phase"].s();
    if(phase=="lost") return Phase::Lost;
    if(visual=="roll") return Phase::Roll;
    if(visual=="climb" && now<r["flight"]["lift"].n(-1000)+LaunchSeconds) return Phase::Climb;
    if(visual=="final" || visual=="rollout" || visual=="taxi-in") return Phase::Landing;
    if(visual=="taxi" || visual=="lineup" || visual=="start" || phase=="queued") return Phase::Queued;
    if(phase=="parked") return Phase::Ready;
    if(phase=="rtb") return Phase::Return;
    if(phase=="turnaround" || phase=="repair") return Phase::Service;
    if(phase=="transit") return Phase::Transit;
    if(phase=="hold" || phase=="holding") return Phase::Hold;
    return Phase::Station;
}

} // namespace

const char* name(Phase phase) {
    switch (phase) {
    case Phase::Ready: return "Ready";
    case Phase::Queued: return "Queued";
    case Phase::Roll: return "Takeoff roll";
    case Phase::Climb: return "Climbing";
    case Phase::Transit: return "Transit";
    case Phase::Station: return "On station";
    case Phase::Hold: return "Holding";
    case Phase::Return: return "Returning";
    case Phase::Landing: return "Landing";
    case Phase::Service: return "Servicing";
    case Phase::Lost: return "Lost";
    case Phase::Orbit: return "Orbit";
    }
    return "Unknown";
}
const char* name(Mode mode) {
    switch (mode) {
    case Mode::EO: return "EO";
    case Mode::IR: return "IR";
    case Mode::SAR: return "SAR";
    case Mode::ISAR: return "ISAR";
    }
    return "-";
}
std::string clockText(double seconds) {
    const int s=std::isfinite(seconds) ? static_cast<int>(std::clamp(seconds,0.0,Day)) : 0;
    std::ostringstream os;
    os << std::setfill('0') << std::setw(2) << s/3600 << ':' << std::setw(2) << (s/60)%60
       << ':' << std::setw(2) << s%60 << 'Z';
    return os.str();
}

Sim::Sim() {
    fields = {{{"Basa",{14.996991926,120.497876974},206.64685},
               {"Bautista",{9.742634969,118.747147810},92.52698},
               {"Andersen",{13.574830982,144.915284873},65.73208}}};
}

bool Sim::begin(const FString& directory,int newSeed,bool heavyLoad,const FString& data,bool restart,int commandSeed) {
    J reply=rules.open(directory,newSeed,heavyLoad,data,restart,commandSeed);
    if(!reply["ok"].b()) { message=reply["why"].s(); return false; }
    const J saved=J::parse(data);
    seed=int(saved["seed"].n(newSeed));
    heavy=saved.has()?saved["heavy"].b():heavyLoad;
    highWater=saved["high"].n(reply["t"].n());
    viewing=selected=0; manualSensor=-1; planning=false; plan=J(); planAsOf=-1;
    gaze=J(); cueSensor=-1;
    fieldWidth=panX=panZ=0;
    assets.clear(); pirs.clear(); holdDatum=false;
    holdPasses=saved["hold"]["passes"].s("all");
    if(holdPasses!="off" && holdPasses!="p1") holdPasses="all";
    holdEvents=!saved["hold"]["events"].has() || saved["hold"]["events"].b();
    if(!project(reply)) return false;
    if(saved["cues"].object()) chooseCue("restore",now,saved["cues"]);
    return true;
}
FString Sim::save() {
    auto result=rules.call(obj({{"op","save"},{"t",now},{"high",highWater}}));
    if(!result["save"].object()) return {};
    return obj({{"format","sentry-native-1"},{"id",rules.worldID},{"seed",seed},{"heavy",heavy},
        {"time",now},{"high",highWater},{"hold",holdSettings()},{"cues",result["cues"]},{"record",result["save"]}}).dump();
}
int Sim::target(const std::string& id) const {
    for(int i=0;i<int(pirs.size());i++) if(pirs[i].id==id) return i;
    return -1;
}
int Sim::subject(int pir) const {
    if(!valid(pirs,pir)) return -1;
    return pirs[pir].parent.empty()?pir:target(pirs[pir].parent);
}
int Sim::collector(const std::string& id) const {
    for(int i=0;i<int(assets.size());i++) if(assets[i].uid==id) return i;
    return -1;
}
bool Sim::project(const J& reply) {
    if(!reply["ok"].b()) { message=reply["why"].s(); return false; }
    state=reply;
    asOf=now=reply["t"].n(); highWater=std::max(now,highWater);
    next=reply["next"].n(Day);
    nextCueTime=reply["nextCue"].n(Day);
    nextPlanTime=reply["nextPlan"].n(Day);
    cue=reply["cue"];
    pirs.clear(); extensions=int(reply["extensions"].n());
    for(auto r:reply["pirs"].items()) {
        Pir p;
        p.id=r["id"].s(); p.title=r["title"].s(); p.question=r["question"].s();
        p.priority=int(r["priority"].n()); p.level=tier(r["level"].s());
        p.parent=r["parent"].s(); p.key=r["key"].s(); p.moving=r["moving"].b();
        p.site=siteFor(p.key,p.moving);
        p.loc={r["lat"].n(),r["lon"].n()}; p.state=r["state"].s();
        p.issued=r["issued"].n(); p.deadline=r["deadline"].n();
        p.extended=r["escalated"].b(); p.complete=p.state=="reported"; p.data=r;
        pirs.push_back(std::move(p));
    }
    if(!valid(pirs,selected)) selected=0;
    int index=0;
    for(bool satellite:{false,true}) for(auto r:reply[satellite?"satellites":"aircraft"].items()) {
        Asset a;
        a.data=r; a.uid=r["id"].s(); a.id=satellite?a.uid:r["name"].s(a.uid.c_str());
        a.type=r["type"].s(r["name"].s().c_str());
        // Plot the drawn approach, runway and departure positions just as
        // the old map did. Access and fuel still use the unaltered rules.
        const J position=r["flight"]["drawn"].b()?r["flight"]:r;
        a.loc={position["lat"].n(r["lat"].n()),position["lon"].n(r["lon"].n())};
        a.phase=satellite?Phase::Orbit:condition(r,now);
        a.field=satellite?-1:r["home"].s()=="ANDERSEN"?2:r["home"].s()=="BAUTISTA"?1:0;
        for(auto m:r["modes"].items()) a.modes.push_back(band(m.s()));
        if(a.modes.empty()) a.modes.push_back(band(r["mode"].s()));
        if(valid(assets,index) && assets[index].uid==a.uid && valid(a.modes,assets[index].sensor)) a.sensor=assets[index].sensor;
        a.pir=target(r["pir"].s()); a.standoff=r["profile"].s()=="standoff";
        a.roll=r["flight"]["roll"].n(-1); a.lift=r["flight"]["lift"].n(-1);
        a.eta=r["eta"].n(r["readyAt"].n());
        a.endurance=r["endurance"].n(); a.fuel=r["fuel"].n();
        a.label=r["flight"]["words"].s(name(a.phase));
        if(valid(assets,index)) assets[index]=std::move(a); else assets.push_back(std::move(a));
        ++index;
    }
    assets.resize(index);
    if(!valid(assets,viewing)) viewing=0;
    if(reply["plan"].object()){ plan=reply["plan"]; planAsOf=now; }
    projectView(reply["camera"]);
    passes.clear();
    for(auto r:reply["passes"].items()) {
        const int i=collector(r["asset"].s()), p=target(r["pir"].s());
        if(i<0 || p<0) continue;
        Pass pass{i,p,r["start"].n(),r["end"].n(),r["peak"].n(),r["maxElevation"].n()};
        passes.push_back(pass);
        if(assets[i].pir<0) { assets[i].pir=p; assets[i].eta=pass.start; }
    }
    shots.clear();
    for(auto r:reply["shots"].items()) {
        Shot s;
        s.asset=collector(r["asset"].s()); s.pir=target(r["pir"].s()); s.time=r["t"].n();
        if(s.asset<0 || s.pir<0) continue;
        s.id=r["id"].s(); s.available=r["delivered"].b(); s.data=r;
        s.camera.mode=band(r["mode"].s()); s.camera.pir=s.pir; s.camera.site=pirs[s.pir].site;
        s.camera.gsd=r["gsd"].n();
        shots.push_back(s);
        if(!s.available && r["availableAt"].n()>now) next=std::min(next,r["availableAt"].n());
    }
    reports.clear();
    for(auto r:reply["reports"].items()) {
        Report report;
        report.pir=target(r["pir"].s()); report.sent=r["t"].n(); report.data=r;
        report.arrival=r["delivery"]["at"].n(Day+1);
        report.delivered=r["delivery"]["status"].s()=="delivered" && report.arrival<=now;
        reports.insert(reports.begin(),report);
    }
    log.clear();
    for(auto r:reply["events"].items()) {
        auto text=r["title"].s();
        if(!r["text"].s().empty()) text+="   "+r["text"].s();
        log.insert(log.begin(),Event{r["t"].n(),text});
    }
    return true;
}
void Sim::select(int pir,int asset,bool withPlan) {
    if(!valid(pirs,pir)||!valid(assets,asset)) return;
    const bool change=selected!=pir || viewing!=asset;
    if(change || !withPlan) holdDatum=false;
    if(change || !observing) { manualSensor=-1; gaze=J(); cueSensor=-1; }
    if(selected!=pir){plan=J(); planAsOf=-1;}
    selected=pir; viewing=asset; planning=withPlan;
    if(change || (withPlan && (!plan.has() || now-planAsOf>=10))) refresh(withPlan);
}
void Sim::projectView(const J& view) {
    activeLook=view;
    motionAt=now;
    siteFrame.reset();
    if(activeLook.object()) activeLook.set(TEXT("t"),now);
    if(gaze.object()) {
        // Adopt the clamped lens and bearing even on the initial ahead
        // command. Only a deliberate heading lock follows a later turn.
        const auto freeView=activeLook["free"];
        if(freeView.object()) {
            gaze=obj({{"yaw",freeView["yaw"]},{"pitch",freeView["pitch"]},
                      {"fov",freeView["fov"]},{"locked",freeView["locked"]}});
        } else {
            gaze=J(); cueSensor=-1;
        }
    }
    if(valid(assets,viewing) && (activeLook["ok"].b() || activeLook["state"].s()=="airfield")) {
        auto& current=assets[viewing];
        const auto actual=band(activeLook["mode"].s());
        for(int i=0;i<int(current.modes.size());++i)
            if(current.modes[i]==actual) current.sensor=i;
        if(manualSensor!=current.sensor) manualSensor=-1;
    } else manualSensor=-1;
}
J Sim::viewRequest(const char* op) const {
    J requestData=obj({{"op",op},{"t",now},{"asset",assets[viewing].uid},{"pir",pirs[selected].id},
                       {"pan",obj({{"x",panX},{"z",panZ}})}});
    // Leave mode unspecified until the operator actively chooses a sensor.
    // The original rules decide the default from profile, range and daylight.
    if(valid(assets[viewing].modes,manualSensor))
        requestData.set(TEXT("mode"),name(assets[viewing].modes[manualSensor]));
    if(observing) requestData.set(TEXT("renderScreens"),true);
    if(gaze.object() && observing) requestData.set(TEXT("gaze"),gaze);
    requestData.set(TEXT("width"),width); requestData.set(TEXT("height"),height);
    if(fieldWidth>0) requestData.set(TEXT("field"),fieldWidth);
    return requestData;
}
void Sim::refreshView(bool onlyIfDue) {
    if(!valid(assets,viewing)||!valid(pirs,selected)) return;
    if(onlyIfDue && now-activeLook["t"].n() < 1./30.) return;
    const J reply=rules.call(viewRequest("lens"));
    if(reply["ok"].b()) projectView(reply["camera"]);
    else UE_LOG(LogTemp,Warning,TEXT("Lens read failed: %s"),*reply["why"].str());
}
// On the pad and on the common departure, update nearby aircraft at the
// lens rate. A full watch read stays on its own clock. The player camera,
// its timing, follow handoffs and collection eligibility stay with that read.
void Sim::sampleFieldMotion(bool settle) {
    // A paused frame should match reopening the watch at this precise instant.
    if(!observing || now<=motionAt || (!settle && now-motionAt+1e-9<1./30.) || !valid(assets,viewing) ||
       !valid(pirs,selected) || activeLook["state"].s()!="airfield") return;
    motionAt=now;
    auto requestData=viewRequest("lens");
    requestData.set(TEXT("fieldMotion"),true);
    const J view=rules.call(requestData)["camera"];
    if(view["state"].s()!="airfield") return;
    // activeLook can share its JSON object with the last complete reply.
    // Copy just that outer object, retaining all non-motion fields verbatim.
    J frame=obj();
    frame.value->AsObject()->Values=activeLook.value->AsObject()->Values;
    frame.set(TEXT("visitors"),view["visitors"]);
    frame.set(TEXT("blue"),view["blue"]);
    frame.set(TEXT("redAir"),view["redAir"]);
    if(activeLook["taxiView"].object() && view["taxiView"].object())
        frame.set(TEXT("taxiView"),view["taxiView"]);
    activeLook=frame;
}
void Sim::refresh(bool withPlan) {
    if(!valid(assets,viewing)||!valid(pirs,selected)) return;
    auto requestData=viewRequest("read");
    requestData.set(TEXT("plan"),withPlan);
    requestData.set(TEXT("eventLimit"),36);
    requestData.set(TEXT("detectIntercept"),observing && now>=highWater);
    if(!project(rules.call(requestData))) UE_LOG(LogTemp,Warning,TEXT("Watch read failed: %s"),UTF8_TO_TCHAR(message.c_str()));
}
bool Sim::action(const char* op,const TArray<J>& args) {
    if(now>=Day){ message="The watch is closed."; return false; }
    if(now<highWater-.00001){ message="Return to the latest time to issue decisions."; return false; }
    auto requestData=obj({{"op","action"},{"action",op},{"args",array(args)}});
    if(FCStringAnsi::Strcmp(op,"order")==0) requestData.set(TEXT("orderReceipt"),true);
    const J reply=rules.call(requestData);
    const bool ok=reply["ok"].b();
    message=ok?reply["orderReceipt"].s("Decision recorded."):reply["why"].s("Action unavailable.");
    if(ok) { plan=J(); planAsOf=-1; refresh(planning); }
    return ok;
}
void Sim::review(double t) {
    holdDatum=false;
    now=std::clamp(t,0.,highWater);
    plan=J(); planAsOf=-1;
    refresh(planning);
}
void Sim::advance(double seconds) {
    if(!std::isfinite(seconds) || seconds<0) return;
    double destination=std::min(Day,now+seconds);
    // The HUD advances by a delta. Undo sub-nanosecond roundoff when that
    // delta targets a cue, so exact pass edges and ties remain inclusive.
    const double at=cue["t"].n(-1);
    if(at>now && std::abs(at-destination)<1e-9) destination=at;
    now=destination;
    highWater=std::max(now,highWater);
    const bool boundary=now>=nextPlanTime;
    if(boundary && !planning) { plan=J(); planAsOf=-1; }
    if(boundary || now-asOf>=.2 || seconds==0 || now>=next || now==Day)
        refresh(planning && (boundary || now-planAsOf>=10));
    else if(gaze.object() || (observing && activeLook["orbital"].b())) refreshView(true);
}
J Sim::holdSettings() const {
    return obj({{"passes",holdPasses},{"events",holdEvents}});
}
double Sim::chooseCue(const char* mode,double targetTime,const J& saved,double limit) {
    const J reply=rules.call(obj({{"op","cue"},{"mode",mode},{"from",now},{"t",targetTime},
        {"high",highWater},{"hold",holdSettings()},{"saved",saved},{"limit",limit}}));
    deferredCue=reply["deferred"].b();
    if(!reply["ok"].b()) {
        message=reply["why"].s("Alert unavailable.");
        UE_LOG(LogTemp,Warning,TEXT("Watch alert failed: %s"),UTF8_TO_TCHAR(message.c_str()));
        return now;
    }
    cue=reply["cue"];
    nextCueTime=reply["nextCue"].n(Day);
    return reply["t"].n(now);
}
void Sim::autoCue(double targetTime,double limit) {
    if(std::isfinite(targetTime) && targetTime>highWater && targetTime>=nextCueTime)
        chooseCue("auto",std::min(targetTime,Day),J(),limit);
}
double Sim::nextEvent(double limit) {
    return chooseCue("manual",now,J(),limit);
}
void Sim::cellUpdate() {
    plan=J(); planAsOf=-1;
    nextCueTime=now;
    refresh(planning);
}
void Sim::dismissCue() {
    chooseCue("dismiss",now);
}
bool Sim::open(int pir) const { return valid(pirs,pir) && now>=pirs[pir].issued && now<pirs[pir].deadline; }
J Sim::options(int asset,int pir,bool standoff) const {
    if(selected!=pir || !valid(assets,asset)) return J();
    J rows=plan[assets[asset].uid.c_str()];
    for(auto r:rows.items()) if(r["profile"].s()==(standoff?"standoff":"close")) return r;
    return rows[0];
}
double Sim::eta(int asset,int pir,bool standoff) const {return options(asset,pir,standoff)["eta"].n(-1);}
double Sim::risk(int asset,int pir,bool standoff) const {return options(asset,pir,standoff)["risk"]["p"].n();}
bool Sim::task(int asset,int pir,bool standoff) {
    if(!valid(assets,asset) || !valid(pirs,pir) || assets[asset].field<0) return false;
    if(!open(pir)) {message="This requirement has closed.";return false;}
    const bool hold=holdDatum && planning && !observing && selected==pir && viewing==asset;
    select(pir,asset,true); refresh(true);
    auto choice=options(asset,pir,standoff);
    if(!choice.object() || choice["blocked"].has()) {message=choice["blocked"].s("No profile available."); return false;}
    // Only an explicit hold on this moving target suppresses crew search.
    // A routine launch carries no search override, as in the original planner.
    const auto extra=hold && choice["search"].object()?obj({{"search",false}}):obj({});
    const bool accepted=action("order",{assets[asset].uid,pirs[pir].id,choice["profile"],now,extra});
    if(accepted) holdDatum=false;
    return accepted;
}
bool Sim::recall(int asset,bool fuel) {
    if(!valid(assets,asset) || assets[asset].field<0) return false;
    const auto row=assets[asset].data;
    const bool queued=row["phase"].s()=="queued";
    if(!queued && (!row["airborne"].b() || row["damaged"].b() || row["phase"].s()=="rtb")) {
        message="Aircraft status changed. Check the current assignment."; return false;
    }
    const auto id=assets[asset].uid;
    if(!action("recall",{id,now,fuel})) return false;
    holdDatum=false;
    message=queued?"Launch cancelled.":fuel?"Returning for fuel.":"Returning to base.";
    return true;
}
bool Sim::lookAhead(int asset,bool lock) {
    const Camera current=camera(asset);
    if(!observing || !current.canLookAhead || !current.live) return false;
    if(!gaze.object()) cueSensor=manualSensor;
    gaze=lock?obj({{"locked",true},{"yaw",0},{"pitch",0},{"fov",current.freeLook?current.fov:26.}}):
              obj({{"ahead",true}});
    refreshView();
    return camera(asset).freeLook;
}
bool Sim::steerView(int asset,double yaw,double pitch,double fov,bool keepHeadingLock) {
    if(!observing || !std::isfinite(yaw) || !std::isfinite(pitch) ||
       !std::isfinite(fov) || fov<=0.) return false;
    const Camera current=camera(asset);
    if(!current.freeLook) return false;
    gaze=obj({{"yaw",yaw},{"pitch",pitch},{"fov",fov},
              {"locked",keepHeadingLock && current.headingLocked}});
    refreshView();
    return camera(asset).freeLook;
}
void Sim::returnToCue() {
    if(!gaze.object()) return;
    gaze=J();
    manualSensor=cueSensor;
    cueSensor=-1;
    refreshView();
}
bool Sim::selectMode(int asset,int index) {
    if(!valid(assets,asset) || asset!=viewing || !valid(assets[asset].modes,index) ||
       assets[asset].sensor==index) return false;
    const auto option=activeLook["sensors"][index];
    if(!option["ok"].b()) {
        message=option["why"].s("This sensor is unavailable for this look.");
        return false;
    }
    // Selecting the usual mode returns control to the automatic profile.
    manualSensor=option["usual"].b()?-1:index;
    if(gaze.object()) refreshView(); else refresh();
    message=std::string(name(assets[asset].mode()))+" selected.";
    return true;
}
bool Sim::cycleMode(int asset) {
    if(!valid(assets,asset) || asset!=viewing) return false;
    const auto& current=assets[asset];
    for(int offset=1;offset<int(current.modes.size());++offset) {
        const int index=(current.sensor+offset)%int(current.modes.size());
        if(selectMode(asset,index)) return true;
    }
    message="No other sensor is available for this look.";
    return false;
}
int Sim::score() const { return int(std::round(state["score"].n())); }
double Sim::exposureField(int asset) {
    const auto shown=camera(asset);
    if(asset!=viewing || !shown.canCapture || !valid(pirs,shown.pir)) return 0.;
    auto data=viewRequest("exposureField");
    data.set(TEXT("pir"),pirs[shown.pir].id);
    data.set(TEXT("mode"),name(shown.mode));
    const auto reply=rules.call(data);
    return reply["ok"].b()?reply["field"].n():0.;
}
bool Sim::capture(int asset,bool preemptedOnly) {
    const auto shown=camera(asset);
    if(!shown.canCapture) { message="No collectable image."; return false; }
    J optionsForShot=obj({{"width",width},{"height",height},{"pan",obj({{"x",panX},{"z",panZ}})}});
    if(fieldWidth>0) optionsForShot.set(TEXT("field"),fieldWidth);
    const auto prior=message;
    const bool ok=action(preemptedOnly?"preempted":"capture",
        {assets[asset].uid,pirs[shown.pir].id,name(shown.mode),now,optionsForShot});
    if(!ok && preemptedOnly) message=prior;
    if(ok && !shots.empty()) {
        const auto& last=shots.back();
        message=last.data["bumped"].b()?"The vendor preempted this pass. No imagery will arrive.":
            last.available?"Exposure available for analysis.":"Exposure recorded. Check delivery status in Imagery.";
    }
    return ok;
}

// Only the image presented between full reads may use this sample. Keep
// activeLook, the shutter, manual controls and challenge polling on the
// watch reply. A changed subject or access state waits for that reply.
void Sim::sampleSiteMotion(int asset,Camera& display,bool settle) {
    if(!observing || asset!=viewing || !valid(assets,asset) || !valid(pirs,selected) ||
       assets[asset].field<0 || !display.canCapture || display.site<0) return;
    if(now>motionAt && (settle || now-motionAt+1e-9>=1./30.)) {
        motionAt=now;
        siteFrame.reset();
        J look=rules.call(viewRequest("lens"))["camera"];
        if(!look["ok"].b() || !look["live"].b() || look["free"].object() ||
           look["orbital"].b() || look["asset"].s()!=assets[asset].uid ||
           look["state"].s()!=activeLook["state"].s() ||
           look["ccd"].b()!=activeLook["ccd"].b()) return;
        look.set(TEXT("t"),now);
        auto nextFrame=camera(asset,look);
        if(!nextFrame.canCapture || nextFrame.pir!=display.pir || nextFrame.site!=display.site ||
           nextFrame.mode!=display.mode || nextFrame.key!=display.key || nextFrame.variant!=display.variant ||
           nextFrame.count!=display.count || nextFrame.status!=display.status) return;
        // PointCamera keys shore geometry to a rounded island anchor.
        // A regular read must own each rebuild and its frame-age reset.
        if(nextFrame.key=="BARRIER" && (look["part"].s()!="moving" || nextFrame.variant=="true"))
            for(const auto* axis:{"dx","dz"})
                if(FMath::RoundToInt(look[axis].n())!=FMath::RoundToInt(activeLook[axis].n())) return;
        siteFrame=std::move(nextFrame);
    }
    if(siteFrame) display=*siteFrame;
}

Camera Sim::camera(int asset) const {
    return camera(asset,activeLook);
}
Camera Sim::camera(int asset,const J& look) const {
    Camera c;
    if(!valid(assets,asset) || now>=Day || asset!=viewing) {c.status="Awaiting selection";return c;}
    const Asset& a=assets[asset];
    c.mode=a.mode(); c.status=a.label;
    c.data=look;
    if(a.field>=0 && look["state"].s()=="airfield") {
        const J pose=a.data["flight"];
        const auto phase=pose["phase"].s();
        // Launch video follows one centreline. Only the aircraft's actual roll
        // and lift times select the frame. Orders and route are left untouched.
        const double t=now-a.lift;
        if(phase=="climb" && t>=LaunchSeconds) { c.status="In transit";return c; }
        c.live=true; c.field=a.field; c.mode=band(look["mode"].s()); c.fov=67;
        c.night=look["solar"]["elevation"].n()<0;
        c.along=WatchLaunch::RollStart(c.field); c.height=1.35; c.pitch=-2;
        if(a.lift>0 && a.roll>=0 && now>=a.roll && t<LaunchSeconds) {
            const double duration=std::max(1.,a.lift-a.roll);
            const double speed=58;
            const double lift=std::max(0.,t);
            const double run=t<0 ? .5*speed*(duration+t)*(duration+t)/duration : .5*speed*duration+speed*t+.25*t*t;
            // Join the original accelerated roll without a jump in pose,
            // speed or liftoff point. Preserve every airborne sight line.
            c.along+=run+(35.-c.along)*FMath::SmoothStep(0.,duration,t+duration);
            c.height+=5.7*(lift-2.*(1.-std::exp(-lift*.5)));
            c.pitch+=5.*FMath::SmoothStep(-3.,2.,t)-11.*FMath::SmoothStep(2.,23.,t);
            c.status="Takeoff roll   /   "+fields[a.field].name;
            if(t>=0) c.status="Launch   "+std::to_string(int(std::ceil(LaunchSeconds-t)))+" s";
        } else if((phase=="taxi-in" || phase=="roll" || phase=="rollout") && look["taxiView"].object()) {
            // The rules apron is schematic. An abandoned takeoff gets
            // this pose from roll through braking and the paved return.
            const auto apron=look["taxiView"];
            c.along=apron["x"].n(); c.lateral=apron["y"].n(); c.yaw=apron["yaw"].n();
        } else if(phase=="final" || phase=="descent" || phase=="rollout" || phase=="taxi-in") {
            const auto& f=fields[c.field];
            double north=(pose["lat"].n(f.loc.lat)-f.loc.lat)*111195.,east=(pose["lon"].n(f.loc.lon)-f.loc.lon)*111195.*std::cos(f.loc.lat*UE_PI/180.);
            double rad=f.heading*UE_PI/180.;
            c.along=north*std::cos(rad)+east*std::sin(rad);
            c.lateral=east*std::cos(rad)-north*std::sin(rad);
            c.yaw=pose["heading"].n(f.heading)-f.heading;
            c.height+=std::max(0.,pose["agl"].n());
        } else {
            // The visible taxi and line-up must also be independent of the
            // wind-selected end of the runway used by the physical sim.
            const double f=a.roll>0?FMath::SmoothStep(a.roll-28.,a.roll-6.,now):0.;
            const auto poseOnLink=WatchLaunch::Taxi(c.field,f);
            c.along=poseOnLink.x; c.lateral=poseOnLink.y; c.yaw=poseOnLink.yaw;
            if(phase=="taxi"||phase=="lineup") c.status="Taxiing   /   "+fields[a.field].name;
            else if(phase=="hold") c.status=a.phase==Phase::Queued?"Queued for departure":"Holding short";
        }
        return c;
    }
    const auto preview=look["orbitalPreview"];
    c.orbitalPreview=a.field<0 && look["live"].b() && !look["ok"].b() && preview.object();
    if(!look["live"].b() || (!look["ok"].b() && !c.orbitalPreview)) {
        c.status=look["reason"].s(a.field<0?"Outside pass":"In transit");
        return c;
    }
    c.pir=target(look["pir"].s());
    const bool idle=c.orbitalPreview && preview["phase"].s()=="idle";
    if(!idle && !valid(pirs,c.pir)) {c.status="No active cue";return c;}
    c.key=look["scene"].s(); c.variant=look["variant"].s();
    c.site=idle?5:pirs[c.pir].site; c.count=look["objects"].count();
    c.mode=band(look["mode"].s()); c.live=true;
    c.canLookAhead=look["canLookAhead"].b();
    const auto freeView=look["free"],eye=look["eye"];
    c.freeLook=c.canLookAhead && freeView.object() && eye.object();
    c.canCapture=!c.freeLook && !c.orbitalPreview;
    c.night=look["dark"].b() || look["solar"]["elevation"].n()<0; c.cloud=look["cloud"].n(); c.cloudy=c.cloud>.6;
    c.gsd=look["gsd"].n(); c.quality=c.gsd<.4?3:c.gsd<1?2:c.gsd<2.5?1:0;
    c.azimuth=look["azimuth"].n(); c.pitch=-std::clamp(look["elevation"].n(74.),2.,89.9);
    c.span=look["field"].n(look["extent"].n(1800));
    if(c.freeLook) {
        c.headingLocked=freeView["locked"].b();
        c.along=eye["x"].n(); c.lateral=eye["z"].n(); c.height=eye["height"].n();
        c.yaw=freeView["yaw"].n(); c.pitch=freeView["pitch"].n(); c.fov=freeView["fov"].n();
        c.quality=0;
        c.status=c.headingLocked?"Heading lock":"Free look";
        return c;
    }
    c.fov=FMath::RadiansToDegrees(2.*std::atan(c.span/(2.*std::max(100.,look["slantKm"].n(50.)*1000))));
    if(c.orbitalPreview) {
        c.quality=0;
        if(preview["regional"].b()) { c.site=5; c.key="GROUND_TRACK"; c.variant.clear(); }
        const auto phase=preview["phase"].s();
        c.status=idle?"Automatic orbit":phase=="release"?"Returning to ground track":
            phase=="approach"?"Slewing to "+pirs[c.pir].id:"Awaiting access";
        return c;
    }
    c.status=c.night && c.mode==Mode::EO?"Low illumination":look["jam"].n()>0?"Signal degraded":look["dazzle"].n()>0?"Dazzle":"On target";
    return c;
}
}
