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
    Cast.Tick(75,true);
    assert(Cast.Running && Cast.Age==75);
    Cast.Play();
    Cast.Tick(2000,true);
    assert(!Cast.Running && Cast.Age==75);
    Cast.Play();
    Cast.Tick(100000,false);
    assert(!Cast.Running && Cast.Age==75 && !Cast.Index);
    Cast.Play();
    for(int I=0;I<3;++I) {
        Cast.Tick(Cast.End()-Cast.Age,true);
        assert(Cast.Index==I && !Cast.Receiving());
        if(I==2) break;
        Cast.Tick(Cast.Handoff-1,true);
        assert(Cast.Index==I && Cast.Running);
        Cast.Tick(1,true);
        assert(Cast.Index==I+1 && Cast.Age==0);
    }
    assert(Cast.Finished && !Cast.Running && Cast.Last());
    Cast.Play();
    assert(Cast.Running && !Cast.Index && Cast.Receiving());

    // Replace the text fallback with a recorded clip and timestamped words.
    Cast.Times[1]={100,100,100,100,700,700,700};
    Cast.Durations[1]=1200;
    Cast.Choose(1,.5);
    assert(Cast.Running && Cast.Visible()==4 && Cast.Age==600);
    Cast.Tick(100,true);
    assert(Cast.Visible()==7 && Cast.Receiving());
    Cast.MeterSpeaker=1;
    Cast.Meter.resize(29,.5f);
    assert(Cast.Level(0)==0 && Cast.Level(1)==.5f);
    Cast.Muted=true;
    assert(Cast.Level(1)==0);
    Cast.Tick(16,true);
    assert(Cast.Age==716 && Cast.Visible()==7);
    Cast.Muted=false;
    Cast.Choose(1,.05);
    assert(Cast.Visible()==0);
    Cast.Choose(-1,-.1);
    assert(Cast.Age==0 && Cast.Index==0);
    Cast.Choose(4,1.2);
    assert(Cast.Age==Cast.End() && Cast.Last());

    for(float W:{1440.f,1600.f,1920.f,2560.f}) {
        const WatchMission::FLayout L(W,900);
        assert(L.X>=0 && L.X+L.Span<W && L.Y>=0 && L.Bottom+60<876);
        assert(L.Top>=100 && L.Top+L.Body<L.Bottom);
        assert(L.Tile(2)+190<=L.Top+L.Body);
        assert(L.Side+L.SideWidth==L.X+L.Span);
        assert(L.Progress(3)<L.Side && L.Chapter>=245);
        assert(L.Picture/L.Body>=1.56 && L.Picture/L.Body<=1.80);
    }
}
