#include "CoralHUD.h"
#include "Palette.h"
#include "UnrealClient.h"
#include "GameFramework/PlayerController.h"
using namespace DeskInk;

void ACoralHUD::OpenLogTab(int Index,const FString& ID)
{
    Page=Screen::Log;
    if(Ops.Slot!=Slot) {
        Ops=FWatchOperations{};
        Ops.Slot=Slot;
        Ops.Brief=Game.request(wf::obj({{"op","brief"}}));
    }
    Ops.Tab=Index;
    Ops.EventID=ID;
    Ops.Follow=ID.IsEmpty();
    Ops.Top=Ops.Selected=Ops.Scroll=0;
}
bool ACoralHUD::ShowAlert() const
{
    if(Chart.Hidden || Chart.Snapshot || !Started || Starting || !Game.cue.object() || Pending>=0 || Game.now<Game.highWater ||
        Game.now<Game.cue["t"].n() || Game.now>=Game.cue["until"].n(wf::Day) || Work.Editor) return false;
    if(Page==Screen::Feed) return !Clean && !Game.state["intercept"].object();
    return Page==Screen::Desk || Page==Screen::Plan || Page==Screen::Log || Page==Screen::Image || Page==Screen::Report;
}
void ACoralHUD::DrawAlert()
{
    const auto A=Game.cue;
    const auto Tone=A["tone"].s();
    const auto Hue=Tone=="red"?Coral:Tone=="amber"?Gold:Tone=="blue"?Ice:Paper;
    const float X=24,Y=H-247;
    Fill(X,Y,660,145,Ink(0x0d1b28,.98));
    Fill(X,Y,4,145,Hue);
    Label(Clock(A["t"].n())+TEXT("     ")+A["from"].str(TEXT("WATCH")),X+20,Y+12,13,Hue,2,0,435);
    if(A["until"].has()) Label(Num(FMath::CeilToInt(A["until"].n()-Game.now))+TEXT(" s left"),X+590,Y+12,14,Hue,2,2,110);
    Label(A["title"].str(),X+20,Y+34,21,Paper,1,0,573);
    Label(A["detail"].str().Replace(TEXT("\n"),TEXT("  ")),X+20,Y+66,16,Fog,0,0,610);
    if(Button(TEXT("×"),X+601,Y+8,48,42,0,22)) {Game.dismissCue();return;}
    int I=0;
    for(const wf::J& Choice:A["actions"].items())
    {
        const auto Key=Choice.s();
        const TCHAR* Title=Key=="operate" || Key=="watch"?TEXT("Open sensor"):Key=="hold"?TEXT("Stop search"):
            Key=="task"?TEXT("Task aircraft"):Key=="report"?TEXT("Report"):Key=="exploit"?TEXT("Exploit image"):
            Key=="reportAirContact"?TEXT("Report to J2"):Key=="reviewAirCase"?TEXT("Investigation"):
            Key=="threat"?TEXT("Threat"):TEXT("PIR");
        const float Left=X+20+I*156;
        if(Button(Title,Left,Y+96,148,36,I==0?1:0,15)) {
            const int Target=Game.target(A["pir"].s()), Aircraft=Game.collector(A["asset"].s());
            Game.dismissCue();
            if(Target>=0) Pir=Target;
            if(Key=="operate" || Key=="watch") { if(Aircraft>=0) { Rate=1; OpenSensor(Aircraft); } }
            else if(Key=="hold") { Game.action("crew",{A["asset"],"hold",Game.now}); Notify(); }
            else if(Key=="task" && Aircraft>=0) {
                Asset=Aircraft; Orbital=Game.assets[Asset].field<0; Standoff=Game.assets[Asset].standoff; Page=Screen::Plan;
            }
            else if(Key=="report") {Work.Subject.Reset(); Work.ViewingReport.Reset(); Page=Screen::Report;}
            else if(Key=="exploit") {
                for(int N=0;N<int(Game.shots.size());++N) if(Game.shots[N].id==A["shot"].s()) {PickShot(N);Page=Screen::Image;break;}
            }
            else if(Key=="reportAirContact") { Game.action("reportAirContact",{A["contact"],Game.now}); Notify(); }
            else if(Key=="reviewAirCase") OpenLogTab(1,A["contact"].str());
            else if(Key=="threat") OpenLogTab(6);
            else Page=Screen::Desk;
            return;
        }
        ++I;
    }
    if(Button(TEXT("Watch log"),X+494,Y+96,144,36,3,15)) { Game.dismissCue(); OpenLogTab(0); }
}

