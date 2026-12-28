#pragma once

#include <algorithm>
#include <cstdint>
#include <string>
#include <vector>

// Distinguish complete sets, not PIR numbers, injection order or variants.
// Keep only two opaque draw IDs for each load. No hidden requirement names
// enter the watch log, player UI or model context.
namespace WatchDraw
{
inline std::uint64_t Signature(std::vector<std::string> Keys,int Expected)
{
    if(int(Keys.size())!=Expected) return 0;
    std::sort(Keys.begin(),Keys.end());
    if(Keys.empty() || Keys.front().empty() || std::adjacent_find(Keys.begin(),Keys.end())!=Keys.end()) return 0;
    std::uint64_t H=14695981039346656037ULL;
    for(const auto& Key:Keys) {
        for(unsigned char Byte:Key) H=(H^Byte)*1099511628211ULL;
        H=(H^255u)*1099511628211ULL;
    }
    return H;
}

struct FRecent
{
    std::uint64_t Last=0,Previous=0;
    bool Retry(std::uint64_t ID,int Attempt) const
    {
        // Rejecting a duplicate must never create an unbounded loading
        // screen. Retain the third valid draw even in a run of duplicates.
        return Attempt<3 && ID && (ID==Last || ID==Previous);
    }
    void Remember(std::uint64_t ID)
    {
        if(ID && ID!=Last) { Previous=Last; Last=ID; }
    }
};
}
