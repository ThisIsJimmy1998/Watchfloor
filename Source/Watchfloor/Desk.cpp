#include "CoralHUD.h"
#include "Palette.h"
#include "Engine/Texture2D.h"
#include "GameFramework/PlayerController.h"
#include "Kismet/KismetSystemLibrary.h"

using namespace DeskInk;

void ACoralHUD::DrawBrief()
{
    Globe.Latitude=14.5; Globe.Longitude=126; MapZoom=1;
    Globe.Origin={W*.73,H*.50}; Globe.Radius=H*.445;
    const int Width=FMath::RoundToInt(W*.54f);
    Map=Globe.Raster(Width,int(H),-1,Map);
    DrawTexture(Map,(W-Width)*S,0,Width*S,H*S,0,0,1,1);
    for(int I=0;I<42;++I) Fill(W-Width+I*4,0,4,H,Ink(0x08121c,1-I/42.f));
    const float X=W*.064f, Y=H*.50f-275;
    for(int I=0;I<3;++I)
    {
        Stroke(X,Y+I*8+10,X+18,Y+I*8,Teal,3);
        Stroke(X+18,Y+I*8,X+36,Y+I*8+10,Teal,3);
    }
    Label(TEXT("W A T C H F L O O R"),X+54,Y+2,22,Paper,3);
    Label(TEXT("OPERATIONS BRIEF     /     01"),X,Y+92,15,Teal,2);
    Label(TEXT("Coral Sentry"),X-4,Y+120,83,Paper,3);
    Label(TEXT("Western Pacific     /     24-hour watch"),X,Y+229,24,Fog,4);
    Stroke(X,Y+294,X+478,Y+294,Rule);
    const TCHAR* Steps[]={TEXT("Choose a requirement and assign an aircraft."),TEXT("Watch for satellite passes and capture imagery."),TEXT("Assess the evidence. Report before the deadline.")};
    for(int I=0;I<3;++I)
    {
        Label(Zero(I+1),X,Y+322+I*38,16,Teal,2);
        Label(Steps[I],X+49,Y+319+I*38,20,Paper);
    }
    if(Button(Heavy?TEXT("Heavy   /   08"):TEXT("Standard   /   06"),X,Y+442,171,38,Heavy?2:0,16)) Heavy=!Heavy;
    FString SeedLabel=SeedText.IsEmpty()?TEXT("Random"):SeedText;
    if(Button(TEXT("Seed    ")+SeedLabel+(SeedEdit?TEXT("   |"):TEXT("")),X+181,Y+442,203,38,SeedEdit?2:0)) SeedEdit=!SeedEdit;
    if(Button(TEXT("Random"),X+394,Y+442,94,38,3)) {SeedText.Reset();SeedEdit=false;}
    if(Button(CanLoad?TEXT("Resume watch    >"):TEXT("Begin watch    >"),X,Y+508,236,58,1,19)) Start(CanLoad);
    if(CanLoad && Button(TEXT("New watch"),X+254,Y+508,234,58)) Start(false);
    if(Button(TEXT("Saved watches"),X,Y+580,236,38,3)) OpenShelf();
    if(!Preview && Button(TEXT("Airfield review"),X+254,Y+580,234,38,3))
    {
        SeedEdit=false;
        FieldReview=FFieldReview{};
        Page=Screen::Airfields;
    }
    Label(TEXT("FICTIONAL EXERCISE     /     ALL TIMES UTC"),X,H-58,14,Fog,2);
    Label(TEXT("D1     0000Z"),W-X,H-58,14,Teal,2,2);
    for(int I=0;I<3;++I)
    {
        auto P=Globe.Project(Game.fields[I].loc.lat,Game.fields[I].loc.lon);
        Ring(P.X,P.Y,7,Gold,1.5); Fill(P.X-2,P.Y-2,4,4,Gold);
    }
}

