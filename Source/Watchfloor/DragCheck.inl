// -WatchSensorQA -WatchDragQA. The offscreen viewport has no OS cursor.
// Supply its design-space position and queue real controller button events.
// The live feed owns hit testing, capture, travel, release and every lens change.
const FKey DragKeys[]={
    Keys::Invalid,Keys::L,Keys::LeftMouseButton,Keys::Invalid,Keys::R, // orbital
    Keys::Invalid,Keys::L,Keys::LeftMouseButton,Keys::LeftMouseButton,Keys::Invalid,Keys::R, // EO pad
    Keys::Invalid,Keys::V,Keys::L,Keys::L,Keys::LeftMouseButton,Keys::Invalid, // flight
    Keys::LeftMouseButton,Keys::LeftMouseButton,Keys::R // pitch stop, reverse, cue
};
if(N>int(UE_ARRAY_COUNT(DragKeys)))
{
    SaveGame();
    UE_LOG(LogTemp,Display,TEXT("Drag check completed with 20 frames"));
    UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false);
    return;
}
if(PreviewFrame==1)
{
    if(N==1 || N==12)
    {
        // Task only the second watch. No departure or mission orders on the pad.
        if(N==12) SaveGame();
        const auto PriorSlot=Slot;
        Game.observing=false;
        Heavy=false; ReviewSeed=42; Start(false); Rate=0;
        if(!Require(Started && CanLoad && Slot!=PriorSlot && Game.seed==42 && !Game.heavy &&
            Game.now==0,TEXT("private standard exercise"))) return;
        Asset=Game.collector(N==1?"LEGION-6":"MQ9-3");
        Pir=Game.target(N==1?"PIR-3":"PIR-2");
        if(!Require(Pir>=0 && Asset>=0,TEXT("asset and requirement"))) return;
        if(N==12 && !Require(Game.task(Asset,Pir),TEXT("MQ9-3 order"))) return;
        Advance(N==1?14785.:15210.);
        OpenSensor(Asset);
        if(N==12 && !Require(Game.state["intercept"]["patrol"].s()=="QRA-LS" &&
            Game.camera(Asset).canLookAhead && Game.action("respond",
            {Game.state["intercept"]["asset"],"proceed",Game.now}),TEXT("airborne warning"))) return;
    }
    if(N==6) OpenSensor(Game.collector("MQ9-3"));
    NotifyUntil=0.;
}
const FKey DragKey=DragKeys[N-1];
if(DragKey.IsValid())
{
    const bool Pointer=DragKey==Keys::LeftMouseButton;
    // Repeat three full press/release gestures to reach the free camera's
    // upper limit. A short reverse gesture must respond immediately.
    const int Pulse=N==18 && PreviewFrame<=21?(PreviewFrame-1)%7+1:PreviewFrame;
    const auto InjectDragKey=[this,DragKey](bool Down) {
        PlayerOwner->InputKey(FInputKeyEventArgs::CreateSimulated(DragKey,
            Down?IE_Pressed:IE_Released,Down?1.f:0.f));
    };
    if(Pulse==2) InjectDragKey(true);
    if(Pulse==3 && !Require(PlayerOwner->WasInputKeyJustPressed(DragKey) && (!Pointer || Click),
        TEXT("controller press"))) return;
    if(Pointer && Pulse>=3 && Pulse<=6)
    {
        if(!Require(PlayerOwner->IsInputKeyDown(DragKey),TEXT("held primary button"))) return;
        const float Fraction=Pulse==3?0.f:Pulse==4?.5f:1.f;
        MX=(.43f+(N>=18?0.f:.12f)*Fraction)*W;
        MY=N==18?.29f*H+.20f*W*Fraction:.47f*H+(N==19?-.06f:.06f)*W*Fraction;
        // Begin over the already-selected EO button, then cross two
        // distinct points on the image while keeping the button down.
        if(N==8 && Pulse==3) { MX=450; MY=59; }
    }
    if(Pulse==(Pointer?6:3)) InjectDragKey(false);
    if(Pulse==(Pointer?7:4) && !Require(PlayerOwner->WasInputKeyJustReleased(DragKey) &&
        !PlayerOwner->IsInputKeyDown(DragKey),TEXT("controller release"))) return;
}
if(PreviewFrame>6 && (!DragKey.IsValid() || DragKey==Keys::LeftMouseButton) &&
    (N!=18 || PreviewFrame>20))
{
    // Move again, both on release and during the separate idle exposure.
    MX=(PreviewFrame%2?.34f:.63f)*W; MY=(PreviewFrame%2?.57f:.38f)*H;
}
// Simulate the excess travel left by a long trackpad scroll. A single
// reverse wheel event must move the displayed span at either optical stop.
if(N==1) {
    if(PreviewFrame==7) Zoom=128.f;
    for(int End=0;End<2;++End) {
        const int Tick=PreviewFrame-11-8*End;
        const FKey Wheel=End?Keys::MouseScrollUp:Keys::MouseScrollDown;
        if(Tick==0 || Tick==1)
            PlayerOwner->InputKey(FInputKeyEventArgs::CreateSimulated(Wheel,
                Tick==0?IE_Pressed:IE_Released,Tick==0?1.f:0.f));
        if(Tick==0 || Tick==4) {
            const auto Lens=Game.camera(Asset);
            const double Stop=End?Lens.data["widest"].n():Lens.data["narrowest"].n();
            const double Requested=Stop*(Tick==0?1.:End?.8:1.25);
            if(!Require(Stop>0. && FMath::Abs(Lens.span-Requested)<.05,TEXT("optical stop or reverse scroll"))) return;
            if(Tick==4) {
                if(!End) Zoom=.025f;
                else { ResetLens(); Game.refresh(); }
            }
        }
    }
}
if(PreviewFrame<(N==1?42:N==18?32:18)) return;
const auto DragView=Game.camera(Asset);
const bool AirLens=N>=13 && N<=19;
if(!Require(Page==Screen::Feed && Game.now==(N<12?14785.:15210.) && Game.highWater==Game.now &&
    Rate==0 && DragView.live && !FollowingTraffic && !PlayerOwner->IsInputKeyDown(Keys::LeftMouseButton) &&
    DragView.freeLook==AirLens && ViewingAhead==AirLens && (DragView.field>=0)==(N>=6 && N<=11) &&
    DragView.canCapture==(N<=5 || N==12 || N==20) && (N<6 || DragView.mode==wf::Mode::EO),
    TEXT("paused feed, sensor or cue"))) return;
const auto DragRecord=wf::obj({{"step",N},{"slot",FPaths::GetCleanFilename(Slot)},
    {"time",Game.now},{"asset",Game.assets[Asset].uid},{"score",Game.score()},
    {"span",DragView.span},{"x",DragView.data["pan"]["x"].n()},{"z",DragView.data["pan"]["z"].n()},
    {"lock",Locked},{"heading",DragView.headingLocked},{"free",DragView.freeLook},
    {"capture",DragView.canCapture},{"az",LookAz},{"el",LookEl},{"fov",LookFOV},
    {"raster",RasterFOV},{"aspect",double(H)/W}}).dump();
if(!Require(FFileHelper::SaveStringToFile(DragRecord,*(Store/FString::Printf(TEXT("QA-%02d.json"),N)),
    FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM),TEXT("drag telemetry"))) return;
FScreenshotRequest::RequestScreenshot(false);
PreviewFrame=0;
