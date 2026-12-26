#include "CoralHUD.h"
#include "Palette.h"
#include "GameFramework/PlayerController.h"
using namespace DeskInk;
void ACoralHUD::DrawIntercept(const FString& Remaining)
{
    const auto Call=Game.state["intercept"];
    if(Rate>1) Rate=1;
    ResumeRate=1;
    Clean=false;
    const float X=W/2-290,Y=H/2-124;
    Plate(X,Y,580,292,9,Ink(0x745c3c));
    Plate(X+1,Y+1,578,290,8,Panel);
    Plate(X+2,Y+19,4,46,2,Gold);
    Label(TEXT("OPFOR / J-20"),X+26,Y+22,28,Gold,1);
    Label(Utf(Game.assets[Asset].id),X+554,Y+30,17,Paper,2,2,244);
    Fill(X+26,Y+67,528,1,Rule);
    // J20.warning must be legible even when the radio is muted.
    Label(TEXT("前方无人机，你正在进入限制空域。立即转向，离开该空域！"),X+26,Y+82,18,Paper,6,0,528);
    Label(TEXT("Retask to withdraw"),X+26,Y+119,17,Fog,5);
    const bool Proceed=Button(TEXT("Proceed"),X+26,Y+168,263,52);
    const bool Retask=Button(TEXT("Retask"),X+298,Y+168,256,52,1);
    Label(TEXT("Staying on course risks loss in"),W/2+53,Y+258,17,Fog,5,2,326);
    Label(Remaining,W/2+98,Y+258,18,Gold,2,1);
    if(!Proceed && !Retask) return;
    // Identify this warning by aircraft and time. The rules own the recall
    // and the revised loss time, including across a save and reload.
    if(!Game.action("respond",{Call,Proceed?"proceed":"retask",Game.now}))
    {
        Say(Utf(Game.message));
        return;
    }
    SaveGame();
    if(Retask) OpenFeedMenu(false,true);
}

namespace
{
struct FMessageRow
{
    FString ID, Title, Detail;
    wf::J Data;
    FLinearColor Hue;
};

FString Degrees(const wf::J& Row)
{
    return FString::Printf(TEXT("%.3f° %s    %.3f° %s"),FMath::Abs(Row["lat"].n()),
        Row["lat"].n()>=0?TEXT("N"):TEXT("S"),FMath::Abs(Row["lon"].n()),Row["lon"].n()>=0?TEXT("E"):TEXT("W"));
}

FString CrewStatus(const wf::J& A)
{
    if(A["lost"].b()) return TEXT("Aircraft lost");
    if(A["damaged"].b()) return TEXT("Recovering for repair");
    if(A["crew"]["words"].has()) return A["crew"]["words"].str();
    return A["flight"]["words"].str(A["phase"].str());
}
}

void ACoralHUD::ReviewTime(double T)
{
    if(!Started || Pending>=0 || !FMath::IsFinite(T)) return;
    if(Rate>0) ResumeRate=Rate;
    Rate=0; Rewinding=false;
    const auto Last=(Pir>=0 && Pir<int(Game.pirs.size()))?Game.pirs[Pir].id:std::string();
    Game.observing=false;
    Game.review(T);
    if(Game.pirs.empty() || Game.assets.empty()) return;
    // Drop references to material from later in the watch. The selected frame
    // might no longer exist, or it might be on order and not yet delivered.
    PickShot(-1);
    Work.Sheet=Work.Fixes=Work.Prior=Work.DraftView=wf::J();
    Work.ImageID.Empty(); Work.ViewingReport.Empty(); Work.Subject.Empty();
    Work.LastFixQuery=Work.DraftTime=-1;
    Pir=FMath::Max(0,Game.target(Last));
    Asset=FMath::Clamp(Asset,0,int(Game.assets.size())-1);
    Orbital=Game.assets[Asset].field<0;
    Game.select(Pir,Asset,Page==Screen::Plan);
    Ops.Revision=-1;
    Ops.SearchAt=-1;
    Ops.Follow=true;
    Ops.Scroll=0;
}

