// Editor only, -WatchSmokeQA. Isolated watch. In each pair suppress only
// the final smoke draw, retaining the same observation and its CCD effects.
void ACoralHUD::RunSmokeCheck()
{
    Click=false;
    if(Pending>=0 || FScreenshotRequest::IsScreenshotRequested()) return;
    if(++PreviewFrame==1) ++PreviewStep;
    const auto Require=[&](bool Good,const TCHAR* Reason)
    {
        if(!Good)
        {
            const FString Detail=FString::Printf(TEXT("Smoke check failed at %d, %s. %s"),
                PreviewStep,Reason,UTF8_TO_TCHAR(Game.message.c_str()));
            UE_LOG(LogTemp,Error,TEXT("%s"),*Detail);
            FFileHelper::SaveStringToFile(Detail,*(Store/TEXT("Failure.txt")));
            UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false);
        }
        return Good;
    };
    if(PreviewFrame==1)
    {
        SmokeIntervals.Reset();
        if(PreviewStep==1)
        {
            ReviewSeed=38; Heavy=true; Start(false); Rate=0;
            if(!Require(Started && CanLoad && Game.seed==38 && Game.heavy && Game.now==0 &&
                Game.shots.empty() && Game.reports.empty(),TEXT("fresh Heavy 38"))) return;
            Asset=Game.collector("MQ9-1"); Pir=Game.target("PIR-1");
            if(!Require(Asset>=0 && Pir>=0 && Game.task(Asset,Pir),TEXT("close order"))) return;
            Advance(23770);
            OpenSensor(Asset);
        }
        else if(PreviewStep==3 || PreviewStep==5)
        {
            const auto Wanted=PreviewStep==3?wf::Mode::IR:wf::Mode::SAR;
            for(int32 N=0;N<3 && Game.camera(Asset).mode!=Wanted;++N)
                if(!Require(Game.cycleMode(Asset),TEXT("switch sensor"))) return;
            if(!Require(Game.camera(Asset).mode==Wanted,TEXT("selected channel"))) return;
        }
        Clean=true; NotifyUntil=0;
    }
    // The initial site load centres the lens. Let the player zoom path
    // choose the 1,700 metre field after this reset and before timing.
    if(PreviewFrame==3) Zoom=2400.f/1700.f;
    // Repeat a real, frozen lens read so each timed frame also exercises
    // the geometry update. The sim clock stays paused for both partners.
    Game.refreshView();
    if(PreviewStep==5)
    {
        if(PreviewFrame<4) return;
        const auto Radar=Game.camera(Asset);
        if(!Require(Radar.live && Radar.mode==wf::Mode::SAR && !Radar.data["smoke"].has() &&
            !Radar.data["ccd"].b() && Game.now==23770 && Game.shots.empty() && Game.reports.empty(),
            TEXT("radar clear and zero exposures"))) return;
        SaveGame();
        if(!Require(CanLoad,TEXT("save isolated watch"))) return;
        UE_LOG(LogTemp,Display,TEXT("Smoke check completed with 4 frames, radar clear and zero exposures"));
        UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false);
        return;
    }
    if(PreviewFrame<9) return;
    const double Stamp=FPlatformTime::Seconds();
    if(PreviewFrame>9) SmokeIntervals.Add(1000.*(Stamp-SmokeStamp));
    SmokeStamp=Stamp;
    if(PreviewFrame<18) return;
    const auto C=Game.camera(Asset);
    const auto Band=PreviewStep<=2?wf::Mode::EO:wf::Mode::IR;
    if(!Require(C.live && C.canCapture && C.mode==Band && C.pir==Pir && C.key=="DREDGE" &&
        C.data["smoke"].count()==3 && C.data["ccd"].b() && !C.freeLook && !C.orbitalPreview &&
        FMath::Abs(C.span-1700.)<.1 && FrameAge>=5 && Game.now==23770 && Page==Screen::Feed &&
        Clean && SmokeIntervals.Num()==9 && C.cloud<.01 && Game.shots.empty() && Game.reports.empty(),
        TEXT("settled view"))) return;

    TArray<wf::J> Samples;
    for(double Duration:SmokeIntervals) Samples.Emplace(Duration);
    const auto Record=wf::obj({{"step",PreviewStep},{"t",Game.now},{"mode",wf::name(Band)},
        {"slot",FPaths::GetCleanFilename(Slot)},{"seed",Game.seed},{"asset",Game.assets[Asset].uid},
        {"pir",Game.pirs[Pir].id},{"visible",PreviewStep%2==0},{"site",C.key},{"field",C.span},
        {"azimuth",C.azimuth},{"elevation",-C.pitch},{"panX",C.data["panX"]},{"panZ",C.data["panZ"]},
        {"screens",C.data["smoke"]},{"intervalMs",wf::array(Samples)}}).dump();
    if(!Require(FFileHelper::SaveStringToFile(Record,*(Store/FString::Printf(TEXT("QA-%02d.json"),PreviewStep)),
        FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM),TEXT("write view and timings"))) return;
    FScreenshotRequest::RequestScreenshot(false);
    PreviewFrame=0;
}
