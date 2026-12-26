// Keep the board and any open forecast intact. Only an explicit Sensor,
// Task or crew order has permission to leave this read-only selection.
void ACoralHUD::SelectTrack(int Index)
{
    if(Index<0 || Index>=int(Game.assets.size())) return;
    const auto& A=Game.assets[Index];
    if(A.phase==wf::Phase::Lost) return;
    if(Chart.Following!=Index) Chart.Following=INDEX_NONE;
    Chart.Pick.Selected=Index;
    Chart.Pick.Focus=INDEX_NONE;
    Board.Revision=-1;
    Dragging=Chart.Pick.Waiting=false;
}

bool ACoralHUD::TrackKey()
{
    auto& Pick=Chart.Pick;
    if(Click) Pick.Focus=INDEX_NONE;
    if(Chart.Hidden || Chart.Snapshot || Chart.Expanded || Board.Dialog!=EBoardDialog::Closed) {
        Pick.Focus=INDEX_NONE;
        return false;
    }
    if(PlayerOwner->WasInputKeyJustPressed(EKeys::Tab)) {
        Pick.Advance(PlayerOwner->IsInputKeyDown(EKeys::LeftShift)||PlayerOwner->IsInputKeyDown(EKeys::RightShift));
        return true;
    }
    if(Pick.Focus!=INDEX_NONE && (PlayerOwner->WasInputKeyJustPressed(EKeys::Enter) ||
        PlayerOwner->WasInputKeyJustPressed(EKeys::SpaceBar))) {
        SelectTrack(Pick.Focus);
        return true;
    }
    return false;
}

void ACoralHUD::FocusTrack()
{
    const int Index=Chart.Pick.Selected;
    if(Index<0 || Index>=int(Game.assets.size()) || Game.assets[Index].phase==wf::Phase::Lost) return;
    const double Heading=Globe.Heading;
    MapPreset(3);
    Globe.Heading=Heading;
    Globe.Pitch=.43;
}

void ACoralHUD::DrawTrackCard()
{
    auto& Pick=Chart.Pick;
    const int Index=Pick.Selected;
    if(Index<0 || Index>=int(Game.assets.size())) return;
    RefreshBoard();
    const auto& A=Game.assets[Index];
    const auto Entry=Board.View["track"];
    if(Entry["id"].s()!=A.uid) return;
    const bool Plane=A.field>=0;
    const auto Box=TrackBounds();
    const float X=Box.X,Y=Box.Y,Right=X+Box.W;
    const auto Pale=Ink(0xb0c8d1);
    Plate(X,Y,Box.W,Box.H,6,Ink(0x304857));
    Plate(X+1,Y+1,Box.W-2,Box.H-2,5,Ink(0x041420,.96f));
    if(Plane) AircraftPin(X+31,Y+41,36,0.,Index,2);
    else MapIcons(X+31,Y+41,11,Ice,1.24f);
    if(Tap(Right-40,Y+22,36,38)) {
        Pick.Clear(); Chart.Following=INDEX_NONE; Board.Revision=-1; return;
    }
    Label(TEXT("×"),Right-22,Y+29,19,Inside(Right-40,Y+22,36,38)?Paper:Pale,0,1);
    const bool Live=Game.now>=Game.highWater;
    const auto Commands=Entry["commands"].items();
    const int Count=Live?Commands.Num():0;
    const float FeedX=Right-46-(Plane?185:101);
    const float WordX=FeedX-Count*100.f;
    const float MaxText=WordX-X-73;
    Label(Entry["class"].str(),X+62,Y+10,10,Pale,1,0,MaxText);
    Label(Entry["title"].str(),X+62,Y+27,17,Paper,1,0,MaxText);
    const FString Message=Entry["status"].str();
    int Split=Message.Len();
    while(Split>0 && TextWidth(Message.Left(Split),11)>MaxText) {
        const int Prior=Message.Find(TEXT(" "),ESearchCase::CaseSensitive,ESearchDir::FromEnd,Split-1);
        if(Prior<=0) break;
        Split=Prior;
    }
    Label(Message.Left(Split),X+62,Y+49,11,Pale,0,0,MaxText);
    if(Split<Message.Len()) Label(Message.Mid(Split+1),X+62,Y+63,11,Pale,0,0,MaxText);
    const auto Action=[&](float Left,float Width,const FString& Text,bool Feed=false,bool Disabled=false) {
        const bool Hot=!Disabled && Inside(Left,Y+23,Width,36);
        const bool Dark=Feed && Entry["feed"].s()!="Sensor";
        auto Color=Hot?Ink(0xeffefe):Dark?Entry["feed"].s()=="Standby"?Ink(0x263b49):Ink(0x40292c):Ink(0xa2eced);
        const auto TextInk=Disabled?Pale:Hot||!Dark?Navy:Paper;
        Plate(Left,Y+23,Width,36,4,Disabled?Rule:Color);
        if(Feed) MapIcons(Left+16,Y+41,5,TextInk,.66f);
        Label(Text,Left+Width*.5f+(Feed?9:0),Y+33,12,TextInk,1,1,Width-(Feed?34:10));
        return !Disabled && Tap(Left,Y+23,Width,36);
    };
    for(int I=0;I<Count;++I) {
        if(!Action(WordX+I*100,94,Commands[I]["label"].str())) continue;
        const auto ID=A.uid;
        if(Game.action("crew",{ID,Commands[I]["word"],Game.now})) Game.dismissCue();
        Board.Revision=-1; Notify(); return;
    }
    if(Action(FeedX,101,Entry["feed"].str(),true)) {
        OpenSensor(Index);
        if(Page==Screen::Feed) Standoff=Game.assets[Index].standoff;
        return;
    }
    if(Plane && Action(FeedX+109,76,Entry["word"].str(),false,Entry["lost"].b()))
        OpenBoard(EBoardDialog::Aircraft,-1,Index);
}
FTrackSelection::FBounds ACoralHUD::TrackBounds() const
{
    const int Index=Chart.Pick.Selected;
    const bool Air=Index>=0 && Index<int(Game.assets.size()) && Game.assets[Index].field>=0;
    return FTrackSelection::Card(W,H,ShowAlert(),Air,Game.now>=Game.highWater?Board.View["track"]["commands"].count():0);
}
