// Original desktop instrument sizes in a 1600 x 900 logical viewport.
void ACoralHUD::MapText(const FString& Text,float X,float Y,float Size,float Space,FLinearColor Color,int Face)
{
    // Space only short all-cap labels. Text containing kerning pairs uses
    // a single Canvas item, including all mixed case and numeric readouts.
    if(Space<=.01f) { Label(Text,X,Y,Size,Color,Face); return; }
    for(int I=0; I<Text.Len(); ++I)
    {
        const FString Letter=FString::Chr(Text[I]);
        if(Text[I]!=' ') Label(Letter,X,Y,Size,Color,Face);
        X+=TextWidth(Letter,Size,Face)+Space;
    }
}

void ACoralHUD::MapIcons(float X,float Y,int Kind,FLinearColor Color,float Scale)
{
    auto Path=[&](std::initializer_list<FVector2D> Points){
        FVector2D P;
        bool First=true;
        for(auto Q:Points) {
            Q=FVector2D(X,Y)+Q*Scale;
            if(!First) Stroke(P.X,P.Y,Q.X,Q.Y,Color,1.32f*Scale);
            First=false; P=Q;
        }
    };
    auto Oval=[&](float A,float B,float Angle){
        FVector2D P;
        for(int I=0;I<=36;++I) {
            const float U=A*cos(I*UE_PI/18),V=B*sin(I*UE_PI/18);
            const FVector2D Q(X+Scale*(U*cos(Angle)-V*sin(Angle)),Y+Scale*(V*cos(Angle)+U*sin(Angle)));
            if(I) Stroke(P.X,P.Y,Q.X,Q.Y,Color,1.4f*Scale);
            P=Q;
        }
    };
    switch(Kind)
    {
    case 0: Path({{-9,-6},{-3,-8},{3,-6},{9,-8},{9,6},{3,8},{-3,6},{-9,8},{-9,-6}});
            Path({{-3,-8},{-3,6}}); Path({{3,-6},{3,8}}); break;
    case 1: Ring(X,Y,9*Scale,Color,1.25f); Oval(4,9,0);Path({{-9,0},{9,0}});break;
    case 2: Oval(11,5,-.611f);Ring(X,Y,3*Scale,Color,1.35f);break;
    case 3: Path({{-9,7},{-4,-3},{1,3},{5,-8},{9,7}});Path({{-10,9},{10,9}});break;
    case 4: Path({{-8,0},{8,0}});Path({{2,-6},{8,0},{2,6}});break;
    case 5: Oval(10,6.7f,0);Ring(X,Y,3*Scale,Color,1.25f);break;
    case 6: Path({{-11,-1},{-1,-1},{0,-8},{1,-1},{11,-1}});Path({{-4,4},{0,2},{4,4}});Path({{0,-1},{0,6}});break;
    case 7: Ring(X,Y,7*Scale,Color,1.2f);Ring(X,Y,2*Scale,Color,1.1f);
            for(int I:{-1,1}) {Path({{I*11.,0},{I*7.,0}});Path({{0,I*11.},{0,I*7.}});} break;
    case 8: Path({{-10,-4},{0,-10},{10,-4},{0,2},{-10,-4}});
            Path({{-10,0},{0,6},{10,0}});Path({{-10,4},{0,10},{10,4}});break;
    case 9: Path({{-8,4},{-8,9},{8,9},{8,4}}); Path({{0,-9},{0,4}});Path({{-5,-1},{0,4},{5,-1}});break;
    case 10:for(int I:{-1,1}) for(int J:{-1,1}) Path({{I*3.,J*9.},{I*9.,J*9.},{I*9.,J*3.}});break;
    case 11:Path({{-3,-6},{6,3},{3,6},{-6,-3},{-3,-6}});Path({{-9,-9},{9,9}});
            Path({{-12,-8},{-8,-12},{-4,-8},{-8,-4},{-12,-8}});Path({{4,8},{8,4},{12,8},{8,12},{4,8}});break;
    }
}

