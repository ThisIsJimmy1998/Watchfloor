// The real chart and sensor controls, in a private paused exercise. One
// departure, one live intercept, no response or collection on the operator's behalf.
void ACoralHUD::RunMapCheck()
{
    MX=MY=-1;
    const auto Require=[&](bool Good,const TCHAR* LabelText)
    {
        if(!Good)
        {
            const FString Why=FString::Printf(TEXT("Map test failed at %d, %s"),PreviewStep,LabelText);
            UE_LOG(LogTemp,Error,TEXT("%s"),*Why);
            FFileHelper::SaveStringToFile(Why,*(Store/TEXT("Failure.txt")));
            UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false);
        }
        return Good;
    };
    if(!Require(Pending<0 && Game.shots.empty() && Game.reports.empty(),TEXT("unplanned shutter"))) return;
    if(FScreenshotRequest::IsScreenshotRequested()) return;
    if(++PreviewFrame==1) ++PreviewStep;
    const int N=PreviewStep;
    if(N>42)
    {
        ReviewTime(Game.highWater);
        if(!Require(Game.now==15210 && Game.state["intercepts"].count()==1 &&
            !Game.state["intercepts"][0]["choice"].has() && Shelf.Rows.Num()==2,
            TEXT("unchanged watch after layer inspection"))) return;
        SaveGame();
        // A second, nested test watch cannot overwrite the map run,
        // screenshots, player settings or snapshot slots just verified.
        Store=Store/TEXT("Playback");
        Slot.Reset();
        IFileManager::Get().MakeDirectory(*Store,true);
        Started=false; CanLoad=false; Game.observing=false;
        Heavy=false; ReviewSeed=42; Start(false); Rate=0;
        Asset=Game.collector("MQ9-3"); Pir=Game.target("PIR-2");
        if(!Require(Started && CanLoad && Asset>=0 && Pir>=0 && Game.task(Asset,Pir),TEXT("rewind watch order"))) return;
        Advance(15210); OpenSensor(Asset); Advance(15255);
        if(!Require(Game.state["intercept"]["patrol"].s()=="QRA-LS" &&
            Game.action("respond",{Game.state["intercept"]["asset"],"proceed",Game.now}),TEXT("rewind watch response"))) return;
        Advance(15479);
        Page=Screen::Plan;
        ReviewTime(15200);
        if(!Require(Game.now==15200 && Game.highWater==15479 && !Game.state["intercepts"].count(),
            TEXT("history before warning"))) return;
        Game.holdPasses="p1"; Game.holdEvents=false;
        Chart.Labels=Chart.Orbits=Chart.Trails=Chart.Coverage=false;
        Chart.Denial=Chart.Space=Chart.Weather=true;
        MapPreset(0); PanelClosed=false;
        Chart.Hidden=true;
        Globe.Latitude=13.; Globe.Longitude=125.; MapZoom=1.3f;
        ResumeRate=5;
        if(!Require(SaveSnapshot(TEXT("Rewind"),false) && Shelf.Rows.Num()==1,TEXT("historical snapshot"))) return;
        Game.holdPasses="off"; Game.holdEvents=true;
        Chart.Labels=Chart.Orbits=Chart.Trails=Chart.Coverage=true;
        Chart.Denial=Chart.Space=Chart.Weather=false;
        Globe.Latitude=18.; Globe.Longitude=115.; MapZoom=.35f;
        if(!Require(LoadSnapshot(Shelf.Rows[0]) && Game.now==15479 && Game.highWater==15479 &&
            Page==Screen::Plan && Rate==1 && ResumeRate==1 && !Rewinding &&
            Game.holdPasses=="p1" && !Game.holdEvents &&
            Chart.View==0 && !PanelClosed && !Chart.Hidden && !Chart.Labels && !Chart.Orbits && !Chart.Trails && !Chart.Coverage &&
            Chart.Denial && Chart.Space && Chart.Weather &&
            Globe.Latitude==13 && Globe.Longitude==125 && FMath::Abs(MapZoom-1.3f)<.001f,
            TEXT("latest playback and settings"))) return;
        ReviewTime(15200);
        if(!Require(!Game.action("respond",{Game.assets[Asset].uid,"proceed",Game.now}),
            TEXT("historical choice rejected"))) return;
        ResumeRate=3;
        MX=94; MY=H-96; Click=true;
        GlobalTimeline();
        if(!Require(Game.now==15479 && Rate==3 && !Rewinding &&
            Game.state["intercepts"].count()==1 && Game.state["intercepts"][0]["lossAt"].n()==15480,
            TEXT("live return at previous speed"))) return;
        Advance(15480);
        if(!Require(Game.assets[Asset].phase==wf::Phase::Lost,TEXT("one second until loss"))) return;
        Advance(wf::Day);
        const int ScoreBefore=Game.score();
        Page=Screen::Log;
        ReviewTime(15200);
        SaveGame();
        Start(true);
        if(!Require(Game.now==wf::Day && Page==Screen::End && Rate==0 && ScoreBefore==Game.score() &&
            Game.shots.empty() && Game.reports.empty(),TEXT("return to completed debrief"))) return;
        UE_LOG(LogTemp,Display,TEXT("Playback check completed with all seven layer choices, rewind, live return and restored debrief"));
        UE_LOG(LogTemp,Display,TEXT("Map check completed with 28 frames plus 14 chart and layer checks, one intercept and no exposures"));
        UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false);
        return;
    }
    if(PreviewFrame==1)
    {
        NotifyUntil=0;
        if(N==1)
        {
            Heavy=false; ReviewSeed=42; Start(false); Rate=0;
            if(!Require(Started && Game.seed==42 && Game.now==0 && CanLoad &&
                Game.task(Game.collector("MQ9-3"),Game.target("PIR-2")),TEXT("seed and order"))) return;
            Advance(14760);
            Asset=Game.collector("LEGION-6"); Pir=Game.target("PIR-3");
            if(!Require(Asset>=0 && Pir>=0,TEXT("satellite source"))) return;
            Orbital=true; Page=Screen::Plan;
        }
        if(N==3) Advance(14785);
        if(N==10)
        {
            Game.observing=false;
            Advance(15210);
            Asset=Game.collector("MQ9-3"); Pir=Game.target("PIR-2"); Orbital=false;
        }
        if(N==15)
        {
            const FString OldSlot=Slot;
            SaveGame();
            if(!Require(CanLoad && FFileHelper::SaveStringToFile(Game.save(),*(Store/TEXT("Before.txt")),
                FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM),TEXT("save"))) return;
            Start(true);
            if(!Require(CanLoad && Slot==OldSlot && Game.seed==42 && Page==Screen::Desk &&
                Rate==1 && ResumeRate==1 && !Rewinding,TEXT("restore"))) return;
            Rate=0;
        }
        if(N==30 || N==32)
        {
            // Revisit the same pass without moving the watch's high water
            // mark. Only the real compiled ephemeris supplies positions.
            ReviewTime(N==30?14600.:14630.);
            Asset=Game.collector("LEGION-6"); Pir=Game.target("PIR-3"); Orbital=true;
        }
    }
    const float Edge=FMath::Clamp(W*.0215f,14.f,40.f),Right=W-Edge;
    // Send every click through the normal input path. Do not set the
    // effective layer or follow state on behalf of the tested controls.
    auto KeyEvent=[this](FKey Key,bool Down)
    {
        if(Key.IsValid()) PlayerOwner->InputKey(FInputKeyEventArgs::CreateSimulated(Key,Down?IE_Pressed:IE_Released,Down?1.f:0.f));
    };
    const auto Press=[&](int At,FKey Key,float X=-1.f,float Y=-1.f)
    {
        if(PreviewFrame==At) KeyEvent(Key,true);
        if(PreviewFrame!=At+1) return true;
        const bool Seen=PlayerOwner->WasInputKeyJustPressed(Key);
        MX=X; MY=Y;
        KeyEvent(Key,false);
        return Require(Seen,TEXT("controller input"));
    };
    const FKey Mouse=EKeys::LeftMouseButton;
    const bool Follow=N==2 || N==11;
    const bool Toggle=N==31 || N==33 || (N>=35 && N<=41);
    if(Follow || Toggle || N==16 || N==18)
    {
        if(!Press(1,Mouse,Right-142,103)) return;
        if(PreviewFrame==3 && !Require(Chart.Expanded,TEXT("open layers"))) return;
        if(Follow && !Press(3,Mouse,Right-98,497)) return;
        if(Toggle)
        {
            // Toggle all seven rows. Test trails before hiding orbits.
            static constexpr int Indices[]={0,1,3,5,4,6,2};
            const int Index=N<35?2:Indices[N-35];
            if(!Press(3,Mouse,Right-40,205+40*Index)) return;
            if(N!=41 && !Press(5,EKeys::Escape)) return;
        }
    }
    if(N==42)
    {
        for(int I=0;I<7;++I) if(!Press(1+2*I,Mouse,Right-40,205+40*I)) return;
        if(!Press(15,EKeys::Escape)) return;
    }
    const bool PanInput=N==4 || N==5 || N==6;
    if(PanInput && !Press(1,N==4?EKeys::Right:N==5?EKeys::Equals:EKeys::Hyphen,332,400)) return;
    if(N==7 || N==10 || N==17 || N==19 || N==20 || N==30)
    {
        const int Preset=N==7?3:N==19 || N==30?2:N==20?1:0;
        if(!Press(1,Mouse,Edge+31,H*.48f-87+58*Preset)) return;
        if(N==30 && !Press(3,Mouse,Edge+300,32)) return; // close Collect
    }
    if(N==8 || N==12 || N==26)
    {
        if(!Press(1,Mouse,Right-491,103)) return;
        if(PreviewFrame==3 && !Require(Board.Dialog==EBoardDialog::Sensors,TEXT("sensor overview"))) return;
        if(!Press(3,Mouse,W*.5f+(N==8?227:-226),H*.5f+(N==8?164:N==12?-86:-157))) return;
        if(PreviewFrame==5 && !Require(Board.Dialog==EBoardDialog::Closed && Page==Screen::Feed,
            TEXT("selected sensor from overview"))) return;
        if(N==12 && !Press(6,EKeys::V)) return;
    }
    if((N==9 || N==14 || N==22 || N==28) && !Press(1,EKeys::Escape)) return;
    if(N==13 && !Press(1,EKeys::R)) return;
    if(N==21 && !Press(1,EKeys::H)) return;
    if(N==23 || N==24 || N==25 || N==27)
    {
        const FKey Modifier=N==25 || N==27?EKeys::LeftCommand:EKeys::LeftControl;
        const FKey Extra=N==24?EKeys::LeftShift:N==25?EKeys::LeftAlt:EKeys::Invalid;
        if(PreviewFrame==1) { KeyEvent(Modifier,true); KeyEvent(Extra,true); }
        if(PreviewFrame==2) KeyEvent(EKeys::S,true);
        if(PreviewFrame==3 && !Require(PlayerOwner->WasInputKeyJustPressed(EKeys::S) &&
           PlayerOwner->IsInputKeyDown(Modifier) && (!Extra.IsValid() || PlayerOwner->IsInputKeyDown(Extra)),
           TEXT("save chord"))) return;
        if(PreviewFrame==5) KeyEvent(EKeys::S,false);
        if(PreviewFrame==6) { KeyEvent(Modifier,false); KeyEvent(Extra,false); }
    }
    if(N==29)
    {
        // Preview blocks player-facing PNG export. Capture precisely the
        // frame it would have written, through QA's private non-evidence path.
        if(!Press(1,Mouse,Right-68,103)) return;
        if(PreviewFrame<3) return;
        if(!Require(Chart.Snapshot && !Chart.Hidden && !Chart.Expanded &&
            Pending<0 && !FScreenshotRequest::IsScreenshotRequested(),TEXT("isolated chart export"))) return;
    }
    else if(PreviewFrame<(N==42?20:N==12?15:11)) return;
    const bool Feed=N==8 || N==12 || N==13 || N==26 || N==27;
    const bool Followed=N==2 || N==3 || (N>=7 && N<=9) || (N>=11 && N<=14);
    const bool Picker=N==16 || N==18 || N==41;
    const int Expected=N<23?0:N<27?1:2;
    const double Second=N<=2?14760.:N<=9?14785.:N<30?15210.:N<32?14600.:14630.;
    const int View=N>=30 || N==19?2:N>=20?1:(N>=2 && N<=9) || (N>=11 && N<=14)?3:0;
    const int Layers=int(Chart.Denial)+2*int(Chart.Space)+4*int(Chart.Coverage)+8*int(Chart.Weather)+
        16*int(Chart.Orbits)+32*int(Chart.Trails)+64*int(Chart.Labels);
    static constexpr int ExpectedLayers[]={127,123,123,127,127,126,124,116,84,68,4,0,127};
    const int Flags=N<30?127:ExpectedLayers[N-30];
    const auto C=Game.camera(Asset);
    const auto& A=Game.assets[Asset];
    const double Alt=A.data["alt"].n();
    const auto ScreenPoint=Globe.Project(A.loc.lat,A.loc.lon,Alt);
    const double Delta=(ScreenPoint-Globe.Origin).Size();
    if(!Require(Page==(Feed?Screen::Feed:N>=15 && N<28?Screen::Desk:Screen::Plan) && Rate==0 &&
        Game.now==Second && Game.highWater==(N>=30?15210.:Second) && Shelf.Rows.Num()==Expected &&
        Game.state["intercepts"].count()==(N>=12 && N<30?1:0) && !Game.state["intercepts"][0]["choice"].has(),
        TEXT("watch, time, saves or challenge"))) return;
    if(!Require(Chart.Expanded==Picker && Chart.Hidden==(N==21) && Chart.Snapshot==(N==29) &&
        Chart.View==View && Layers==Flags && (N<30 || PanelClosed),TEXT("projection, layers or export state"))) return;
    if(!Require((Chart.Following==Asset)==Followed && (Followed || Chart.Following==INDEX_NONE) &&
        (!Followed || Delta<1.) && (!PanInput || Delta>2.),TEXT("collector follow or manual pan"))) return;
    if(!Require(!Feed || N>=26 || (C.live && C.freeLook==(N==12) && C.canCapture==(N!=12) &&
        ViewingAhead==(N==12) && FrameAge>=3),TEXT("sensor or navigation access"))) return;
    const auto Row=wf::obj({{"step",N},{"t",Game.now},{"high",Game.highWater},{"score",Game.score()},{"slot",FPaths::GetCleanFilename(Slot)},
        {"asset",A.uid},{"lat",Globe.Latitude},{"lon",Globe.Longitude},{"zoom",MapZoom},{"distance",Delta},
        {"assetLat",A.loc.lat},{"assetLon",A.loc.lon},{"alt",Alt},{"aim",Globe.LookHeight},{"view",Chart.View},
        {"range",Globe.Range},{"heading",Globe.Heading},{"pitch",Globe.Pitch},{"whole",Globe.Whole},
        {"follow",Followed},{"sensor",Feed},{"free",C.freeLook},{"capture",C.canCapture},{"expanded",Chart.Expanded},
        {"hidden",Chart.Hidden},{"export",Chart.Snapshot},{"layers",Layers},{"snapshots",Shelf.Rows.Num()}}).dump();
    if(!Require(FFileHelper::SaveStringToFile(Row,*(Store/FString::Printf(TEXT("QA-%02d.json"),N)),
        FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM),TEXT("map metadata"))) return;
    FScreenshotRequest::RequestScreenshot(false);
    PreviewFrame=0;
}
