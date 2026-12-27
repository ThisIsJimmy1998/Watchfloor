// -WatchPlanningQA -WatchOrderBoundaryQA reproduces a watch tick that
// replaces a launch button under the pointer. No new scenario events.
Rate=0;
if(N>3) {
    SaveGame();
    const auto Orders=wf::J::parse(Game.save())["record"]["orders"];
    if(!Require(Orders.count()==1 && Orders[0]["pir"].s()=="PIR-4" &&
        Orders[0]["asset"].s()=="MQ9-1" && Orders[0]["profile"].s()=="close" &&
        Orders[0]["t"].n()==9000. && Game.shots.empty() && Game.reports.empty(),
        TEXT("only the confirmed order was recorded"))) return;
    UE_LOG(LogTemp,Display,TEXT("Order boundary check completed with 3 frames"));
    UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false);
    return;
}
const FString Before=TEXT("PIR-3/MQ9-1/close/Launch"),After=TEXT("PIR-4/MQ9-1/close/Launch");
if(N==1 && PreviewFrame==1) {
    Heavy=false; ReviewSeed=42; Start(false); Rate=0;
    if(!Require(Started && CanLoad && Game.now==0.,TEXT("order boundary watch"))) return;
    Advance(8999.);
    Page=Screen::Plan;
    OpenBoard(EBoardDialog::Aircraft,-1,Game.collector("MQ9-1"));
}
if(N==1 && PreviewFrame==4) Board.DialogScroll=Board.DialogLimit;
if(N>=2 && PreviewFrame==3)
    PlayerOwner->InputKey(FInputKeyEventArgs::CreateSimulated(EKeys::LeftMouseButton,IE_Pressed,1.f));
if(N>=2 && PreviewFrame==4) {
    const auto* Hit=Board.OrderButtons.Find(N==2?Before:After);
    if(!Require(Hit && PlayerOwner->WasInputKeyJustPressed(EKeys::LeftMouseButton),
        TEXT("prior launch button and input"))) return;
    MX=Hit->X+Hit->Z*.5f; MY=Hit->Y+Hit->W*.5f;
    PlayerOwner->InputKey(FInputKeyEventArgs::CreateSimulated(EKeys::LeftMouseButton,IE_Released,0.f));
    // The new requirement arrives between input polling and this HUD draw.
    if(N==2) Advance(9000.);
}
if(PreviewFrame<9) return;
if(!Require(Board.Dialog==EBoardDialog::Aircraft && Game.state["seq"].n()==(N==3?1:0) &&
    Game.now==(N==1?8999.:9000.),TEXT("no order for a different row"))) return;
if(N==1 && !Require(Board.OrderButtons.Contains(Before) && !Board.OrderButtons.Contains(After),
    TEXT("PIR-3 is the last button"))) return;
if(N==2 && !Require(Board.OrderButtons.Contains(After) && Notice.StartsWith(TEXT("Tasking changed.")),
    TEXT("PIR-4 replaced the button and stale input was rejected"))) return;
FScreenshotRequest::RequestScreenshot(false);
PreviewFrame=0;
