#include "../Source/Watchfloor/ChartAircraft.h"
#include <algorithm>
#include <array>
#include <cassert>
#include <cstdio>
#include <set>
#include <vector>

int main() {
    std::array<std::uint8_t,16> Tile{};
    Tile[3]=255;
    assert(WatchPins::AircraftInk(Tile.data(),2,.49,.49));
    assert(!WatchPins::AircraftInk(Tile.data(),2,.50,.50));
    assert(!WatchPins::AircraftInk(Tile.data(),2,-1.,0.));
    assert(!WatchPins::AircraftInk(Tile.data(),2,0.,2.));
    for(int Size:{22,28,38,67,91,128}) {
        const int Width=Size+4;
        const double Scale=Size<40?1.:Size<100?2.4:4.;
        std::set<std::vector<std::uint8_t>> Shapes;
        for(int Model=0;Model<5;++Model) {
            std::vector<std::uint8_t> Buffer(Width*Width*4);
            for(double Angle:{0.,-35.,57.,90.,179.}) {
                assert(WatchPins::PaintAircraft(Model,Width,Angle,Scale,Buffer.data()));
                int Cyan=0,Key=0,Partial=0,Clipped=0;
                for(int J=0;J<Width;++J) for(int I=0;I<Width;++I) {
                    const auto* P=Buffer.data()+(J*Width+I)*4;
                    if((!I||!J||I==Width-1||J==Width-1)&&P[3]>50) ++Clipped;
                    assert(WatchPins::AircraftInk(Buffer.data(),Width,I,J)==(P[3]>=64));
                    if(!P[3]) continue;
                    Cyan+=P[2]>170 && P[1]>120 && P[2]>P[0]+14;
                    Key+=P[2]<100;
                    Partial+=P[3]<255;
                }
                assert(Cyan>Width/3 && Key>Width/2 && Partial>Width/3);
                assert(Clipped==0);
                if(!Angle) Shapes.emplace(Buffer);
            }
        }
        assert(Shapes.size()==5);
    }
    std::puts("Verified five distinct aircraft at six sizes and five rotations, outlines, enamel and unclipped tips.");
}
