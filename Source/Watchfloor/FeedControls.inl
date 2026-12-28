// The native watch already supplies the eligible target order for this
// exact mode and instant. A switch changes the lens, never the assignment.
TArray<int32> ACoralHUD::FeedTargets(const wf::Camera& C) const
{
    TArray<int32> Result;
    if(!C.live || !C.canCapture || Game.now<Game.highWater) return Result;
    for(const auto& Id:C.data["targets"].items())
    {
        const int32 I=Game.target(Id.s());
        if(I>=0) Result.AddUnique(I);
    }
    return Result;
}

void ACoralHUD::CycleFeedTarget(int Step)
{
    if(Pending>=0) return;
    const auto C=Game.camera(Asset);
    const auto Targets=FeedTargets(C);
    const int32 At=Targets.Find(C.pir);
    if(At==INDEX_NONE || Targets.Num()<2)
    {
        Say(C.freeLook?TEXT("Return to the cue with R to change targets."):TEXT("No other target in reach."));
        return;
    }
    Pir=Targets[(At+Step+Targets.Num())%Targets.Num()];
    ResetLens();
    Dragging=false;
    FrameAge=0;
    Work.LiveFixID.Reset();
    Game.select(Pir,Asset);
}

void ACoralHUD::ChooseCollector(int Index)
{
    CollectorCursor=INDEX_NONE;
    if(Index==Asset || Index<0 || Index>=int(Game.assets.size()) || Pending>=0) return;
    // OpenSensor handles the normal availability checks and keeps the clock.
    // A ground launch uses the new aircraft's profile. Never carry the
    // previous aircraft's standoff choice through a collector switch.
    if(Game.now>=Game.highWater) Standoff=Game.assets[Index].standoff;
    OpenSensor(Index);
}

bool ACoralHUD::FeedShortcuts()
{
    auto Pressed=[&](const FKey& Key){return PlayerOwner->WasInputKeyJustPressed(Key);};
    const auto Call=Game.state["intercept"];
    if(Pending>=0 || (Call.object() && !Call["choice"].has() && Game.now>=Game.highWater))
    {
        CollectorCursor=INDEX_NONE;
        return false;
    }
    if(Pressed(EKeys::Tab))
    {
        if(Game.now<Game.highWater) Say(TEXT("Return to the latest time to switch collectors."));
        else CollectorCursor=CollectorCursor==INDEX_NONE?Asset:INDEX_NONE;
        Clean=false;
        Dragging=false;
        Work.LiveFixID.Reset();
        return true;
    }
    if(CollectorCursor!=INDEX_NONE)
    {
        int Split=0;
        const int Count=int(Game.assets.size());
        while(Split<Count && Game.assets[Split].field>=0) ++Split;
        if(CollectorCursor>=Count) { CollectorCursor=INDEX_NONE; return true; }
        const bool Aircraft=CollectorCursor<Split;
        const int First=Aircraft?0:Split, Rows=Aircraft?Split:Count-Split;
        if(Pressed(EKeys::Left) && !Aircraft && Split)
            CollectorCursor=FMath::Min(Split-1,CollectorCursor-Split);
        else if(Pressed(EKeys::Right) && Aircraft && Split<Count)
            CollectorCursor=FMath::Min(Count-1,CollectorCursor+Split);
        else if(Pressed(EKeys::Down)) CollectorCursor=First+(CollectorCursor-First+1)%Rows;
        else if(Pressed(EKeys::Up)) CollectorCursor=First+(CollectorCursor-First+Rows-1)%Rows;
        else if(Pressed(EKeys::Enter)) ChooseCollector(CollectorCursor);
        return true;
    }
    if(Pressed(EKeys::G)) FeedGrid=!FeedGrid;
    if(Pressed(EKeys::U) && HasMovingCue(Game.camera(Asset))) { MovingCue=!MovingCue; return true; }
    if(!Clean && Work.LiveFixID.IsEmpty() && (Pressed(EKeys::I) || Pressed(EKeys::B)))
    {
        const auto C=Game.camera(Asset);
        if(C.live && FrameAge>=3)
        {
            if(Pressed(EKeys::I)) SensorInfo=!SensorInfo;
            if(Pressed(EKeys::B) && C.canCapture) SiteGuide=!SiteGuide;
        }
        return true;
    }
    const int Step=int(Pressed(EKeys::Period))-int(Pressed(EKeys::Comma));
    if(Step) { CycleFeedTarget(Step); return true; }
    return false;
}

void ACoralHUD::DrawCollectors()
{
    const float X=W*.5f-388,Y=98;
    Fill(0,0,W,H,Ink(0x02080d,.65f));
    Plate(X,Y,776,524,10,Rule);
    Plate(X+1,Y+1,774,522,9,Panel);
    Label(TEXT("Choose another collector"),X+22,Y+15,24,Paper,1);
    Label(TEXT("Arrows to move    Enter to select    Esc to close"),X+754,Y+22,14,Fog,0,2);
    Fill(X+22,Y+54,732,1,Rule);
    Label(TEXT("AIRCRAFT"),X+22,Y+64,14,Teal,2);
    Label(TEXT("SATELLITES"),X+398,Y+64,14,Teal,2);
    int Rows[2]={0,0};
    for(int I=0;I<int(Game.assets.size());++I)
    {
        const auto& A=Game.assets[I];
        const int Side=A.field<0?1:0;
        const float Left=X+22+376*Side, Top=Y+90+47*Rows[Side]++;
        const bool Highlight=CollectorCursor==I, Hover=Inside(Left,Top,356,41);
        if(Highlight) {
            Plate(Left,Top,356,41,5,Teal);
            Plate(Left+1,Top+1,354,39,4,Ink(0x174448));
        } else Plate(Left,Top,356,41,5,Hover?Ink(0x234357):Raised);
        Label(Utf(A.id),Left+13,Top+10,16,Paper,1,0,188);
        if(I==Asset) Disc(Left+272,Top+20.5f,3,Teal);
        Label(I==Asset?TEXT("Current"):Utf(Side?wf::name(A.mode()):wf::name(A.phase)),
            Left+343,Top+12,14,I==Asset?Teal:Highlight?Paper:Fog,2,2,134);
        if(Tap(Left,Top,356,41)) { ChooseCollector(I); return; }
    }
    Label(TEXT("Tasking and game speed stay unchanged."),X+22,Y+480,15,Fog);
    if(Button(TEXT("Close    Tab"),X+620,Y+470,134,38) || (Click && !Inside(X,Y,776,524)))
        CollectorCursor=INDEX_NONE;
    Click=false;
}

