// The web map occupied the entire stage. The rails and open collector
// panel cover it without shifting the geographic anchor under the cursor.
void ACoralHUD::DrawDesk(bool Planning)
{
    const float Edge=FMath::Clamp(W*.0215f,14.f,40.f),Right=W-Edge;
    const bool ShowLayers=Chart.Expanded;
    const bool HitLayers=ShowLayers && Inside(Right-330,130,330,399);
    const bool Input=Click;
    if(HitLayers) Click=false;
    DrawMap(0,0,W,H);
    if(!PanelClosed)
    {
        if(Planning) Collectors(Right-350,132,350);
        else Requirements(Right-350,132,350);
    }
    DrawSteps();
    if(!Chart.Expanded) return;
    if(HitLayers) Click=Input;
    const float X=Right-330,Y=130;
    Plate(X,Y,330,399,8,Rule); Plate(X+1,Y+1,328,397,7,Ink(0x071722,.99f));
    Label(TEXT("Map layers and alerts"),X+20,Y+16,19,Paper,5);
    if(Button(TEXT("×"),Right-48,Y+11,35,32,3,19)) Chart.Expanded=false;
    int Index=0;
    const auto Row=[&](const TCHAR* Text,bool& Value){
        const float Top=Y+55+Index++*40;
        if(Tap(X+9,Top,312,39)) Value=!Value;
        if(Inside(X+9,Top,312,39)) Fill(X+9,Top,312,39,Raised);
        Label(Text,X+20,Top+10,14,Value?Paper:Fog);
        Plate(Right-57,Top+11,34,18,9,Value?Ink(0x327b7e):Rule);
        Disc(Right-(Value?32:48),Top+20,6.4f,Value?Teal:Fog);
    };
    Row(TEXT("OPFOR air defences and closures"),Chart.Denial);
    Row(TEXT("Laser and jammer sites"),Chart.Space);
    Row(TEXT("Collector reach"),Chart.Coverage);
    Row(TEXT("Weather"),Chart.Weather);
    Row(TEXT("Satellite orbits"),Chart.Orbits);
    Row(TEXT("Movement trails"),Chart.Trails);
    Row(TEXT("Labels"),Chart.Labels);
    Fill(X+15,Y+338,300,1,Rule);
    if(Button(TEXT("METOC"),X+17,Y+350,126,34,0,13)) { Chart.Expanded=false; OpenLogTab(6,TEXT("weather")); }
    if(Button(Chart.Following==Asset?TEXT("Stop following"):TEXT("Follow collector"),X+151,Y+350,162,34,0,13))
    {
        if(Chart.Following==Asset) { Chart.Following=INDEX_NONE; Chart.Expanded=false; }
        else MapPreset(3);
    }
}
void ACoralHUD::DrawMap(float X,float Y,float Width,float Height)
{
    Globe.Origin={X+Width*.5,Y+Height*.5};
    const double Aspect=Width/Height;
    const double Initial=Chart.View==1?382./FMath::Min(1.,Aspect):Chart.View==2?95.:
        Chart.View==3?9.:FMath::Clamp(103./Aspect,65.,320.);
    Globe.Range=FMath::Clamp(Initial/MapZoom,Globe.Whole?107.:7.,520.);
    if(Chart.Following>=0 && Chart.Following<int(Game.assets.size()))
        Globe.LookHeight=FMath::Max(.25,Game.assets[Chart.Following].data["alt"].n());
    TrackCollector();
    Globe.SetCamera(Height);
    const float DayMix=Globe.Daylight(FMath::RoundToInt(Width),FMath::RoundToInt(Height),
                                      Game.now,Game.rules.epoch,Map,MapLater);
    DrawTexture(Map,X*S,Y*S,Width*S,Height*S,0,0,1,1);
    if(DayMix>0.f && MapLater)
        DrawTexture(MapLater,X*S,Y*S,Width*S,Height*S,0,0,1,1,FLinearColor(1.f,1.f,1.f,DayMix),BLEND_Translucent);
    const bool Hide=Chart.Hidden || Chart.Snapshot;
    const float Edge=FMath::Clamp(W*.0215f,14.f,40.f);
    const bool Input=Click;
    auto& Pick=Chart.Pick;
    Pick.BeginFrame();
    if(!Hide && Pick.Selected>=0) RefreshBoard();
    const auto CardBox=TrackBounds();
    const auto Covered=[&](double U,double V) {
        const auto In=[&](float L,float T,float Span,float Depth) { return U>=L && U<L+Span && V>=T && V<T+Depth; };
        return In(0,0,W,64) || In(0,H-109,W,109) ||
            In(W-Edge-700,76,708,49) || In(Edge,H*.48f-114,62,228) ||
            In(W-Edge-565,H-182,570,60) ||
            (Pick.Selected>=0?In(CardBox.X,CardBox.Y,CardBox.W,CardBox.H):In(Edge,H-181,542,58)) ||
            (!PanelClosed && In(W-Edge-350,132,350,H-325)) ||
            (Chart.Expanded && In(W-Edge-330,130,330,399)) || (In(24,H-247,660,145) && ShowAlert());
    };
    const bool Toolbar=Covered(MX,MY);
    if(Hide || Toolbar) Click=false;
    PlotLayers(X,Y,Width,Height);
    if(!Hide)
    {
        MapEntities();
        ChartNames(X,64,Width,Height-173);
        auto& Pins=Pick.Visible;
        Pins.erase(std::remove_if(Pins.begin(),Pins.end(),[&](const auto& Pin){return Covered(Pin.X,Pin.Y);}),Pins.end());
        bool FocusVisible=false;
        for(const auto& Pin:Pins) if(Pin.Id==Pick.Focus) {
            FocusVisible=true; Ring(Pin.X,Pin.Y,16,Paper,1.4f);
        }
        if(!FocusVisible) Pick.Focus=INDEX_NONE;
    }
    if(Toolbar || Hide) Click=Input;
    if(Hide)
    {
        if(Chart.Snapshot) return;
        if(Inside(W-175,0,175,78) && Button(TEXT("Show map    H"),W-155,17,137,40)) Chart.Hidden=false;
    }
    else ChartTools(X,Y,Width);
    if((Hide || !Toolbar) && Board.Dialog==EBoardDialog::Closed) MoveMap(X,Y,Width,Height);
    else Dragging=Pick.Waiting=false;
}
void ACoralHUD::MoveMap(float X,float Y,float Width,float Height)
{
    auto& Pick=Chart.Pick;
    if(!Inside(X,Y,Width,Height)) { Dragging=Pick.Waiting=false; return; }
    const bool Held=PlayerOwner->IsInputKeyDown(EKeys::LeftMouseButton);
    const auto Pressed=[&](FKey Key) { return PlayerOwner->WasInputKeyJustPressed(Key); };
    const int DX=int(Pressed(EKeys::Right))-int(Pressed(EKeys::Left));
    const int DY=int(Pressed(EKeys::Up))-int(Pressed(EKeys::Down));
    if(DX || DY)
    {
        Chart.Following=INDEX_NONE;
        const double Step=FMath::Clamp(Globe.Range/50.,.02,4.);
        Globe.Latitude=FMath::Clamp(Globe.Latitude+DY*Step,-85.,85.);
        Globe.Longitude=FRotator::NormalizeAxis(Globe.Longitude+DX*Step);
    }
    const int Wheel=int(Pressed(EKeys::MouseScrollUp)||Pressed(EKeys::Equals))-int(Pressed(EKeys::MouseScrollDown)||Pressed(EKeys::Hyphen));
    if(Wheel)
    {
        const float MinZoom=float(Globe.Range*MapZoom/520.);
        const float MaxZoom=float(Globe.Range*MapZoom/(Globe.Whole?107.:7.));
        const float Factor=Pressed(EKeys::Equals)||Pressed(EKeys::Hyphen)?1.25f:1.18f;
        MapZoom=FMath::Clamp(MapZoom*(Wheel>0?Factor:1.f/Factor),MinZoom,MaxZoom);
    }
    if(Tap(X,Y,Width,Height)) {
        Dragging=true; Previous={MX,MY}; Chart.Expanded=false; Pick.Start(MX,MY);
    }
    if(Dragging && !Held) {
        if(!Chart.Hidden && !Pick.Moved(MX,MY)) {
            const int Hit=Pick.Nearest(MX,MY);
            if(Hit>=0) SelectTrack(Hit);
            if(Pick.DoubleClick(MX,MY,Elapsed)) FocusTrack();
        }
        Dragging=Pick.Waiting=false;
    }
    if(Dragging && Held)
    {
        if(!Pick.Moved(MX,MY) || (Previous.X==MX && Previous.Y==MY)) return;
        const bool Orbit=PlayerOwner->IsInputKeyDown(EKeys::LeftShift)||PlayerOwner->IsInputKeyDown(EKeys::RightShift) ||
            (Chart.Following>=0 && Globe.Range<12.);
        if(Orbit) {
            Globe.Heading=FRotator::NormalizeAxis((Globe.Heading-(MX-Previous.X)*.006)/FChartLens::Rad)*FChartLens::Rad;
            Globe.Pitch=FMath::Clamp(Globe.Pitch+(MY-Previous.Y)*.006,0.,1.4);
            Previous={MX,MY};
            return;
        }
        Chart.Following=INDEX_NONE;
        double U0,V0,U1,V1,Z;
        if(Globe.Inverse(Previous.X,Previous.Y,U0,V0,Z) && Globe.Inverse(MX,MY,U1,V1,Z))
        {
            Globe.Longitude=FRotator::NormalizeAxis(Globe.Longitude+360.*(U0-U1));
            Globe.Latitude=FMath::Clamp(Globe.Latitude+180.*(V1-V0),-89.,89.);
        }
        else
        {
            Globe.Longitude=FRotator::NormalizeAxis(Globe.Longitude+(Previous.X-MX)*57.3/Globe.Radius);
            Globe.Latitude=FMath::Clamp(Globe.Latitude+(MY-Previous.Y)*57.3/Globe.Radius,-89.,89.);
        }
        Previous={MX,MY};
    }
    else Dragging=false;
}

