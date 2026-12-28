#include "CoralHUD.h"
#include "Palette.h"
#include "Kismet/KismetSystemLibrary.h"
#include "Misc/FileHelper.h"
#include "UnrealClient.h"
#include "Widgets/Input/SEditableTextBox.h"

// Isolated -WatchPlanningQA -WatchCellQA. No network, secrets or user saves.
void ACoralHUD::RunCellsQA()
{
    if(Elapsed<.45 || FScreenshotRequest::IsScreenshotRequested()) return;
    const auto Require=[&](bool OK,const TCHAR* Why) {
        if(!OK) {
            FFileHelper::SaveStringToFile(Why,*(Store/TEXT("Failure.txt")));
            UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false);
        }
        return OK;
    };
    MX=MY=-1; Click=false;
    const float X=W*.5f-540,Y=H*.5f-343;
    auto Hit=[this,X,Y](float A,float B) {
        MX=X+A;MY=Y+B;Click=true;
        DrawCellSettings();Click=false;MX=MY=-1;
    };
    switch(++PreviewStep) {
    case 1:
        DrawBrief();
        break;
    case 2:
        OpenCells();
        DrawCellSettings();
        break;
    case 3:
        Hit(292,177);
        if(!Require(Cells.Provider==1,TEXT("Provider selection")))return;
        EditCellField(true);
        if(!Require(Cells.Input.IsValid(),TEXT("Key editor")))return;
        Cells.Input->SetText(FText::FromString(TEXT("private-fixture-only")));
        CloseCellField(true);
        DrawCellSettings();
        if(!Require(!Cells.Key.IsEmpty(),TEXT("Key not accepted")))return;
        Hit(469,177);
        if(!Require(Cells.Key.IsEmpty() && Cells.Provider==2,TEXT("Provider isolation")))return;
        Hit(115,177);
        Cells.Key=TEXT("private-fixture-only");
        Hit(270,606);
        if(!Require(Cells.Online,TEXT("Connection activation")))return;
        break;
    case 4:
    {
        Cells.Settings=false;
        Heavy=FParse::Param(FCommandLine::Get(),TEXT("WatchHeavyCells"));
        ReviewSeed=Heavy?14:42;
        Start(false);
        if(!Require(Started && Game.seed==ReviewSeed && Cells.Online,TEXT("Watch creation")))return;
        Rate=0;
        if(!Require(Game.state["command"].b(),TEXT("Command mode inactive")))return;
        if(!Require(Game.action("order",{"MQ9-1","PIR-3","close",0}),TEXT("Player launch")))return;
        const auto Reply=[&]() {
            const auto Ticket=Cells.Ticket;
            FString Head,Body;
            Ticket["prompt"].str().Split(TEXT("\n"),&Head,&Body,ESearchCase::CaseSensitive,ESearchDir::FromEnd);
            const auto Input=wf::J::parse(Body);
            const auto Option=Input["options"][0];
            const bool Red=Ticket["field"].s()=="command";
            FString Answer;
            if(Red) {
                auto Decision=Option;
                if(!Cells.Red) for(const auto& Candidate:Input["options"].items()) {
                    if(Candidate["type"].s()=="REROUTE") { Decision=Candidate; break; }
                }
                const auto Plan=Decision["type"].s()=="REROUTE"?TEXT("maneuver"):TEXT("recon");
                Answer=FString::Printf(TEXT("{\"plan\":\"%s\",\"orders\":[\"%s\"]}"),Plan,*Decision["choice"].str());
            } else {
                Answer=wf::obj({{"ruling",Option["id"]},{"reason","The selected recipient is eligible under current exercise conditions."}}).dump();
            }
            FinishCell(true,Answer,TEXT(""));
        };
        const auto First=Game.request(wf::obj({{"op","agentNext"},{"t",0},{"high",0}}))["next"].n(-1);
        for(int I=0;I<110 && !Cells.Red;++I) {
            if(!PumpCells()) NextWatchEvent();
            if(Cells.Pending) Reply();
        }
        if(!Require(Cells.Red==1 && First>=0 && Game.now>=First && Cells.Fallback==0,TEXT("Manual next skipped a decision")))return;
        const FString Snap=Game.save();
        if(!Require(!Snap.Contains(Cells.Key) && Snap.Contains(TEXT("\"agents\"")) &&
            Game.begin(Slot,Game.seed,Heavy,Snap),TEXT("Save and reload")))return;
        Cells.Manual=false;
        Game.review(0);
        if(!Require(!PumpCells() && CellBoundary()>=Game.highWater,TEXT("Duplicate on rewind")))return;
        Game.review(Game.highWater);
        // Show an invalid reply and recover, then exercise a full-day jump.
        Cells.Cap=60;
        Advance(wf::Day);
        if(!Require(PumpCells() && Cells.Pending,TEXT("Missing fallback checkpoint")))return;
        FinishCell(true,TEXT("x"),TEXT(""));
        if(!Require(Cells.Fallback==1 && Cells.Online,TEXT("Invalid reply accepted")))return;
        for(int I=0;I<130 && Game.now<wf::Day;++I) {
            if(!PumpCells()) Advance(wf::Day);
            if(Cells.Pending) Reply();
        }
        const FString Closed=Game.save();
        if(!Require(Cells.Red>3 && Cells.White>0 && Cells.Fallback==1 && Game.now==wf::Day &&
            !Closed.Contains(Cells.Key) && Game.begin(Slot,Game.seed,Heavy,Closed) &&
            CellBoundary()<0 && !PumpCells(),TEXT("Full day replay")))return;
        const auto Report=wf::obj({{"red",Cells.Red},{"white",Cells.White},{"fallback",Cells.Fallback},
            {"seed",Game.seed},{"time",Game.now},{"provider","offline fixture"}}).dump();
        FFileHelper::SaveStringToFile(Report,*(Store/TEXT("Cells.json")),FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM);
        OpenCells();
        DrawCellSettings();
        break;
    }
    case 5:
        Cells.Settings=false;
        Page=Screen::End;
        OutTab=2;
        Fill(0,0,W,H,DeskInk::Navy);
        DrawEnd();
        if(!Require(RedOrders.Data["counts"]["red"].n()==Cells.Red &&
           RedOrders.Data["counts"]["white"].n()==Cells.White,TEXT("Review counts")))return;
        break;
    case 6:
    {
        OutTab=3;
        const auto Events=RedOrders.Replay["events"];
        int I=0;
        for(;I<Events.count();++I)
            if(Events[I]["detail"].str().Contains(TEXT("White Cell · model"))) break;
        if(!Require(I<Events.count(),TEXT("White ruling absent from timeline")))return;
        RedOrders.Event=I;
        Fill(0,0,W,H,DeskInk::Navy);
        DrawEnd();
        break;
    }
    default:
        DisconnectCells();
        if(!Require(Cells.Key.IsEmpty() && !Cells.Online,TEXT("Disconnect")))return;
        UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false);
        return;
    }
    FScreenshotRequest::RequestScreenshot(false);
}
