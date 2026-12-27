// The original watch board uses fixed CSS-sized controls at design resolution.
namespace BoardInk
{
static const FLinearColor Aqua=Ink(0x8de1e4), Text=Ink(0xeff4f6), Muted=Ink(0xadc2ce),
    Steel=Ink(0x829fb1), Amber=Ink(0xd9b781), Mint=Ink(0x84e5c9), Rust=Ink(0xf3a594),
    Hair=Ink(0x233947), Surface=Ink(0x020e1a), Card=Ink(0x0e1e2a), Edge=Ink(0x304756);
float Margin(float Width) { return FMath::Clamp(Width*.0215f,14.f,40.f); }
FLinearColor Tone(const wf::J& Row) {
    const auto Key=Row["tone"].s();
    return Key=="green"?Mint:Key=="red"?Rust:Key=="yellow"?Gold:Muted;
}
FString Time(double T) {
    return (T>=wf::Day?FString(TEXT("D2 ")):FString(TEXT("D1 ")))+Hm(FMath::Fmod(T,wf::Day)).Replace(TEXT(":"),TEXT(""));
}
}

// Query the original clock, workflow, schedule and report logic without
// opening a camera, adding a decision, or advancing the exercise.
void ACoralHUD::RefreshBoard()
{
    if(Board.Slot!=Slot) { Board=FWatchBoard{}; Board.Slot=Slot; }
    const bool Collect=Page==Screen::Plan;
    // The original dock marks every issued parent PIR read when the
    // requirements tab opens, and on resuming an existing watch.
    if((!Collect && !PanelClosed) || (Board.Sample<0 && Game.highWater>0)) {
        for(const auto& Q:Game.pirs) {
            if(!Q.parent.empty() || Q.issued>Game.now ||
                Board.Read.ContainsByPredicate([&](const auto& Item){return Item.s()==Q.id;})) continue;
            Board.Read.Add(wf::J(Q.id));
            Board.Revision=-1;
        }
    }
    const int Revision=int(Game.state["seq"].n());
    const int CurrentPanel=PanelClosed?0:Collect?2:1;
    if(Board.View.object() && Board.Revision==Revision && Board.View["panelKey"].n()==CurrentPanel &&
        Game.now>=Board.Sample && Game.now<Board.Boundary &&
        (Game.now==Board.Sample || (Game.now-Board.Sample<1. && Elapsed-Board.LastPaint<.5f))) return;
    const auto Kind=Board.Dialog;
    const char* Dialog=Kind==EBoardDialog::Requirement?"requirement":Kind==EBoardDialog::Plan?"plan":
        Kind==EBoardDialog::Aircraft?"aircraft":Kind==EBoardDialog::Dispatch?"dispatch":
        Kind==EBoardDialog::Sensors?"sensors":Kind==EBoardDialog::Reports?"reports":"";
    const auto ID=Board.Subject>=0 && Board.Subject<int(Game.pirs.size())?Game.pirs[Board.Subject].id:std::string();
    const auto Call=Board.Collector>=0 && Board.Collector<int(Game.assets.size())?Game.assets[Board.Collector].uid:std::string();
    const int Track=Chart.Pick.Selected;
    const auto Picked=Track>=0 && Track<int(Game.assets.size())?Game.assets[Track].uid:std::string();
    Board.View=Game.request(wf::obj({{"op","board"},{"t",Game.now},{"read",wf::array(Board.Read)},
        {"track",Picked},{"historical",Game.now<Game.highWater},
        {"panel",PanelClosed?"":Collect?"collect":"pirs"},{"dialog",Dialog},{"pir",ID},{"asset",Call}}));
    Board.View.set(TEXT("panelKey"),CurrentPanel);
    Board.Revision=Revision; Board.LastPaint=Elapsed; Board.Sample=Game.now;
    Board.Boundary=Game.state["nextPlan"].n(wf::Day);
}

void ACoralHUD::OpenBoard(EBoardDialog Kind,int Requirement,int Aircraft)
{
    if(Board.Slot!=Slot) { Board=FWatchBoard{}; Board.Slot=Slot; }
    if(Kind==EBoardDialog::Requirement || Kind==EBoardDialog::Plan) {
        if(Requirement<0 || Requirement>=int(Game.pirs.size())) return;
        Pir=Requirement;
        const int Parent=Game.subject(Requirement);
        if(Kind==EBoardDialog::Requirement && Parent>=0) {
            const auto& ID=Game.pirs[Parent].id;
            if(!Board.Read.ContainsByPredicate([&](const auto& Item){return Item.s()==ID;})) Board.Read.Add(wf::J(ID));
        }
    }
    if(Kind==EBoardDialog::Aircraft && (Aircraft<0 || Aircraft>=int(Game.assets.size()))) return;
    if(Kind==EBoardDialog::Reports) {
        Board.ReportsCollect=Page==Screen::Plan;
        Board.ReportsClosed=PanelClosed;
        Board.FromReports=false;
    } else if(Board.Dialog==EBoardDialog::Reports && Kind==EBoardDialog::Closed) {
        PanelClosed=Board.ReportsClosed;
    }
    Board.Dialog=Kind; Board.Subject=Requirement; Board.Collector=Aircraft;
    Board.DialogScroll=Board.DialogLimit=0; Board.Forecasts.Reset(); Board.OrderButtons.Reset(); Board.Revision=-1;
    PlannedPass.Reset(); Dragging=false;
    if(Kind==EBoardDialog::Plan) { Page=Screen::Plan; PanelClosed=false; }
    else if(Kind!=EBoardDialog::Closed) PanelClosed=true;
}

bool ACoralHUD::BoardInput()
{
    if(Page!=Screen::Desk && Page!=Screen::Plan) {
        Board.Dialog=EBoardDialog::Closed;
        return false;
    }
    if(Board.Dialog==EBoardDialog::Closed) return false;
    if(PlayerOwner->WasInputKeyJustPressed(EKeys::Escape)) { OpenBoard(EBoardDialog::Closed); Click=false; }
    return true;
}

void ACoralHUD::DrawSteps()
{
    if(Chart.Hidden || Chart.Snapshot) return;
    RefreshBoard();
    const auto Steps=Board.View["steps"];
    const float Widths[]={138,164,129,110};
    float X=W-BoardInk::Margin(W);
    const float Y=H-180;
    for(int I=3;I>=0;--I) {
        const auto Row=Steps[I];
        const float Span=FMath::Max(Widths[I],TextWidth(Row["status"].str(),10,2)+54.f);
        X-=Span;
        const bool Active=!PanelClosed && ((I==0 && Page==Screen::Desk)||(I==1 && Page==Screen::Plan));
        const bool Next=Row["next"].b(), Hot=Inside(X,Y,Span,44) && Board.Dialog==EBoardDialog::Closed;
        Plate(X,Y,Span,44,4,Active?Ink(0x79cfd6):BoardInk::Edge);
        Plate(X+1,Y+1,Span-2,42,3,Hot?Ink(0xc5efec):Ink(0x030e19));
        if(Next) Fill(X+10,Y,Span-20,2,BoardInk::Aqua);
        Disc(X+20,Y+22,10.5,Next?Ink(0xc6f5f5):Ink(0x41636d));
        Disc(X+20,Y+22,9.5,Next?Ink(0xa2eced):Hot?Ink(0xb3dcde):Ink(0x0f1d27));
        Label(Num(I+1),X+20,Y+15,10,Next||Hot?Navy:Ink(0xb9d2da),1,1);
        Label(Row["name"].str(),X+40,Y+7,13,Hot?Navy:BoardInk::Text,1,0,Span-45);
        Label(Row["status"].str(),X+40,Y+24,10,Hot?Navy:BoardInk::Aqua,2,0,Span-45);
        if(Hot && Tap(X,Y,Span,44)) {
            if(I<2) {
                Page=I?Screen::Plan:Screen::Desk; PanelClosed=Active;
                Board.Scroll=0; Board.Revision=-1;
            } else if(I==2) OpenImageLibrary();
            else OpenBoard(EBoardDialog::Reports);
        }
        X-=5;
    }
}

