// The normal sensor handler owns the keys. Keep the watch paused throughout
// so steering, zoom and return-to-cue cannot depend on a clock refresh.
const FKey Buttons[]={
    Keys::Invalid,Keys::L,Keys::MouseScrollDown,Keys::D,Keys::A,
    Keys::Right,Keys::Up,Keys::R,Keys::MouseScrollDown,Keys::R,
    Keys::Invalid,Keys::PageDown,Keys::PageUp,Keys::A,Keys::D,Keys::R
};
if(N>int(UE_ARRAY_COUNT(Buttons)))
{
    SaveGame();
    UE_LOG(LogTemp,Display,TEXT("Steering check completed with 16 frames"));
    UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false);
    return;
}
if(PreviewFrame==1)
{
    if(N==1)
    {
        Heavy=false; ReviewSeed=42; Start(false); Rate=0;
        if(!Require(Started && CanLoad && Game.seed==42,TEXT("private exercise"))) return;
        Advance(14785.);
        Pir=Game.target("PIR-3");
    }
    if(N==1 || N==11)
    {
        const int SelectedAsset=Game.collector(N==1?"LEGION-6":"MQ9-3");
        if(!Require(Pir>=0 && SelectedAsset>=0,TEXT("asset and requirement"))) return;
        OpenSensor(SelectedAsset);
    }
    NotifyUntil=0.;
}
if(Buttons[N-1].IsValid())
{
    const bool FineStep=N==6 || N==7;
    const auto InjectKey=[this](FKey K,bool Press) {
        PlayerOwner->InputKey(FInputKeyEventArgs::CreateSimulated(K,Press?IE_Pressed:IE_Released,Press?1.f:0.f));
    };
    if(PreviewFrame==2)
    {
        if(FineStep) InjectKey(Keys::LeftShift,true);
        InjectKey(Buttons[N-1],true);
    }
    if(PreviewFrame==3)
    {
        if(!Require(PlayerOwner->WasInputKeyJustPressed(Buttons[N-1]),TEXT("synthetic key"))) return;
        if(N==3 || N==9) { MX=.65f*W; MY=.5f*H+.06f*W; }
        InjectKey(Buttons[N-1],false);
        if(FineStep) InjectKey(Keys::LeftShift,false);
    }
}
if(PreviewFrame<18) return;
const auto SteeredView=Game.camera(Asset);
if(!Require(Page==Screen::Feed && Game.now==14785. && Game.highWater==Game.now && Rate==0 &&
    SteeredView.live && SteeredView.canCapture==(N<=10) && (N<=10?SteeredView.pir==Pir:SteeredView.field>=0) &&
    !Game.state["intercept"].object(),TEXT("viewing state"))) return;
const auto Sample=wf::obj({{"step",N},{"time",Game.now},{"span",SteeredView.span},{"lock",Locked},
    {"x",SteeredView.data["pan"]["x"].n()},{"z",SteeredView.data["pan"]["z"].n()},
    {"az",LookAz},{"el",LookEl},{"fov",LookFOV},{"aspect",double(H)/W},
    {"asset",Game.assets[Asset].uid},{"score",Game.score()}}).dump();
if(!Require(FFileHelper::SaveStringToFile(Sample,*(Store/FString::Printf(TEXT("QA-%02d.json"),N)),
    FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM),TEXT("steering telemetry"))) return;
FScreenshotRequest::RequestScreenshot(false);
PreviewFrame=0;