void ACoralHUD::MapHeader()
{
    const float Edge=FMath::Clamp(W*.0215f,14.f,40.f);
    const auto Aqua=Ink(0x91eced), Muted=Ink(0x92a9b9);
    Fill(0,0,W,64,Ink(0x040f19,.985f));Fill(0,63,W,1,Ink(0x243945));
    MapIcons(Edge+14,32,2,Aqua,1.18f);
    MapText(TEXT("WATCHFLOOR"),Edge+40,12,20,3.0f,Paper,3);
    Label(TEXT("/ ISR"),Edge+212,11,10,Aqua,1);
    MapText(TEXT("OPERATION CORAL SENTRY"),Edge+40,40,9,1.75f,Muted);
    const TCHAR* Names[]={TEXT("ON WATCH"),TEXT("MISSION BRIEF"),TEXT("OUTBRIEF"),TEXT("DATA & SOURCES"),TEXT("MENU")};
    constexpr float Lefts[]={269,365,490,585,723},Widths[]={71,100,70,113,82};
    Disc(Edge+272,32,2.2f,Aqua);
    for(int I=0;I<5;++I)
    {
        const float X=Edge+Lefts[I];
        const bool Hot=Inside(X,0,Widths[I],64);
        MapText(Names[I],X+(I?4:11),25,10.5f,1.f,Hot||I==0||I==4?Aqua:Muted);
        if(!I || Hot) Fill(X,61.5f,Widths[I],2,Aqua);
        if(!Tap(X,0,Widths[I],64)) continue;
        if(I==0){ PanelClosed=true; Chart.Expanded=false; }
        if(I==1) OpenMission(false);
        if(I==2) {
            if(Game.highWater>=wf::Day) { ReturnToLatest(); return; }
            const auto Reply=Game.request(wf::obj({{"op","standing"},{"t",Game.highWater}}));
            if(Reply["ok"].b()){ WatchSummary=Reply; ReturnTo=Page; Page=Screen::Menu; }
            else Say(TEXT("Outbrief unavailable"));
        }
        if(I==3) OpenLogTab(5);
        if(I==4){ ReturnTo=Page; Page=Screen::Menu; SaveGame(); }
    }
    Plate(Edge+766,23,30,18,3,Rule);Plate(Edge+767,24,28,16,2,Navy);
    Label(TEXT("Esc"),Edge+781,25,10,Aqua,2,1);
    const float Right=W-Edge;
    MapIcons(Right-185,32,11,Muted,.62f);
    MapText(TEXT("SGP4 ORBITS"),Right-170,26,9,.8f,Muted,1);
    Fill(Right-87,20,87,24,Ink(0x31403b));Fill(Right-86,21,85,22,Navy);
    Label(Game.rules.classification.ToUpper(),Right-43,26,9,Ink(0xb2c6b5),5,1,78);
}

