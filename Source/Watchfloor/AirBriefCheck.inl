// Opt-in -WatchSensorQA -WatchAirContactQA. Reproduce the actual 98f2c95
// fpv-console.browser.mjs sortie, with no synthetic event or spawned scout.
if(N>10) {
    SaveGame();
    if(!Require(CanLoad,TEXT("save after contact report"))) return;
    UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false);
    return;
}
if(PreviewFrame==1) {
    if(N==1) {
        Heavy=false; ReviewSeed=42; Start(false); Rate=0;
        if(!Require(Started && Game.seed==42 && Game.now==0,TEXT("contact watch"))) return;
        Game.advance(46560.);
        Pir=Game.target("PIR-3");
        if(!Require(Game.task(Game.collector("MQ9-1"),Pir,false),TEXT("MQ-9A contact sortie"))) return;
        Game.advance(119.);
        OpenSensor(Game.collector("MQ9-1"));
    }
    if(N==2) {
        Game.autoCue(46680.);
        Game.advance(1.);
        if(!Require(Game.cue["eventKind"].s()=="air_contact" && SaveSnapshot(TEXT("Sighting"),false),
            TEXT("contact cue and save"))) return;
    }
    if(N==3) { Game.dismissCue(); Game.advance(216.); }
    if(N==4) Game.advance(1583.);
    if(N==5) Game.advance(1.);
    if(N==6 || N==8) {
        const auto* Snapshot=Shelf.Rows.FindByPredicate([](const FWatchShelfEntry& Item) {
            return Item.Meta["name"].s()=="Sighting";
        });
        if(!Require(Snapshot && LoadSnapshot(*Snapshot) && Game.now==46680.,TEXT("restore pending contact"))) return;
        Rate=0; Game.dismissCue(); Game.advance(216.);
        Pir=Game.target("PIR-3");
        OpenSensor(Game.collector("MQ9-1"));
    }
    if(N==10) {
        const auto Old=Slot;
        Start(true); Rate=0;
        if(!Require(Slot==Old && Game.now==46896.,TEXT("restore reported contact"))) return;
        Pir=Game.target("PIR-3");
        OpenSensor(Game.collector("MQ9-1"));
    }
}
if(N==7 || N==9) {
    if(PreviewFrame==4) PlayerOwner->InputKey(FInputKeyEventArgs::CreateSimulated(Keys::LeftMouseButton,IE_Pressed,1.f));
    if(PreviewFrame==5) {
        MX=N==7?W-274:W-338; MY=N==7?201:289;
        const bool Down=PlayerOwner->WasInputKeyJustPressed(Keys::LeftMouseButton);
        PlayerOwner->InputKey(FInputKeyEventArgs::CreateSimulated(Keys::LeftMouseButton,IE_Released,0.f));
        if(!Require(Down,TEXT("air brief input"))) return;
    }
}
if(PreviewFrame<18) return;
const bool Expected=N==2 || N==3 || N==4 || N==6 || N==8;
const auto Sighting=AirBrief.Sighting;
const auto Record=wf::J::parse(Game.save())["record"];
const bool Sent=N>=9;
if(!Require(Page==Screen::Feed && Rate==0 && Game.highWater==Game.now &&
    Game.shots.empty() && Record["orders"].count()==1 && !Record["reports"].count() &&
    Record["airReports"].count()==int(Sent) && Sighting.object()==Expected,
    TEXT("contact state or decision changed"))) return;
if(Expected && !Require(Sighting["contact"].s()=="AIR-01" && Sighting["rangeKm"].n()==9 &&
    Sighting["relativeAltitude"].s()=="above" && !ShowAlert(),TEXT("missing sighting or duplicate alert"))) return;
if(N>=3 && !Require(Game.camera(Asset).data["state"].s()=="transit" && Scene<0,TEXT("standby not empty"))) return;
const auto Data=wf::obj({{"step",N},{"t",Game.now},{"active",Expected},{"sent",Sent},
    {"bearing",Sighting["bearing"]},{"remaining",Expected?Sighting["reportBy"].n()-Game.now:0.}}).dump();
if(!Require(FFileHelper::SaveStringToFile(Data,*(Store/FString::Printf(TEXT("QA-%02d.json"),N)),
    FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM),TEXT("write contact record"))) return;
FScreenshotRequest::RequestScreenshot(false);
PreviewFrame=0;
