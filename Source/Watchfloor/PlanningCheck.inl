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

    const float X=W-576.f, Footer=H-132, FeedButton=H-43;
    const auto PriorityY=[&](const char* ID) {
        return 150.f+(Game.target(ID)+.5f)*FMath::Min(54.f,365.f/int(Game.pirs.size()));
    };
    const auto SpacecraftY=[&](const char* ID){return 275.f+(Game.collector(ID)-7)*40.f;};
    using K=EKeys;
    struct FPlanInput { FKey Key; float X=-1,Y=-1; };
    const FKey Mouse=K::LeftMouseButton;
    const FPlanInput Steps[]={
        {Mouse,W-220,PriorityY("PIR-2")},{Mouse,W-360,Footer},       // 01–02 select and plan
        {Mouse,X+140,Footer},{Mouse,W-130,FeedButton},{K::Escape},       // 03–05 launch and retry from feed
        {Mouse,X+140,Footer},{K::F5},{K::F9},{Mouse,X+140,Footer},  // 06–09 retry, save, restore and retry
        {K::Invalid},{Mouse,W-220,PriorityY("PIR-2")},{K::Two},    // 10–12 queue tick, independent orbit watch
        {Mouse,X+413,195},{Mouse,X+95,SpacecraftY("UMBRA-07")},    // 13–14 satellites and late delivery
        {K::Invalid},{Mouse,X+75,Footer},{K::One},                 // 15–17 known outage, blocked click
        {Mouse,W-220,PriorityY("PIR-3")},{K::Two},                 // 18–19 no remaining pass
        {Mouse,X+95,SpacecraftY("PNEO-4")},                        // 20 optical commercial
        {Mouse,X+533,H-304},{Mouse,X+431,H-304},                   // 21–22 next and previous pass
        {Mouse,X+75,Footer},{K::Escape},{Mouse,X+230,Footer},      // 23–25 first access, then best remaining look
        {K::C},{K::Three},{K::Two},                               // 26–28 commercial order and delivery gate
        {Mouse,X+95,SpacecraftY("LEGION-6")},{Mouse,X+428,Footer}, // 29–30 national, open before pass
        {K::C},{K::Invalid},{Mouse,W-135,FeedButton},{K::Escape},      // 31–34 idle shutter, approach, Pass in
        {Mouse,X+230,Footer},{Mouse,W-135,FeedButton},{K::F5},         // 35–37 best look, mouse shutter and save
        {K::Escape},{K::Invalid},{Mouse,X+230,Footer},{K::I},      // 38–41 post-peak click and idle ground track
        {K::F9},{K::Three},{K::Left},{K::Invalid},                 // 42–45 reload, delayed image releases
        {Mouse,X+75,Footer},{Mouse,777,H-45}                       // 46–47 historical click and return to live
    };
    static_assert(UE_ARRAY_COUNT(Steps)==47);
    const auto& Input=Steps[N-1];
    if(Input.Key.IsValid())
    {
        if(PreviewFrame==1) PlayerOwner->InputKey(FInputKeyEventArgs::CreateSimulated(Input.Key,IE_Pressed,1.f));
        if(PreviewFrame==2)
        {
            if(!Require(PlayerOwner->WasInputKeyJustPressed(Input.Key),TEXT("controller press"))) return;
            if(Input.Key==Mouse) { MX=Input.X; MY=Input.Y; }
            PlayerOwner->InputKey(FInputKeyEventArgs::CreateSimulated(Input.Key,IE_Released,0.f));
        }
    }
    // Sample the order and receipt promptly, even on a slow 4K render.
    if(PreviewFrame<(N==26 || N==36?8:Page==Screen::Feed?19:9)) return;
    if((N==26 || N==36) && !Require(!ReceiptID.IsEmpty() && Elapsed-ReceiptStart<3.2f &&
        (Picture!=nullptr)==(N==36),TEXT("saved frame or private order confirmation"))) return;
    NotifyUntil=0;
    const bool Feed=N==3 || N==4 || N==23 || N==25 || N==26 || (N>=30 && N<=33) ||
        (N>=35 && N<=37) || N==40 || N==41;
    const bool Desk=N==1 || N==11 || N==17 || N==18 || N==42;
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
    const auto C=Game.camera(Asset);
    const bool Idle=N==30 || N==31 || N==41;
    if(Feed && !Require(C.live && FrameAge>=4 && C.canCapture==(N>=23 && !Idle && N!=32) &&
        (!Idle || (C.key=="GROUND_TRACK" && C.pir<0 && C.data["orbitalPreview"]["phase"].s()=="idle")) &&
        (N!=32 || C.data["orbitalPreview"]["phase"].s()=="approach"),TEXT("feed or shutter"))) return;
    if(Exposures && !Require(Game.shots[0].time==10720. && Game.shots[0].available==(Game.now>=32320.) &&
        (Exposures<2 || (Game.shots[1].time==14785. && Game.shots[1].available)),TEXT("image availability"))) return;
    if(Image && !Require(Shot==(N==43?1:0) && (Picture!=nullptr)==(N==43 || N==45),TEXT("visible evidence"))) return;
    const auto Data=wf::obj({{"step",N},{"slot",FPaths::GetCleanFilename(Slot)},{"t",Game.now},{"high",Game.highWater},
        {"asset",A.uid},{"pir",Game.pirs[Pir].id},{"assignment",Task},{"window",Window},{"windows",Windows.count()},
        {"feed",Feed},{"capture",Feed && C.canCapture},{"scene",C.key},{"phase",C.data["orbitalPreview"]["phase"]},
        {"shots",Exposures},{"score",Game.score()},{"image",Image && Picture!=nullptr},{"seq",Game.state["seq"]}}).dump();
    if(!Require(FFileHelper::SaveStringToFile(Data,*(Store/FString::Printf(TEXT("QA-%02d.json"),N)),
        FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM),TEXT("step metadata"))) return;
    FScreenshotRequest::RequestScreenshot(false);
    PreviewFrame=0;
}
