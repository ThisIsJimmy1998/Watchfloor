// Only synthetic input and fresh, paused seed-42 exercise data. All controls
// pass through TickInput and DrawSensor as in the normal player interface.
void ACoralHUD::RunSensorCheck()
{
    using Keys=EKeys;
    MX=MY=-1;
    const auto Require=[&](bool Good,const TCHAR* What) {
        if(!Good)
        {
            const FString Detail=FString::Printf(TEXT("Sensor test failed at %d, %s"),PreviewStep,What);
            UE_LOG(LogTemp,Error,TEXT("%s"),*Detail);
            FFileHelper::SaveStringToFile(Detail,*(Store/TEXT("Failure.txt")));
            UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false);
        }
        return Good;
    };
    if(!Require(Pending<0 && Game.shots.empty() && Game.reports.empty(),TEXT("unplanned shutter"))) return;
    if(FScreenshotRequest::IsScreenshotRequested()) return;
    if(++PreviewFrame==1) ++PreviewStep;
    const int N=PreviewStep;
    if(FParse::Param(FCommandLine::Get(),TEXT("WatchInterceptQA")))
    {
#include "InterceptCheck.inl"
        return;
    }
    if(FParse::Param(FCommandLine::Get(),TEXT("WatchDragQA")))
    {
#include "DragCheck.inl"
        return;
    }
    if(FParse::Param(FCommandLine::Get(),TEXT("WatchSteeringQA")))
    {
#include "SteeringCheck.inl"
        return;
    }
    if(FParse::Param(FCommandLine::Get(),TEXT("WatchTaxiQA")))
    {
#include "TaxiCheck.inl"
        return;
    }
    if(FParse::Param(FCommandLine::Get(),TEXT("WatchBasaDepartureQA")))
    {
#include "BasaDepartureCheck.inl"
        return;
    }
    if(FParse::Param(FCommandLine::Get(),TEXT("WatchDuskQA")))
    {
#include "DuskCheck.inl"
        return;
    }
    if(FParse::Param(FCommandLine::Get(),TEXT("WatchAirContactQA")))
    {
#include "AirBriefCheck.inl"
        return;
    }
    struct FControl { FKey Key; float X=-1,Y=-1; };
    const FControl Inputs[]={
        {Keys::Invalid}, {Keys::I}, {Keys::B},                // 01–03 radar, details and scale
        {Keys::Invalid}, {Keys::Invalid}, {Keys::Invalid},    // 04–06 commercial, national, wide
        {Keys::G}, {Keys::H}, {Keys::H},                      // 07–09 thirds, clean, restore
        {Keys::Tab}, {Keys::I}, {Keys::B},                    // 10–12 picker owns focus
        {Keys::Escape}, {Keys::Escape},                       // 13–14 close picker, then info
        {Keys::LeftMouseButton,77,186},                       // 15 open info
        {Keys::LeftMouseButton,168,186},                      // 16 close guide
        {Keys::LeftMouseButton,330,232},                      // 17 dismiss detail
        {Keys::LeftMouseButton,W*.5f-134,H-72},                     // 18 close grid
        {Keys::Period}, {Keys::I},                            // 19–20 PIR-2, dazzle detail
        {Keys::LeftMouseButton,114,H-61},                 // 21 PIR-2b
        {Keys::Comma}, {Keys::LeftMouseButton,66,H-61},        // 22–23 PIR-2 then PIR-3
        {Keys::Tab}, {Keys::Left}, {Keys::Down}, {Keys::Enter},// 24–27 switch to MQ9-3
        {Keys::B},                                            // 28 no site frame on field
        {Keys::Tab}, {Keys::Right}, {Keys::Up}, {Keys::Enter},// 29–32 back to LEGION-6
        {Keys::LeftMouseButton,235,60},                       // 33 open picker
        {Keys::LeftMouseButton,130,354},                      // 34 dismiss outside
        {Keys::B}, {Keys::G}, {Keys::H}, {Keys::H},           // 35–38 guide, grid, clean, restore
        {Keys::Invalid}, {Keys::Escape}                       // 39–40 low light, close detail
    };
    static_assert(UE_ARRAY_COUNT(Inputs)==40);
    if(N>40)
    {
        const FString Last=Slot;
        SaveGame();
        if(!Require(CanLoad,TEXT("save watch"))) return;
        Start(true);
        if(!Require(CanLoad && Slot==Last && Game.now==51301 && Game.seed==42 && Game.shots.empty() &&
            Game.reports.empty() && Game.state["intercepts"].count()==0,TEXT("restore untouched watch"))) return;
        // Start(true) resumes a live watch at 1x. Freeze the isolated
        // replay before the rest of this HUD tick and the shutdown save.
        Rate=0;
        UE_LOG(LogTemp,Display,TEXT("Sensor check completed with 40 frames and no watch decisions"));
        UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false);
        return;
    }
    const char* Collector=N<=3?"ICEYE-X49":N==4?"PNEO-4":N>=27 && N<=31?"MQ9-3":"LEGION-6";
    const char* Target=N==21?"PIR-2b":N>=19 && N<=22?"PIR-2":"PIR-3";
    const double At=N<=3?3437.:N==4?10719.:N>=39?51301.:14785.;
    if(PreviewFrame==1)
    {
        NotifyUntil=0;
        if(N==1)
        {
            Heavy=false; ReviewSeed=42; Start(false); Rate=0;
            if(!Require(CanLoad && Game.seed==42 && Game.now==0,TEXT("fresh watch"))) return;
            if(!Require(FFileHelper::SaveStringToFile(Game.save(),*(Store/TEXT("Before.txt")),
                FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM),TEXT("save baseline"))) return;
        }
        if(N==1 || N==4 || N==5 || N==39)
        {
            Game.observing=false;
            Advance(At); Pir=Game.target(Target); Asset=Game.collector(Collector);
            if(!Require(Asset>=0 && Pir>=0,TEXT("sensor cue"))) return;
            OpenSensor(Asset);
        }
        if(N==6) Zoom=.14f;
    }
    const auto& Input=Inputs[N-1];
    if(Input.Key.IsValid())
    {
        if(PreviewFrame==1)
            PlayerOwner->InputKey(FInputKeyEventArgs::CreateSimulated(Input.Key,IE_Pressed,1.f));
        if(PreviewFrame==2)
        {
            if(!Require(PlayerOwner->WasInputKeyJustPressed(Input.Key),TEXT("controller input"))) return;
            if(Input.Key==Keys::LeftMouseButton) { MX=Input.X; MY=Input.Y; }
            PlayerOwner->InputKey(FInputKeyEventArgs::CreateSimulated(Input.Key,IE_Released,0.f));
        }
    }
    if(PreviewFrame<16) return;
    const auto C=Game.camera(Asset);
    const bool Nav=N>=27 && N<=31;
    const bool Grid=(N>=7 && N<=17) || N>=36;
    const bool Guide=(N>=3 && N<=15) || N>=35;
    const bool Info=(N>=2 && N<=13) || N==15 || N==16 || (N>=20 && N<=39);
    const char* Cursor=(N>=10 && N<=12) || N==24 || N==31 || N==33?"LEGION-6":
        N==25?"MQ9-2":N==26 || N==29?"MQ9-3":N==30?"CAPELLA-14":nullptr;
    const int Selection=Cursor?Game.collector(Cursor):INDEX_NONE;
    if(!Require(Started && Page==Screen::Feed && Game.now==At && Game.highWater==At && Rate==0 &&
        Game.assets[Asset].uid==Collector && Pir==Game.target(Target) && C.live &&
        FrameAge>=4 && C.canCapture!=Nav && (C.field>=0)==Nav && (Nav || C.pir==Pir) &&
        !Game.state["intercept"].object(),TEXT("watch or selected feed changed"))) return;
    if(!Require(FeedGrid==Grid && SensorInfo==Info && SiteGuide==Guide && CollectorCursor==Selection &&
        Clean==(N==8 || N==37),TEXT("control state or ownership"))) return;
    if(!Require(Clean || Cursor?SensorBottom==0:Info?SensorBottom>400:SensorBottom==203,
        TEXT("panel visibility"))) return;
    if(N>=6 && N<=18 && !Require(FMath::Abs(C.span-10000.)<.1,TEXT("10 km guide"))) return;
    const auto& D=C.data;
    const auto Row=wf::obj({{"step",N},{"slot",FPaths::GetCleanFilename(Slot)},{"asset",Collector},
        {"pir",Game.pirs[Pir].id},{"t",Game.now},{"score",Game.score()},{"info",SensorInfo},
        {"bottom",SensorBottom},{"guide",SiteGuide},{"grid",FeedGrid},{"clean",Clean},
        {"cursor",Cursor?Cursor:""},{"capture",C.canCapture},{"mode",wf::name(C.mode)},
        {"gsd",C.gsd},{"previewGsd",D["previewGsd"].n()},{"extent",D["extent"].n()},
        {"span",C.span},{"delay",D["latency"].n()},{"dark",D["dark"].b()},
        {"dazzle",D["dazzle"].n()},{"commercial",D["commercial"].b()}}).dump();
    if(!Require(FFileHelper::SaveStringToFile(Row,*(Store/FString::Printf(TEXT("QA-%02d.json"),N)),
        FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM),TEXT("write sensor metadata"))) return;
    FScreenshotRequest::RequestScreenshot(false);
    PreviewFrame=0;
}