void ACoralHUD::RefreshChart(bool Details)
{
    const int Rev=int(Game.state["revision"].n()), Count=int(Game.state["eventCount"].n());
    if(Slot==Chart.Directory && Game.now>=Chart.Time && Game.now-Chart.Time<(Details?5.:15.) && Rev==Chart.Revision &&
        Chart.Count==Count && (Chart.Details || !Details) && int(Game.now/60)==int(Chart.Time/60)) return;
    Chart.Data=Game.request(wf::obj({{"op","picture"},{"t",Game.now},{"details",Details}}));
    Chart.Directory=Slot; Chart.Revision=Rev; Chart.Time=Game.now; Chart.Count=Count; Chart.Details=Details;
}
namespace
{
// Clip the segment itself. Rejecting a whole 30-second orbital interval
// makes a visible gap at the chart edges, particularly at close zoom.
bool ClipChartSegment(FVector2D& A,FVector2D& B,double L,double T,double R,double D)
{
    if(A.X==-10000. || B.X==-10000.) return false; // behind the globe
    const auto Delta=B-A;
    double First=0.,Last=1.;
    auto Edge=[&](double P,double Q)
    {
        if(P<0.) First=FMath::Max(First,Q/P);
        else if(P>0.) Last=FMath::Min(Last,Q/P);
        else if(Q<0.) return false;
        return First<=Last;
    };
    if(!Edge(-Delta.X,A.X-L) || !Edge(Delta.X,R-A.X) ||
       !Edge(-Delta.Y,A.Y-T) || !Edge(Delta.Y,D-A.Y)) return false;
    B=A+Delta*Last;
    A+=Delta*First;
    return true;
}
}

#include "WeatherLayer.inl"
#include "RangeRing.inl"

