// Opt in with -WatchPlanningQA -WatchOperationsLinksQA. Only set up the
// starting tab, time and scroll position. All actions use the player input.
Rate=0;
if(N>12)
{
    SaveGame();
    const auto Record=wf::J::parse(Game.save())["record"];
    if(!Require(!Record["orders"].count() && !Record["shots"].count() && !Record["reports"].count() &&
        Game.now==27000. && Game.highWater==Game.now,TEXT("operation navigation is read-only"))) return;
    UE_LOG(LogTemp,Display,TEXT("Operations links check completed with 12 frames"));
    UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false);
    return;
}
if(PreviewFrame==1)
{
    if(N==1) {
        Heavy=false; ReviewSeed=42; Start(false); Rate=0;
        if(!Require(Started && CanLoad && Game.now==0.,TEXT("operations watch"))) return;
    }
    if(N<=6 || N==11) {
        OpenBoard(EBoardDialog::Closed);
        PanelClosed=true;
        Chart.Expanded=N==5;
        if(N==1) OpenLogTab(0,TEXT("pir_issued-0-1"));
        if(N==2) OpenLogTab(4);
        if(N==3 || N==4) {
            if(N==3) Advance(2400.);
            Pir=Game.target("PIR-2"); OpenLogTab(3,TEXT("UMBRA-07"));
        }
        if(N==5) OpenLogTab(6,TEXT("PIR-1"));
        if(N==6 || N==11) {
            if(N==6) Advance(8999.);
            else ReviewTime(8999.);
            OpenLogTab(2,TEXT("MQ9-1"));
        }
    }
    if(N==8) Board.DialogScroll=Board.DialogLimit;
    if(N==9) Advance(9000.);
    if(N==10) Advance(27000.);
}
if(N!=9 && N!=10) {
    const auto Mouse=EKeys::LeftMouseButton;
    if(PreviewFrame==3) PlayerOwner->InputKey(FInputKeyEventArgs::CreateSimulated(Mouse,IE_Pressed,1.f));
    if(PreviewFrame==4) {
        if(!Require(PlayerOwner->WasInputKeyJustPressed(Mouse),TEXT("operations button input"))) return;
        const int Column=(N==6 || N==11)?2:N==4?1:0;
        MX=FMath::Min(W*.397f,716.f)+100+Column*210; MY=H-233;
        if(N==7 || N==8) { MX=W*.5f-339; MY=N==7?454.f:765.f; }
        if(N==12) { MX=W*.5f-360; MY=H*.5f+74; }
        PlayerOwner->InputKey(FInputKeyEventArgs::CreateSimulated(Mouse,IE_Released,0.f));
    }
}
if(PreviewFrame<9) return;
if(!Require(!Chart.Expanded && Game.state["seq"].n()==0 && Game.shots.empty() && Game.reports.empty(),
    TEXT("no order on navigation"))) return;
if(N==1 && !Require(Board.Dialog==EBoardDialog::Requirement && Board.Subject==Game.target("PIR-2") &&
    Board.View["subject"]["id"].s()=="PIR-2",TEXT("log opens the actual requirement"))) return;
if((N==2 || N==4) && !Require(Page==Screen::Desk && !PanelClosed && Board.Scroll==0 &&
    Board.Dialog==EBoardDialog::Closed,TEXT("brief and change PIR show the list"))) return;
if(N==3) {
    const auto Rows=Board.View["passes"];
    bool Found=false;
    for(const auto& Pass:Rows.items())
        if(Pass["id"].str()==PlannedPass) Found=Pass["asset"].s()=="UMBRA-07" && Pass["down"].b();
    if(!Require(Board.Dialog==EBoardDialog::Plan && Found && Board.DialogScroll>0 &&
        Board.Collector<0 && Game.now==2400.,TEXT("selected unavailable pass without jumping"))) return;
}
if(N==5 && !Require(Board.Dialog==EBoardDialog::Plan && Board.Subject==Game.target("PIR-1") &&
    PlannedPass.IsEmpty(),TEXT("threat opens this PIR's options"))) return;
if(N>=6 && !Require(Board.Dialog==EBoardDialog::Aircraft && Board.Collector==Game.collector("MQ9-1") &&
    Board.View["plane"]["id"].s()=="MQ9-1",TEXT("crew opens selected aircraft"))) return;
if(N>=7 && N<=10) {
    const auto& Keys=Board.Forecasts;
    if(!Require(Keys.Contains(TEXT("PIR-2/MQ9-1/close"))==(N<10) &&
        Keys.Contains(TEXT("PIR-3/MQ9-1/close"))==(N>7) && Keys.Num()==((N==7||N==10)?1:2),
        TEXT("expanded forecasts survive reordering and retire on deadline"))) return;
}
if(N==11 && !Require(Game.now==8999. && Game.highWater==27000.,TEXT("historical guard"))) return;
if(N==12 && !Require(Game.now==Game.highWater && Game.now==27000.,TEXT("return to live forecast"))) return;
FScreenshotRequest::RequestScreenshot(false);
PreviewFrame=0;