bool ACoralHUD::DrawFeedSelection(const wf::Camera& C)
{
    const auto& A=Game.assets[Asset];
    const auto Aqua=Ink(0xa1f2e8);
    const auto Keycap=[&](float X, float Width, bool Enabled=true, bool Selected=false) {
        const bool Hot=Enabled && Inside(X,33,Width,55);
        Plate(X,33,Width,55,6,Selected?Aqua:Hot?Ink(0x80bdbd):Ink(0x49616c,.82f));
        Plate(X+1,34,Width-2,53,5,Selected?Ink(0xd6fbfa):Hot?Ink(0x194255):Ink(0x071520,.94f));
        return Tap(X,33,Width,55) && Enabled;
    };
    if(Keycap(43,89)) { Page=Screen::Plan; PanelClosed=false; return true; }
    Stroke(61,60,76,60,Paper,1.6f);
    for(int I:{-1,1}) Stroke(61,60,68,60+I*7,Paper,1.6f);
    Label(TEXT("Map"),102,51,15,Paper,1,1);
    if(Keycap(141,167,Game.now>=Game.highWater)) {
        CollectorCursor=Asset; Work.LiveFixID.Reset(); FeedDrag={}; return true;
    }
    Label(Utf(wf::name(A.mode())),164,52,14,Aqua,2,1,36);
    Fill(186,53,1,15,Ink(0xb9d4da,.34f));
    Label(Utf(A.id),198,51,15,Paper,1,0,78);
    for(int I:{-1,1}) Stroke(286,63,286+I*5,58,Paper,1.4f);
    const bool Task=A.field>=0 && A.phase!=wf::Phase::Lost && Game.now>=Game.highWater;
    if(Task)
    {
        if(Keycap(316,89,Work.LiveFixID.IsEmpty())) { OpenFeedMenu(false); return true; }
        Ring(341,57,5.4f,Paper,1.5f); Disc(341,57,2,Paper);
        for(int I:{-1,1}) Stroke(341+I*5,59,341,69,Paper,1.5f);
        Label(TEXT("Task"),378,51,15,Paper,1,1);
    }
    if(A.modes.size()>1)
    {
        for(int I=0;I<int(A.modes.size());++I) {
            const auto Mode=A.modes[I];
            const float X=(Task?414:316)+104*I;
            const bool Selected=A.sensor==I;
            const bool Enabled=C.data["sensors"][I]["ok"].b() && Work.LiveFixID.IsEmpty();
            if(Keycap(X,103,Enabled,Selected) && !Selected) {
                SelectFeedMode(I);
                return true;
            }
            Label(Utf(wf::name(Mode)),X+21,52,13,Selected?Navy:Enabled?Aqua:Fog,2,1,32);
            const TCHAR* Short=Mode==wf::Mode::EO?TEXT("Camera"):Mode==wf::Mode::IR?TEXT("Infrared"):TEXT("Radar");
            Label(Short,X+66,51,14,Selected?Navy:Enabled?Paper:Ink(0x788b93),5,1,60);
        }
    }

    if(Keycap(W-125,82,Work.LiveFixID.IsEmpty())) { OpenFeedMenu(true); return true; }
    Label(Num(Rates[Rate?Rate:ResumeRate])+TEXT("×"),W-92,51,15,Aqua,2,1,48);
    for(int I:{-1,1}) Stroke(W-61,63,W-61+I*4,59,Aqua,1.5f);
    if(Tap(W-285,33,146,55)) { if(Rate) { ResumeRate=Rate; Rate=0; } else Rate=ResumeRate; }
    const bool Past=Game.now<Game.highWater;
    const auto Lamp=Past || !Rate?Gold:Aqua;
    if(Inside(W-285,33,146,55)) Plate(W-285,33,146,55,6,Ink(0x12394b,.78f));
    const FString State=Inside(W-285,33,146,55)?(Rate?TEXT("PAUSE"):TEXT("PLAY")):
        Past?TEXT("REPLAY"):Rate?TEXT("LIVE"):TEXT("PAUSED");
    Disc(W-153-TextWidth(State,13,2),48,3,Lamp);
    Label(State,W-145,40,13,Lamp,2,2);
    Label(Clock(Game.now).Left(8)+TEXT(" UTC"),W-145,60,17,Paper,2,2);
    if(Keycap(W-411,116)) { NextWatchEvent(); if(!Rate && Page!=Screen::End) Rate=ResumeRate; return true; }
    Label(TEXT("Next event"),W-353,51,15,Paper,5,1);
    return false;
}
