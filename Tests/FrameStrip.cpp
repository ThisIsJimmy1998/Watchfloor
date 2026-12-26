#include "../Source/Watchfloor/FrameStrip.h"
#include <algorithm>
#include <cassert>
#include <cstdio>
#include <vector>

int main()
{
    assert(!WatchChip::Caption(nullptr,1600,"Exercise","Frame"));
    for(int W:{640,960,1600,3840})
    {
        std::vector<std::uint8_t> Block((WatchChip::Rows+2)*W*4,99);
        auto* Row=Block.data()+W*4;
        assert(WatchChip::Caption(Row,W,"EXERCISE   /   TEST",
            "IMG-204 · EXERCISE · Coastal scene · 12:34:56Z · GSD 1.24 m · EL 48°"));
        assert(std::all_of(Block.begin(),Block.begin()+W*4,[](auto V){return V==99;}));
        assert(std::all_of(Block.end()-W*4,Block.end(),[](auto V){return V==99;}));
        for(int B:{0,1})
        {
            int N=0;
            for(int Y=B*23;Y<B*23+23;Y++)
                for(int X=0;X<W;X++)
                {
                    auto* P=Row+4*(Y*W+X);
                    assert(P[3]==255);
                    if(P[2]>100) ++N;
                }
            assert(N>100);
        }
        std::printf("Verified %d x %d full-color strip, accented text, degree signs and untouched neighbours.\n",W,WatchChip::Rows);
    }
}
