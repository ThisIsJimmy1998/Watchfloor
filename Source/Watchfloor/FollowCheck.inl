// Private state, real chart controls and the normal watch clock. Freeze the
// watch between samples so screenshot I/O cannot change the next interval.
void ACoralHUD::RunFollowCheck()
{
    MX=MY=-1;
    const auto Check=[&](bool Good,const TCHAR* Reason)
    {
        if(!Good)
        {
            const auto Why=FString::Printf(TEXT("Follow test failed at %d, %s"),PreviewStep,Reason);
            UE_LOG(LogTemp,Error,TEXT("%s"),*Why);
            FFileHelper::SaveStringToFile(Why,*(Store/TEXT("Failure.txt")));
            UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false);
        }
        return Good;
    };
    if(FScreenshotRequest::IsScreenshotRequested()) return;
    if(++PreviewFrame==1) ++PreviewStep;
    const int N=PreviewStep;
    const int LastFollow=FParse::Param(FCommandLine::Get(),TEXT("WatchFastFollowQA"))?24:16;
    if(N>LastFollow)
    {
        Rate=0;
        SaveGame();
        UE_LOG(LogTemp,Display,TEXT("Follow check completed with %d frames and no orders or exposures"),LastFollow);
        UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false);
        return;
    }
    if(PreviewFrame==1)
    {
        FollowSince=FPlatformTime::Seconds();
        if(N==1)
        {
            Heavy=false; ReviewSeed=42; Start(false);
            if(!Check(Started && CanLoad && Game.seed==42,TEXT("private exercise"))) return;
            Advance(14760.);
            Asset=Game.collector("LEGION-6"); Pir=Game.target("PIR-3");
            if(!Check(Asset>=0 && Pir>=0,TEXT("satellite and requirement"))) return;
            Orbital=true; Page=Screen::Plan; PanelClosed=true; Rate=1;
        }
        if(N==8) Rate=0;
        if(N==10) Rate=1;
        if((N>=2 && N<=5) || N==7 || (N>=11 && N<=14)) TickWatchClock(.045f);
        if(N==16) TickWatchClock(.21f);
        // Optional matched sweep across four between-read offsets at 10x.
        if(N==17) Rate=2;
        if(N>=17 && N<=20) TickWatchClock(.0045f);
        if(N>21) Rate=N-19; // 50x, 100x, 1000x
        // Force the independent exact projection at the same watch time.
        if(N==6 || N==10 || N==15 || N==21) Game.advance(0.);
        NotifyUntil=0.;
    }
    // Check each consecutive draw before the next fast tick. Waiting
    // for the screenshot would hide a one-frame lag in the follow camera.
    if(N>21 && PreviewFrame<=5)
    {
        if(PreviewFrame>1 && !Check(Chart.Pick.Selected==Asset && Chart.Following==Asset &&
            Chart.OrbitPins.IsValidIndex(Asset) && (Chart.OrbitPins[Asset]-Globe.Origin).Size()<.002,
            TEXT("centred during fast playback"))) return;
        if(PreviewFrame<=4) TickWatchClock(.02f);
    }
    const auto Press=[&](int At,float X,float Y)
    {
        if(PreviewFrame==At) PlayerOwner->InputKey(FInputKeyEventArgs::CreateSimulated(EKeys::LeftMouseButton,IE_Pressed,1.f));
        // Keep the cursor over the pin through the actual key release.
        // Leaving the map between press and release cancels selection.
        if(PreviewFrame>At && PreviewFrame<=At+2) { MX=X; MY=Y; }
        if(PreviewFrame!=At+1) return true;
        const bool Seen=PlayerOwner->WasInputKeyJustPressed(EKeys::LeftMouseButton);
        PlayerOwner->InputKey(FInputKeyEventArgs::CreateSimulated(EKeys::LeftMouseButton,IE_Released,0.f));
        return Check(Seen && Click,TEXT("controller click"));
    };
    if(N==1 && !Press(2,FMath::Clamp(W*.0215f,14.f,40.f)+31,H*.48f+87)) return;
    if(N==10 && (!Press(1,W*.5f,H*.5f) || !Press(3,W*.5f,H*.5f))) return;
    if(PreviewFrame<14 || FPlatformTime::Seconds()-FollowSince<.32) return;
    if(!Check(Started && Page==Screen::Plan && Chart.View==3 && Chart.Coverage && Chart.Weather &&
              !Chart.Hidden && !Chart.Snapshot && Chart.Following==Asset && Chart.OrbitPins.IsValidIndex(Asset) &&
              Pending<0 && Game.shots.empty() && Game.reports.empty() && !Game.state["intercepts"].count(),
              TEXT("live chart and no decisions"))) return;
    const bool Motion=(N>=2 && N<=5) || N==7 || (N>=11 && N<=14) || (N>=17 && N<=20);
    const auto Pin=Chart.OrbitPins[Asset];
    if(!Check(Motion==FollowDraw,TEXT("between-read projection"))) return;
    if(!Check((Pin-Globe.Origin).Size()<.002,TEXT("followed pin centred"))) return;
    if(!Check(Chart.Pick.Nearest(Pin.X,Pin.Y)==Asset,TEXT("hit test on followed pin"))) return;
    if(!Check(N<10 || Chart.Pick.Selected==Asset,TEXT("controller track selection"))) return;
    if(!Check(FMath::Abs(Globe.Pitch-(N>=10?.43:.78))<.0001,TEXT("follow pitch after double click"))) return;
    const auto Row=wf::obj({{"step",N},{"t",Game.now},{"high",Game.highWater},{"asOf",Game.state["t"].n()},
        {"rate",Rate},{"score",Game.score()},{"id",Game.assets[Asset].uid},{"asset",Asset},
        {"lat",Globe.Latitude},{"lon",Globe.Longitude},{"aim",Globe.LookHeight},{"range",Globe.Range},
        {"pitch",Globe.Pitch},{"heading",Globe.Heading},{"px",Pin.X},{"py",Pin.Y},{"motion",FollowDraw},
        {"selected",Chart.Pick.Selected},{"slot",FPaths::GetCleanFilename(Slot)}}).dump();
    if(!Check(FFileHelper::SaveStringToFile(Row,*(Store/FString::Printf(TEXT("QA-%02d.json"),N)),
        FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM),TEXT("metadata"))) return;
    FScreenshotRequest::RequestScreenshot(false);
    PreviewFrame=0;
}