void ACoralHUD::GlobalTimeline()
{
    RefreshBoard();
    const float Y=H-109,Pad=BoardInk::Margin(W),Range=W-2*Pad,End=W-Pad;
    Fill(0,Y,W,109,Ink(0x010914,.985f));
    Fill(0,Y,W,1,BoardInk::Edge);
    const bool History=Game.now<Game.highWater-.01, Enabled=Board.Dialog==EBoardDialog::Closed;
    const bool Over=History && Inside(Pad,Y,138,24);
    MapText(History?TEXT("REPLAY · GO TO LATEST"):TEXT("EXERCISE TIME · UTC"),Pad,Y+9,9,.55f,
        History?Over?Paper:BoardInk::Aqua:Ink(0xa7bfca),5);
    if(Enabled && History && Tap(Pad,Y,138,25)) ReturnToLatest();
    MapText(Clock(Game.now).Left(8),Pad,Y+25,25,1.6f,BoardInk::Text,0);
    Label(Board.View["date"].str(),Pad+121,Y+33,9,BoardInk::Steel,0,0,133);
    // Preserve the native pause and reverse controls in the gap to the left
    // of the browser transport. The visible clock retains its UTC readout.
    const float X=W*.5f-215;
    const float ArrowY=Y+30;
    auto Chevron=[&](float Left,float Sign,FLinearColor Col){
        Stroke(Left-3*Sign,ArrowY-5,Left+2*Sign,ArrowY,Col,1.4f);
        Stroke(Left-3*Sign,ArrowY+5,Left+2*Sign,ArrowY,Col,1.4f);
    };
    const auto ReverseInk=Rewinding||Inside(X-83,Y+12,34,36)?BoardInk::Aqua:BoardInk::Steel;
    Chevron(X-70,-1,ReverseInk); Chevron(X-63,-1,ReverseInk);
    if(Enabled && Tap(X-83,Y+12,34,36)) { Rewinding=!Rewinding && Game.now>0; if(!Rate) Rate=ResumeRate; }
    const auto PlayInk=Inside(X-43,Y+12,36,36)?Paper:BoardInk::Aqua;
    if(Rate) { Fill(X-29,Y+24,2,12,PlayInk); Fill(X-23,Y+24,2,12,PlayInk); }
    else { Chevron(X-24,1,PlayInk); Fill(X-28,Y+25,1,10,PlayInk); }
    if(Enabled && Tap(X-43,Y+12,36,36)) { if(Rate) { ResumeRate=Rate; Rate=0; } else Rate=ResumeRate; }
    Plate(X,Y+13,121,34,3,Ink(0x39616e));
    Plate(X+1,Y+14,119,32,2,Inside(X,Y+13,121,34)?Ink(0x173443):Ink(0x030e19));
    MapText(TEXT("NEXT EVENT"),X+14,Y+24,10,.88f,BoardInk::Aqua,1);
    Stroke(X+94,Y+30,X+104,Y+30,BoardInk::Aqua); Chevron(X+102,1,BoardInk::Aqua);
    if(Enabled && Tap(X,Y+13,121,34)) {
        Rewinding=false; Advance(Game.nextEvent());
        if(!Rate && Page!=Screen::End) Rate=ResumeRate;
    }
    Fill(X+146,Y+15,1,29,BoardInk::Edge);
    for(int I=1;I<=5;++I) {
        const float Start=X+169+(I-1)*45;
        const bool Active=(Rate?Rate:ResumeRate)==I;
        if(Active || Inside(Start,Y+15,40,29)) Plate(Start,Y+15,40,29,3,Ink(0x18303e));
        Label(Num(Rates[I])+TEXT("×"),Start+20,Y+23,11,Active?BoardInk::Aqua:Ink(0xa5bac8),Active?1:5,1);
        if(Enabled && Tap(Start,Y+15,40,29)) { ResumeRate=I; if(Rate) Rate=I; }
    }
    const TCHAR* State=Rate&&Rewinding?TEXT("REWINDING"):History?(Rate?TEXT("REPLAY"):TEXT("REPLAY · PAUSED")):
        Rate?TEXT("LIVE PLAYBACK"):TEXT("PAUSED");
    MapText(State,End-TextWidth(State,9,1)-FCString::Strlen(State)*1.1f,Y+15,9,1.1f,BoardInk::Aqua,1);
    Label(Board.View["ahead"].str(),End,Y+31,9.8f,Ink(0xafc5d1),5,2,W*.26f);
    auto Position=[&](double Time){return Pad+Range*float(Time/wf::Day);};
    for(const auto& Marker:Board.View["marks"].items()) {
        const float At=Position(Marker["t"].n());
        const bool Left=Marker["left"].b();
        const auto Hue=Marker["due"].b()?Ink(0xd9a441):Ink(0x809eaf);
        Fill(At,Y+67,1,6,Hue);
        Label(Marker["label"].str(),At+(Left?-4:5),Y+(Marker["raised"].b()?53:63),9.5f,Hue,2,Left?2:0);
    }
    for(const auto& Event:Board.View["events"].items()) {
        const auto Side=Event["side"].s();
        Fill(Position(Event["t"].n()),Y+72,2,11,Side=="blue"?Ink(0x8de1e4,.6):Side=="red"?Ink(0xff8565,.7):Ink(0xd7b781,.66));
    }
    const float Now=Position(Game.now);
    Fill(Pad,Y+77,Range,2,Ink(0x203441)); Fill(Pad,Y+77,Now-Pad,2,BoardInk::Aqua);
    if(History) Fill(Now,Y+77,Position(Game.highWater)-Now,2,Ink(0x557482));
    Disc(Now,Y+78,4.5,Ink(0xc1f2eb));
    for(int I=0;I<=8;++I)
        Label(Zero(I*3)+TEXT(":00"),Pad+(Range-30)*I/8,Y+88,10,Ink(0x9eb7c5),2);
}

