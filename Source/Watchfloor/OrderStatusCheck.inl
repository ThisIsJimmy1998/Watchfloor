// Opt in using -WatchPlanningQA -WatchOrderStatusQA, in a fresh PlanRun.
Rate=0;
NotifyUntil=0;
const auto Press=[&](FKey InputKey,int Frame,float X=-1,float Y=-1) {
    if(PreviewFrame==Frame) PlayerOwner->InputKey(FInputKeyEventArgs::CreateSimulated(InputKey,IE_Pressed,1.f));
    if(PreviewFrame!=Frame+1) return true;
    const bool Received=PlayerOwner->WasInputKeyJustPressed(InputKey);
    MX=X; MY=Y;
    PlayerOwner->InputKey(FInputKeyEventArgs::CreateSimulated(InputKey,IE_Released,0.f));
    return Require(Received,TEXT("order input"));
};
if(!Require(PreviewFrame<900,TEXT("order timeout"))) return;
if(N>16) {
    SaveGame();
    if(!Require(CanLoad && Game.now==85110. && Game.highWater==Game.now &&
        Game.shots.size()==3 && Game.reports.empty() && Game.shots[2].data["availableAt"].n()==106710. &&
        !FPaths::FileExists(Slot/TEXT("Frame-0001.png")) && FPaths::FileExists(Slot/TEXT("Frame-0002.png")) &&
        FPaths::FileExists(Slot/TEXT("Frame-0003.png")),TEXT("order files and day boundary"))) return;
    UE_LOG(LogTemp,Display,TEXT("Order status check completed with 13 frames"));
    UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false);
    return;
}
const int Decisions=N<5?1:N<14?2:3;
if(N==1 || N==5 || N==14) {
    if(PreviewFrame==1) {
        if(N==1) { Heavy=false; ReviewSeed=42; Start(false); Rate=0; }
        Advance(N==1?10614.:N==5?10720.:85110.);
        Pir=Game.target(N==1?"PIR-2b":"PIR-3");
        OpenSensor(Game.collector(N==14?"SKYSAT-C3":"PNEO-4"));
    }
    if(!Press(EKeys::C,29)) return;
    if(PreviewFrame<35 || Pending>=0) return;
    if(!Require(Page==Screen::Feed && !Picture && int(Game.shots.size())==Decisions &&
        !Game.shots.back().available && Game.shots.back().data["bumped"].b()==(N==1),TEXT("real vendor shutter"))) return;
    PreviewFrame=0; return;
}
if(PreviewFrame==1) {
    if(N==8) Advance(32319.99);
    if(N==9) { Advance(32320.); Game.refresh(); }
    if(N==12) ReviewTime(10613.);
    if(N==13) { ReturnToLatest(); Rate=0; }
}
const float Left=(W-FMath::Min(W-64,1690.f))*.5f;
if((N==2 || N==6 || N==15) && !Press(EKeys::LeftMouseButton,1,W-195,H-64)) return;
if((N==3 || N==7 || N==11 || N==16) && !Press(EKeys::LeftMouseButton,1,Left+346,115)) return;
if((N==4 || N==10) && !Press(EKeys::Escape,1)) return;
if(PreviewFrame<12) return;
const bool Orders=N==3 || (N>=7 && N<=9) || N==11 || N==16;
const bool Delivered=N==10 || N==13 || N==15;
const int Tiles=Delivered?1:0;
if(!Require(Page==Screen::Library && Library.OrderPage==(Orders?0:INDEX_NONE) &&
    !Picture && !ReferenceFrame && !Work.Editor && Pending<0 && Game.reports.empty() &&
    int(Game.shots.size())==(N==12?0:Decisions) && int(Game.state["seq"].n())==Decisions &&
    Thumbnails.Num()==Tiles && Library.Rows.Num()==Tiles && Library.Metadata.Num()==Tiles,
    TEXT("order screen or early pixels"))) return;
if(Delivered && Library.Job.IsValid()) return;
if(Delivered && !Require(Thumbnails[0] && Library.Rows[0]==1 && Game.shots[1].available,TEXT("released image"))) return;
FScreenshotRequest::RequestScreenshot(false);
PreviewFrame=0;