void ACoralHUD::MapEntities()
{
    const float Edge=FMath::Clamp(W*.0215f,14.f,40.f);
    auto& Taken=Globe.Occupied;
    auto Block=[&](double X,double Y,double Width,double Height)
    { Taken.Emplace(FVector2D(X,Y),FVector2D(X+Width,Y+Height)); };
    Block(0,0,W,66);
    Block(Edge,80,500,74); Block(W-Edge-696,84,700,37);
    Block(Edge,H*.48f-115,62,231);
    Block(0,H-109,W,109); Block(W-Edge-560,H-182,565,72);
    if(Chart.Pick.Selected>=0) {
        const auto Bounds=TrackBounds();
        Block(Bounds.X,Bounds.Y,Bounds.W,Bounds.H);
    } else Block(0,H-207,535,98);
    if(!PanelClosed) Block(W-Edge-350,132,350,H-325);
    if(Chart.Expanded) Block(W-Edge-330,130,330,399);
    const auto Visible=[&](const FVector2D& P) { return P.X>=10 && P.X<W-10 && P.Y>=74 && P.Y<H-120; };
    // Reserve every projected pin before the first callout is placed.
    // A small aircraft can otherwise cover a PIR label or lose its wing
    // behind an unrelated callout at Earth scale. Render from the same
    // projected centre used by the reservation and the pointer test.
    const double SlotSize=FMath::RoundToDouble(FMath::Clamp(32.*pow(42./Globe.Range,.32),22.,38.));
    const float PinSize=float(FMath::Max(28.,SlotSize));
    const double Clearance=FMath::CeilToDouble(PinSize*.45);
    TArray<FVector2D,TInlineAllocator<16>> Pins;
    Pins.Init(FVector2D(-10000.,-10000.),int(Game.assets.size()));
    TArray<int,TInlineAllocator<8>> Stands[3];
    TArray<int,TInlineAllocator<3>> FieldOrder;
    for(int I=0;I<Pins.Num();++I) {
        const auto& A=Game.assets[I];
        if(A.field<0 || A.field>=3 || A.phase==wf::Phase::Lost) continue;
        if(A.data["airborne"].b()) {
            const auto P=Globe.Project(A.loc.lat,A.loc.lon,A.data["flight"]["alt"].n(A.data["alt"].n()));
            if(Visible(P)) Pins[I]=P;
        } else {
            if(Stands[A.field].IsEmpty()) FieldOrder.Add(A.field);
            Stands[A.field].Add(I);
        }
    }
    // Keep the original parkingLayout offsets even at Earth scale, where
    // neighboring airfields may share a column. Only touch screen slots.
    const double Spacing=FMath::Max(27.,SlotSize+6.),Radius=SlotSize*.5;
    TArray<FVector2D,TInlineAllocator<8>> ParkedSlots;
    double FirstY[3]={H,H,H};
    for(int FieldIndex:FieldOrder) {
        const auto& Home=Game.fields[FieldIndex].loc;
        const auto P=Globe.Project(Home.lat,Home.lon,.25);
        if(!Visible(P)) continue;
        const auto& Stand=Stands[FieldIndex];
        for(int J=0;J<Stand.Num();++J) {
            const double Anchor=P.Y+(J-(Stand.Num()-1)*.5)*Spacing;
            auto& ParkPoint=Pins[Stand[J]];
            ParkPoint=P;
            for(int Shift:{0,1,-1,2,-2,3,-3,4,-4}) {
                const double Row=FMath::Clamp(Anchor+Shift*Spacing,Radius,H-Radius);
                if(ParkedSlots.ContainsByPredicate([&](const FVector2D& Used){
                    return FMath::Abs(P.X-Used.X)<SlotSize+2. && FMath::Abs(Row-Used.Y)<25.;
                })) continue;
                ParkPoint.Y=Row;
                ParkedSlots.Add(ParkPoint);
                break;
            }
            FirstY[FieldIndex]=FMath::Min(FirstY[FieldIndex],ParkPoint.Y);
        }
    }
    for(const auto& P:Pins) if(P.X>=0.) Block(P.X-Clearance,P.Y-Clearance,2*Clearance,2*Clearance);
    for(const auto& Site:Chart.Data["sites"].items()) {
        if(Site["space"].b()?!Chart.Space:!Chart.Denial) continue;
        const auto P=Globe.Project(Site["lat"].n(),Site["lon"].n());
        if(Visible(P)) Block(P.X-8,P.Y-8,16,16);
    }
    const auto Tag=[&](FVector2D P,const FString& Title,const FString& Sub,FLinearColor Tint,bool Left,bool Parked=false,bool Air=false)
    {
        if(!Chart.Labels) return false;
        const double Width=FMath::Max(double(TextWidth(Title,11,2))+(Parked?53.:0.),double(TextWidth(Sub,10,2)))+18.;
        const double Height=Sub.IsEmpty()?21.:34.;
        for(int Lane:{0,-1,1,-2,2,-3,3,-4,4,-5,5,-6,6,-7,7})
        {
            for(int Side:{Left?-1:1,Left?1:-1})
            {
                const double Gap=Air?FMath::Max(Parked?19.:17.,Clearance+3.):17.;
                const double L=P.X+(Side>0?Gap:-Gap-Width),Top=P.Y+Lane*(Height+3.)-Height*.5;
                if(L<4. || L+Width>W-4. || Top<64. || Top+Height>H-109.) continue;
                const FBox2D Box(FVector2D(L-2,Top-1),FVector2D(L+Width+2,Top+Height+1));
                if(Taken.ContainsByPredicate([&](const FBox2D& Rect){return Rect.Intersect(Box);})) continue;
                Taken.Add(Box);
                if(Lane) {
                    const FVector2D End(Side>0?L:L+Width,Top+Height*.5);
                    const FVector2D Start=P+(End-P).GetSafeNormal()*(Air?Clearance:11.);
                    Stroke(Start.X,Start.Y,End.X,End.Y,Ink(0xb6e7f8,.38f),1.f);
                }
                const bool Hot=Inside(L,Top,Width,Height);
                Plate(L,Top,Width,Height,2,Ink(Hot?0x164052:0x031221,Hot?.98f:.84f));
                Fill(L,Top+3,1,Height-6,Tint);
                Label(Title,L+8,Top+3,11,Tint,2);
                if(Parked) Label(TEXT("PARKED"),L+Width-7,Top+5,9,Gold,1,2);
                if(!Sub.IsEmpty()) Label(Sub,L+8,Top+18,10,Ink(0xc5dce7),2);
                return Tap(L,Top,Width,Height);
            }
        }
        return false;
    };
    for(const auto& Q:Game.pirs) if(Q.issued<=Game.now)
    {
        const auto P=Globe.Project(Q.loc.lat,Q.loc.lon);
        if(Visible(P)) Block(P.X-11,P.Y-11,22,22);
    }
    for(int I=0;I<int(Game.pirs.size());++I)
    {
        const auto& Q=Game.pirs[I];
        if(Q.issued>Game.now || Game.now>=Q.deadline+3600 || (Game.now>=Q.deadline && Q.state!="open")) continue;
        const auto P=Globe.Project(Q.loc.lat,Q.loc.lon);
        if(!Visible(P)) continue;
        const auto Tint=Q.complete?Teal:Game.open(I)?Ink(0xffdb94):Fog;
        Disc(P.X,P.Y,10,Ink(0x050f19,.91f));
        Ring(P.X,P.Y,10,Tint,1.2f);Ring(P.X,P.Y,4,Tint,1.1f);Disc(P.X,P.Y,1.7f,Tint);
        const FString Title=Utf(Q.id)+TEXT(" · Priority ")+Num(Q.priority)+(Q.moving?TEXT(" · ESTIMATE"):TEXT(""));
        const auto TrackEstimate=Q.data["estimate"];
        FString More=TEXT("LTIOV ")+Hm(Q.deadline).Replace(TEXT(":"),TEXT(""));
        const auto Look=Chart.Data["available"][Utf(Q.id)].str();
        if(!Look.IsEmpty()) More=Look+TEXT(" in reach");
        else if(Game.now>=Q.deadline) More=TEXT("LTIOV passed");
        else if(Q.state!="open") More=Utf(Q.state);
        if(Q.moving)
        {
            const auto Motion=TrackEstimate["kn"].n()<2.?FString(TEXT("no way on")):FString::Printf(TEXT("%03d° %d kt"),
                FMath::RoundToInt32(TrackEstimate["course"].n()),FMath::RoundToInt32(TrackEstimate["kn"].n()));
            More=Motion+TEXT(" · within ")+Num(FMath::RoundToInt32(TrackEstimate["radiusKm"].n()))+TEXT(" km · ")+More;
        }
        if(Tag(P,Title,More,Tint,Q.id=="PIR-3" || !Q.parent.empty()) || Tap(P.X-10,P.Y-10,20,20))
        { Pir=I; OpenBoard(EBoardDialog::Requirement,I); }
    }
    // The original marker stack spaces airframes sharing a ramp but keeps
    // one geographic anchor. Never offset an airborne sensor footprint.
    for(int I=0;I<3;++I)
    {
        auto& Field=Game.fields[I]; const auto P=Globe.Project(Field.loc.lat,Field.loc.lon);
        if(!Visible(P)) continue;
        const FVector2D FieldTag(P.X-15.,FirstY[I]<H?FirstY[I]-Spacing*.5-13.:P.Y-16.);
        const TCHAR* Names[]={TEXT("// BASA AIR BASE"),TEXT("// ANTONIO BAUTISTA AIR BASE"),TEXT("// ANDERSEN AFB")};
        if(Tag(FieldTag,Names[I],FString(),Ink(0xb0efed),false)) OpenBoard(EBoardDialog::Dispatch);
    }
    for(int I=0;I<Pins.Num();++I)
    {
        const auto P=Pins[I];
        if(P.X<0.) continue;
        const auto& A=Game.assets[I];
        const bool Flying=A.data["airborne"].b();
        const auto Place=Flying?A.loc:Game.fields[A.field].loc;
        if(Chart.Trails && Flying && A.pir>=0 && A.pir<int(Game.pirs.size()))
        {
            const auto& Goal=Game.pirs[A.pir];
            const auto T=Globe.Project(Goal.loc.lat,Goal.loc.lon);
            if(Visible(T)) Stroke(P.X,P.Y,T.X,T.Y,Ink(0x76d9f0,.41f),1.f);
        }
        // Project the moving aircraft's course into screen space. On a
        // tilted globe, true north and screen up are generally different.
        const auto Flight=A.data["flight"];
        double Turn=-35.;
        if(Flying && Flight["heading"].has())
        {
            const double Bearing=Flight["heading"].n()*FChartLens::Rad;
            const double LatitudeStep=.002*cos(Bearing);
            const double LongitudeStep=.002*sin(Bearing)/FMath::Max(.001,cos(Place.lat*FChartLens::Rad));
            const double Altitude=FMath::Max(.25,Flight["alt"].n());
            const auto Before=Globe.Project(Place.lat-LatitudeStep,Place.lon-LongitudeStep,Altitude);
            const auto After=Globe.Project(Place.lat+LatitudeStep,Place.lon+LongitudeStep,Altitude);
            const auto Delta=After-Before;
            if(Before.X>-9000. && After.X>-9000. && Delta.SizeSquared()>1.e-12)
                Turn=atan2(Delta.X,-Delta.Y)/FChartLens::Rad;
        }
        AircraftPin(P.X,P.Y,PinSize,Turn,I,0);
        Chart.Pick.Add(I,P.X,P.Y);
        if(Tag(P,Utf(A.id),FString(),Ink(0x82dffc),false,!Flying,true)) SelectTrack(I);
    }
    for(const auto& Site:Chart.Data["sites"].items())
    {
        const bool Space=Site["space"].b();
        if(Space?!Chart.Space:!Chart.Denial) continue;
        const auto P=Globe.Project(Site["lat"].n(),Site["lon"].n());
        if(!Visible(P)) continue;
        const bool Laser=Site["kind"].s()=="asat_laser";
        const auto Hue=Ink(Space?(Laser?0xff385e:0xe79832):0xff8b7f);
        const FString Name=Site["short"].str(Site["name"].str()).ToUpper();
        if(Name.IsEmpty() || !Chart.Labels) continue;
        const auto Extra=Space?Site["place"].str():Num(FMath::RoundToInt(Site["radius"].n()))+TEXT(" km");
        const double Span=FMath::CeilToDouble(6.7*FMath::Max(double(Name.Len()),.9*Extra.Len()))+12.;
        const FBox2D Box(P+FVector2D(9.,-16.),P+FVector2D(Span+15.,16.));
        const bool Bare=Box.Max.X>W || Taken.ContainsByPredicate([&](const FBox2D& Other){return Other.Intersect(Box);});
        Block(P.X-10,P.Y-12,Bare?20.:Span+23.,24);
        if(Bare) continue;
        Plate(P.X+13,P.Y-16,Span,32,2,Ink(0x04121e,.86f));
        Fill(P.X+13,P.Y-13,1,26,Hue);
        Label(Name,P.X+19,P.Y-14,11,Hue,2,0,Span-10);
        Label(Extra,P.X+19,P.Y+1,10,Paper,2,0,Span-10);
        if(Tap(P.X+12,P.Y-16,Span,32)) OpenLogTab(6,Site["id"].str());
    }
}
