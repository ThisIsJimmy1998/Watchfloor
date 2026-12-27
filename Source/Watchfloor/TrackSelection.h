#pragma once
#include <algorithm>
#include <cmath>
#include <vector>

// Only chart-space state. A marked collector is not a sensor session, a
// flight order or a cue. Rebuild the candidates from the actual drawn pins.
struct FTrackSelection
{
    struct FPin { int Id; double X,Y; };
    struct FBounds { float X,Y,W,H; };
    std::vector<FPin> Visible;
    int Selected=-1,Focus=-1;
    // Defer clicks on symbols behind the aircraft until its actual ink is known.
    int HitSite=-1,HitPir=-1,HitAircraft=-1,DownAircraft=-1;
    double DownX=0.,DownY=0.,LastX=0.,LastY=0.,LastTime=-1.;
    bool Waiting=false;
    void Clear() { Selected=Focus=DownAircraft=-1; Waiting=false; LastTime=-1.; }
    void BeginFrame() { Visible.clear(); HitSite=HitPir=HitAircraft=-1; }
    bool MarkerPending() const { return HitSite>=0 || HitPir>=0; }
    bool HasPin(int Id) const
    {
        return Id>=0 && std::any_of(Visible.begin(),Visible.end(),[Id](const FPin& P){return P.Id==Id;});
    }
    void Add(int Id,double X,double Y) { Visible.push_back({Id,X,Y}); }
    int Nearest(double X,double Y) const
    {
        int Best=-1;
        double Range=24.*24.;
        for(const auto& P:Visible) {
            const double D=(X-P.X)*(X-P.X)+(Y-P.Y)*(Y-P.Y);
            if(D<Range) { Best=P.Id; Range=D; }
        }
        return Best;
    }
    void Advance(bool Reverse)
    {
        if(Visible.empty()) { Focus=-1; return; }
        int Best=-1,First=-1;
        for(const auto& P:Visible) {
            if(First<0 || (Reverse?P.Id>First:P.Id<First)) First=P.Id;
            if(Reverse?P.Id>=Focus:P.Id<=Focus) continue;
            if(Best<0 || (Reverse?P.Id>Best:P.Id<Best)) Best=P.Id;
        }
        Focus=Best<0?First:Best;
    }
    void Start(double X,double Y) { DownX=X; DownY=Y; Waiting=true; Focus=-1; DownAircraft=HitAircraft; }
    int Released(double X,double Y) const
    {
        if(DownAircraft<0) return Nearest(X,Y);
        // Never transfer a held click to another collector if this one disappears.
        for(const auto& P:Visible)
            if(P.Id==DownAircraft && std::hypot(X-P.X,Y-P.Y)<24.) return P.Id;
        return -1;
    }
    bool Moved(double X,double Y)
    {
        if(Waiting && std::hypot(X-DownX,Y-DownY)>4.) { Waiting=false; LastTime=-1.; }
        return !Waiting;
    }
    bool DoubleClick(double X,double Y,double Time)
    {
        const bool Twice=LastTime>=0. && Time-LastTime<.4 && std::hypot(X-LastX,Y-LastY)<=5.;
        LastX=X; LastY=Y; LastTime=Twice?-1.:Time;
        return Twice;
    }
    static FBounds Card(float Width,float Height,bool Alert,bool Plane,int Commands)
    {
        const float Edge=std::clamp(Width*.0215f,14.f,40.f);
        const float Span=(Plane?560.f:510.f)+100.f*std::clamp(Commands,0,2);
        return {Edge,Height-(Alert?261.f:131.f)-82.f,std::min(Span,Width-2*Edge-574.f),82.f};
    }
};
