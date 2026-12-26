#pragma once
#include <cstdint>
namespace WatchPins
{
// Model order is MQ-9, MQ-4C, RQ-4, RQ-170 and RQ-180.
bool PaintAircraft(int Model,int Width,double Degrees,double Scale,std::uint8_t* RGBA);
}
