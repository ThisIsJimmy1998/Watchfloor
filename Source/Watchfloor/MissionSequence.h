#pragma once
#include <algorithm>
#include <vector>

// All timestamps use media milliseconds. This clock is independent of the watch.
namespace WatchMission
{
struct FSequence
{
    std::vector<std::vector<int>> Times;
    std::vector<int> Durations;
    int Index=0;
    double Age=0;
    bool Running=false, Finished=false, Captions=true;
    bool Muted=false, VoiceFault=false;
    int MeterSpeaker=-1, QueuedBytes=0;
    std::vector<float> Meter;
    double LastTick=0;
    static constexpr int Handoff=680, WindowMs=24;
    float Level(int Offset) const {
        const int N=int(Age/WindowMs)-Offset;
        return !Muted && !VoiceFault && Running && Receiving() && MeterSpeaker==Index && N>=0 && N<int(Meter.size())?Meter[N]:0.f;
    }

    template<class C> static bool Abbreviation(const C* Text,int End)
    {
        int Start=End;
        while(Start>0 && End-Start<6 && Text[Start-1]!=' ') --Start;
        bool Initials=(End-Start)%2==1;
        for(int I=Start;Initials && I<=End;++I)
            Initials=((I-Start)%2)?Text[I]=='.':Text[I]>='A' && Text[I]<='Z';
        if(Initials) return true;
        for(const char* Word:{"Capt.","Maj.","Lt.","Col.","Cdr.","Gen.","Adm.","Sgt.","Mr.","Ms.","Dr.","No.","St."})
        {
            int I=Start;
            for(;I<=End && Word[I-Start] && Text[I]==Word[I-Start];++I) {}
            if(I>End && !Word[I-Start]) return true;
        }
        return false;
    }

    template<class C> void Add(const C* Text,int Length)
    {
        auto& At=Times.emplace_back();
        At.reserve(Length);
        int Ms=0;
        for(int I=0;I<Length;++I)
        {
            At.push_back(Ms);
            Ms+=30;
            if(I+1>=Length || (Text[I+1]!=' ' && Text[I+1]!='\n')) continue;
            const auto Ch=Text[I];
            if(Ch==',') Ms+=170;
            else if(Ch==';' || Ch==':' || Ch==0x2014) Ms+=240;
            else if((Ch=='.' || Ch=='?' || Ch=='!') && !Abbreviation(Text,I)) Ms+=430;
        }
        // Fallback for text-only or legacy material. Recorded lines replace both
        // the complete timing track and the end of the spoken clip.
        Durations.push_back(At.empty()?0:At.back()+300);
    }
    int Count() const { return int(Times.size()); }
    int End() const { return Durations[Index]; }
    int Visible() const {
        const auto& At=Times[Index];
        return int(std::upper_bound(At.begin(),At.end(),Age)-At.begin());
    }
    bool Receiving() const { return Age<End(); }
    bool Last() const { return Index+1==Count(); }
    void Choose(int I, double Fraction=0.) {
        Index=std::clamp(I,0,Count()-1);
        Age=double(End())*std::clamp(Fraction,0.,1.);
        Finished=false;
        Running=true;
    }
    void Play() {
        if(Finished) Choose(0);
        else Running=!Running;
    }
    void Tick(double Milliseconds,bool Foreground) {
        if(!Foreground) Running=false;
        if(!Running) return;
        Age+=Milliseconds;
        if(Age<End()) return;
        if(Last()) { Age=End(); Running=false; Finished=true; }
        else if(Age>=End()+Handoff) Choose(Index+1);
    }
};

// The HUD supplies a canvas at least 1440 x 900. Keep the active speaker
// close to 16:9 even on ultrawide displays. Never crop a remote tile.
struct FLayout
{
    const float Span, X, Y, Top, Picture, Side, Bottom, Track, Chapter;
    static constexpr float Body=630.f, SideWidth=352.f, Guest=198.f, Gap=14.f;
    FLayout(float Width,float Height):
        Span(std::min(Width-80.f,1496.f)), X((Width-Span)*.5f), Y((Height-900.f)*.5f),
        Top(Y+116), Picture(Span-SideWidth-Gap), Side(X+Picture+Gap),
        Bottom(Top+Body+38), Track(X+217), Chapter((Picture-241.f)/3.f) {}
    float Tile(int I) const { return Top+I*(Guest+Gap); }
    float Progress(int I) const { return Track+Chapter*I; }
};
}
