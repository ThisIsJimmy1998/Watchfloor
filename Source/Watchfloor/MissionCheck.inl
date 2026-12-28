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
const auto Seek=[&](int I,int Step,float Part)
{
    return Press(Mouse,Step,Layout.Progress(I)+(Layout.Chapter-12)*Part,Layout.Bottom+39);
};
if(N==1)
{
    if(PreviewFrame==1) { Heavy=false; ReviewSeed=42; Start(false); }
    for(const FKey& K:{EKeys::N,EKeys::Four,EKeys::F5,EKeys::H})
        if(!Press(K,2)) return;
    if(PreviewFrame==6 && !Require(Mission.Active && Mission.Sequence.Running && Mission.Sequence.Age>0,
        TEXT("automatic briefing playback"))) return;
    if(!Press(EKeys::M,6) || !Press(Mouse,9,Layout.Side+87,Layout.Bottom+22) || !Seek(0,12,.32f)) return;
    if(PreviewFrame==9 && !Require(Mission.Sequence.Muted && Mission.Sequence.Running &&
        VoiceIndex<0 && Mission.Sequence.QueuedBytes==0,TEXT("mute keeps subtitle clock"))) return;
}
if(N==2)
{
    if(!Press(EKeys::Right,1) || !Press(EKeys::SpaceBar,4) ||
        !Press(Mouse,8,Layout.X+91,Layout.Bottom+27) || !Seek(1,13,.54f)) return;
    if(PreviewFrame==7 && !Require(Mission.Sequence.Index==1 && !Mission.Sequence.Running,
        TEXT("pause from keyboard"))) return;
    if(PreviewFrame==11 && !Require(Mission.Sequence.Running,TEXT("resume from transport"))) return;
}
if(N==3)
{
    if(!Press(EKeys::Left,1) || !Press(Mouse,4,Layout.Side+121,Layout.Tile(1)+45) ||
        !Press(EKeys::C,7) || !Press(Mouse,10,Layout.Side+27,Layout.Bottom+13) || !Seek(2,14,.66f)) return;
    if(PreviewFrame==4 && !Require(!Mission.Sequence.Index,TEXT("previous briefer"))) return;
    if(PreviewFrame==10 && !Require(Mission.Sequence.Index==2 && !Mission.Sequence.Captions,
        TEXT("switch speaker and toggle captions"))) return;
}
if(N==4) {
    if(!Press(EKeys::Enter,1)) return;
    if(PreviewFrame==3)
    {
        if(!Require(!Mission.Active && Rate==1 && Game.now==0.,TEXT("fresh handover before first clock tick"))) return;
        Rate=0;
    }
}
if(N==5) {
    if(!Press(Mouse,1,Edge+408,32) || !Press(Mouse,5,Layout.X+156,Layout.Top+128) ||
        !Press(Mouse,9,Layout.X+156,Layout.Top+128) || !Seek(0,13,.71f)) return;
    if(PreviewFrame==8 && !Require(Mission.Active && !Mission.Sequence.Running,TEXT("pause replay"))) return;
    if(PreviewFrame==12 && !Require(Mission.Sequence.Running,TEXT("resume replay"))) return;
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
const auto& Cue=Mission.Sequence;
const auto* Face=Showing?BriefCamera(Index,Cue.Age,Cue.Running && Cue.Receiving()):nullptr;
if(Showing && !Require(Index==(N==5?0:N-1) && Mission.Fresh==(N<=3) && Cue.Running && Cue.Captions &&
    Cue.Receiving() && Cue.Visible()>8 && Cue.Visible()<int(Cue.Times[Index].size()) &&
    VoiceIndex==Index && !Cue.Muted && !Cue.VoiceFault && Cue.QueuedBytes>0 && !Cue.Meter.empty() &&
    Mission.Data["speakers"][Index]["line"].str()==CallData[Index]["line"].str() &&
    Face && Face->GetSizeX()>=960 && Face->GetSizeY()>=540 &&
    Mission.Lines.Num()>0 && Mission.Wrapped==Index,TEXT("active speaker, artwork and timed captions"))) return;
if(!Showing && !Require(PanelClosed==(N==7) && VoiceIndex<0 && !CallAudio && CallFrames.IsEmpty() &&
    !Face && Chart.View==0 && Board.Scroll==0 &&
    Board.View["active"].n()>0,TEXT("first PIR rail and restored theatre"))) return;
if(N==7 && !Require(Globe.Longitude<124.9 && Board.Dialog==EBoardDialog::Requirement &&
    Board.Subject==Game.target(Board.View["cards"][0]["id"].s()),TEXT("globe input and first requirement"))) return;
const auto Data=wf::obj({{"step",N},{"time",Game.now},{"high",Game.highWater},{"rate",Rate},{"index",Index},
    {"active",Mission.Active},{"fresh",Mission.Fresh},{"rail",!PanelClosed},{"longitude",Globe.Longitude},
    {"font",Mission.Font},{"lines",Mission.Lines.Num()},{"portrait",Face!=nullptr},
    {"age",Cue.Age},{"end",Showing?Cue.End():0},{"shown",Showing?Cue.Visible():0},
    {"queued",Cue.QueuedBytes},{"voice",VoiceIndex},
    {"chars",Showing?int(Cue.Times[Index].size()):0},{"speaking",Cue.Running}}).dump();
if(!Require(FFileHelper::SaveStringToFile(Data,*(Store/FString::Printf(TEXT("QA-%02d.json"),N)),
    FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM),TEXT("mission metadata"))) return;
FScreenshotRequest::RequestScreenshot(false);
PreviewFrame=0;