void ACoralHUD::PlotLayers(float X,float Y,float Width,float Height)
{
    RefreshChart(false);
    PlotWeather(X,Y,Width,Height);
    if(!Chart.Hidden && !Chart.Snapshot)
    {
        // Equivalent to the two original edge gradients. Shade the Earth
        // and weather together, leaving all the text and marks untouched.
        constexpr int Bands=96;
        for(int I=0;I<Bands;++I)
        {
            const float U=(I+.5f)/Bands;
            const auto Shade=[&](float Depth,float Edge,bool Reverse,uint32 Color,float Strength)
            {
                const float A=Depth*float(I)/Bands, B=Depth*float(I+1)/Bands;
                Fill(X,Reverse?Edge-B:Edge+A,Width,B-A,Ink(Color,(1-U)*Strength));
            };
            Shade(.25f*Height,Y,false,0x010c17,.71f);
            Shade(.32f*Height,Y+Height,true,0x010b17,.85f);
            const float Side=Width*.26f/Bands;
            Fill(X+Side*I,Y,Side,Height,Ink(0x05101c,.42f*(1-U)));
        }
    }
    auto& Used=Globe.Occupied;
    Used.Reset();
    Globe.ActivePath.Reset();
    if(Chart.Expanded) Used.Emplace(FVector2D(X+15,Y+60),FVector2D(X+261,Y+506));
    const bool CleanMap=Chart.Hidden || Chart.Snapshot;
    const auto OnMap=[&](FVector2D P,double R)
    {
        return P.X>X+R && P.Y>Y+R && P.X<X+Width-R && P.Y<Y+Height-R;
    };
    const auto Point=[&](const wf::J& Item) { return Globe.Project(Item["lat"].n(),Item["lon"].n(),Item["alt"].n()); };
    const auto Clip=[&](FVector2D& A,FVector2D& B)
    {
        return ClipChartSegment(A,B,X+2.,Y+2.,X+Width-2.,Y+Height-2.);
    };
    const auto Radius=[&](double Lat,double Lon,double Km,FLinearColor Hue,bool Dashed)
    {
        const double Span=Globe.Radius*Km/6371.;
        if(Span<2.) return;
        const double D=Km/6371.,L=Lat*UE_PI/180.;
        // Keep dashes legible as the horizon foreshortens the footprint.
        const int Steps=FMath::Clamp(int(Span*.65),64,360);
        FVector2D Last(0.,0.);
        double Phase=0.;
        for(int I=0;I<=Steps;++I)
        {
            const double A=2.*I*UE_PI/Steps, Phi=asin(FMath::Clamp(sin(L)*cos(D)+cos(L)*sin(D)*cos(A),-1.,1.));
            const double Offset=atan2(sin(A)*sin(D)*cos(L),cos(D)-sin(L)*sin(Phi));
            const auto P=Globe.Project(Phi*180/UE_PI,Lon+Offset*180/UE_PI);
            auto U=Last,V=P;
            Last=P;
            if(!I || U.X< -9000. || V.X< -9000. || !Clip(U,V)) continue;
            if(!Dashed) { Stroke(U.X,U.Y,V.X,V.Y,Hue,1.05f); continue; }
            const double Length=(V-U).Size();
            if(Length<.01) continue;
            const auto Direction=(V-U)/Length;
            for(double Along=-Phase;Along<Length;Along+=11.)
            {
                if(Along+5.5<=0.) continue;
                const auto Start=U+Direction*FMath::Max(0.,Along);
                const auto End=U+Direction*FMath::Min(Along+5.5,Length);
                Stroke(Start.X,Start.Y,End.X,End.Y,Hue,1.1f);
            }
            Phase=FMath::Fmod(Phase+Length,11.);
        }
    };

    const auto Sites=Chart.Data["sites"].items();
    for(const auto& Site:Sites)
    {
        const bool Space=Site["space"].b();
        if(Space?!Chart.Space:!Chart.Denial) continue;
        const auto P=Point(Site);
        const bool Hover=!CleanMap && OnMap(P,9) && Inside(P.X-10,P.Y-10,20,20);
        const auto Hue=Ink(Space?(Site["kind"].s()=="asat_laser"?0xff2f5b:0xff8a1f):0xff6b55,
            Hover?.96f:Space?.22f:Site["until"].has()?.5f:.62f);
        Radius(Site["lat"].n(),Site["lon"].n(),Site["radius"].n(),Hue,Space || Site["until"].has());
    }
    const auto Paths=Chart.Data["paths"].items();
    const auto Selected=Chart.Pick.Selected>=0?Chart.Pick.Selected:Asset;
    for(const auto& Path:Paths)
    {
        const int I=Game.collector(Path["id"].s());
        if(I<0) continue;
        const bool Active=I==Selected;
        const auto& A=Game.assets[I];
        if(Chart.Coverage && A.phase!=wf::Phase::Lost)
            SensorRing(A.loc.lat,A.loc.lon,Path["radius"].n());
        if(!Chart.Orbits) continue;
        FVector2D Last(0.,0.);
        bool First=true;
        double LastTime=0.;
        for(const auto& Sample:Path["tail"].items())
        {
            const double Time=Sample["t"].n();
            const auto P=Point(Sample);
            auto From=Last,To=P;
            if(!First && Last.X> -9000. && P.X> -9000. && (Time>=Game.now || Chart.Trails) && Clip(From,To))
            {
                const bool Past=Time<Game.now;
                const float Alpha=Active?(Past?.5f:.96f):(Past?.14f:.16f);
                const auto Hue=Ink(Active?0x91e2ff:0x86c5df,Alpha);
                if(Active)
                {
                    // Decorative place names yield to the selected trajectory.
                    // Interactive tags still take precedence over every track.
                    Globe.ActivePath.Emplace(
                        FVector2D(FMath::Min(From.X,To.X),FMath::Min(From.Y,To.Y)),
                        FVector2D(FMath::Max(From.X,To.X),FMath::Max(From.Y,To.Y)));
                    Stroke(From.X,From.Y,To.X,To.Y,Ink(0x041421,.61f),3.1f);
                }
                Stroke(From.X,From.Y,To.X,To.Y,Hue,Active?1.65f:.96f);
                // Direction chevrons are tied to fixed ephemeris timestamps.
                if(Active && !Past && LastTime>=Game.now && int(Time)%300==0 && OnMap(P,9) && (P-Last).Size()>3.)
                {
                    const auto D=(P-Last).GetSafeNormal();
                    const FVector2D Cross(-D.Y,D.X);
                    for(double Sign:{-1.,1.})
                    {
                        const auto Foot=P-D*6.+Cross*(3.5*Sign);
                        Stroke(Foot.X,Foot.Y,P.X,P.Y,Hue,1.5f);
                    }
                }
            }
            First=false; Last=P; LastTime=Time;
        }
    }
    if(Chart.Coverage) for(const auto& A:Game.assets)
    {
        if(A.field<0 || A.phase==wf::Phase::Lost || !A.data["airborne"].b()) continue;
        const auto Reach=Chart.Data["reach"][Utf(A.uid)];
        const double Km=Reach[A.standoff?"standoff":"close"].n(Reach["close"].n(Reach["standoff"].n()));
        SensorRing(A.loc.lat,A.loc.lon,Km);
    }
    for(const auto& Q:Game.pirs)
        if(Q.moving && Q.issued<=Game.now && !Q.complete)
            Radius(Q.loc.lat,Q.loc.lon,Q.data["estimate"]["radiusKm"].n(),Ink(0xeab669,.57f),true);

    // Keep points above every orbit and footprint. Site centres retain
    // their original input area and priority over non-selected satellites.
    for(const auto& Site:Sites)
    {
        const bool Space=Site["space"].b();
        if(Space?!Chart.Space:!Chart.Denial) continue;
        const auto P=Point(Site);
        if(!OnMap(P,9)) continue;
        const bool Laser=Site["kind"].s()=="asat_laser";
        const auto Hue=Ink(Space?(Laser?0xff2f5b:0xff8a1f):0xff7964);
        if(CleanMap) continue;
        Disc(P.X,P.Y,9.5f,Ink(0x04101a,.93f)); Ring(P.X,P.Y,9.5f,Hue,1.f);
        if(Laser) {
            for(int I:{-1,1}) {
                Stroke(P.X,P.Y,P.X+I*4,P.Y,Hue,1.35f);
                Stroke(P.X,P.Y,P.X,P.Y+I*4,Hue,1.35f);
                Stroke(P.X,P.Y,P.X+I*2.2,P.Y+I*2.2,Hue,1.25f);
                Stroke(P.X,P.Y,P.X+I*2.2,P.Y-I*2.2,Hue,1.25f);
            }
        } else if(Space) {
            for(int I:{-2,0,2}) {
                Stroke(P.X-3,P.Y+I,P.X-1,P.Y+I-.6,Hue,1.f);
                Stroke(P.X-1,P.Y+I-.6,P.X+1,P.Y+I+.6,Hue,1.f);
                Stroke(P.X+1,P.Y+I+.6,P.X+3,P.Y+I,Hue,1.f);
            }
        } else {
            for(int I=0;I<8;++I) Stroke(P.X-I*.53,P.Y+I-4,P.X+I*.53,P.Y+I-4,Hue,1.4f);
        }
        if(!CleanMap && Inside(P.X-10,P.Y-10,20,20))
        {
            const double Left=FMath::Clamp(P.X-130.,double(X),double(X+Width-260)),Top=P.Y<Y+65?P.Y+10:P.Y-50;
            Used.Emplace(FVector2D(Left,Top),FVector2D(Left+260,Top+34));
            Plate(Left,Top,260,34,5,Navy);
            Label(Site["name"].str(),Left+130,Top+8,15,Paper,5,1,247);
            if(Tap(P.X-10,P.Y-10,20,20)) OpenLogTab(6,Site["id"].str());
        }
    }
    const auto Satellite=[&](int I,bool Active)
    {
        const auto& A=Game.assets[I];
        const auto P=Globe.Project(A.loc.lat,A.loc.lon,A.data["alt"].n());
        if(!OnMap(P,Active?18.:9.)) return;
        const bool Focused=Active || (!CleanMap && Inside(P.X-9,P.Y-9,18,18));
        const auto Hue=Focused?Ink(0xa4ecff):Ice;
        const float R=Active?11.f:8.f;
        Used.Emplace(P-FVector2D(R+1,R),P+FVector2D(R+1,R));
        Disc(P.X,P.Y,R,Ink(0x051522,.9f));
        if(Focused) Ring(P.X,P.Y,R,Hue,1.25f);
        Stroke(P.X-R+1,P.Y,P.X+R-1,P.Y,Hue,1.15f);
        for(double Sign:{-1.,1.})
        {
            const double PanelX=P.X+Sign*(Active?6.75:5.6);
            Fill(PanelX-1.7,P.Y-2.8,3.4,5.6,Hue);
        }
        Disc(P.X,P.Y,Active?3.5f:2.8f,Hue);
        if(!CleanMap && P.Y>64 && P.Y<H-109) Chart.Pick.Add(I,P.X,P.Y);
    };
    if(Chart.Orbits) for(const auto& Path:Paths)
    {
        const int I=Game.collector(Path["id"].s());
        if(I>=0 && I!=Selected) Satellite(I,false);
    }
    if(Selected>=7 && Selected<int(Game.assets.size())) Satellite(Selected,true);
}

