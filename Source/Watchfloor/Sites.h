#pragma once
class FFlightWorld;

namespace CoralSites
{
    void Populate(FFlightWorld& World, int Site, int Count);
    double Heading(int Site);
    double Span(int Site);
}
