#include "FeedAssignments.h"

// Private paused watch, ordinary controller inputs, no player files.
void ACoralHUD::RunFeedOrderCheck()
{
    MX=MY=-1;
    auto Require=[&](bool Success,const TCHAR* Why){
        if(!Success) {
            const FString Message=FString::Printf(TEXT("Feed order check failed at %d, %s"),PreviewStep,Why);
            UE_LOG(LogTemp,Error,TEXT("%s"),*Message);
            FFileHelper::SaveStringToFile(Message,*(Store/TEXT("Failure.txt")));
            UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false);
        }
        return Success;
    };
    if(PreviewStep==0 && (!InputReady || Elapsed<.75f)) return;
    if(FScreenshotRequest::IsScreenshotRequested()) return;
    if(++PreviewFrame==1) ++PreviewStep;
    const int N=PreviewStep;
    using K=EKeys;
    const FKey Mouse=K::LeftMouseButton;
    struct FPress { FKey Key; float X=-1,Y=-1; };
    const WatchAssignments::FBoard List(Game);
    const WatchAssignments::FLayout Layout(W,H,int(List.Rows.size()));
    const FPress TaskButton{Mouse,360,60}, RecallButton{Mouse,W-100,Layout.Y+77};
    const FPress Launch{Mouse,Layout.X+76,Layout.Routes+160};
    const FPress Steps[]={
        {K::Two},{Mouse,1395,332},{Mouse,1165,490}, // 1–3 hold, planner only
        {Mouse,1195,407},{Mouse,W-83,60},{K::Up},{K::Enter}, // 4–7 change paused speed
        TaskButton,{K::C},{K::Tab},{K::Escape},                      // 8–11 panel consumes shortcuts
        {K::Tab},{K::Down},{K::Enter},                               // 12–14 switch collector
        TaskButton,{Mouse,Layout.X+140,Layout.Center(1)},Launch,     // 15–17 select PIR-2b and task
        TaskButton,RecallButton,{K::Escape},                          // 18–20 stale cancellation
        TaskButton,Launch,TaskButton,RecallButton                     // 21–24 retask then recall
    };
    if(N>int(UE_ARRAY_COUNT(Steps))) {
        SaveGame();
        UE_LOG(LogTemp,Display,TEXT("Feed order check completed with 24 frames"));
        UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false);
        return;
    }
    if(PreviewFrame==1) {
        if(N==1) {
            Heavy=false; ReviewSeed=42; Start(false); Rate=0;
            if(!Require(Started && Game.seed==42 && Game.target("PIR-1")>=0 &&
                Game.collector("MQ9-1")==0 && Game.collector("MQ9-2")==1,TEXT("fixture roster"))) return;
            Pir=Game.target("PIR-1"); Asset=0; Page=Screen::Plan;
        }
        if(N==15) Advance(1.);
        if(N==18) Advance(60.);
        if(N==21) Advance(14500.);
        if(N==23) Advance(14580.);
    }
    const auto& Input=Steps[N-1];
    if(Input.Key.IsValid()) {
        if(PreviewFrame==1) PlayerOwner->InputKey(FInputKeyEventArgs::CreateSimulated(Input.Key,IE_Pressed,1.f));
        if(PreviewFrame==2) {
            if(!Require(PlayerOwner->WasInputKeyJustPressed(Input.Key),TEXT("controller press"))) return;
            if(N==19) Advance(300.); // become airborne after the cancel button was drawn
            if(Input.Key==Mouse) { MX=Input.X; MY=Input.Y; }
            PlayerOwner->InputKey(FInputKeyEventArgs::CreateSimulated(Input.Key,IE_Released,0.f));
        }
    }
    // MQ9-2 has acquired the moving half of PIR-2. The menu follows
    // that cue. Preview the next priority without stealing the lens.
    if(N==21 && PreviewFrame==5) {
        if(!Require(FeedMenu.Target=="PIR-2b" && Pir==Game.target("PIR-2b"),TEXT("contact cue before retask"))) return;
        PlayerOwner->InputKey(FInputKeyEventArgs::CreateSimulated(Mouse,IE_Pressed,1.f));
    }
    if(N==21 && PreviewFrame==6) {
        if(!Require(PlayerOwner->WasInputKeyJustPressed(Mouse),TEXT("next assignment press"))) return;
        MX=Layout.X+140; MY=Layout.Center(List.Find(Game.target("PIR-1")));
        PlayerOwner->InputKey(FInputKeyEventArgs::CreateSimulated(Mouse,IE_Released,0.f));
    }
    if(PreviewFrame<10) return;
    const bool OrdersOpen=(N>=8 && N<=10) || N==15 || N==16 || N==18 || N==19 || N==21 || N==23;
    const int Decisions=N<3?0:N<17?1:N<22?2:N<24?3:4;
    const double Time=N<15?0.:N<18?1.:N==18?60.:N<21?300.:N<23?14500.:14580.;
    if(!Require(Page==(N<4?Screen::Plan:Screen::Feed) && !Rate && ResumeRate==(N<7?1:2) &&
        Game.now==Time && Game.highWater==Time && Asset==(N<14?0:1) && Pir==Game.target(N<21?"PIR-1":"PIR-2b") &&
        Game.state["seq"].n()==Decisions && Game.shots.empty() && Game.reports.empty() && Pending<0 &&
        !Game.state["intercepts"].count() && !Game.holdDatum,TEXT("time, collector, cue or order"))) return;
    if((N==2 || N==3) && !Require(Board.Dialog==EBoardDialog::Plan &&
        (N==2?Board.View["routes"][0]["options"][0]["canHold"].b():Board.View["routes"][0]["options"][0]["same"].b()),
        TEXT("hold at datum then open sensor"))) return;
    if(!Require((FeedMenu.Panel==FFeedMenu::EPanel::Speed)==(N==5 || N==6) &&
        (FeedMenu.Panel==FFeedMenu::EPanel::Orders)==OrdersOpen &&
        CollectorCursor==(N==12?0:N==13?1:INDEX_NONE),TEXT("menu ownership"))) return;
    if(OrdersOpen && !Require(FeedMenu.Target==(N==16 || N==23?"PIR-2b":"PIR-1") &&
        FeedMenu.Options.count()>0,TEXT("selected forecast"))) return;
    if(N==21 && !Require(Game.assets[1].data["crew"]["state"].s()=="holding",TEXT("search contact"))) return;
    if(OrdersOpen) {
        if(!Require(List.OpenRequirements>=3 && Layout.X>W*.5f && Layout.Y>=20 &&
            Layout.Routes+192<=H-20 && Layout.Stride>=42,TEXT("board fits viewport"))) return;
        if(N<21 && !Require(List.Rows.size()==4 && List.Find(Game.target("PIR-2"))==0 &&
            List.Find(Game.target("PIR-2b"))==1 && List.Find(Game.target("PIR-1"))==2 &&
            List.Find(Game.target("PIR-3"))==3 && List.Rows[2].Aircraft.size()==1 &&
            List.Rows[2].Aircraft.front()==0,TEXT("priority order, split target and aircraft"))) return;
        if((N==18 || N==19) && !Require(List.Rows[1].Aircraft.size()==1 &&
            List.Rows[1].Aircraft.front()==1 && List.Rows[0].Aircraft.empty(),TEXT("part-specific task"))) return;
    }
    NotifyUntil=0;
    const auto Data=wf::obj({{"step",N},{"slot",FPaths::GetCleanFilename(Slot)},{"t",Time},
        {"cue",Game.pirs[Pir].id},{"speed",Rates[ResumeRate]},{"asset",Game.assets[Asset].uid},{"orders",Decisions},
        {"panel",OrdersOpen},{"offer",FeedMenu.Target},{"recall",FeedMenu.Recall},
        {"rows",int(List.Rows.size())},{"issued",List.Requirements},{"x",double(Layout.X)},{"y",double(Layout.Y)},
        {"stride",double(Layout.Stride)},{"route",double(Layout.Routes)}}).dump();
    if(!Require(FFileHelper::SaveStringToFile(Data,*(Store/FString::Printf(TEXT("QA-%02d.json"),N)),
        FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM),TEXT("metadata"))) return;
    FScreenshotRequest::RequestScreenshot(false);
    PreviewFrame=0;
}
