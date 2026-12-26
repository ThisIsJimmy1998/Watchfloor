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
            Key=="task"?TEXT("Task aircraft"):Key=="report"?TEXT("Report"):Key=="exploit"?TEXT("Examine image"):
            Key=="reportAirContact"?TEXT("Report to J2"):Key=="reviewAirCase"?TEXT("Investigation"):
            Key=="threat"?TEXT("Conditions"):TEXT("Requirement");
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
void ACoralHUD::PlotLayers(float X,float Y,float Width,float Height)
{
    RefreshChart(false);
    auto OnMap=[&](FVector2D P,double R=2.) { return P.X>X+R && P.Y>Y+R && P.X<X+Width-R && P.Y<Y+Height-R; };
    auto Point=[&](wf::J Item) {return Globe.Project(Item["lat"].n(),Item["lon"].n());};
    auto Radius=[&](double Lat,double Lon,double Km,FLinearColor Hue,bool Dashed) {
        if(Km<=0 || Globe.Radius*Km/6371<2.) return;
        const double D=Km/6371,L=Lat*UE_PI/180;
        FVector2D Last;
        for(int I=0;I<=96;++I) {
            const double A=I*UE_PI/48, Phi=asin(FMath::Clamp(sin(L)*cos(D)+cos(L)*sin(D)*cos(A),-1.,1.));
            const double Delta=atan2(sin(A)*sin(D)*cos(L),cos(D)-sin(L)*sin(Phi));
            const auto P=Globe.Project(Phi*180/UE_PI,Lon+Delta*180/UE_PI);
            if(I>0 && (!Dashed || I%2) && OnMap(P) && OnMap(Last)) Stroke(P.X,P.Y,Last.X,Last.Y,Hue,1.4);
            Last=P;
        }
    };
    if(!Chart.Hidden && !Chart.Snapshot && Chart.Weather) for(auto Row:Chart.Data["weather"]["rows"].items()) {
        auto P=Point(Row);
        if(!OnMap(P,70.)) continue;
        const int Clear=FMath::RoundToInt(Row["clear"][0].n()*100.);
        Fill(P.X-65,P.Y-16,130,32,Ink(0x08121c,.94));
        Label(Row["sector"].str()+TEXT("    ")+Num(Clear)+TEXT("% clear"),P.X,P.Y-9,14,Clear<30?Coral:Clear<60?Gold:Teal,2,1);
    }
    for(auto Site:Chart.Data["sites"].items()) {
        const bool Space=Site["space"].b();
        if(Space?!Chart.Space:!Chart.Denial) continue;
        const auto P=Point(Site); const auto Hue=Space?Ink(0xdeaaef,.65):Ink(0xff8461,.72);
        Radius(Site["lat"].n(),Site["lon"].n(),Site["radius"].n(),Hue,Space || Site["until"].has());
        if(!OnMap(P,9.)) continue;
        Ring(P.X,P.Y,5,Hue,2); Stroke(P.X-7,P.Y,P.X+7,P.Y,Hue,2);
        if(!Chart.Hidden && !Chart.Snapshot && Inside(P.X-10,P.Y-10,20,20)) {
            const double Left=FMath::Clamp(P.X-130.,double(X),double(X+Width-260)), Top=P.Y<Y+65?P.Y+10:P.Y-50;
            Fill(Left,Top,260,34,Navy);
            Label(Site["name"].str(),Left+130,Top+8,15,Paper,1,1,247);
            if(Tap(P.X-10,P.Y-10,20,20)) OpenLogTab(6,Site["id"].str());
        }
    }
    for(auto Path:Chart.Data["paths"].items()) {
        int I=Game.collector(Path["id"].s());
        if(I<0) continue;
        const bool Active=I==Asset;
        const auto& A=Game.assets[I];
        if(Chart.Coverage && Active) Radius(A.loc.lat,A.loc.lon,Path["radius"].n(),Ink(0x86dfff,.75),true);
        if(!Chart.Orbits) continue;
        FVector2D Last; bool First=true;
        for(auto Sample:Path["tail"].items()) {
            const bool Past=Sample["t"].n()<Game.now;
            const auto P=Point(Sample);
            if(!First && (!Past || Chart.Trails) && OnMap(P) && OnMap(Last))
                Stroke(Last.X,Last.Y,P.X,P.Y,Ink(0x95cbf8,(Active?.86:.24)*(Past?.5:1.)),Active?1.7:1);
            First=false; Last=P;
        }
        auto P=Globe.Project(A.loc.lat,A.loc.lon);
        if(Active || !OnMap(P,9)) continue;
        Ring(P.X,P.Y,4,Ice,2); Stroke(P.X-8,P.Y,P.X+8,P.Y,Ice,1.5);
        if(!Chart.Hidden && !Chart.Snapshot && Chart.Labels && OnMap(P,50)) Label(Utf(A.id),P.X,P.Y-26,12,Ice,2,1,92);
        if(Tap(P.X-9,P.Y-9,18,18)) { Asset=I; Orbital=true; Page=Screen::Plan; }
    }
    if(Chart.Coverage && Asset>=0 && Asset<7) {
        const auto& A=Game.assets[Asset];
        if(A.data["airborne"].b()) Radius(A.loc.lat,A.loc.lon,Chart.Data["reach"][Utf(A.uid)].n(),Ice,true);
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
    const double Shift=(Globe.Project(Where.lat,Where.lon)-Globe.Origin).Size();
    if(Shift<1. || (Elapsed<Chart.NextPan && Shift<36.)) return;
    Chart.NextPan=Elapsed+.125f;
    Globe.Latitude=Where.lat;
    Globe.Longitude=Where.lon;
}

void ACoralHUD::ChartTools(float X,float Y,float Width)
{
    const float Left=X+20,Top=Y+19;
    if(Button(TEXT("Layers"),Left,Top,98,42,Chart.Expanded?2:0)) Chart.Expanded=!Chart.Expanded;
    if(Button(TEXT("Conditions    6"),Left+104,Top,146,42)) OpenLogTab(6);
    // Retain the original preset centres and match the 43 degree lens at
    // the centre of this orthographic chart. Leave the layer choices intact.
    const double Height=H-162.,Aspect=Width/Height;
    const double Focal=.5*Height/FMath::Tan(FMath::DegreesToRadians(21.5));
    const double Radius=FMath::Min(Width*1.29,Height*2.);
    const auto Preset=[&](double Lat,double Lon,double Range)
    {
        Chart.Following=INDEX_NONE;
        Chart.Expanded=false;
        Globe.Latitude=Lat; Globe.Longitude=Lon;
        MapZoom=float(FMath::Clamp(100.*Focal/(Radius*Range),.125,4.));
    };
    if(Button(TEXT("Earth"),Left+256,Top,83,42))
    {
        const double Range=382./FMath::Min(1.,Aspect);
        Preset(18.,115.,FMath::Sqrt(Range*Range-10000.));
    }
    const auto& Selected=Game.assets[Asset];
    const bool Following=Chart.Following==Asset;
    if(Button(Following?TEXT("Following"):TEXT("Follow"),Left+345,Top,94,42,Following?2:0))
    {
        if(Following || Selected.phase==wf::Phase::Lost) Chart.Following=INDEX_NONE;
        else
        {
            Chart.Following=Asset;
            Chart.FollowSlot=Slot;
            Chart.NextPan=0.f;
            Globe.Latitude=Selected.loc.lat; Globe.Longitude=Selected.loc.lon;
            MapZoom=Selected.field<0?.45f:2.5f;
        }
    }
    const bool Aircraft=Selected.field>=0;
    const FString View=Aircraft?TEXT("Surface"):TEXT("Sensor");
    if(Button(View+TEXT("   ")+Utf(Selected.id),Left+445,Top,163,42,0,15))
    {
        // The original Surface action for an aircraft opened the same live
        // sensor. Its horizon view is navigation only. Do not bypass access,
        // issue a new task or use an independent intercept poll here.
        OpenSensor(Asset);
        if(Aircraft && Page==Screen::Feed && Game.camera(Asset).canLookAhead) ChangeSight(false);
        Chart.Expanded=false;
        return;
    }
    if(!Chart.Expanded) return;
    Fill(Left,Top+47,236,434,Ink(0x08121c,.98));
    int Row=0;
    auto Toggle=[&](const TCHAR* Title,bool& State) {
        if(Button(Title,Left+10,Top+57+46*Row,216,39,State?2:0,16)) State=!State;
        ++Row;
    };
    Toggle(TEXT("Call signs"),Chart.Labels); Toggle(TEXT("Orbital paths"),Chart.Orbits);
    Toggle(TEXT("Past tracks"),Chart.Trails); Toggle(TEXT("Collector reach"),Chart.Coverage);
    Toggle(TEXT("Forecast"),Chart.Weather); Toggle(TEXT("Air defences"),Chart.Denial);
    Toggle(TEXT("Counterspace"),Chart.Space);
    if(Button(TEXT("Theatre"),Left+10,Top+379,105,39)) Preset(13.,125.,FMath::Clamp(103./Aspect,65.,320.));
    if(Button(TEXT("Orbit"),Left+121,Top+379,105,39)) Preset(15.,114.,95.);
    if(Button(TEXT("Hide    H"),Left+10,Top+425,105,39))
    {
        Chart.Hidden=true; Chart.Expanded=false;
    }
    if(Button(TEXT("Still    P"),Left+121,Top+425,105,39) && !Preview &&
        Pending<0 && !FScreenshotRequest::IsScreenshotRequested())
    {
        Chart.Snapshot=true; Chart.Expanded=false;
    }
    Tap(Left,Top+47,236,434);
}
