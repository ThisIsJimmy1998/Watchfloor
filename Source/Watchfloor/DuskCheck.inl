// Opt-in -WatchSensorQA -WatchDuskQA. Keep the same parked EO lens on
// both sides of each horizon crossing. The exercise, weather and ephemeris
// are unchanged. There are no sorties or collection orders.
constexpr int At[]={14400,32400,35000,35336,35337,35700,36700,39600,
                    50400,64800,77400,79100,80200,80587,80588,80900,85000};
if(N>int(UE_ARRAY_COUNT(At))) {
    SaveGame();
    if(!Require(CanLoad,TEXT("save parked exercise"))) return;
    UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false);
    return;
}
if(PreviewFrame==1) {
    if(N==1) {
        Heavy=false; ReviewSeed=42; Start(false); Rate=0;
        if(!Require(Started && Game.seed==42 && Game.now==0,TEXT("fresh exercise"))) return;
        Pir=Game.target("PIR-2");
        OpenSensor(Game.collector("MQ9-3"));
        Clean=true;
    }
    Game.advance(At[N-1]-Game.now);
    if(Game.camera(Asset).mode!=wf::Mode::EO && !Require(Game.cycleMode(Asset),TEXT("manual EO"))) return;
    NotifyUntil=0;
}
// After a time jump the skylight can finish a capture begun at the
// previous sun angle. Allow three full time-sliced sky updates before
// comparing the actual ground irradiance on each side of the horizon.
if(PreviewFrame<48) return;
const auto Look=Game.camera(Asset);
const auto Record=wf::J::parse(Game.save())["record"];
if(!Require(Page==Screen::Feed && Rate==0 && Clean && Look.live && Look.field>=0 && !Look.canCapture &&
    Look.mode==wf::Mode::EO && Game.now==At[N-1] && Game.highWater==Game.now &&
    !Record["orders"].count() && !Record["airReports"].count() && Look.data["moon"].object() &&
    Look.data["solar"].object() && Look.data["state"].s()=="airfield",TEXT("stationary EO state"))) return;
const auto Data=wf::obj({{"step",N},{"t",Game.now},{"solar",Look.data["solar"]},
    {"moon",Look.data["moon"]},{"cloud",Look.data["fieldWeather"]},{"mode",Look.data["mode"]}}).dump();
if(!Require(FFileHelper::SaveStringToFile(Data,*(Store/FString::Printf(TEXT("QA-%02d.json"),N)),
    FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM),TEXT("write dawn and dusk readings"))) return;
FScreenshotRequest::RequestScreenshot(false);
PreviewFrame=0;
