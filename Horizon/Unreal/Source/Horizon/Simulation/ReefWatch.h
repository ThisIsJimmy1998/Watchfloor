#pragma once
#include <array>
#include <cstdint>
#include <string>
#include <vector>

namespace Reef {
enum class Hull { Empty, Destroyer, Frigate, Auxiliary };
enum class Target { Aircraft, Radomes, Ships };
enum class Sensor { EO, IR, SAR, Radar };

struct Aircraft {
    const char* name;
    const char* base;
    int transit, station, service; // seconds, return time equals outbound time
    bool eo, ir, radar;
};
// Game timings. The initial local Reaper and airborne Triton keep the first
// watch's compressed approach. Reapers from Basa include their launch delay.
inline constexpr std::array<Aircraft,7> Fleet{{
    {"MQ-9A 01", "Antonio Bautista", 90*60, 8*3600, 3600, true,true,true},
    {"MQ-9A 02", "Basa", 180*60, 7*3600, 90*60, true,true,true},
    {"MQ-9A 03", "Basa", 210*60, 6*3600, 90*60, true,true,true},
    {"MQ-4C Triton", "Philippine Sea", 90*60, 11*3600, 2*3600, true,true,true},
    {"RQ-4B Global Hawk", "Philippine Sea", 75*60, 12*3600, 3*3600, false,false,true},
    {"RQ-170 Sentinel", "Basa", 105*60, 150*60, 12*3600, true,true,false},
    {"RQ-180", "Andersen, Guam", 270*60, 5*3600, 12*3600, false,false,true}
}};
enum class Phase { Ready, Transit, Station, Returning, Service };
enum class Confidence { Possible, Probable, Confirmed };
enum class Channel { Direct, Courier };

struct Requirement {
    Target target;
    const char* question;
    int opens, deadline; // seconds after 0000Z
    bool extended = false;
};
struct Shot {
    int id, time;
    Target target;
    Sensor sensor;
    int quality; // 0 obscured, 1 limited, 2 clear
    int count = -1; // -1 unworked, -2 indeterminate
    bool uncertain = false;
    bool coversSubject = true;
    int aircraft = -1; // satellite if -1
};
struct Report {
    int shotId, filed, arrival, count;
    Target target;
    Confidence confidence;
    Channel channel;
    bool supplemental, uncertain;
};
struct SceneCounts { int aircraft, radomes, ships; };
struct State {
    int now = 0, phaseEnd = 0, extensions = 2;
    Phase phase = Phase::Ready;
    int aircraft = -1; // retains the assignment through ground service
    std::array<Requirement,3> pirs{};
    std::vector<Shot> shots;
    std::vector<Report> reports;
};
// Truth is in PIR order. At Yulin the three fields hold total ships, destroyers and frigates.
struct Result { int score; std::array<int,3> points; SceneCounts truth; };

class Watch {
public:
    static constexpr int Day = 86400;
    explicit Watch(std::uint32_t seed = 1, bool yulin = false);
    std::uint32_t Seed() const { return seed; }
    bool North() const { return northern; }
    std::array<Hull,3> Berths() const;
    std::array<int,3> Answers() const;
    const State& View() const { return state; }
    SceneCounts Scene() const; // renderer only
    void Advance(int seconds);
    int NextEvent(bool includeExtensionWindows = true) const; // absolute seconds
    int NextPass() const; // start of current or next SAR pass, Day if none
    bool Cloudy() const;
    bool Available(Sensor sensor) const;
    int Quality(Sensor sensor) const;
    bool Task(); // legacy per-sector assignment and timing
    int TransitSeconds() const { return state.aircraft<0 ? 0 : Fleet[state.aircraft].transit; }
    bool Recall();
    int Capture(Target target, Sensor sensor, bool coversSubject = true); // id >= 1, 0 if rejected
    bool Interpret(int shotId, int count, bool uncertain);
    int Arrival(Channel channel) const; // predicted arrival if sent now
    bool File(int shotId, Confidence confidence, Channel channel);
    bool Extend(Target target);
    bool Outbrief(Result& result) const; // only at Day
    std::string Save() const;
    bool Load(const std::string& data);
private:
    friend class Theatre;
    bool CanTask(int id) const;
    bool Dispatch(int id, bool legacy);
    struct Sortie { int aircraft, begin, release; }; // release is exclusive
    std::vector<Sortie> sorties;
    bool legacyTiming = false;
    // A standalone Watch copy has no sibling. Assignment (including replay)
    // preserves the destination's link rather than copying the source address.
    struct SectorLink {
        const Watch* other = nullptr;
        SectorLink() = default;
        SectorLink(const SectorLink&) : other(nullptr) {}
        SectorLink& operator=(const SectorLink&) { return *this; }
    } peer;
    std::uint32_t seed;
    bool northern;
    State state;
    std::string log;
};
}
