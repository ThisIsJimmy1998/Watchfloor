// Only -WatchBlueQA enters this suite. It uses a fresh QA store, three
// setup decisions and the real field optics for every read-only pair.
void ACoralHUD::RunBlueCheck()
{
    Click=false;
    if(FScreenshotRequest::IsScreenshotRequested()) return;
    if(++PreviewFrame==1) ++PreviewStep;
    const auto Require=[&](bool Good,const TCHAR* What)
    {
        if(!Good)
        {
            const FString Detail=FString::Printf(TEXT("Blue test failed at %d, %s. %s"),
                PreviewStep,What,UTF8_TO_TCHAR(Game.message.c_str()));
            UE_LOG(LogTemp,Error,TEXT("%s"),*Detail);
            FFileHelper::SaveStringToFile(Detail,*(Store/TEXT("Failure.txt")));
            UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false);
        }
        return Good;
    };
    struct FBlueLook { int32 At; const char *Observer,*ID,*Phase; double Span; };
    static constexpr FBlueLook Views[]={
        {    0,"MQ9-1","MQ9-2","hold",20.},
        {    0,"MQ9-2","RQ170-1","hold",11.6},
        {   70,"MQ9-1","MQ9-2","taxi",20.},
        {  109,"MQ9-1","MQ9-2","roll",20.},
        {  132,"MQ9-1","MQ9-2","roll",20.},
        {  138,"MQ9-1","MQ9-2","climb",20.},
        {  173,"MQ9-1","MQ9-2","climb",20.},
        {  200,"MQ9-1","MQ9-2","climb",20.},
        {12692,"RQ180-1","MQ4C-1","rollout",39.9},
        {12860,"RQ180-1","MQ4C-1","taxi-in",39.9},
        {13320,"RQ180-1","RQ4-1","taxi-in",39.9},
        {13510,"MQ4C-1","RQ180-1","hold",40.}
    };
    if(!Require(Pending<0 && Game.shots.empty() && Game.reports.empty(),TEXT("unplanned shutter"))) return;
    const bool HeatCheck=FParse::Param(FCommandLine::Get(),TEXT("WatchBlueThermalQA"));
    if(PreviewStep>(HeatCheck?10:2*int32(UE_ARRAY_COUNT(Views))))
    {
        SaveGame();
        if(HeatCheck) { UE_LOG(LogTemp,Display,TEXT("Blue thermal check completed with 10 frames and zero exposures")); }
        else { UE_LOG(LogTemp,Display,TEXT("Blue check completed with 24 frames and zero exposures")); }
        UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false);
        return;
    }
    // Four thermal pairs. Return to EO at the same instant as the
    // last roll view to check that both thermal components disappear.
    const bool OpticalReturn=HeatCheck && PreviewStep>8;
    const auto& View=Views[OpticalReturn?3:(PreviewStep-1)/2];
    const auto Desired=OpticalReturn?wf::Mode::EO:wf::Mode::IR;
    const bool Control=PreviewStep%2==0;
    if(PreviewFrame==1)
    {
        if(PreviewStep==1)
        {
            Heavy=false; ReviewSeed=42; Start(false); Rate=0;
            if(!Require(Started && CanLoad && Game.seed==42 && Game.now==0.,TEXT("new standard watch"))) return;
            Game.observing=false;
            if(!Require(Game.task(Game.collector("MQ9-2"),Game.target("PIR-2")) &&
                Game.recall(Game.collector("MQ4C-1")) && Game.recall(Game.collector("RQ4-1")),
                TEXT("one departure and two recoveries"))) return;
            if(!Require(FFileHelper::SaveStringToFile(Game.save(),*(Store/TEXT("Before.txt")),
                FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM),TEXT("store starting decisions"))) return;
        }
        NotifyUntil=0;
        BlueHidden=Control?Utf(View.ID):FString();
        if(!Control)
        {
            Game.observing=false;
            Advance(View.At);
            Pir=Game.target("PIR-2");
            Asset=Game.collector(View.Observer);
            if(!Require(Pir>=0 && Asset>=0,TEXT("select observer"))) return;
            OpenSensor(Asset);
            if(HeatCheck && Game.camera(Asset).mode!=Desired &&
               !Require(Game.cycleMode(Asset),TEXT("alternate navigation channel"))) return;
            Clean=true;
        }
    }
    if(PreviewFrame<5) return;
    const auto C=Game.camera(Asset);
    if(!Require(C.live && C.field>=0 && !C.canCapture && Game.now==View.At && Rate==0 &&
        Clean && Page==Screen::Feed && Game.assets[Asset].uid==View.Observer &&
        !Game.state["intercept"].object(),TEXT("unchanged navigation view"))) return;
    if(HeatCheck && !Require(C.mode==Desired,TEXT("navigation channel did not switch"))) return;
    // The first EO read switches channel and centres on the aircraft at
    // frame five. Start both EO histories after this move. Two equal
    // 48-frame intervals then align the AA jitter and lighting sequences.
    if(OpticalReturn && PreviewFrame==7 && PlayerOwner->PlayerCameraManager)
        PlayerOwner->PlayerCameraManager->SetGameCameraCutThisFrame();
    if(HeatCheck && PreviewFrame!=5)
    {
        // Match the two subpixel samples in each pair. IR reads the
        // jittered material buffers directly. Allow extra history to
        // settle when returning to the EO camera after IR.
        if(PreviewFrame<(OpticalReturn?48:32)) return;
        const int32 Phase=WatchSamplePhase(Canvas->SceneView);
        if(!Require(Phase>=0 && PreviewFrame<=176,TEXT("sensor sample phase did not repeat"))) return;
        if(!Control) BlueThermalPhase=Phase;
        if(Phase!=BlueThermalPhase) return;
        UE_LOG(LogTemp,Display,TEXT("Blue heat test %d frame %d AA sample %d"),PreviewStep,PreviewFrame,Phase);
    }
    else if(PreviewFrame!=5 && PreviewFrame!=22) return;
    wf::J Target,Model;
    TSet<FString> Names;
    for(const auto& Row:C.data["blue"].items())
    {
        const FString Id=Row["id"].str();
        if(!Require(!Names.Contains(Id) && Row["id"].s()!=View.Observer,TEXT("duplicate aircraft in sight"))) return;
        Names.Add(Id);
        if(Row["id"].s()==View.ID) Target=Row;
    }
    for(const auto& Entry:BlueModels)
    {
        const double Seconds=FMath::Fmod(Game.now+(C.field==2?10.:8.)*3600.,86400.);
        if(!Require(Entry["copy"].b(),TEXT("parked rotor copy or cross-stage material leak"))) return;
        if(!Require(Entry["bound"].b() && FMath::Abs(Entry["clock"].n()-Seconds)<.01 &&
            FMath::Abs(Entry["weather"].n()-C.data["fieldWeather"].n(.16))<.0021,
            TEXT("aircraft stage material, weather and clock"))) return;
        if(!Require(Names.Remove(Entry["id"].str())==1 && Entry["id"].s()!=View.Observer &&
            Entry["hidden"].b()==(!HeatCheck && Control && Entry["id"].s()==View.ID),TEXT("unexpected mesh or visibility"))) return;
        if(Entry["id"].s()==View.ID) Model=Entry;
    }
    if(!Require(Names.Num()==0 && Target["phase"].s()==View.Phase && Model.object(),
        TEXT("missing companion or phase"))) return;
    if(HeatCheck && !Require(Model["core"].b()==(!OpticalReturn && !Control) &&
        Model["plume"].b()==(!OpticalReturn && !Control),TEXT("unexpected engine heat"))) return;
    const FVector P(Model["x"].n(),Model["y"].n(),Model["z"].n());
    if(PreviewFrame==5)
    {
        if(!Control)
        {
            const FVector Offset=P-Camera->GetActorLocation()*.01;
            const FRotator Aim=Offset.Rotation();
            Locked=false;
            Pan=float(FMath::UnwindDegrees(Aim.Yaw-C.yaw));
            Tilt=float(FMath::Clamp(Aim.Pitch-C.pitch,-89.-C.pitch,36.-C.pitch));
            Zoom=float(FMath::Clamp(.61*Offset.Size()/View.Span,.75,16.));
        }
        return;
    }
    const FVector Local=Camera->GetActorTransform().InverseTransformPosition(P*100.);
    if(!Require(Local.X>0. && RasterFOV>0. && FrameAge>=5,TEXT("valid projection"))) return;
    const double Scale=.5/FMath::Tan(FMath::DegreesToRadians(.5*RasterFOV));
    const double U=.5+Scale*Local.Y/Local.X, V=.5-Scale*Local.Z/Local.X*Game.width/Game.height;
    if(!Require(U>.3 && U<.7 && V>.3 && V<.7,TEXT("companion inside viewport"))) return;
    const auto Data=wf::obj({{"step",PreviewStep},{"slot",FPaths::GetCleanFilename(Slot)},
        {"observer",View.Observer},{"t",Game.now},{"score",Game.score()},{"control",Control},
        {"capture",C.canCapture},{"weather",C.data["fieldWeather"].n(.16)},
        {"fov",RasterFOV},{"azimuth",LookAz},{"elevation",LookEl},
        {"zoom",Zoom},{"u",U},{"v",V},{"target",Target},{"model",Model},
        {"rows",C.data["blue"]},{"meshes",wf::array(BlueModels)}}).dump();
    if(!Require(FFileHelper::SaveStringToFile(Data,*(Store/FString::Printf(TEXT("QA-%02d.json"),PreviewStep)),
        FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM),TEXT("projected positions"))) return;
    FScreenshotRequest::RequestScreenshot(false);
    PreviewFrame=0;
}
