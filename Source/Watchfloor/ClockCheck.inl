// Private map run using the real watch and the normal planner. Match the
// reference captures, then compare the same planet with and without weather.
if(TransitionQA && FParse::Param(FCommandLine::Get(),TEXT("WatchClockQA")))
{
    // TickInput samples the physical cursor again on every draw. Keep
    // hover out of each passive comparison frame, including the capture.
    MX=MY=-1;
    const int Step=PreviewStep;
    constexpr double At[]={0,0,0,0,0,0,
        0,14400,28800,32400,34200,34230,34260,34320,36000,39600,57600,75600,78300,79200,82800,
        34230,34230,34230,34230,34320,36120,36120,34320,34320,
        0,7200,14400,21600,28800,36000,43200,50400,57600,64800,72000,79200,86340};
    if(Step>int(UE_ARRAY_COUNT(At)))
    {
        SaveGame();
        UE_LOG(LogTemp,Display,TEXT("Chart clock verified with 43 frames"));
        UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false);
        return;
    }
    if(PreviewFrame==1)
    {
        NotifyUntil=0;
        if(Step==1)
        {
            Heavy=false; ReviewSeed=42; Start(false);
            if(!Require(Started && Game.seed==42,TEXT("private chart watch"))) return;
        }
        Rate=0;
        if(Step==2) PanelClosed=false;
        if(Step==3) { Page=Screen::Plan; PanelClosed=false; }
        if(Step==4) OpenBoard(EBoardDialog::Requirement,Game.target("PIR-3"));
        if(Step==5) OpenBoard(EBoardDialog::Plan,Game.target("PIR-3"));
        if(Step==6) { OpenBoard(EBoardDialog::Closed); Page=Screen::Plan; PanelClosed=false; MapPreset(1); }
        if(Step>=7)
        {
            const double Time=At[Step-1];
            if(Time<=Game.highWater) ReviewTime(Time);
            else Advance(Time);
            if(Step==7)
            {
                Page=Screen::Desk; PanelClosed=true;
                Chart.Hidden=true;
                Chart.Labels=Chart.Orbits=Chart.Coverage=Chart.Trails=Chart.Space=Chart.Denial=false;
            }
            if(Step==24) MapPreset(0);
            if(Step==31) MapPreset(1);
            Chart.Weather=Step>=25;
            if(Step==26 || Step==27) Rate=5;
        }
    }
    if(PreviewFrame>=15)
    {
        if(!Require(Game.now==At[Step-1] && Game.shots.empty() && Game.reports.empty() &&
            !Game.state["seq"].n(),TEXT("clock or decisions changed"))) return;
        const auto State=wf::obj({{"step",Step},{"t",Game.now},{"weather",Chart.Weather},
            {"view",Chart.View},{"rate",Rate},{"layers",!Chart.Hidden}}).dump();
        if(!Require(FFileHelper::SaveStringToFile(State,*(Store/FString::Printf(TEXT("QA-%02d.json"),Step)),
            FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM),TEXT("clock record"))) return;
        FScreenshotRequest::RequestScreenshot(false);
        PreviewFrame=0;
    }
    return;
}
