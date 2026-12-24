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
    const TCHAR* Steps[]={TEXT("Choose a requirement and assign an aircraft."),TEXT("Watch for satellite passes and capture imagery."),TEXT("Count what you see. File before the deadline.")};
    for(int I=0;I<3;++I)
    {
        Label(Zero(I+1),X,Y+322+I*38,16,Teal,2);
        Label(Steps[I],X+49,Y+319+I*38,20,Paper);
    }
    if(Button(CanLoad?TEXT("Resume watch    >"):TEXT("Begin watch    >"),X,Y+478,236,58,1,19)) Start(CanLoad);
    if(CanLoad && Button(TEXT("New watch"),X+254,Y+478,155,58)) Start(false);
    Label(TEXT("FICTIONAL EXERCISE     /     ALL TIMES UTC"),X,H-58,14,Fog,2);
    Label(TEXT("D1     0000Z"),W-X,H-58,14,Teal,2,2);
    for(int I=0;I<3;++I)
    {
        auto P=Globe.Project(Game.pirs[I].loc.lat,Game.pirs[I].loc.lon);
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
    const TCHAR* Tabs[]={TEXT("Requirements"),TEXT("Tasking"),TEXT("Imagery"),TEXT("Report")};
    for(int I=0;I<4;++I)
    {
        float X=270+I*181;
        Screen Dest=I==0?Screen::Desk:I==1?Screen::Plan:I==2?Screen::Image:Screen::Report;
        const bool Active=Dest==Page;
        if(Active || Inside(X,0,181,75)) Fill(X,0,181,75,Raised);
        if(Active) Fill(X,72,181,3,Teal);
        Label(Zero(I+1),X+17,29,14,Active?Teal:Fog,2);
        Label(Tabs[I],X+49,26,17,Active?Paper:Fog,1);
        if(Tap(X,0,181,76)) Page=Dest;
    }
    Label(TEXT("DAY  01"),W-305,29,14,Fog,2);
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
    const TCHAR* Speeds[]={TEXT("II"),TEXT("1x"),TEXT("10x"),TEXT("50x"),TEXT("100x"),TEXT("1000x")};
    for(int I=0;I<6;++I) if(Button(Speeds[I],24+I*67,Y+26,62,39,Rate==I?2:0,15)) Rate=I;
    if(Button(TEXT("Next event   N"),440,Y+26,152,39,0))
    { Advance(Game.nextEvent()); Rate=1; }
    if(!Game.log.empty())
    {
        const auto& Event=Game.log.back();
        Label(Hm(Event.time),623,Y+36,15,Teal,2);
        Label(Utf(Event.text),701,Y+35,16,Paper,0,0,W-835);
    }
    Label(Rate==0?TEXT("PAUSED"):TEXT("LIVE"),W-33,Y+36,14,Rate?Teal:Gold,2,2);
}
void ACoralHUD::DrawMap(float X,float Y,float Width,float Height)
{
    Globe.Origin={X+Width*.5,Y+Height*.5};
    Globe.Radius=FMath::Min(Width*1.29f,Height*2.f)*MapZoom;
    Map=Globe.Raster(int(Width),int(Height),int(Game.now/1800),Map);
    DrawTexture(Map,X*S,Y*S,Width*S,Height*S,0,0,1,1);
    auto Visible=[&](const FVector2D& P,float Pad=4){return P.X>X+Pad && P.Y>Y+Pad && P.X<X+Width-Pad && P.Y<Y+Height-Pad;};
    // Place call signs around their plotted coordinates. Reserve space for
    // map furniture, other labels and every issued task before placing text.
    TArray<FBox2D,TInlineAllocator<32>> Used;
    auto Reserve=[&](double Left,double Top,double Span,double Depth)
    {
        Used.Emplace(FVector2D(Left,Top),FVector2D(Left+Span,Top+Depth));
    };
    Reserve(X,Y,348,74);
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
    for(int I=0;I<7;++I)
    {
        auto& A=Game.assets[I];
        if(A.phase==wf::Phase::Lost) continue;
        auto P=Globe.Project(A.loc.lat,A.loc.lon);
        if(!Visible(P,16)) continue;
        if(A.pir>=0)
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
    Fill(X+20,Y+19,304,44,Ink(0x08121c,.90));
    Label(TEXT("WESTERN PACIFIC   /   OPERATIONS"),X+34,Y+32,14,Paper,2);
    const float Right=X+Width-20;
    Fill(Right-148,Y+20,46,84,Ink(0x08121c,.90));
    Label(TEXT("N"),Right-125,Y+32,15,Paper,1,1);
    Stroke(Right-135,Y+79,Right-125,Y+57,Paper,2);
    Stroke(Right-115,Y+79,Right-125,Y+57,Paper,2);
    Stroke(Right-125,Y+57,Right-125,Y+82,Fog);
    if(Button(TEXT("-"),Right-92,Y+20,43,42)) MapZoom=FMath::Max(.44f,MapZoom/1.3f);
    if(Button(TEXT("+"),Right-43,Y+20,43,42)) MapZoom=FMath::Min(4.f,MapZoom*1.3f);
    if(Button(TEXT("Center"),Right-92,Y+68,92,36))
    { Globe.Latitude=14.5; Globe.Longitude=126; MapZoom=1; }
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
    if(!PlayerOwner->IsInputKeyDown(EKeys::LeftMouseButton)) Dragging=false;
    if(Inside(X,Y,Width,Height))
    {
        if(PlayerOwner->WasInputKeyJustPressed(EKeys::MouseScrollUp)) MapZoom=FMath::Min(4.f,MapZoom*1.18f);
        if(PlayerOwner->WasInputKeyJustPressed(EKeys::MouseScrollDown)) MapZoom=FMath::Max(.44f,MapZoom/1.18f);
        if(Tap(X,Y,Width,Height)) { Dragging=true; Previous={MX,MY}; }
        if(Dragging && PlayerOwner->IsInputKeyDown(EKeys::LeftMouseButton))
        {
            const double Spacing=Globe.Radius*FMath::Cos(FMath::DegreesToRadians(Globe.Latitude));
            Globe.Longitude=FMath::Clamp(Globe.Longitude+(Previous.X-MX)*57.3/Spacing,90.,160.);
            Globe.Latitude=FMath::Clamp(Globe.Latitude+(MY-Previous.Y)*57.3/Globe.Radius,-12.,42.);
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
    Label(TEXT("Collection priorities"),X,Y,30,Paper,1);
    Label(TEXT("D1"),X+Width,Y+9,16,Teal,2,2);
    int Open=0;
    for(int I=0;I<int(Game.pirs.size());++I)
    {
        auto& P=Game.pirs[I];
        if(P.issued>Game.now) continue;
        float Row=Y+58+(Open++)*55;
        bool Selected=Pir==I;
        if(Selected || Inside(X,Row,Width,51)) Fill(X,Row,Width,51,Selected?Ink(0x1b3943):Raised);
        if(Selected) Fill(X,Row,3,51,Teal);
        Label(Utf(P.id),X+14,Row+17,14,Selected?Teal:Fog,2);
        Label(Utf(P.title),X+97,Row+14,18,Paper,1);
        Label(P.complete?TEXT("DELIVERED"):Game.open(I)?Hm(P.deadline):TEXT("CLOSED"),X+Width-12,Row+16,14,P.complete?Teal:Gold,2,2);
        if(Tap(X,Row,Width,51)) Pir=I;
    }
    auto& Q=Game.pirs[Pir];
    const float At=Y+80+Open*55;
    Stroke(X,At,X+Width,At,Rule);
    Label(TEXT("PRIORITY ")+Num(Q.priority)+TEXT("     /     ")+Utf(Q.id),X,At+21,14,Teal,2);
    Label(FString::Printf(TEXT("%.2f N   %.2f E"),Q.loc.lat,Q.loc.lon),X+Width,At+21,14,Fog,2,2);
    Label(Utf(Q.question),X,At+53,21,Paper,1,0,Width);
    Label(TEXT("Required detail"),X,At+106,16,Fog);
    Label(Q.level==1?TEXT("Identify"):Q.level==2?TEXT("Classify"):TEXT("Target"),X+Width,At+106,16,Paper,1,2);
    Label(TEXT("Report due"),X,At+137,16,Fog);
    Label(Clock(Q.deadline),X+Width,At+137,16,Gold,2,2);
    int Images=0; for(auto& ShotInfo:Game.shots) if(ShotInfo.pir==Pir) ++Images;
    Label(TEXT("Images on file"),X,At+168,16,Fog); Label(Zero(Images),X+Width,At+168,16,Paper,2,2);
    if(Button(TEXT("Plan collection    >"),X,H-163,Width*.59,52,1,18)) { Page=Screen::Plan; Orbital=false; if(Asset>=7) Asset=0; }
    if(Button(TEXT("Extend  (")+Num(Game.extensions)+TEXT(" left)"),X+Width*.59+10,H-163,Width*.41-10,52)) { Game.extend(Pir); Notify(); }
}
void ACoralHUD::Tasking(float X,float Y,float Width)
{
    auto& Q=Game.pirs[Pir];
    if(Asset!=3 && Asset!=4) Standoff=false;
    Label(Utf(Q.id)+TEXT("   /   ")+Utf(Q.title),X,Y,25,Paper,1);
    if(Button(TEXT("Change"),X+Width-96,Y,96,36)) Page=Screen::Desk;
    Label(Utf(Q.question),X,Y+43,17,Fog);
    if(Button(TEXT("Aircraft   07"),X,Y+84,Width*.5-3,40,Orbital?0:2)) { Orbital=false; if(Asset>6) Asset=0; }
    if(Button(TEXT("Satellites   08"),X+Width*.5+3,Y+84,Width*.5-3,40,Orbital?2:0)) { Orbital=true; if(Asset<7) Asset=7; }
    Label(TEXT("COLLECTOR"),X+12,Y+145,13,Fog,2);
    Label(Orbital?TEXT("SENSOR"):TEXT("STATE"),X+202,Y+145,13,Fog,2);
    Label(Orbital?TEXT("NEXT ACCESS"):TEXT("ETA     RISK"),X+Width-12,Y+145,13,Fog,2,2);
    for(int Row=0;Row<(Orbital?8:7);++Row)
    {
        int I=Row+(Orbital?7:0);
        float Top=Y+168+Row*43;
        auto& A=Game.assets[I];
        bool Chosen=Asset==I;
        if(Chosen||Inside(X,Top,Width,42)) Fill(X,Top,Width,42,Chosen?Ink(0x1b3943):Raised);
        if(Chosen) Fill(X,Top,3,42,Teal);
        Label(Utf(A.id),X+13,Top+11,16,Chosen?Teal:Paper,1);
        Label(Orbital?Utf(wf::name(A.mode())):Utf(wf::name(A.phase)),X+202,Top+12,15,Fog);
        if(Orbital)
        {
            FString When=TEXT("—");
            for(auto& P:Game.passes) if(P.asset==I && P.pir==Pir && Game.now<P.end && Game.open(Pir) && P.start<Q.deadline)
            { When=Game.now>=P.start?TEXT("LIVE"):Hm(P.start); break; }
            Label(When,X+Width-12,Top+11,16,When==TEXT("LIVE")?Teal:Paper,2,2);
        }
        else
        {
            const bool Offset=Standoff && (I==3 || I==4);
            double ETA=Game.eta(I,Pir,Offset);
            Label(ETA>=0?Hm(ETA):TEXT("—"),X+Width-93,Top+12,15,Paper,2,2);
            Label(Num(FMath::RoundToInt(Game.risk(I,Pir,Offset)*100))+TEXT("%"),X+Width-12,Top+12,15,Gold,2,2);
        }
        if(Tap(X,Top,Width,42)) { Asset=I; Standoff=A.standoff; }
    }
    auto& A=Game.assets[Asset];
    Label(Utf(A.type),X,H-269,20,Paper,1,0,244);
    if(A.field>=0)
    {
        Label(Utf(Game.fields[A.field].name)+TEXT("   /   ")+Num(int(A.fuel/3600))+TEXT("h fuel"),X+Width,H-265,16,Fog,2,2);
        if(Asset==3 || Asset==4)
        {
            if(Button(Standoff?TEXT("Standoff"):TEXT("Overhead"),X,H-218,137,42,Standoff?2:0)) Standoff=!Standoff;
        }
        else Label(TEXT("Overhead"),X,H-207,16,Fog);
        if(Button(TEXT("Recall"),X+146,H-218,95,42)) { Game.recall(Asset); Notify(); }
        Label(TEXT("Risk per 6 hours on station"),X+Width,H-207,15,Fog,0,2);
        if(Button(TEXT("Task & follow    >"),X,H-158,Width*.56,52,1,17))
        {
            const bool OK=Game.task(Asset,Pir,Standoff);
            Notify();
            if(OK) { Rate=1; OpenSensor(Asset); }
        }
    }
    else
    {
        Label(TEXT("Automatic orbit"),X+Width,H-265,15,Ice,2,2);
        Label(Utf(Game.camera(Asset).status),X,H-224,16,Fog);
        if(Button(TEXT("Jump to pass"),X,H-158,Width*.56,52,1))
        {
            bool Found=false;
            for(auto& P:Game.passes) if(P.asset==Asset && P.pir==Pir && P.end>Game.now && Game.open(Pir) && P.start<Q.deadline)
            { Advance(P.start); Rate=1; OpenSensor(Asset); Found=true; break; }
            if(!Found) Say(TEXT("No remaining pass for this requirement."));
        }
    }
    if(Button(TEXT("Open sensor"),X+Width*.56+10,H-158,Width*.44-10,52)) OpenSensor(Asset);
}

void ACoralHUD::DrawMenu()
{
    float X=W/2-253, Y=H/2-238;
    Fill(X-42,Y-40,590,566,Panel);
    Label(TEXT("Watch paused"),X,Y,35,Paper,1);
    Label(Clock(Game.now),X+506,Y+12,17,Teal,2,2);
    Label(TEXT("Progress saves locally on this Mac."),X,Y+60,18,Fog);
    if(Button(TEXT("Resume"),X,Y+124,506,55,1)) Page=ReturnTo;
    if(Button(TEXT("Save and return to briefing"),X,Y+190,506,55)) { SaveGame(); Page=Screen::Brief; }
    if(Button(TEXT("Save and quit"),X,Y+256,506,55)) { SaveGame(); UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false); }
    Label(TEXT("Space    Pause or resume the clock"),X,Y+354,16,Fog,2);
    Label(TEXT("N        Next event"),X,Y+388,16,Fog,2);
    Label(TEXT("1 - 4    Jump between desks"),X,Y+422,16,Fog,2);
    Label(TEXT("Esc      Back or menu"),X,Y+456,16,Fog,2);
}