// Primary callsigns and requirement tags are already placed by DrawMap.
// Add secondary labels only in the chart space that remains available.
void ACoralHUD::ChartNames(float X,float Y,float Width,float Height)
{
    if(Chart.Hidden || Chart.Snapshot) return;
    auto& Used=Globe.Occupied;
    const auto Place=[&](FVector2D Mid,double Span,double Depth)
    {
        const FVector2D Pad(Span*.5+3.,Depth*.5+2.);
        const FBox2D Box(Mid-Pad,Mid+Pad);
        if(Box.Min.X<X+4 || Box.Max.X>X+Width-4 || Box.Min.Y<Y+4 || Box.Max.Y>Y+Height-4 ||
           Used.ContainsByPredicate([&](const FBox2D& Other) { return Other.Intersect(Box); })) return false;
        Used.Add(Box);
        return true;
    };
    if(!Chart.Labels) return;
    if(Chart.Orbits) for(const auto& Path:Chart.Data["paths"].items())
    {
        const int I=Game.collector(Path["id"].s());
        if(I<0) continue;
        const auto& A=Game.assets[I];
        const auto P=Globe.Project(A.loc.lat,A.loc.lon,A.data["alt"].n());
        if(P.X<X+9 || P.X>X+Width-9 || P.Y<Y+9 || P.Y>Y+Height-9) continue;
        const FString Text=Utf(A.id);
        const float Span=TextWidth(Text,13,2)+18.f;
        const FVector2D Offsets[]={{0,-24},{0,24},{Span*.5+13.,0},{-Span*.5-13.,0}};
        for(const auto& Offset:Offsets)
        {
            const auto Mid=P+Offset;
            if(!Place(Mid,Span,21.)) continue;
            Plate(Mid.X-Span/2,Mid.Y-10.5,Span,21,3,Ink(0x04141f,.85f));
            Fill(Mid.X-Span/2,Mid.Y-6,1.2,12,Ice);
            Label(Text,Mid.X,Mid.Y-7.5,13,Ice,2,1);
            if(Tap(Mid.X-Span/2,Mid.Y-10.5,Span,21)) SelectTrack(I);
            break;
        }
    }
    // Original world.js place names, coordinates and camera range window.
    const double Range=50.*Height/(FMath::Tan(FMath::DegreesToRadians(21.5))*Globe.Radius);
    if(Range<=9. || Range>=178.) return;
    struct FPlace { const TCHAR* Name; double Lat,Lon; bool Sea; };
    static const FPlace Locations[]={
        {TEXT("SOUTH CHINA SEA"),13.5,114.,true},{TEXT("VIETNAM"),16.5,106.4,false},
        {TEXT("PHILIPPINES"),13.1,123.2,false},{TEXT("HAINAN"),19.1,109.6,false},
        {TEXT("TAIWAN"),23.7,121.1,false},{TEXT("BORNEO"),2.1,114.8,false},
        {TEXT("MALAYSIA"),4.8,102.4,false}
    };
    for(const auto& Region:Locations)
    {
        const auto P=Globe.Project(Region.Lat,Region.Lon);
        const FString Text=Region.Name;
        const float Spacing=Region.Sea?11.f:9.f, Size=Region.Sea?13.f:11.f;
        const FVector2D Pad(Spacing*Text.Len()*.5+3.,10.);
        const FBox2D Area(P-Pad,P+Pad);
        if(Globe.ActivePath.ContainsByPredicate([&](const FBox2D& Segment){return Segment.Intersect(Area);}) ||
           !Place(P,Spacing*Text.Len(),17)) continue;
        const auto Hue=Ink(Region.Sea?0xbfdee5:0xd1e1df,Region.Sea?.64f:.55f);
        for(int I=0;I<Text.Len();++I)
        {
            if(Text[I]==' ') continue;
            const float Left=P.X+(I-.5f*(Text.Len()-1))*Spacing;
            const FString Letter=FString::Chr(Text[I]);
            Label(Letter,Left,P.Y-Size*.56f+1,Size,Ink(0x021019,.68f),5,1);
            Label(Letter,Left,P.Y-Size*.56f,Size,Hue,5,1);
        }
    }
}
// Following changes only the chart projection. The source is always the
// already-projected collector at the current watch time, including replay.
void ACoralHUD::TrackCollector()
{
    if(Chart.Following==INDEX_NONE) return;
    if(Chart.FollowSlot!=Slot || Chart.Following!=Asset || Asset<0 || Asset>=int(Game.assets.size()) ||
       Game.assets[Asset].phase==wf::Phase::Lost)
    {
        Chart.Following=INDEX_NONE;
        return;
    }
    const auto Where=Game.assets[Asset].loc;
    // Do not regenerate the full globe for a subpixel change.
    const double Shift=(Globe.Project(Where.lat,Where.lon,Game.assets[Asset].data["alt"].n())-Globe.Origin).Size();
    if(Shift<1. || (Elapsed<Chart.NextPan && Shift<36.)) return;
    Chart.NextPan=Elapsed+.125f;
    Globe.Latitude=Where.lat;
    Globe.Longitude=Where.lon;
}

#include "MapConsole.inl"