// Draw and hit-test against the same vertical scroll window. In particular
// controls behind the tab strip, footer or modal title never accept a click.
struct ACoralHUD::FBoardPaint
{
    ACoralHUD& HUD;
    float Top,Bottom;
    bool Enabled;
    bool Visible(float Y,float Height) const { return Y+Height>Top && Y<Bottom; }
    bool Hit(float X,float Y,float Width,float Height) const {
        return Enabled && HUD.MY>=Top && HUD.MY<Bottom && HUD.Inside(X,Y,Width,Height);
    }
    bool Press(float X,float Y,float Width,float Height) const {
        return Hit(X,Y,Width,Height) && HUD.Tap(X,Y,Width,Height);
    }
    void Box(float X,float Y,float Width,float Height,FLinearColor Color,float Radius=0) const {
        if(!Visible(Y,Height) || Width<=0) return;
        const float A=FMath::Max(Top,Y),B=FMath::Min(Bottom,Y+Height);
        if(B<=A) return;
        if(Radius>0 && A==Y && B==Y+Height) HUD.Plate(X,A,Width,B-A,Radius,Color);
        else HUD.Fill(X,A,Width,B-A,Color);
    }
    void Text(const FString& Line,float X,float Y,float Size,FLinearColor Hue,int Face=0,int Align=0,float Width=0) const {
        if(Y<Top-1 || Y+Size*1.15f>Bottom) return;
        // Roboto and the default monospaced Slate font do not both
        // provide the arrow glyphs. Keep the drawn icon inside the same
        // alignment and width cap as the button or label it belongs to.
        const bool Down=Line.EndsWith(TEXT(" ↓"));
        if(!Down && !Line.EndsWith(TEXT(" →"))) {
            HUD.Label(Line,X,Y,Size,Hue,Face,Align,Width);
            return;
        }
        const FString Caption=Line.LeftChop(1).TrimEnd();
        const float Natural=HUD.TextWidth(Caption,Size,Face)+17,Span=Width>0?FMath::Min(Width,Natural):Natural;
        const float Left=X-(Align==1?Span*.5f:Align==2?Span:0);
        HUD.Label(Caption,Left,Y,Size,Hue,Face,0,FMath::Max(1.f,Span-17));
        const float CX=Left+Span-6,CY=Y+.61f*Size;
        if(Down) {
            HUD.Stroke(CX,CY-5,CX,CY+4,Hue,1.2f);
            for(int Sign:{1,-1}) HUD.Stroke(CX+4*Sign,CY,CX,CY+4,Hue,1.2f);
        } else HUD.MapIcons(CX,CY,4,Hue,.63f);
    }
    float Wrap(FString Line,float X,float Y,float Width,float Size,float Lead,FLinearColor Hue,int Max=12,int Face=0) const {
        const float Initial=Y;
        for(int I=0;I<Max && !Line.IsEmpty();++I) {
            int Count=Line.Len();
            if(HUD.TextWidth(Line,Size,Face)>Width) {
                int Lo=1,Hi=Count;
                while(Hi-Lo>1) {
                    const int Mid=(Lo+Hi)/2;
                    if(HUD.TextWidth(Line.Left(Mid),Size,Face)<=Width) Lo=Mid;
                    else Hi=Mid;
                }
                Count=Line.Left(Lo+1).Find(TEXT(" "),ESearchCase::CaseSensitive,ESearchDir::FromEnd);
                if(Count<=0) Count=Lo;
            }
            const bool Last=I+1==Max && Count<Line.Len();
            Text(Line.Left(Count)+(Last?TEXT("…"):TEXT("")),X,Y,Size,Hue,Face,0,Width);
            Line=Line.Mid(Count).TrimStart();
            Y+=Lead;
        }
        return Y-Initial;
    }
    void Caption(const FString& Line,float X,float Y,float Spacing=1.1f) const {
        if(Y>=Top && Y+11<Bottom) HUD.MapText(Line,X,Y,9,Spacing,BoardInk::Steel,5);
    }
    bool Button(const FString& Title,float X,float Y,float Width,float Height,int Style=0,float Size=12,int Icon=-1) const {
        if(!Visible(Y,Height)) return false;
        const bool Hover=Hit(X,Y,Width,Height),Primary=Style==1,Disabled=Style==3;
        Box(X,Y,Width,Height,Primary?Hover?Paper:Ink(0xc6ede6):Hover?BoardInk::Aqua:Ink(0x33586a),3);
        if(!Primary) Box(X+1,Y+1,Width-2,Height-2,Hover?Ink(0x163543):Style==4||Icon>=0?Ink(0x081f30):Ink(0x031320),2);
        const auto Hue=Primary?Ink(0x0b2027):Disabled?BoardInk::Steel:Hover?Paper:
             Style==2?BoardInk::Aqua:Style==4?Ink(0xc0dbe6):Ink(0xa8dbe4);
        if(Icon>=0 && Y>=Top && Y+Height<=Bottom) HUD.MapIcons(X+18,Y+Height*.5f,Icon,Hue,.64f);
        Text(Title,X+Width*.5f+(Icon>=0?9:0),Y+Height*.5f-Size*.58f,Size,Hue,
            Style==4?2:1,1,Width-(Icon>=0?30:8));
        return !Disabled && Press(X,Y,Width,Height);
    }
    void Scroll(float X,float Width,float& Offset,float Limit) const {
        Offset=FMath::Clamp(Offset,0.f,Limit);
        if(!Hit(X,Top,Width,Bottom-Top)) return;
        const int Delta=int(HUD.PlayerOwner->WasInputKeyJustPressed(EKeys::MouseScrollDown))-
            int(HUD.PlayerOwner->WasInputKeyJustPressed(EKeys::MouseScrollUp));
        Offset=FMath::Clamp(Offset+Delta*78.f,0.f,Limit);
    }
    void Finish(float X,float Width,float Offset,float& Limit,float End) const {
        Limit=FMath::Max(0.f,End+Offset-Bottom);
        if(Limit<1 || !Hit(X,Top,Width,Bottom-Top)) return;
        const float Range=Bottom-Top-12, Thumb=FMath::Max(21.f,Range*Range/(Range+Limit));
        Box(X+Width-5,Top+6+(Range-Thumb)*FMath::Min(1.f,Offset/Limit),3,Thumb,Ink(0x395264),1);
    }
};

void ACoralHUD::Requirements(float X,float Y,float Width) { DrawBoardPanel(X,Y,Width,false); }
void ACoralHUD::Collectors(float X,float Y,float Width) { DrawBoardPanel(X,Y,Width,true); }

