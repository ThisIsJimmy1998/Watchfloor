#include "FeedAssignments.h"

// Both menus stay on the current live lens. Selecting a requirement here
// only previews an option, independently of the operator's current cue.
void ACoralHUD::OpenFeedMenu(bool Speed,bool Withdrawing)
{
    if(Page!=Screen::Feed || Pending>=0 || Clean || CollectorCursor!=INDEX_NONE ||
       Asset<0 || Asset>=int(Game.assets.size()) || !Work.LiveFixID.IsEmpty()) return;
    const auto& A=Game.assets[Asset];
    if(!Speed && (Game.now<Game.highWater || A.field<0 || A.phase==wf::Phase::Lost)) return;
    FeedMenu=FFeedMenu{};
    FeedMenu.Panel=Speed?FFeedMenu::EPanel::Speed:FFeedMenu::EPanel::Orders;
    FeedMenu.Speed=Rate?Rate:ResumeRate;
    FeedMenu.Aircraft=Asset;
    FeedMenu.Withdrawing=Withdrawing;
    if(Game.open(Pir)) FeedMenu.Target=Game.pirs[Pir].id;
    else FeedMenu.Target=A.data["assignment"]["pir"].s();
    Dragging=false;
}

void ACoralHUD::ApplyFeedSpeed(int Index)
{
    if(Index>=1 && Index<=5) {
        ResumeRate=Index;
        if(Rate) Rate=Index;
    }
    FeedMenu=FFeedMenu{};
}

void ACoralHUD::FeedMenuInput()
{
    auto Pressed=[&](const FKey& Key){ return PlayerOwner->WasInputKeyJustPressed(Key); };
    if(Pressed(EKeys::Escape) || FeedMenu.Aircraft!=Asset || Pending>=0)
    {
        Click=false;
        FeedMenu=FFeedMenu{};
        return;
    }
    if(FeedMenu.Panel==FFeedMenu::EPanel::Speed)
    {
        if(Pressed(EKeys::Right)||Pressed(EKeys::Up)) FeedMenu.Speed=FMath::Min(5,FeedMenu.Speed+1);
        if(Pressed(EKeys::Left)||Pressed(EKeys::Down)) FeedMenu.Speed=FMath::Max(1,FeedMenu.Speed-1);
        if(Pressed(EKeys::Enter)) { Click=false; ApplyFeedSpeed(FeedMenu.Speed); }
    }
}

