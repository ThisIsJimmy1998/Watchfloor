#pragma once
#include <algorithm>
#include <vector>

// The original cast.js and transmission.js use presentation milliseconds.
// The exercise clock remains parked until the analyst leaves this screen.
namespace WatchMission
{
struct FSequence
{
    std::vector<std::vector<int>> Times;
    int Index=0;
    double Age=0;
    bool Running=false, Finished=false;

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
    }
    int Count() const { return int(Times.size()); }
    int End() const { return Times[Index].empty()?0:Times[Index].back(); }
    int Visible() const {
        const auto& At=Times[Index];
        return int(std::upper_bound(At.begin(),At.end(),Age)-At.begin());
    }
    bool Receiving() const { return Age<End(); }
    bool Last() const { return Index+1==Count(); }
    void Choose(int I) { Index=I; Age=0; Finished=Running=false; }
    void Previous() { Running=false; if(Index>0) Choose(Index-1); }
    void Reveal() { if(Receiving()) Age=End(); }
    void Play() {
        if(Running) { Running=false; return; }
        if(Finished) Choose(0);
        else if(!Receiving()) Age=End();
        Running=true;
    }
    bool Advance() {
        if(Receiving()) { Reveal(); return false; }
        Running=false;
        if(Last()) return true;
        Choose(Index+1);
        return false;
    }
    void Tick(double Milliseconds,bool Foreground) {
        if(!Foreground) { Running=false; return; }
        Age+=Milliseconds;
        if(!Running || Age<End()+1500.) return;
        if(Last()) { Running=false; Finished=true; }
        else { ++Index; Age=0; }
    }
};

struct FLayout
{
    const float Span,X,Y,Top,Picture,Bottom,Chapter;
    static constexpr float Body=636.f;
    FLayout(float Width,float Height):
        Span(std::min(Width-112.f,1512.f)),X((Width-Span)*.5f),Y((Height-830.f)*.5f),
        Top(Y+70),Picture(std::min(Span*.36f,526.f)),Bottom(Top+Body+29),Chapter((Span-364)/3) {}
};
}
