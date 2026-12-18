#include "ReefWatch.h"

#include <algorithm>
#include <charconv>
#include <string_view>
#include <utility>

namespace Reef {
namespace {
constexpr int Hour = 3600;
constexpr int PassLength = 360;
constexpr int MaxActionsBytes = 4 * 1024 * 1024;

// Separate deterministic draws keep the watch independent of tick rate and UI reads.
std::uint32_t Draw(std::uint32_t seed, std::uint32_t stream) {
    auto x = seed + 0x9e3779b9u * stream;
    x = (x ^ (x >> 16)) * 0x7feb352du;
    x = (x ^ (x >> 15)) * 0x846ca68bu;
    return x ^ (x >> 16);
}

bool Open(const State& state, Target target) {
    const auto index = static_cast<unsigned>(target);
    if (index >= state.pirs.size() || state.now == Watch::Day) return false;
    const auto& pir = state.pirs[index];
    return state.now >= pir.opens && state.now <= pir.deadline;
}

bool ValidId(const State& state, int id) {
    return id > 0 && static_cast<unsigned>(id) <= state.shots.size();
}

// Record decisions only. Advancing time every frame must never grow the save.
bool Record(std::string& log, int now, char op, int a = 0, int b = 0, int c = 0) {
    if (log.size() >= MaxActionsBytes) return false;
    log += std::to_string(now) + " " + op + " " + std::to_string(a) + " " +
           std::to_string(b) + " " + std::to_string(c) + "\n";
    return true;
}

std::uint32_t Checksum(std::string_view data) {
    std::uint32_t hash = 2166136261u;
    for (unsigned char value : data) hash = (hash ^ value) * 16777619u;
    return hash;
}

template<class T>
bool Number(std::string_view& data, T& value, char delimiter) {
    auto end = data.data() + data.size();
    auto parsed = std::from_chars(data.data(), end, value);
    if (parsed.ec != std::errc{} || parsed.ptr == end || *parsed.ptr != delimiter) return false;
    data.remove_prefix(parsed.ptr - data.data() + 1);
    return true;
}
}

Watch::Watch(std::uint32_t initialSeed, bool yulin) : seed(initialSeed), northern(yulin) {
    if(northern) {
        state.pirs = {{
            {Target::Aircraft, "How many ships are at the Yulin piers?", 0, 8 * Hour},
            {Target::Radomes, "How many Type 055 destroyers are present?", 0, 15 * Hour},
            {Target::Ships, "How many Type 054B frigates are present?", 12 * Hour, 23 * Hour}
        }};
        return;
    }
    state.pirs = {{
        {Target::Aircraft, "Are J-20s parked at Fiery Cross Reef? How many?", 0, 6 * Hour},
        {Target::Radomes, "How many large radar domes are installed on the reef?", 4 * Hour, 13 * Hour},
        {Target::Ships, "How many support vessels are moored at the reef?", 10 * Hour, 22 * Hour}
    }};
}

SceneCounts Watch::Scene() const {
    return {2 + int(Draw(seed, 1) % 5), 1 + int(Draw(seed, 2) % 3), 1 + int(Draw(seed, 3) % 3)};
}

std::array<Hull,3> Watch::Berths() const {
    std::array<Hull,3> hulls{};
    const unsigned occupied = 2 + Draw(seed,40)%2;
    for(unsigned i=0;i<occupied;++i) hulls[i]=Hull(1+Draw(seed,41+i)%3);
    return hulls;
}

std::array<int,3> Watch::Answers() const {
    if (!northern) {
        auto s=Scene();
        return {s.aircraft,s.radomes,s.ships};
    }
    std::array<int,3> n{};
    for(auto hull:Berths()) {
        n[0]+=hull!=Hull::Empty;
        n[1]+=hull==Hull::Destroyer;
        n[2]+=hull==Hull::Frigate;
    }
    return n;
}

void Watch::Advance(int seconds) {
    if (seconds <= 0) return;
    const int until = state.now + std::min(seconds, Day - state.now);
    while (state.phaseEnd > 0 && state.phaseEnd <= until) {
        switch (state.phase) {
        case Phase::Transit:
            state.phase = Phase::Station;
            state.phaseEnd += legacyTiming ? 8*Hour : Fleet[state.aircraft].station;
            break;
        case Phase::Station:
            state.phase = Phase::Returning;
            state.phaseEnd += TransitSeconds();
            break;
        case Phase::Returning:
            state.phase = Phase::Service;
            state.phaseEnd += legacyTiming ? Hour : Fleet[state.aircraft].service;
            break;
        case Phase::Service:
        case Phase::Ready:
            state.phase = Phase::Ready;
            state.aircraft = -1;
            state.phaseEnd = 0;
            break;
        }
    }
    state.now = until;
}

int Watch::NextPass() const {
    for (int start = northern ? 3000 : 600; start < Day; start += 3 * Hour)
        if (state.now < start + PassLength) return start;
    return Day;
}

int Watch::NextEvent(bool includeExtensionWindows) const {
    int next = Day;
    auto consider = [&](int t) {
        if (t > state.now && t < next) next = t;
    };
    consider(state.phaseEnd);
    const int pass = NextPass();
    consider(pass);
    consider(pass + PassLength);
    consider((state.now / (2 * Hour) + 1) * 2 * Hour);
    for (const auto& pir : state.pirs) {
        consider(pir.opens);
        consider(pir.deadline);
        if (includeExtensionWindows && state.extensions && !pir.extended) consider(pir.deadline - 3 * Hour);
    }
    for (const auto& report : state.reports) consider(report.arrival);
    return next;
}

bool Watch::Cloudy() const {
    return Draw(seed, 10 + state.now / (2 * Hour)) % 3 == 0;
}

bool Watch::Available(Sensor sensor) const {
    if (state.now == Day) return false;
    if (sensor == Sensor::SAR) return state.now >= NextPass();
    if (state.phase != Phase::Station) return false;
    const auto& plane = Fleet[state.aircraft];
    return (sensor==Sensor::EO && plane.eo) || (sensor==Sensor::IR && plane.ir) ||
           (sensor==Sensor::Radar && plane.radar);
}

int Watch::Quality(Sensor sensor) const {
    if (!Available(sensor)) return 0;
    if (sensor == Sensor::SAR) return 2;
    // Radar supports identification, not the detail of a clear optical count.
    if (sensor == Sensor::Radar) return 1;
    if (sensor == Sensor::IR) return Cloudy() ? 1 : 2;
    if (state.now >= 10 * Hour && state.now < 22 * Hour) return 0;
    return Cloudy() ? 1 : 2;
}

bool Watch::Task() {
    return Dispatch(northern ? 3 : 0,true);
}

bool Watch::CanTask(int id) const {
    if (unsigned(id)>=Fleet.size() || state.now==Day || state.phase!=Phase::Ready) return false;
    const Watch* other = peer.other;
    return !other || (other->state.now==state.now && other->state.aircraft!=id);
}

bool Watch::Dispatch(int id, bool legacy) {
    // T preserves old recordings. A records the explicit fleet selection.
    if (!CanTask(id) || !Record(log,state.now,legacy ? 'T' : 'A',legacy ? 0 : id)) return false;
    legacyTiming = legacy;
    state.aircraft = id;
    state.phase = Phase::Transit;
    state.phaseEnd = state.now + TransitSeconds();
    const auto& plane = Fleet[id];
    const int turnaround = legacy ? 9*Hour : plane.station + plane.service;
    sorties.push_back({id,state.now,state.now + 2*plane.transit + turnaround});
    return true;
}

bool Watch::Recall() {
    if (state.now == Day || (state.phase != Phase::Transit && state.phase != Phase::Station) ||
        !Record(log, state.now, 'R')) return false;
    const int flight = TransitSeconds();
    const int elapsed = state.phase == Phase::Transit ? flight - (state.phaseEnd - state.now) : flight;
    state.phase = Phase::Returning;
    state.phaseEnd = state.now + std::max(1, elapsed);
    sorties.back().release = state.phaseEnd + (legacyTiming ? Hour : Fleet[state.aircraft].service);
    return true;
}

int Watch::Capture(Target target, Sensor sensor, bool coversSubject) {
    // The last capture argument was always zero in existing REEF1 logs.
    // Encode missing coverage as 1 so those exposures replay unchanged.
    if (!Open(state, target) || !Available(sensor) ||
        !Record(log, state.now, 'C', int(target), int(sensor), !coversSubject)) return 0;
    const int id = int(state.shots.size()) + 1;
    // A Triton ground strip detects activity but cannot identify land objects.
    const bool detectionOnly = sensor==Sensor::Radar && state.aircraft==3 &&
                               !northern && target!=Target::Ships;
    state.shots.push_back({id, state.now, target, sensor,
                           coversSubject && !detectionOnly ? Quality(sensor) : 0,
                           -1, false, coversSubject, sensor==Sensor::SAR ? -1 : state.aircraft});
    return id;
}

bool Watch::Interpret(int shotId, int count, bool uncertain) {
    if (state.now == Day || !ValidId(state, shotId) || count < -2 || count == -1 || count > 20)
        return false;
    if (count == -2) uncertain = true;
    if (!Record(log, state.now, 'I', shotId, count, uncertain)) return false;
    auto& shot = state.shots[shotId - 1];
    shot.count = count;
    shot.uncertain = uncertain;
    return true;
}

int Watch::Arrival(Channel channel) const {
    // Direct transmissions can be delayed by interference. A courier takes a fixed hour.
    if (channel == Channel::Courier) return state.now + Hour;
    return state.now + (Draw(seed, 100 + state.now / (2 * Hour)) % 4 == 0 ? 90 : 5) * 60;
}

bool Watch::File(int shotId, Confidence confidence, Channel channel) {
    if (!ValidId(state, shotId) || unsigned(confidence) > unsigned(Confidence::Confirmed) ||
        unsigned(channel) > unsigned(Channel::Courier)) return false;
    const auto& shot = state.shots[shotId - 1];
    if (!Open(state, shot.target) || shot.count == -1 ||
        !Record(log, state.now, 'F', shotId, int(confidence), int(channel))) return false;
    const bool supplemental = std::any_of(state.reports.begin(), state.reports.end(),
        [&](const Report& report) { return report.target == shot.target; });
    state.reports.push_back({shotId, state.now, Arrival(channel), shot.count, shot.target,
                             confidence, channel, supplemental, shot.uncertain});
    return true;
}

bool Watch::Extend(Target target) {
    if (!Open(state, target) || !state.extensions) return false;
    auto& pir = state.pirs[int(target)];
    if (pir.extended || state.now < pir.deadline - 3 * Hour ||
        !Record(log, state.now, 'E', int(target))) return false;
    pir.extended = true;
    pir.deadline = std::min(Day, pir.deadline + 4 * Hour);
    --state.extensions;
    return true;
}

bool Watch::Outbrief(Result& result) const {
    if (state.now != Day) return false;
    const auto truth = Answers();
    result = {0, {}, {truth[0], truth[1], truth[2]}};
    // Latest filed report delivered in time wins, regardless of delivery order.
    for (const auto& report : state.reports) {
        const int index = int(report.target);
        if (report.arrival > state.pirs[index].deadline) continue;
        const int quality = state.shots[report.shotId - 1].quality;
        const int maximum = index == 0 ? 34 : 33;
        int points = 5; // timely submission
        if (report.count == -2) {
            if (quality < 2 && report.confidence == Confidence::Possible) points += 10;
        } else if (quality > 0 && report.count == truth[index]) {
            points += maximum - 15;
            const auto justified = report.uncertain || quality == 1 ?
                Confidence::Probable : Confidence::Confirmed;
            if (report.confidence == justified) points += 10;
            else if (report.confidence < justified) points += 5;
        }
        result.points[index] = points;
    }
    for (int points : result.points) result.score += points;
    return true;
}

std::string Watch::Save() const {
    const auto body = std::to_string(seed) + " " + std::to_string(state.now) + "\n" + log;
    return (northern ? "YULIN1 " : "REEF1 ") + std::to_string(Checksum(body)) + "\n" + body;
}

bool Watch::Load(const std::string& data) {
    std::string_view rest(data);
    const std::string_view header=northern ? "YULIN1 " : "REEF1 ";
    if (rest.size() > MaxActionsBytes + 128 || !rest.starts_with(header)) return false;
    rest.remove_prefix(header.size());
    std::uint32_t checksum, initialSeed;
    int now;
    if (!Number(rest, checksum, '\n') || checksum != Checksum(rest) ||
        !Number(rest, initialSeed, ' ') || !Number(rest, now, '\n') || now < 0 || now > Day)
        return false;
    Watch replay(initialSeed,northern);
    while (!rest.empty()) {
        int time, a, b, c;
        if (!Number(rest, time, ' ') || time < replay.state.now || time > now ||
            rest.size() < 2 || rest[1] != ' ') return false;
        const char op = rest[0];
        rest.remove_prefix(2);
        if (!Number(rest, a, ' ') || !Number(rest, b, ' ') || !Number(rest, c, '\n')) return false;
        replay.Advance(time - replay.state.now);
        bool valid = false;
        switch (op) {
        case 'T': valid = replay.Task(); break;
        case 'A': valid = replay.Dispatch(a,false); break;
        case 'R': valid = replay.Recall(); break;
        case 'C': valid = replay.Capture(Target(a), Sensor(b), c == 0) != 0; break;
        case 'I': valid = replay.Interpret(a, b, c != 0); break;
        case 'F': valid = replay.File(a, Confidence(b), Channel(c)); break;
        case 'E': valid = replay.Extend(Target(a)); break;
        default: return false;
        }
        if (!valid) return false;
    }
    replay.Advance(now - replay.state.now);
    if (replay.Save() != data) return false;
    // Reject spliced logs even if both conflicting flights finished long ago.
    if (peer.other) {
        for (const auto& own : replay.sorties)
            for (const auto& other : peer.other->sorties)
                if (own.aircraft==other.aircraft && own.begin<other.release && other.begin<own.release)
                    return false;
    }
    *this = std::move(replay);
    return true;
}
}