void ACoralHUD::Header()
{
    Fill(0,0,W,76,Navy);
    Fill(0,75,W,1,Rule);
    for(int I=0;I<3;++I)
    {
        Stroke(30,33+I*7,44,25+I*7,Teal,2.5f);
        Stroke(44,25+I*7,58,33+I*7,Teal,2.5f);
    }
    Label(TEXT("WATCHFLOOR"),73,14,21,Paper,3);
    Label(TEXT("CORAL SENTRY"),74,42,13,Fog,2);
    Fill(239,17,1,42,Rule);
    const TCHAR* Tabs[]={TEXT("Requirements"),TEXT("Tasking"),TEXT("Imagery"),TEXT("Report"),TEXT("Watch log")};
    for(int I=0;I<5;++I)
    {
        float X=240+I*168;
        Screen Dest=I==0?Screen::Desk:I==1?Screen::Plan:I==2?Screen::Image:I==3?Screen::Report:Screen::Log;
        const bool Active=Dest==Page;
        const bool Hover=Inside(X,0,168,75);
        if(Active || Hover) Fill(X,0,168,75,Active?Ink(0x112e39):Panel);
        if(Active) Fill(X,73,168,3,Teal);
        Label(Zero(I+1),X+16,29,14,Active?Teal:Fog,2);
        Label(Tabs[I],X+43,27,17,Active||Hover?Paper:Fog,Active?1:5,0,117);
        if(Tap(X,0,168,76)) Page=Dest;
    }
    Label(Game.rules.epoch.Left(10),W-251,29,15,Fog,2,2);
    Fill(W-236,24,1,28,Rule);
    Label(Clock(Game.now),W-99,23,23,Paper,2,2,127);
    if(Button(TEXT("Menu"),W-86,18,66,40))
    { ReturnTo=Page; Page=Screen::Menu; SaveGame(); }
}
void ACoralHUD::Timeline()
{
    const float Y=H-86;
    Fill(0,Y,W,86,Navy);
    const float Now=W*Game.now/wf::Day;
    Fill(0,Y,W,3,Rule);
    if(Now>0) Fill(0,Y,Now,3,Teal);
    for(int I=1;I<24;++I) Fill(W*I/24,Y+3,1,I%6==0?9:4,I%6==0?Fog:Rule);
    for(auto& P:Game.passes) if(P.start>=Game.now && P.pir==Pir)
        Fill(W*P.start/wf::Day,Y+2,3,8,Gold);
    Disc(FMath::Clamp(Now,4.f,W-4),Y+2,4,Teal);
    // The transport symbols are independent of the caption font's glyph set.
    auto Arrow=[&](float X,int Direction,FLinearColor Hue) {
        Stroke(X-3*Direction,Y+39,X+4*Direction,Y+45,Hue,2);
        Stroke(X-3*Direction,Y+51,X+4*Direction,Y+45,Hue,2);
    };
    const bool Reverse=Button(TEXT(""),20,Y+26,45,39,Rewinding?2:0);
    if(Rewinding) Arrow(42,1,Teal);
    else { Arrow(38,-1,Paper); Arrow(46,-1,Paper); }
    if(Reverse) {
        Rewinding=!Rewinding && Game.now>0;
        if(!Rate) Rate=ResumeRate;
    }
    const bool Toggle=Button(TEXT(""),70,Y+26,45,39,Rate?0:2);
    if(Rate) { Fill(87,Y+39,3,13,Paper); Fill(95,Y+39,3,13,Paper); }
    else { Arrow(93,1,Teal); Stroke(90,Y+39,90,Y+51,Teal,2); }
    if(Toggle) {
        if(Rate) { ResumeRate=Rate; Rate=0; } else Rate=ResumeRate;
    }
    for(int I=1;I<=5;++I) if(Button(Num(Rates[I])+TEXT("x"),120+(I-1)*62,Y+26,57,39,(Rate?Rate:ResumeRate)==I?2:0,15)) {
        ResumeRate=I; if(Rate) Rate=I;
    }
    if(Button(TEXT("Next event   N"),440,Y+26,152,39,0))
    { Rewinding=false; Advance(Game.nextEvent()); if(!Rate && Page!=Screen::End) Rate=ResumeRate; }
    Fill(606,Y+28,1,35,Rule);
    if(Game.now<Game.highWater) {
        if(Button(TEXT("Return to live    ")+Clock(Game.highWater),623,Y+26,308,39,1))
            ReturnToLatest();
    }
    else if(!Game.log.empty())
    {
        const auto& Event=Game.log.back();
        if(Inside(617,Y+20,W-750,58)) Plate(614,Y+23,W-747,46,5,Panel);
        Label(Hm(Event.time),623,Y+36,15,Teal,2);
        auto Message=Utf(Event.text).Replace(TEXT("\n"),TEXT(" "));
        const float Room=W-837;
        if(TextWidth(Message,16)>Room) {
            const float Limit=Room-TextWidth(TEXT("…"),16);
            int Good=0,Bad=Message.Len();
            while(Bad-Good>1) {
                const int Mid=(Good+Bad)/2;
                if(TextWidth(Message.Left(Mid),16)<=Limit) Good=Mid;
                else Bad=Mid;
            }
            const int Word=Message.Left(Good).Find(TEXT(" "),ESearchCase::CaseSensitive,ESearchDir::FromEnd);
            Message=Message.Left(Word>Good-12?Word:Good).TrimEnd()+TEXT("…");
        }
        Label(Message,697,Y+35,16,Paper,0,0,Room);
    }
    if(Tap(617,Y+20,W-750,58)) Page=Screen::Log;
    const bool Live=Rate && !Rewinding && Game.now>=Game.highWater;
    const FLinearColor Hue=Live?Teal:Gold;
    const TCHAR* State=Rate==0?TEXT("PAUSED"):Rewinding?TEXT("REWIND"):Live?TEXT("LIVE"):TEXT("REPLAY");
    Fill(W-122,Y+28,1,35,Rule);
    Disc(W-96,Y+46,4,Hue);
    Label(State,W-81,Y+36,15,Hue,2);
}
void ACoralHUD::DrawMap(float X,float Y,float Width,float Height)
{
    Globe.Origin={X+Width*.5,Y+Height*.5};
    Globe.Radius=FMath::Min(Width*1.29f,Height*2.f)*MapZoom;
    TrackCollector();
    Map=Globe.Raster(int(Width),int(Height),int(Game.now/1800),Map);
    DrawTexture(Map,X*S,Y*S,Width*S,Height*S,0,0,1,1);
    // The toolbar owns its clicks even if a track passes underneath it.
    const bool MapPress=Click;
    if(Chart.Hidden || Chart.Snapshot) Click=false;
    const bool ToolClick=Click && (Inside(X+20,Y+19,608,42) ||
        (Chart.Expanded && Inside(X+20,Y+66,236,434)));
    if(ToolClick) Click=false;
    PlotLayers(X,Y,Width,Height);
    auto Visible=[&](const FVector2D& P,float Pad=4){return P.X>X+Pad && P.Y>Y+Pad && P.X<X+Width-Pad && P.Y<Y+Height-Pad;};
    // Place call signs around their plotted coordinates. Reserve space for
    // map furniture, other labels and every issued task before placing text.
    auto& Used=Globe.Occupied;
    auto Reserve=[&](double Left,double Top,double Span,double Depth)
    {
        Used.Emplace(FVector2D(Left,Top),FVector2D(Left+Span,Top+Depth));
    };
    Reserve(X,Y,640,74);
    Reserve(X+Width-182,Y,182,118);
    Reserve(X,Y+Height-75,Width,75);
    for(const auto& Q:Game.pirs) if(Q.issued<=Game.now)
    {
        const auto P=Globe.Project(Q.loc.lat,Q.loc.lon);
        Reserve(P.X-12,P.Y-12,24,24);
    }
    for(const auto& Field:Game.fields)
    {
        const auto P=Globe.Project(Field.loc.lat,Field.loc.lon);
        Reserve(P.X-9,P.Y-9,18,18);
    }
    // Screen-space dashes keep the route weight consistent as the map zooms.
    // Paint routes before the aircraft labels so each call sign stays legible.
    for(int I=0;I<7;++I)
    {
        const auto& A=Game.assets[I];
        if(A.phase==wf::Phase::Lost) continue;
        const auto P=Globe.Project(A.loc.lat,A.loc.lon);
        if(!Visible(P,16)) continue;
        if(A.phase==wf::Phase::Hold || A.phase==wf::Phase::Transit || A.phase==wf::Phase::Station || A.phase==wf::Phase::Return)
            Reserve(P.X-8,P.Y-8,16,16);
        if(!Chart.Trails || A.pir<0) continue;
        const auto& Goal=Game.pirs[A.pir];
        const auto T=Globe.Project(Goal.loc.lat,Goal.loc.lon);
        const double Length=(T-P).Size();
        if(!Visible(T) || Length<=24) continue;
        const auto Direction=(T-P)/Length;
        const auto Route=Ink(0x80c9d0,.73f);
        for(double D=10;D<Length-12;D+=13)
        {
            const auto U=P+Direction*D, V=P+Direction*FMath::Min(D+7,Length-12);
            Stroke(U.X,U.Y,V.X,V.Y,Route,1.35f);
        }
    }
    auto Tag=[&](FVector2D P,const FString& CallSign,FLinearColor Hue,bool Selected,bool West,double Pad,int FontSize)
    {
        if(Chart.Hidden || Chart.Snapshot || (!Chart.Labels && !Selected)) return false;
        const double L=FMath::Max(56.f,TextWidth(CallSign,FontSize,2)+18.f);
        const double D=West?-1.:1.;
        const FVector2D Offsets[]={ {D*(L*.5+Pad),0}, {-D*(L*.5+Pad),0},
            {0,Pad+13}, {0,-Pad-13}, {D*(L*.5+12),Pad+13}, {-D*(L*.5+12),Pad+13},
            {D*(L*.5+12),-Pad-13}, {-D*(L*.5+12),-Pad-13} };
        for(auto Offset:Offsets)
        {
            const auto Mid=P+Offset;
            double Left=Mid.X-.5*L, Top=Mid.Y-13;
            if(Left<X+5 || Left+L>X+Width-5 || Top<Y+5 || Top+26>Y+Height-5) continue;
            const FBox2D Box({Left-3,Top-3},{Left+L+3,Top+29});
            if(Used.ContainsByPredicate([&](const FBox2D& Other){return Other.Intersect(Box);})) continue;
            Used.Add(Box);
            const bool Hover=Inside(Left,Top,L,26);
            Plate(Left,Top,L,26,4,Selected?Hue:Hover?Raised:Ink(0x06111b,.92f));
            Label(CallSign,Mid.X,Mid.Y-FontSize*.60,FontSize,Selected?Navy:Hover?Paper:Hue,2,1);
            return Tap(Left,Top,L,26);
        }
        return false;
    };
    if(Asset>=7 && Asset<int(Game.assets.size())) {
        auto& A=Game.assets[Asset]; auto P=Globe.Project(A.loc.lat,A.loc.lon);
        if(Visible(P,18)) Tag(P,Utf(A.id),Ice,true,true,18,14);
    }
    for(int I=0;I<7;++I)
    {
        auto& A=Game.assets[I];
        if(A.phase==wf::Phase::Lost) continue;
        auto P=Globe.Project(A.loc.lat,A.loc.lon);
        if(!Visible(P,16)) continue;
        if(A.phase==wf::Phase::Hold || A.phase==wf::Phase::Transit || A.phase==wf::Phase::Station || A.phase==wf::Phase::Return)
        {
            Stroke(P.X-7,P.Y+6,P.X,P.Y-6,Navy,4); Stroke(P.X,P.Y-6,P.X+7,P.Y+6,Navy,4);
            Stroke(P.X-7,P.Y+6,P.X,P.Y-6,Ice,2); Stroke(P.X,P.Y-6,P.X+7,P.Y+6,Ice,2);
            if(Tag(P,Utf(A.id),Ice,false,false,12,14) || Tap(P.X-9,P.Y-8,18,16))
            { Asset=I; Page=Screen::Plan; Orbital=false; Standoff=A.standoff; }
        }
    }
    for(int I=0;I<3;++I)
    {
        auto& Field=Game.fields[I]; auto P=Globe.Project(Field.loc.lat,Field.loc.lon);
        if(!Visible(P,12)) continue;
        Fill(P.X-7,P.Y-7,14,14,Navy); Fill(P.X-5,P.Y-5,10,10,Teal); Fill(P.X-2,P.Y-2,4,4,Navy);
        if(Tag(P,Utf(Field.name).ToUpper(),Teal,false,I==2,13,15) || Tap(P.X-8,P.Y-8,16,16))
        {
            for(int J=0;J<7;++J) if(Game.assets[J].field==I)
            {
                Asset=J;
                if(Game.assets[J].phase==wf::Phase::Ready) break;
            }
            Page=Screen::Plan; Orbital=false; Standoff=Game.assets[Asset].standoff;
        }
    }
    for(int I=0;I<int(Game.pirs.size());++I)
    {
        auto& Q=Game.pirs[I]; if(Q.issued>Game.now) continue;
        auto P=Globe.Project(Q.loc.lat,Q.loc.lon); if(!Visible(P,16)) continue;
        bool Active=I==Pir;
        if(Active && Q.moving) {
            double Radius=Globe.Radius*Q.data["estimate"]["radiusKm"].n()/6371.;
            if(Radius>18 && Visible(P,Radius)) Ring(P.X,P.Y,Radius,Ink(0xffbb69,.55),1.2);
        }
        auto Hue=Q.complete?Teal:Game.open(I)?Gold:Fog;
        if(Active && Visible(P,26))
        {
            Ring(P.X,P.Y,18,Hue,1.5);
            for(int D:{-1,1})
            {
                Stroke(P.X+17*D,P.Y,P.X+26*D,P.Y,Hue,1.5);
                Stroke(P.X,P.Y+17*D,P.X,P.Y+26*D,Hue,1.5);
            }
        }
        Disc(P.X,P.Y,8,Navy);
        Mark(P.X,P.Y,9,Hue);
        if(Active) {
            Reserve(P.X-26,P.Y-26,52,52);
            Tag(P,Utf(Q.id),Hue,true,I!=3,32,15);
        }
        if(Tap(P.X-11,P.Y-11,22,22)) Pir=I;
    }
    if(Chart.Hidden || Chart.Snapshot)
    {
        if(!Chart.Snapshot)
        {
            Click=MapPress;
            if(Inside(W-175,0,175,78) && Button(TEXT("Show map    H"),W-155,17,137,40)) Chart.Hidden=false;
            MoveMap(X,Y,Width,Height);
        }
        return;
    }
    // Lower-priority labels must clear their own 12px marker reservation
    // plus the 3px call-sign margin and must not crowd out the selected PIR.
    if(Chart.Labels) for(int I=0;I<int(Game.pirs.size());++I)
    {
        const auto& Q=Game.pirs[I];
        if(I==Pir || Q.issued>Game.now) continue;
        const auto P=Globe.Project(Q.loc.lat,Q.loc.lon);
        if(!Visible(P,16)) continue;
        const auto Hue=Q.complete?Teal:Game.open(I)?Gold:Fog;
        if(Tag(P,Utf(Q.id),Hue,false,I!=3,17,14)) Pir=I;
    }
    ChartNames(X,Y,Width,Height);
    if(ToolClick) Click=true;
    ChartTools(X,Y,Width);
    if(ToolClick) Click=false;
    const float Right=X+Width-20;
    Plate(Right-148,Y+20,46,84,5,Ink(0x06111b,.94f));
    Label(TEXT("N"),Right-125,Y+31,15,Paper,1,1);
    Stroke(Right-135,Y+82,Right-125,Y+56,Teal,2);
    Stroke(Right-115,Y+82,Right-125,Y+56,Paper,2);
    Stroke(Right-135,Y+82,Right-125,Y+76,Teal,1.5f);
    Stroke(Right-115,Y+82,Right-125,Y+76,Paper,1.5f);
    if(Button(TEXT("-"),Right-92,Y+20,43,42)) MapZoom=FMath::Max(.125f,MapZoom/1.3f);
    if(Button(TEXT("+"),Right-43,Y+20,43,42)) MapZoom=FMath::Min(4.f,MapZoom*1.3f);
    if(Button(TEXT("Center"),Right-92,Y+68,92,36))
    { Chart.Following=INDEX_NONE; Globe.Latitude=14.5; Globe.Longitude=126; MapZoom=1; }
    const float Bottom=Y+Height-61;
    Plate(X+20,Bottom,362,42,5,Ink(0x06111b,.94f));
    Mark(X+40,Bottom+21,7,Gold); Label(TEXT("Requirement"),X+56,Bottom+12,15,Paper,5);
    Fill(X+159,Bottom+12,1,18,Rule);
    Fill(X+179,Bottom+16,10,10,Teal); Fill(X+182,Bottom+19,4,4,Navy);
    Label(TEXT("Airfield"),X+198,Bottom+12,15,Paper,5);
    Fill(X+257,Bottom+12,1,18,Rule);
    Stroke(X+270,Bottom+26,X+276,Bottom+15,Ice,2);
    Stroke(X+276,Bottom+15,X+282,Bottom+26,Ice,2);
    Label(TEXT("Aircraft"),X+292,Bottom+12,15,Paper,5);
    // Track the selected requirement, even when other passes overlap.
    for(const auto& Pass:Game.passes)
    {
        if(Pass.pir!=Pir || Pass.end<=Game.now || !Game.open(Pir) || Pass.start>=Game.pirs[Pir].deadline) continue;
        bool Live=Pass.start<=Game.now;
        auto& Sat=Game.assets[Pass.asset];
        FString Caption=Utf(Sat.id)+TEXT("   /   ")+(Live?TEXT("LIVE   ")+Num(FMath::CeilToInt(Pass.end-Game.now))+TEXT(" s"):TEXT("PASS   ")+Hm(Pass.start));
        if(Button(Caption,Right-348,Bottom,348,42,Live?2:0,16))
        {
            if(Live) { Rate=1; OpenSensor(Pass.asset); }
            else { Asset=Pass.asset; Orbital=true; Page=Screen::Plan; }
        }
        break;
    }
    MoveMap(X,Y,Width,Height);
}
void ACoralHUD::MoveMap(float X,float Y,float Width,float Height)
{
    if(!PlayerOwner->IsInputKeyDown(EKeys::LeftMouseButton)) Dragging=false;
    if(Inside(X,Y,Width,Height))
    {
        const auto Pressed=[&](FKey Key) { return PlayerOwner->WasInputKeyJustPressed(Key); };
        const int DX=int(Pressed(EKeys::Right))-int(Pressed(EKeys::Left));
        const int DY=int(Pressed(EKeys::Up))-int(Pressed(EKeys::Down));
        if(DX || DY)
        {
            Chart.Following=INDEX_NONE;
            Globe.Latitude=FMath::Clamp(Globe.Latitude+DY*1.25/MapZoom,-85.,85.);
            Globe.Longitude=FRotator::NormalizeAxis(Globe.Longitude+DX*1.25/MapZoom);
        }
        if(Pressed(EKeys::Equals)) MapZoom=FMath::Min(4.f,MapZoom*1.25f);
        if(Pressed(EKeys::Hyphen)) MapZoom=FMath::Max(.125f,MapZoom*.8f);
        if(PlayerOwner->WasInputKeyJustPressed(EKeys::MouseScrollUp)) MapZoom=FMath::Min(4.f,MapZoom*1.18f);
        if(PlayerOwner->WasInputKeyJustPressed(EKeys::MouseScrollDown)) MapZoom=FMath::Max(.125f,MapZoom/1.18f);
        if(Tap(X,Y,Width,Height)) { Dragging=true; Previous={MX,MY}; }
        if(Dragging && PlayerOwner->IsInputKeyDown(EKeys::LeftMouseButton))
        {
            if(Previous.X!=MX || Previous.Y!=MY) Chart.Following=INDEX_NONE;
            const double Spacing=Globe.Radius*FMath::Max(.08,FMath::Cos(FMath::DegreesToRadians(Globe.Latitude)));
            Globe.Longitude=FRotator::NormalizeAxis(Globe.Longitude+(Previous.X-MX)*57.3/Spacing);
            Globe.Latitude=FMath::Clamp(Globe.Latitude+(MY-Previous.Y)*57.3/Globe.Radius,-85.,85.);
            Previous={MX,MY};
        }
        else Dragging=false;
    }

}

