#pragma once
#include "ReefWatch.h"
#include <algorithm>

namespace Reef {
// A single clock and two independently tasked collectors. The underlying sector
// replay owns the order sequence so frame numbers are local to that sector.
class Theatre {
    std::array<Watch,2> sectors;
public:
    explicit Theatre(std::uint32_t seed=42) :
        sectors{Watch(seed), Watch(seed ^ 0x38b715adu, true)} {
        sectors[0].peer.other = &sectors[1];
        sectors[1].peer.other = &sectors[0];
    }
    Theatre(const Theatre& other) : Theatre() { *this = other; }
    Theatre(Theatre&& other) noexcept : Theatre() { *this = std::move(other); }
    Theatre& operator=(const Theatre&) = default;
    Theatre& operator=(Theatre&&) noexcept = default;
    bool CanTask(int sector, int aircraft) const {
        return unsigned(sector)<sectors.size() && At(sector).CanTask(aircraft);
    }
    bool Task(int sector, int aircraft) {
        return unsigned(sector)<sectors.size() && At(sector).Dispatch(aircraft,false);
    }
    Watch& At(int sector) { return sectors.at(sector); }
    const Watch& At(int sector) const { return sectors.at(sector); }
    void Advance(int seconds) { for (auto& s : sectors) s.Advance(seconds); }
    int NextEvent() const {
        const bool canExtend = Extensions() > 0;
        return std::min(At(0).NextEvent(canExtend),At(1).NextEvent(canExtend));
    }
    int Extensions() const { return At(0).View().extensions + At(1).View().extensions - 2; }
    bool Extend(int sector,Target target) { return Extensions()>0 && At(sector).Extend(target); }
    int Score() const {
        Result a{},b{};
        if (!At(0).Outbrief(a) || !At(1).Outbrief(b)) return -1;
        return (a.score+b.score)/2;
    }
    std::string Save() const { return At(0).Save()+At(1).Save(); }
    bool Load(const std::string& text) {
        const auto split=text.find("YULIN1 ");
        if (split==std::string::npos) return false;
        Theatre next;
        if (!next.At(0).Load(text.substr(0,split)) || !next.At(1).Load(text.substr(split)) ||
            next.At(0).View().now!=next.At(1).View().now || next.Extensions()<0 ||
            (next.At(0).Seed() ^ 0x38b715adu)!=next.At(1).Seed()) return false;
        *this=std::move(next);
        return true;
    }
};
}
