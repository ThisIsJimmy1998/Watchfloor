#pragma once
#include "Theatre.h"

#include <array>
#include <cstdint>
#include <string>
#include <string_view>
#include <utility>
#include <vector>

namespace Reef {

// ASCII archive: version and decimal CRC-32, one line of fixed-width frame
// identifiers per sector, then the full theatre replay. Frame i belongs to
// sector-local exposure i+1. The checksum detects corruption, not authorship.
class WatchSlot {
    using Frames = std::array<std::vector<std::string>,2>;
    static constexpr std::size_t Digits = 32;

    static bool ValidId(std::string_view id) {
        return id.size()==Digits && id.find_first_not_of("0123456789ABCDEFabcdef")==id.npos;
    }

    static std::string Header(std::string_view body) {
        static constexpr auto table = [] {
            std::array<std::uint32_t,256> entries{};
            for (std::uint32_t i=0; i<entries.size(); ++i) {
                auto value=i;
                for (int b=0; b<8; ++b)
                    value=(value>>1) ^ ((value&1) ? 0xedb88320u : 0u);
                entries[i]=value;
            }
            return entries;
        }();
        std::uint32_t crc=0xffffffffu;
        for (unsigned char c : body) crc=(crc>>8)^table[(crc^c)&255u];
        return "WATCHSLOT1 "+std::to_string(crc^0xffffffffu)+"\n";
    }

public:
    // An empty result signals that the caller has not linked every exposure.
    static std::string Encode(const Theatre& game, const Frames& ids) {
        std::string body;
        for (int site=0; site<2; ++site) {
            if (ids[site].size()!=game.At(site).View().shots.size()) return {};
            for (const auto& id : ids[site]) {
                if (!ValidId(id)) return {};
                body+=id;
            }
            body+='\n';
        }
        body+=game.Save();
        return Header(body)+body;
    }

    static bool Decode(const std::string& data, Theatre& game, Frames& ids) {
        // Two 4 MiB action logs, each capture taking at least ten bytes
        // plus its 32-byte identifier, fit comfortably within this limit.
        std::string_view body(data);
        if (body.size()>40u*1024*1024 || !body.starts_with("WATCHSLOT1 ")) return false;
        const auto end=body.find('\n');
        if (end==body.npos || end>21) return false;
        const auto header=body.substr(0,end+1);
        body.remove_prefix(end+1);
        if (header!=Header(body)) return false;

        std::array<std::string_view,2> lines;
        for (auto& line : lines) {
            const auto newline=body.find('\n');
            if (newline==body.npos || newline%Digits!=0) return false;
            line=body.substr(0,newline);
            body.remove_prefix(newline+1);
        }
        Theatre pending;
        if (!pending.Load(std::string(body))) return false;
        Frames frames;
        for (int site=0; site<2; ++site) {
            auto line=lines[site];
            if (line.size()/Digits!=pending.At(site).View().shots.size()) return false;
            frames[site].reserve(line.size()/Digits);
            while (!line.empty()) {
                auto id=line.substr(0,Digits);
                if (!ValidId(id)) return false;
                frames[site].emplace_back(id);
                line.remove_prefix(Digits);
            }
        }
        game=std::move(pending);
        ids=std::move(frames);
        return true;
    }
};
}
