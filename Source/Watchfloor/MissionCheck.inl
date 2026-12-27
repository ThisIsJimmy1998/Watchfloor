// -WatchPlanningQA -WatchMissionQA. This path uses the real controller,
// a new private watch and the player's live first-run gate.
if(!Require(PreviewFrame<300,TEXT("mission input timeout"))) return;
if(N>7)
{
    const FString Prior=Slot;
    SaveGame(); Start(true);
    if(!Require(Slot==Prior && Page==Screen::Desk && !Mission.Active && CanLoad && Game.now==0. &&
        Game.highWater==0. && Rate==1 && Game.shots.empty() && Game.reports.empty(),
        TEXT("resume does not rebrief or change the exercise"))) return;
    Rate=0;
    UE_LOG(LogTemp,Display,TEXT("Mission check completed with 7 frames"));
    UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false);
    return;
}
const auto Press=[&](FKey K,int At,float X=-1,float Y=-1)
{
    if(PreviewFrame==At) PlayerOwner->InputKey(FInputKeyEventArgs::CreateSimulated(K,IE_Pressed,1.f));
    if(PreviewFrame!=At+1) return true;
    if(!Require(PlayerOwner->WasInputKeyJustPressed(K),TEXT("mission controller input"))) return false;
    if(K==EKeys::LeftMouseButton) { MX=X; MY=Y; }
    PlayerOwner->InputKey(FInputKeyEventArgs::CreateSimulated(K,IE_Released,0.f));
    return true;
};
const WatchMission::FLayout Layout(W,H);
const auto Mouse=EKeys::LeftMouseButton;
const float Edge=FMath::Clamp(W*.0215f,14.f,40.f);
if(N==1)
{
    if(PreviewFrame==1) { Heavy=false; ReviewSeed=42; Start(false); }
    for(const FKey& K:{EKeys::N,EKeys::Four,EKeys::F5,EKeys::H})
        if(!Press(K,2)) return;
    if(!Press(EKeys::Enter,6)) return;
}
if(N==2 && (!Press(EKeys::Right,1) || !Press(Mouse,5,Layout.X+99,Layout.Top+196))) return;
if(N==3 && (!Press(EKeys::Left,1) || !Press(Mouse,5,Layout.X+2*Layout.Chapter+35,Layout.Bottom+26) ||
    !Press(EKeys::SpaceBar,9))) return;
if(N==4) {
    if(!Press(EKeys::Enter,1)) return;
    if(PreviewFrame==3)
    {
        if(!Require(!Mission.Active && Rate==1 && Game.now==0.,TEXT("fresh handover before first clock tick"))) return;
        Rate=0;
    }
}
if(N==5) {
    if(!Press(Mouse,1,Edge+408,32) || !Press(Mouse,5,Layout.X+Layout.Span-355,Layout.Y+20) ||
        !Press(Mouse,9,Layout.X+Layout.Span-355,Layout.Y+20) || !Press(EKeys::Enter,13)) return;
    if(PreviewFrame==8 && !Require(Mission.Active && Mission.Sequence.Running,TEXT("play briefing"))) return;
}
if(N==6 && !Press(EKeys::Escape,1)) return;
if(N==7)
{
    if(PreviewFrame<4) {MX=W*.5f; MY=H*.6f;}
    if(!Press(EKeys::Left,1) || !Press(Mouse,5,W-190,415)) return;
}
if(PreviewFrame<(N==4?30:18)) return;
const bool Showing=N<=3 || N==5;
if(!Require(Game.now==0. && Game.highWater==0. && Page==Screen::Desk && Mission.Active==Showing &&
    Rate==(N<=3?1:0) && !Chart.Hidden && !Chart.Snapshot && Game.state["seq"].n()==0 &&
    Game.shots.empty() && Game.reports.empty() && Shelf.Rows.IsEmpty(),TEXT("mission owns clock and input"))) return;
const int Index=Showing?Mission.Sequence.Index:-1;
if(Showing && !Require(Index==(N==5?0:N-1) && Mission.Fresh==(N<=3) && !Mission.Sequence.Running &&
    !Mission.Sequence.Receiving() && MissionFace && MissionFace->GetSizeX()==1536 && MissionFace->GetSizeY()==1024 &&
    Mission.Lines.Num()>0 && Mission.Lines.Num()*Mission.Font*1.4f<=250.f,TEXT("channel, artwork and complete transmission"))) return;
if(!Showing && !Require(PanelClosed==(N==7) && !MissionFace && Chart.View==0 && Board.Scroll==0 &&
    Board.View["active"].n()>0,TEXT("first PIR rail and restored theatre"))) return;
if(N==7 && !Require(Globe.Longitude<124.9 && Board.Dialog==EBoardDialog::Requirement &&
    Board.Subject==Game.target(Board.View["cards"][0]["id"].s()),TEXT("globe input and first requirement"))) return;
const auto Data=wf::obj({{"step",N},{"time",Game.now},{"high",Game.highWater},{"rate",Rate},{"index",Index},
    {"active",Mission.Active},{"fresh",Mission.Fresh},{"rail",!PanelClosed},{"longitude",Globe.Longitude},
    {"font",Mission.Font},{"lines",Mission.Lines.Num()},{"portrait",MissionFace!=nullptr}}).dump();
if(!Require(FFileHelper::SaveStringToFile(Data,*(Store/FString::Printf(TEXT("QA-%02d.json"),N)),
    FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM),TEXT("mission metadata"))) return;
FScreenshotRequest::RequestScreenshot(false);
PreviewFrame=0;