void ACoralHUD::DrawDesk(bool Planning)
{
    const float Width=Planning?602:514, X=W-Width;
    DrawMap(0,76,X,H-162);
    Fill(X,76,Width,H-162,Panel);
    Fill(X,76,1,H-162,Rule);
    if(!Planning || !Orbital) {
        Fill(X+1,H-177,Width-1,91,Navy);
        Fill(X+1,H-177,Width-1,1,Rule);
    }
    if(Planning) Tasking(X+26,100,Width-52);
    else Requirements(X+26,100,Width-52);
}

// The same question appears at two different widths. Balance the two lines
// at a word boundary in the actual typeface.
static int QuestionBreak(const FString& Text,float Width,TFunctionRef<float(const FString&)> Measure)
{
    const float Total=Measure(Text);
    if(Total<=Width) return INDEX_NONE;
    int Break=INDEX_NONE;
    float Gap=Total;
    for(int I=1;I<Text.Len();++I) if(Text[I]==' ')
    {
        const float Left=Measure(Text.Left(I));
        const float Delta=FMath::Abs(Left-Total*.5f);
        if(Delta<Gap) { Gap=Delta; Break=I; }
        if(Left>=Total*.5f) break;
    }
    return Break;
}

void ACoralHUD::Requirements(float X,float Y,float Width)
{
    const int N=int(Game.pirs.size());
    const float Step=FMath::Min(54.f,365.f/FMath::Max(N,1));
    Label(TEXT("Collection priorities"),X,Y-9,26,Paper,1);
    Label(TEXT("SEED ")+Num(Game.seed)+TEXT("  /  ")+(Game.heavy?TEXT("HEAVY"):TEXT("STANDARD")),X+Width,Y,13,Fog,2,2,178);
    Label(TEXT("ID"),X+13,Y+28,13,Fog,2);
    Label(TEXT("LOCATION"),X+85,Y+28,13,Fog,2);
    Label(TEXT("DUE / STATUS"),X+Width-12,Y+28,13,Fog,2,2);
    for(int I=0;I<N;++I) {
        const auto& P=Game.pirs[I];
        const bool Selected=Pir==I;
        const float Row=Y+50+I*Step,Mid=Row+Step*.5f;
        if(Selected||Inside(X,Row,Width,Step)) Plate(X,Row,Width,Step-1,5,Selected?Ink(0x16373e):Raised);
        else if(I!=Pir+1) Fill(X+9,Row,Width-18,1,Ink(0x203744));
        if(Selected) Plate(X,Row+6,3,Step-13,1.5f,Teal);
        Label(Utf(P.id),X+13,Mid-9,15,Selected?Teal:Fog,2,0,66);
        Label(Utf(P.title),X+85,Mid-11,17,P.parent.empty()?Paper:Ice,Selected?1:5,0,Width-182);
        const bool Open=P.state=="open";
        Label(Open?Hm(P.deadline):Utf(P.state).ToUpper(),X+Width-12,Mid-9,15,P.complete?Teal:Open?Gold:Fog,2,2,82);
        if(Tap(X,Row,Width,Step)) Pir=I;
    }
    const auto& Q=Game.pirs[Pir];
    const float At=Y+61+N*Step;
    // All controls stay on their original targets as the watch grows. Only
    // the gaps between the question, its location and the counters contract.
    const float Depth=FMath::Min(312.f,H-191-At), Room=Depth-183.f;
    const float Left=X+16, Right=X+Width-16;
    Plate(X,At,Width,Depth,7,Rule);
    Plate(X+1,At+1,Width-2,Depth-2,6,Ink(0x0a1823));
    const float Top=At+12+Room*.05f;
    Label(TEXT("P")+Num(Q.priority)+TEXT("   ")+Utf(Q.id)+TEXT("   ")+Q.data["level"].str().ToUpper(),Left,Top,14,Teal,2,0,231);
    Label(FString::Printf(TEXT("%.2f° N  %.2f° E"),Q.loc.lat,Q.loc.lon),Right,Top,14,Fog,2,2,187);
    const FString Ask=Utf(Q.question);
    const float AskY=At+36+Room*.17f;
    const float Size=Room>36?21:19;
    const int Cut=QuestionBreak(Ask,Width-32,[&](const FString& Line){ return TextWidth(Line,Size,5); });
    Label(Cut<0?Ask:Ask.Left(Cut),Left,AskY,Size,Paper,5,0,Width-32);
    if(Cut>0) Label(Ask.Mid(Cut+1),Left,AskY+Size+4,Size,Paper,5,0,Width-32);
    auto Metric=[&](float Column,float Row,const TCHAR* Title,const FString& Value,FLinearColor Hue,float Span) {
        Label(Title,Column,Row,13,Fog,2);
        Label(Value,Column,Row+18,17,Hue,2,0,Span);
    };
    const float Middle=X+196, Last=X+331;
    const float Where=At+86+Room*.52f, Status=At+135+Room*.86f;
    if(Q.moving) {
        const auto EstimateData=Q.data["estimate"];
        Metric(Left,Where,TEXT("EST. COURSE"),FString::Printf(TEXT("%03.0f°"),EstimateData["course"].n()),Ice,155);
        Metric(Middle,Where,TEXT("SPEED"),FString::Printf(TEXT("%.1f kt"),EstimateData["kn"].n()),Ice,110);
        Metric(Last,Where,TEXT("RADIUS"),FString::Printf(TEXT("%.1f km"),EstimateData["radiusKm"].n()),Ice,110);
    } else {
        Label(TEXT("FIXED SITE"),Left,Where,13,Fog,2);
        Label(Q.data["sector_name"].str(),Left,Where+18,17,Paper,5,0,Width-32);
    }
    Fill(Left,(Where+39+Status)*.5f,Width-32,1,Rule);
    Metric(Left,Status,TEXT("REPORT DUE"),Clock(Q.deadline),Q.complete?Teal:Gold,155);
    Metric(Middle,Status,TEXT("HELD"),Q.data["held"].str(),Paper,110);
    Metric(Last,Status,TEXT("PENDING"),Q.data["pending"].str(),Paper,110);
    if(Button(TEXT("Plan collection    >"),X,H-158,Width*.59,50,1,18)) { Page=Screen::Plan; Orbital=false; if(Asset>=7) Asset=0; }
    if(Button(TEXT("Extend  (")+Num(Game.extensions)+TEXT(" left)"),X+Width*.59+10,H-158,Width*.41-10,50)) {
        const int Root=Game.subject(Pir);
        if(Root<0) return;
        if(Work.Directory!=Slot) { Work=FWatchDesk{}; Work.Directory=Slot; }
        Pir=Root;
        Work.Subject=Utf(Game.pirs[Root].id);
        Work.Drafts.FindOrAdd(Work.Subject).Action=TEXT("ESCALATE");
        Work.ViewingReport.Reset(); Work.Tab=Work.Scroll=0;
        Work.DraftTime=-1;
        Page=Screen::Report;
    }
}
void ACoralHUD::Tasking(float X,float Y,float Width)
{
    const auto Q=Game.pirs[Pir];
    Label(Utf(Q.id),X,Y+5,17,Teal,2,0,65);
    Fill(X+72,Y+4,1,22,Rule);
    Label(Utf(Q.title),X+87,Y,23,Paper,1,0,Width-196);
    if(Button(TEXT("Change"),X+Width-96,Y,96,35)) Page=Screen::Desk;
    const FString Ask=Utf(Q.question);
    const int Cut=QuestionBreak(Ask,Width,[&](const FString& Line){ return TextWidth(Line,16); });
    if(Cut<0) Label(Ask,X,Y+40,16,Fog,0,0,Width);
    else {
        Label(Ask.Left(Cut),X,Y+34,16,Fog,0,0,Width);
        Label(Ask.Mid(Cut+1),X,Y+53,16,Fog,0,0,Width);
    }
    const int NSat=int(Game.assets.size())-7;
    if(!NSat) Orbital=false;
    if(Button(TEXT("Aircraft   07"),X,Y+76,Width*.5-3,39,Orbital?0:2)) { Orbital=false; if(Asset>6) Asset=0; }
    if(Button(TEXT("Satellites   ")+Zero(NSat),X+Width*.5+3,Y+76,Width*.5-3,39,Orbital?2:0) && NSat) { Orbital=true; if(Asset<7) Asset=7; }
    if(Orbital!=(Asset>=7)) Asset=Orbital?7:0;
    Label(TEXT("COLLECTOR"),X+13,Y+131,13,Fog,2);
    Label(Orbital?TEXT("SENSOR"):TEXT("STATE"),X+170,Y+131,13,Fog,2);
    if(Orbital) {
        Label(TEXT("PROVIDER"),X+267,Y+131,13,Fog,2);
        Label(TEXT("NEXT ACCESS"),X+Width-12,Y+131,13,Fog,2,2);
    } else {
        Label(TEXT("ETA"),X+Width-107,Y+131,13,Fog,2,2);
        Label(TEXT("RISK"),X+Width-12,Y+131,13,Fog,2,2);
    }
    for(int Row=0;Row<(Orbital?NSat:7);++Row)
    {
        int I=Row+(Orbital?7:0);
        float Top=Y+155+Row*40;
        const auto& A=Game.assets[I];
        const bool Chosen=Asset==I;
        if(Chosen||Inside(X,Top,Width,39)) Plate(X,Top,Width,39,5,Chosen?Ink(0x16373e):Raised);
        else if(I!=Asset+1) Fill(X+9,Top,Width-18,1,Ink(0x203744));
        if(Chosen) Plate(X,Top+5,3,29,1.5f,Teal);
        Label(Utf(A.id),X+13,Top+9,17,Chosen?Teal:Paper,Chosen?1:5,0,145);
        if(Orbital) {
            Label(Utf(wf::name(A.mode())),X+170,Top+10,15,Ice,2,0,84);
            FString When=TEXT("—");
            const auto Offer=Game.plan["windows"][A.uid.c_str()][0];
            if(Offer.object() && Offer["start"].n()<Q.deadline && Game.now<Q.deadline)
            {
                if(Offer["status"]["down"].b()) When=TEXT("OFFLINE");
                else When=Game.now>=Offer["start"].n()?TEXT("LIVE"):Hm(Offer["start"].n());
            }
            Label(A.data["national"].b()?TEXT("National"):TEXT("Commercial"),X+267,Top+10,16,Fog);
            Label(When,X+Width-12,Top+10,16,When==TEXT("LIVE")?Teal:When==TEXT("OFFLINE")?Gold:Paper,2,2);
        } else {
            Label(Utf(wf::name(A.phase)),X+170,Top+10,16,A.phase==wf::Phase::Lost?Coral:Fog,0,0,148);
            const bool Offset=Chosen?Standoff:A.standoff;
            const auto Opt=Game.options(I,Pir,Offset);
            Label(Opt["blocked"].has()?TEXT("—"):Hm(Opt["eta"].n()),X+Width-107,Top+10,16,Opt["late"].b()?Gold:Paper,2,2);
            const int Risk=FMath::RoundToInt(Game.risk(I,Pir,Offset)*100);
            Label(Num(Risk)+TEXT("%"),X+Width-12,Top+10,16,Risk>0?Gold:Fog,2,2);
        }
        if(Tap(X,Top,Width,39)) { Asset=I; Standoff=A.standoff; }
    }
    const auto A=Game.assets[Asset];
    if(A.field>=0) {
        const auto Options=Game.plan[A.uid.c_str()];
        if(Options.count()==1) Standoff=Options[0]["profile"].s()=="standoff";
        const auto Choice=Game.options(Asset,Pir,Standoff);
        Plate(X,H-357,Width,119,6,Ink(0x081722));
        Plate(X,H-357,Width,31,6,Raised);
        Fill(X,H-334,Width,8,Raised);
        Label(Utf(A.type),X+12,H-353,18,Paper,1,0,239);
        Label(Utf(Game.fields[A.field].name)+FString::Printf(TEXT("   /   %.1f h fuel"),A.fuel/3600),X+Width-12,H-351,15,Fog,2,2,262);
        const auto Assignment=A.data["assignment"];
        const bool RecallPending=Assignment["stage"].s()=="recall";
        const bool Same=Assignment["pir"].s()==Q.id && Assignment["profile"].s()==Choice["profile"].s();
        const bool PendingOrder=Same && Assignment["stage"].s()=="pending";
        const bool Assigned=PendingOrder || RecallPending;
        const bool Blocked=Choice["blocked"].has();
        const FString Reason=Assigned?Assignment["detail"].str():Blocked?Choice["blocked"].str():Choice["risk"]["why"].str();
        const FLinearColor ReasonHue=Assigned?Teal:Blocked?Gold:Fog;
        if(Choice["eta"].has())
        {
            if(TextWidth(Reason,15)<=Width-24)
                Label(Reason,X+12,H-322,15,ReasonHue);
            else {
                // The full explanation can exceed 450 characters. Keep the
                // actual watch text available without scaling it to one line.
                const bool Hover=Inside(X,H-326,Width,25);
                const auto Risk=Choice["risk"];
                const int Sources=Risk["parts"].count();
                const FString Summary=Assigned?TEXT("Assignment details"):Blocked?TEXT("Flight restriction"):
                    FString::Printf(TEXT("Risk %d%%    /    %d %s"),FMath::RoundToInt32(100.*Risk["p"].n()),
                        Sources,Sources==1?TEXT("source"):TEXT("sources"));
                if(Hover) Fill(X,H-326,Width,25,Ink(0x15313b));
                Label(Summary,X+12,H-322,15,Assigned?Teal:Gold,5,0,Width-194);
                Label(TEXT("Hover for details"),X+Width-12,H-322,15,Hover?Paper:Teal,5,2);
                if(Hover) {
                    const float L=X-36-Width;
                    const int Span=FMath::Max(30,FMath::FloorToInt((Width-36)/TextWidth(TEXT("0"),15,2)));
                    TArray<FString> Parts,Lines;
                    Reason.ParseIntoArray(Parts,TEXT("; "),true);
                    for(auto Part:Parts) {
                        while(Part.Len()>Span) {
                            int At=Span;
                            while(At>0 && Part[At]!=' ') --At;
                            if(!At) At=Span;
                            Lines.Add(Part.Left(At));
                            Part=Part.Mid(At).TrimStart();
                        }
                        Lines.Add(Part);
                    }
                    const float Depth=57+Lines.Num()*21;
                    const float Top=H-300-Depth;
                    Plate(L,Top,Width,Depth,7,Rule);
                    Plate(L+1,Top+1,Width-2,Depth-2,6,Navy);
                    Label(Utf(A.id)+TEXT("    /    ")+Summary,L+18,Top+12,16,Paper,5);
                    Fill(L+18,Top+39,Width-36,1,Rule);
                    for(int J=0;J<Lines.Num();++J) Label(Lines[J],L+18,Top+45+J*21,15,Fog,2,0,Width-36);
                }
            }
            const auto Fuel=Choice["fuel"];
            const double Window=Choice["denied"].b()?0.:FMath::Max(0.,FMath::Min(Fuel["seconds"].n(wf::Day),Q.deadline-Choice["eta"].n()));
            const bool FuelFirst=Fuel["leave"].n(wf::Day)<Q.deadline;
            const FString Duration=Window<=0.?TEXT("None"):Window<60.?TEXT("< 1 min"):
                FString::Printf(TEXT("%d h %02d min"),int(Window/3600),int(Window/60)%60);
            // Never shrink the arrival forecast to fit a queue or late flag.
            auto Metric=[&](float Start,float Span,const TCHAR* Title,const FString& Value,FLinearColor Hue) {
                if(Start>0) Fill(X+Start,H-297,1,33,Rule);
                Label(Title,X+Start+12,H-300,13,Fog,2);
                Label(Value,X+Start+12,H-283,16,Hue,2,0,Span-20);
            };
            const bool Clear=Choice["cloud"].object() && !Choice["look"]["dark"].b();
            const bool Late=Choice["late"].b();
            Metric(0,114,TEXT("DISTANCE"),FString::Printf(TEXT("%.0f km"),Choice["distanceKm"].n()),Ice);
            Metric(114,144,TEXT("RESOLUTION"),FString::Printf(TEXT("%s  %.2f m"),
                *Choice["look"]["mode"].str(),Choice["look"]["gsd"].n()),Ice);
            if(Clear) Metric(258,132,TEXT("CLEAR AT ETA"),Num(FMath::RoundToInt(100.*Choice["cloud"]["first"].n()))+TEXT("%"),Ice);
            Metric(Clear?390:258,Clear?160:292,TEXT("TIME TO COLLECT"),Duration,Window>0.?Paper:Gold);
            if(Choice["queue"].has()) Label(TEXT("Release  ")+Hm(Choice["queue"]["launchAt"].n()),X+12,H-259,15,Paper,2);
            if(Late) Label(TEXT("Late"),X+Width*.50f,H-259,15,Gold,2,1);
            Label((FuelFirst?TEXT("RTB  "):TEXT("Due  "))+Hm(FuelFirst?Fuel["leave"].n():Q.deadline),
                X+Width-12,H-259,15,Window>0.?Paper:Gold,2,2);
        } else {
            const int Break=QuestionBreak(Reason,Width-32,[&](const FString& Line){ return TextWidth(Line,17); });
            Label(Break<0?Reason:Reason.Left(Break),X+16,H-(Break<0?293:303),17,ReasonHue,0,0,Width-32);
            if(Break>0) Label(Reason.Mid(Break+1),X+16,H-281,17,ReasonHue,0,0,Width-32);
        }
        if(Button(Standoff?TEXT("Standoff"):TEXT("Close orbit"),X,H-231,137,42,Options.count()>1?2:0) && Options.count()>1) Standoff=!Standoff;
        if(Q.moving && Button(Game.search?TEXT("Crew search"):TEXT("Hold datum"),X+145,H-231,151,42,Game.search?2:0)) Game.search=!Game.search;
        const bool Queued=A.data["phase"].s()=="queued";
        const bool InFlight=A.data["airborne"].b() && !A.data["damaged"].b() && A.data["phase"].s()!="rtb";
        if((Queued || InFlight) && !RecallPending && Button(Queued?TEXT("Cancel launch"):TEXT("Recall"),X+Width-147,H-231,147,42))
            { Game.recall(Asset); Notify(); return; }
        if(Choice["returnOnly"].b() && !Same) {
            if(Button(TEXT("Return for fuel"),X,H-158,Width*.56,52,1,17)) { Game.recall(Asset,true); Notify(); }
        }
        else if(Same) Label(TEXT("Already tasked"),X+11,H-145,18,Teal,1);
        else if(Button(TEXT("Task & follow    >"),X,H-158,Width*.56,52,1,17)) {
            const bool OK=Game.task(Asset,Pir,Standoff); Notify();
            if(OK) { Rate=1; OpenSensor(Asset); }
        }
    } else {
        // Display every remaining window on this collector, including late
        // deliveries and known outages. A click is checked again at watch time.
        const auto Windows=Game.plan["windows"][A.uid.c_str()];
        const int Count=Windows.count();
        int Index=0;
        for(int I=0;I<Count;++I) if(Windows[I]["id"].str()==PlannedPass) { Index=I; break; }
        const float Left=X+12, Right=X+Width-12;
        Plate(X,H-321,Width,156,6,Ink(0x081722));
        Plate(X,H-321,Width,33,6,Raised);
        Fill(X,H-296,Width,8,Raised);
        if(Count>1)
        {
            if(Button(TEXT("<"),X+Width-135,H-318,35,30)) Index=(Index+Count-1)%Count;
            if(Button(TEXT(">"),X+Width-35,H-318,35,30)) Index=(Index+1)%Count;
            Label(Num(Index+1)+TEXT(" / ")+Num(Count),X+Width-67,H-311,14,Paper,2,1,59);
        }
        const auto Row=Windows[Index];
        PlannedPass=Row["id"].str();
        Label(Utf(A.type),Left,H-314,17,Paper,1,0,Width-290);
        Label(TEXT("NORAD ")+A.data["catnr"].str(),Count>1?Right-142:Right,H-313,14,Fog,2,2,115);
        Label(FString::Printf(TEXT("%.0f km alt.   %.2f°   %.2f°"),A.data["alt"].n(),A.loc.lat,A.loc.lon),
            Left,H-284,15,Fog,2,0,Width-175);
        Label(TEXT("Due ")+Clock(Q.deadline),Right,H-284,15,Ice,2,2);
        if(Row.object())
        {
            const bool Down=Row["status"]["down"].b();
            const bool Closed=Game.now>=Q.deadline || Row["late"].b();
            const FString Access=Clock(FMath::CeilToDouble(Row["start"].n()))+TEXT(" – ")+Clock(Row["end"].n());
            Label(Access+(Row["recovered"].b()?TEXT("  after recovery"):TEXT("")),Left,H-260,15,Ice,2,0,Width-215);
            Label(TEXT("Best ")+Clock(FMath::Max(Game.now,Row["peak"].n()))+TEXT("  ")+Num(FMath::RoundToInt(Row["elevation"].n()))+TEXT("°"),
                Right,H-260,15,Fog,2,2,183);
            const FString Clarity=Row["dark"].b()?TEXT("Night"):Row["cloud"].has()?
                Num(FMath::RoundToInt(100.*Row["cloud"].n()))+TEXT("% clear"):FString(TEXT("Radar"));
            const auto Fit=Row["fit"];
            Label(FString::Printf(TEXT("%.2f m   /   "),Row["gsd"].n())+Fit["text"].str(),
                Left,H-236,16,Fit["tone"].s()=="green"?Teal:Gold,5,0,Width-144);
            Label(Clarity,Right,H-236,15,Paper,2,2,112);
            const double Receipt=FMath::Max(Game.now,Row["start"].n())+Row["delay"].n();
            const bool Late=Closed || Receipt>Q.deadline;
            const FString Arrival=Receipt>=wf::Day?TEXT("D2 ")+Clock(Receipt-wf::Day):Clock(Receipt);
            const FString Delivery=Down?Row["status"]["why"].str():TEXT("First delivery   ")+
                (Row["delay"].n()>0?Arrival:FString(TEXT("Immediate")))+
                (Closed?TEXT("   /   After deadline"):Late?TEXT("   /   Delivery after deadline"):TEXT(""));
            Label(Delivery,Left,H-212,16,Down || Late?Gold:Paper,5,0,Width-24);
            const auto Risk=Row["risk"];
            const FString RiskText=Risk.object() ? FString(Row["mode"].s()=="EO"?TEXT("Laser "):TEXT("Jammer "))+
                Num(FMath::RoundToInt(100.*Risk["p"].n()))+TEXT("%   /   ")+Risk["site"].str() :
                FString(TEXT("No forecast interference"));
            Label(RiskText,Left,H-188,15,Fog,0,0,Width-148);
            if(Row["provisional"].b()) Label(TEXT("Provisional"),Right,H-188,15,Gold,2,2);
            if(!Down && !Closed)
            {
                const bool First=Button(Game.now>=Row["start"].n()?TEXT("In access"):TEXT("First access"),X,H-158,Width*.28-4,52,1,17);
                const bool Best=Button(TEXT("Best look"),X+Width*.28+4,H-158,Width*.28-4,52,0,17);
                if(First || Best)
                {
                    if(Game.now<Game.highWater) { Say(TEXT("Return to live before advancing.")); return; }
                    const auto Offer=Game.request(wf::obj({{"op","passOffer"},{"pir",Q.id},{"asset",A.uid},
                        {"id",Row["id"]},{"t",Game.now}}))["window"];
                    const auto At=Offer[First?"first":"best"];
                    if(!At.has() || At.n()<Game.now || At.n()>=Q.deadline)
                    { Say(TEXT("Access changed. Check the current pass.")); return; }
                    Advance(At.n()); Rate=1; OpenSensor(Asset); return;
                }
            }
            else Label(Down?TEXT("Access unavailable"):TEXT("Outside collection window"),X,H-143,17,Gold,1,0,Width*.56);
        }
        else Label(TEXT("No further passes for this requirement."),Left,H-235,17,Fog,0,0,Width-24);
    }
    if(Button(TEXT("Open sensor"),X+Width*.56+10,H-158,Width*.44-10,52)) OpenSensor(Asset);
}

