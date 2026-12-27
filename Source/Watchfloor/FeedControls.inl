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
    // camera-session.js counts exposures for this collector at the
    // displayed time, including orders still awaiting delivery.
    const bool AllowSwitch=Game.now>=Game.highWater;
    const bool CollectorButton=AllowSwitch && Button(TEXT(""),158,15,161,40);
    int ExposureCount=0;
    for(const auto& Photo:Game.shots)
        if(Photo.asset==Asset) ++ExposureCount;
    Label(Utf(A.id)+(AllowSwitch?TEXT("   Tab"):TEXT("")),238.5f,16,16,Paper,5,1,149);
    Label(Num(ExposureCount)+(ExposureCount==1?TEXT(" exposure"):TEXT(" exposures")),238.5f,35,14,Fog,5,1,149);
    if(CollectorButton)
    {
        CollectorCursor=Asset;
        Dragging=false;
        Work.LiveFixID.Reset();
        return true;
    }
    const auto Targets=FeedTargets(C);
    const int32 At=Targets.Find(C.pir);
    const bool CanOrder=A.field>=0 && A.phase!=wf::Phase::Lost && Game.now>=Game.highWater && Work.LiveFixID.IsEmpty();
    const float End=W*.45f-12-(CanOrder?91:0);
    if(CanOrder && Button(TEXT("Task"),End+7,15,84,40,0,16)) { OpenFeedMenu(false); return true; }
    if(Targets.Num()>1 && At!=INDEX_NONE)
    {
        if(Button(TEXT("<"),329,15,39,40)) { CycleFeedTarget(-1); return true; }
        if(Button(TEXT(">"),End-39,15,39,40)) { CycleFeedTarget(1); return true; }
        const auto& P=Game.pirs[C.pir];
        Label(Utf(P.id)+TEXT("   ")+Num(At+1)+TEXT(" / ")+Num(Targets.Num()),378,12,13,Teal,2,0,End-428);
        Label(Utf(P.title),378,31,16,Paper,1,0,End-428);
    }
    else
    {
        const FString Context=C.field>=0?FString(TEXT("AIRFIELD")):
            C.pir>=0?Utf(Game.pirs[C.pir].id):C.orbitalPreview?FString(TEXT("ORBIT")):FString(TEXT("COLLECTOR"));
        const FString Subject=C.field>=0?Utf(Game.fields[C.field].name):
            C.pir>=0?Utf(Game.pirs[C.pir].title):C.orbitalPreview?FString(TEXT("Ground track")):Utf(A.type);
        Label(Context,340,12,13,Teal,2,0,End-350);
        Label(Subject,340,31,16,Paper,1,0,End-350);
    }
    if(C.live && Button(TEXT("Grid   G"),W-396,14,92,42,FeedGrid?2:0,16)) FeedGrid=!FeedGrid;
    return false;
}
