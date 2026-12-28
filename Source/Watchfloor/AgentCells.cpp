#include "CoralHUD.h"
#include "Palette.h"
#include "Simulation/CellClient.h"
#include "GameFramework/PlayerController.h"

using namespace DeskInk;

// Each session has one provider. Never serialize its settings or attach any
// HTTP work to a speculative simulation, preview, seek or save restoration.
void ACoralHUD::DisconnectCells()
{
    ++Cells.Generation;
    Cells.Online=Cells.Testing=false;
    if(!Cells.Key.IsEmpty()) {
        FMemory::Memzero(Cells.Key.GetCharArray().GetData(),Cells.Key.Len()*sizeof(TCHAR));
        Cells.Key.Empty();
    }
    Cells.Status=TEXT("Local Red and White active.");
}
void ACoralHUD::ResetCellWatch()
{
    ++Cells.Generation;
    Cells.Red=Cells.White=Cells.Fallback=Cells.Errors=0;
    Cells.Pending=Cells.Manual=false;
    Cells.Ticket=wf::J();
    Cells.Destination=-1;
    if(Cells.Online) Cells.Status=TEXT("Connected for this session.");
}
void ACoralHUD::CellCounts(const wf::J& Entry)
{
    const auto Counts=Entry["counts"];
    if(Counts.object()) {
        Cells.Red=int(Counts["red"].n()); Cells.White=int(Counts["white"].n());
        Cells.Fallback=int(Counts["fallback"].n());
    }
}
void ACoralHUD::OpenCells()
{
    Cells.Settings=true;
    SeedEdit=false;
    Click=false;
    if(Cells.Model.IsEmpty()) Cells.Model=wf::CellModel(Cells.Provider);
    if(Started) CellCounts(Game.request(wf::obj({{"op","agentNext"},{"t",Game.now},{"high",Game.highWater}})));
}
void ACoralHUD::TestCellLink()
{
    if(Cells.Testing || Cells.Online || Cells.Pending) return;
    if(Cells.Key.IsEmpty() || Cells.Model.IsEmpty()) {
        Cells.Status=TEXT("Enter a model and API key first.");
        return;
    }
    Cells.Testing=true;
    Cells.Status=TEXT("Testing connection…");
    const uint64 Epoch=++Cells.Generation;
    const TWeakObjectPtr<ACoralHUD> Weak(this);
    auto Complete=[Weak,Epoch](bool Ok,const FString& Value,const FString& Error){
        auto* HUD=Weak.Get();
        if(!HUD || HUD->Cells.Generation!=Epoch) return;
        auto& Link=HUD->Cells;
        Link.Testing=false;
        Link.Online=Ok && Value==TEXT("ready");
        Link.Errors=0;
        Link.Status=Link.Online ? TEXT("Connected for this session.") :
           Error.IsEmpty()?TEXT("Model did not return the connection check."):Error;
    };
    if(Cells.QA) { Complete(true,TEXT("ready"),TEXT("")); return; }
    wf::RequestCell(Cells.Provider,Cells.Model,Cells.Key,
        TEXT("Connection test. Return only this JSON object, without a code fence: {\"check\":\"ready\"}"),
        TEXT("check"),MoveTemp(Complete));
}