void ACoralHUD::DrawWatchSummary()
{
    const float X=W/2-598, Top=H/2-345;
    Fill(X-34,Top-28,1264,746,Panel);
    Label(TEXT("CORAL SENTRY    /    LATEST TIME REACHED"),X,Top,14,Teal,2);
    Label(TEXT("Watch summary"),X,Top+30,38,Paper,1);
    Label(Clock(WatchSummary["at"].n()),X+1196,Top+33,30,Teal,2,2);
    const float HeaderY=Top+112;
    Label(TEXT("REQUIREMENT"),X+15,HeaderY,14,Fog,2);
    Label(TEXT("PRIORITY"),X+127,HeaderY,14,Fog,2);
    Label(TEXT("LTIOV"),X+600,HeaderY,14,Fog,2);
    Label(TEXT("HELD"),X+751,HeaderY,14,Fog,2);
    Label(TEXT("ON ORDER"),X+825,HeaderY,14,Fog,2);
    Label(TEXT("REPORT"),X+944,HeaderY,14,Fog,2);
    int I=0;
    for(const auto& Row:WatchSummary["rows"].items())
    {
        const float Y=Top+141+I++*52;
        Fill(X,Y,1196,49,I%2?Raised:Navy);
        Label(Row["id"].str(),X+15,Y+14,16,Teal,2);
        Label(Num(int(Row["priority"].n())),X+159,Y+14,16,Paper,2);
        Label(Row["title"].str(),X+219,Y+14,16,Paper,1,0,363);
        Label(Clock(Row["deadline"].n()),X+600,Y+14,16,Fog,2);
        Label(Num(int(Row["held"].n())),X+764,Y+14,16,Paper,2);
        Label(Num(int(Row["pending"].n())),X+850,Y+14,16,Fog,2);
        Label(Row["status"].str().ToUpper(),X+944,Y+14,15,Paper,2,0,146);
        Label(Row["latest"].str(),X+1180,Y+14,15,Teal,2,2);
    }
    Label(TEXT("Score, ground truth and Red decisions appear in the outbrief when the watch closes."),
          X,Top+590,17,Fog);
    if(WatchSummary["at"].n()>Game.now)
        Label(TEXT("Reviewing  ")+Clock(Game.now)+TEXT("    /    The summary includes all progress through the latest time."),
              X,Top+633,16,Gold);
    if(Button(TEXT("Back   /   Esc"),X+1006,Top+626,190,48,1)) WatchSummary=wf::J();
}

