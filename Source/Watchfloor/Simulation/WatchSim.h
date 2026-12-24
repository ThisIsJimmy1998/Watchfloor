#pragma once

#include <array>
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
    bool extended=false, complete=false;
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
};
struct Pass { int asset=0, pir=0; double start=0, end=0; };
struct Camera {
    bool live=false, canCapture=false, night=false, cloudy=false;
    int field=-1, site=-1, pir=-1, count=0, quality=0; // 0 detection, 1..3 same as Pir.level
    Mode mode=Mode::EO;
    double along=0, lateral=0, height=0, yaw=0, pitch=0, fov=60;
    double orbit=0; // 0..1 around target or across satellite pass
    std::string status;
};
struct Shot {
    int asset=0, pir=0, estimate=-1; // -1 pending analysis
    double time=0;
    Camera camera;
};
struct Report {
    int shot=0, pir=0, estimate=0, confidence=0, channel=0;
    double sent=0, arrival=0;
    bool delivered=false;
};
struct Event { double time=0; std::string text; };

class Sim {
public:
    explicit Sim(int initialSeed=42);
    int seed=42, extensions=2;
    double now=0;
    std::array<Field,3> fields;
    std::vector<Asset> assets; // 0..6 aircraft, 7..14 satellites
    std::vector<Pir> pirs;
    std::vector<Pass> passes;
    std::vector<Shot> shots;
    std::vector<Report> reports;
    std::vector<Event> log; // oldest first
    std::string message; // last command result, including why rejected
    bool open(int pir) const;
    void advance(double seconds);
    double nextEvent() const; // absolute time
    bool task(int asset, int pir, bool standoff=false);
    bool recall(int asset);
    bool cycleMode(int asset);
    Camera camera(int asset) const;
    bool capture(int asset);
    bool analyze(int shot, int estimate); // observed count 0..9
    bool report(int shot, int confidence=1, int channel=0); // possible/probable/confirmed 0..2, network/relay/courier 0..2
    bool extend(int pir);
    int score() const; // 0..100
    int truth(int pir, double at) const;
    double risk(int asset, int pir, bool standoff=false) const; // 0..1 per six hours
    double eta(int asset, int pir, bool standoff=false) const; // absolute arrival if tasked now, -1 if unavailable
    std::string save() const;
    bool load(const std::string& data); // atomic replay of successful commands

private:
    struct Flight {
        Location start, destination;
        double from=0, due=Day, hazard=Day, turnHome=Day, emptyAt=0, access=Day;
    };
    std::array<Flight,7> flights{};
    double reserve(int field,double earliest,double length) const;
    struct Action { double t; int code, a, b, c; };
    std::vector<Action> history;
    bool accept(int code,int a,int b,int c,std::string text);
    bool deny(std::string text);
    void notify(std::string text);
    void seek(double to);
    void updatePositions();
    void process();
    void route(int asset);
    void station(int asset);
    void home(int asset);
};
}
