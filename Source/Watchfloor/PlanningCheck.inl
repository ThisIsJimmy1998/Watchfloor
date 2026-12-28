#include "Widgets/Input/SMultiLineEditableTextBox.h"
#include "Widgets/Input/SEditableTextBox.h"

// An opt-in controller and shutter check in two private seed-42 watches.
// Drive the normal HUD. Only watch setup, clock positioning and assertions
// call the simulation directly. No screen capture enters a player directory.
void ACoralHUD::RunPlanningCheck()
{
    MX=MY=-1;
    const auto Require=[&](bool Good,const TCHAR* Reason)
    {
        if(!Good)
        {
            const FString Why=FString::Printf(TEXT("Planning check failed at %d, %s"),PreviewStep,Reason);
            UE_LOG(LogTemp,Error,TEXT("%s"),*Why);
            FFileHelper::SaveStringToFile(Why,*(Store/TEXT("Failure.txt")));
            UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false);
        }
        return Good;
    };
    // The first viewport draw can precede player input initialization.
    // Allow the engine to finish its startup focus reset before the first press.
    if(PreviewStep==0 && (!InputReady || Elapsed<.75f)) return;
    if(FScreenshotRequest::IsScreenshotRequested()) return;
    if(++PreviewFrame==1) ++PreviewStep;
    const int N=PreviewStep;
    if(MissionQA)
    {
#include "MissionCheck.inl"
        return;
    }
    if(FParse::Param(FCommandLine::Get(),TEXT("WatchOutbriefQA")))
    {
#include "OutbriefCheck.inl"
        return;
    }
    if(FParse::Param(FCommandLine::Get(),TEXT("WatchStartQA")))
    {
#include "StartCheck.inl"
        return;
    }
    if(FParse::Param(FCommandLine::Get(),TEXT("WatchRedOrdersQA")))
    {
#include "RedOrdersCheck.inl"
        return;
    }
    if(FParse::Param(FCommandLine::Get(),TEXT("WatchReviewKeysQA")))
    {
#include "ReviewKeysCheck.inl"
        return;
    }
    if(FParse::Param(FCommandLine::Get(),TEXT("WatchOrderBoundaryQA")))
    {
#include "OrderBoundaryCheck.inl"
        return;
    }
    if(FParse::Param(FCommandLine::Get(),TEXT("WatchOperationsLinksQA")))
    {
#include "OperationsLinksCheck.inl"
        return;
    }
    if(FParse::Param(FCommandLine::Get(),TEXT("WatchOrderStatusQA")))
    {
#include "OrderStatusCheck.inl"
        return;
    }
    if(FParse::Param(FCommandLine::Get(),TEXT("WatchLibraryAlertQA")))
    {
#include "LibraryAlertCheck.inl"
        return;
    }
    if(FParse::Param(FCommandLine::Get(),TEXT("WatchAlertQA")))
    {
#include "AlertCheck.inl"
        return;
    }
    if(FParse::Param(FCommandLine::Get(),TEXT("WatchLibraryQA")))
    {
#include "LibraryCheck.inl"
        return;
    }
    if(PreviewFrame==3 && (N==8 || N==42 || N==47) &&
        !Require(Rate==1 && !Rewinding,TEXT("forward playback"))) return;
    Rate=0;
    if(N>47)
    {
        const FString Final=Slot;
        SaveGame(); Start(true);
        if(!Require(Started && CanLoad && Slot==Final && Game.now==32320. && Game.highWater==Game.now &&
            Rate==1 && Game.shots.size()==2 && Game.shots[0].available && Game.shots[1].available &&
            Picture && Game.reports.empty() && Game.state["intercepts"].count()==0,TEXT("final playback"))) return;
        Rate=0;
        // Exercise two independent task drafts against this exact seed. The
        // temporary simulation only reads the final watch's Exercise.json.
        wf::Sim Dispatch;
        Dispatch.rules.worldID=Game.rules.worldID;
        if(!Require(Dispatch.begin(Slot,42,false,{},true),TEXT("dispatch replay"))) return;
        const int FirstPlane=Dispatch.collector("MQ9-1"), NextPlane=Dispatch.collector("MQ9-2");
        const int Bashi=Dispatch.target("PIR-1"), Yulin=Dispatch.target("PIR-2b");
        if(!Require(FirstPlane>=0 && NextPlane>=0 && Bashi>=0 && Yulin>=0,TEXT("dispatch roster"))) return;
        Dispatch.select(Bashi,FirstPlane,true);
        Dispatch.holdDatum=true;
        Dispatch.select(Bashi,NextPlane,true);
        if(!Require(!Dispatch.holdDatum,TEXT("new aircraft resets search"))) return;
        Dispatch.holdDatum=true;
        Dispatch.select(Yulin,NextPlane,true);
        if(!Require(!Dispatch.holdDatum,TEXT("new requirement resets search"))) return;
        Dispatch.holdDatum=true;
        Dispatch.select(Yulin,NextPlane,false);
        if(!Require(!Dispatch.holdDatum,TEXT("leaving planner resets search"))) return;
        Dispatch.select(Bashi,FirstPlane,true);
        Dispatch.holdDatum=true;
        Dispatch.select(Bashi,FirstPlane,true);
        if(!Require(Dispatch.holdDatum && Dispatch.task(FirstPlane,Bashi) &&
            !Dispatch.holdDatum,TEXT("hold applies to one order"))) return;
        Dispatch.advance(1.);
        Dispatch.select(Yulin,NextPlane,true);
        if(!Require(Dispatch.task(NextPlane,Yulin),TEXT("regular search order"))) return;
        const auto Orders=wf::J::parse(Dispatch.save())["record"]["orders"];
        if(!Require(Orders.count()==2 && Orders[0]["search"].has() && !Orders[0]["search"].b() &&
            !Orders[1]["search"].has(),TEXT("per-order search flag"))) return;
        Dispatch.advance(14499.);
        if(!Require(Dispatch.now==14500. && Dispatch.assets[NextPlane].data["crew"]["state"].s()=="holding",
            TEXT("MQ9-2 crew found the moving contact"))) return;
        UE_LOG(LogTemp,Display,TEXT("Planning check completed with 47 frames, one aircraft order and two orbital exposures"));
        UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false);
        return;
    }
    if(PreviewFrame==1)
    {
        if(N==1 || N==11)
        {
            if(N==11) SaveGame();
            Game.observing=false; Heavy=false; ReviewSeed=42; PlannedPass.Reset();
            Start(false); Rate=0;
            if(!Require(Started && CanLoad && Game.seed==42 && Game.now==0 && Game.shots.empty(),TEXT("new watch"))) return;
            if(N==1) Advance(239.5);
        }
        // The visible launch actions should already be disabled. A stale
        // request sent after reload must fail before it consumes an order ID.
        if(N==9 && !Require(!Game.task(Asset,Pir) && Game.message=="Already tasked.",TEXT("stale order"))) return;
        if(N==10) Advance(240.);
        if(N==15) Advance(2400.);
        if(N==30) Advance(14624.508);
        if(N==32) { Advance(14624.509); Game.refreshView(); }
        if(N==39) Advance(14884.);
        if(N==41) Advance(15135.132);
        if(N==44) Advance(32319.99);
        if(N==45) { Advance(32320.); Game.refresh(); }
        if(N==46) { Page=Screen::Plan; ReviewTime(14785.); }
    }
    if(!Require(Started && Game.target("PIR-3")>=0 && Game.target("PIR-2")>=0 &&
        Game.collector("LEGION-6")>=7 && Game.collector("UMBRA-07")>=7 && Game.collector("PNEO-4")>=7,
        TEXT("fixture roster"))) return;

    // Sequence physical button/key presses. At most one per controller poll.
    // Four ticks per press leave a layout pass after opening, scrolling and
    // expanding a row. The original 47 captured checkpoints stay unchanged.
    using K=EKeys;
    struct FPlanInput { FKey Key; float X=-1,Y=-1; };
    TArray<FPlanInput> Inputs;
    const FKey Mouse=K::LeftMouseButton;
    const auto Press=[&](FKey Key) { Inputs.Add(FPlanInput{Key}); };
    const auto Point=[&](float CX,float CY) { Inputs.Add(FPlanInput{Mouse,CX,CY}); };
    const auto AtPress=[&]() { return PreviewFrame==4*Inputs.Num()+2; };
    const auto Collect=[&](const char* ID) {
        // The first four PIR chips fit on one line. PIR-4 is issued
        // before the PNEO exposure and shifts PIR-3 to the next line.
        if(FCStringAnsi::Strcmp(ID,"PIR-2")==0) Point(1264,332);
        else if(Game.now>=10594.) Point(1264,369);
        else Point(1464,332);
    };
    const auto Jump=[&]() {
        Point(540,276+Board.View["available"].count()*45);
    };
    const auto RowTop=[&](const char* ID,int Ordinal) {
        const auto Rows=Board.View["passes"];
        int Before=0,Origin=-1,Current=-1;
        for(int I=0;I<Rows.count();++I) {
            if(Rows[I]["id"].str()==PlannedPass) Current=I;
            if(Rows[I]["asset"].s()==ID && Before++==Ordinal) Origin=I;
        }
        // The table is anchored 12 px above the bottom of the modal
        // scroller. An expanded row owns a 49 px strip of real buttons.
        if(Origin<0) return -1000.f;
        return 830.f-12.f-Rows.count()*59-(Current>=0?49:0)+(AtPress()?FMath::Max(0.f,Board.DialogLimit-Board.DialogScroll):Board.DialogLimit-Board.DialogScroll)+
            Origin*59+(Current>=0 && Current<Origin?49:0);
    };
    const auto SelectPass=[&](const char* ID,int Ordinal=0) {
        const float Y=RowTop(ID,Ordinal);
        if(AtPress() && !Require(Y>=186 && Y<829,TEXT("forecast visible for click"))) return;
        Point(419,FMath::Min(817.f,Y+19));
    };
    const auto WindowButton=[&](const char* ID,float CX){ Point(CX,RowTop(ID,0)+80); };
    switch(N) {
    case 1: Point(1080,741); Point(1345,407); break;
    case 11:
        // Use the actual dock and worksheet back control before returning
        // to the original comparison watch. Browsing files no report.
        Point(1506,743); Point(1050,416); Point(W-296,38); Press(K::Escape);
        Press(K::One); Point(1345,407);
        if(PreviewFrame==4 && !Require(Board.Dialog==EBoardDialog::Reports &&
            Board.View["reports"].count()==3 && Board.View["reports"][0]["id"].s()=="PIR-2",
            TEXT("report chooser groups the two Yulin targets"))) return;
        if(PreviewFrame==8 && !Require(Page==Screen::Report && Board.FromReports && Pir==Game.target("PIR-2"),
            TEXT("report chooser opens the selected requirement"))) return;
        if(PreviewFrame==12 && !Require(Page==Screen::Desk && Board.Dialog==EBoardDialog::Reports,
            TEXT("worksheet returns to the chooser"))) return;
        if(PreviewFrame==16 && !Require(Page==Screen::Desk && Board.Dialog==EBoardDialog::Closed &&
            PanelClosed && Game.state["seq"].n()==0 && Game.reports.empty(),TEXT("dismiss without filing"))) return;
        break;
    case 2: case 12: {
        const float Extra=Board.View["subject"]["issue"].str().IsEmpty()?0:32;
        Point(1050,741+Extra); break;
    }
    case 3: Point(1160,455); Point(1195,407); break;
    case 4: case 36: Point(W*.5f-40,H-72); break;
    case 33: Point(W-156,H-132); break; // Pass in 60 s, above Imagery
    case 5: Press(K::Escape); break;
    case 6: case 9: Press(K::Two); Collect("PIR-2"); Point(1125,407); break;
    case 7: case 37: Press(K::F5); break;
    case 8: case 42: Press(K::F9); break;
    case 13: case 19: Jump(); break;
    case 14: SelectPass("UMBRA-07"); break;
    case 16: WindowButton("UMBRA-07",427); break;
    case 17: Press(K::Escape); Press(K::One); break;
    case 18: case 46: Press(K::Two); Collect("PIR-3"); break;
    case 20: case 22: SelectPass("PNEO-4"); break;
    case 21: SelectPass("PNEO-4",1); break;
    case 23: WindowButton("PNEO-4",427); break;
    case 24: Press(K::Escape); Collect("PIR-3"); Jump(); SelectPass("PNEO-4"); break;
    case 25: WindowButton("PNEO-4",554); break;
    case 26: case 31: Press(K::C); break;
    case 27: case 43: Press(K::Three); break;
    case 28: Press(K::Two); break;
    case 34: case 38: Press(K::Escape); [[fallthrough]];
    case 29: Collect("PIR-3"); Jump(); SelectPass("LEGION-6"); break;
    case 30: WindowButton("LEGION-6",1182); break;
    case 35: case 40: WindowButton("LEGION-6",554); break;
    case 41: Press(K::I); break;
    case 44: Press(K::Left); break;
    case 47: Point(430,525); break;
    default: break;
    }
    const int InputIndex=(PreviewFrame-1)/4;
    if(Inputs.IsValidIndex(InputIndex))
    {
        const auto& Input=Inputs[InputIndex];
        if(PreviewFrame%4==1) PlayerOwner->InputKey(FInputKeyEventArgs::CreateSimulated(Input.Key,IE_Pressed,1.f));
        if(PreviewFrame%4==2)
        {
            if(!Require(PlayerOwner->WasInputKeyJustPressed(Input.Key),TEXT("controller press"))) return;
            if(Input.Key==Mouse) { MX=Input.X; MY=Input.Y; }
            PlayerOwner->InputKey(FInputKeyEventArgs::CreateSimulated(Input.Key,IE_Released,0.f));
        }
    }
    const int Settle=4*FMath::Max(0,Inputs.Num()-1);
    // Sample the order and receipt promptly, even on a slow 4K render.
    if(PreviewFrame<Settle+(N==26 || N==36?8:Page==Screen::Feed?19:9)) return;
    if((N==26 || N==36) && !Require(!ReceiptID.IsEmpty() && Elapsed-ReceiptStart<3.2f &&
        (Picture!=nullptr)==(N==36),TEXT("saved frame or private order confirmation"))) return;
    NotifyUntil=0;
    const bool Feed=N==3 || N==4 || N==23 || N==25 || N==26 || (N>=30 && N<=33) ||
        (N>=35 && N<=37) || N==40 || N==41;
    const bool Desk=N==1 || N==11 || N==17 || N==42;
    const bool Image=N==27 || (N>=43 && N<=45);
    const double Expected=N<10?239.5:N==10?240.:N<15?0.:N<23?2400.:N<25?10594.565:
        N<30?10720.:N<32?14624.508:N==32?14624.509:N<35?14684.509:N<39?14785.:
        N<41?14884.:N==41?15135.132:N<44?14785.:N==44?32319.99:N==46?14785.:32320.;
    const int Exposures=N<26?0:N<36?1:2;
    if(!Require(Page==(Feed?Screen::Feed:Image?Screen::Image:Desk?Screen::Desk:Screen::Plan) &&
        FMath::Abs(Game.now-Expected)<.000001 && Game.highWater==(N==46?32320.:Game.now) &&
        Pending<0 && int(Game.shots.size())==Exposures && Game.reports.empty() && !Game.state["intercepts"].count(),
        TEXT("screen, clock or exposures"))) return;
    if(!Require(Pir==Game.target(N<=17?"PIR-2":"PIR-3"),TEXT("requirement selection"))) return;
    const auto& A=Game.assets[Asset];
    const auto Task=A.data["assignment"];
    if(N<=10 && !Require(A.uid=="MQ9-1" && Game.state["seq"].n()==(N<3?0.:1.) &&
        (N<3?!Task.has():Task["stage"].s()==(N<10?"pending":"queued")),TEXT("single accepted order"))) return;
    const auto Windows=Game.plan["windows"][A.uid.c_str()];
    wf::J Window;
    if(Page==Screen::Plan && Orbital)
        for(const auto& Item:Windows.items()) if(Item["id"].str()==PlannedPass) Window=Item;
    if(N>=14 && N<=16 && !Require(A.uid=="UMBRA-07" && Window["deliveryLate"].b() &&
        Window["status"]["down"].b()==(N>14) && Window["best"].has()==(N==14),TEXT("late or jammed opportunity"))) return;
    if(N==19 && !Require(A.uid=="UMBRA-07" && Windows.count()==0,TEXT("empty schedule"))) return;
    if(N>=20 && N<=22 && !Require(A.uid=="PNEO-4" && Windows.count()==2 &&
        Window["id"].s()==Windows[N==21?1:0]["id"].s() && Window["deliveryLate"].b()==(N==21),
        TEXT("pass selector"))) return;
    if((N==29 || N==34 || N==38 || N==39) && !Require(A.uid=="LEGION-6" && Window.object() &&
        Window["best"].n()==(N==39?14884.:14785.) && (N==39?Window["gsd"].n()>.7:Window["gsd"].n()<.41),
        TEXT("remaining geometry"))) return;
    if((N==1 || N==11) && !Require(Board.Dialog==EBoardDialog::Requirement &&
        Board.View["subject"]["mate"].s()=="PIR-2b",TEXT("grouped requirement"))) return;
    if((N==2 || N==6 || N==9 || N==10 || N==12) && !Require(Board.Dialog==EBoardDialog::Plan &&
        Board.View["routes"][0]["options"][0]["same"].b()==(N==6 || N==9 || N==10),TEXT("task availability"))) return;
    if(N==46 && !Require(Board.Dialog==EBoardDialog::Plan && Game.now<Game.highWater,TEXT("replay guard"))) return;
    const auto C=Game.camera(Asset);
    const bool Idle=N==30 || N==31 || N==41;
    if(Feed && !Require(C.live && FrameAge>=4 && C.canCapture==(N>=23 && !Idle && N!=32) &&
        (!Idle || (C.key=="GROUND_TRACK" && C.pir<0 && C.data["orbitalPreview"]["phase"].s()=="idle")) &&
        (N!=32 || C.data["orbitalPreview"]["phase"].s()=="approach"),TEXT("feed or shutter"))) return;
    if(Exposures && !Require(Game.shots[0].time==10720. && Game.shots[0].available==(Game.now>=32320.) &&
        (Exposures<2 || (Game.shots[1].time==14785. && Game.shots[1].available)),TEXT("image availability"))) return;
    if(Image && !Require(Shot==(N==43?1:0) && (Picture!=nullptr)==(N==43 || N==45),TEXT("visible evidence"))) return;
    const bool Table=(N>=13 && N<=16) || (N>=19 && N<=22) || N==24 || N==29 || N==34 || N==38 || N==39;
    const float TopRow=Table?RowTop(Board.View["passes"][0]["asset"].s().c_str(),0):0.f;
    const int Count=Table?Board.View["passes"].count():0;
    if(Table && !Require(Board.Dialog==EBoardDialog::Plan && Count==8 && TopRow>=186 && TopRow<380,
        TEXT("eight displayed access windows"))) return;
    const float SelectedRow=Table && Window.object()?RowTop(A.uid.c_str(),N==21?1:0):0.f;
    const auto Data=wf::obj({{"step",N},{"table",Count},{"topRow",TopRow},{"selectedRow",SelectedRow},{"slot",FPaths::GetCleanFilename(Slot)},{"t",Game.now},{"high",Game.highWater},
        {"asset",A.uid},{"pir",Game.pirs[Pir].id},{"assignment",Task},{"window",Window},{"windows",Windows.count()},
        {"feed",Feed},{"capture",Feed && C.canCapture},{"scene",C.key},{"phase",C.data["orbitalPreview"]["phase"]},
        {"shots",Exposures},{"score",Game.score()},{"image",Image && Picture!=nullptr},{"seq",Game.state["seq"]}}).dump();
    if(!Require(FFileHelper::SaveStringToFile(Data,*(Store/FString::Printf(TEXT("QA-%02d.json"),N)),
        FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM),TEXT("step metadata"))) return;
    FScreenshotRequest::RequestScreenshot(false);
    PreviewFrame=0;
}