void ACoralHUD::DrawBoardPanel(float X,float Y,float Width,bool Collect)
{
    RefreshBoard();
    if(Board.OnCollect!=Collect) { Board.OnCollect=Collect; Board.Scroll=0; }
    const float Last=H-193,Top=Y+47,Bottom=Last-44,Left=X+20,Right=X+Width-20,Span=Right-Left;
    Plate(X,Y,Width,Last-Y,7,BoardInk::Edge);
    Plate(X+1,Y+1,Width-2,Last-Y-2,6,BoardInk::Surface);
    Fill(X+1,Top-1,Width-2,1,BoardInk::Edge);
    Fill(X+1,Bottom,Width-2,1,BoardInk::Edge);
    const bool Active=Board.Dialog==EBoardDialog::Closed;
    const TCHAR* Tabs[]={TEXT("PIRs"),TEXT("Collect"),TEXT("Imagery"),TEXT("Threat"),TEXT("Log")};
    for(int I=0;I<5;++I) {
        const float Gap=(Width-18)/5,Start=X+9+Gap*I;
        const bool Chosen=I==int(Collect);
        Label(Tabs[I],Start+Gap*.5f,Y+17,11,Chosen?BoardInk::Aqua:Inside(Start,Y,Gap,46)?Paper:Ink(0xa5bac8),0,1);
        if(Chosen) Fill(Start+15,Top-3,Gap-30,2,BoardInk::Aqua);
        if(Active && Tap(Start,Y,Gap,46)) {
            if(I<2) Page=I?Screen::Plan:Screen::Desk;
            else if(I==2) OpenImageLibrary();
            else OpenLogTab(I==3?6:0);
            return;
        }
    }
    Disc(Left+2,Bottom+22,2.5,BoardInk::Aqua);
    Label(TEXT("Close panel"),Left+15,Bottom+14,12,Inside(Left,Bottom,108,43)?Paper:Ink(0xb6ccd5));
    Ring(Right-11,Bottom+22,6,BoardInk::Muted,1);
    Label(TEXT("i"),Right-11,Bottom+15,11,BoardInk::Muted,5,1);
    if(Active && Tap(Left,Bottom,108,43)) { PanelClosed=true; return; }
    if(Active && Tap(Right-32,Bottom,36,43)) { OpenLogTab(5); return; }
    FBoardPaint Flow{*this,Top,Bottom,Active};
    Flow.Scroll(X,Width,Board.Scroll,Board.Limit);
    const auto& View=Board.View;
    const float Start=Top+23-Board.Scroll;
    Flow.Caption(Collect?TEXT("COLLECTION MANAGEMENT"):TEXT("PRIORITY INTELLIGENCE REQUIREMENTS"),Left,Start+4);
    Flow.Text(Collect?TEXT("Your collectors"):TEXT("The Commander's questions"),Left,Start+23,19,BoardInk::Text,1,0,Span-31);
    if(Start+11>=Top && Start+35<=Bottom) Ring(Right-12,Start+23,11.5,BoardInk::Edge,1);
    Flow.Text(Num(Collect?int(Game.assets.size()):int(View["active"].n())),Right-12,Start+17,10,BoardInk::Aqua,2,1);
    float At=Start+60;
    if(!Collect) {
        const FString Intro=TEXT("Open a PIR for its evidence requirements. Reports must arrive by the deadline (LTIOV). ")+
            Num(Game.extensions)+TEXT(" extensions left.");
        At+=Flow.Wrap(Intro,Left,At,Span,13,19,Ink(0xa6bfce),3)+20;
        const auto Cards=View["cards"];
        const int Closed=Cards.count()-int(View["active"].n());
        if(!View["active"].n()) { Flow.Text(TEXT("No requirement is open."),Left,At,13,Fog); At+=40; }
        bool Past=false;
        for(const auto& Row:Cards.items()) {
            const bool Expired=Row["closed"].b(),Pair=Row["mate"].has();
            if(Expired && !Past) {
                Past=true;
                Flow.Text((Board.Expired?TEXT("−  "):TEXT("+  "))+Num(Closed)+TEXT(" past the LTIOV"),Left,At+8,12,BoardInk::Muted,5);
                if(Flow.Press(Left,At,Span,34)) Board.Expired=!Board.Expired;
                At+=38;
                if(!Board.Expired) break;
            }
            const int SubjectIndex=Game.target(Row["id"].s());
            const float CardHeight=Pair?256:207,Footer=At+CardHeight,Inner=Span-26;
            if(Flow.Visible(At,CardHeight+37)) {
                const bool Hover=Flow.Hit(Left,At,Span,CardHeight);
                Flow.Box(Left,At,Span,CardHeight,Hover?Ink(0x588492):BoardInk::Hair,4);
                Flow.Box(Left+1,At+1,Span-2,CardHeight-2,Hover?Ink(0x132c3d):BoardInk::Card,3);
                const float In=Left+13;
                Flow.Text(Row["id"].str(),In,At+16,13,Paper,2);
                const int Rank=int(Row["priority"].n());
                Flow.Box(In+49,At+14,80,21,Rank==1?Ink(0x594143):Ink(0x574e40),4);
                Flow.Box(In+50,At+15,78,19,Rank==1?Ink(0x29252b):Ink(0x282929),3);
                Flow.Text(TEXT("Priority ")+Num(Rank),In+89,At+17,11,Rank==1?BoardInk::Rust:BoardInk::Amber,2,1,76);
                Flow.Text(Row["left"].str(),Right-13,At+18,10,Ink(0xb3c8d3),2,2);
                Flow.Text(Row["title"].str(),In,At+48,15,Paper,1,0,Inner);
                Flow.Wrap(Row["question"].str(),In,At+74,Inner,13,19,BoardInk::Muted,2);
                const FString Level=Row["level"].str();
                const FString Caption=Level.Left(1).ToUpper()+Level.Mid(1);
                Flow.Text(Caption,In,At+119,12,BoardInk::Aqua,1);
                Flow.Text(TEXT(" · ")+Row["tier"].str()+TEXT(" resolution"),In+TextWidth(Caption,12,1),At+119,12,BoardInk::Muted,5);
                if(Pair) {
                    Flow.Box(In,At+142,2,41,BoardInk::Amber);
                    Flow.Text(Row["id"].str()+TEXT(" · ")+Row["part"].str(),In+10,At+145,12,Ink(0xead9bf),1,0,Inner-10);
                    Flow.Text(Row["mate"].str()+TEXT(" · ")+Row["other"].str(),In+10,At+164,12,Ink(0xead9bf),1,0,Inner-10);
                }
                Flow.Text(Row["evidence"].str(),In,Footer-68,12,BoardInk::Muted,5,0,Inner);
                Flow.Box(In,Footer-38,Inner,1,Ink(0x1a2b37));
                const auto Status=Row["status"].str()+(Row["reportID"].has()?TEXT(" · ")+Row["reportID"].str():FString());
                Flow.Text(Status,In,Footer-27,10,Row["late"].b()?BoardInk::Rust:Expired?Fog:Gold,2,0,Inner-128);
                Flow.Text(TEXT("LTIOV ")+Row["due"].str()+TEXT("  →"),Right-13,Footer-27,9,Ink(0x82b7c6),2,2);
                Flow.Box(Left,Footer,Span,37,BoardInk::Hair);
                Flow.Box(Left+1,Footer,Span-2,36,Ink(0x0a1925));
                if(!Expired) Flow.Text(TEXT("Plan collection  →"),In,Footer+10,12,BoardInk::Aqua,1);
                Flow.Text(Row["report"].str(),Right-13,Footer+10,12,Ink(0x99c5d7),1,2);
                if(Flow.Press(Left,At,Span,CardHeight)) { OpenBoard(EBoardDialog::Requirement,SubjectIndex); return; }
                if(!Expired && Flow.Press(Left,Footer,Span-112,36)) { OpenBoard(EBoardDialog::Plan,SubjectIndex); return; }
                if(Flow.Press(Right-110,Footer,110,36) && SubjectIndex>=0) { Pir=SubjectIndex; Page=Screen::Report; return; }
            }
            At+=CardHeight+47;
        }
    } else {
        Flow.Caption(TEXT("PLAN BY PIR"),Left,At+22);
        if(Flow.Button(TEXT("Sensor overview"),Right-138,At+7,138,32,2,12,5)) { OpenBoard(EBoardDialog::Sensors); return; }
        At+=54;
        float Along=Left;
        for(const auto& Target:View["targets"].items()) {
            const float Size=Target.str().Len()>5?65:58;
            if(Along+Size>Right) { Along=Left; At+=38; }
            if(Flow.Button(Target.str(),Along,At,Size,32,4)) { OpenBoard(EBoardDialog::Plan,Game.target(Target.s())); return; }
            Along+=Size+6;
        }
        if(!View["targets"].count()) Flow.Text(TEXT("No open requirements"),Left,At+8,12,Fog);
        At+=40;
        for(const auto& Reach:View["steps"][1]["inReach"].items()) {
            const int Index=Game.collector(Reach["asset"].s()),Goal=Game.target(Reach["pir"].s());
            if(Index>=0 && Goal>=0 && Flow.Button(Utf(Game.assets[Index].id)+TEXT(" · ")+Reach["pir"].str()+TEXT(" in reach"),Left,At,Span,32,2))
            { Pir=Goal; OpenSensor(Index); return; }
            At+=38;
        }
        for(int Group=0;Group<2;++Group) {
            const auto Rows=View[Group?"satellites":"planes"];
            At+=14;
            const auto Title=Group?FString(TEXT("SATELLITES · AUTOMATIC ORBITS")):
                TEXT("AIRCRAFT · ")+Num(int(View["taskCount"].n()))+TEXT(" OF ")+Num(Rows.count())+TEXT(" TASKED");
            Flow.Caption(Title,Left,At);
            At+=23;
            for(const auto& Row:Rows.items()) {
                const int Index=Game.collector(Row["id"].s());
                if(Index<0) continue;
                const auto Task=Row["task"];
                const bool Assigned=Task["pir"].has();
                const float ActionWidth=Group?0:Row["word"].s()=="Task"?48:60;
                const float Sensor=Right-ActionWidth-(Row["feed"].s()=="Sensor"?55:65);
                const float Height=(Assigned?92.f:68.f);
                if(Flow.Visible(At,Height)) {
                    if(Assigned || Flow.Hit(Left,At,Sensor-Left-4,Height)) Flow.Box(Left,At,Sensor-Left-4,Height,Ink(0x132c3d));
                    if(Assigned) Flow.Box(Left,At,2,Height,Task["stage"].s()=="queued"?Gold:Teal);
                    if(At+Height/2>Top+14 && At+Height/2<Bottom-14) {
                        const float GX=Left+20,GY=At+Height/2;
                        if(Group) {
                            Stroke(GX-8,GY+8,GX+8,GY-8,Ice,2);
                            for(int Sign:{-1,1}) Stroke(GX+Sign*4,GY-Sign*10,GX+Sign*10,GY-Sign*4,Ice,4);
                        } else {
                            AircraftPin(GX,GY,32,0.,Index);
                        }
                    }
                    Flow.Text(Row["title"].str(),Left+46,At+11,11,Paper,1,0,Sensor-Left-55);
                    if(Assigned) Flow.Text(TEXT("Tasked · ")+Task["pir"].str(),Left+46,At+30,11,Teal,5);
                    const bool Holding=Row["detail"].str().StartsWith(TEXT("Holding · "));
                    const float DetailWidth=Sensor-Left-(Holding?51:66);
                    Flow.Wrap(Row["detail"].str().ToUpper(),Left+46,At+(Assigned?50:29),DetailWidth,Holding?9.f:10.f,13,Ink(0xa7bfcc),2);
                    const float ActionY=At+(Height-26)/2;
                    if(Flow.Button(Row["feed"].str(),Sensor,ActionY,Right-ActionWidth-Sensor,26,0,11)) { OpenSensor(Index); return; }
                    if(!Group && Flow.Button(Row["word"].str(),Right-ActionWidth+5,ActionY,ActionWidth-5,26,Row["lost"].b()?3:0,11))
                    { OpenBoard(EBoardDialog::Aircraft,-1,Index); return; }
                    if(Flow.Press(Left,At,Sensor-Left-5,Height)) {
                        // The collector name and chart pin select the same
                        // track. Lost aircraft retain the feed-loss display.
                        if(Game.assets[Index].phase==wf::Phase::Lost) { OpenSensor(Index); return; }
                        Asset=Index; Orbital=Group!=0; Standoff=Game.assets[Index].standoff;
                        SelectTrack(Index);
                    }
                    Flow.Box(Left,At+Height-1,Span,1,Ink(0x1b2e3b));
                }
                At+=Height;
            }
        }
        At+=20;
        Flow.Text(TEXT("NEXT SATELLITE ACCESS TO OPEN REQUIREMENTS"),Left,At,10,BoardInk::Steel,2,0,Span);
        At+=24;
        for(const auto& Row:View["schedule"].items()) {
            Flow.Box(Left,At,2,60,BoardInk::Tone(Row["fit"]));
            Flow.Text(Row["when"].str(),Left+6,At+9,11,Paper,2);
            Flow.Text(Row["name"].str(),Left+58,At+9,12,Paper,5,0,103);
            Flow.Wrap(Row["mode"].str()+TEXT(" · ")+Row["elev"].str()+(Row["dark"].b()?TEXT(" · night"):TEXT(""))+
                (Row["down"].b()?TEXT(" · ")+Row["why"].str():TEXT("")),Left+58,At+29,105,11,13,BoardInk::Muted,2);
            if(Flow.Button(Row["pir"].str(),Left+170,At+4,68,23,2,11)) {
                OpenBoard(EBoardDialog::Plan,Game.target(Row["pir"].s())); return;
            }
            Flow.Text(Row["fit"]["text"].str(),Left+170,At+30,11,BoardInk::Muted,0,0,Span-172);
            if(Row["deliveryLate"].b()&&!Row["down"].b()) Flow.Text(TEXT("Delivery after deadline"),Left+170,At+44,10,Gold);
            At+=60; Flow.Box(Left,At-1,Span,1,BoardInk::Hair);
        }
        if(!View["schedule"].count()) { Flow.Text(TEXT("No access to an open requirement remains."),Left,At+4,12,Fog); At+=34; }
    }
    Flow.Finish(X,Width,Board.Scroll,Board.Limit,At+14);
}

