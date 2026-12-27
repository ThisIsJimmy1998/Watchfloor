// Explicit -WatchTrackQA runs in a separate private save and never opens
// the user's current exercise. Use real input and the public watch model.
void ACoralHUD::RunTrackCheck()
{
    MX=MY=-1;
    const auto Check=[&](bool Good,const TCHAR* What){
        if(!Good) {
            const auto Why=FString::Printf(TEXT("Track test failed at %d.%d, %s"),PreviewStep,PreviewFrame,What);
            UE_LOG(LogTemp,Error,TEXT("%s"),*Why);
            FFileHelper::SaveStringToFile(Why,*(Store/TEXT("Failure.txt")));
            UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false);
        }
        return Good;
    };
    if(!Check(Pending<0 && Game.shots.empty() && Game.reports.empty(),TEXT("unexpected evidence"))) return;
    if(FScreenshotRequest::IsScreenshotRequested()) return;
    if(++PreviewFrame==1) ++PreviewStep;
    const int N=PreviewStep;
    // Both 16:10 sizes share the 1440 x 900 design viewport. Keep the
    // original 16:9 run intact and add the en-route and search states here.
    const bool Compact=FMath::Abs(W-1440.f)<1.f && FMath::Abs(H-900.f)<1.f;
    const int FinalStep=Compact?19:15;
    const bool Transit=Compact && N>=13 && N<=15;
    const bool WaitingFeed=Compact && N==14;
    const bool Searching=Compact && N==16;
    if(N>FinalStep) {
        SaveGame();
        const auto Orders=wf::J::parse(Game.save())["record"]["orders"];
        if(!Check(Orders.count()==2 && Orders[1]["crew"].s()=="reject" && Orders[1]["asset"].s()=="MQ9-2",
            TEXT("one collection order and one crew direction"))) return;
        UE_LOG(LogTemp,Display,TEXT("Track check completed with %d frames and one crew direction"),FinalStep);
        UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false);
        return;
    }
    if(PreviewFrame==1) {
        if(N==1) {
            Heavy=false; ReviewSeed=42; Start(false); Rate=0; ResumeRate=4;
            if(!Check(Started && Game.seed==42 && Game.now==0 && CanLoad,TEXT("new isolated watch"))) return;
        }
        if(N==13) {
            // One ordinary flight supplies both the current search and its history.
            if(!Check(Game.task(Game.collector("MQ9-2"),Game.target("PIR-1")),TEXT("moving target order"))) return;
            Game.advance(Compact?600.:14500.);
        }
        if(Searching) Game.advance(7200.);
        if(Compact && N==17) Game.advance(6700.);
        if(N==FinalStep-1) ReviewTime(7800.);
        if(N==FinalStep) ReviewTime(14500.);
    }
    const auto Press=[&](int At,FKey ButtonKey,float X=-1,float Y=-1) {
        if(PreviewFrame==At) PlayerOwner->InputKey(FInputKeyEventArgs::CreateSimulated(ButtonKey,IE_Pressed,1.f));
        if(PreviewFrame>At && PreviewFrame<=At+3) { MX=X; MY=Y; }
        if(PreviewFrame!=At+1) return true;
        const bool Seen=PlayerOwner->WasInputKeyJustPressed(ButtonKey);
        PlayerOwner->InputKey(FInputKeyEventArgs::CreateSimulated(ButtonKey,IE_Released,0.f));
        return Check(Seen,TEXT("input was not received"));
    };
    const auto Mouse=EKeys::LeftMouseButton;
    const auto Box=TrackBounds();
    const float R=Box.X+Box.W,Centre=Box.Y+41;
    const float ShiftX=W*.5f-800.f;
    if(N==2 && !Press(1,Mouse,671+ShiftX,405)) return;
    if(N==3 && !Press(1,Mouse,R-84,Centre)) return;
    if(N==4 && (!Press(1,EKeys::Escape) || !Press(4,Mouse,R-22,Centre))) return;
    if(N==5 && (!Press(1,EKeys::Tab) || !Press(4,EKeys::SpaceBar))) return;
    if(N==6 && !Press(1,Mouse,65,403)) return;
    if(N==7 && !Press(1,Mouse,826+ShiftX,536)) return;
    if(N==8 && !Press(1,Mouse,R-180,Centre)) return;
    if(N==9 && !Press(1,EKeys::Escape)) return;
    if(N==10 && Compact) {
        // The steps cover the default CAPELLA-14 point in 16:10. Zoom
        // out once and use its new independent, projected screen position.
        if(!Press(1,EKeys::Hyphen,720,450) || !Press(5,Mouse,875,687)) return;
    }
    else if(N==10 && !Press(1,Mouse,986,731)) return;
    if(N==11 && !Press(1,Mouse,65,345)) return;
    // The Collect tab is open after returning from the previous feed.
    // At zero elapsed time the first row runs from y=393 through y=461.
    if(N==12 && Compact) {
        if(!Press(1,Mouse,1160,427)) return;
        if(PreviewFrame==5 && !Check(Chart.Pick.Selected==Game.collector("MQ9-1") &&
            Board.View["track"]["id"].s()=="MQ9-1" && Page==Screen::Plan &&
            Board.Dialog==EBoardDialog::Closed,TEXT("collector row did not select its card"))) return;
    }
    if(N==12 && !Press(Compact?6:1,Mouse,721+ShiftX,405)) return;
    if(N==12) {
        // Save with an ordinary map selection distinct from the active sensor.
        // Clear the card, verify compatibility, then load the real quick save.
        if(!Press(10,EKeys::F5) || !Press(13,Mouse,R-22,Centre) || !Press(19,EKeys::F9)) return;
        if(PreviewFrame==12 && !Check(Shelf.Rows.Num()==1 && Shelf.Rows[0].Meta["quick"].b() &&
            Shelf.Rows[0].Meta["view"]["track"].s()=="MQ9-2" && Asset!=Game.collector("MQ9-2"),
            TEXT("quick save did not preserve an independent selection"))) return;
        if(PreviewFrame==16 || PreviewFrame==17) {
            if(!Check(Chart.Pick.Selected==INDEX_NONE && Shelf.Rows.Num()==1,TEXT("selection not cleared"))) return;
            // Exercise the load path with older and absent identifiers using
            // private in-memory metadata. The actual F5 entry stays untouched.
            auto Trial=Shelf.Rows[0];
            Trial.Meta=wf::J::parse(Trial.Meta.dump());
            auto Options=Trial.Meta["view"];
            if(!Check(Options.object(),TEXT("missing quick save view"))) return;
            if(PreviewFrame==16) Options.value->AsObject()->RemoveField(TEXT("track"));
            else Options.set(TEXT("track"),"ABSENT-COLLECTOR");
            if(!Check(LoadSnapshot(Trial) && Rate==1 && Game.now==0. && Chart.Pick.Selected==INDEX_NONE &&
                Page==Screen::Plan && !PanelClosed,TEXT("old or missing collector changed the chart"))) return;
            Rate=0;
        }
        if(PreviewFrame==21) {
            if(!Check(NotifyUntil<=Elapsed,TEXT("stale save confirmation after F9"))) return;
            if(!Check(Rate==1 && ResumeRate==1 && Game.now==0. && Game.highWater==0. &&
                Chart.Pick.Selected==Game.collector("MQ9-2") && Asset!=Chart.Pick.Selected &&
                Page==Screen::Plan && !PanelClosed && Board.View["track"]["id"].s()=="MQ9-2" &&
                !wf::J::parse(Game.save())["record"]["orders"].count(),
                TEXT("F9 failed to restore the independent collector card"))) return;
            Rate=0;
        }
        if(PreviewFrame<26) return;
    }
    if(!Compact && N==13) {
        // At t=14500 the MQ-9A 02 fuselage is drawn over PIR-1. Clear
        // the restored card first, so only a real hit can reopen it.
        if(!Press(2,Mouse,R-22,Centre) || !Press(6,Mouse,690,306)) return;
        if(PreviewFrame==5 && !Check(Chart.Pick.Selected==INDEX_NONE,TEXT("card did not close"))) return;
    }
    if(WaitingFeed && !Press(1,Mouse,R-180,Centre)) return;
    if(Compact && N==15 && !Press(1,EKeys::Escape)) return;
    if(N==FinalStep && !Press(5,Mouse,R-284,Centre)) return;
    if(PreviewFrame<12) return;
    const int Chosen=Chart.Pick.Selected;
    const auto Card=Board.View["track"];
    const int Two=Game.collector("MQ9-2"),Three=Game.collector("MQ9-3");
    const int Expected=(N==2 || N==3 || N>=12)?Two:N==5?Game.collector("MQ9-1"):
        N>=7 && N<=9?Three:N==10?Game.collector("CAPELLA-14"):INDEX_NONE;
    if(!Check(Chosen==Expected && (N!=10 || Expected>=7) &&
        (Chosen<0 || Card["id"].s()==Game.assets[Chosen].uid),TEXT("chart selection"))) return;
    if(!Check((N==8 || WaitingFeed?Page==Screen::Feed:Page==Screen::Desk || Page==Screen::Plan) &&
        (N!=8 || Asset==Three) && Board.Dialog==(N==3?EBoardDialog::Aircraft:EBoardDialog::Closed),
        TEXT("sensor, tasking and map return"))) return;
    const double Latest=N<13?0.:Transit?600.:Searching?7800.:14500.;
    if(!Check(Rate==0 && ResumeRate==(N>=8?1:4) && Game.now==(N==FinalStep-1?7800.:Latest) &&
        Game.highWater==Latest,TEXT("selection changed the watch clock"))) return;
    if(Compact && N==10 && !Check(!Globe.Whole && FMath::Abs(Globe.Range-352.5)<.01,TEXT("Earth surface zoom"))) return;
    if(Transit && !Check(Card["feed"].s()=="Standby" && Card["word"].s()=="Retask" &&
        !Card["commands"].count(),TEXT("transit card"))) return;
    if(WaitingFeed && !Check(Asset==Two && !Game.camera(Two).live && Scene<0,TEXT("standby imagery"))) return;
    if(Searching && !Check(Card["commands"].count()==2 && Card["commands"][0]["word"].s()=="hold" &&
        Card["commands"][1]["word"].s()=="datum",TEXT("both search commands"))) return;
    if(N==FinalStep-2 && !Check(Card["commands"][0]["word"].s()=="reject",TEXT("current contact"))) return;
    if(N==FinalStep-1 && !Check(!Card["commands"].count(),TEXT("crew orders during replay"))) return;
    const auto Row=wf::obj({{"step",N},{"t",Game.now},{"picked",Chosen},{"track",Card},{"rate",Rate},
        {"high",Game.highWater},{"asset",Asset},{"range",Globe.Range},{"resume",ResumeRate},{"x",Box.X},{"y",Box.Y},{"w",Box.W},{"h",Box.H}}).dump();
    if(!Check(FFileHelper::SaveStringToFile(Row,*(Store/FString::Printf(TEXT("QA-%02d.json"),N)),
        FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM),TEXT("metadata"))) return;
    FScreenshotRequest::RequestScreenshot(false);
    PreviewFrame=0;
}
