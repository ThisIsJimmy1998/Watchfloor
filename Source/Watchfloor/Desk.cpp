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
    Fill(0,0,W,76,Panel);
    Fill(0,75,W,1,Rule);
    for(int I=0;I<3;++I)
    {
        Stroke(30,33+I*7,44,25+I*7,Teal,2.5f);
        Stroke(44,25+I*7,58,33+I*7,Teal,2.5f);
    }
    Label(TEXT("WATCHFLOOR"),73,16,21,Paper,3);
    Label(TEXT("CORAL SENTRY"),74,44,12,Fog,2);
    const TCHAR* Tabs[]={TEXT("Requirements"),TEXT("Tasking"),TEXT("Imagery"),TEXT("Report"),TEXT("Watch log")};
    for(int I=0;I<5;++I)
    {
        float X=240+I*168;
        Screen Dest=I==0?Screen::Desk:I==1?Screen::Plan:I==2?Screen::Image:I==3?Screen::Report:Screen::Log;
        const bool Active=Dest==Page;
        if(Active || Inside(X,0,168,75)) Fill(X,0,168,75,Raised);
        if(Active) Fill(X,72,168,3,Teal);
        Label(Zero(I+1),X+17,29,14,Active?Teal:Fog,2);
        Label(Tabs[I],X+40,26,17,Active?Paper:Fog,1);
        if(Tap(X,0,168,76)) Page=Dest;
    }
    Label(Game.rules.epoch.Left(10),W-347,30,14,Fog,2);
    Label(Clock(Game.now),W-226,22,23,Paper,2);
    if(Button(TEXT("Menu"),W-86,18,66,40,3))
    { ReturnTo=Page; Page=Screen::Menu; SaveGame(); }
}
void ACoralHUD::Timeline()
{
    const float Y=H-86;
    Fill(0,Y,W,86,Panel);
    Fill(0,Y,W,3,Rule); Fill(0,Y,W*Game.now/wf::Day,3,Teal);
    for(int I=1;I<24;++I) Fill(W*I/24,Y,1,I%6==0?12:6,Fog);
    for(auto& P:Game.passes) if(P.start>=Game.now && P.pir==Pir)
        Fill(W*P.start/wf::Day,Y,4,8,Gold);
    if(Button(Rewinding?TEXT(">"):TEXT("<<"),20,Y+26,45,39,Rewinding?2:0,16)) {
        Rewinding=!Rewinding && Game.now>0;
        if(!Rate) Rate=ResumeRate;
    }
    if(Button(Rate?TEXT("II"):TEXT(">"),70,Y+26,45,39,Rate?0:2,16)) {
        if(Rate) { ResumeRate=Rate; Rate=0; } else Rate=ResumeRate;
    }
    for(int I=1;I<=5;++I) if(Button(Num(Rates[I])+TEXT("x"),120+(I-1)*62,Y+26,57,39,(Rate?Rate:ResumeRate)==I?2:0,15)) {
        ResumeRate=I; if(Rate) Rate=I;
    }
    if(Button(TEXT("Next event   N"),440,Y+26,152,39,0))
    { Rewinding=false; Advance(Game.nextEvent()); if(!Rate && Page!=Screen::End) Rate=ResumeRate; }
    if(Game.now<Game.highWater) {
        if(Button(TEXT("Return to live    ")+Clock(Game.highWater),623,Y+26,308,39,1))
            ReturnToLatest();
    }
    else if(!Game.log.empty())
    {
        const auto& Event=Game.log.back();
        Label(Hm(Event.time),623,Y+36,15,Teal,2);
        Label(Utf(Event.text).Replace(TEXT("\n"),TEXT(" ")).Left(95),701,Y+35,16,Paper,0,0,W-835);
    }
    if(Tap(617,Y+20,W-750,58)) Page=Screen::Log;
    Label(Rate==0?TEXT("PAUSED"):Rewinding?TEXT("REWIND"):Game.now<Game.highWater?TEXT("REPLAY"):TEXT("LIVE"),W-33,Y+36,14,Rate?Teal:Gold,2,2);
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
    TArray<FBox2D,TInlineAllocator<32>> Used;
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
    auto Tag=[&](FVector2D P,const FString& CallSign,FLinearColor Hue,bool Selected,bool West,double Pad,int FontSize)
    {
        if(Chart.Hidden || Chart.Snapshot || (!Chart.Labels && !Selected)) return false;
        const double L=FMath::Max(56.,CallSign.Len()*FontSize*.62+18.);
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
            Fill(Left,Top,L,26,Selected?Hue:Ink(0x08121c,.86f));
            Label(CallSign,Mid.X,Mid.Y-FontSize*.60,FontSize,Selected?Navy:Hue,2,1);
            return Tap(Left,Top,L,26);
        }
        return false;
    };
    if(Asset>=7 && Asset<int(Game.assets.size())) {
        auto& A=Game.assets[Asset]; auto P=Globe.Project(A.loc.lat,A.loc.lon);
        if(Visible(P,18)) {
            Ring(P.X,P.Y,8,Ice,2);
            Stroke(P.X-15,P.Y,P.X+15,P.Y,Ice,2);
            Tag(P,Utf(A.id),Ice,true,true,18,14);
        }
    }
    for(int I=0;I<7;++I)
    {
        auto& A=Game.assets[I];
        if(A.phase==wf::Phase::Lost) continue;
        auto P=Globe.Project(A.loc.lat,A.loc.lon);
        if(!Visible(P,16)) continue;
        if(A.pir>=0 && Chart.Trails)
        {
            auto& Goal=Game.pirs[A.pir];
            auto T=Globe.Project(Goal.loc.lat,Goal.loc.lon);
            if(Visible(T))
            for(int J=0;J<26;J+=2)
            {
                auto U=FMath::Lerp(P,T,J/26.), V=FMath::Lerp(P,T,(J+1)/26.);
                Stroke(U.X,U.Y,V.X,V.Y,Ice,1.4);
            }
        }
        if(A.phase==wf::Phase::Hold || A.phase==wf::Phase::Transit || A.phase==wf::Phase::Station || A.phase==wf::Phase::Return)
        {
            Stroke(P.X-7,P.Y+6,P.X,P.Y-6,Ice,2); Stroke(P.X,P.Y-6,P.X+7,P.Y+6,Ice,2);
            if(Tag(P,Utf(A.id),Ice,false,false,12,13) || Tap(P.X-9,P.Y-8,18,16))
            { Asset=I; Page=Screen::Plan; Orbital=false; Standoff=A.standoff; }
        }
    }
    for(int I=0;I<3;++I)
    {
        auto& Field=Game.fields[I]; auto P=Globe.Project(Field.loc.lat,Field.loc.lon);
        if(!Visible(P,12)) continue;
        Fill(P.X-5,P.Y-5,10,10,Teal); Fill(P.X-2,P.Y-2,4,4,Navy);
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
        Mark(P.X,P.Y,9,Hue);
        if(Tag(P,Utf(Q.id),Hue,Active,I!=3,Active?32:14,15) || Tap(P.X-11,P.Y-11,22,22)) Pir=I;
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
    if(ToolClick) Click=true;
    ChartTools(X,Y,Width);
    if(ToolClick) Click=false;
    const float Right=X+Width-20;
    Fill(Right-148,Y+20,46,84,Ink(0x08121c,.90));
    Label(TEXT("N"),Right-125,Y+32,15,Paper,1,1);
    Stroke(Right-135,Y+79,Right-125,Y+57,Paper,2);
    Stroke(Right-115,Y+79,Right-125,Y+57,Paper,2);
    Stroke(Right-125,Y+57,Right-125,Y+82,Fog);
    if(Button(TEXT("-"),Right-92,Y+20,43,42)) MapZoom=FMath::Max(.125f,MapZoom/1.3f);
    if(Button(TEXT("+"),Right-43,Y+20,43,42)) MapZoom=FMath::Min(4.f,MapZoom*1.3f);
    if(Button(TEXT("Center"),Right-92,Y+68,92,36))
    { Chart.Following=INDEX_NONE; Globe.Latitude=14.5; Globe.Longitude=126; MapZoom=1; }
    const float Bottom=Y+Height-61;
    Fill(X+20,Bottom,394,42,Ink(0x08121c,.90));
    Mark(X+40,Bottom+21,6,Gold); Label(TEXT("Requirement"),X+55,Bottom+12,15,Paper);
    Fill(X+169,Bottom+16,9,9,Teal); Label(TEXT("Airfield"),X+189,Bottom+12,15,Paper);
    Stroke(X+270,Bottom+26,X+276,Bottom+15,Ice,2);
    Stroke(X+276,Bottom+15,X+282,Bottom+26,Ice,2);
    Label(TEXT("Aircraft"),X+296,Bottom+12,15,Paper);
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
    Fill(X,76,Width,H-162,Panel); Fill(X,76,1,H-162,Rule);
    if(Planning) Tasking(X+26,100,Width-52);
    else Requirements(X+26,100,Width-52);
}

