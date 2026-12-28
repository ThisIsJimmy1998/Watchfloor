// Optional -WatchPlanningQA -WatchLibraryAlertQA. Drive the real library
// during a pass, delivery and crew sighting in the private QA watch.
Rate=0;
NotifyUntil=0;
const auto Press=[&](FKey InputKey,int At,float X=-1,float Y=-1)
{
    if(PreviewFrame==At)
        PlayerOwner->InputKey(FInputKeyEventArgs::CreateSimulated(InputKey,IE_Pressed,1.f));
    if(PreviewFrame!=At+1) return true;
    MX=X; MY=Y;
    const bool Down=PlayerOwner->WasInputKeyJustPressed(InputKey);
    PlayerOwner->InputKey(FInputKeyEventArgs::CreateSimulated(InputKey,IE_Released,0.f));
    return Require(Down,TEXT("library alert controller input"));
};
if(!Require(PreviewFrame<600,TEXT("library alert timeout"))) return;
if(N>13)
{
    SaveGame();
    if(!Require(CanLoad && Game.shots.size()==2 && Game.reports.empty() &&
        Game.state["airReports"].count()==1,TEXT("library alert save"))) return;
    UE_LOG(LogTemp,Display,TEXT("Library alert check complete"));
    UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false);
    return;
}
if(N==1 || N==5)
{
    if(PreviewFrame==1) {
        if(N==1) {
            Heavy=false; ReviewSeed=42; Start(false); Rate=0;
            Advance(10720.);
            Pir=Game.target("PIR-3");
            OpenSensor(Game.collector("PNEO-4"));
        } else Advance(14785.);
    }
    if(!Press(EKeys::C,29) || PreviewFrame<34 || Pending>=0) return;
    if(!Require(Page==Screen::Feed && Game.shots.size()==size_t(N==1?1:2) &&
        Game.shots.back().available==(N==5),TEXT("delayed and immediate exposures"))) return;
    PreviewFrame=0;
    return;
}
const auto Mouse=EKeys::LeftMouseButton;
const float Left=(W-FMath::Min(W-64,1690.f))*.5f;
if((N==2 || N==6) && !Press(Mouse,1,W-195,H-64)) return;
if(N==3 && !Press(Mouse,1,Left+334,116)) return;
if(N==9 && !Press(EKeys::Escape,1)) return;
if(PreviewFrame==5)
{
    if(N==2) { Advance(14684.); Game.autoCue(14685.); Advance(14685.); }
    if(N==6) Advance(32319.);
    if(N==7) { Game.autoCue(32320.); Advance(32320.); Game.refresh(); }
    if(N==9) {
        Advance(46560.);
        if(!Require(Page==Screen::Library && Game.task(Game.collector("MQ9-1"),Game.target("PIR-3"),false),
            TEXT("return to library and launch"))) return;
        Advance(46679.); Game.autoCue(46680.); Advance(46680.);
    }
    if(N==10) Advance(48479.);
    if(N==11) ReviewTime(46680.);
    if(N==12) { ReturnToLatest(); Rate=0; }
}
// The same point is inert in replay. It must route to the original
// primary action in each of the live states, including Order status.
if((N==4 || N==8 || N==11 || N==13) && !Press(Mouse,7,Left+544,155)) return;
if(PreviewFrame<15 || Library.Job.IsValid()) return;
const bool Visible=N==2 || N==3 || N==7 || N==9 || N==10 || N==12;
const int Tiles=N==6?1:N==7 || N>=9?2:0;
const auto Expected=N==4?Screen::Feed:N==8?Screen::Image:Screen::Library;
if(!Require(Page==Expected && ShowAlert()==Visible && Game.reports.empty() &&
    Game.shots.size()==size_t(N<5?1:2) && Game.state["airReports"].count()==int(N==13) &&
    Library.Rows.Num()==Tiles && Thumbnails.Num()==Tiles && (Game.now<Game.highWater)==(N==11),
    TEXT("library alert visibility and event history"))) return;
for(int I=0;I<Tiles;++I)
    if(!Require(Thumbnails[I] && Library.Rows[I]==1-I,TEXT("library alert delivered contact sheet"))) return;
if(Visible && !Require(Game.cue["actions"][0].s()==(N<4?"operate":N==7?"exploit":"reportAirContact") &&
    (N>=9?Game.cue["until"].n()==48480.:true),TEXT("correct action and deadline"))) return;
if(!Require((N!=3 || Library.OrderPage==0) && (N!=4 || Asset==Game.collector("LEGION-6")) &&
    (N!=8 || (Shot==0 && Picture && Work.BackToLibrary)) &&
    (N!=13 || (Game.state["airReports"][0]["contact"].s()=="AIR-01" &&
                Game.state["airReports"][0]["t"].n()==48479.)),TEXT("library alert button destination"))) return;
FScreenshotRequest::RequestScreenshot(false);
PreviewFrame=0;
