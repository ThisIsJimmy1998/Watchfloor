// -WatchSensorQA -WatchTaxiQA, fresh starts only. Record the parked lens,
// sign, full turn, and first runway roll in the player's actual field mesh.
constexpr const char* Aircraft[]={"MQ9-1","MQ9-3","RQ180-1"};
constexpr double BeforeRoll[]={28.,28.,28.,17.,13.,10.,6.,-5.};
const int FieldIndex=(N-1)/8, ShotIndex=(N-1)%8;
if(FieldIndex>=3) {
    UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false);
    return;
}
if(PreviewFrame==1) {
    if(ShotIndex==0) {
        Heavy=false; ReviewSeed=42; Start(false); Rate=0;
        Asset=Game.collector(Aircraft[FieldIndex]); Pir=Game.target("PIR-1");
        if(!Require(Started && Game.now==0 && Asset>=0 && Pir>=0 && Game.task(Asset,Pir),TEXT("field order"))) return;
        for(int I=0;I<40 && Game.assets[Asset].lift<0;I++) Advance(Game.now+15);
        if(!Require(Game.assets[Asset].roll>=Game.now+28,TEXT("taxi slot"))) return;
        OpenSensor(Asset);
    }
    const auto At=Game.assets[Asset].roll-BeforeRoll[ShotIndex];
    if(At>Game.now) Advance(At);
    if(Game.camera(Asset).mode!=wf::Mode::EO && !Require(Game.cycleMode(Asset),TEXT("EO mode"))) return;
    NotifyUntil=0; Clean=ShotIndex!=0; Locked=false;
}
if(PreviewFrame==4) {
    Game.refreshView();
    const auto Lens=Game.camera(Asset);
    if(!Require(Lens.live && Lens.mode==wf::Mode::EO && Lens.field==FieldIndex,TEXT("taxi field lens"))) return;
    Zoom=1.f; Pan=0.f; Tilt=0.f;
    if(ShotIndex==1 && !FieldIndex) {
        Pan=FMath::RadiansToDegrees(FMath::Atan2(-408.-Lens.lateral,433.-Lens.along))-Lens.yaw;
        Tilt=.30f-Lens.pitch; Zoom=12.8f;
    } else if(ShotIndex==2 || ShotIndex==1) {
        constexpr float OffAxis[]={29.9f,29.f,28.1f};
        Pan=OffAxis[FieldIndex]*(ShotIndex==1 ? 1.f:-1.f);
        Tilt=.9f; Zoom=6.f;
    } else if(ShotIndex>=3) {
        Tilt=-6.f; Zoom=.75f;
    }
}
if(PreviewFrame<24) return;
const auto TaxiLens=Game.camera(Asset);
const auto TaxiRow=wf::obj({{"time",Game.now},{"roll",Game.assets[Asset].roll},{"x",TaxiLens.along},
    {"y",TaxiLens.lateral},{"field",TaxiLens.field},{"agl",HeightAGL},{"az",LookAz},{"el",LookEl},
    {"fov",LookFOV},{"yaw",TaxiLens.yaw},{"aircraft",Aircraft[FieldIndex]}}).dump();
FFileHelper::SaveStringToFile(TaxiRow,*(Store/FString::Printf(TEXT("QA-%02d.json"),N)),FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM);
if(!Require(TaxiLens.live && TaxiLens.field==FieldIndex && FMath::Abs(HeightAGL-1.35)<.01 &&
    (ShotIndex<6 || (FMath::Abs(TaxiLens.lateral)<.01 && FMath::Abs(TaxiLens.yaw)<.01)),TEXT("taxi alignment"))) return;
FScreenshotRequest::RequestScreenshot(false);
PreviewFrame=0;
