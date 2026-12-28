// Both tabs share a read-only index. Selecting a mark changes only this
// view, never the watch clock, report history or unit orders.
void ACoralHUD::DrawReplayMap(float X,float Y,float Width,float Height,const wf::J& Selected,double At)
{
    if(!ReplayMap)
    {
        // Keep just the theatre on the GPU. The equirectangular world layer
        // also covers aircraft at Andersen, east of the detailed inset.
        TArray<uint8> Bytes;
        FImage Earth;
        if(FFileHelper::LoadFileToArray(Bytes,*(FPaths::ProjectContentDir()/TEXT("Art/Planet.jpg"))) &&
            FImageUtils::DecompressImage(Bytes.GetData(),Bytes.Num(),Earth))
        {
            Earth.ChangeFormat(ERawImageFormat::BGRA8,EGammaSpace::sRGB);
            const int Dx=Earth.SizeX/360,Dy=Earth.SizeY/180;
            FImage Tile;
            Tile.Init(60*Dx,40*Dy,ERawImageFormat::BGRA8,EGammaSpace::sRGB);
            for(int I=0;I<Tile.SizeY;++I)
                FMemory::Memcpy(Tile.AsBGRA8().GetData()+I*Tile.SizeX,
                    Earth.AsBGRA8().GetData()+(I+55*Dy)*Earth.SizeX+275*Dx,Tile.SizeX*sizeof(FColor));
            ReplayMap=FImageUtils::CreateTexture2DFromImage(Tile);
        }
    }
    const bool Located=Selected["lat"].has() && Selected["lon"].has();
    const double Lat=Selected["lat"].n(15.5), Lon=Selected["lon"].n(116);
    const double Span=FMath::Max(18.,21.*Height/Width), Across=Span*Width/Height;
    const double West=FMath::Clamp(116.-Across*.5+FMath::Max(0.,Lon-116.-Across*.36),95.,155.-Across);
    const double North=FMath::Clamp(15.5+Span*.5+FMath::Max(0.,Lat-15.5-Span*.34),Span-5.,35.);
    const auto Px=[&](double V){return X+float((V-West)*Width/Across);};
    const auto Py=[&](double V){return Y+float((North-V)*Height/Span);};
    const auto In=[&](float L,float T,float Pad){return L>X+Pad && L<X+Width-Pad && T>Y+Pad && T<Y+Height-Pad;};
    Plate(X,Y,Width,Height,6,Panel);
    const auto Accent=OutTab==2 || Selected["lane"].n()==4 || Selected["loss"].b()?Coral:Teal;
    if(ReplayMap) DrawTexture(ReplayMap.Get(),X*S,Y*S,Width*S,Height*S,(West-95)/60,(35-North)/40,
        Across/60,Span/40,Ink(0x96b7cb),BLEND_Opaque);
    Fill(X,Y,Width,Height,Ink(0x041320,.49f));
    for(int I=100;I<155;I+=5) if(In(Px(I),Y+Height*.5f,20))
    {
        Fill(Px(I),Y,1,Height,Ink(0xa6cde2,.14f));
        Label(Num(I)+TEXT("°E"),Px(I),Y+Height-21,12,Fog,2,1);
    }
    for(int I=5;I<35;I+=5) if(In(X+Width*.5f,Py(I),24))
    {
        Fill(X,Py(I),Width,1,Ink(0xa6cde2,.14f));
        Label(Num(I)+TEXT("°N"),X+8,Py(I)-18,12,Fog,2);
    }
    // Trails end at the inspected time. Never join two sorties across
    // a parked interval or draw a marker on a future part of the route.
    for(const auto& Trail:RedOrders.Replay["trails"].items())
    {
        float L=0,T=0;
        bool Flying=false;
        for(const auto& Point:Trail["path"].items())
        {
            const double Time=Point[0].n();
            if(Time>At) break;
            if(Time<At-3600.) continue;
            const float U=Px(Point[2].n()),V=Py(Point[1].n());
            if(Flying && In(L,T,2) && In(U,V,2))
                Stroke(L,T,U,V,Ink(0x8bd5ff,.16f+.65f*float(1.-(At-Time)/3600.)),1.6f);
            L=U; T=V; Flying=Point[3].b();
        }
        if(Flying && In(L,T,8)) { Disc(L,T,4.5f,Navy); Disc(L,T,2.8f,Ice); }
    }
    for(const auto& Site:RedOrders.Replay["sectors"].items())
    {
        const float L=Px(Site["lon"].n()),T=Py(Site["lat"].n());
        if(!In(L,T,12)) continue;
        const bool SiteSelected=Located && FMath::Abs(Px(Lon)-L)<18 && FMath::Abs(Py(Lat)-T)<18;
        if(!SiteSelected) { Disc(L,T,5,Navy); Ring(L,T,4,Gold,1.5f); }
        const FString Name=Site["place"].str();
        const float D=TextWidth(Name,14,5)+14;
        const float Left=L+D+16<X+Width-(T<Y+61?38:0)?L+15:L-D-15;
        if(Left<X+2 || (!SiteSelected && Located && FMath::Abs(Py(Lat)-T)<26 && Px(Lon)>Left-20 && Px(Lon)<Left+D+20)) continue;
        Plate(Left,T-12,D,24,3,Ink(0x04101b,.86f));
        Label(Name,Left+7,T-9,14,SiteSelected?Accent:Paper,5);
    }
    const float U=Px(Lon), V=Py(Lat);
    if(Located && In(U,V,15))
    {
        Disc(U,V,14,Ink(0x051520,.76f));
        Ring(U,V,12,Accent,1.7f); Disc(U,V,4,Accent);
        for(int I:{-1,1})
        {
            Stroke(U+I*8,V,U+I*16,V,Accent,1.5f);
            Stroke(U,V+I*8,U,V+I*16,Accent,1.5f);
        }
    }
    Label(TEXT("N"),X+Width-19,Y+7,13,Paper,2,1);
    Stroke(X+Width-19,Y+26,X+Width-19,Y+43,Paper,1.5f);
    for(int I:{-1,1}) Stroke(X+Width-19,Y+26,X+Width-19+I*4,Y+34,Paper,1.5f);
}

