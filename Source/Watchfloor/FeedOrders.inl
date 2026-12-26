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
        const float X=20,Y=H-226;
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
    const float X=W-492,Y=86,L=X+18,Span=440;
    Plate(X,Y,476,698,9,Rule);
    Plate(X+1,Y+1,474,696,8,Navy);
    Label(TEXT("Task ")+Utf(A.id),L,Y+14,23,Paper,1,0,214);
    Label(Clock(Game.now),L+230,Y+19,16,Teal,2);
    if(Button(TEXT("Close   Esc"),L+334,Y+10,106,36,0,15) ||
       (Click && !Inside(X,Y,476,698))) { Close(); return; }
    const auto Assignment=A.data["assignment"];
    const bool Queued=A.data["phase"].s()=="queued";
    const bool Flying=A.data["airborne"].b() && !A.data["damaged"].b() && A.data["phase"].s()!="rtb";
    // A returning aircraft can be retasked even though it cannot be recalled again.
    const bool Reassign=Assignment.object() || A.data["airborne"].b();
    const bool PendingRecall=Assignment["stage"].s()=="recall";
    const std::string Recall=PendingRecall?"":Queued?"cancel":Flying?"return":"";
    Label(FeedMenu.Withdrawing?TEXT("Withdrawing. Choose a new assignment or continue home."):Assignment["detail"].str(Utf(A.label)),L,Y+64,16,Ice,5,0,Recall.empty()?Span:282);
    if(!Recall.empty() && Button(Queued?TEXT("Cancel launch"):TEXT("Return to base"),L+291,Y+55,149,39,0,16))
    {
        // A runway release can change "cancel" into "recall" under the cursor.
        if(Recall!=FeedMenu.Recall) { Say(TEXT("The aircraft status changed. Check the new assignment.")); return; }
        if(Game.recall(Asset)) Close();
        Notify();
        return;
    }
    FeedMenu.Recall=Recall;
    Fill(L,Y+106,Span,1,Rule);
    TArray<int> Open;
    for(int I=0;I<int(Game.pirs.size());++I) if(Game.open(I)) Open.Add(I);
    Open.StableSort([this](int I,int J){
        const auto& P=Game.pirs[I]; const auto& Q=Game.pirs[J];
        return P.priority==Q.priority?P.deadline<Q.deadline:P.priority<Q.priority;
    });
    if(!Open.Num()) { Label(TEXT("No open requirements"),L,Y+140,18,Fog); return; }
    int Row=Open.IndexOfByPredicate([&](int I){return Game.pirs[I].id==FeedMenu.Target;});
    if(Row==INDEX_NONE) { Row=0; Click=false; FeedMenu.At=-1; }
    if(Button(TEXT("<"),L,Y+119,40,36)) Row=(Row+Open.Num()-1)%Open.Num();
    if(Button(TEXT(">"),L+400,Y+119,40,36)) Row=(Row+1)%Open.Num();
    const auto& Q=Game.pirs[Open[Row]];
    Label(Utf(Q.id)+TEXT("   /   Priority ")+Num(Q.priority),L+54,Y+126,17,Teal,5);
    Label(Num(Row+1)+TEXT(" / ")+Num(Open.Num()),L+386,Y+127,16,Fog,2,2);
    Label(Utf(Q.title),L,Y+169,18,Paper,5,0,Span-106);
    Label(TEXT("LTIOV ")+Hm(Q.deadline),L+Span,Y+171,15,Gold,2,2);
    FString Question=Utf(Q.question);
    for(int Line=0;Line<3 && !Question.IsEmpty();++Line)
    {
        int Cut=Question.Len();
        while(Line<2 && Cut>1 && TextWidth(Question.Left(Cut),15)>Span) --Cut;
        if(Cut<Question.Len()) {
            const int Gap=Question.Left(Cut).Find(TEXT(" "),ESearchCase::CaseSensitive,ESearchDir::FromEnd);
            if(Gap>0) Cut=Gap;
        }
        Label(Question.Left(Cut),L,Y+196+Line*19,15,Fog,0,0,Span);
        Question=Question.Mid(Cut).TrimStart();
    }

    // Read-only, without detectIntercept. No select, lens reset, recording or
    // time jump while the player is merely comparing assignments.
    const auto PriorOptions=FeedMenu.Options;
    const bool Refresh=FeedMenu.Target!=Q.id || FeedMenu.At<0 || Game.now<FeedMenu.At ||
        Game.now-FeedMenu.At>=1. || Click;
    if(Refresh)
    {
        const auto Reply=Game.request(wf::obj({{"op","read"},{"t",Game.now},{"asset",A.uid},{"pir",Q.id},
            {"plan",true},{"eventLimit",0},{"detectIntercept",false}}));
        FeedMenu.Options=Reply["plan"][A.uid.c_str()];
        FeedMenu.At=Game.now;
        FeedMenu.Target=Q.id;
    }
    if(!FeedMenu.Options.count()) { Label(TEXT("No route available"),L,Y+282,17,Fog); return; }
    for(int I=0;I<FeedMenu.Options.count() && I<2;++I)
    {
        const auto Plan=FeedMenu.Options[I];
        const auto Profile=Plan["profile"];
        const auto Prior=PriorOptions[I];
        const bool Same=Assignment["pir"].s()==Q.id && Assignment["profile"].s()==Profile.s();
        const bool Fuel=Plan["returnOnly"].b();
        const float Top=Y+261+I*211;
        Plate(L,Top,Span,202,7,Panel);
        Label(Plan["label"].str(),L+14,Top+11,17,Paper,5,0,Span-28);
        if(Same || Plan["blocked"].has()) {
            Label(Same?TEXT("Tasked"):Plan["blocked"].str(),L+14,Top+49,16,Gold,0,0,Span-28);
            continue;
        }
        if(Fuel) Label(TEXT("Beyond range with fuel reserved for return."),L+14,Top+48,16,Gold,0);
        else
        {
            const auto Queue=Plan["queue"],Risk=Plan["risk"];
            const bool Denied=Plan["denied"].b(),Late=Plan["late"].b();
            const double Minutes=FMath::Max(0.,FMath::Min(Q.deadline-Plan["eta"].n(),Plan["fuel"]["seconds"].n(wf::Day)))/60.;
            Label(TEXT("ETA ")+Hm(Plan["eta"].n())+FString::Printf(TEXT("    %.0f km"),Plan["distanceKm"].n()),
                L+14,Top+41,15,Late?Gold:Ice,2);
            Label(Late?TEXT("After LTIOV"):Denied?TEXT("Access denied"):Num(int(Minutes))+TEXT(" min to collect"),
                L+Span-14,Top+41,15,Late||Denied?Gold:Ice,2,2);
            Label(FString::Printf(TEXT("Engagement risk   %.0f%% on arrival     %.0f%% over 6 h"),
                100.*Risk["ingress"].n(),100.*Risk["p"].n()),L+14,Top+68,16,Paper,0);
            const auto Look=Plan["look"];
            FString Quality=Look["mode"].str()+FString::Printf(TEXT("   %.2f m"),Look["gsd"].n());
            if(Look["dark"].b()) Quality+=TEXT("     No daylight");
            else if(Plan["cloud"].object()) Quality+=FString::Printf(TEXT("     %.0f%% clear on arrival"),100.*Plan["cloud"]["first"].n());
            Label(Quality,L+14,Top+94,15,Fog,0,0,Span-28);
            if(Denied) Label(TEXT("Airspace closed until ")+Hm(Plan["deniedUntil"].n()),L+14,Top+119,15,Gold);
            else if(Plan["severe"].b()) Label(TEXT("Severe convection on arrival"),L+14,Top+119,15,Gold);
            else if(Queue.object()) Label(TEXT("Runway ")+Queue["runway"].str()+TEXT("    Release ")+Hm(Queue["launchAt"].n()),L+14,Top+119,15,Fog);
        }
        const bool Issue=Button(Fuel?TEXT("Return for fuel"):Reassign?TEXT("Retask"):TEXT("Launch"),
            L+14,Top+149,192,39,1,16);
        const bool Hold=!Fuel && Plan["search"].object() && Button(TEXT("Hold at datum, no search"),L+216,Top+149,210,39,0,16);
        if(!Issue && !Hold) continue;
        if(Profile.s()!=Prior["profile"].s() || Fuel!=Prior["returnOnly"].b() ||
            Prior["blocked"].has() || (Hold && !Prior["search"].object()))
        { Say(TEXT("The route changed. Check the new forecast.")); return; }
        // Keep the current cue even if the new route points elsewhere.
        const bool Accepted=Fuel?Game.recall(Asset,true):
            Game.action("order",{A.uid,Q.id,Profile,Game.now,Hold?wf::obj({{"search",false}}):wf::obj({})});
        if(Accepted) Close();
        Notify();
        return;
    }
}
