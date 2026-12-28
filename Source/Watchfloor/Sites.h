#pragma once
class FFlightWorld;
namespace wf { struct Camera; struct J; }

namespace CoralSites
{
    void ReviewCoast(FFlightWorld& World,int Tile);
    wf::J FixedScene(const wf::Camera& Camera);
    void Populate(FFlightWorld& World,const wf::Camera& Camera);
    void Animate(FFlightWorld& World,const wf::Camera& Camera,bool ShowSmoke=true);
    double Heading(int Site);
    double Span(int Site);
}
