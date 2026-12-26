// Compare four actual shutter readbacks in one private, paused satellite
// pass. The first three change only the console zoom. The fourth moves
// the aim as a positive control for translation and measurement metadata.
if(TransitionQA && FParse::Param(FCommandLine::Get(),TEXT("WatchFootprintQA")))
{
    const int Step=PreviewStep;
    static constexpr float Scale[]={1.f,2.25f,.25f,2.25f};
    MX=MY=-1;
    if(Step>4)
    {
        if(Step==5 && PreviewFrame==1)
        {
            Game.observing=false; Start(true); Rate=0;
            if(!Require(Game.now==14785. && Game.shots.size()==4 && Game.reports.empty() &&
                Shot==3 && Picture,TEXT("delivery after reload"))) return;
            Page=Screen::Image; NotifyUntil=0;
        }
        if(PreviewFrame==4)
        {
            if(Step==6) { MX=W-896; MY=112; }  // Compare
            else { MX=Step==5?466:176; MY=H-142; }  // 1:1, Fit
            Click=true;
        }
        if(PreviewFrame==10)
        {
            if(!Require(Page==Screen::Image && Work.NativePixels==(Step<7) && Compare==(Step>=6) &&
                (Step<7?Glass>1.f:Glass==1.f) && Shot==3 && Picture && Game.shots.size()==4 &&
                Game.now==14785. && Game.reports.empty(),TEXT("pixel inspection"))) return;
            if(Step==7)
            {
                UE_LOG(LogTemp,Display,TEXT("Footprint verified, four delivered exposures and no reports"));
                UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false);
                return;
            }
            FScreenshotRequest::RequestScreenshot(false);
        }
        if(PreviewFrame==12) PreviewFrame=0;
        return;
    }
    if(PreviewFrame==1)
    {
        if(Step==1)
        {
            Heavy=false; ReviewSeed=42; Start(false); Rate=0;
            Asset=Game.collector("LEGION-6"); Pir=Game.target("PIR-3");
            if(!Require(Started && Game.seed==42 && Asset>=0 && Pir>=0,TEXT("private footprint watch"))) return;
            Advance(14785.); OpenSensor(Asset);
        }
        NotifyUntil=0; ReceiptID.Reset();
        ResetLens(); Zoom=Scale[Step-1];
        if(Step==4) { Locked=false; Game.panX=96.; Game.refresh(); }
    }
    // Only the first scene is newly constructed. Let the real-time sky
    // capture finish a full sliced update before using it as a reference.
    const int Sample=PreviewFrame-(Step==1?24:0);
    if(Sample==10)
    {
        const auto C=Game.camera(Asset);
        if(!Require(C.live && C.canCapture && C.mode==wf::Mode::EO && FrameAge>=4 &&
            Game.now==14785. && Game.shots.size()==size_t(Step-1),TEXT("ready exposure"))) return;
        FScreenshotRequest::RequestScreenshot(false);
    }
    if(Sample==12) { MX=W-178; MY=H-42; Click=true; }
    if(Sample==20)
    {
        const auto C=Game.camera(Asset);
        if(!Require(Game.now==14785. && Game.shots.size()==size_t(Step) && Game.shots.back().available &&
            Picture && Zoom==Scale[Step-1] && C.canCapture && Game.reports.empty(),TEXT("live zoom restored"))) return;
        const auto Data=wf::obj({{"step",Step},{"t",Game.now},{"zoom",Zoom},{"span",C.span},
            {"field",ExposureField},{"east",C.data["panX"]},{"south",C.data["panZ"]},
            {"elevation",C.data["elevation"]},{"pitch",LookEl},{"id",Game.shots.back().id}});
        if(!Require(FFileHelper::SaveStringToFile(Data.dump(),*(Store/FString::Printf(TEXT("QA-%02d.json"),Step)),
            FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM),TEXT("footprint metadata"))) return;
        SaveGame();
        PreviewFrame=0;
    }
    return;
}