// All three stages stay visible. The highlighted order, map and commander's
// account refer to the same issue time, separate from its effective interval.
void ACoralHUD::DrawRedOrders(float X)
{
    if(Page!=Screen::End || Game.now<wf::Day || Game.highWater<wf::Day) return;
    auto& View=RedOrders;
    View.Playing=false;
    if(!View.Data.object()) View.Data=Game.request(wf::obj({{"op","redOrders"},{"t",Game.now}}));
    if(!View.Replay.object()) View.Replay=Game.request(wf::obj({{"op","debriefReplay"},{"t",Game.now}}));
    const auto Stages=View.Data["stages"];
    if(!View.Data["ok"].b() || Stages.count()!=3)
    {
        Label(TEXT("OPFOR decisions unavailable"),X,277,18,Gold);
        return;
    }
    for(int I=0;I<3;++I)
        if(Tap(X+452*I,178,436,74)) { View.Stage=I; View.First=View.Move=View.Offset=0; }
    for(int I=0;I<3;++I)
    {
        const auto Item=Stages[I];
        const int Count=int(Item["count"].n());
        const float L=X+452*I;
        const bool On=View.Stage==I;
        Plate(L,178,436,74,6,On?Ink(0x123532):Inside(L,178,436,74)?Raised:Panel);
        if(On) Fill(L+7,249,422,3,Teal);
        Label(Zero(I+1),L+17,201,21,On?Teal:Fog,2);
        Fill(L+57,193,1,43,Rule);
        Label(Item["name"].str(),L+75,188,20,On?Teal:Paper,1,0,253);
        Label(Num(Count)+(Count==1?TEXT(" order"):TEXT(" orders")),L+417,193,14,On?Teal:Fog,2,2,83);
        Label(Item["from"].str()+TEXT("   –   ")+Item["until"].str(),L+75,218,14,Fog,2);
    }
    const auto Stage=Stages[View.Stage], Moves=Stage["moves"], Geo=View.Replay["stages"][View.Stage];
    const int Count=Moves.count(), Per=7;
    if(!Count) View.Move=INDEX_NONE;
    Plate(X,268,360,532,6,Panel);
    if(Button(Count?TEXT("Commander's estimate"):TEXT("Stage brief"),X+14,282,332,42,View.Move<0?2:0,16))
    { View.Move=INDEX_NONE; View.Offset=0; }
    if(Count>Per)
    {
        const bool Over=Inside(X,334,360,406);
        const bool Prev=Button(TEXT("<"),X+14,749,48,38) || (Over && ReviewKey(EKeys::MouseScrollUp));
        const bool Next=Button(TEXT(">"),X+298,749,48,38) || (Over && ReviewKey(EKeys::MouseScrollDown));
        const int To=FMath::Clamp(View.First+Per*(int(Next)-int(Prev)),0,(Count-1)/Per*Per);
        if(To!=View.First) { View.First=View.Move=To; View.Offset=0; }
        Label(Num(View.First+1)+TEXT(" – ")+Num(FMath::Min(Count,View.First+Per))+TEXT(" of ")+Num(Count),X+180,759,14,Fog,2,1);
    }
    else Label(Num(int(View.Data["reviews"].n()))+TEXT(" REVIEWS    /    CAPACITY ")+Num(int(View.Data["capacity"].n())),
        X+19,758,13,Fog,2);
    if(!Count) Label(TEXT("No orders in this stage."),X+18,354,16,Fog);
    for(int I=View.First;I<FMath::Min(Count,View.First+Per);++I)
    {
        const float Y=334+(I-View.First)*58;
        if(Tap(X,Y,360,58)) { View.Move=I; View.Offset=0; }
        const bool On=I==View.Move;
        if(On || Inside(X,Y,360,58)) Fill(X,Y,360,58,On?Ink(0x123635):Raised);
        if(On) Fill(X,Y+4,3,50,Teal);
        Fill(X+16,Y+57,328,1,Rule);
        Label(Moves[I]["issued"].str().Right(5),X+18,Y+19,15,On?Teal:Fog,2);
        Label(Moves[I]["label"].str(),X+85,Y+17,17,Paper,5,0,259);
    }
    const auto Move=Moves[View.Move], Selected=Geo["moves"][View.Move<0?0:View.Move];
    const double At=Selected["t"].n(Geo["t"].n());
    const float M=X+376,L=X+828;
    Plate(M,268,414,532,6,Panel);
    Label(TEXT("SOUTH CHINA SEA"),M+17,285,14,Fog,2);
    Label(Clock(At),M+397,284,15,Teal,2,2);
    DrawReplayMap(M,319,414,414,Selected,At);
    Label(Selected["place"].str(TEXT("Theatre overview")),M+18,753,18,Paper,5,0,377);
    Plate(X+806,268,534,532,6,Panel);
    Label(View.Move<0?TEXT("COMMAND ESTIMATE"):TEXT("OPFOR ORDER"),L,287,14,Coral,2);
    if(Count) Label(TEXT("ISSUED   ")+Moves[FMath::Max(0,View.Move)]["issued"].str(),X+1318,287,14,Fog,2,2);
    Label(View.Move<0?View.Data["role"].str():Move["label"].str(),L,320,23,Paper,1,0,490);
    if(View.Move<0)
    {
        Fill(L,367,490,1,Rule);
        FString Body=View.Data["objective"].str()+TEXT("\n\n")+Stage["intent"].str();
        if(Count) Body+=TEXT("\n\n")+Stage["estimate"].str();
        SheetText(Body,L,389,490,390,View.Offset);
        return;
    }
    Label(TEXT("Target   /   ")+Move["target"].str()+
        (Selected["place"].has() && Selected["place"].str()!=Move["target"].str()?TEXT("   ·   ")+Selected["place"].str():FString()),L,358,16,Fog,2,0,490);
    Fill(L,395,490,1,Rule);
    const FString Headings[]={TEXT("STAGE INTENT"),TEXT("RATIONALE"),TEXT("EFFECT")};
    const FString Detail[]={Stage["intent"].str(),Move["rationale"].str(),Move["effect"].str()};
    TArray<FString> Lines[3];
    int Rows=0;
    for(int I=0;I<3;++I)
    {
        FString Line=Detail[I];
        while(!Line.IsEmpty())
        {
            int End=Line.Len();
            while(End>1 && TextWidth(Line.Left(End),16)>488)
            {
                int Cut=End-1;
                while(Cut>0 && Line[Cut]!=' ') --Cut;
                End=Cut>0?Cut:End-1;
            }
            Lines[I].Add(Line.Left(End)); ++Rows;
            Line=Line.Mid(End).TrimStart();
        }
    }
    if(Rows>10)
    {
        FString Body;
        for(int I=0;I<3;++I) Body+=Headings[I]+TEXT("\n")+Detail[I]+TEXT("\n\n");
        SheetText(Body,L,413,490,355,View.Offset);
    }
    else
    {
        float Y=414;
        for(int I=0;I<3;++I)
        {
            Label(Headings[I],L,Y,14,I==2?Gold:Teal,2);
            Y+=25;
            for(const auto& Line:Lines[I]) { Label(Line,L,Y,16,Paper,0,0,490); Y+=22; }
            Y+=17;
        }
    }
}

