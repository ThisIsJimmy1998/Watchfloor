// Revisit the three reported Basa sight lines with the actual launch model.
// Each clean frame has an instrumented companion at the same simulation time.
struct FDepartureLook { double Height; float Bearing, Pitch; };
constexpr FDepartureLook Views[]={{179.4,0.f,-27.1f},{256.3,102.f,-53.3f},{341.5,31.f,-50.3f}};
if(N>6) {
    SaveGame();
    UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false);
    return;
}
const auto& View=Views[(N-1)/2];
if(PreviewFrame==1) {
    if(N==1) {
        Heavy=false; ReviewSeed=42; Start(false); Rate=0;
        Asset=Game.collector("MQ9-1"); Pir=Game.target("PIR-1");
        if(!Require(Started && Game.now==0 && Asset>=0 && Pir>=0 && Game.task(Asset,Pir),TEXT("Basa departure"))) return;
        for(int I=0;I<30 && Game.assets[Asset].lift<0;I++) Advance(Game.now+15);
        if(!Require(Game.assets[Asset].lift>0,TEXT("scheduled liftoff"))) return;
        Advance(Game.assets[Asset].lift+25.);
        OpenSensor(Asset);
    }
    Clean=N%2==0; NotifyUntil=0;
}
// Use the measured clearance, independent of the seed's departure clearance time.
if(PreviewFrame==4 && !Clean) {
    const auto& Flight=Game.assets[Asset];
    double Low=Game.now,High=Flight.lift+wf::LaunchSeconds-.01;
    for(int Iter=0;Iter<25;++Iter) {
        const double At=.5*(Low+High), Sec=At-Flight.lift;
        const double X=35.+29.*FMath::Max(1.,Flight.lift-Flight.roll)+58.*Sec+.25*Sec*Sec;
        const double AGL=1.35+5.7*(Sec-2.*(1.-exp(-Sec*.5)))-Landscape.FieldSurface(X,0.);
        if(AGL<View.Height) Low=At; else High=At;
    }
    Advance(High);
    Game.refreshView();
    const auto Lens=Game.camera(Asset);
    if(!Require(Lens.live && Lens.field==0 && Lens.mode==wf::Mode::EO,TEXT("Basa EO camera"))) return;
    Pan=View.Bearing-Game.fields[0].heading-Lens.yaw;
    Tilt=View.Pitch-Lens.pitch;
    Zoom=.75f; Locked=false;
}
if(PreviewFrame<32) return;
const auto ShotLens=Game.camera(Asset);
const auto Row=wf::obj({{"time",Game.now},{"lift",Game.assets[Asset].lift},{"x",ShotLens.along},
    {"field",ShotLens.field},{"agl",HeightAGL},{"az",LookAz},{"el",LookEl},{"fov",LookFOV},{"clean",Clean}}).dump();
FFileHelper::SaveStringToFile(Row,*(Store/FString::Printf(TEXT("QA-%02d.json"),N)),FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM);
if(!Require(ShotLens.field==0 && FMath::Abs(HeightAGL-View.Height)<.4 &&
    FMath::Abs(FMath::FindDeltaAngleDegrees(LookAz,View.Bearing))<.1f && FMath::Abs(LookEl-View.Pitch)<.1f &&
    FMath::Abs(LookFOV-82.9f)<.1f && Game.shots.empty(),TEXT("departure projection"))) return;
FScreenshotRequest::RequestScreenshot(false);
PreviewFrame=0;