void ACoralHUD::DrawBoardDialog()
{
    const auto Kind=Board.Dialog;
    if(Kind==EBoardDialog::Closed) return;
    RefreshBoard();
    const auto& View=Board.View;
    if(Kind==EBoardDialog::Reports) {
        const auto Rows=View["reports"];
        const float Width=670,Height=FMath::Min(H-60,214.f+FMath::Max(1,Rows.count())*93);
        const float X=(W-Width)*.5f,Y=(H-Height)*.5f,L=X+24,R=X+Width-24;
        const float Top=Y+113,Bottom=Y+Height-18;
        if((Click&&!Inside(X,Y,Width,Height)) || Tap(R-32,Y+22,38,38)) {
            Click=false; OpenBoard(EBoardDialog::Closed); return;
        }
        Fill(0,0,W,H,Ink(0x02070e,.84f));
        Plate(X,Y,Width,Height,7,BoardInk::Edge);
        Plate(X+1,Y+1,Width-2,Height-2,6,Ink(0x061421));
        const auto Hue=Inside(R-32,Y+22,38,38)?Paper:BoardInk::Muted;
        for(int Sign:{1,-1}) Stroke(R-19,Y+41+6*Sign,R-7,Y+41-6*Sign,Hue,1.8f);
        MapText(BoardInk::Time(Game.now)+TEXT(" · CHOOSE A REQUIREMENT"),L,Y+26,10,1.1f,BoardInk::Amber);
        Label(TEXT("File a report"),L,Y+50,24,BoardInk::Text,5);
        Fill(L,Top-16,R-L,1,BoardInk::Edge);
        FBoardPaint Flow{*this,Top,Bottom,true};
        Flow.Scroll(X,Width,Board.DialogScroll,Board.DialogLimit);
        float At=Top-Board.DialogScroll;
        At+=Flow.Wrap(TEXT("Choose one requirement. Cite images you have exploited or record why you are withholding an assessment. Reports must arrive by the deadline (LTIOV)."),
            L,At,R-L,13,19,BoardInk::Muted)+18;
        if(!Rows.count()) Flow.Text(TEXT("No requirement has been issued yet."),L,At,14,BoardInk::Muted);
        for(const auto& Row:Rows.items()) {
            const int Goal=Game.target(Row["id"].s());
            if(Goal<0) continue;
            const bool Hot=Flow.Hit(L,At,R-L,87),Risk=Row["risk"].b(),Closed=Row["closed"].b();
            const int Rank=int(Row["priority"].n());
            const float Main=L+102,State=L+302;
            const auto HueText=Closed?BoardInk::Muted:BoardInk::Text;
            Flow.Box(L,At,R-L,87,Hot?BoardInk::Mint:BoardInk::Edge,4);
            Flow.Box(L+1,At+1,R-L-2,85,Hot?Ink(0x173847):Closed?Ink(0x091924):Ink(0x0a1f2d),3);
            if(Risk) Flow.Box(L,At,3,87,BoardInk::Amber);
            Flow.Box(L+13,At+33,77,21,Rank==1?Ink(0x543f45):Ink(0x544932),4);
            Flow.Box(L+14,At+34,75,19,Rank==1?Ink(0x29252b):Ink(0x282929),3);
            Flow.Text(TEXT("Priority ")+Num(Rank),L+51,At+36,11,Rank==1?BoardInk::Rust:BoardInk::Amber,2,1,72);
            Flow.Text(Row["id"].str(),Main,At+17,14,HueText,1);
            Flow.Text(Row["sector"].str(),Main+53,At+19,10,BoardInk::Aqua,2,0,137);
            Flow.Wrap(Row["title"].str(),Main,At+39,188,12,16,BoardInk::Muted,2);
            Flow.Text(Row["evidence"].str(),State,At+13,12,Row["exploited"].n()?BoardInk::Mint:BoardInk::Amber,5,0,210);
            Flow.Text(Row["status"].str(),State,At+34,12,Risk?BoardInk::Amber:BoardInk::Muted,0,0,210);
            Flow.Text(Row["due"].str(),State,At+55,12,BoardInk::Muted,0,0,210);
            Flow.Text(Row["action"].str()+TEXT("  →"),R-12,At+35,12,BoardInk::Mint,5,2,92);
            if(Flow.Press(L,At,R-L,87)) {
                OpenBoard(EBoardDialog::Closed);
                Pir=Goal; Board.FromReports=true; Page=Screen::Report;
                return;
            }
            At+=93;
        }
        Flow.Finish(X,Width,Board.DialogScroll,Board.DialogLimit,At);
        return;
    }
    const auto Q=View["subject"];
    const bool Brief=Kind==EBoardDialog::Requirement,Plan=Kind==EBoardDialog::Plan,Aircraft=Kind==EBoardDialog::Aircraft;
    const bool Dispatch=Kind==EBoardDialog::Dispatch,Replay=(Plan||Aircraft)&&Game.now<Game.highWater;
    const bool Mate=Q["mate"].has(),Moving=Q["estimate"].object();
    const float Pad=Brief?27:31,Width=FMath::Min(W-44,Brief?780.f:Dispatch?760.f:960.f);
    const float Wanted=Brief?573+(Moving?62:0)+(Mate?96:0)+(!Q["issue"].str().IsEmpty()?64:0):Dispatch?722:790;
    const float Height=FMath::Min(H-46,Replay?250.f:Wanted);
    const float X=(W-Width)*.5f,Y=(H-Height)*.5f,L=X+Pad,R=X+Width-Pad,Span=R-L;
    const float Top=Y+(Brief?111:132),Bottom=Y+Height-(Brief?90:15);
    const float CloseX=R-15,CloseY=Y+(Brief?38:41);
    if((Click&&!Inside(X,Y,Width,Height)) || Tap(CloseX-19,CloseY-19,38,38)) {
        Click=false; OpenBoard(EBoardDialog::Closed); return;
    }
    Fill(0,0,W,H,Ink(0x02070e,.84f));
    Plate(X,Y,Width,Height,7,BoardInk::Edge);
    Plate(X+1,Y+1,Width-2,Height-2,6,Ink(0x041321));
    const auto Hue=Inside(CloseX-19,CloseY-19,38,38)?Paper:BoardInk::Muted;
    for(int Sign:{1,-1}) Stroke(CloseX-6,CloseY+6*Sign,CloseX+6,CloseY-6*Sign,Hue,1.8f);
    FString Title,Context;
    if(Plan||Brief) {
        Title=Q["id"].str()+TEXT(" · ")+Q["title"].str();
        Context=(Plan?FString(TEXT("TASKING & SENSORS")):TEXT("PRIORITY ")+Num(int(Q["priority"].n()))+TEXT(" · ")+Q["sector"].str().ToUpper())
             +TEXT(" · LTIOV ")+Q["due"].str();
    } else if(Aircraft) {
        Title=View["plane"]["title"].str(); Context=TEXT("TASK THIS AIRCRAFT · ")+BoardInk::Time(Game.now);
    } else {
        Title=Dispatch?TEXT("Task an aircraft"):TEXT("Operate a sensor");
        Context=BoardInk::Time(Game.now)+(Dispatch?TEXT(" · CHOOSE AN AIRCRAFT"):TEXT(" · COLLECTORS"));
    }
    Label(Context,L,Y+(Brief?25:35),10,BoardInk::Amber,2,0,Span-56);
    Label(Title,L,Y+(Brief?51:58),24,BoardInk::Text,5,0,Span-56);
    Fill(L,Top-(Brief?14:23),Span,1,BoardInk::Edge);
    FBoardPaint Flow{*this,Top,Bottom,true};
    if(Replay) {
        Flow.Text(TEXT("Reviewing the past. Return to the latest time to task, collect or report."),L,Top+3,14,BoardInk::Muted);
        if(Flow.Button(TEXT("Return to ")+BoardInk::Time(Game.highWater),L,Top+47,195,40,1,13)) {
            ReturnToLatest(); Board.Revision=-1;
        }
        return;
    }
    Flow.Scroll(X,Width,Board.DialogScroll,Board.DialogLimit);
    if(Plan||Aircraft) {
        if(Plan && Q["closed"].b()) Flow.Text(TEXT("The LTIOV has passed."),L,Top+6,14,BoardInk::Amber);
        else Tasking(L,Top,Span);
        return;
    }
    float At=Top-Board.DialogScroll;
    if(Brief) {
        At+=Flow.Wrap(Q["question"].str(),L,At,Span,17,25,BoardInk::Text,4,5)+18;
        if(!Q["issue"].str().IsEmpty())
            At+=Flow.Wrap(TEXT("Original J2 message   ")+Q["issue"].str(),L,At,Span,13,18,BoardInk::Muted)+12;
        if(!Q["update"].str().IsEmpty())
            At+=Flow.Wrap(Q["update"].str(),L,At,Span,13,18,BoardInk::Amber)+12;
        if(Mate) {
            Flow.Box(L,At,Span,82,Ink(0x102532),4);
            Flow.Text(Q["id"].str()+TEXT(" · ")+Q["part"].str(),L+14,At+16,14,Paper,5,0,Span-325);
            if(Flow.Button(TEXT("Other part · ")+Q["mate"].str()+TEXT(" · ")+Q["other"].str()+TEXT("  →"),R-288,At+9,275,31,2)) {
                OpenBoard(Kind,Game.target(Q["mate"].s())); return;
            }
            Flow.Text(Q["harbour"].b()?TEXT("Compare the ships at the berths with any you find offshore."):
                TEXT("Check the channel entrance and look for the reported line near its estimated position."),
                L+14,At+51,13,BoardInk::Muted,0,0,Span-28);
            At+=96;
        }
        Flow.Box(L,At,Span-6,1,BoardInk::Hair);
        Flow.Text(TEXT("AREA OF INTEREST · ")+Q["sector"].str().ToUpper(),L,At+23,10,BoardInk::Steel,2);
        if(!Moving) {
            Flow.Text(TEXT("Fixed site"),L,At+45,13,BoardInk::Text,1);
            const double Lat=Q["lat"].n(),Lon=Q["lon"].n();
            Flow.Text(FString::Printf(TEXT("%.3f°%s   %.3f°%s"),FMath::Abs(Lat),Lat>=0?TEXT("N"):TEXT("S"),FMath::Abs(Lon),Lon>=0?TEXT("E"):TEXT("W")),L+78,At+45,13,BoardInk::Muted);
            At+=84;
        } else {
            At+=45;
            At+=Flow.Wrap(Q["estimate"]["message"].str(),L,At,Span-8,13,19,BoardInk::Muted,7)+13;
        }
        const float Half=(Span-6)*.5f;
        Flow.Box(L,At,Span-6,178,BoardInk::Edge,4);
        auto Cell=[&](int N,FString Caption,FString Value,FString Sub,bool Late=false) {
            const float CX=L+(N%2)*Half,CY=At+(N/2)*89;
            Flow.Box(CX+1,CY+1,Half-1,88,Ink(0x021524));
            Flow.Text(Caption,CX+16,CY+14,11,BoardInk::Steel,5,0,Half-30);
            Flow.Text(Value,CX+16,CY+35,13,Late?BoardInk::Rust:BoardInk::Text,1,0,Half-30);
            Flow.Text(Sub,CX+16,CY+57,12,BoardInk::Muted,0,0,Half-30);
        };
        Cell(0,TEXT("REPORTING WINDOW"),Q["issued"].str()+TEXT(" – ")+Q["due"].str(),Q["left"].str(),Q["closed"].b());
        Cell(1,TEXT("INFORMATION NEEDED · ")+Q["asks"].str().ToUpper(),Q["level"].str().ToUpper()+TEXT(" · ")+Q["tier"].str()+TEXT(" resolution"),Q["resolution"].str());
        Cell(2,TEXT("IMAGERY"),Q["inventory"].str(),Q["lastShot"].str());
        Cell(3,TEXT("REPORT STATUS"),Q["status"].str(),Q["latest"].str(),Q["late"].b());
        At+=194;
        const FString Guide=Q["level"].s()=="target"?TEXT("Look for fine details that establish the exact position and layout of the activity."):
            Q["level"].s()=="identify"?TEXT("Look for a clear outline and enough detail to identify the subject or activity."):
            TEXT("Look for distinguishing features that separate the subject from similar types.");
        At+=Flow.Wrap(Guide+TEXT(" Keep at least 60% of the subject visible. A partially obscured image may only establish presence."),
            L,At,Span-6,13,21,BoardInk::Muted);
        Fill(L,Bottom+8,Span,1,BoardInk::Hair);
        FBoardPaint Actions{*this,Bottom,Y+Height,true};
        if(!Q["closed"].b() && Actions.Button(TEXT("Tasking & Sensors · ")+Q["id"].str()+TEXT("  →"),R-200,Bottom+23,200,46,1,13)) {
            OpenBoard(EBoardDialog::Plan,Board.Subject); return;
        }
    } else {
        const auto Intro=Dispatch?TEXT("Aircraft reserve fuel for the flight home. After landing they need time for fuel and maintenance. Satellite passes follow their orbits automatically."):
            TEXT("Aircraft show the airfield and the first 60 seconds after liftoff. During transit, the console waits for a PIR to come into sensor range. Satellite feeds follow their orbits.");
        At+=Flow.Wrap(Intro,L,At,Span,13,19,BoardInk::Muted)+16;
        for(int Group=0;Group<(Dispatch?1:2);++Group) {
            if(!Dispatch) {
                Flow.Text(Group?TEXT("SATELLITES · AUTOMATIC ORBITS"):TEXT("AIRCRAFT"),L,At,11,BoardInk::Steel,2);
                At+=23;
            }
            int Column=0;
            const float Cell=Dispatch?Span:(Span-10)*.5f;
            for(auto Row:View[Group?"satellites":"planes"].items()) {
                const int Index=Game.collector(Row["id"].s());
                if(Index<0) continue;
                const float CX=L+Column*(Cell+10);
                Flow.Box(CX,At,Cell,63,Flow.Hit(CX,At,Cell,63)?Ink(0x173545):Ink(0x112532),4);
                Flow.Text(Row["name"].str(),CX+15,At+11,14,Paper,1,0,Cell-120);
                if(Dispatch) {
                    Flow.Text(Row["type"].str()+TEXT(" · ")+Row["profiles"].str(),CX+15,At+34,12,BoardInk::Muted,0,0,Cell-330);
                    Flow.Text(Row["dispatch"].str(),R-99,At+11,13,Paper,5,2,210);
                    Flow.Text(Row["home"].str(),R-99,At+35,11,BoardInk::Muted,0,2,210);
                    Flow.Text(Row["word"].str()+TEXT("  →"),R-14,At+23,13,BoardInk::Aqua,5,2,74);
                } else {
                    Flow.Text(Row["feed"].str(),CX+Cell-15,At+11,12,BoardInk::Aqua,5,2);
                    Flow.Text(Row["detail"].str(),CX+15,At+34,12,BoardInk::Muted,0,0,Cell-30);
                }
                if(Flow.Press(CX,At,Cell,63)) {
                    if(Dispatch) { if(!Row["lost"].b()) OpenBoard(EBoardDialog::Aircraft,-1,Index); }
                    else { OpenBoard(EBoardDialog::Closed); OpenSensor(Index); }
                    return;
                }
                if(Dispatch || Column==1) { At+=71; Column=0; } else ++Column;
            }
            At+=Column?84:13;
        }
    }
    Flow.Finish(X,Width,Board.DialogScroll,Board.DialogLimit,At);
}

