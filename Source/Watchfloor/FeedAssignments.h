#pragma once

#include <algorithm>
#include <cmath>
#include <vector>

// One selectable row per aim point. A two-part requirement has one
// priority and deadline but its aircraft and orders can be different.
namespace WatchAssignments
{
struct FLayout
{
    float X,Y,Width,Height,Stride,Rows,Details,Routes;
    static float PanelWidth(float W) { return std::clamp(W*.46f,684.f,780.f); }
    FLayout(float W,float H,int Count)
    {
        // The native HUD guarantees at least 1440 x 900 design units. Heavy
        // can show eight PIRs plus a moving part each for SORTIE and BARRIER.
        constexpr float Header=130,Footer=302;
        Width=PanelWidth(W);
        Stride=std::min(66.f,std::floor((H-40-Header-Footer)/std::max(1,Count)));
        Height=Header+Count*Stride+Footer;
        X=W-16-Width;
        Y=std::min(86.f,(H-Height)*.5f);
        Rows=Y+Header;
        Details=Rows+Count*Stride;
        Routes=Details+94;
    }
    float Center(int I) const { return Rows+(I+.5f)*Stride; }
};

struct FRow
{
    int Target;
    std::vector<int> Aircraft;
    int Pending=0,Held=0,Next=-1,Last=-1;
    explicit FRow(int I):Target(I) {}
};

struct FBoard
{
    std::vector<FRow> Rows;
    int Requirements=0,OpenRequirements=0,OpenTargets=0;
    int Find(int Target) const
    {
        for(int I=0;I<int(Rows.size());++I) if(Rows[I].Target==Target) return I;
        return -1;
    }
    // Pure projection of the latest issued state. No simulation calls
    // or observation side effects while hovering or comparing targets.
    template<class T> explicit FBoard(const T& Game)
    {
        for(int I=0;I<int(Game.pirs.size());++I) {
            const auto& P=Game.pirs[I];
            if(P.issued>Game.now) continue;
            Rows.emplace_back(I);
            if(Game.open(I)) ++OpenTargets;
            if(P.parent.empty()) {
                ++Requirements;
                if(Game.open(I)) ++OpenRequirements;
            }
        }
        std::stable_sort(Rows.begin(),Rows.end(),[&](const FRow& A,const FRow& B){
            const bool Open=Game.open(A.Target);
            if(Open!=Game.open(B.Target)) return Open;
            const auto& P=Game.pirs[A.Target]; const auto& Q=Game.pirs[B.Target];
            return P.priority==Q.priority ? P.deadline<Q.deadline : P.priority<Q.priority;
        });
        for(int I=0;I<int(Game.assets.size());++I) {
            const auto& A=Game.assets[I];
            // An aircraft's accepted order can supersede its physical
            // position before the next minute tick. A satellite's .pir
            // is only a predicted pass and is never a booked collection.
            if(A.field<0) continue;
            const auto Order=A.data["assignment"];
            if(!Order["pir"].has() || Order["stage"].s()=="recall") continue;
            const int Row=Find(Game.target(Order["pir"].s()));
            if(Row>=0) Rows[Row].Aircraft.push_back(I);
        }
        for(int I=0;I<int(Game.shots.size());++I) {
            const auto& Shot=Game.shots[I];
            if(Game.assets[Shot.asset].field>=0 || Shot.time>Game.now || Shot.data["bumped"].b()) continue;
            const int Row=Find(Shot.pir);
            if(Row<0) continue;
            auto& R=Rows[Row];
            if(Shot.available) {
                ++R.Held;
                if(R.Last<0 || Shot.time>=Game.shots[R.Last].time) R.Last=I;
            } else if(Shot.data["availableAt"].n()>Game.now) {
                ++R.Pending;
                if(R.Next<0 || Shot.data["availableAt"].n()<Game.shots[R.Next].data["availableAt"].n()) R.Next=I;
            }
        }
    }
};
}
