#include "WatchSim.h"

#include <algorithm>
#include <cmath>
#include <cstdint>
#include <iomanip>
#include <locale>
#include <sstream>
#include <utility>

namespace wf {
namespace {

constexpr double Hour = 3600, RollTime = 40, FinalTime = 120, ReserveFuel = 1800;
constexpr double Rad = 0.017453292519943295;
constexpr int Aircraft = 7;
constexpr int Task = 1, Recall = 2, Switch = 3, Capture = 4, Analyze = 5, File = 6, Extend = 7;
constexpr std::array<double,6> Changes{4*Hour, 7*Hour, 9*Hour, 12*Hour, 15*Hour, 20*Hour};
constexpr double Outage = 10*Hour, Restored = 11*Hour;
constexpr double TransitStart = RollTime + LaunchSeconds;

template<class T>
bool valid(const T& items, int i) { return i >= 0 && i < static_cast<int>(items.size()); }

double clamp01(double f) { return std::clamp(f,0.0,1.0); }
double smooth(double f) { f = clamp01(f); return f*f*(3-2*f); }
Location between(Location a, Location b, double t) {
    t = clamp01(t);
    return {a.lat+(b.lat-a.lat)*t, a.lon+(b.lon-a.lon)*t};
}
double metres(Location a, Location b) {
    const double dlat = std::sin((a.lat-b.lat)*Rad/2), dlon = std::sin((a.lon-b.lon)*Rad/2);
    return 12742000*std::asin(std::sqrt(clamp01(dlat*dlat+std::cos(a.lat*Rad)*std::cos(b.lat*Rad)*dlon*dlon)));
}
Location offset(const Field& field, double along) {
    return {field.loc.lat + along*std::cos(field.heading*Rad)/111195,
            field.loc.lon + along*std::sin(field.heading*Rad)/(111195*std::cos(field.loc.lat*Rad))};
}

// Counter-based draws depend only on the exercise and event, never on frame count.
double draw(int seed, int key, int n) {
    std::uint32_t x = std::uint32_t(seed) ^ (std::uint32_t(key)*0x9e3779b9u) ^ (std::uint32_t(n)*0xb5297a4du);
    x ^= x>>16; x *= 0x7feb352du; x ^= x>>15; x *= 0x846ca68bu; x ^= x>>16;
    return (double(x)+0.5)/4294967296.0;
}
bool dark(double at, int zone) {
    const double hour=std::fmod(at/Hour+zone,24.0);
    return hour<6 || hour>=18;
}
bool flying(Phase phase) {
    return phase==Phase::Roll || phase==Phase::Climb || phase==Phase::Transit ||
           phase==Phase::Station || phase==Phase::Hold || phase==Phase::Return || phase==Phase::Landing;
}
bool departing(Phase phase) {
    return phase==Phase::Queued || phase==Phase::Roll || phase==Phase::Climb;
}

// Each field has one departure centreline. Neither destination, wind, nor later
// orders enter this function. At t=0 the wheels lift at 58 m/s. Integrating the
// acceleration keeps position and speed continuous at the rotation point.
double departure(double t) {
    if (t<0) return 35 + 0.725*std::pow(std::max(0.0,t+RollTime),2);
    return 1195 + 58*t + .25*t*t;
}
double landing(double remaining) {
    const double t=30-remaining; // touchdown 30 seconds before the stop
    return 60*t - (t>0 ? t*t : 0);
}
double reach(int asset) { return asset==3 || asset==4 ? 160000 : 80000; }
Location stationPoint(Location from, Location target, bool standoff) {
    if (!standoff) return target;
    // Keep the orbit on a radial from the target, 120 km out toward the
    // approaching collector. A collector already overhead exits to the east.
    const double distance=metres(from,target);
    if (distance<1) return offset({"",target,90},120000);
    const double ratio=120000/distance;
    return {target.lat+(from.lat-target.lat)*ratio,target.lon+(from.lon-target.lon)*ratio};
}
double homeTime(Location start, const Field& field, double speed) {
    return std::max(240.0,metres(start,offset(field,landing(FinalTime)))/speed)+FinalTime;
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

Sim::Sim(int initialSeed) : seed(initialSeed) {
    fields = {{{"Basa",{14.996991926,120.497876974},206.64685},
               {"Bautista",{9.742634969,118.747147810},92.52698},
               {"Andersen",{13.574830982,144.915284873},65.73208}}};
    pirs = {
        {"PIR-1","Fiery Cross Reef","How many fighters are on the apron?",0,1,2,{9.54708,112.88583},0,6*Hour},
        {"PIR-2","Yulin Naval Base","How many large ships are alongside the pier?",1,1,2,{18.20473,109.55885},0,12*Hour},
        {"PIR-3","Scarborough Shoal","How many fishing boats are in the lagoon?",2,2,1,{15.1234,117.8360},0,15*Hour},
        {"PIR-4","Subi Reef","How many transport aircraft are parked?",3,2,3,{10.91289,114.06630},5*Hour,17*Hour},
        {"PIR-5","Batanes","How many patrol ships are off the coast?",4,1,1,{20.4480,121.9590},9*Hour,21*Hour},
        {"PIR-6","Maritime search","How many ships are in the surface group?",5,2,1,{17.2,116.5},14*Hour,Day}
    };
    auto add = [&](const char* id, const char* type, int field, double speedKph, double hours, std::vector<Mode> modes) {
        Asset a;
        a.id=id; a.type=type; a.field=field; a.modes=std::move(modes);
        a.speed=speedKph/3.6; a.endurance=a.fuel=hours*Hour;
        if (field>=0) a.loc=fields[field].loc;
        else a.phase=Phase::Orbit;
        assets.push_back(std::move(a));
    };
    for (int i=0; i<3; ++i)
        add(i==0?"MQ9-1":i==1?"MQ9-2":"MQ9-3","MQ-9A Reaper",i==2?1:0,315,22,{Mode::EO,Mode::IR,Mode::SAR});
    add("MQ4C-1","MQ-4C Triton",2,610,24,{Mode::ISAR,Mode::SAR,Mode::EO,Mode::IR});
    add("RQ4-1","RQ-4B Global Hawk",2,575,28,{Mode::SAR});
    add("RQ170-1","RQ-170 Sentinel",0,740,6,{Mode::EO,Mode::IR});
    add("RQ180-1","RQ-180",2,805,20,{Mode::SAR});
    for (int i : {3,4}) {
        Asset& a=assets[i];
        a.phase=Phase::Hold;
        a.loc=i==3 ? Location{16.7,127.8} : Location{18.6,128.4};
        a.fuel-=4*Hour;
        flights[i].emptyAt=a.fuel;
        flights[i].turnHome=a.eta=a.fuel-homeTime(a.loc,fields[a.field],a.speed)-ReserveFuel;
    }
    add("LEGION-4","WorldView Legion 4",-1,0,0,{Mode::EO});
    add("LEGION-6","WorldView Legion 6",-1,0,0,{Mode::EO});
    add("CAPELLA-14","Capella-14 Acadia",-1,0,0,{Mode::SAR});
    add("CAPELLA-13","Capella-13 Acadia",-1,0,0,{Mode::SAR});
    add("PNEO-4","Pleiades Neo 4",-1,0,0,{Mode::EO});
    add("SKYSAT-C3","Planet SkySat-C3",-1,0,0,{Mode::EO});
    add("ICEYE-X49","ICEYE-X49",-1,0,0,{Mode::SAR});
    add("UMBRA-07","Umbra-07",-1,0,0,{Mode::SAR});

    // Authored exercise windows, not predictions of real satellite orbits.
    auto pass = [&](int hour,int minute,int asset,int pir,int duration) {
        const double start=hour*Hour+minute*60;
        passes.push_back({asset,pir,start,start+duration});
    };
    pass(0,2,7,0,120);   pass(0,28,9,2,90);   pass(1,30,8,1,130);
    pass(2,10,12,2,105); pass(3,10,13,1,110); pass(4,20,11,0,140);
    pass(5,0,10,2,100);  pass(5,28,14,3,95);  pass(5,46,8,0,110);
    pass(6,15,7,3,130);  pass(7,10,13,2,110); pass(8,0,11,1,145);
    pass(8,40,12,3,120); pass(9,30,9,1,90);   pass(9,46,8,4,150);
    pass(10,20,14,1,100);pass(11,40,13,3,90); pass(12,15,10,4,90);
    pass(13,5,9,2,95);   pass(14,15,14,5,100);pass(15,0,13,3,120);
    pass(16,20,10,5,130);pass(17,10,9,4,90);  pass(18,5,14,5,110);
    pass(19,35,9,4,125); pass(20,40,13,5,90); pass(21,45,10,5,140);
    pass(22,30,11,5,120);pass(23,15,7,5,120);
    updatePositions();
    notify("Watch open. Three requirements received.");
}

void Sim::notify(std::string text) { log.push_back({now,std::move(text)}); }
bool Sim::deny(std::string text) { message=std::move(text); return false; }
bool Sim::accept(int code,int a,int b,int c,std::string text) {
    history.push_back({now,code,a,b,c});
    message=std::move(text);
    if (code!=Switch) notify(message);
    return true;
}
bool Sim::open(int pir) const {
    return valid(pirs,pir) && pirs[pir].issued<=now && now<pirs[pir].deadline;
}
int Sim::truth(int pir, double at) const {
    if (!valid(pirs,pir) || !std::isfinite(at)) return 0;
    const int before=1+int(5*draw(seed,100+pir,1));
    return at<Changes[pir] ? before : 1+(before+int(4*draw(seed,100+pir,2)))%5;
}
double Sim::risk(int asset, int pir, bool standoff) const {
    if (!valid(flights,asset) || !valid(pirs,pir)) return 0;
    constexpr double exposure[]{1,1,1,.85,.85,.25,.125};
    constexpr double pressure[]{.27,.50,.09,.23,.05,.04};
    return pressure[pir]*exposure[asset]*(standoff ? .25 : 1.0);
}

// Queue against current runway bookings, including arrivals. Cancelled launches
// release their slot immediately. Existing clearances never move on replay.
double Sim::reserve(int field, double earliest, double length) const {
    for (;;) {
        double available=earliest;
        for (const Asset& a : assets) {
            if (a.field!=field) continue;
            const bool departureSlot=departing(a.phase);
            if (!departureSlot && a.phase!=Phase::Return && a.phase!=Phase::Landing) continue;
            const double start=departureSlot ? a.lift-RollTime : a.eta-FinalTime;
            const double end=departureSlot ? a.lift+LaunchSeconds : a.eta;
            if (earliest<end && earliest+length>start) available=std::max(available,end);
        }
        if (available==earliest) return earliest;
        earliest=available;
    }
}

double Sim::eta(int asset, int pir, bool standoff) const {
    if (!valid(flights,asset) || !open(pir)) return -1;
    if (standoff && asset!=3 && asset!=4) return -1;
    const Asset& a=assets[asset];
    const Field& field=fields[a.field];
    if (a.phase==Phase::Service || a.phase==Phase::Lost || a.phase==Phase::Landing || a.phase==Phase::Return)
        return -1;
    const bool launch=a.phase==Phase::Ready;
    const bool fieldStart=launch || departing(a.phase);
    const double start=launch ? reserve(a.field,now,TransitStart)+TransitStart :
                          fieldStart ? a.lift+LaunchSeconds : now;
    const Location from=fieldStart ? offset(field,departure(LaunchSeconds)) : a.loc;
    const Location destination=stationPoint(from,pirs[pir].loc,standoff);
    const double arrival=start+metres(from,destination)/a.speed;
    const double empty=fieldStart ? start-TransitStart+a.endurance : flights[asset].emptyAt;
    if (arrival+homeTime(destination,field,a.speed)+ReserveFuel>empty) return -1;
    return arrival;
}

bool Sim::task(int asset,int pir,bool standoff) {
    if (!valid(flights,asset)) return deny("Only aircraft accept orders.");
    if (!open(pir)) return deny("Select an open requirement.");
    auto& a=assets[asset];
    if (standoff && asset!=3 && asset!=4) return deny("Stand-off requires Triton or Global Hawk radar.");
    if (a.pir==pir && a.standoff==standoff) return deny("Aircraft already assigned to that orbit.");
    const double arrival=eta(asset,pir,standoff);
    if (arrival<0) return deny("Aircraft unavailable or insufficient return fuel.");
    if (arrival>=pirs[pir].deadline) return deny("Arrival after deadline. Extend the window or choose a faster aircraft.");
    a.pir=pir;
    a.standoff=standoff;
    a.eta=arrival;
    if (standoff && asset==3) a.sensor=pir==0 || pir==3 ? 1 : 0;
    if (a.phase==Phase::Ready) {
        auto& f=flights[asset];
        f=Flight{};
        f.from=reserve(a.field,now,TransitStart);
        a.lift=f.from+RollTime;
        f.emptyAt=f.from+a.endurance;
        a.phase=f.from>now ? Phase::Queued : Phase::Roll;
        f.due=f.from>now ? f.from : a.lift;
        a.loc=offset(fields[a.field],departure(-RollTime));
    } else if (!departing(a.phase)) {
        route(asset);
    }
    return accept(Task,asset,pir,standoff,a.id+" assigned to "+pirs[pir].id+"  ETA "+clockText(arrival));
}

void Sim::route(int asset) {
    Asset& a=assets[asset];
    Flight& f=flights[asset];
    f.from=now; f.start=a.loc; f.destination=stationPoint(f.start,pirs[a.pir].loc,a.standoff);
    f.access=Day;
    f.due=a.eta=now+metres(f.start,f.destination)/a.speed;
    // Find the first in-range point on this leg so Next Event lands on
    // an open feed even when acquisition precedes the assigned orbit.
    if (metres(f.start,pirs[a.pir].loc)>reach(asset)) {
        double lo=now, hi=f.due;
        for (int k=0;k<42;++k) {
            const double mid=(lo+hi)*.5;
            const Location pos=between(f.start,f.destination,(mid-now)/(f.due-now));
            if (metres(pos,pirs[a.pir].loc)>reach(asset)) lo=mid;
            else hi=mid;
        }
        f.access=hi;
    }
    f.turnHome=f.emptyAt-homeTime(f.destination,fields[a.field],a.speed)-ReserveFuel;
    f.hazard=Day;
    a.phase=Phase::Transit;
    if (f.due<=now) station(asset);
}

void Sim::station(int asset) {
    Asset& a=assets[asset];
    Flight& f=flights[asset];
    a.phase=Phase::Station;
    a.loc=f.destination;
    a.eta=f.turnHome;
    f.from=now;
    f.due=Day;
    const double probability=risk(asset,a.pir,a.standoff);
    // Time to engagement at constant hazard. Dividing the time stream into
    // different tick sizes must not change the result.
    const double variate=draw(seed,200+asset*10+a.pir,int(now));
    f.hazard=now+6*Hour*std::log1p(-variate)/std::log1p(-probability);
    notify(a.id+" on station at "+pirs[a.pir].title+".");
}

void Sim::home(int asset) {
    Asset& a=assets[asset];
    Flight& f=flights[asset];
    const Field& field=fields[a.field];
    const double earliest=now+homeTime(a.loc,field,a.speed)-FinalTime;
    f.due=reserve(a.field,earliest,FinalTime);
    f.from=now; f.start=a.loc; f.destination=offset(field,landing(FinalTime));
    f.turnHome=f.hazard=f.access=Day;
    a.phase=Phase::Return;
    a.pir=-1; a.standoff=false;
    a.eta=f.due+FinalTime;
}

bool Sim::recall(int asset) {
    if (now>=Day || !valid(flights,asset)) return deny("Select an active aircraft.");
    auto& a=assets[asset];
    if (a.phase==Phase::Queued) {
        a.pir=-1; a.phase=Phase::Ready; a.lift=-1; a.eta=0; a.standoff=false;
        a.loc=fields[a.field].loc; flights[asset]=Flight{};
        return accept(Recall,asset,0,0,a.id+" launch cancelled.");
    }
    if (departing(a.phase) && a.pir>=0) {
        // A committed launch finishes the same departure before turning back.
        a.pir=-1; a.standoff=false;
        a.eta=a.lift+LaunchSeconds+homeTime(offset(fields[a.field],departure(LaunchSeconds)),fields[a.field],a.speed);
        return accept(Recall,asset,0,0,a.id+" will return after the initial climb.");
    }
    if (a.phase!=Phase::Transit && a.phase!=Phase::Station && a.phase!=Phase::Hold)
        return deny("Aircraft cannot be recalled in this phase.");
    home(asset);
    return accept(Recall,asset,0,0,a.id+" returning to "+fields[a.field].name+".");
}

bool Sim::cycleMode(int asset) {
    if (now>=Day || !valid(assets,asset) || assets[asset].phase==Phase::Lost || assets[asset].modes.size()<2)
        return deny("No alternative sensor available.");
    auto& a=assets[asset];
    a.sensor=(a.sensor+1)%int(a.modes.size());
    return accept(Switch,asset,0,0,a.id+"  "+name(a.mode()));
}

void Sim::updatePositions() {
    for (int i=0;i<Aircraft;++i) {
        auto& a=assets[i];
        const auto& f=flights[i];
        if (flying(a.phase)) a.fuel=std::max(0.0,f.emptyAt-now);
        if (a.phase==Phase::Transit || a.phase==Phase::Return)
            a.loc=between(f.start,f.destination,(now-f.from)/(f.due-f.from));
        else if (departing(a.phase)) a.loc=offset(fields[a.field],departure(now-a.lift));
        else if (a.phase==Phase::Landing) a.loc=offset(fields[a.field],landing(a.eta-now));
    }
    for (int i=Aircraft;i<int(assets.size());++i) {
        Asset& a=assets[i];
        a.pir=-1; a.eta=Day;
        for (const Pass& pass:passes) {
            if (pass.asset!=i || pass.end<=now) continue;
            a.pir=pass.pir;
            a.eta=pass.start>now ? pass.start : pass.end;
            a.loc=pirs[a.pir].loc;
            break;
        }
    }
}

double Sim::nextEvent() const {
    double next=Day;
    auto consider=[&](double t) { if (t>now && t<next) next=t; };
    consider(Outage); consider(Restored);
    for (double at : Changes) consider(at);
    for (const Pir& p:pirs) { consider(p.issued); consider(p.deadline); }
    for (const Pass& pass:passes) { consider(pass.start); consider(pass.end); }
    for (const auto& f:flights) { consider(f.due); consider(f.turnHome); consider(f.hazard); consider(f.access); }
    for (const auto& r:reports) if (!r.delivered) consider(r.arrival);
    return next;
}

void Sim::process() {
    if (now==Outage) notify("The primary network is down. Use relay or courier until 11:00Z.");
    if (now==Restored) notify("The primary reporting network is back online.");
    for (int i=0;i<int(pirs.size());++i) {
        const auto& p=pirs[i];
        if (p.issued==now) notify(p.id+" received. "+p.question);
        if (Changes[i]==now && open(i)) notify(p.title+" activity has changed. Check the latest imagery.");
    }
    for (const auto& pass:passes) {
        if (now==pass.start && open(pass.pir))
            notify(assets[pass.asset].id+" pass over "+pirs[pass.pir].title+" until "+clockText(pass.end)+".");
        if (now==pass.end) notify(assets[pass.asset].id+" pass ended.");
    }
    for (int i=0;i<Aircraft;++i) {
        auto& a=assets[i];
        auto& f=flights[i];
        if (a.phase==Phase::Transit && f.access==now && open(a.pir) && now<Day)
            notify(a.id+" in sensor range of "+pirs[a.pir].title+".");
        if (a.phase==Phase::Station && f.hazard<=now && f.hazard<Day) {
            a.phase=Phase::Lost;
            a.eta=0; f=Flight{};
            notify(a.id+" lost on station. Collection terminated.");
        } else if ((a.phase==Phase::Station || a.phase==Phase::Hold) && now>=f.turnHome && now<Day) {
            home(i);
            notify(a.id+" reached the fuel reserve and is returning.");
        } else if (f.due==now && now<Day) {
            switch (a.phase) {
            case Phase::Queued:
                a.phase=Phase::Roll; f.due=a.lift;
                notify(a.id+" cleared for takeoff.");
                break;
            case Phase::Roll:
                a.phase=Phase::Climb; f.due=a.lift+LaunchSeconds;
                notify(a.id+" airborne. Launch feed available for one minute.");
                break;
            case Phase::Climb:
                if (a.pir<0) home(i);
                else route(i);
                notify(a.id+" launch feed ended. "+(a.pir<0 ? "Returning to base." : "In transit."));
                break;
            case Phase::Transit:
                station(i);
                break;
            case Phase::Return:
                a.phase=Phase::Landing; f.due=a.eta;
                notify(a.id+" on final approach.");
                break;
            case Phase::Landing:
                a.phase=Phase::Service; a.pir=-1; a.lift=-1;
                a.eta=f.due=now+(i>=5?12:6)*Hour;
                notify(a.id+" landed at "+fields[a.field].name+".");
                break;
            case Phase::Service:
                f=Flight{};
                a.phase=Phase::Ready; a.eta=0; a.fuel=a.endurance; a.loc=fields[a.field].loc;
                notify(a.id+" ready for launch.");
                break;
            default: break;
            }
        }
    }
    for (auto& r:reports) {
        if (!r.delivered && r.arrival<=now) {
            r.delivered=true;
            auto& p=pirs[r.pir];
            if (r.arrival<=p.deadline) p.complete=true;
            notify(p.id+(r.arrival<=p.deadline ? " report delivered." : " report arrived late."));
        }
    }
    for (const auto& p:pirs)
        if (p.deadline==now)
            notify(p.id+(p.complete ? " closed with a timely report." : " deadline passed without an on-time report."));
    if (now==Day) notify("Watch closed. Review your collection score.");
}

void Sim::seek(double to) {
    while (now<to) {
        const double event=nextEvent();
        now=std::min(to,event);
        updatePositions();
        if (now==event) process();
    }
}
void Sim::advance(double seconds) {
    if (std::isfinite(seconds) && seconds>0) seek(std::min(now+seconds,Day));
}

Camera Sim::camera(int asset) const {
    Camera c;
    if (!valid(assets,asset)) { c.status="No collector selected"; return c; }
    const auto& a=assets[asset];
    c.mode=a.mode();
    c.status=name(a.phase);
    if (now>=Day) { c.status="Watch closed"; return c; }
    const bool satellite=a.phase==Phase::Orbit;
    if (!satellite) {
        c.night=dark(now,a.field==2 ? 10 : 8);
        // The field exception ends at lift + 60 exactly. It cannot be
        // lengthened by selecting a different sensor or destination.
        if (a.phase==Phase::Ready || departing(a.phase) || a.phase==Phase::Landing || a.phase==Phase::Service) {
            c.field=a.field;
            c.live=true;
            // Keep one weather cell throughout each takeoff or approach.
            const double weatherTime=departing(a.phase) ? a.lift-RollTime :
                                     a.phase==Phase::Landing ? a.eta-FinalTime : now;
            c.cloudy=weatherTime>=Hour && draw(seed,500+a.field,int(weatherTime/Hour))<.23;
            c.along=35; c.height=1.35; c.pitch=-2; c.fov=67;
            c.mode=Mode::EO; // forward navigation view, even on radar-only platforms
            if (a.phase==Phase::Roll || a.phase==Phase::Climb) {
                const double t=now-a.lift;
                c.along=departure(t);
                // Smooth nose-up rotation followed by a stabilised horizon.
                const double lift=std::max(0.0,t);
                c.height+=5.7*(lift-2.0*(1.0-std::exp(-lift*.5)));
                c.pitch+=5.0*smooth((t+3)/5)-11.0*smooth((t-2)/21);
                if (a.phase==Phase::Climb)
                    c.status="Launch  "+std::to_string(int(std::ceil(LaunchSeconds-t)))+" s";
            } else if (a.phase==Phase::Landing) {
                c.along=landing(a.eta-now);
                const double distance=std::max(0.0,-c.along);
                c.height+=.0524*(distance-40*(1-std::exp(-distance/40)));
                c.pitch=-2-2.5*smooth(distance/180);
            } else if (a.phase==Phase::Service) c.along=900;
            return c;
        }
        if (a.phase!=Phase::Transit && a.phase!=Phase::Station && a.phase!=Phase::Return && a.phase!=Phase::Hold)
            return c;
        const auto inRange=[&](int pir) {
            return open(pir) && metres(a.loc,pirs[pir].loc)<=reach(asset);
        };
        if (inRange(a.pir)) c.pir=a.pir;
        else for (int i=0;i<int(pirs.size());++i) if (inRange(i)) { c.pir=i; break; }
        if (c.pir<0) { c.status="Standby  /  outside collection range"; return c; }
        c.orbit=std::fmod(now/540.0+asset*.137,1.0);
        c.fov=a.standoff ? 16 : 32;
        c.pitch=a.standoff ? -22 : -48;
    } else {
        for (const Pass& pass:passes) {
            if (pass.asset!=asset || now<pass.start || now>=pass.end || !open(pass.pir)) continue;
            c.pir=pass.pir;
            c.orbit=(now-pass.start)/(pass.end-pass.start);
            break;
        }
        if (c.pir<0) { c.status=a.pir<0 ? "No further passes" : "Next pass  "+clockText(a.eta); return c; }
        c.fov=26; c.pitch=-87+35*std::abs(2*c.orbit-1);
    }

    const auto& p=pirs[c.pir];
    c.live=true;
    c.site=p.site;
    c.count=truth(c.pir,now);
    c.night=dark(now,8);
    // One deterministic cloud cell per half hour. Optical, thermal and radar
    // imagery of the same scene agree on the weather at the instant of capture.
    // The opening satellite pass is always usable for a first collection.
    c.cloudy=!(c.site==0 && now<1800) && draw(seed,400+c.site,int(now/1800)) < .22;
    const bool radar=c.mode==Mode::SAR || c.mode==Mode::ISAR;
    const bool land=c.site==0 || c.site==3;
    if (!radar && !satellite && asset==3 && metres(a.loc,p.loc)>68000) c.status="Outside turret range. Select radar.";
    else if (!radar && c.cloudy) c.status="Cloud obscures target";
    else if (c.mode==Mode::EO && c.night) c.status="Insufficient daylight";
    else if (c.mode==Mode::ISAR && land) c.status="Ship radar requires a maritime target";
    else {
        c.canCapture=true;
        if (radar) c.quality=(asset==3 && c.mode==Mode::SAR) ? 0 : 1;
        else if (c.mode==Mode::IR) c.quality=asset<3 ? 2 : 1;
        else c.quality=asset==3 || asset==5 || asset==12 ? 2 : 3;
        if (satellite && !radar && (c.orbit<.2 || c.orbit>.8)) --c.quality;
        c.status=c.quality>=p.level ? "Collection ready" : "Limited detail. Evidence below requested level.";
    }
    return c;
}

bool Sim::capture(int asset) {
    const Camera c=camera(asset);
    if (!c.canCapture) return deny(c.field>=0 ? "Launch and landing views are for navigation only." : c.status);
    shots.push_back({asset,c.pir,-1,now,c});
    return accept(Capture,asset,0,0,pirs[c.pir].id+" image "+std::to_string(shots.size())+" captured by "+assets[asset].id+".");
}
bool Sim::analyze(int shot,int estimate) {
    if (now>=Day || !valid(shots,shot)) return deny("Select an image during the watch.");
    if (estimate<0 || estimate>9) return deny("Enter a count from 0 to 9.");
    shots[shot].estimate=estimate;
    return accept(Analyze,shot,estimate,0,"Image "+std::to_string(shot+1)+" assessed. Count "+std::to_string(estimate)+".");
}

bool Sim::report(int shot,int confidence,int channel) {
    if (!valid(shots,shot) || shots[shot].estimate<0) return deny("Analyze an image before filing.");
    const auto& image=shots[shot];
    if (!open(image.pir)) return deny("Reporting window closed.");
    if (confidence<0 || confidence>2 || channel<0 || channel>2) return deny("Invalid reporting options.");
    if (channel==0 && now>=Outage && now<Restored) return deny("Primary network down. Choose relay or courier.");
    constexpr double delay[]{120,600,1800};
    const double arrival=now+delay[channel];
    reports.push_back({shot,image.pir,image.estimate,confidence,channel,now,arrival,false});
    return accept(File,shot,confidence,channel,pirs[image.pir].id+" report sent. Delivery "+clockText(arrival)+
                  (arrival>pirs[image.pir].deadline ? " after deadline." : "."));
}
bool Sim::extend(int pir) {
    if (!open(pir) || extensions==0 || pirs[pir].extended || pirs[pir].deadline==Day)
        return deny("No extension available for this requirement.");
    auto& p=pirs[pir];
    p.deadline=std::min(Day,p.deadline+6*Hour);
    p.extended=true;
    --extensions;
    return accept(Extend,pir,0,0,p.id+" deadline extended to "+clockText(p.deadline)+".");
}

int Sim::score() const {
    double earned=0,total=0;
    for (int i=0;i<int(pirs.size());++i) {
        const Pir& p=pirs[i];
        const int weight=p.priority==1 ? 2 : 1;
        total+=weight;
        // The most recently filed on-time assessment supersedes older ones,
        // even when the first one went by courier and arrives later.
        for (auto it=reports.rbegin();it!=reports.rend();++it) {
            const Report& r=*it;
            if (r.pir!=i || !r.delivered || r.arrival>p.deadline) continue;
            const Shot& s=shots[r.shot];
            const bool correct=r.estimate==s.camera.count;
            const bool clear=s.camera.quality>=p.level;
            const bool fresh=r.arrival-s.time<=6*Hour && truth(i,r.arrival)==s.camera.count;
            const double judgement=correct ? .45+.1*r.confidence : .10-.05*r.confidence;
            const double caveat=!clear && r.confidence==2 ? .2 : 0.0;
            earned+=weight*clamp01(judgement+(clear?.2:0)+(fresh?.15:0)-caveat);
            break;
        }
    }
    const auto losses=std::count_if(assets.begin(),assets.end(),[](const Asset& a){return a.phase==Phase::Lost;});
    return std::max(0,int(std::round(100*earned/total))-5*int(losses));
}

// Save the exercise inputs, not transient camera, random generator or renderer
// state. Replay seeks to absolute doubles to avoid shifting any half-open edge.
std::string Sim::save() const {
    std::ostringstream os;
    os.imbue(std::locale::classic());
    os << std::setprecision(17) << "WF2 " << seed << ' ' << now << ' ' << history.size() << '\n';
    for (const auto& action:history)
        os << action.t << ' ' << action.code << ' ' << action.a << ' ' << action.b << ' ' << action.c << '\n';
    return os.str();
}

bool Sim::load(const std::string& data) {
    std::istringstream is(data);
    is.imbue(std::locale::classic());
    std::string tag;
    int initial=0;
    double to=0;
    std::size_t length=0;
    if (!(is>>tag>>initial>>to>>length) || tag!="WF2" || !std::isfinite(to) || to<0 || to>Day ||
         length>data.size()/9) return false;
    Sim replay(initial);
    for (std::size_t i=0;i<length;++i) {
        Action a{};
        if (!(is>>a.t>>a.code>>a.a>>a.b>>a.c) || !std::isfinite(a.t) || a.t<replay.now || a.t>to) return false;
        replay.seek(a.t);
        bool ok=false;
        switch (a.code) {
        case Task: ok=replay.task(a.a,a.b,a.c!=0); break;
        case Recall: ok=replay.recall(a.a); break;
        case Switch: ok=replay.cycleMode(a.a); break;
        case Capture: ok=replay.capture(a.a); break;
        case Analyze: ok=replay.analyze(a.a,a.b); break;
        case File: ok=replay.report(a.a,a.b,a.c); break;
        case Extend: ok=replay.extend(a.a); break;
        default: return false;
        }
        if (!ok) return false;
        const auto& canonical=replay.history.back();
        if (canonical.a!=a.a || canonical.b!=a.b || canonical.c!=a.c) return false;
    }
    if (!(is>>std::ws).eof()) return false;
    replay.seek(to);
    *this=std::move(replay);
    return true;
}

} // namespace wf