// L and Top are the body origin inside the fixed dialog frame.
void ACoralHUD::Tasking(float L,float Top,float Width)
{
    const auto View=Board.View,Q=View["subject"];
    const bool Plan=Board.Dialog==EBoardDialog::Plan;
    const float Offset=Board.DialogScroll,R=L+Width,Bottom=H-(Top-132)-15;
    FBoardPaint Flow{*this,Top,Bottom,true};
    float At=Top-Offset;
    bool JumpPlanes=false,JumpSats=false;
    float FlightTop=At,PassTop=At;
    if(Plan) {
        At+=Flow.Wrap(Q["question"].str(),L,At,Width,13,19,BoardInk::Text,4)+14;
        float Left=L;
        auto Tag=[&](const FString& Value) {
            const float Size=FMath::Min(Width,TextWidth(Value,12)+20);
            if(Left+Size>R) { At+=34; Left=L; }
            Flow.Box(Left,At,Size,27,BoardInk::Edge,3);
            Flow.Box(Left+1,At+1,Size-2,25,Ink(0x041321),2);
            Flow.Text(Value,Left+10,At+6,12,BoardInk::Text,0,0,Size-18);
            Left+=Size+8;
        };
        Tag(TEXT("Priority ")+Num(int(Q["priority"].n())));
        Tag(Q["level"].str()+TEXT(" · ")+Q["tier"].str()+TEXT(" resolution"));
        Tag(Q["left"].str());
        if(!Q["update"].str().IsEmpty()) Tag(Q["update"].str());
        At+=41;
        for(const auto& ID:View["available"].items()) {
            const int Index=Game.collector(ID.s());
            if(Index<0) continue;
            if(Flow.Button(Utf(Game.assets[Index].id)+TEXT(" · target in reach · operate the sensor"),L,At,369,35,1,12,5)) {
                OpenBoard(EBoardDialog::Closed); OpenSensor(Index); return;
            }
            At+=45;
        }
        JumpPlanes=Flow.Button(TEXT("Aircraft   ↓"),L,At,108,31,0,12,6);
        JumpSats=Flow.Button(TEXT("Satellite passes   ↓"),L+116,At,154,31,0,12,11);
        if(Q["mate"].has() && Flow.Button(TEXT("Other part · ")+Q["mate"].str()+TEXT(" · ")+Q["other"].str()+TEXT("  →"),L+278,At,282,31)) {
            OpenBoard(EBoardDialog::Plan,Game.target(Q["mate"].s())); return;
        }
        At+=54;
        FlightTop=At;
        Flow.Caption(TEXT("AIRCRAFT · SELECT AN ORBIT TO TASK"),L,At);
        At+=22;
    } else {
        At+=Flow.Wrap(View["plane"]["note"].str(),L,At,Width,13,19,BoardInk::Muted)+17;
        if(!View["routes"].count()) Flow.Text(TEXT("No requirement is open."),L,At,13,BoardInk::Muted);
    }
    // New requirements can arrive between draws. Retain expanded forecasts
    // by PIR, aircraft and profile, never by their visual position.
    TSet<FString> ExpandedRows;
    // The clock can cross a PIR issue or deadline between input polling
    // and this draw. An action must also have been under the pointer on
    // the previous draw, with the same PIR, aircraft, profile and command.
    const auto PriorOrders=MoveTemp(Board.OrderButtons);
    auto OrderButton=[&](const FString& Route,const FString& Command,float X,float Y,float WidthPx,float HeightPx,int Style,float Size) {
        if(!Flow.Visible(Y,HeightPx)) return false;
        const bool Pressed=Flow.Button(Command,X,Y,WidthPx,HeightPx,Style,Size);
        if(Style==3) return false;
        const FString Key=Route+TEXT("/")+Command;
        Board.OrderButtons.Add(Key,FVector4f(X,Y,WidthPx,HeightPx));
        if(!Pressed) return false;
        const auto* Rect=PriorOrders.Find(Key);
        if(Rect && Inside(Rect->X,Rect->Y,Rect->Z,Rect->W)) return true;
        Say(TEXT("Tasking changed. Check the current order before confirming."));
        return false;
    };
    for(auto Row:View["routes"].items()) {
        const int Index=Game.collector(Row["id"].s()),Goal=Game.target(Row["pir"].s());
        if(Index<0 || Goal<0) continue;
        if(!Plan) {
            Flow.Text(Row["pir"].str(),L,At,14,Paper,1);
            Flow.Text(TEXT("Priority ")+Num(int(Row["priority"].n())),L+63,At,13,BoardInk::Amber);
            Flow.Text(Row["request"].str(),L+155,At,14,BoardInk::Text,5,0,Width-345);
            Flow.Text(TEXT("LTIOV ")+Row["due"].str(),R,At+1,12,BoardInk::Aqua,2,2);
            At+=27;
            At+=Flow.Wrap(Row["question"].str(),L,At,Width,13,19,BoardInk::Muted,4)+12;
        }
        Flow.Box(L,At,Width,39,Ink(0x091f30),4);
        Flow.Text(Row["name"].str(),L+15,At+10,14,Paper,1);
        Flow.Text(Row["type"].str(),L+29+TextWidth(Row["name"].str(),14,1),At+12,12,BoardInk::Muted,0,0,Width*.35f);
        Flow.Text(Row["route"].str(),R-15,At+13,11,BoardInk::Aqua,2,2,Width*.5f);
        At+=39;
        const FString Route=Row["pir"].str()+TEXT("/")+Row["id"].str();
        for(const auto& Option:Row["options"].items()) {
            const FString Forecast=Route+TEXT("/")+Option["profile"].str();
            const bool Same=Option["same"].b(),Blocked=!Option["blocked"].str().IsEmpty(),Fuel=Option["fuel"].b() && !Same;
            const bool Allowed=!Blocked&&!Same,Hold=Allowed&&Option["canHold"].b();
            const auto Tone=Same?BoardInk::Mint:BoardInk::Tone(Option);
            const float Start=At,Left=L+19,ActionX=R-154,TextSpace=ActionX-Left-21;
            Flow.Box(L,At,Width,1,BoardInk::Hair);
            const FString Name=Option["label"].str();
            Flow.Text(Name,Left,At+12,13,BoardInk::Text,1,0,TextSpace*.57f);
            const float StatusX=Left+FMath::Min(TextSpace*.57f,TextWidth(Name,13,1))+12;
            Flow.Text(Same?TEXT("Already tasked"):Option["status"].str(),StatusX,At+13,12,Tone,5,0,ActionX-StatusX-20);
            if(!Allowed) {
                At+=35;
                if(Blocked&&!Same) At+=Flow.Wrap(Option["blocked"].str(),Left,At,TextSpace,12,17,BoardInk::Muted)+8;
                At=FMath::Max(Start+64,At+6);
            } else {
                const float Delta=TextSpace*.25f;
                auto Metric=[&](int I,const FString& Head,const FString& Main,const FString& Sub) {
                    const float CX=Left+I*Delta+(I>0?10:0);
                    if(I) Flow.Box(CX-10,At+39,1,57,BoardInk::Hair);
                    Flow.Text(Head,CX,At+40,11,BoardInk::Muted,0,0,Delta-12);
                    Flow.Text(Main,CX,At+59,13,I==3?BoardInk::Amber:Paper,2,0,Delta-12);
                    Flow.Text(Sub,CX,At+78,11,BoardInk::Muted,0,0,Delta-12);
                };
                Metric(0,TEXT("Arrival"),Option["arrival"].str(),Option["distance"].str());
                Metric(1,Option["mode"].str()+TEXT(" resolution"),Option["gsd"].str(),Option["clear"].str());
                Metric(2,TEXT("Time to collect"),Option["duration"].str(),Option["cutoff"].str());
                Metric(3,TEXT("Engagement risk"),Option["ingress"].str(),Option["risk"].str());
                At+=103;
                for(auto Key:{"runway","search","alert","warning"}) {
                    const auto Extra=Option[Key].str();
                    if(!Extra.IsEmpty()) At+=Flow.Wrap(Extra,Left,At,TextSpace,12,17,
                        FCStringAnsi::Strcmp(Key,"runway")==0?BoardInk::Muted:BoardInk::Amber)+5;
                }
                const bool Expanded=Board.Forecasts.Contains(Forecast),Hot=Flow.Hit(Left,At,235,25);
                Flow.Text(Expanded?TEXT("−  Sensor limits, fuel and risk"):TEXT("+  Sensor limits, fuel and risk"),
                    Left,At+5,12,Hot?Paper:BoardInk::Aqua,5);
                if(Flow.Press(Left,At,235,25)!=Expanded) ExpandedRows.Add(Forecast);
                At+=26;
                if(Expanded) {
                    for(const auto& Sensor:Option["limits"].items())
                        At+=Flow.Wrap(Sensor.str(),Left,At,TextSpace,12,17,BoardInk::Text)+4;
                    for(auto Key:{"height","cloud","fuelLimit","consequences","why"}) {
                        const auto Extra=Option[Key].str();
                        if(!Extra.IsEmpty()) At+=Flow.Wrap(Extra,Left,At,TextSpace,12,17,BoardInk::Muted)+4;
                    }
                }
                At+=12;
            }
            Flow.Box(L,Start,4,At-Start,Tone);
            Flow.Box(R-1,Start,1,At-Start,BoardInk::Hair);
            const float ActionY=Start+(At-Start-(Hold?77:37))*.5f;
            const auto Verb=Same?TEXT("Tasked"):Fuel?TEXT("Return for fuel"):Blocked?TEXT("Unavailable"):
                Row["retask"].b()?TEXT("Retask"):TEXT("Launch");
            const bool Clicked=OrderButton(Forecast,Verb,ActionX,ActionY,Same?66:138,37,Allowed?1:Fuel?2:3,13);
            if(Same && Flow.Button(TEXT("Sensor"),ActionX+71,ActionY,67,37,2)) {
                Pir=Goal; OpenBoard(EBoardDialog::Closed); OpenSensor(Index); return;
            }
            const bool Stay=Hold && OrderButton(Forecast,TEXT("Hold at datum, no search"),ActionX,ActionY+43,138,34,0,10);
            if(Clicked || Stay) {
                Asset=Index; Pir=Goal; Orbital=false; Standoff=Option["profile"].s()=="standoff";
                if(Fuel) { Game.recall(Index,true); Notify(); Board.Revision=-1; return; }
                Game.select(Pir,Asset,true);
                Game.holdDatum=Stay;
                const bool Accepted=Game.task(Asset,Pir,Standoff);
                Game.holdDatum=false;
                Board.Revision=-1; Notify();
                if(Accepted && (PlayerOwner->IsInputKeyDown(EKeys::LeftShift)||PlayerOwner->IsInputKeyDown(EKeys::RightShift))) {
                    OpenBoard(EBoardDialog::Closed); Rate=1; OpenSensor(Asset);
                }
                return;
            }
        }
        Flow.Box(L,At,Width,1,BoardInk::Hair);
        if(!Row["recall"].str().IsEmpty()) {
            if(OrderButton(Route,Row["recall"].str(),R-161,At+9,146,30,2,12)) {
                Game.recall(Index); Notify(); Board.Revision=-1; return;
            }
            At+=48;
        }
        At+=Plan?11:27;
    }
    Board.Forecasts=MoveTemp(ExpandedRows);
    if(Plan) {
        At+=16; PassTop=At;
        // A satellite selected in Operations is a one-shot navigation
        // request. Never change the clock or reorder the eight windows.
        int Requested=Board.Collector;
        if(Requested>=0) { Board.Collector=-1; JumpSats=true; }
        Flow.Caption(TEXT("SATELLITES · AUTOMATIC ORBITS"),L,At);
        At+=22;
        At+=Flow.Wrap(TEXT("Open the sensor during a pass. Delivery assumes you capture at the first opportunity. GSD is metres per pixel. CFLOS is the chance of a clear view through cloud."),
            L,At,Width,13,19,BoardInk::Muted)+10;
        const float Col[]={.013f,.199f,.415f,.546f,.716f,.793f,1.f};
        const TCHAR* HeaderText[]={TEXT("Satellite"),TEXT("Pass · UTC"),TEXT("Delivery"),TEXT("Best GSD"),TEXT("CFLOS"),TEXT("Counter-space")};
        Flow.Box(L,At,Width,30,Ink(0x091f30));
        for(int I=0;I<6;++I) Flow.Text(HeaderText[I],L+Width*Col[I],At+7,12,BoardInk::Muted,5);
        At+=30;
        if(!View["passes"].count()) Flow.Text(TEXT("No further satellite access."),L,At+8,13,BoardInk::Muted);
        for(auto Row:View["passes"].items()) {
            const auto ID=Row["id"].str();
            const int Index=Game.collector(Row["asset"].s());
            if(Index<0) continue;
            if(Index==Requested) {
                PlannedPass=ID; PassTop=At; Requested=-1;
            }
            const bool Down=Row["down"].b(),Late=Row["late"].b(),Selected=ID==PlannedPass;
            const auto Hue=Down||Late?BoardInk::Rust:BoardInk::Text;
            const float RowHeight=59;
            if(Selected||Flow.Hit(L,At,Width,RowHeight)) Flow.Box(L,At,Width,RowHeight,Ink(0x132c3c));
            Flow.Box(L,At,3,RowHeight,BoardInk::Tone(Row["fit"]));
            auto Data=[&](int I,const FString& Main,const FString& Sub,bool Past=false) {
                const float CX=L+Width*Col[I],Space=Width*(Col[I+1]-Col[I])-9;
                Flow.Text(Main,CX,At+8,12,Hue,I==0?1:I==1?2:5,0,Space);
                Flow.Wrap(Sub,CX,At+26,Space,10,13,Past?BoardInk::Rust:BoardInk::Muted,2);
            };
            Data(0,Row["name"].str(),Row["mode"].str()+TEXT(" · ")+Row["provider"].str());
            Data(1,Clock(FMath::CeilToDouble(Row["start"].n())).Left(8)+TEXT("–")+Clock(Row["end"].n()).Left(8),
                Row["elev"].str()+TEXT(" best")+(Row["recovered"].b()?TEXT(" · after recovery"):TEXT(""))+
                (Late?TEXT(" · after LTIOV"):TEXT(""))+(Row["provisional"].b()?TEXT(" · provisional"):TEXT("")));
            Data(2,Row["delivery"].str(),Down?TEXT(""):Row["deliveryLate"].b()?TEXT("After deadline"):Row["delay"].n()?TEXT("Estimated"):TEXT(""),Row["deliveryLate"].b());
            Data(3,Row["gsd"].str(),Row["fit"]["text"].str());
            Data(4,Row["clear"].str(),TEXT(""));
            Data(5,Down?Row["why"].str():Row["risk"].str(),Down?TEXT(""):Row["site"].str());
            if(Flow.Press(L,At,Width,RowHeight)) {
                Asset=Index; Orbital=true; PlannedPass=Selected?FString():ID;
                Game.select(Pir,Asset,true); Game.refresh(true);
                if(!Selected) Board.DialogScroll=FMath::Max(Offset,At+Offset+RowHeight+54-Bottom);
                return;
            }
            At+=RowHeight;
            if(Selected) {
                Flow.Box(L,At,Width,49,Ink(0x132c3c));
                const int Style=Down||Late?3:1;
                const bool First=Flow.Button(Game.now>=Row["start"].n()?TEXT("In access"):TEXT("First access"),L+12,At+4,128,34,Style);
                const bool Best=Flow.Button(TEXT("Best look"),L+149,At+4,114,34,Style==3?3:0);
                if(Flow.Button(TEXT("Sensor"),R-125,At+4,112,34,2)) {
                    OpenBoard(EBoardDialog::Closed); OpenSensor(Index); return;
                }
                if(First||Best) {
                    if(Game.now<Game.highWater || !Game.open(Pir)) return;
                    const auto Offer=Game.request(wf::obj({{"op","passOffer"},{"pir",Row["pir"]},{"asset",Row["asset"]},{"id",Row["id"]},{"t",Game.now}}))["window"];
                    const auto When=Offer[First?"first":"best"];
                    if(!When.has() || When.n()<Game.now || When.n()>=Game.pirs[Pir].deadline) {
                        Say(TEXT("Access changed. Check the current pass.")); Board.Revision=-1; return;
                    }
                    OpenBoard(EBoardDialog::Closed); Advance(When.n()); Rate=1; OpenSensor(Index); return;
                }
                At+=49;
            }
            Flow.Box(L,At-1,Width,1,BoardInk::Hair);
        }
        if(Requested>=0) Say(TEXT("This satellite has no pass in the next eight windows."));
    }
    Flow.Finish(L-31,Width+62,Offset,Board.DialogLimit,At+12);
    if(JumpPlanes||JumpSats) Board.DialogScroll=FMath::Clamp(Offset+(JumpSats?PassTop:FlightTop)-Top,0.f,Board.DialogLimit);
}
