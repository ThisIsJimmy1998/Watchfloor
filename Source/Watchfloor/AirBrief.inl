// Same optional crew sighting as main.js in 98f2c95. Already-public events
// carry the bearing and range. Never sample a scout's simulated position.
void ACoralHUD::UpdateAirBrief()
{
    if(AirBrief.Directory!=Slot) {
        AirBrief=FAirBrief{};
        AirBrief.Directory=Slot;
    }
    if(Pending>=0 || Game.now<Game.highWater) {
        AirBrief.Sighting=wf::J();
        AirBrief.Count=-1;
        return;
    }
    const int Count=int(Game.state["eventCount"].n());
    const int Revision=int(Game.state["revision"].n());
    const auto& Last=AirBrief.Sighting;
    if(AirBrief.Count==Count && AirBrief.Revision==Revision &&
        (!Last.object() || (Game.now>=Last["t"].n() && Game.now<Last["reportBy"].n()))) return;

    // The short rolling feed is insufficient after many reports in a heavy
    // watch. Once per change, read the public log through the displayed time.
    if(Count==0) {
        AirBrief.Count=Count; AirBrief.Revision=Revision; AirBrief.Sighting=wf::J();
        return;
    }
    const auto Rows=Game.request(wf::obj({{"op","events"},{"limit",Count},{"t",Game.now}}))["events"];
    TSet<FString> Sent;
    for(const auto& Report:Game.state["airReports"].items()) Sent.Add(Report["contact"].str());
    const auto PreviousID=Last["id"].str();
    AirBrief.Sighting=wf::J();
    AirBrief.Count=Count;
    AirBrief.Revision=Revision;
    // The log is newest first. Preserve the active case until a new cue
    // arrives. On entering a feed use the first outstanding sighting.
    const auto RaisedID=Game.cue["eventKind"].s()=="air_contact"?Game.cue["contact"].str():FString();
    for(const auto& Event:Rows.items()) {
        if(Event["kind"].s()!="air_contact" || Game.now<Event["t"].n() ||
            Game.now>=Event["reportBy"].n() || AirBrief.Hidden.Contains(Event["id"].str()) ||
            Sent.Contains(Event["contact"].str())) continue;
        AirBrief.Sighting=Event;
        if(Event["contact"].str()==RaisedID || (RaisedID.IsEmpty() && Event["id"].str()==PreviousID)) break;
    }
}

void ACoralHUD::DrawAirBrief()
{
    const auto Event=AirBrief.Sighting;
    if(!Event.object() || Game.now<Game.highWater || Game.now<Event["t"].n() || Game.now>=Event["reportBy"].n()) return;
    const auto ID=Event["contact"].str();
    const int Index=Game.collector(Event["asset"].s());
    if(ID.IsEmpty() || Index<0 || Index>=int(Game.assets.size())) return;
    const int Seconds=FMath::CeilToInt(Event["reportBy"].n()-Game.now);
    const auto Accent=Seconds<=300?Gold:Teal;
    const float X=W-354,Y=177;
    Plate(X,Y,320,144,7,Ink(0x315068));
    Plate(X+1,Y+1,318,142,6,Ink(0x071522,.97f));
    Label(ID+TEXT("  ·  ")+Utf(Game.assets[Index].id)+TEXT("  ·  ")+Clock(Event["t"].n()),
        X+15,Y+13,13,Teal,2,0,252);
    Label(TEXT("Unidentified aircraft"),X+15,Y+36,20,Paper,1,0,288);
    if(Event["bearing"].has() && Event["rangeKm"].has())
        Label(FString::Printf(TEXT("%03d°  ·  ≈%d km  ·  "),int(Event["bearing"].n()),int(Event["rangeKm"].n()))+
            Event["relativeAltitude"].str(),X+15,Y+63,15,Fog,2,0,290);
    Label(FString::Printf(TEXT("%02d:%02d left"),Seconds/60,Seconds%60),X+15,Y+103,17,Accent,2,0,130);
    const bool Dismiss=Button(TEXT("×"),X+273,Y+7,39,34,0,19);
    const bool Report=Button(TEXT("Report to J2"),X+153,Y+92,151,39,1,16);
    if(!Dismiss && !Report) return;
    if(Report && !Game.action("reportAirContact",{ID,Game.now})) { Say(Utf(Game.message)); return; }
    if(Game.cue["eventKind"].s()=="air_contact" && Game.cue["contact"].str()==ID) Game.dismissCue();
    if(Dismiss) AirBrief.Hidden.Add(Event["id"].str());
    AirBrief.Sighting=wf::J();
    AirBrief.Count=-1;
    if(Report) {
        SaveGame();
        if(CanLoad) Say(ID+TEXT(" sent to J2. Investigation requested."));
    }
}