void ACoralHUD::DrawEndTimeline(float X)
{
    if(Page!=Screen::End || Game.now<wf::Day || Game.highWater<wf::Day) return;
    auto& View=RedOrders;
    if(!View.Replay.object()) View.Replay=Game.request(wf::obj({{"op","debriefReplay"},{"t",Game.now}}));
    const auto Events=View.Replay["events"], Lanes=View.Replay["lanes"];
    if(!Events.count() || Lanes.count()!=5)
    {
        Label(TEXT("Watch timeline unavailable"),X,277,18,Gold);
        return;
    }
    const FLinearColor Tints[]={Fog,Ice,Teal,Gold,Coral};
    const auto Row=[](int I){return 278.f+I*37;};
    const auto Col=[&](double Time){return X+184+1122*float(Time/wf::Day);};
    const auto Select=[&](int I)
    {
        View.Event=I; View.EventOffset=0; View.Playing=false;
    };
    if(View.Lane<0)
    {
        View.Lane=0;
        for(int I=0;I<Events.count();++I) if(Events[I]["loss"].b())
        { View.Lane=2; Select(I); break; }
    }
    int Counts[5]={};
    for(int I=0;I<Events.count();++I) ++Counts[FMath::Clamp(int(Events[I]["lane"].n()),0,4)];
    Plate(X,178,1340,303,6,Panel);
    for(int I=0;I<5;++I)
    {
        if(Counts[I] && Tap(X+11,Row(I)-16,151,32))
        {
            View.Lane=View.Lane==I+1?0:I+1;
            Select(View.Event);
        }
    }
    const int HoverRow=FMath::RoundToInt((MY-278)/37);
    int Hover=INDEX_NONE;
    float Best=MAX_flt;
    if(HoverRow>=0 && HoverRow<5 && Inside(X+171,261,1149,185))
    {
        for(int I=0;I<Events.count();++I)
        {
            const auto E=Events[I];
            if(int(E["lane"].n())!=HoverRow) continue;
            const float Dist=FMath::Abs(MX-Col(E["t"].n()));
            if(Dist<Best) { Best=Dist; Hover=I; }
        }
        if(Hover>=0 && Tap(X+171,261,1149,185))
        {
            if(View.Lane && View.Lane!=HoverRow+1) View.Lane=HoverRow+1;
            Select(Hover);
        }
    }
    TArray<int> Visible;
    for(int I=0;I<Events.count();++I)
        if(!View.Lane || int(Events[I]["lane"].n())+1==View.Lane) Visible.Add(I);
    if(Visible.IsEmpty()) { View.Lane=0; return; }
    int Cursor=Visible.IndexOfByKey(View.Event);
    if(Cursor<0) { Cursor=0; Select(Visible[0]); }
    const int Last=Visible.Num()-1;
    const bool Over=Inside(X,497,360,303);
    if(Button(TEXT("Previous"),X+966,188,102,40) || (Over && ReviewKey(EKeys::MouseScrollUp)))
        Select(Visible[Cursor=Cursor>0?Cursor-1:Last]);
    if(Button(TEXT("Next"),X+1076,188,112,40) || (Over && ReviewKey(EKeys::MouseScrollDown)))
        Select(Visible[Cursor=Cursor<Last?Cursor+1:0]);
    if(Button(View.Playing?TEXT("Pause"):TEXT("Play"),X+1196,188,126,40,View.Playing?2:1))
    {
        if(!View.Playing && Cursor==Last) Select(Visible[Cursor=0]);
        View.Playing=!View.Playing;
        View.PlayStart=Elapsed;
    }
    if(View.Playing && Elapsed-View.PlayStart>=2.5f)
    {
        if(Cursor==Last) View.Playing=false;
        else { View.Event=Visible[++Cursor]; View.EventOffset=0; View.PlayStart=Elapsed; }
    }
    const int First=FMath::Clamp(Cursor-2,0,FMath::Max(0,Last-4));
    for(int I=First;I<=FMath::Min(Last,First+4);++I)
        if(Tap(X,548+(I-First)*49,360,49)) Select(Visible[Cursor=I]);
    const auto Active=Events[View.Event];
    const double At=Active["t"].n();
    const int Line=int(Active["lane"].n());
    const auto Accent=Active["loss"].b()?AlertRed:Tints[Line];
    Label(TEXT("Watch timeline"),X+20,193,22,Paper,1);
    Label(Clock(At),X+239,196,18,Teal,2);
    Label(Num(Cursor+1)+TEXT(" / ")+Num(Last+1)+TEXT(" EVENTS"),X+942,198,14,Fog,2,2);
    for(int I=0;I<=24;++I)
    {
        const float L=Col(I*3600.);
        Fill(L,262,1,183,I%3==0?Rule:Ink(0x233a49,.55f));
        if(I%3==0) Label(Zero(I)+TEXT(":00"),L,237,13,Fog,2,1);
    }
    for(int I=0;I<5;++I)
    {
        const float Y=Row(I);
        const bool On=View.Lane==I+1;
        if(On || (Counts[I] && Inside(X+11,Y-16,151,32))) Plate(X+11,Y-16,151,32,4,Raised);
        if(On) Fill(X+11,Y-12,3,24,Tints[I]);
        Disc(X+28,Y,3.5f,Tints[I]);
        Label(Lanes[I].str().ToUpper(),X+41,Y-9,14,Tints[I],2);
        Label(Num(Counts[I]),X+150,Y-9,14,Fog,2,2);
        Fill(X+184,Y,1122,1,Rule);
    }
    const float Head=Col(At);
    Fill(Head,261,1,185,Teal);
    for(int I=0;I<Events.count();++I)
    {
        const auto E=Events[I];
        const int Lane=int(E["lane"].n());
        const float L=Col(E["t"].n()),Y=Row(Lane);
        if(E["loss"].b()) { Disc(L,Y,8,Navy); Mark(L,Y,7,AlertRed); }
        else Disc(L,Y,3.7f,View.Lane && Lane!=View.Lane-1?Rule:Tints[Lane]);
    }
    Disc(Head,Row(Line),9,Navy); Ring(Head,Row(Line),8,Accent,2); Disc(Head,Row(Line),4,Accent);
    if(Hover>=0)
    {
        const auto Item=Events[Hover];
        Ring(Col(Item["t"].n()),Row(HoverRow),7,Paper,1);
        Label(Clock(Item["t"].n())+TEXT("   /   ")+Item["title"].str(),X+184,453,15,Paper,5,0,1120);
    }
    else Label(TEXT("Select a row label to filter events. Select a marker to inspect it."),X+184,453,14,Fog,0);

    Plate(X,497,360,303,6,Panel);
    Label(View.Lane?Lanes[View.Lane-1].str().ToUpper():TEXT("ALL EVENTS"),X+17,514,14,Fog,2);
    if(View.Lane && Button(TEXT("Clear filter"),X+224,505,123,34,0,14)) { View.Lane=0; View.Playing=false; }
    for(int I=First;I<=FMath::Min(Last,First+4);++I)
    {
        const auto E=Events[Visible[I]];
        const float Y=548+(I-First)*49;
        if(I==Cursor || Inside(X,Y,360,49)) Fill(X,Y,360,49,I==Cursor?Ink(0x123635):Raised);
        if(I==Cursor) Fill(X,Y+3,3,43,Accent);
        Fill(X+15,Y,330,1,Rule);
        Label(Hm(E["t"].n()),X+16,Y+15,14,Tints[int(E["lane"].n())],2);
        FString Title=E["title"].str();
        if(Title.Len()>31) Title=Title.Left(30)+TEXT("…");
        Label(Title,X+82,Y+14,16,Paper,5,0,262);
    }
    Plate(X+376,497,414,303,6,Panel);
    DrawReplayMap(X+376,497,414,251,Active,At);
    Label(Active["place"].str(TEXT("South China Sea")),X+394,763,16,Paper,5,0,378);
    const float L=X+828;
    Plate(X+806,497,534,303,6,Panel);
    Label(Lanes[Line].str().ToUpper(),L,515,14,Accent,2);
    Label(Clock(At),X+1318,515,14,Fog,2,2);
    Label(Active["title"].str(),L,548,21,Paper,1,0,490);
    Fill(L,588,490,1,Rule);
    const bool IsOrder=Active["move"].has();
    SheetText(Active["detail"].str(),L,605,490,IsOrder?127:176,View.EventOffset);
    if(IsOrder && Button(TEXT("Open OPFOR order"),L,744,205,40,0,16))
    {
        View.Stage=int(Active["stage"].n()); View.Move=int(Active["move"].n());
        View.First=View.Move/7*7; View.Offset=0; View.Playing=false; OutTab=2;
    }
}
