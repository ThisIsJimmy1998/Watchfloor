#include "../Unreal/Source/Horizon/Simulation/Debrief.h"
#include <cstdlib>
#include <iostream>

#define REQUIRE(x) do { if (!(x)) { \
    std::cerr << "DebriefTests.cpp:" << __LINE__ << " failed " #x "\n"; \
    std::abort(); } } while (false)

int main() {
    using namespace Reef;
    REQUIRE(DebriefDetail::Escape("<&>\"'") == "&lt;&amp;&gt;&quot;&#39;");
    REQUIRE(DebriefDetail::Zulu(Watch::Day+60) == "00:01:00Z +1 day");
    Theatre game;
    REQUIRE(Debrief(game).empty());
    Theatre quiet;
    quiet.Advance(Watch::Day);
    const auto blank = Debrief(quiet);
    REQUIRE(blank.find("No reports filed.") != std::string::npos);
    REQUIRE(blank.find("<strong>0 / 100") != std::string::npos);
    auto& site = game.At(0);
    game.Advance(site.NextPass());
    int frame = site.Capture(Target::Aircraft, Sensor::SAR);
    REQUIRE(frame == 1);
    REQUIRE(site.Interpret(frame, site.Answers()[0], false));
    REQUIRE(site.File(frame, Confidence::Confirmed, Channel::Direct));
    REQUIRE(site.Interpret(frame, 19, true));
    REQUIRE(site.File(frame, Confidence::Probable, Channel::Courier));
    game.Advance(5*3600 + 1 - site.View().now);
    REQUIRE(site.Interpret(frame, 20, false));
    REQUIRE(site.File(frame, Confidence::Possible, Channel::Courier));
    game.Advance(Watch::Day-1-site.View().now);
    REQUIRE(Debrief(game).empty());
    game.Advance(1);
    const auto html = Debrief(game);
    for (auto value : {"<strong>2.5 / 100", "19 (uncertain)<small>Frame 1", "Superseded",
                       "Scored", "Late", "06:00:01Z", "Clear", "Probable", "Courier",
                       "Direct", "Satellite", "SAR", "</html>"})
        REQUIRE(html.find(value) != std::string::npos);
    for (int i : {0,1})
        for (const auto& pir : game.At(i).View().pirs)
            REQUIRE(html.find(DebriefDetail::Escape(pir.question)) != std::string::npos);
    for (auto value : {"<script", "http:", "https:", "src=", "href="})
        REQUIRE(html.find(value) == std::string::npos);
    Theatre replay;
    REQUIRE(replay.Load(game.Save()));
    REQUIRE(Debrief(replay) == html);
    std::cout << "Debrief tests passed\n";
}
