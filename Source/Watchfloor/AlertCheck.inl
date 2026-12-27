// Opt-in -WatchPlanningQA -WatchAlertQA. No collection or decision beyond
// the initial test order. Odd steps open a live alert. Even steps close it.
Rate=0;
if(N>8)
{
    SaveGame();
    UE_LOG(LogTemp,Display,TEXT("Alert check completed with 8 frames"));
    UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false);
    return;
}
constexpr int At[]={6180,6480,9000,23400};
constexpr const char* Target[]={"PIR-2b","PIR-2b","PIR-4","PIR-2"};
const int Case=(N-1)/2;
const bool Opening=(N%2)==1;
const FKey PressKey=Opening?EKeys::LeftMouseButton:EKeys::Escape;
if(PreviewFrame==1 && Opening)
{
    if(N==1)
    {
        Heavy=false; ReviewSeed=42; Start(false); Rate=0;
        if(!Require(Started && CanLoad && Game.now==0. && Game.task(Game.collector("RQ170-1"),Game.target("PIR-2b")),
            TEXT("crew order"))) return;
    }
    Page=Screen::Desk; PanelClosed=true; Chart.Expanded=N==5;
    Advance(At[Case]-1.); Advance(Game.nextEvent());
    if(!Require(Game.now==At[Case] && ShowAlert() && Game.cue["pir"].s()==Target[Case] &&
        Game.cue["actions"][N==7?1:0].s()==(N==1?"task":"requirement"),TEXT("expected alert and action"))) return;
}
if(PreviewFrame==2) PlayerOwner->InputKey(FInputKeyEventArgs::CreateSimulated(PressKey,IE_Pressed,1.f));
if(PreviewFrame==3)
{
    if(!Require(PlayerOwner->WasInputKeyJustPressed(PressKey),TEXT("alert controller input"))) return;
    if(Opening) { MX=N==7?274.f:118.f; MY=H-133.f; }
    PlayerOwner->InputKey(FInputKeyEventArgs::CreateSimulated(PressKey,IE_Released,0.f));
}
if(PreviewFrame<9) return;
const auto Expected=!Opening?EBoardDialog::Closed:N==1?EBoardDialog::Aircraft:EBoardDialog::Requirement;
if(!Require(Board.Dialog==Expected && PanelClosed && !Chart.Expanded && !Game.cue.object() &&
    Page==(N<3?Screen::Plan:Screen::Desk) && Rate==0 && Game.now==At[Case] && Game.highWater==Game.now &&
    Game.state["seq"].n()==1 && Game.shots.empty() && Game.reports.empty(),TEXT("read-only alert routing"))) return;
if(N==1 && !Require(Board.Collector==Game.collector("RQ170-1") && Board.View["plane"]["id"].s()=="RQ170-1" &&
    Board.View["routes"].count()==4,TEXT("aircraft-specific choices"))) return;
if(Opening && N>1)
{
    const auto Parent=N==5?"PIR-4":"PIR-2";
    if(!Require(Board.Subject==Game.target(Target[Case]) && Board.View["subject"]["id"].s()==Target[Case] &&
        Board.Read.ContainsByPredicate([&](const auto& Item){return Item.s()==Parent;}),TEXT("brief and read state"))) return;
}
FScreenshotRequest::RequestScreenshot(false);
PreviewFrame=0;
