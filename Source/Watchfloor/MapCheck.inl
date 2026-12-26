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
    if(N>=16 && N<=28)
    {
        // The first fifteen frames already reloaded the original watch.
        // Test the map presets and shortcut aliases in that same private store.
        const bool Chord=N==23 || N==24 || N==25 || N==27;
        const bool Picker=N==16 || N==18;
        const bool Mouse=Picker || N==17 || N==19 || N==20 || N==26;
        const FKey Input=Mouse?EKeys::LeftMouseButton:N==21?EKeys::H:N==22 || N==28?EKeys::Escape:EKeys::S;
        const FKey Modifier=N==25 || N==27?EKeys::LeftCommand:EKeys::LeftControl;
        const FKey Extra=N==24?EKeys::LeftShift:N==25?EKeys::LeftAlt:EKeys::Invalid;
        auto KeyEvent=[this](FKey Key,bool Down)
        {
            if(Key.IsValid()) PlayerOwner->InputKey(FInputKeyEventArgs::CreateSimulated(Key,Down?IE_Pressed:IE_Released,Down?1.f:0.f));
        };
        if(PreviewFrame==1)
        {
            NotifyUntil=0;
            if(Chord) { KeyEvent(Modifier,true); KeyEvent(Extra,true); }
            else KeyEvent(Input,true);
        }
        if(Chord)
        {
            if(PreviewFrame==2) KeyEvent(Input,true);
            if(PreviewFrame==3 && !Require(PlayerOwner->WasInputKeyJustPressed(Input) &&
               PlayerOwner->IsInputKeyDown(Modifier) && (!Extra.IsValid() || PlayerOwner->IsInputKeyDown(Extra)),
               TEXT("save chord"))) return;
            if(PreviewFrame==5) KeyEvent(Input,false);
            if(PreviewFrame==6) { KeyEvent(Modifier,false); KeyEvent(Extra,false); }
        }
        else if(PreviewFrame==2)
        {
            if(!Require(PlayerOwner->WasInputKeyJustPressed(Input),TEXT("map preset key"))) return;
            if(Mouse)
            {
                MX=Picker?69:N==17?82:N==19?193:N==20?317:546;
                MY=N==17 || N==19?493:116;
            }
            KeyEvent(Input,false);
        }
        if(PreviewFrame<9) return;
        const bool Sensor=N==26 || N==27;
        const int Expected=N<23?0:N<27?1:2;
        if(!Require(Chart.Expanded==Picker && Chart.Hidden==(N==21) && !Chart.Snapshot &&
            Game.now==15210 && Game.highWater==Game.now && Rate==0 &&
            Page==(Sensor?Screen::Feed:N==28?Screen::Plan:Screen::Desk) &&
            Game.state["intercepts"].count()==1 && Shelf.Rows.Num()==Expected,
            TEXT("preset, focus or snapshot count"))) return;
        if(!Require(N==16 || (Globe.Latitude==(N<=18?13.:N==19?15.:18.) &&
            Globe.Longitude==(N<=18?125.:N==19?114.:115.)),TEXT("map centre"))) return;
        const auto Row=wf::obj({{"step",N},{"t",Game.now},{"score",Game.score()},{"slot",FPaths::GetCleanFilename(Slot)},
            {"lat",Globe.Latitude},{"lon",Globe.Longitude},{"zoom",MapZoom},{"expanded",Picker},
            {"hidden",Chart.Hidden},{"sensor",Sensor},{"snapshots",Expected}}).dump();
        if(!Require(FFileHelper::SaveStringToFile(Row,*(Store/FString::Printf(TEXT("QA-%02d.json"),N)),
            FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM),TEXT("preset metadata"))) return;
        FScreenshotRequest::RequestScreenshot(false);
        PreviewFrame=0;
        return;
    }
    if(N>28)
    {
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
            !Chart.Hidden && !Chart.Labels && !Chart.Orbits && !Chart.Trails && !Chart.Coverage &&
            Chart.Denial && Chart.Space && Chart.Weather &&
            Globe.Latitude==13 && Globe.Longitude==125 && FMath::Abs(MapZoom-1.3f)<.001f,
            TEXT("latest playback and settings"))) return;
        ReviewTime(15200);
        if(!Require(!Game.action("respond",{Game.assets[Asset].uid,"proceed",Game.now}),
            TEXT("historical choice rejected"))) return;
        ResumeRate=3;
        MX=777; MY=H-45; Click=true;
        Timeline();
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
        UE_LOG(LogTemp,Display,TEXT("Map check completed with 28 frames, one intercept and no exposures"));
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
    }
    const bool PanInput=N==4 || N==5 || N==6;
    const bool Follow=N==2 || N==7 || N==11;
    const bool View=N==8 || N==12;
    const FKey Input=Follow || View?EKeys::LeftMouseButton:N==4?EKeys::Right:N==5?EKeys::Equals:N==6?EKeys::Hyphen:
        N==9 || N==14?EKeys::Escape:N==13?EKeys::R:EKeys::Invalid;
    if(Input.IsValid())
    {
        if(PreviewFrame==1) PlayerOwner->InputKey(FInputKeyEventArgs::CreateSimulated(Input,IE_Pressed,1.f));
        if(PreviewFrame==2)
        {
            if(!Require(PlayerOwner->WasInputKeyJustPressed(Input),TEXT("player input"))) return;
            if(PanInput) { MX=332; MY=400; }
            if(Follow || View) { MX=Follow?412:546; MY=116; }
            PlayerOwner->InputKey(FInputKeyEventArgs::CreateSimulated(Input,IE_Released,0.f));
        }
    }
    if(PreviewFrame<10) return;
    const bool Feed=N==8 || N==12 || N==13;
    const bool Followed=N==2 || N==3 || (N>=7 && N<=9) || (N>=11 && N<=14);
    const auto C=Game.camera(Asset);
    const auto& A=Game.assets[Asset];
    const auto ScreenPoint=Globe.Project(A.loc.lat,A.loc.lon);
    const double Delta=(ScreenPoint-Globe.Origin).Size();
    if(!Require(Page==(Feed?Screen::Feed:N==15?Screen::Desk:Screen::Plan) && Rate==0 &&
        Game.now==Game.highWater && Game.now==(N<=2?14760.:N<=9?14785.:15210.) &&
        Game.state["intercepts"].count()==(N>=12?1:0),TEXT("watch, time or challenge"))) return;
    if(!Require((Chart.Following==Asset)==Followed && (Followed || Chart.Following==INDEX_NONE) &&
        (!Followed || Delta<1.) && (!PanInput || Delta>2.),TEXT("collector follow or manual pan"))) return;
    if(!Require(!Feed || (C.live && C.freeLook==(N==12) && C.canCapture==(N!=12) &&
        ViewingAhead==(N==12) && FrameAge>=3),TEXT("sensor or navigation access"))) return;
    const auto Row=wf::obj({{"step",N},{"t",Game.now},{"score",Game.score()},{"slot",FPaths::GetCleanFilename(Slot)},
        {"asset",A.uid},{"lat",Globe.Latitude},{"lon",Globe.Longitude},{"zoom",MapZoom},{"distance",Delta},
        {"follow",Followed},{"sensor",Feed},{"free",C.freeLook},{"capture",C.canCapture}}).dump();
    if(!Require(FFileHelper::SaveStringToFile(Row,*(Store/FString::Printf(TEXT("QA-%02d.json"),N)),
        FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM),TEXT("metadata"))) return;
    FScreenshotRequest::RequestScreenshot(false);
    PreviewFrame=0;
}