// Query against the current revision, including actions taken since the last
// tick. A quick jump must also stop before the first uncommitted decision.
double ACoralHUD::CellBoundary()
{
    if(!Cells.Online || !Started || Game.highWater>=wf::Day || Cells.AtLimit()) return -1;
    const auto Query=Game.request(wf::obj({{"op","agentNext"},{"t",Game.now},{"high",Game.highWater}}));
    if(!Query["ok"].b()) {
        DisconnectCells();
        Cells.Status=TEXT("Rules unavailable. Local agents active.");
        Say(Cells.Status);
        return -1;
    }
    CellCounts(Query);
    if(Cells.AtLimit()) return -1;
    if(Query["due"].b()) Cells.Ticket=Query;
    return Query["next"].n(-1);
}
void ACoralHUD::NextWatchEvent()
{
    const double Limit=CellBoundary();
    const double To=Game.nextEvent(Limit);
    Cells.Manual=Game.deferredCue;
    Advance(To);
}
void ACoralHUD::FinishCell(bool Success,const FString& Answer,const FString& Issue)
{
    if(!Cells.Pending) return;
    ++Cells.Generation;
    Cells.Pending=false;
    const auto Ticket=Cells.Ticket;
    Cells.Ticket=wf::J();
    const bool Red=Ticket["role"].s()=="red";
    auto Request=wf::obj({{"op","agentCommit"},{"id",Ticket["id"]},
        {"t",Game.now},{"high",Game.highWater},{"fallback",!Success}});
    if(Success) {
        const auto Field=Ticket["field"].str();
        if(Field==TEXT("command") || Field==TEXT("ruling"))
            Request.set(TEXT("decision"),wf::J::parse(Answer));
        else Request.set(Field,Answer);
    }
    const auto Result=Game.request(Request);
    if(!Result["ok"].b()) {
        // Ignore stale responses. Do not retry a paid request automatically.
        DisconnectCells();
        Cells.Status=TEXT("Watch changed. Local agents active.");
        Say(Cells.Status);
        return;
    }
    if(Result["source"].s()=="model") {
        if(Red) ++Cells.Red; else ++Cells.White;
        Cells.Errors=0;
    } else {
        ++Cells.Fallback;
        if(++Cells.Errors>=2) {
            DisconnectCells();
            Cells.Status=TEXT("Repeated failures. Local agents active.");
        } else Cells.Status=Issue.IsEmpty()?TEXT("Invalid reply. Local fallback used."):Issue+TEXT(" Local fallback used.");
        Say(Cells.Status);
    }
    Game.cellUpdate();
    if(!Red && Ticket["field"].s()=="ruling") {
        for(const auto& R:Game.reports) {
            if(R.data["t"].n(-1)==Game.now && R.data["adjudication"].object())
                Say(R.data["adjudication"]["label"].str());
        }
    }
    FeedMenu.At=-1;
    SaveGame();
    if(Cells.AtLimit()) {
        Cells.Status=TEXT("Watch limit reached. Local agents active.");
        Say(Cells.Status);
    }
}
bool ACoralHUD::PumpCells()
{
    if(Cells.Pending) {
        const bool Skip=PlayerOwner->WasInputKeyJustPressed(EKeys::Escape);
        if(Skip || FPlatformTime::Seconds()-Cells.StartedAt>19.) {
            FinishCell(false,TEXT(""),Skip?TEXT("Request skipped."):TEXT("Request timed out."));
            if(Skip) {Cells.Manual=false; Cells.Destination=-1; Rate=0;}
        }
        return true;
    }
    if(!Started || Mission.Active || Starting || Pending>=0 ||
       Page==Screen::Brief || Page==Screen::Shelf || Page==Screen::Menu ||
       Page==Screen::Airfields || Page==Screen::End) return false;
    // A live-feed refresh at a cell boundary can open an intercept. Discard
    // the rest of the jump, even when the request failed or hit the cap.
    if((Cells.Manual || Cells.Destination>=0) && AwaitingIntercept()) {
        Cells.Manual=false;
        Cells.Destination=-1;
    }
    if(Cells.Online && Game.now==Game.highWater && CellBoundary()==Game.now && Cells.Ticket.object()) {
        const auto Ticket=Cells.Ticket;
        Cells.Pending=true;
        Cells.StartedAt=FPlatformTime::Seconds();
        const uint64 Epoch=++Cells.Generation;
        if(Cells.QA) return true; // isolated controller suite supplies its own replies
        const TWeakObjectPtr<ACoralHUD> Weak(this);
        wf::RequestCell(Cells.Provider,Cells.Model,Cells.Key,Ticket["prompt"].str(),
            Ticket["field"].str(),
            [Weak,Epoch](bool Ok,const FString& Value,const FString& Error){
                if(auto* HUD=Weak.Get();HUD && HUD->Cells.Generation==Epoch)
                    HUD->FinishCell(Ok,Value,Error);
            });
        return true;
    }
    if(Cells.Manual) { NextWatchEvent(); return true; }
    if(Cells.Destination>Game.now) {
        const double Target=Cells.Destination;
        Cells.Destination=-1;
        Advance(Target);
        return true;
    }
    return false;
}
