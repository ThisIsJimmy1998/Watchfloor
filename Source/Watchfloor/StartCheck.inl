// Private PlanRun. Exercise the real title field, end-of-watch navigation and restart.
const auto Mouse=EKeys::LeftMouseButton;
const auto Press=[&](int At,FKey K,float X=-1,float Y=-1) {
    if(PreviewFrame==At) PlayerOwner->InputKey(FInputKeyEventArgs::CreateSimulated(K,IE_Pressed,1.f));
    if(PreviewFrame!=At+1) return true;
    if(!Require(PlayerOwner->WasInputKeyJustPressed(K),TEXT("start controller input"))) return false;
    if(K==Mouse) { MX=X; MY=Y; }
    PlayerOwner->InputKey(FInputKeyEventArgs::CreateSimulated(K,IE_Released,0.f));
    return true;
};
const float Edge=FMath::Clamp(W*.0215f,14.f,40.f),Mid=W/2,Base=H/2;
if(N==1) {
    if(!Press(1,Mouse,W*.064f+258,Base+185)) return;
    const FKey Digits[]={EKeys::Two,EKeys::One,EKeys::Four,EKeys::Seven,EKeys::Four,EKeys::Eight,EKeys::Three,EKeys::Six,EKeys::Four,EKeys::Seven};
    for(int I=0;I<10;++I) if(!Press(5+I*4,Digits[I])) return;
    if(!Press(45,Mouse,W*.064f+105,Base+260) || PreviewFrame<48) return;
    if(!Require(!Started && !CanLoad && Page==Screen::Brief && SeedEdit && SeedText==TEXT("2147483647") &&
        Notice.Contains(TEXT("2147483646")) && !FPaths::FileExists(*(Store/TEXT("Current.txt"))),TEXT("reject out-of-range seed"))) return;
}
else if(N==2) {
    if(!Press(1,EKeys::BackSpace) || !Press(5,EKeys::Six) || !Press(9,Mouse,W*.064f+105,Base+260)) return;
    if(PreviewFrame==11) Rate=0;
    if(PreviewFrame<16) return;
    if(!Require(Started && CanLoad && Page==Screen::Desk && Game.seed==2147483646 && Game.highWater==0 &&
        !SeedEdit && !Mission.Active,TEXT("all ten seed digits reached the watch"))) return;
}
else if(N==3) {
    if(!Press(1,Mouse,Edge+524,32) || PreviewFrame<12) return;
    if(!Require(Page==Screen::Menu && WatchSummary["rows"].count()>0 && !WatchSummary["score"].has() &&
        !Debrief.object() && !RedOrders.Data.object(),TEXT("live watch stays unscored"))) return;
}
else if(N==4) {
    if(!Press(1,EKeys::Escape)) return;
    if(PreviewFrame==5) {
        if(!Require(Page==Screen::Menu && !WatchSummary.object(),TEXT("dismiss standing"))) return;
        Advance(wf::Day);
        ReviewSlot=Game.save();
    }
    if(!Press(9,Mouse,Mid-340,850) || PreviewFrame<16) return;
    if(!Require(Page==Screen::Log && Game.now==wf::Day-1 && Game.highWater==wf::Day &&
        !ReviewSlot.IsEmpty(),TEXT("review just before close"))) return;
}
else if(N==5 || N==6) {
    if(N==5) {
        if(!Press(1,Mouse,268,H-139)) return;
        // Advancing to 24:00 exits replay immediately, even while paused.
        if(PreviewFrame==5 && !Require(Page==Screen::End && Game.now==wf::Day && Rate==0 &&
            Game.save()==ReviewSlot,TEXT("closed watch restored on + 1 m"))) return;
    } else {
        if(!Press(1,Mouse,Mid-340,850) || !Press(5,EKeys::One)) return;
        if(PreviewFrame==8 && !Require(Page==Screen::Desk && Game.now==wf::Day-1,TEXT("completed watch on map"))) return;
        if(!Press(9,Mouse,Edge+524,32)) return;
    }
    if(!Press(13,Mouse,Mid-160,134) || PreviewFrame<22) return;
    if(!Require(Page==Screen::End && Rate==0 && !Rewinding && Game.now==wf::Day && Game.save()==ReviewSlot &&
        OutTab==2 && RedOrders.Data["stages"].count()==3 && !WatchSummary.object(),TEXT("reopen final OPFOR decisions"))) return;
}
else if(N==7) {
    if(!Press(1,EKeys::Escape) || !Press(5,Mouse,Mid+120,Base-22) || !Press(9,Mouse,Mid+120,Base+72)) return;
    if(PreviewFrame==11) Rate=0;
    if(PreviewFrame<22) return;
    if(!Require(Page==Screen::Desk && !Mission.Active && Game.now==0 && Game.highWater==0 && Game.seed==2147483646 &&
        Board.View["active"].n()>0 && !PanelClosed && Chart.View==0 && !RedOrders.Data.object() &&
        !Debrief.object() && CanLoad && FPaths::FileExists(*(Store/TEXT("Previous.txt"))),TEXT("restart with first PIR rail"))) return;
}
else if(N==8) {
    if(!Press(1,Mouse,W-190,415) || PreviewFrame<12) return;
    if(!Require(Board.Dialog==EBoardDialog::Requirement && Board.Subject==Game.target(Board.View["cards"][0]["id"].s()) &&
        Game.state["seq"].n()==0 && Game.shots.empty() && Game.reports.empty(),TEXT("restarted first requirement"))) return;
}
else {
    UE_LOG(LogTemp,Display,TEXT("Start check completed with 8 frames"));
    UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false);
    return;
}
FScreenshotRequest::RequestScreenshot(false);
PreviewFrame=0;
