// -WatchFootprintQA -WatchAlignmentQA. The first frame reproduces the
// wide Yulin view. Add -WatchYulinOnly for a quick terrain comparison.
if(TransitionQA && FParse::Param(FCommandLine::Get(),TEXT("WatchFootprintQA")) &&
   FParse::Param(FCommandLine::Get(),TEXT("WatchAlignmentQA")))
{
    using Band=wf::Mode;
    struct FAlignmentCase {
        int Seed,Second;
        const char *Observer,*Target,*Key;
        double East,South,Span;
        bool Standoff;
        Band Lens;
    };
    static constexpr FAlignmentCase Views[]={
        {17,6313,"RQ170-1","PIR-3","SUBS",1300,-3900,12000,false,Band::EO},
        {17,6313,"RQ170-1","PIR-3","SUBS",1300,-3900,12000,false,Band::IR},
        {38,7380,"MQ9-3","PIR-1","DREDGE",70,-45,10240,false,Band::EO},
        {38,7380,"MQ9-3","PIR-1","DREDGE",70,-45,10240,false,Band::IR},
        {38,7380,"MQ9-3","PIR-1","DREDGE",70,-45,10240,false,Band::SAR},
        {38,7380,"MQ9-3","PIR-1","DREDGE",70,-45,10240,false,Band::EO},
        {38,5240,"MQ4C-1","PIR-1","DREDGE",70,-45,1250,false,Band::EO},
        {38,5240,"MQ4C-1","PIR-1","DREDGE",70,-45,1250,false,Band::ISAR},
        {38,5240,"MQ4C-1","PIR-1","DREDGE",70,-45,1250,false,Band::SAR},
        {38,5240,"MQ4C-1","PIR-1","DREDGE",70,-45,1250,false,Band::IR},
        {38,5400,"RQ4-1","PIR-1","DREDGE",70,-45,2400,true,Band::SAR},
        {38,15060,"RQ180-1","PIR-1","DREDGE",70,-45,2400,false,Band::SAR},
    };
    const int Index=PreviewStep-1;
    const int Total=FParse::Param(FCommandLine::Get(),TEXT("WatchYulinOnly"))?1:int(UE_ARRAY_COUNT(Views));
    MX=MY=-1;
    if(Index>=Total)
    {
        UE_LOG(LogTemp,Display,TEXT("Airborne alignment verified, %d live frames"),Total);
        UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false);
        return;
    }
    const auto& Row=Views[Index];
    const bool First=Index==0 || Row.Second!=Views[Index-1].Second;
    if(PreviewFrame==1)
    {
        if(First)
        {
            Game.observing=false; Landscape.Clear(); Scene=-1;
            ReviewSeed=Row.Seed; Heavy=true; Start(false); Rate=0;
            Asset=Game.collector(Row.Observer); Pir=Game.target(Row.Target);
            if(!Require(Started && Game.seed==Row.Seed && Game.now==0. && Asset>=0 && Pir>=0 &&
                Game.task(Asset,Pir,Row.Standoff),TEXT("task alignment observer"))) return;
            Advance(Row.Second); OpenSensor(Asset);
        }
        else
        {
            // Use the live sensor tab. No reset, re-aim or corrective zoom.
            const auto& Modes=Game.assets[Asset].modes;
            int Tab=0;
            while(Tab<int(Modes.size()) && Modes[Tab]!=Row.Lens) ++Tab;
            if(!Require(Tab<int(Modes.size()),TEXT("find sensor tab"))) return;
            MX=465+104*Tab; MY=60; Click=true;
        }
    }
    if(First && PreviewFrame==4)
    {
        Locked=false; Game.panX=Row.East; Game.panZ=Row.South; Game.fieldWidth=Row.Span;
        Zoom=float(Game.camera(Asset).data["extent"].n()/Row.Span);
        Game.refresh();
    }
    if(PreviewFrame==8) { NotifyUntil=0; ReceiptID.Reset(); }
    if(PreviewFrame==(First?36:20))
    {
        const auto C=Game.camera(Asset);
        if(!Require(C.live && C.canCapture && !Orbital && !Locked && C.mode==Row.Lens &&
            C.key==Row.Key && C.pir==Game.target(Row.Target) && FrameAge>=4 &&
            Game.now==Row.Second && Game.shots.empty() && Game.reports.empty(),
            TEXT("settled airborne sensor tab"))) return;
        if(!Require(FMath::Abs(C.span-Row.Span)<.01 && FMath::Abs(FocusX-Row.East)<.01 &&
            FMath::Abs(FocusZ-Row.South)<.01 && FMath::Abs(double(LookEl)-C.pitch)<.002 &&
            FMath::Abs(double(LookAz)-FMath::Fmod(C.azimuth+180.,360.))<.002 &&
            FMath::Abs(double(LookFOV)-C.fov)<.002,TEXT("registered airborne perspective"))) return;
        const auto Data=wf::obj({{"step",PreviewStep},{"seed",Row.Seed},{"t",Game.now},
            {"asset",Game.assets[Asset].uid},{"pir",Game.pirs[C.pir].id},{"key",C.key},
            {"mode",wf::name(C.mode)},{"width",C.span},{"east",FocusX},{"south",FocusZ},
            {"azimuth",C.azimuth},{"elevation",C.data["elevation"]},{"slant",C.data["slantKm"]},
            {"bearing",LookAz},{"pitch",LookEl},{"fov",LookFOV},{"raster",RasterFOV},
            {"range",SensorRange},{"gsd",C.gsd}}).dump();
        if(!Require(FFileHelper::SaveStringToFile(Data,*(Store/FString::Printf(TEXT("QA-%02d.json"),PreviewStep)),
            FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM),TEXT("save alignment calibration"))) return;
        FScreenshotRequest::RequestScreenshot(false);
        PreviewFrame=0;
    }
    return;
}
