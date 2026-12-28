#pragma once

#include "Rules.h"
#include <array>
#include <optional>
#include <string>
#include <vector>

namespace wf {

// All times are seconds since D1 0000Z, angles in degrees, positions in metres.
inline constexpr double Day = 86400, LaunchSeconds = 60;
enum class Phase { Ready, Queued, Roll, Climb, Transit, Station, Hold, Return, Landing, Service, Lost, Orbit };
enum class Mode { EO, IR, SAR, ISAR };
const char* name(Phase phase);
const char* name(Mode mode);
std::string clockText(double seconds);

struct Location { double lat=0, lon=0; };
struct Field { std::string name; Location loc; double heading=0; };
struct Pir {
    std::string id, title, question;
    int site=0, priority=1, level=1; // 1 identify, 2 classify, 3 target
    Location loc;
    double issued=0, deadline=Day;
    bool extended=false, complete=false, moving=false;
    std::string parent, key, state;
    J data;
};
struct Asset {
    std::string id, type;
    int field=-1, pir=-1; // field -1 for a satellite
    Phase phase=Phase::Ready;
    std::vector<Mode> modes;
    int sensor=0;
    Mode mode() const { return modes[sensor]; }
    Location loc;
    double fuel=0, endurance=0, eta=0, lift=-1, speed=0; // fuel seconds, absolute ETA, speed m/s
    bool standoff=false;
    std::string uid, label;
    double roll=-1;
    J data;
};
struct Pass { int asset=0, pir=0; double start=0, end=0, peak=0, elevation=0; };
struct Camera {
    bool live=false, canCapture=false, night=false, cloudy=false;
    bool freeLook=false, canLookAhead=false, headingLocked=false;
    bool orbitalPreview=false;
    int field=-1, site=-1, pir=-1, count=0, quality=0; // 0 detection, 1..3 same as Pir.level
    Mode mode=Mode::EO;
    // For freeLook only, along/lateral are east/south in the site's
    // tangent plane and yaw is a true bearing. The eye is above sea level.
    double along=0, lateral=0, height=0, yaw=0, pitch=0, fov=60;
    double orbit=0; // 0..1 around target or across satellite pass
    std::string status, key, variant;
    double span=0,azimuth=0,cloud=0,gsd=0;
    J data;
};
struct Shot {
    int asset=0, pir=0, estimate=-1; // -1 pending analysis
    double time=0;
    Camera camera;
    std::string id;
    bool available=false;
    J data;
};
struct Report {
    int shot=0, pir=0, estimate=0, confidence=0, channel=0;
    double sent=0, arrival=0;
    bool delivered=false;
    J data;
};
struct Event { double time=0; std::string text; };

class Sim {
public:
    Sim();
    int seed=42, extensions=0;
    double now=0;
    std::array<Field,3> fields;
    std::vector<Asset> assets;
    std::vector<Pir> pirs;
    std::vector<Pass> passes;
    std::vector<Shot> shots;
    std::vector<Report> reports;
    std::vector<Event> log;
    std::string message;
    J state,plan;
    Rules rules;
    bool heavy=false;
    // A single pending planner order can opt out of the normal crew search.
    bool holdDatum=false;
    bool begin(const FString& directory,int newSeed,bool heavyLoad,const FString& record={},bool restart=false,int commandSeed=0);
    FString save();
    bool open(int pir) const;
    void select(int pir,int asset,bool planning=false);
    void advance(double seconds);
    // Choosing Next event consumes one eligible hold. Real-time frames only
    // raise a notice and do not change the operator's clock rate.
    double nextEvent(double limit=-1);
    bool deferredCue=false;
    void cellUpdate();
    void autoCue(double targetTime,double limit=-1);
    void dismissCue();
    J cue;
    std::string holdPasses="all";
    bool holdEvents=true;
    bool task(int asset, int pir, bool standoff=false);
    bool recall(int asset,bool fuel=false);
    bool selectMode(int asset,int index);
    bool cycleMode(int asset);
    bool lookAhead(int asset,bool lock=false);
    // A zoom may preserve an existing heading lock. Explicit steering unlocks.
    bool steerView(int asset,double yaw,double pitch,double fov,bool keepHeadingLock=false);
    void returnToCue();
    Camera camera(int asset) const;
    double exposureField(int asset);
    bool capture(int asset,bool preemptedOnly=false);
    int score() const;
    J options(int asset,int pir,bool standoff) const;
    double risk(int asset, int pir, bool standoff=false) const;
    double eta(int asset, int pir, bool standoff=false) const;
    J request(const J& req) {return rules.call(req);}
    bool action(const char* op,const TArray<J>& args);
    int target(const std::string& id) const;
    int collector(const std::string& id) const;
    int subject(int pir) const;
    bool observing=false;
    int width=1600, height=900;
    double panX=0, panZ=0, fieldWidth=0;
    void refresh(bool withPlan=false);
    void refreshView(bool onlyIfDue=false);
    void sampleFieldMotion(bool settle=false);
    void sampleSiteMotion(int asset,Camera& display,bool settle=false);
    void review(double t);
    double highWater=0;
private:
    int selected=0, viewing=0, manualSensor=-1;
    bool planning=false;
    double next=Day, asOf=-1, planAsOf=-1;

    double nextCueTime=Day, nextPlanTime=Day;
    J holdSettings() const;
    double chooseCue(const char* mode,double targetTime,const J& saved=J(),double limit=-1);
    J activeLook;
    double motionAt=-1;
    std::optional<Camera> siteFrame;
    Camera camera(int asset,const J& look) const;
    J viewRequest(const char* op) const;
    void projectView(const J& view);
    J gaze; // Viewing state only. Never persist it in the decision log.
    int cueSensor=-1;
    bool project(const J& reply);
};
}
