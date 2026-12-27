// These are the game's Earth preset and ordinary theatre camera with eleven
// wheel steps. The normal fog, lights and temporal cache run unmodified.
// At each camera return to the same night after inspecting daylight.
if(TransitionQA && FParse::Param(FCommandLine::Get(),TEXT("WatchNightQA")))
{
    // TickInput samples the physical cursor again on every draw. Keep
    // hover out of each passive comparison frame, including the capture.
    MX=MY=-1;
    struct FNightView { const char* Name; double Lat,Lon,Night,Day; };
    static constexpr FNightView Views[]={
        {"Earth",18.,115.,57600.,14400.},
        {"Hainan",19.2,109.72,57600.,14400.},
        {"Manila",14.6,120.98,57600.,14400.},
        {"Chicago",41.88,-87.63,21600.,64800.}
    };
    const int SiteIndex=(PreviewStep-1)/3,PhaseIndex=(PreviewStep-1)%3;
    if(SiteIndex>=int(UE_ARRAY_COUNT(Views))) {
        SaveGame();
        UE_LOG(LogTemp,Display,TEXT("Night lights verified with 12 frames"));
        UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false);
        return;
    }
    const auto& Aim=Views[SiteIndex];
    const double When=PhaseIndex==1?Aim.Day:Aim.Night;
    if(PreviewFrame==1) {
        NotifyUntil=0;
        if(PreviewStep==1) {
            Heavy=false; ReviewSeed=42; Start(false);
            if(!Require(Started && Game.seed==42,TEXT("private night watch"))) return;
            Page=Screen::Desk; PanelClosed=true; Chart.Hidden=true;
            Chart.Labels=Chart.Orbits=Chart.Coverage=Chart.Trails=Chart.Space=Chart.Denial=Chart.Weather=false;
        }
        Rate=0;
        if(When<=Game.highWater) ReviewTime(When);
        else Advance(When);
        if(PhaseIndex==0) {
            MapPreset(SiteIndex?0:1);
            if(SiteIndex) {
                Globe.Latitude=Aim.Lat; Globe.Longitude=Aim.Lon;
                for(int I=0;I<11;++I) MapZoom*=1.18f;
            }
        }
    }
    if(PreviewFrame>=12) {
        if(!Require(Game.now==When && !Game.state["seq"].n() && Game.shots.empty() && Game.reports.empty()
            && Chart.Hidden && !Chart.Weather && Page==Screen::Desk && !Rate,TEXT("night view or decision changed"))) return;
        const auto State=wf::obj({{"step",PreviewStep},{"area",Aim.Name},{"t",Game.now},{"view",Chart.View},
            {"rate",Rate},{"weather",Chart.Weather},{"layers",!Chart.Hidden},{"epoch",Game.rules.epoch},
            {"lat",Globe.Latitude},{"lon",Globe.Longitude},{"zoom",MapZoom},{"range",Globe.Range},
            {"pitch",Globe.Pitch},{"heading",Globe.Heading},{"whole",Globe.Whole},
            {"fallback",FParse::Param(FCommandLine::Get(),TEXT("WatchLightsFallback"))}}).dump();
        if(!Require(FFileHelper::SaveStringToFile(State,*(Store/FString::Printf(TEXT("QA-%02d.json"),PreviewStep)),
            FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM),TEXT("night metadata"))) return;
        FScreenshotRequest::RequestScreenshot(false);
        PreviewFrame=0;
    }
    return;
}
