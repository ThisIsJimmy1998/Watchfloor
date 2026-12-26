#pragma once
class FFlightWorld;
namespace wf { struct Camera; }

namespace CoralSites
{
    void ReviewCoast(FFlightWorld& World,int Tile);
    void Populate(FFlightWorld& World,const wf::Camera& Camera);
    void Animate(FFlightWorld& World,const wf::Camera& Camera);
    double Heading(int Site);
    double Span(int Site);
}