void ACoralHUD::MapPreset(int Index)
{
    if(Index!=3) { Chart.Pick.Clear(); Board.Revision=-1; }
    else if(Chart.Pick.Selected>=0 && Chart.Pick.Selected<int(Game.assets.size())) {
        Asset=Chart.Pick.Selected;
        Orbital=Game.assets[Asset].field<0;
        Standoff=Game.assets[Asset].standoff;
    }
    Chart.View=Index; Chart.Following=INDEX_NONE; Chart.Expanded=false;
    Globe.Whole=Index==1; Globe.LookHeight=0.;
    Globe.Heading=Index==2?-.12:Index==3?.3:0.;
    Globe.Pitch=Index==0?.64:Index==1?0.:Index==2?.32:.78;
    Globe.Latitude=Index==1?18.:Index==2?15.:13.;
    Globe.Longitude=Index==1?115.:Index==2?114.:125.;
    MapZoom=1.f;
    if(Index==3 && Asset>=0 && Asset<int(Game.assets.size()))
    {
        Globe.LookHeight=.25;
        Globe.Latitude=Game.assets[Asset].loc.lat; Globe.Longitude=Game.assets[Asset].loc.lon;
        Chart.Following=Asset; Chart.FollowSlot=Slot;
    }
}
void ACoralHUD::ChartTools(float X,float Y,float Width)
{
    const float Edge=FMath::Clamp(W*.0215f,14.f,40.f),Right=X+Width-Edge;
    const auto Aqua=Ink(0x93e6ef),Muted=Ink(0x9fbccf);
    const TCHAR* Views[]={TEXT("THEATRE"),TEXT("EARTH"),TEXT("ORBIT"),TEXT("SURFACE")};
    for(int I=0;I<4;++I)
    {
        const float Top=Y+H*.48f-114+58*I;
        const bool Hot=Inside(Edge,Top,62,54),Marked=Chart.View==I;
        const auto Hue=Hot||Marked?Aqua:Muted;
        Plate(Edge,Top,62,54,4,Marked?Ink(0x245060):Ink(0x05101d,.20f));
        Plate(Edge+1,Top+1,60,52,3,Marked||Hot?Ink(0x082632,.96f):Ink(0x030d18,.9f));
        MapIcons(Edge+31,Top+17,I,Hue,.86f);
        Label(Views[I],Edge+31,Top+34,10,Hue,1,1);
        if(Tap(Edge,Top,62,54)) {
            const int Target=Chart.Pick.Selected;
            if(I==3 && Target>=0 && Target<int(Game.assets.size())) {
                if(Game.assets[Target].field>=0 && Game.now>=Game.highWater) {
                    OpenSensor(Target);
                    if(Page==Screen::Feed) { Standoff=Game.assets[Target].standoff; ChangeSight(false); }
                    return;
                }
            }
            MapPreset(I);
        }
    }
    const auto Span=[](double T) {
        const int M=FMath::Max(0,int(T/60.));
        return M<60?Num(M)+TEXT(" MIN"):Num(M/60)+TEXT(" H")+(M%60?TEXT(" ")+Num(M%60)+TEXT(" MIN"):FString());
    };
    const FString Weather=Chart.Data["pattern"].str().ToUpper();
    Disc(Edge+3,97,2.3f,Aqua);
    MapText(Span(Game.now)+TEXT(" ELAPSED  ·  ")+Span(wf::Day-Game.now)+TEXT(" TO THE DECISION  ·  ")+Weather,Edge+14,90,10.5f,1.75f,Ink(0xb5f5fd),1);
    Label(TEXT("South China Sea"),Edge-1,108,36,Paper,0);
    const TCHAR* Titles[]={TEXT("TASK AIRCRAFT"),TEXT("SENSORS"),TEXT("HANGAR"),TEXT("OPFOR SITES"),TEXT("LAYERS"),TEXT(""),TEXT("")};
    const float Sizes[]={136,104,101,126,92,40,40};
    float Left=Right-687;
    for(int I=0;I<7;++I)
    {
        const float SpanX=Sizes[I]; const bool Hot=Inside(Left,86,SpanX,34);
        const auto Hue=!I?Navy:Hot?Aqua:Muted;
        Plate(Left,86,SpanX,34,3,I?Ink(0x3b5361):Ink(0xafefde));
        Plate(Left+1,87,SpanX-2,32,2,!I?Ink(Hot?0xc9f8e9:0x9eebda):Hot?Ink(0x163443):Ink(0x05121c,.94f));
        if(I==2) AircraftPin(Left+19,103,22,0.,-1,3);
        else MapIcons(Left+(I<5?19:20),103,4+I,Hue,.73f);
        if(I<5) MapText(Titles[I],Left+34,96,10.6f,.72f,Hue,I?5:1);
        if(Tap(Left,86,SpanX,34))
        {
            if(I!=4) Chart.Expanded=false;
            switch(I)
            {
            case 0: OpenBoard(EBoardDialog::Dispatch);break;
            case 1: OpenBoard(EBoardDialog::Sensors);break;
            case 2: ReturnTo=Page;OpenHangar();break;
            case 3: OpenLogTab(6);break;
            case 4: Chart.Expanded=!Chart.Expanded;break;
            case 5: Chart.Snapshot=true;break;
            case 6: Chart.Hidden=true;break;
            }
        }
        Left+=SpanX+8;
    }
    if(Chart.Pick.Selected>=0) { DrawTrackCard(); return; }
    const TCHAR* Legends[]={TEXT("COLLECTOR"),TEXT("TARGET"),TEXT("OPFOR AIR DEFENCE"),TEXT("LASER"),TEXT("JAMMER")};
    const uint32 Swatches[]={0x8fdfec,0xf1d394,0xff806d,0xfa4464,0xe89139};
    float Pos=Edge;
    for(int I=0;I<5;++I)
    {
        if((I==2 && !Chart.Denial) || (I>=3 && !Chart.Space)) continue;
        Disc(Pos+2,H-197,2.3f,Ink(Swatches[I]));
        MapText(Legends[I],Pos+12,H-203,9.3f,.7f,Ink(0xc7d8e1));
        Pos+=TextWidth(Legends[I],9.3f,5)+FString(Legends[I]).Len()*.7f+32;
    }
    for(int I=0;I<2 && I<Game.state["events"].count();++I)
    {
        const auto Event=Game.state["events"][I]; const float Top=H-175+I*24;
        const auto Side=Event["side"].s();
        Disc(Edge+2,Top+7,2.f,Side=="blue"?Ink(0x8de1e4):Side=="red"?Ink(0xf28c7f):Gold);
        Label(Hm(Event["t"].n()).Replace(TEXT(":"),TEXT("")),Edge+14,Top+2,10,Muted,2);
        Label(Event["title"].str(),Edge+49,Top,12,Paper,0,0,482);
        if(Tap(Edge,Top,534,21)) OpenLogTab(0,Event["id"].str());
    }
    Label(TEXT("Select an aircraft to task it  ·  Select a satellite or an airborne aircraft to open its sensor"),Edge,H-128,10,Muted);
}
