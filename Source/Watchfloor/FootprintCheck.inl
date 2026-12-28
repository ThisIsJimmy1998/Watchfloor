#include "AlignmentCheck.inl"

// Isolated extension of the footprint fixture. Invoke only with
// -WatchFootprintQA -WatchRadarQA. The normal optical run is unchanged.
if(TransitionQA && FParse::Param(FCommandLine::Get(),TEXT("WatchFootprintQA")) &&
   FParse::Param(FCommandLine::Get(),TEXT("WatchRadarQA")))
{
    MX=MY=-1;
    const int RadarStep=PreviewStep;
    if(PreviewFrame==1)
    {
        if(RadarStep==1)
        {
            Heavy=false; ReviewSeed=42; Start(false); Rate=0;
            Asset=Game.collector("MQ9-1"); Pir=Game.target("PIR-3");
            if(!Require(Started && Game.seed==42 && Asset>=0 && Pir>=0 &&
                Game.task(Asset,Pir),TEXT("private radar watch"))) return;
            Advance(10800.); OpenSensor(Asset);
            for(int I=0;I<3 && Game.camera(Asset).mode!=wf::Mode::SAR;++I)
                if(!Require(Game.cycleMode(Asset),TEXT("select radar"))) return;
        }
        else if(RadarStep==2)
        {
            Locked=false; Game.panX=96.; Game.refresh();
        }
        else
        {
            Game.observing=false; Start(true); Rate=0;
            if(!Require(Game.now==10800. && Game.shots.size()==2 && Game.reports.empty() &&
                Shot==1 && Picture,TEXT("reload radar pair"))) return;
            UE_LOG(LogTemp,Display,TEXT("Radar footprint verified, two delivered exposures and no reports"));
            UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false);
            return;
        }
        NotifyUntil=0; ReceiptID.Reset();
    }
    const int Sample=PreviewFrame-(RadarStep==1?24:0);
    if(Sample==10)
    {
        const auto C=Game.camera(Asset);
        if(!Require(C.live && C.canCapture && C.mode==wf::Mode::SAR && FrameAge>=4 &&
            Game.now==10800. && Game.shots.size()==size_t(RadarStep-1) && !Orbital &&
            FMath::Abs(double(LookAz)-FMath::Fmod(C.azimuth+180.,360.))<.002 &&
            FMath::Abs(double(LookEl)-C.pitch)<.002,TEXT("oblique radar camera"))) return;
        FScreenshotRequest::RequestScreenshot(false);
    }
    if(Sample==12) { MX=W*.5f-40; MY=H-72; Click=true; }
    if(Sample==24)
    {
        if(!Require(Game.now==10800. && Game.shots.size()==size_t(RadarStep) &&
            Game.shots.back().available && Picture && Game.reports.empty() &&
            Game.state["intercepts"].count()==0,TEXT("radar delivery"))) return;
        SaveGame();
        PreviewFrame=0;
    }
    return;
}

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
        // Optional reference navigation after the original six readbacks.
        // Hold the evidence, time, delivery and reports fixed throughout.
        const bool PairQA=Step==7 && FParse::Param(FCommandLine::Get(),TEXT("WatchPairLensQA"));
        if(PairQA && PreviewFrame>=9)
        {
            const double Span=(W-622.)*.5;
            const double WidthB=FMath::Min(Span,(H-461.)*double(W)/H);
            const double HeightB=WidthB*H/W;
            const double End=46.+Span*2., Row=154.+(H-349.-HeightB)*.5-40.;
            const FKey Wheel=EKeys::MouseScrollUp,Mouse=EKeys::LeftMouseButton;
            const auto SendKey=[&](FKey K,EInputEvent Event) {
                PlayerOwner->InputKey(FInputKeyEventArgs::CreateSimulated(K,Event,Event==IE_Pressed?1.f:0.f));
            };
            MX=End-Span*.5+WidthB*.2;
            MY=154.+(H-349.)*.5;
            if(!Require(Page==Screen::Image && Compare && Picture && ReferenceFrame && Shot==3 &&
                ReferenceIndex>=0 && ReferenceIndex<3 && !Work.NativePixels && Glass==1.f &&
                (Focus-FVector2D(.5,.5)).Size()<.0001 && Game.shots.size()==4 &&
                Game.now==14785. && Game.reports.empty(),TEXT("reference changed evidence"))) return;
            const FString ID(UTF8_TO_TCHAR(Game.shots[ReferenceIndex].id.c_str()));
            const auto* Crop=Work.ReferenceCrops.Find(ID);
            if(PreviewFrame==9) SendKey(Wheel,IE_Pressed);
            if(PreviewFrame==10) SendKey(Wheel,IE_Released);
            if(PreviewFrame==12)
            {
                if(!Require(Crop && Crop->Scale==1.25f &&
                    (Crop->Centre-FVector2D(.54,.5)).Size()<.001,TEXT("wheel anchor on B"))) return;
                SendKey(Mouse,IE_Pressed);
            }
            if(PreviewFrame==13) Click=PlayerOwner->WasInputKeyJustPressed(Mouse);
            if(PreviewFrame==14 || PreviewFrame==15) { MX+=WidthB*.1; MY+=HeightB*.05; }
            if(PreviewFrame==15) SendKey(Mouse,IE_Released);
            if(PreviewFrame==15 || PreviewFrame==21)
                if(!Require(Crop && Crop->Scale==1.25f && ReferenceIndex==2 &&
                    (Crop->Centre-FVector2D(.46,.46)).Size()<.001,TEXT("saved reference pan"))) return;
            if(PreviewFrame>=17 && PreviewFrame<=19 &&
                !Require(ReferenceIndex==(21-PreviewFrame)%3,TEXT("cycle each reference"))) return;
            if(PreviewFrame>=16 && PreviewFrame<=18) { MX=End-58; MY=Row+8; Click=true; }
            if(PreviewFrame==21) { MX=End-170; MY=Row+8; Click=true; }
            if(PreviewFrame<23) return;
            if(!Require(!Crop && ReferenceIndex==2,TEXT("relink reference"))) return;
            UE_LOG(LogTemp,Display,TEXT("Reference zoom, drag, cycle and relink verified"));
        }
        if(PreviewFrame==10 || (PairQA && PreviewFrame==23))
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
    if(Sample==12) { MX=W*.5f-40; MY=H-72; Click=true; }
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
