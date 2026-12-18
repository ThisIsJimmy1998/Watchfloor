#pragma once
#include "Theatre.h"
#include <sstream>
#include <string_view>

namespace Reef {
namespace DebriefDetail {
inline std::string Escape(std::string_view text) {
    std::string result;
    for (char c : text) {
        switch (c) {
            case '&': result += "&amp;"; break;
            case '<': result += "&lt;"; break;
            case '>': result += "&gt;"; break;
            case '"': result += "&quot;"; break;
            case 39: result += "&#39;"; break;
            default: result += c;
        }
    }
    return result;
}

inline std::string Zulu(int seconds) {
    auto two = [](int n) { return std::string(n < 10 ? "0" : "") + std::to_string(n); };
    const bool tomorrow = seconds > Watch::Day;
    if (tomorrow) seconds -= Watch::Day;
    return two(seconds / 3600) + ":" + two(seconds / 60 % 60) + ":" +
        two(seconds % 60) + (tomorrow ? "Z +1 day" : "Z");
}

inline std::string Assessment(const Report& report) {
    if (report.count == -2) return "Indeterminate";
    return std::to_string(report.count) + (report.uncertain ? " (uncertain)" : "");
}

inline void Sector(std::ostream& html, const Watch& watch, const Result& result) {
    const auto& state = watch.View();
    const auto truth = watch.Answers();
    std::array<const Report*,3> winner{};
    // Filing order, including same-second supplements, matches Watch::Outbrief.
    for (const auto& r : state.reports) {
        const int i = int(r.target);
        if (r.arrival <= state.pirs[i].deadline) winner[i] = &r;
    }
    html << "<section><h2>" << (watch.North() ? "Yulin" : "Fiery Cross Reef")
         << " <span>" << result.score << " / 100</span></h2>"
         << "<div><table><thead><tr><th>Priority intelligence requirement</th><th>Deadline</th>"
            "<th>Ground truth</th><th>Last timely assessment</th><th>Points</th></tr></thead><tbody>";
    for (int i=0; i<3; ++i) {
        const auto& p = state.pirs[i];
        html << "<tr><td><b>PIR 0" << i+1 << "</b><br>" << Escape(p.question)
             << "</td><td>" << Zulu(p.deadline) << (p.extended ? "<small>Extended</small>" : "")
             << "</td><td>" << truth[i] << "</td><td>";
        if (winner[i]) html << Assessment(*winner[i]) << "<small>Frame " << winner[i]->shotId << "</small>";
        else html << "<em>None</em>";
        html << "</td><td><strong>" << result.points[i] << " / " << (i ? 33 : 34)
             << "</strong></td></tr>";
    }
    html << "</tbody></table></div><h3>Report log</h3>";
    if (state.reports.empty()) {
        html << "<p>No reports filed.</p></section>";
        return;
    }
    constexpr const char* sensors[] = {"EO","IR","SAR","Radar"};
    constexpr const char* quality[] = {"Obscured","Limited","Clear"};
    constexpr const char* confidence[] = {"Possible","Probable","Confirmed"};
    html << "<div><table><thead><tr><th>PIR</th><th>Frame</th><th>Source</th><th>Quality</th>"
            "<th>Assessment</th><th>Filed</th><th>Arrival</th><th>Outcome</th></tr></thead><tbody>";
    for (const auto& r : state.reports) {
        const auto& shot = state.shots[r.shotId-1];
        const int i = int(r.target);
        html << "<tr><td>0" << i+1 << "</td><td>Frame " << r.shotId << "<small>" << Zulu(shot.time)
             << "</small></td><td>" << (shot.aircraft < 0 ? "Satellite" : Escape(Fleet[shot.aircraft].name))
             << "<small>" << sensors[int(shot.sensor)] << "</small></td><td>" << quality[shot.quality]
             << (shot.coversSubject ? "" : "<small>Outside frame</small>")
             << "</td><td>" << Assessment(r) << "<small>" << confidence[int(r.confidence)]
             << "</small></td><td>" << Zulu(r.filed) << "<small>"
             << (r.channel == Channel::Direct ? "Direct" : "Courier") << "</small></td><td>"
             << Zulu(r.arrival) << "</td><td>";
        if (r.arrival > state.pirs[i].deadline) html << "<em>Late</em>";
        else if (&r == winner[i]) html << "<strong>Scored</strong>";
        else html << "Superseded";
        html << "</td></tr>";
    }
    html << "</tbody></table></div></section>";
}
} // namespace DebriefDetail

inline std::string Debrief(const Theatre& theatre) {
    Result south{}, north{};
    if (!theatre.At(0).Outbrief(south) || !theatre.At(1).Outbrief(north)) return {};
    const int total = south.score + north.score;
    std::ostringstream html;
    html << R"HTML(<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">
<title>Watchfloor | After-action report</title>
<style>
*{box-sizing:border-box}body{margin:auto;max-width:1180px;padding:4vw;background:#07131d;color:#e6eff3;
font:15px/1.5 system-ui,sans-serif;font-variant-numeric:tabular-nums}
header{display:flex;align-items:center;justify-content:space-between;gap:1rem;flex-wrap:wrap;
border-top:4px solid #87dfd0;padding-top:1.5rem}
h1,h2,h3,p{margin:.45rem 0}h1{font-size:clamp(26px,4vw,44px);line-height:1.2}
b,h3,th{font:600 12px/1.5 ui-monospace,monospace;letter-spacing:.08em;text-transform:uppercase}
b,strong,span{color:#87dfd0}em,header strong{font-style:normal;color:#ffb85f}header strong{font-size:36px}
h2 span{float:right;font-size:18px}section{margin-top:3rem}h3{margin-top:1.6rem}
div{overflow:auto}table{width:100%;border-collapse:collapse;background:#102430;font-size:14px}
td,th{padding:.85rem;text-align:left;border-bottom:1px solid #294452;vertical-align:top}
th{background:#183441}td:first-child{min-width:4rem}small,p,th{color:#abc3d3}small{display:block}
td:not(:first-child){white-space:nowrap}footer{border-top:1px solid #416479;margin-top:3rem;padding-top:1rem}
@media print{body{padding:0}body,body *{background:white!important;color:#172c37!important}
div{overflow:visible}table,th,td{font-size:8pt;padding:4pt}tr,h2,h3{break-inside:avoid}h2,h3{break-after:avoid}}
</style></head><body><header><article><b>Watchfloor / Operation Coral Sentry</b>
<h1>After-action report</h1><p>0000–2400Z &middot; Watch )HTML" << theatre.At(0).Seed()
         << "</p></article><aside><b>Watch score</b><br><strong>" << total/2
         << (total%2 ? ".5" : "") << " / 100</strong></aside></header>";
    DebriefDetail::Sector(html,theatre.At(0),south);
    DebriefDetail::Sector(html,theatre.At(1),north);
    html << R"HTML(<footer><h3>How to read this report</h3>
<p>The watch score averages the two sector scores. For each PIR, the last report filed that arrived by the deadline earns five points. Accurate counts supported by imagery earn more. Confidence should match image quality and uncertainty. A possible, indeterminate assessment earns partial credit on limited or obscured imagery.</p>
<p>Frame numbers restart in each sector. The log follows filing order. All times are UTC.</p></footer></body></html>)HTML";
    return html.str();
}
} // namespace Reef
