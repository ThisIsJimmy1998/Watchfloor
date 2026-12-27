// A presentation over the desk. The watch stays in the same slot and on
// the same map. The transcript remains available in Watch log / Briefing.
void ACoralHUD::OpenMission(bool FirstWatch)
{
    if(Mission.Active || !Started || Pending>=0) return;
    Mission={};
    Mission.Data=Game.request(wf::obj({{"op","brief"}}))["briefing"];
    const auto Speakers=Mission.Data["speakers"];
    if(Speakers.count()!=3)
    {
        if(FirstWatch) PanelClosed=false;
        else OpenLogTab(4);
        return;
    }
    for(int I=0;I<Speakers.count();++I)
    {
        const FString Words=Speakers[I]["line"].str();
        Mission.Sequence.Add(*Words,Words.Len());
    }
    TArray<uint8> Bytes;
    if(FFileHelper::LoadFileToArray(Bytes,*(FPaths::ProjectContentDir()/TEXT("Art/cast.png"))) && !Bytes.IsEmpty())
        MissionFace=FImageUtils::ImportBufferAsTexture2D(Bytes);
    Mission.Fresh=FirstWatch;
    Mission.Active=Mission.Opening=true;
    Click=Dragging=Chart.Pick.Waiting=false;
}

void ACoralHUD::DrawMission(float Delta)
{
    auto& Cue=Mission.Sequence;
    const bool Accept=!Mission.Opening && (Preview || FSlateApplication::Get().IsActive());
    if(!Mission.Opening) Cue.Tick(Delta*1000.,Accept);
    Mission.Opening=false;
    if(!Accept) Click=false;
    const auto Key=[&](FKey K) {return Accept && PlayerOwner->WasInputKeyJustPressed(K);};
    const auto Speakers=Mission.Data["speakers"];
    const int At=Cue.Index;
    const auto Person=Speakers[At];
    const bool Live=Cue.Receiving();
    const WatchMission::FLayout L(W,H);
    const float X=L.X,Y=L.Y,R=X+L.Span,Top=L.Top,Base=Top+L.Body;
    const auto Aqua=Ink(0x9df4ef);
    enum { Forward, Playback, ExitBrief, Speaker, Backwards=Speaker+3 };
    int Action=INDEX_NONE;
    if(Key(EKeys::Tab))
    {
        const int Dir=PlayerOwner->IsInputKeyDown(EKeys::LeftShift) || PlayerOwner->IsInputKeyDown(EKeys::RightShift)?-1:1;
        do { Mission.Tab=(Mission.Tab+Dir+Backwards+1)%(Backwards+1); } while(!At && Mission.Tab==Backwards);
        Mission.Keyboard=true;
    }
    auto Control=[&](int ID,const FString& Title,float Left,float Vertical,float Span,float Depth,int Style)
    {
        if(Mission.Keyboard && Mission.Tab==ID)
            Plate(Left-3,Vertical-3,Span+6,Depth+6,7,Gold);
        if(Button(Title,Left,Vertical,Span,Depth,Style,16)) Action=ID;
    };
    Fill(0,0,W,H,Ink(0x06141e));
    MapIcons(X+17,Y+24,2,Aqua,1.36f);
    MapText(TEXT("WATCHFLOOR"),X+44,Y+11,21,2.8f,Paper,3);
    Fill(X+245,Y+8,1,32,Rule);
    Label(Mission.Data["title"].str()+TEXT("    /    MISSION BRIEFING"),X+276,Y+14,16,Fog,2,0,L.Span-754);
    Control(Playback,Cue.Running?TEXT("Stop briefing"):Cue.Finished?TEXT("Replay briefing"):TEXT("Play briefing"),R-438,Y,177,48,0);
    Control(ExitBrief,TEXT("Skip to live exercise    Esc"),R-248,Y,248,48,0);

    Fill(X-1,Top-1,L.Span+2,L.Body+2,Rule);
    Fill(X,Top,L.Span,L.Body,Panel);
    // The three original portraits each occupy a full third of the atlas.
    // Match the 37% vertical crop of cast.css without crossing a seam.
    const auto Portrait=[&](int I,float Left,float Vertical,float Span,float Depth,float Light)
    {
        if(!MissionFace) { MapIcons(Left+Span/2,Vertical+Depth/2,2,Aqua,Span*.014f); return; }
        const float V=508.f*Depth/(1024.f*Span);
        DrawTexture(MissionFace,Left*S,Vertical*S,Span*S,Depth*S,(I*512.f+2)/1536.f,
            (1.f-V)*.37f,508.f/1536.f,V,FLinearColor(Light,Light,Light,1));
    };
    Portrait(At,X,Top,L.Picture,L.Body,1);
    Fill(X+L.Picture,Top,1,L.Body,Rule);
    for(int I=0;I<32;++I)
    {
        Fill(X,Top+I*3,L.Picture,3,Ink(0x020c14,.64f*(1-I/32.f)));
        Fill(X,Base-(I+1)*5,L.Picture,5,Ink(0x020d15,.93f*(1-I/32.f)));
    }
    Plate(X+22,Top+22,168,31,4,Ink(0x041921,.88f));
    Disc(X+37,Top+37,3.5f,Aqua);
    Label(Live?TEXT("RECEIVING"):TEXT("CHANNEL OPEN"),X+49,Top+29,14,Aqua,2);
    Label(TEXT("CH  ")+Zero(At+1),X+L.Picture-23,Top+27,17,Paper,2,2);
    for(int I=0;I<39;++I)
    {
        const float Amplitude=.12f+.85f*FMath::Abs(FMath::Sin(I*2.4f)*FMath::Sin(I*.37f));
        const float Length=Amplitude*(Live?22.f+10.f*FMath::Sin(float(Cue.Age)*.008f+I*.87f):11.f);
        Fill(X+24+I*4,Base-42-Length*.5f,2,Length,Aqua);
    }
    const FString Status=Live?TEXT("TRANSMITTING   /   ENTER SHOWS ALL"):
        Cue.Running && !Cue.Last()?TEXT("NEXT SPEAKER FOLLOWS"):TEXT("END OF TRANSMISSION");
    Label(Status,X+195,Base-50,13,Paper,2,0,L.Picture-212);

    const float Copy=X+L.Picture+54, Column=R-Copy-54;
    Label(Person["role"].str().ToUpper(),Copy,Top+46,16,Aqua,2,0,Column-242);
    Label(TEXT("TRANSMISSION   ")+Zero(At+1)+TEXT(" / ")+Zero(Cue.Count()),R-54,Top+46,15,Fog,2,2,228);
    Label(Person["name"].str(),Copy,Top+82,55,Paper,5,0,Column);
    // Wrap complete sentences once so revealing a new word cannot move
    // earlier words. Resize and changes of speaker invalidate these breaks.
    if(Mission.Wrapped!=At || Mission.Width!=Column || Mission.Scale!=S)
    {
        Mission.Wrapped=At; Mission.Width=Column; Mission.Scale=S;
        TArray<FString> Words;
        Person["line"].str().ParseIntoArrayWS(Words);
        for(int Size=25;Size>=16;--Size)
        {
            Mission.Lines.Reset();
            Mission.Font=Size;
            FString Line;
            for(const auto& Word:Words)
            {
                const FString Test=Line.IsEmpty()?Word:Line+TEXT(" ")+Word;
                if(!Line.IsEmpty() && TextWidth(Test,Size,0)>Column-14)
                { Mission.Lines.Add(Line); Line=Word; }
                else Line=Test;
            }
            if(!Line.IsEmpty()) Mission.Lines.Add(Line);
            if(Mission.Lines.Num()*Size*1.4f<=250.f) break;
        }
    }
    int Shown=Cue.Visible();
    float Pen=Top+171;
    for(const FString& Line:Mission.Lines)
    {
        const auto Part=Line.Left(Shown);
        Label(Part,Copy,Pen,Mission.Font,Ink(0xd4e3eb),0,0,Column);
        if(Shown<=Line.Len())
        {
            if(Live) Fill(Copy+TextWidth(Part,Mission.Font,0)+3,Pen+3,2,Mission.Font,Aqua);
            break;
        }
        Shown-=Line.Len()+1;
        Pen+=Mission.Font*1.4f;
    }
    if(Cue.Last() && !Live)
    {
        const TCHAR* Steps[]={TEXT("Requirements"),TEXT("Tasking & Sensors"),TEXT("Imagery"),TEXT("Report")};
        float Left=Copy;
        for(int I=0;I<4;++I)
        {
            Disc(Left+12,Top+454,11,Aqua);
            Label(Num(I+1),Left+12,Top+445,14,Navy,1,1);
            Label(Steps[I],Left+32,Top+444,16,Paper,5);
            Left+=TextWidth(Steps[I],16,5)+65;
        }
    }
    Fill(Copy,Base-147,Column,1,Rule);
    Label(Person["label"].str(),Copy,Base-123,14,Aqua,2);
    Label(Person["still"].str(),Copy,Base-95,29,Paper,5,0,Column);
    Label(Person["note"].str(),Copy,Base-48,14,Fog,2,0,Column);
    if(Tap(X,Top,L.Span,L.Body)) Cue.Reveal();

    for(int I=0;I<Cue.Count();++I)
    {
        const float Left=X+I*L.Chapter;
        const bool Hover=Inside(Left,L.Bottom,L.Chapter-10,66);
        const auto Accent=Mission.Keyboard && Mission.Tab==Speaker+I?Gold:At==I?Aqua:Hover?Ice:Rule;
        Plate(Left,L.Bottom,66,66,3,Accent);
        Portrait(I,Left+2,L.Bottom+2,62,62,At==I||Hover?1.f:.58f);
        Label(Speakers[I]["name"].str(),Left+80,L.Bottom+7,18,At==I||Hover?Aqua:Paper,5,0,L.Chapter-96);
        Label(Speakers[I]["role"].str(),Left+80,L.Bottom+36,14,Fog,0,0,L.Chapter-96);
        if(Tap(Left,L.Bottom,L.Chapter-10,66)) Action=Speaker+I;
    }
    if(At>0) Control(Backwards,TEXT("<"),R-344,L.Bottom,60,66,0);
    Control(Forward,Cue.Last()?TEXT("Enter the watchfloor    >"):TEXT("Continue briefing    >"),R-272,L.Bottom,272,66,1);
    if(Key(EKeys::Escape)) Action=ExitBrief;
    else if(Key(EKeys::Left)) Action=Backwards;
    else if(Key(EKeys::Right)) Action=Forward;
    else if(Key(EKeys::SpaceBar) || Key(EKeys::Enter)) Action=Mission.Tab;
    if(Action==INDEX_NONE) return;
    if(Click || PlayerOwner->WasInputKeyJustPressed(EKeys::LeftMouseButton)) Mission.Keyboard=false;
    if(!Mission.Keyboard) Mission.Tab=Forward;
    if(Action==Playback) Cue.Play();
    else if(Action==Backwards) Cue.Previous();
    else if(Action>=Speaker && Action<Backwards) Cue.Choose(Action-Speaker);
    else if(Action==ExitBrief || Cue.Advance())
    {
        if(Mission.Fresh) { PanelClosed=false; Board.Scroll=0; }
        Mission={}; MissionFace=nullptr; Click=false;
        return;
    }
    if(!Cue.Index && Mission.Tab==Backwards) Mission.Tab=Forward;
}