void ACoralHUD::Requirements(float X,float Y,float Width)
{
    const int N=int(Game.pirs.size());
    const float Step=FMath::Min(54.f,365.f/FMath::Max(N,1));
    Label(TEXT("Collection priorities"),X,Y,27,Paper,1);
    Label(Num(Game.seed)+TEXT("   /   ")+(Game.heavy?TEXT("HEAVY"):TEXT("STANDARD")),X+Width,Y+8,13,Fog,2,2,165);
    for(int I=0;I<N;++I) {
        const auto& P=Game.pirs[I];
        const bool Selected=Pir==I;
        const float Row=Y+50+I*Step,Mid=Row+Step*.5f;
        if(Selected||Inside(X,Row,Width,Step)) Fill(X,Row,Width,Step-2,Selected?Ink(0x1b3943):Raised);
        if(Selected) Fill(X,Row,3,Step-2,Teal);
        Label(Utf(P.id),X+11,Mid-9,14,Selected?Teal:Fog,2,0,72);
        Label(Utf(P.title),X+85,Mid-11,17,P.parent.empty()?Paper:Ice,1,0,Width-185);
        const bool Open=P.state=="open";
        Label(Open?Hm(P.deadline):Utf(P.state).ToUpper(),X+Width-9,Mid-9,14,P.complete?Teal:Open?Gold:Fog,2,2,87);
        if(Tap(X,Row,Width,Step)) Pir=I;
    }
    const auto Q=Game.pirs[Pir];
    const float At=Y+61+N*Step;
    Stroke(X,At,X+Width,At,Rule);
    Label(TEXT("P")+Num(Q.priority)+TEXT("    /    ")+Utf(Q.id)+TEXT("    /    ")+Q.data["level"].str().ToUpper(),X,At+14,14,Teal,2);
    Label(FString::Printf(TEXT("%.2f N   %.2f E"),Q.loc.lat,Q.loc.lon),X+Width,At+14,14,Fog,2,2);
    FString Ask=Utf(Q.question);
    int Cut=Ask.Len()>48?Ask.Left(48).Find(TEXT(" "),ESearchCase::CaseSensitive,ESearchDir::FromEnd):INDEX_NONE;
    Label(Cut<0?Ask:Ask.Left(Cut),X,At+46,19,Paper,1,0,Width);
    if(Cut>0) Label(Ask.Mid(Cut+1),X,At+70,19,Paper,1,0,Width);
    if(Q.moving) {
        auto EstimateData=Q.data["estimate"];
        Label(FString::Printf(TEXT("Estimate   %03.0f°    %.1f kt    +/- %.1f km"),EstimateData["course"].n(),EstimateData["kn"].n(),EstimateData["radiusKm"].n()),X,At+105,16,Ice,2,0,Width);
    } else Label(TEXT("Fixed site    /    ")+Q.data["sector_name"].str(),X,At+105,16,Fog,0,0,Width);
    Label(TEXT("Due   ")+Clock(Q.deadline),X,At+137,16,Gold,2);
    Label(Q.data["held"].str()+TEXT(" held   /   ")+Q.data["pending"].str()+TEXT(" pending"),X+Width,At+137,16,Fog,0,2);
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
    Label(Utf(Q.id)+TEXT("   /   ")+Utf(Q.title),X,Y,23,Paper,1,0,Width-110);
    if(Button(TEXT("Change"),X+Width-96,Y,96,35)) Page=Screen::Desk;
    Label(Utf(Q.question),X,Y+40,16,Fog,0,0,Width);
    const int NSat=int(Game.assets.size())-7;
    if(!NSat) Orbital=false;
    if(Button(TEXT("Aircraft   07"),X,Y+76,Width*.5-3,39,Orbital?0:2)) { Orbital=false; if(Asset>6) Asset=0; }
    if(Button(TEXT("Satellites   ")+Zero(NSat),X+Width*.5+3,Y+76,Width*.5-3,39,Orbital?2:0) && NSat) { Orbital=true; if(Asset<7) Asset=7; }
    if(Orbital!=(Asset>=7)) Asset=Orbital?7:0;
    Label(TEXT("COLLECTOR"),X+12,Y+133,13,Fog,2);
    Label(Orbital?TEXT("SENSOR"):TEXT("STATE"),X+170,Y+133,13,Fog,2);
    Label(Orbital?TEXT("NEXT ACCESS"):TEXT("ETA      RISK"),X+Width-12,Y+133,13,Fog,2,2);
    for(int Row=0;Row<(Orbital?NSat:7);++Row)
    {
        int I=Row+(Orbital?7:0);
        float Top=Y+155+Row*40;
        const auto& A=Game.assets[I];
        const bool Chosen=Asset==I;
        if(Chosen||Inside(X,Top,Width,39)) Fill(X,Top,Width,39,Chosen?Ink(0x1b3943):Raised);
        if(Chosen) Fill(X,Top,3,39,Teal);
        Label(Utf(A.id),X+13,Top+9,16,Chosen?Teal:Paper,1,0,145);
        Label(Orbital?Utf(wf::name(A.mode())):Utf(wf::name(A.phase)),X+170,Top+10,15,Fog,0,0,148);
        if(Orbital) {
            FString When=TEXT("—");
            for(auto& P:Game.passes) if(P.asset==I && P.pir==Pir && Game.now<P.end && P.start<Q.deadline) {
                When=Game.now>=P.start?TEXT("LIVE"):Hm(P.start); break;
            }
            if(A.data["down"].b()) When=TEXT("OFFLINE");
            Label(A.data["national"].b()?TEXT("National"):TEXT("Commercial"),X+244,Top+10,15,Fog);
            Label(When,X+Width-12,Top+10,16,When==TEXT("LIVE")?Teal:Paper,2,2);
        } else {
            const bool Offset=Chosen?Standoff:A.standoff;
            const auto Opt=Game.options(I,Pir,Offset);
            Label(Opt["blocked"].has()?TEXT("—"):Hm(Opt["eta"].n()),X+Width-84,Top+10,15,Paper,2,2);
            Label(Num(FMath::RoundToInt(Game.risk(I,Pir,Offset)*100))+TEXT("%"),X+Width-12,Top+10,15,Gold,2,2);
        }
        if(Tap(X,Top,Width,39)) { Asset=I; Standoff=A.standoff; }
    }
    const auto A=Game.assets[Asset];
    if(A.field>=0) {
        const auto Options=Game.plan[A.uid.c_str()];
        if(Options.count()==1) Standoff=Options[0]["profile"].s()=="standoff";
        const auto Choice=Game.options(Asset,Pir,Standoff);
        Label(Utf(A.type),X,H-346,19,Paper,1,0,239);
        Label(Utf(Game.fields[A.field].name)+FString::Printf(TEXT("   /   %.1f h fuel"),A.fuel/3600),X+Width,H-343,16,Fog,2,2);
        Label(Choice["blocked"].has()?Choice["blocked"].str():Choice["risk"]["why"].str(),X,H-307,16,Choice["blocked"].has()?Gold:Fog,0,0,Width);
        FString Details=FString::Printf(TEXT("%.0f km   /   %s  %.2f m   /   %.1f h on station"),Choice["distanceKm"].n(),*Choice["look"]["mode"].str(),Choice["look"]["gsd"].n(),Choice["fuel"]["seconds"].n()/3600.);
        if(Choice["queue"].has()) Details+=TEXT("   /   Release ")+Hm(Choice["queue"]["launchAt"].n());
        if(Choice["late"].b()) Details+=TEXT("   /   Late");
        Label(Details,X,H-276,15,Choice["late"].b()?Gold:Ice,2,0,Width);
        if(Button(Standoff?TEXT("Standoff"):TEXT("Close orbit"),X,H-231,137,42,Options.count()>1?2:0) && Options.count()>1) Standoff=!Standoff;
        if(Q.moving && Button(Game.search?TEXT("Crew search"):TEXT("Hold datum"),X+145,H-231,151,42,Game.search?2:0)) Game.search=!Game.search;
        const bool Queued=A.data["phase"].s()=="queued";
        const bool InFlight=A.data["airborne"].b() && !A.data["damaged"].b() && A.data["phase"].s()!="rtb";
        if((Queued || InFlight) && Button(Queued?TEXT("Cancel launch"):TEXT("Recall"),X+Width-147,H-231,147,42))
            { Game.recall(Asset); Notify(); return; }
        const bool Same=A.pir==Pir && A.data["profile"].s()==Choice["profile"].s() && A.data["order"].has();
        if(Choice["returnOnly"].b() && !Same) {
            if(Button(TEXT("Return for fuel"),X,H-158,Width*.56,52,1,17)) { Game.recall(Asset,true); Notify(); }
        }
        else if(Same) Label(TEXT("Already tasked"),X+11,H-145,18,Teal,1);
        else if(Button(TEXT("Task & follow    >"),X,H-158,Width*.56,52,1,17)) {
            const bool OK=Game.task(Asset,Pir,Standoff); Notify();
            if(OK) { Rate=1; OpenSensor(Asset); }
        }
    } else {
        Label(Utf(A.type),X,H-292,20,Paper,1,0,330);
        Label(TEXT("NORAD   ")+A.data["catnr"].str(),X+Width,H-288,15,Ice,2,2);
        Label(FString::Printf(TEXT("Altitude %.0f km     %.2f°    %.2f°"),A.data["alt"].n(),A.loc.lat,A.loc.lon),X,H-253,16,Fog,2);
        wf::Pass Next; bool Found=false;
        for(const auto& Pass:Game.passes) if(Pass.asset==Asset && Pass.pir==Pir && Pass.end>Game.now && Pass.start<Q.deadline) {Next=Pass;Found=true;break;}
        Label(Found?TEXT("Access   ")+Clock(Next.start)+TEXT(" – ")+Clock(Next.end)+TEXT("    /    Peak ")+Clock(Next.peak):TEXT("No further access before the deadline."),X,H-216,16,Ice,0,0,Width);
        if(Button(TEXT("Jump to pass"),X,H-158,Width*.56,52,1)) {
            if(Found) { Advance(FMath::Max(Game.now,Next.peak)); Rate=1; OpenSensor(Asset); }
            else Say(TEXT("No remaining pass for this requirement."));
        }
    }
    if(Button(TEXT("Open sensor"),X+Width*.56+10,H-158,Width*.44-10,52)) OpenSensor(Asset);
}

void ACoralHUD::DrawMenu()
{
    float X=W/2-253, Y=H/2-238;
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
    if(Button(TEXT("Save and return to briefing"),X,Y+190,506,55)) { SaveGame(); Page=Screen::Brief; }
    if(Button(TEXT("Save and quit"),X,Y+256,506,55)) { SaveGame(); UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false); }
    if(Button(TEXT("Saved watches      /      F5 save     F9 load"),X,Y+322,506,46)) OpenShelf();
    RadioOptions(X,Y+378);
    Label(TEXT("Space    Pause or play      N    Next event"),X,Y+460,16,Fog,2);
    Label(TEXT("1 - 5    Desks       6    Threat and conditions"),X,Y+484,16,Fog,2);
    Label(TEXT("Esc      Back or menu"),X,Y+514,16,Fog,2);
}
