#pragma once
#include <array>
#include <cstdint>
#include <string>
#include <vector>

namespace Reef {
enum class Hull { Empty, Destroyer, Frigate, Auxiliary };
enum class Target { Aircraft, Radomes, Ships };
enum class Sensor { EO, IR, SAR };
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
    bool Task();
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
    std::uint32_t seed;
    bool northern;
    State state;
    std::string log;
};
}