void ACoralHUD::ReturnToLatest()
{
    if(!Started || Pending>=0 || Game.now>=Game.highWater) return;
    ReviewTime(Game.highWater);
    if(Game.now>=wf::Day) { Page=Screen::End; Rate=0; }
    else Rate=ResumeRate;
}

void ACoralHUD::DrawLog()
{
    using wf::J;
    if(Ops.Slot!=Slot)
    {
        Ops=FWatchOperations{};
        Ops.Slot=Slot;
        Ops.Brief=Game.request(wf::obj({{"op","brief"}}));
    }
    const int Count=int(Game.state["eventCount"].n()), Revision=int(Game.state["revision"].n());
    if(Count!=Ops.EventCount || Revision!=Ops.Revision)
    {
        Ops.Entries=Game.request(wf::obj({{"op","events"},{"limit",Count},{"t",Game.now}}))["events"];
        // The live feed exposes only active warnings. Read the persisted
        // decisions once per revision so completed warnings survive reload.
        if(Revision!=Ops.Revision)
            Ops.Intercepts=Game.request(wf::obj({{"op","save"},{"t",Game.now},{"high",Game.highWater}}))["save"]["intercepts"];
        Ops.EventCount=Count; Ops.Revision=Revision;
        Ops.SearchAt=-1;
    }
    const bool Replay=Game.now<Game.highWater;
    TSet<FString> Sent,Open;
    for(const J& Item:Game.state["airReports"].items()) Sent.Add(Item["contact"].str());
    for(const J& E:Ops.Entries.items()) if(E["kind"].s()=="air_contact" && E["reportBy"].n()>Game.now &&
        !Sent.Contains(E["contact"].str())) Open.Add(E["contact"].str());
    const float Left=30, Right=W-30, Top=175, Bottom=H-184;
    const float Split=FMath::Min(W*.397f,716.f);
    const int Capacity=FMath::Max(1,int((Bottom-Top-77)/60));
    const float TextX=Split+31, Room=Right-TextX-30;
    const int Wheel=int(PlayerOwner->WasInputKeyJustPressed(EKeys::MouseScrollDown))-
        int(PlayerOwner->WasInputKeyJustPressed(EKeys::MouseScrollUp));
    enum EDesk { Messages, Contacts, Crews, Orbits, Briefing, Reference, Conditions };
    const FString Tabs[]={TEXT("Watch log"),TEXT("Air contacts")+(Open.Num()?TEXT("  •  ")+Num(Open.Num()):FString()),
        TEXT("Aircraft"),TEXT("Satellites"),TEXT("Briefing"),TEXT("Reference"),TEXT("Threat")};
    const float TabW=FMath::Min(168.f,(W-401.f)/7);
    for(int I=0;I<7;++I) if(Button(Tabs[I],Left+I*TabW,103,TabW-5,46,Ops.Tab==I?2:0))
    {
        Ops.Tab=I; Ops.Top=Ops.Selected=Ops.Scroll=0;
        Ops.EventID.Empty(); Ops.Follow=true;
    }
    Label(Game.rules.epoch.Left(10)+TEXT("   /   ")+Ops.Brief["meta"]["load"].str().ToUpper()+TEXT("   /   SEED ")+Num(Game.seed),
        Right,118,14,Fog,2,2,W-7*TabW-96);
    TArray<FMessageRow> Rows;
    auto Add=[&](FString ID,FString Title,FString Detail,J Data,FLinearColor Hue)
    {
        Rows.Add(FMessageRow{MoveTemp(ID),MoveTemp(Title),MoveTemp(Detail),MoveTemp(Data),Hue});
    };
    const J Meta=Ops.Brief["meta"];
    const auto Events=Ops.Entries.items();
    FString Heading;
    if(Ops.Tab==Messages)
    {
        Heading=TEXT("WATCH LOG");
        for(const J& E:Events)
        {
            const FLinearColor Hue=E["severity"].s()=="critical"?Coral:E["severity"].s()=="major"?Gold:E["side"].s()=="blue"?Ice:Teal;
            FString Detail=Clock(E["t"].n())+TEXT("    ")+E["side"].str().ToUpper();
            if(E["kind"].s()=="intercept") for(const J& Response:Ops.Intercepts.items())
            {
                if(Response["asset"].s()!=E["asset"].s() || Response["t"].n()!=E["t"].n() ||
                   !Response["responded"].has() || Response["responded"].n()>Game.now) continue;
                const auto Decision=Response["choice"].s();
                if(Decision=="proceed" || Decision=="retask")
                    Detail+=TEXT("    /    ")+Clock(Response["responded"].n())+(Decision=="proceed"?TEXT("  Proceed"):TEXT("  Retask"));
                break;
            }
            Add(E["id"].str(),E["title"].str(),Detail,E,Hue);
        }
    }
    else if(Ops.Tab==Contacts)
    {
        Heading=TEXT("AIR CONTACTS   /   J2");
        TSet<FString> Seen;
        for(bool Active:{true,false}) for(const J& E:Events)
        {
            const FString ID=E["contact"].str();
            if(ID.IsEmpty() || !E["kind"].str().StartsWith(TEXT("air_")) || Seen.Contains(ID) || Open.Contains(ID)!=Active ||
                (!Active && !Sent.Contains(ID))) continue;
            Seen.Add(ID);
            Add(ID,E["title"].str(),ID+TEXT("    ")+(Active?TEXT("DUE ")+Clock(E["reportBy"].n()):Clock(E["t"].n())),E,Active?Gold:Teal);
        }
    }
    else if(Ops.Tab==Crews)
    {
        Heading=TEXT("AIRCRAFT STATUS");
        for(const J& A:Game.state["aircraft"].items())
            Add(A["id"].str(),A["name"].str()+TEXT("    ")+A["type"].str(),CrewStatus(A),A,A["lost"].b()?Coral:A["airborne"].b()?Teal:Fog);
    }
    else if(Ops.Tab==Orbits)
    {
        Heading=TEXT("SATELLITES");
        for(const J& A:Game.state["satellites"].items())
            Add(A["id"].str(),A["name"].str(),A["mode"].str()+TEXT("    /    ")+(A["national"].b()?TEXT("National"):TEXT("Commercial"))+
                (A["down"].b()?TEXT("    /    Unavailable"):TEXT("")),A,A["down"].b()?Gold:Ice);
    }
    else if(Ops.Tab==Briefing)
    {
        Heading=Ops.Brief["briefing"]["title"].str();
        for(const J& E:Ops.Brief["briefing"]["speakers"].items())
            Add(E["label"].str(),E["still"].str(),E["label"].str(),E,Teal);
        for(const J& E:Events) if(E["kind"].s()=="metoc") Add(E["id"].str(),E["title"].str(),Clock(E["t"].n()),E,Ice);
    }
    else if(Ops.Tab==Conditions)
    {
        RefreshChart(true);
        Heading=TEXT("THREAT AND CONDITIONS");
        const auto ChartState=Chart.Data;
        Add(TEXT("weather"),TEXT("Cloud-free line of sight"),TEXT("METOC    /    ")+Hm(3600*ChartState["hour"].n()),ChartState,Ice);
        for(const auto& P:ChartState["risks"].items())
            Add(P["id"].str(),P["name"].str(),P["id"].str()+TEXT("    /    Six-hour risk"),P,Gold);
        for(const auto& A:Game.state["satellites"].items()) if(A["down"].b())
            Add(A["id"].str(),A["name"].str(),TEXT("Unavailable"),A,Coral);
        for(const auto& D:ChartState["sites"].items()) {
            auto Group=D["space"].b()?TEXT("Counter-space"):D["kind"].s()=="contact"?TEXT("Sighting"):TEXT("Airspace");
            Add(D["id"].str(),D["name"].str(),FString(Group)+TEXT("    /    ")+D["sector"].str(D["kind"].str()),D,D["alert"].b()?Coral:Gold);
        }
        for(const auto& C:Game.state["channels"].items())
            Add(C["id"].str(),C["name"].str(),C["up"].b()?TEXT("Channel up"):TEXT("Channel down"),C,C["up"].b()?Teal:Coral);
    }
    else
    {
        Heading=TEXT("WATCH REFERENCE");
        Add(TEXT("exercise"),TEXT("Exercise parameters"),Meta["classification"].str(),Meta,Teal);
        Add(TEXT("sensors"),TEXT("Sensors and resolution"),TEXT("Identification and reporting"),Meta,Teal);
        Add(TEXT("catalog"),TEXT("Orbital data"),TEXT("CelesTrak    /    SGP4"),Meta,Teal);
        for(const J& C:Game.state["channels"].items()) Add(C["id"].str(),C["name"].str(),C["up"].b()?TEXT("Available"):TEXT("Unavailable"),C,C["up"].b()?Teal:Gold);
        for(auto Key:{"BASA","BAUTISTA","ANDERSEN"}) {
            const auto Base=Ops.Brief["bases"][Key];
            Add(UTF8_TO_TCHAR(Key),Base["name"].str(),TEXT("Airfield"),Base,Ice);
        }
        for(auto Key:{"A","B","C","D"}) {
            const auto Area=Ops.Brief["sectors"][Key];
            Add(UTF8_TO_TCHAR(Key),Area["name"].str(),TEXT("Sector ")+Area["id"].str(),Area,Ice);
        }
    }
    Plate(Left,Top,Split-Left-12,Bottom-Top,7,Panel);
    Plate(Split,Top,Right-Split,Bottom-Top,7,Panel);
    Plate(Left,Top,Split-Left-12,42,7,Raised);
    Fill(Left,Top+34,Split-Left-12,8,Raised);
    Fill(Left,Top+42,Split-Left-12,1,Rule);
    Label(Heading,Left+16,Top+13,14,Teal,2,0,Split-Left-168);
    const int MaxTop=FMath::Max(0,Rows.Num()-Capacity);
    if(Ops.Follow) Ops.Top=Ops.Selected=0;
    else if(!Ops.EventID.IsEmpty()) {
        const int Located=Rows.IndexOfByPredicate([&](const FMessageRow& R){return R.ID==Ops.EventID;});
        if(Located>=0 && Located!=Ops.Selected) { Ops.Top+=Located-Ops.Selected; Ops.Selected=Located; }
    }
    if(Wheel && Inside(Left,Top,Split-Left,Bottom-Top)) { Ops.Top+=Wheel*3; Ops.Follow=false; }
    if(MaxTop>0)
    {
        if(Button(TEXT("First"),Split-164,Top+5,57,32,3,14)) { Ops.Top=Ops.Selected=Ops.Scroll=0; Ops.Follow=true; }
        if(Button(TEXT("<"),Split-102,Top+5,38,32,0)) { Ops.Top-=Capacity; Ops.Follow=false; }
        if(Button(TEXT(">"),Split-60,Top+5,38,32,0)) { Ops.Top+=Capacity; Ops.Follow=false; }
    }
    Ops.Top=FMath::Clamp(Ops.Top,0,MaxTop);
    Ops.Selected=FMath::Clamp(Ops.Selected,0,FMath::Max(Rows.Num()-1,0));
    for(int I=Ops.Top;I<Rows.Num() && I<Ops.Top+Capacity;++I)
    {
        const auto& Row=Rows[I];
        const float Y=Top+43+(I-Ops.Top)*60, Span=Split-Left-16;
        const bool Active=I==Ops.Selected;
        if(Active || Inside(Left,Y,Span,58)) Plate(Left+3,Y+1,Span-2,58,5,Active?Ink(0x16373e):Raised);
        else if(I!=Ops.Selected+1 && I!=Ops.Top) Fill(Left+16,Y,Span-28,1,Ink(0x203744));
        if(Active) Plate(Left+3,Y+8,3,44,1.5f,Row.Hue);
        Label(Row.Title,Left+16,Y+6,17,Paper,Active?1:5,0,Span-34);
        Label(Row.Detail,Left+16,Y+32,14,Row.Hue,2,0,Span-34);
        if(Tap(Left,Y,Span,58))
        {
            Ops.Selected=I; Ops.EventID=Row.ID; Ops.Scroll=0;
            Ops.Follow=false;
        }
    }
    if(!Rows.IsEmpty())
        Label(Num(Ops.Top+1)+TEXT(" – ")+Num(FMath::Min(Ops.Top+Capacity,Rows.Num()))+TEXT("   /   ")+Num(Rows.Num()),
            Left+17,Bottom-27,14,Fog,2);
    const float Controls=Bottom-72;
    if(Rows.IsEmpty())
    {
        Label(Ops.Tab==Contacts?TEXT("No open or reported contacts"):TEXT("No entries yet"),TextX,Top+40,28,Paper,1);
        if(Ops.Tab==Contacts) Label(TEXT("Crew sightings can be sent to J2 until the report window closes."),TextX,Top+97,18,Fog,0,0,Room);
    }
    else
    {
        const FMessageRow Row=Rows[Ops.Selected];
        const J Data=Row.Data;
        Plate(TextX,Top+27,3,18,1.5f,Row.Hue);
        Label(Row.Detail,TextX+13,Top+26,15,Row.Hue,2,0,Room-13);
        Label(Row.Title,TextX,Top+58,28,Paper,1,0,Room);
        Fill(TextX,Top+111,Room,1,Rule);
        FString Body;
        auto Paragraph=[&](const FString& Value) {
            if(Value.IsEmpty()) return;
            if(!Body.IsEmpty()) Body+=TEXT("\n\n");
            Body+=Value;
        };
        auto Act=[&](const FString& Title,int At,bool Main=false) {
            const float Step=FMath::Min(210.f,Room/3);
            return Button(Title,TextX+At*Step,Controls,Step-8,46,Main?1:0,16);
        };
        if(Ops.Tab==Messages || Ops.Tab==Contacts)
        {
            const FString ID=Data["contact"].str();
            if(Ops.Tab==Contacts)
            {
                for(const auto& E:Events) if(E["contact"].str()==ID) {
                    Paragraph(Clock(E["t"].n())+TEXT("     ")+E["title"].str()+TEXT("\n")+E["text"].str());
                }
            }
            else Paragraph(Data["text"].str());
            const int Aircraft=Game.collector(Data["asset"].s()), Target=Game.target(Data["pir"].s());
            if(Open.Contains(ID)) {
                Paragraph(TEXT("Report by ")+Clock(Data["reportBy"].n())+TEXT(". Reporting a sighting requests a J2 investigation."));
                if(!Replay && Act(TEXT("Report to J2"),0,true)) {
                    const bool OK=Game.action("reportAirContact",{ID,Game.now});
                    Notify();
                    if(OK) Say(ID+TEXT(" sent to J2. Investigation requested."));
                    return;
                }
            }
            else if(Target>=0 && Act(TEXT("View PIR"),0,true)) { Pir=Target; Page=Screen::Desk; }
            else if(Target<0 && Aircraft>=0 && Act(TEXT("Tasking & Sensors"),0,true)) {
                Asset=Aircraft; Orbital=Game.assets[Asset].field<0;
                if(Game.assets[Asset].pir>=0) Pir=Game.assets[Asset].pir;
                Page=Screen::Plan;
            }
            if(Act(TEXT("Replay from here"),1)) { ReviewTime(Data["t"].n()); return; }
        }
        else if(Ops.Tab==Crews)
        {
            const auto ID=Data["id"].s();
            const auto Status=Data["crew"]["state"].s();
            const auto A=Game.collector(ID);
            Paragraph(Data["flight"]["words"].str());
            Paragraph(Degrees(Data)+FString::Printf(TEXT("     /     %.1f km altitude"),Data["alt"].n()));
            if(!Data["lost"].b()) Paragraph(FString::Printf(TEXT("Fuel remaining   %.1f h     /     %.1f h endurance"),
                Data["fuel"].n()/3600.,Data["endurance"].n()/3600.));
            if(Data["pir"].has()) Paragraph(Data["pir"].str()+TEXT("    /    ")+Data["profile"].str().ToUpper()+
                (Data["eta"].n()>Game.now?TEXT("     ETA ")+Clock(Data["eta"].n()):FString()));
            if(!Status.empty() && Data["phase"].s()=="station")
            {
                if(Ops.LastAircraft!=Row.ID || Ops.SearchAt<0 || FMath::Abs(Ops.SearchAt-Game.now)>=1.)
                {
                    Ops.LastAircraft=Row.ID;
                    Ops.Search=Game.request(wf::obj({{"op","search"},{"asset",ID},{"t",Game.now}}));
                    Ops.SearchAt=Game.now;
                }
                const auto Pattern=Ops.Search["search"];
                if(Pattern["active"].b()) Paragraph(Pattern["kind"].str().ToUpper()+TEXT("    /    ")+Pattern["mode"].str()+
                    FString::Printf(TEXT("    /    %.1f km sweep    /    %d waypoints reached"),Pattern["sweepKm"].n(),Pattern["reached"].count()));
                if(!Replay)
                {
                    const bool Searching=Status=="search" || Status=="look" || Status=="examine" || Status=="waiting";
                    const char* Command=nullptr;
                    if(Status=="holding") {
                        if(Act(TEXT("Not the subject"),0,true)) Command="reject";
                    } else {
                        if(Act(Searching?TEXT("Stop search"):TEXT("Search"),0,true)) Command=Searching?"hold":"search";
                        if((Searching || Status=="held") && Act(TEXT("To the datum"),1)) Command="datum";
                    }
                    if(Command) { Game.action("crew",{ID,Command,Game.now}); Notify(); return; }
                }
            }
            if(A>=0 && Act(TEXT("Tasking & Sensors"),2)) {
                Asset=A; Orbital=false; Standoff=Game.assets[A].standoff;
                if(Game.assets[A].pir>=0) Pir=Game.assets[A].pir;
                Page=Screen::Plan;
            }
        }
        else if(Ops.Tab==Orbits)
        {
            Paragraph(TEXT("NORAD   ")+Num(int(Data["catnr"].n()))+TEXT("    /    ")+Degrees(Data)+
                FString::Printf(TEXT("    /    %.1f km altitude"),Data["alt"].n()));
            if(Data["down"].b()) Paragraph(Data["why"].str());
            const int A=Game.collector(Data["id"].s());
            const auto& Q=Game.pirs[Pir];
            Paragraph(Utf(Q.id)+TEXT("     ")+Utf(Q.title)+TEXT("\nLTIOV ")+Clock(Q.deadline));
            FString Access;
            for(const auto& Pass:Game.passes) if(Pass.pir==Pir && Pass.asset==A && Pass.end>Game.now)
            {
                Access+=Clock(Pass.start)+TEXT("  –  ")+Clock(Pass.end)+TEXT("      Peak ")+Clock(Pass.peak)+
                    FString::Printf(TEXT("   %.1f°"),Pass.elevation)+(Pass.start>=Q.deadline?TEXT("    After deadline"):TEXT(""))+TEXT("\n");
            }
            Paragraph(Access.IsEmpty()?TEXT("No further access this watch."):Access.TrimEnd());
            Paragraph(Meta["orbit_source"].str());
            if(A>=0 && Act(TEXT("Tasking & Sensors"),0,true)) { Asset=A; Orbital=true; Page=Screen::Plan; }
            if(Act(TEXT("Change PIR"),1)) Page=Screen::Desk;
        }
        else if(Ops.Tab==Briefing)
        {
            if(Data["line"].has()) {
                Paragraph(Data["name"].str()+TEXT("     /     ")+Data["role"].str());
                Paragraph(Data["line"].str());
            }
            else Paragraph(Data["text"].str());
            if(Act(TEXT("PIRs"),0,true)) Page=Screen::Desk;
            if(Ops.Selected+1<Rows.Num() && Act(TEXT("Next briefing"),1)) {
                Ops.EventID=Rows[++Ops.Selected].ID; Ops.Scroll=0; Ops.Follow=false;
                Ops.Top=FMath::Max(0,Ops.Selected-Capacity+1);
            }
        }
        else if(Ops.Tab==Conditions && Row.ID==TEXT("weather")) {
            const auto Wx=Data["weather"];
            Paragraph(Wx["pattern"].str()+TEXT(".  Winds aloft ")+Wx["wind"].str());
            FString Table=TEXT("METOC forecast at nadir");
            for(const auto Hour:Wx["hours"].items()) Table+=TEXT("       ")+Hm(Hour.n()*3600.);
            for(const auto Sector:Wx["rows"].items()) {
                Table+=TEXT("\n")+Sector["name"].str();
                for(const auto Value:Sector["clear"].items()) Table+=FString::Printf(TEXT("       %.0f%%"),100*Value.n());
                if(Sector["severe"].b()) Table+=TEXT("     Severe convection");
            }
            Paragraph(Table);
            if(Data["next"].has()) Paragraph(TEXT("Next forecast    ")+Hm(Data["next"].n()*3600));
            if(Act(TEXT("Show on map"),0,true)) { Chart.Weather=true; Page=Screen::Desk; }
        }
        else if(Ops.Tab==Conditions && Data["levels"].count()) {
            Paragraph(TEXT("Engagement risk for a six-hour orbit starting now"));
            for(const auto Level:Data["levels"].items()) Paragraph(Level["name"].str()+TEXT("     ")+Level["profile"].str()+
                (Level["p"].has()?FString::Printf(TEXT("      %.1f%%"),Level["p"].n()*100.):TEXT("     Unavailable")));
            const int Target=Game.target(Data["id"].s());
            if(Target>=0 && Act(TEXT("Tasking & Sensors"),0,true)) {Pir=Target; Page=Screen::Plan;}
        }
        else if(Ops.Tab==Conditions && Data["down"].b()) {
            Paragraph(Data["why"].str());
            if(Data["until"].has()) Paragraph(TEXT("Expected restoration    ")+Clock(Data["until"].n()));
        }
        else if(Ops.Tab==Conditions && Data["kind"].has() && !Data["up"].has()) {
            Paragraph(Data["text"].str());
            if(Data["radius"].has()) Paragraph(FString::Printf(TEXT("Exercise radius    %.0f km"),Data["radius"].n()));
            if(Data["risk"].has()) Paragraph(FString::Printf(TEXT("Base risk per pass    %.0f%%"),Data["risk"].n()*100));
            if(Data["until"].has()) Paragraph(TEXT("Until    ")+Clock(Data["until"].n()));
            if((Data["kind"].s()=="asat_laser" || (Data["kind"].s()=="sam" && Data["name"].str().Contains(TEXT("HQ-9"))))
                && Act(TEXT("View the site"),1)) { OpenExhibit(Data); return; }
            if(Act(TEXT("Show on map"),0,true)) {
                if(Data["space"].b()) Chart.Space=true; else Chart.Denial=true;
                Globe.Latitude=Data["lat"].n(); Globe.Longitude=Data["lon"].n(); MapZoom=2; Page=Screen::Desk;
            }
        }
        else if(Row.ID==TEXT("exercise")) {
            Paragraph(Meta["source"].str());
            for(auto A:Meta["assumptions"].items()) Paragraph(A.str());
        }
        else if(Row.ID==TEXT("sensors")) {
            const auto Rules=Meta["rules"];
            Paragraph(FString::Printf(TEXT("Minimum satellite elevation     EO %.0f°    /    SAR %.0f°\nMinimum sun elevation for EO     %.0f°"),
                Rules["satellite_min_elevation"]["EO"].n(),Rules["satellite_min_elevation"]["SAR"].n(),Rules["eo_min_sun_degrees"].n()));
            for(auto Key:{"low","medium","high","very_high"}) Paragraph(Meta["res_tiers"][Key].str());
            Paragraph(FString::Printf(TEXT("Commercial imagery normally arrives after %.0f hours. Surge delivery takes %.0f hours."),
                Meta["commercial_latency_hours"].n(),Meta["surge_latency_hours"].n()));
            Paragraph(FString::Printf(TEXT("%d of %d LTIOV extensions remain. Request one in the final %.0f hours for %.0f additional hours, up to the end of the watch."),
                Game.extensions,int(Meta["escalations"].n()),Meta["extension_window_hours"].n(),Meta["extension_hours"].n()));
        }
        else if(Row.ID==TEXT("catalog")) {
            Paragraph(Meta["orbit_source"].str());
            Paragraph(TEXT("Start    ")+Game.rules.epoch+TEXT("\n")+Meta["orbit_epoch_policy"].str());
            Paragraph(FString::Printf(TEXT("%d spacecraft    /    %.0f s between samples    /    Skyfield %s"),
                Game.state["satellites"].count(),Meta["orbit_sample_seconds"].n(),*Meta["propagator_version"].str()));
            for(const auto& Item:Meta["orbit_exclusions"].items()) Paragraph(Item["id"].str()+TEXT("    ")+Item["reason"].str());
            Paragraph(TEXT("Orbit fingerprint\n")+Meta["orbit_fingerprint"].str());
        }
        else {
            if(Data["lat"].has()) Paragraph(Degrees(Data));
            Paragraph(Data["desc"].str());
            Paragraph(Data["threat"].str());
            Paragraph(Data["willingness_note"].str());
            if(Data["up"].has()) {
                Paragraph(Data["bearer"].str());
                Paragraph(TEXT("Delivery    ")+(Data["up"].b()?Num(int(Data["delay"].n()/60))+TEXT(" min"):Data["cause"].str()));
                if(Data["until"].has()) Paragraph(TEXT("Expected restoration    ")+Clock(Data["until"].n()));
            }
        }
        // SheetText wraps and scrolls in a bounded area, preserving the closing
        // controls even for long White Cell messages or multiple contact replies.
        SheetText(Body,TextX,Top+131,Room,Controls-Top-151,Ops.Scroll);
    }
    const float Y=H-161;
    const float Start=Left+287,End=Right-248,Length=End-Start;
    Label(Replay?TEXT("REPLAY"):TEXT("WATCH HISTORY"),Left,Y+3,14,Replay?Gold:Teal,2);
    Label(Clock(Game.now),Left,Y+26,17,Paper,2);
    if(Button(TEXT("- 1 m"),Left+142,Y+2,61,43)) ReviewTime(Game.now-60.);
    if(Button(TEXT("+ 1 m"),Left+208,Y+2,61,43)) ReviewTime(Game.now+60.);
    const double Progress=Game.highWater>0?Game.now/Game.highWater:1.;
    Fill(Start,Y+13,Length,4,Rule); Fill(Start,Y+13,Length*Progress,4,Replay?Gold:Teal);
    if(Game.highWater>0) for(const auto& Event:Events)
        Fill(Start+Length*Event["t"].n()/Game.highWater,Y+8,1,14,Fog);
    Disc(Start+Length*Progress,Y+15,8,Navy);
    Disc(Start+Length*Progress,Y+15,6,Replay?Gold:Teal);
    Label(TEXT("0000Z"),Start,Y+32,13,Fog,2);
    Label(TEXT("Choose a point to replay the watch"),Start+Length*.5,Y+32,14,Fog,0,1,Length-154);
    Label(Clock(Game.highWater),End,Y+32,13,Fog,2,2);
    if(Tap(Start,Y,Length,32)) ReviewTime((MX-Start)*Game.highWater/Length);
    if(Button(TEXT("Return to latest time"),Right-220,Y+2,220,43,Replay?1:0)) ReturnToLatest();
}
