// A second transition fixture branches at the J-20 prompt. Keep it in a
// fresh private run, so neither the scored watch nor Proceed is overwritten.
if(TransitionQA && FParse::Param(FCommandLine::Get(),TEXT("WatchRetaskQA")))
{
    const int Step=PreviewStep;
    if(PreviewFrame==1)
    {
        NotifyUntil=0;
        switch(Step)
        {
        case 1:
            Heavy=false; ReviewSeed=42; Start(false); Rate=0;
            if(!Require(Started && Game.seed==42,TEXT("private retask watch"))) return;
            Asset=Game.collector("MQ9-3"); Pir=Game.target("PIR-2");
            if(!Require(Asset>=0 && Pir>=0 && Game.task(Asset,Pir),TEXT("first task"))) return;
            // Leave the live view just before QRA-LS comes into range.
            // A 20 ms frame at 100x crosses the boundary on the plan page.
            Advance(15189.); OpenSensor(Asset);
            if(!Require(Game.observing && Game.camera(Asset).live && !Game.state["intercept"].object(),
                TEXT("before patrol"))) return;
            Page=Screen::Plan; Advance(15191.);
            if(!Require(!Game.observing && !Game.state["intercept"].object(),
                TEXT("no unseen challenge on exit"))) return;
            Advance(15210.); OpenSensor(Asset); break;
        case 2: Advance(15255.); break;
        case 3: MX=W*.5f+136; MY=H*.5f+70; Click=true; break;
        case 4: MX=W-86; MY=114; Click=true; break;
        case 5: Advance(15480.); SaveGame(); break;
        case 6:
            Game.observing=false; Start(true);
            Asset=Game.collector("MQ9-3"); Pir=Game.target("PIR-2");
            Rate=0; OpenSensor(Asset); break;
        default:
            UE_LOG(LogTemp,Display,TEXT("Retask verified, one recall and no loss on reload"));
            UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false); return;
        }
    }
    // Preview bypasses ordinary input dispatch. Use the same controller
    // edge and production handler on a paused and a running warning.
    if(Step<=2 && PreviewFrame==10)
        PlayerOwner->InputKey(FInputKeyEventArgs::CreateSimulated(EKeys::N,IE_Pressed,1.f));
    if(Step<=2 && PreviewFrame==11)
    {
        const int Speed=Step==1?0:1;
        Rate=Speed;
        const double At=Game.now;
        const FString Before=Game.save();
        const bool Received=PlayerOwner->WasInputKeyJustPressed(EKeys::N);
        const bool Skipped=HandleNextEventKey();
        PlayerOwner->InputKey(FInputKeyEventArgs::CreateSimulated(EKeys::N,IE_Released,0.f));
        if(!Require(Received && !Skipped && Rate==Speed && ResumeRate==1 && !Rewinding &&
            Game.now==At && Game.highWater==At && !Before.IsEmpty() && Game.save()==Before,
            TEXT("N cannot bypass a live response"))) return;
        Rate=0; NotifyUntil=0;
    }
    if(PreviewFrame==18)
    {
        if(!Require(Page==Screen::Feed && Game.shots.empty() && Game.reports.empty() &&
            Game.assets[Asset].phase!=wf::Phase::Lost && Game.assets[Asset].uid=="MQ9-3",TEXT("collector retained"))) return;
        const auto Call=Game.state["intercept"];
        if(Step<=2 && !Require(Call["asset"].s()=="MQ9-3" && Call["t"].n()==15210. &&
            !Call["choice"].has(),TEXT("pending warning"))) return;
        if(Step>=3 && !Require(!Call.object() && FeedMenu.Open()==(Step==3) &&
            (Step!=3 || FeedMenu.Withdrawing),TEXT("withdrawal menu"))) return;
        if(Step>=5 && !Require(Game.now==15480. && Game.assets[Asset].data["phase"].s()=="rtb" &&
            Game.assets[Asset].data["airborne"].b(),TEXT("RTB after expiry"))) return;
        FScreenshotRequest::RequestScreenshot(false);
        PreviewFrame=0;
    }
    return;
}