void ACoralHUD::DrawMenu()
{
    if(WatchSummary.object()) { DrawWatchSummary(); return; }
    float X=W/2-253, Y=H/2-238;
    if(Shelf.ConfirmRestart)
    {
        const float Top=H/2-107;
        Fill(X-42,Top-37,590,278,Panel);
        Label(TEXT("Restart this watch?"),X,Top,33,Paper,1);
        Label(TEXT("Replay this exercise from 0000Z with fresh orders,"),X,Top+60,18,Fog);
        Label(TEXT("imagery and reports. Prior progress stays"),X,Top+86,18,Fog);
        Label(TEXT("available under Saved watches."),X,Top+112,18,Fog);
        if(Button(TEXT("Cancel"),X,Top+154,248,50)) Shelf.ConfirmRestart=false;
        if(Button(TEXT("Restart watch"),X+258,Top+154,248,50,1))
        { Shelf.ConfirmRestart=false; RestartWatch(); }
        return;
    }
    Fill(X-42,Y-40,590,608,Panel);
    Label(TEXT("Watch paused"),X,Y,35,Paper,1);
    Label(Clock(Game.now),X+506,Y+12,17,Teal,2,2);
    const FString Filter=Game.holdPasses=="all"?TEXT("All"):Game.holdPasses=="p1"?TEXT("Priority 1"):TEXT("Off");
    if(Button(TEXT("Pass alerts    /    ")+Filter,X,Y+60,248,42,Game.holdPasses=="off"?0:2))
        Game.holdPasses=Game.holdPasses=="all"?"p1":Game.holdPasses=="p1"?"off":"all";
    if(Button(Game.holdEvents?TEXT("Watch alerts    /    All"):TEXT("Essential alerts only"),X+258,Y+60,248,42,Game.holdEvents?2:0))
        Game.holdEvents=!Game.holdEvents;
    if(Button(TEXT("Resume"),X,Y+124,248,55,1)) Page=ReturnTo;
    if(Button(TEXT("Blue hangar"),X+258,Y+124,248,55)) OpenHangar();
    if(Button(TEXT("Save and return to briefing"),X,Y+190,248,55,0,16)) { SaveGame(); Page=Screen::Brief; }
    if(Button(TEXT("Restart watch"),X+258,Y+190,248,55)) Shelf.ConfirmRestart=true;
    if(Button(TEXT("Watch summary"),X,Y+256,248,55))
    {
        // Keep a paused replay exactly where the analyst left it.
        const auto Reply=Game.request(wf::obj({{"op","standing"},{"t",Game.highWater}}));
        if(Reply["ok"].b()) WatchSummary=Reply;
        else Say(TEXT("Summary unavailable."));
    }
    if(Button(TEXT("Save and quit"),X+258,Y+256,248,55)) { SaveGame(); UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false); }
    if(Button(TEXT("Saved watches      /      F5 save     F9 load"),X,Y+322,506,46)) OpenShelf();
    RadioOptions(X,Y+378);
    Label(TEXT("Space    Pause or play      N    Next event"),X,Y+460,16,Fog,2);
    Label(TEXT("1 - 5    Desks       6    Threat and conditions"),X,Y+484,16,Fog,2);
    Label(TEXT("Esc      Back or menu"),X,Y+514,16,Fog,2);
}
