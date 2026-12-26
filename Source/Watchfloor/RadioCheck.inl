// A fixed player-time clock and a private watch. No audio output or user settings.
void ACoralHUD::RunRadioCheck()
{
    Click=false;
    MX=MY=-1;
    if(FScreenshotRequest::IsScreenshotRequested()) return;
    if(++PreviewFrame==1) ++PreviewStep;
    const int N=PreviewStep;
    const auto Require=[&](bool Good,const TCHAR* Detail) {
        if(!Good)
        {
            const FString Why=FString::Printf(TEXT("Radio check failed at %d, %s"),N,Detail);
            UE_LOG(LogTemp,Error,TEXT("%s"),*Why);
            FFileHelper::SaveStringToFile(Why,*(Store/TEXT("Failure.txt")));
            UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false);
        }
        return Good;
    };
    if(!Require(RadioEnabled && !RadioLevel && !RadioFault && !RadioOutput.IsValid() &&
        Pending<0 && Game.shots.empty() && Game.reports.empty(),TEXT("silent check or evidence"))) return;
    if(N>9)
    {
        SaveGame();
        if(!Require(CanLoad && Game.seed==42 && RadioChecked==3,TEXT("save or clip count"))) return;
        UE_LOG(LogTemp,Display,TEXT("Radio check completed with 9 frames and 3 silent PCM queues"));
        UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false);
        return;
    }
    const double Time=N<=3?0.:N==4?21.:270.;
    if(PreviewFrame==1)
    {
        if(N==1)
        {
            Heavy=false; ReviewSeed=42; Start(false);
            if(!Require(Started && CanLoad && Game.seed==42 && Game.now==0,TEXT("fresh watch"))) return;
            Asset=Game.collector("MQ9-1"); Pir=Game.target("PIR-1");
            if(!Require(Asset>=0 && Pir>=0,TEXT("holding observer"))) return;
            OpenSensor(Asset);
        }
        NotifyUntil=0;
        Rate=N==2?0:N==5?UE_ARRAY_COUNT(Rates)-1:1;
        if(N==4 || N==5) Advance(Time);
        if(N==7) { ReturnTo=Screen::Feed; Page=Screen::Menu; }
        if(N==8 || N==9)
        {
            // Toggle the actual captions button twice. The test never unmutes.
            MX=W/2+129; MY=H/2-238+396; Click=true;
        }
    }
    if(PreviewFrame<(N==1?16:5)) return;
    const int Expected=N<=3?1:N<=5?2:3;
    const TCHAR* Phrase=N==1?TEXT("Monitor tower"):N==4?TEXT("cleared for takeoff"):
        N==6?TEXT("cleared to land"):TEXT("");
    const bool Caption=N==1 || N==4 || N==6;
    if(!Require(Game.now==Time && Game.highWater==Time && Page==(N<=6?Screen::Feed:Screen::Menu) &&
        RadioChecked==Expected && RadioCaptions==(N!=8) &&
        (Caption?RadioSubtitle.Contains(Phrase) && RadioUntil>0:RadioSubtitle.IsEmpty() && RadioUntil==0),
        TEXT("schedule, pause, seek or menu"))) return;
    const auto Row=wf::obj({{"step",N},{"slot",FPaths::GetCleanFilename(Slot)},{"t",Time},{"speed",Rates[Rate]},
        {"volume",RadioLevel},{"captions",RadioCaptions},{"queued",RadioChecked},
        {"bytes",RadioCheckedBytes},{"line",RadioSubtitle}}).dump();
    if(!Require(FFileHelper::SaveStringToFile(Row,*(Store/FString::Printf(TEXT("QA-%02d.json"),N)),
        FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM),TEXT("metadata"))) return;
    FScreenshotRequest::RequestScreenshot(false);
    PreviewFrame=0;
}
