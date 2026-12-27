#include "MissionSequence.h"
#include <cassert>
#include <iostream>
#include <string>

int main()
{
    WatchMission::FSequence Cast;
    for(int I=0;I<3;++I) {
        int N;
        std::cin>>N;
        std::u16string Words;
        for(int J=0;J<N;++J) { int U; std::cin>>U; Words.push_back(char16_t(U)); }
        Cast.Add(Words.data(),N);
        assert(std::cin && !Words.empty());
        Cast.Choose(I);
        for(int J=0;J<N;++J) {
            int Expected;
            std::cin>>Expected;
            assert(std::cin && Cast.Times[I][J]==Expected);
            Cast.Age=Expected-.01;
            assert(Cast.Visible()==J);
            Cast.Age=Expected;
            assert(Cast.Visible()==J+1);
        }
    }
    Cast.Choose(0);
    assert(!Cast.Advance() && !Cast.Receiving() && !Cast.Index);
    assert(!Cast.Advance() && Cast.Receiving() && Cast.Index==1);
    Cast.Previous();
    assert(!Cast.Index && Cast.Receiving());
    Cast.Play(); Cast.Tick(75,true);
    assert(Cast.Running);
    Cast.Tick(100000,false);
    assert(!Cast.Running && Cast.Age==75 && !Cast.Index);
    Cast.Play();
    for(int I=0;I<3;++I) {
        Cast.Tick(Cast.End()+1499-Cast.Age,true);
        assert(Cast.Index==I && Cast.Running && !Cast.Receiving());
        Cast.Tick(1,true);
    }
    assert(Cast.Finished && !Cast.Running && Cast.Last());
    Cast.Play();
    assert(Cast.Running && !Cast.Index && Cast.Receiving());
    Cast.Play();
    assert(!Cast.Running);
    Cast.Choose(2);
    assert(!Cast.Advance() && Cast.Advance());

    for(float W:{1440.f,1600.f,1920.f,2560.f}) {
        const WatchMission::FLayout L(W,900);
        assert(L.X>=0 && L.X+L.Span<W && L.Y>=0 && L.Bottom+66<900);
        assert(L.Top+L.Body<L.Bottom && L.Chapter*3<L.Span-344);
        assert(L.Body/L.Picture<2 && L.Span-L.Picture-108>=740);
    }
}