void ACoralHUD::DrawFeedMenu()
{
    auto Close=[&](){ Click=false; FeedMenu=FFeedMenu{}; };
    const auto A=Game.assets[Asset];
    if(FeedMenu.Aircraft!=Asset) { Close(); return; }
    if(FeedMenu.Panel==FFeedMenu::EPanel::Speed)
    {
        const float X=W-509,Y=98;
        Plate(X,Y,466,116,8,Rule);
        Plate(X+1,Y+1,464,114,7,Panel);
        Label(TEXT("Game speed"),X+16,Y+14,19,Paper,1);
        Label(Rate?TEXT("Arrows and Enter"):TEXT("Paused until you press Play"),X+450,Y+17,15,Teal,0,2);
        for(int I=1;I<=5;++I)
            if(Button(Num(Rates[I])+TEXT("×"),X+16+(I-1)*88,Y+52,82,45,FeedMenu.Speed==I?2:0,17))
            { ApplyFeedSpeed(I); return; }
        if(Click && !Inside(X,Y,466,116)) Close();
        return;
    }
    if(Game.now<Game.highWater || A.field<0 || A.phase==wf::Phase::Lost) { Close(); return; }
    const WatchAssignments::FBoard List(Game);
    const WatchAssignments::FLayout Layout(W,H,int(List.Rows.size()));
    const float X=Layout.X,Y=Layout.Y,L=X+18,R=X+Layout.Width-18,Span=R-L;
    const auto Assignment=A.data["assignment"];
    const bool Queued=A.data["phase"].s()=="queued";
    const bool Flying=A.data["airborne"].b() && !A.data["damaged"].b() && A.data["phase"].s()!="rtb";
    const bool Reassign=Assignment.object() || A.data["airborne"].b();
    const bool PendingRecall=Assignment["stage"].s()=="recall";
    const std::string Recall=PendingRecall?"":Queued?"cancel":Flying?"return":"";

    // A newly injected row, route change or runway release can move or
    // replace the action under the mouse. Only accept an unchanged hit.
    const auto PriorButtons=MoveTemp(FeedMenu.OrderButtons);
    auto Command=[&](const FString& ID,const FString& Title,float Left,float Top,float Width,int Style)
    {
        FeedMenu.OrderButtons.Add(ID,FVector4f(Left,Top,Width,36));
        if(!Button(Title,Left,Top,Width,36,Style,15)) return false;
        const auto* PriorRect=PriorButtons.Find(ID);
        if(PriorRect && Inside(PriorRect->X,PriorRect->Y,PriorRect->Z,PriorRect->W)) return true;
        Say(TEXT("Tasking changed. Check the current order before confirming."));
        return false;
    };

    Plate(X-3,Y-2,Layout.Width+6,Layout.Height+7,11,Ink(0x010d16,.25f));
    Plate(X,Y,Layout.Width,Layout.Height,9,Ink(0x527383));
    Plate(X+1,Y+1,Layout.Width-2,Layout.Height-2,8,Navy);
    Label(TEXT("Tasking"),L,Y+13,24,Paper,1);
    Fill(L+103,Y+18,1,21,Rule);
    Label(Num(List.OpenRequirements)+TEXT(" / ")+Num(List.Requirements)+TEXT(" PIRs open"),
        L+119,Y+20,15,Teal,5);
    Label(Clock(Game.now),R-123,Y+19,16,Ice,2,2);
    if(Button(TEXT("Close   Esc"),R-106,Y+10,106,36,0,15) ||
       (Click && !Inside(X,Y,Layout.Width,Layout.Height))) { Close(); return; }

    Fill(X+1,Y+56,Layout.Width-2,45,Panel);
    MapIcons(L+12,Y+78,6,Ice,.98f);
    Label(Utf(A.id),L+34,Y+66,18,Paper,1,0,112);
    FString Status=Assignment["detail"].str(Utf(A.label));
    if(FeedMenu.Withdrawing) Status=TEXT("Withdrawing. Retask or continue home.");
    else if(Assignment["pir"].has()) Status=Assignment["pir"].str()+TEXT("  ·  ")+Status;
    Label(Status,L+153,Y+69,15,FeedMenu.Withdrawing?Gold:Ice,5,0,Span-160-(Recall.empty()?0:148));
    if(!Recall.empty() && Command(Utf(Recall),Queued?TEXT("Cancel launch"):TEXT("Return to base"),R-139,Y+60,139,0)) {
        if(Game.recall(Asset)) Close();
        Notify();
        return;
    }
    FeedMenu.Recall=Recall;

    const float Target=L+55,Due=L+Span*.48f,Air=L+Span*.61f,Sat=L+Span*.823f;
    const float TitleCap=Due-Target-10,AirCap=Sat-Air-10,SatCap=R-Sat-4;
    const float Heading=Y+109;
    Label(TEXT("PRI"),L+23,Heading,12,Fog,2,1);
    Label(TEXT("PIR  /  TARGET"),Target,Heading,12,Fog,2);
    Label(TEXT("LTIOV"),Due,Heading,12,Fog,2);
    Label(TEXT("AIRCRAFT"),Air,Heading,12,Fog,2);
    Label(TEXT("SAT IMAGERY"),Sat,Heading,12,Fog,2);
    Fill(L,Layout.Rows-1,Span,1,Rule);
    int Selected=List.Find(Game.target(FeedMenu.Target));
    if(Selected<0 || Selected>=List.OpenTargets) {
        Selected=List.OpenTargets?0:INDEX_NONE;
        Click=false;
        FeedMenu.At=-1;
    }
    if(List.OpenTargets) {
        const int Step=int(PlayerOwner->WasInputKeyJustPressed(EKeys::Down))-int(PlayerOwner->WasInputKeyJustPressed(EKeys::Up));
        if(Step) { Selected=(Selected+List.OpenTargets+Step)%List.OpenTargets; Click=false; }
        for(int I=0;I<List.OpenTargets;++I)
            if(Tap(L,Layout.Rows+I*Layout.Stride,Span,Layout.Stride)) Selected=I;
    }
    auto Subject=[](const wf::Pir& P)->FString {
        if(P.key=="AMPHIB") return TEXT("Amphibious ships");
        if(P.key=="SORTIE") return P.parent.empty()?TEXT("Harbour"):TEXT("Vessels at sea");
        if(P.key=="SUBS") return TEXT("Submarines");
        if(P.key=="RADARS") return TEXT("Air-search radar");
        if(P.key=="FIGHTERS") return TEXT("Fighters");
        if(P.key=="COMBATANTS") return TEXT("Surface transit");
        if(P.key=="BARRIER") return P.parent.empty()?TEXT("Barrier site"):TEXT("Reported line");
        if(P.key=="MILITIA") return TEXT("Maritime militia");
        if(P.key=="SAG") return TEXT("Surface group");
        if(P.key=="DREDGE") return TEXT("Land reclamation");
        return Utf(P.title);
    };
    for(int I=0;I<int(List.Rows.size());++I)
    {
        const auto& Row=List.Rows[I];
        const auto& P=Game.pirs[Row.Target];
        const bool Active=I==Selected,Open=I<List.OpenTargets;
        const float Center=Layout.Center(I),Top=Layout.Rows+I*Layout.Stride;
        const bool Hover=Open && Inside(L,Top,Span,Layout.Stride);
        const auto Main=Open?Paper:Fog,Minor=Open?Fog:Ink(0x7993a3);
        if(Active || Hover || I%2)
            Fill(L,Top,Span,Layout.Stride-1,Active?Ink(0x123e42):Hover?Raised:Ink(0x0a1824));
        if(Active) Fill(L,Top,3,Layout.Stride-1,Teal);
        Fill(L,Top+Layout.Stride-1,Span,1,Active?Ink(0x2b6866):Ink(0x1e3340));
        const auto Rank=Open?(P.priority==1?Gold:Ice):Minor;
        if(P.parent.empty()) {
            Plate(L+8,Center-12,30,24,4,!Open?Panel:P.priority==1?Ink(0x3b3026):Ink(0x143146));
            Label(TEXT("P")+Num(P.priority),L+23,Center-8,14,Rank,2,1);
        } else {
            // Both addresses belong to the same PIR. Keep the lower
            // one directly selectable without counting it a second time.
            Fill(L+22,Top,1,Layout.Stride*.5f,Rank);
            Fill(L+22,Center,14,1,Rank);
        }
        Label(Utf(P.id),Target,Center-18,15,Active?Teal:Main,1);
        Label(Subject(P),Target+60,Center-18,15,Main,5,0,TitleCap-60);
        Label(Utf(P.title),Target,Center+1,13,Minor,0,0,TitleCap);
        Label(Hm(P.deadline),Due,Center-17,14,Open && P.deadline-Game.now<=3600?Gold:Main,2);
        const FString State=!Open?TEXT("Closed"):P.state=="open"?
            (P.extended?TEXT("Extended"):TEXT("Open")):Utf(P.state);
        Label(State,Due,Center+2,12,P.complete?Teal:Minor,0,0,Air-Due-9);

        const int Assigned=int(Row.Aircraft.size());
        if(Assigned) {
            const auto& First=Game.assets[Row.Aircraft[0]];
            const auto Stage=First.data["assignment"]["stage"].s();
            FString Detail=Stage=="pending"?TEXT("Accepted"):Stage=="queued"?TEXT("Queued"):
                Stage=="station"?TEXT("On station"):Stage=="hold"?TEXT("Holding"):TEXT("En route");
            if((Stage=="transit" || Stage=="queued") && First.eta>Game.now) Detail+=TEXT("  ")+Hm(First.eta);
            if(Assigned>1) Detail=Utf(Game.assets[Row.Aircraft[1]].id);
            if(Assigned>2) Detail+=TEXT("   +")+Num(Assigned-2);
            Label(Utf(First.id),Air,Center-18,15,Open?Teal:Minor,5,0,AirCap);
            Label(Detail,Air,Center+1,Assigned>1?14:13,Assigned>1 && Open?Teal:Minor,0,0,AirCap);
        } else Label(Open?TEXT("Unassigned"):TEXT("—"),Air,Center-9,14,Open&&!P.complete&&Row.Next<0?Gold:Minor,5);

        const int Image=Row.Next>=0?Row.Next:Row.Last;
        if(Image>=0) {
            const auto& Exposure=Game.shots[Image];
            const double Arrival=Exposure.data["availableAt"].n();
            const FString Delivery=Row.Pending?Num(Row.Pending)+TEXT(" due ")+(Arrival>wf::Day?FString(TEXT("D2")):Hm(Arrival)):
                Num(Row.Held)+TEXT(" delivered");
            Label(Utf(Game.assets[Exposure.asset].id),Sat,Center-18,14,Open?Ice:Minor,5,0,SatCap);
            Label(Delivery,Sat,Center+1,13,Row.Pending && Arrival>P.deadline?Gold:Minor,0,0,SatCap);
        } else Label(TEXT("—"),Sat,Center-9,14,Minor);
    }
    if(Selected==INDEX_NONE) {
        FeedMenu.Target.clear();
        FeedMenu.Options=FeedMenu.Passes=wf::J();
        Label(TEXT("No open requirements"),L,Layout.Details+20,17,Fog);
        return;
    }
    const auto& Choice=List.Rows[Selected];
    const auto& Q=Game.pirs[Choice.Target];
    // Reading a route must not reset the live lens, trigger a challenge,
    // jump the clock or write a decision to the player's log.
    if(FeedMenu.Target!=Q.id || FeedMenu.At<0 || Game.now<FeedMenu.At || Game.now-FeedMenu.At>=1. || Click)
    {
        const auto Reply=Game.request(wf::obj({{"op","read"},{"t",Game.now},{"asset",A.uid},{"pir",Q.id},
            {"plan",true},{"eventLimit",0},{"detectIntercept",false}}));
        FeedMenu.Options=Reply["plan"][A.uid.c_str()];
        FeedMenu.Passes=Reply["passes"];
        FeedMenu.At=Game.now;
        FeedMenu.Target=Q.id;
    }
    const float D=Layout.Details;
    Label(Utf(Q.question),L,D+12,16,Paper,5,0,Span);
    FString Aircraft;
    for(int Index:Choice.Aircraft) {
        if(!Aircraft.IsEmpty()) Aircraft+=TEXT("   ·   ");
        Aircraft+=Utf(Game.assets[Index].id);
    }
    MapIcons(L+11,D+47,6,Ice,.8f);
    Label(Aircraft.IsEmpty()?FString(TEXT("No aircraft assigned")):Aircraft,L+32,D+38,14,Ice,5,0,Span-33);
    FString Window=TEXT("No satellite pass before LTIOV");
    for(int I=0;I<FeedMenu.Passes.count();++I) {
        const auto Pass=FeedMenu.Passes[I];
        const double Start=Pass["start"].n();
        if(Start>=Q.deadline) break;
        if(Pass["end"].n()<=Game.now) continue;
        Window=TEXT("Orbital pass   ")+Pass["asset"].str()+TEXT("   ·   ")+Pass["mode"].str()+TEXT("   ·   ")+
            (Start<=Game.now?FString(TEXT("Now")):Hm(Start))+TEXT(" – ")+Hm(Pass["end"].n());
        break;
    }
    MapIcons(L+11,D+71,11,Fog,.68f);
    Label(Window,L+32,D+63,14,Fog,0,0,Span-33);
    const int Profiles=FMath::Min(2,FeedMenu.Options.count());
    const float Top=Layout.Routes;
    if(!Profiles) { Label(TEXT("No route available"),L,Top+10,17,Fog); return; }
    const float Col=Profiles==2?(Span-10)/2:Span;
    for(int I=0;I<Profiles;++I)
    {
        const auto Plan=FeedMenu.Options[I];
        const auto Profile=Plan["profile"];
        const bool Same=Assignment["pir"].s()==Q.id && Assignment["profile"].s()==Profile.s();
        const bool Fuel=Plan["returnOnly"].b();
        const float Left=L+I*(Col+10),Inner=Left+13,Width=Col-26;
        Plate(Left,Top,Col,192,6,Rule);
        Plate(Left+1,Top+1,Col-2,190,5,Panel);
        Label(Plan["label"].str(),Inner,Top+10,16,Paper,1,0,Width);
        Fill(Inner,Top+37,Width,1,Rule);
        if(Same || Plan["blocked"].has()) {
            Label(Same?FString(TEXT("Tasked to "))+Utf(Q.id):Plan["blocked"].str(),Inner,Top+55,16,Same?Teal:Gold,5,0,Width);
            continue;
        }
        if(Fuel) Label(TEXT("Beyond range with fuel reserved for return."),Inner,Top+55,15,Gold,0,0,Width);
        else
        {
            const auto Queue=Plan["queue"],Risk=Plan["risk"],Look=Plan["look"];
            const bool Denied=Plan["denied"].b(),Late=Plan["late"].b();
            const double Minutes=FMath::Max(0.,FMath::Min(Q.deadline-Plan["eta"].n(),Plan["fuel"]["seconds"].n(wf::Day)))/60.;
            const FString Distance=TEXT("ETA ")+Hm(Plan["eta"].n())+FString::Printf(TEXT("   %.0f km"),Plan["distanceKm"].n());
            Label(Distance,Inner,Top+46,15,Late?Gold:Ice,2,0,Width*.57f);
            Label(Late?FString(TEXT("After LTIOV")):Denied?FString(TEXT("Access denied")):Num(int(Minutes))+TEXT(" min to collect"),
                Inner+Width,Top+46,15,Late||Denied?Gold:Ice,2,2,Width*.41f);
            Label(FString::Printf(TEXT("Engagement risk   %.0f%% on arrival   ·   %.0f%% over 6 h"),
                100.*Risk["ingress"].n(),100.*Risk["p"].n()),Inner,Top+72,15,Paper,0,0,Width);
            FString Quality=Look["mode"].str()+FString::Printf(TEXT("   %.2f m"),Look["gsd"].n());
            if(Look["dark"].b()) Quality+=TEXT("     No daylight");
            else if(Plan["cloud"].object()) Quality+=FString::Printf(TEXT("     %.0f%% clear on arrival"),100.*Plan["cloud"]["first"].n());
            Label(Quality,Inner,Top+96,14,Fog,0,0,Width);
            if(Denied) Label(TEXT("Airspace closed until ")+Hm(Plan["deniedUntil"].n()),Inner,Top+119,14,Gold,0,0,Width);
            else if(Plan["severe"].b()) Label(TEXT("Severe convection on arrival"),Inner,Top+119,14,Gold,0,0,Width);
            else if(Queue.object()) Label(TEXT("Runway ")+Queue["runway"].str()+TEXT("    Release ")+Hm(Queue["launchAt"].n()),Inner,Top+119,14,Fog,0,0,Width);
        }
        const FString Route=Utf(Q.id)+TEXT("/")+Profile.str()+TEXT("/");
        const FString MainCommand=Fuel?TEXT("Return for fuel"):Reassign?TEXT("Retask"):TEXT("Launch");
        const bool CanHold=!Fuel && Plan["search"].object();
        const float ActionWidth=CanHold?Width*.4f:Width;
        const bool Issue=Command(Route+MainCommand,MainCommand,Inner,Top+144,ActionWidth,1);
        const bool Hold=CanHold && Command(Route+TEXT("hold"),TEXT("Hold at datum, no search"),
            Inner+ActionWidth+8,Top+144,Width-ActionWidth-8,0);
        if(!Issue && !Hold) continue;
        // Keep the current cue even if the new route points elsewhere.
        const bool Accepted=Fuel?Game.recall(Asset,true):
            Game.action("order",{A.uid,Q.id,Profile,Game.now,Hold?wf::obj({{"search",false}}):wf::obj({})});
        if(Accepted) Close();
        Notify();
        return;
    }
}
