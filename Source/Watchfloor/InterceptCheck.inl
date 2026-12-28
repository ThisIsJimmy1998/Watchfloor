// -WatchSensorQA -WatchInterceptQA. Normal orders and live decisions.
// Odd frames show the patrol, even frames remove only those bodies.
struct FPatrolTrial { const char* Collector; int32 Begin,Loss; };
static constexpr FPatrolTrial Trials[]={
    {"MQ9-3",15210,15420},{"RQ170-1",6540,6720},{"MQ4C-1",9590,9780}
};
static constexpr int32 Offsets[]={0,6,11,45};
const int32 TrialIndex=(N-1)/8,PairIndex=((N-1)%8)/2;
if(TrialIndex>=int32(UE_ARRAY_COUNT(Trials)))
{
    TrafficMask=0;
    SaveGame();
    UE_LOG(LogTemp,Display,TEXT("Intercept check completed with 24 frames and zero exposures"));
    UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false);
    return;
}
const auto& Trial=Trials[TrialIndex];
const double At=Trial.Begin+Offsets[PairIndex];
if(PreviewFrame==1)
{
    Click=false;
    TrafficMask=(N%2)?0:2;
    if((N-1)%8==0)
    {
        if(N>1) SaveGame();
        const auto Prior=Slot;
        Game.observing=false;
        Heavy=false; ReviewSeed=42; Start(false); Rate=0;
        if(!Require(Started && CanLoad && Slot!=Prior && Game.seed==42 && !Game.heavy &&
            Game.now==0,TEXT("separate standard exercise"))) return;
        Asset=Game.collector(Trial.Collector);
        Pir=Game.target("PIR-2");
        if(!Require(Asset>=0 && Pir>=0 && Game.task(Asset,Pir),TEXT("normal close order"))) return;
        Advance(At);
        if(!Require(!Game.state["intercept"].object(),TEXT("no offscreen challenge"))) return;
        OpenSensor(Asset);
    }
    else if(N%2) Advance(At);
    NotifyUntil=0.;
}
if(PreviewFrame<24) return;
const auto C=Game.camera(Asset);
const auto Call=Game.state["intercept"];
if(!Require(Page==Screen::Feed && Game.now==At && Game.highWater==At && !Rate && !Clean &&
    Game.assets[Asset].uid==Trial.Collector && C.live && C.canCapture && !C.freeLook &&
    C.mode==wf::Mode::EO && C.pir==Game.target("PIR-2") && FrameAge>=4 &&
    Game.panX==0. && Game.panZ==0. && FMath::Abs(C.span-4200.)<.1 &&
    SensorRange>1. && Landscape.Root(),TEXT("stable unsteered optical cue"))) return;
if(!Require(Call["asset"].s()==Trial.Collector && Call["patrol"].s()=="QRA-LS" &&
    Call["t"].n()==Trial.Begin && Call["lossAt"].n()==Trial.Loss && !Call["choice"].has() &&
    Game.state["intercepts"].count()==1,TEXT("original pending call and deadline"))) return;
// A deferred next event or clock jump must yield to this same warning.
if(PairIndex==0) {
    Cells.Manual=(N%2)!=0;
    Cells.Destination=Cells.Manual?-1:wf::Day;
    if(!Require(!PumpCells() && !Cells.Manual && Cells.Destination<0 && Game.now==At,
        TEXT("agent continuation cleared during intercept"))) return;
}
// Read the real component transforms. Do not re-evaluate the path here.
TArray<wf::J> Subjects;
const double Scale=.5/FMath::Tan(FMath::DegreesToRadians(.5*RasterFOV));
const TInlineComponentArray<USceneComponent*> Components(Landscape.Root());
for(const auto* Part:Components)
{
    const bool Wing=Part->ComponentHasTag(TEXT("WatchPatrolWing"));
    if(!Part->IsVisible() || (!Wing && !Part->ComponentHasTag(TEXT("WatchPatrolLead")))) continue;
    const auto Centre=Part->GetComponentTransform().TransformPosition(FVector(0.,0.,255.));
    const auto Relative=Camera->GetActorTransform().InverseTransformPosition(Centre)*.01;
    if(!Require(Relative.X>0.,TEXT("formation in front of camera"))) return;
    const double U=.5+Scale*Relative.Y/Relative.X;
    const double V=.5-Scale*Relative.Z/Relative.X*Game.width/Game.height;
    if(U<0. || U>1. || V<0. || V>1.) continue;
    Subjects.Add(wf::obj({{"wing",Wing},{"u",U},{"v",V},{"depth",Relative.X},
        {"opticalMetres",Relative.X*C.data["slantKm"].n()*1000./SensorRange},
        {"bank",Part->GetComponentRotation().Roll}}));
}
if(!Require(Subjects.Num()==(N%2?(PairIndex==2?1:2):0),TEXT("off-axis airframe count"))) return;
const auto Record=wf::obj({{"step",N},{"asset",Trial.Collector},{"t",Game.now},{"control",TrafficMask},
    {"slot",FPaths::GetCleanFilename(Slot)},
    {"loss",Trial.Loss},{"bearing",LookAz},{"pitch",LookEl},{"fov",RasterFOV},{"field",C.span},
    {"patrol",wf::array(Subjects)}}).dump();
if(!Require(FFileHelper::SaveStringToFile(Record,*(Store/FString::Printf(TEXT("QA-%02d.json"),N)),
    FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM),TEXT("projection record"))) return;
FScreenshotRequest::RequestScreenshot(false);
PreviewFrame=0;
