// -WatchPlanningQA -WatchRedOrdersQA. Private, independent controller run.
if(!Require(PreviewFrame<180,TEXT("OPFOR input timeout"))) return;
if(N>8)
{
    UE_LOG(LogTemp,Display,TEXT("OPFOR decisions completed with 8 frames"));
    UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false);
    return;
}
if(N==1 && PreviewFrame==1)
{
    ReviewSeed=42; Heavy=false; Start(false); Rate=0;
    if(!Require(Started && Game.now==0. && !RedOrders.Data.object() &&
        !Game.request(wf::obj({{"op","redOrders"},{"t",wf::Day-.001}}))["ok"].b() &&
        !Game.request(wf::obj({{"op","debriefReplay"},{"t",wf::Day-.001}}))["ok"].b(),
        TEXT("no early decisions"))) return;
    Advance(wf::Day);
}
if(N>1 && PreviewFrame==2)
    PlayerOwner->InputKey(FInputKeyEventArgs::CreateSimulated(EKeys::LeftMouseButton,IE_Pressed,1.f));
if(N>1 && PreviewFrame==3)
{
    if(!Require(PlayerOwner->WasInputKeyJustPressed(EKeys::LeftMouseButton),TEXT("outbrief controller input"))) return;
    const FVector2D Points[]={{0,0},{0,0},{505,133},{152,301},{597,215},{974,215},{175,705},{698,135},{340,852}};
    MX=W*.5f-670+Points[N].X; MY=Points[N].Y;
    PlayerOwner->InputKey(FInputKeyEventArgs::CreateSimulated(EKeys::LeftMouseButton,IE_Released,0.f));
}
if(PreviewFrame<12) return;
const bool On=N>=2 && N<=6;
if(N==1) ReviewSlot=Game.save();
if(N<8)
{
    if(!Require(Page==Screen::End && Game.now==wf::Day && Game.highWater==wf::Day && Rate==0 &&
        OutTab==(On?2:N==7?3:0) && !ReviewSlot.IsEmpty() && ReviewSlot==Game.save(),
        TEXT("outbrief preserves decisions, saves and clock"))) return;
}
else if(!Require(Page==Screen::Log && Game.now==wf::Day-1 && Game.highWater==wf::Day && OutTab==0 &&
    !Game.request(wf::obj({{"op","redOrders"},{"t",Game.now}}))["ok"].b(),TEXT("review watch returns to history"))) return;
if(!Require(RedOrders.Data.object()==(N>=2 && N<=7),TEXT("decision cache lifetime"))) return;
if(N>=2 && N<=7 && !Require(ReplayMap && RedOrders.Replay["events"].count()>0 &&
    RedOrders.Replay["stages"].count()==3,TEXT("replay map and event index"))) return;
const auto Stage=RedOrders.Data["stages"][RedOrders.Stage], Moves=Stage["moves"];
if(On && !Require(Stage.object() && RedOrders.Stage==(N<=3?0:N==4?1:2) &&
    RedOrders.Move==(N==3?-1:N==6?6:0) && Moves.count()==(N<=3?4:N==4?3:7) &&
    !Stage["estimate"].str().IsEmpty() && RedOrders.Replay["stages"][RedOrders.Stage]["moves"].count()==Moves.count(),TEXT("stage selection, estimate and issue count"))) return;
const auto Move=RedOrders.Move>=0?Moves[RedOrders.Move]:wf::J();
const auto Data=wf::obj({{"step",N},{"tab",OutTab},{"t",Game.now},{"high",Game.highWater},{"score",Game.score()},
    {"stage",RedOrders.Stage},{"move",RedOrders.Move},{"count",Moves.count()},
    {"issued",Move["issued"].str()},{"target",Move["target"].str()}}).dump();
if(!Require(FFileHelper::SaveStringToFile(Data,*(Store/FString::Printf(TEXT("QA-%02d.json"),N)),
    FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM),TEXT("outbrief metadata"))) return;
FScreenshotRequest::RequestScreenshot(false);
PreviewFrame=0;
