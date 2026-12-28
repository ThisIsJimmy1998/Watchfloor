// The conference has its own media clock. No collection time elapses while
// it is on screen, including a replay opened from the map.
void ACoralHUD::OpenMission(bool FirstWatch)
{
    if(Mission.Active || !Started || Pending>=0) return;
    Mission={};
    Mission.Data=Game.request(wf::obj({{"op","brief"}}))["briefing"];
    if(Mission.Data["speakers"].count()!=3)
    {
        if(FirstWatch) PanelClosed=false;
        else OpenLogTab(4);
        return;
    }
    PrepareCall();
    for(const auto& Speaker:Mission.Data["speakers"].items())
    {
        const FString Words=Speaker["line"].str();
        Mission.Sequence.Add(*Words,Words.Len());
    }
    ApplyBriefTiming();
    Mission.Sequence.Choose(0);
    Mission.Fresh=FirstWatch;
    Mission.Active=Mission.Opening=true;
    Click=Dragging=Chart.Pick.Waiting=false;
}

void ACoralHUD::DrawMission(float Delta)
{
    auto& Cue=Mission.Sequence;
    const bool Accept=!Mission.Opening && (Preview || FSlateApplication::Get().IsActive());
    const double Wall=FPlatformTime::Seconds();
    if(!Mission.Opening)
    {
        // Audio follows wall time, independent of simulation acceleration
        // and the delta cap used for map and sensor input.
        Cue.Tick(Preview?Delta*1000.:Cue.LastTick>0?(Wall-Cue.LastTick)*1000.:0.,Accept);
        Cue.LastTick=Accept?Wall:0.;
    }
    Mission.Opening=false;
    if(!Accept) Click=false;

    const WatchMission::FLayout L(W,H);
    const float X=L.X, Y=L.Y, R=X+L.Span, Top=L.Top, Base=Top+L.Body;
    const auto Speakers=Mission.Data["speakers"];
    const int At=Cue.Index;
    const bool Talking=Accept && Cue.Running && Cue.Receiving();
    BriefVoice(At,Cue.Age,Talking);

    // All controls operate on presentation time, even the timeline seeks.
    enum { Playback, BackChapter, NextChapter, Subtitle, MuteVoice, ExitBrief, Speaker, EndControls=Speaker+3 };
    int Action=INDEX_NONE;
    double Seek=0.;
    const auto Key=[&](FKey K) {return Accept && PlayerOwner->WasInputKeyJustPressed(K);};
    if(Key(EKeys::Tab))
    {
        const int Dir=PlayerOwner->IsInputKeyDown(EKeys::LeftShift) || PlayerOwner->IsInputKeyDown(EKeys::RightShift)?-1:1;
        Mission.Tab=(Mission.Tab+Dir+EndControls)%EndControls;
        Mission.Keyboard=true;
    }
    auto Highlight=[&](int ID,float Left,float Vertical,float Span,float Depth)
    {
        if(Mission.Keyboard && Mission.Tab==ID)
            Plate(Left-3,Vertical-3,Span+6,Depth+6,6,Gold);
        return Inside(Left,Vertical,Span,Depth);
    };
    const auto Aqua=Ink(0x8bf0db), Muted=Ink(0xaec3cf), Brass=Ink(0xedd293);
    const auto Triangle=[&](FVector2f A,FVector2f B,FVector2f C,FLinearColor Tint)
    {
        WatchInk::FBrush Brush(Canvas,Tint);
        Brush.Triangle(Brush.Point(A*S),Brush.Point(B*S),Brush.Point(C*S));
    };
    Fill(0,0,W,H,Ink(0x07131e));
    for(const float Band:{0.f,H-24.f})
    {
        Fill(0,Band,W,24,Ink(0x922437));
        Label(TEXT("EXERCISE    //    SIMULATED SECRET    //    EXERCISE"),W*.5f,Band+4,13,Paper,1,1);
    }

    // Conference insignia. A brass compass over a meridian grid, drawn at
    // the same resolution as the rest of the instruments.
    const float CX=X+30,CY=Y+70;
    Disc(CX,CY,29,Ink(0x102f48));
    Ring(CX,CY,29,Brass,1.3f);
    Ring(CX,CY,25,Ink(0x7892a0),.8f);
    for(int J=0;J<2;++J)
    {
        FVector2f Last;
        for(int I=0;I<=36;++I)
        {
            const float A=I*UE_PI/18.f;
            const FVector2f P(CX+FMath::Cos(A)*(J?23.f:11.f),CY+FMath::Sin(A)*(J?10.f:23.f));
            if(I) Stroke(Last.X,Last.Y,P.X,P.Y,Ink(0x6b96af),1);
            Last=P;
        }
    }
    for(int I=0;I<8;++I)
    {
        const float A=I*UE_PI*.25f;
        const FVector2f Axis(FMath::Cos(A),FMath::Sin(A)), Cross(-Axis.Y,Axis.X), Centre(CX,CY);
        const auto Tip=Centre+Axis*(I%2?13.f:22.f);
        Triangle(Centre,Tip,Centre+Cross*5.f+Axis*4.f,Brass);
        Triangle(Centre,Tip,Centre-Cross*5.f+Axis*4.f,Ink(0x98845a));
    }
    Disc(CX,CY,3,Navy); Disc(CX,CY,1.6f,Paper);
    MapText(TEXT("INDOPACOM"),X+77,Y+46,22,2.f,Paper,3);
    Fill(X+245,Y+48,1,22,Rule);
    MapText(TEXT("J2"),X+259,Y+46,22,1.2f,Brass,3);
    Label(TEXT("Joint Intelligence Operations Center"),X+77,Y+75,14,Muted,5);
    Fill(X+352,Y+47,1,46,Rule);
    Label(TEXT("Operation Coral Sentry"),X+382,Y+42,28,Paper,5);
    Label(TEXT("South China Sea    /    Mission briefing"),X+383,Y+77,15,Muted,0);
    // Padlock, connection state and a clock for the briefing itself.
    Ring(R-256,Y+62,5,Teal,1.8f);
    Plate(R-264,Y+62,16,12,2,Teal);
    Disc(R-256,Y+68,1.65f,Navy);
    MapText(TEXT("SECURE VTC"),R-239,Y+57,14,1.35f,Teal,1);
    for(int I=0;I<4;++I) Fill(R-132+I*5,Y+70-I*3,3,4+I*3,Teal);
    Fill(R-96,Y+48,1,42,Rule);
    Label(Game.rules.epoch.Left(10),R,Y+46,13,Muted,2,2);
    Label(TEXT("0000Z"),R,Y+68,22,Paper,2,2);

    const auto Video=[&](int I,float Left,float Vertical,float Span,float Depth)
    {
        const bool Main=I==At;
        const bool Hover=Inside(Left,Vertical,Span,Depth);
        const float Edge=Main?2:1;
        Fill(Left-Edge,Vertical-Edge,Span+2*Edge,Depth+2*Edge,Main?Aqua:Hover?Ice:Rule);
        UTexture2D* Frame=BriefCamera(I,Main?Cue.Age:0.,Main && Talking);
        if(Frame && Frame->GetSizeX()>0 && Frame->GetSizeY()>0)
        {
            // Fit the camera aperture without changing face proportions.
            const float Aspect=float(Frame->GetSizeX())/Frame->GetSizeY();
            const float DU=FMath::Min(1.f,Span/(Depth*Aspect));
            const float DV=FMath::Min(1.f,Depth*Aspect/Span);
            DrawTexture(Frame,Left*S,Vertical*S,Span*S,Depth*S,(1-DU)*.5f,(1-DV)*.5f,DU,DV,FLinearColor::White);
        }
        else
        {
            Fill(Left,Vertical,Span,Depth,Panel);
            Label(TEXT("Audio only"),Left+Span*.5f,Vertical+Depth*.42f,18,Fog,5,1);
        }
        const float Floor=Vertical+Depth;
        // Fade behind the name and the two lines of open captions.
        const float Shade=Main?(Cue.Captions?242.f:124.f):89.f;
        WatchInk::FBrush Fade(Canvas,Ink(0x000912));
        const float LeftPx=Left*S, RightPx=(Left+Span)*S;
        const int32 TL=Fade.Point({LeftPx,(Floor-Shade)*S},0);
        const int32 TR=Fade.Point({RightPx,(Floor-Shade)*S},0);
        const int32 BL=Fade.Point({LeftPx,Floor*S},.98f);
        const int32 BR=Fade.Point({RightPx,Floor*S},.98f);
        Fade.Strip(TL,TR,BL,BR);

        const auto Name=Speakers[I]["name"].str();
        const auto Role=Speakers[I]["role"].str();
        if(Main)
        {
            const float Banner=Floor-(Cue.Captions?125.f:53.f);
            // History of the last five peak levels of the recording.
            for(int J=0;J<5;++J)
            {
                const float Bar=3.f+16.f*Cue.Level(4-J);
                Plate(Left+30+J*5,Banner+14-Bar*.5f,3,Bar,1.5f,Aqua);
            }
            Label(Name,Left+67,Banner,23,Paper,1);
            const float Divider=Left+85+TextWidth(Name,23,1);
            Fill(Divider,Banner+5,1,18,Ink(0xb6c9dc,.65f));
            Label(Role,Divider+17,Banner+4,17,Aqua,5,0,Span-450);
            if(!Cue.Running)
            {
                Plate(Left+20,Vertical+20,122,31,4,Ink(0x03101b,.86f));
                Label(Cue.Finished?TEXT("COMPLETE"):TEXT("PAUSED"),Left+81,Vertical+27,14,Paper,2,1);
            }
            if(Tap(Left,Vertical,Span,Depth)) Action=Playback;
        }
        else
        {
            Label(Name,Left+15,Floor-54,19,Paper,1,0,Span-52);
            Label(Role,Left+15,Floor-29,14,Muted,5,0,Span-32);
            const float U=Left+Span-25,V=Vertical+24;
            Disc(U,V,14,Ink(0x03101b,.73f));
            if(Hover) Triangle({U-3,V-6},{U-3,V+6},{U+6,V},Paper);
            else
            {
                Plate(U-3,V-8,6,11,3,Paper);
                Stroke(U-6,V-3,U-6,V+1,Paper,1.2f);
                Stroke(U+6,V-3,U+6,V+1,Paper,1.2f);
                Stroke(U-6,V+1,U-2,V+5,Paper,1.2f);
                Stroke(U+6,V+1,U+2,V+5,Paper,1.2f);
                Stroke(U-2,V+5,U+2,V+5,Paper,1.2f);
                Stroke(U,V+5,U,V+8,Paper,1.4f);
                Stroke(U-7,V-7,U+7,V+7,Navy,3.5f);
                Stroke(U-7,V-7,U+7,V+7,Paper,1.6f);
            }
            if(Tap(Left,Vertical,Span,Depth)) Action=Speaker+I;
        }
    };
    Video(At,X,Top,L.Picture,L.Body);
    int Tile=0;
    for(int I=0;I<Cue.Count();++I)
        if(I!=At) Video(I,L.Side,L.Tile(Tile++),L.SideWidth,L.Guest);

    // Keep line endings stable while words arrive. The current and previous
    // lines follow the recorded voice. Seeking recomputes both from the clock.
    const float Column=L.Picture-60;
    if(Mission.Wrapped!=At || Mission.Width!=Column || Mission.Scale!=S)
    {
        Mission.Wrapped=At; Mission.Width=Column; Mission.Scale=S;
        Mission.Font=24;
        Mission.Lines.Reset();
        TArray<FString> Words;
        Speakers[At]["line"].str().ParseIntoArrayWS(Words);
        FString Line;
        for(const FString& Word:Words)
        {
            const FString Test=Line.IsEmpty()?Word:Line+TEXT(" ")+Word;
            if(!Line.IsEmpty() && TextWidth(Test,Mission.Font,5)>Column-6)
            { Mission.Lines.Add(Line); Line=Word; }
            else Line=Test;
        }
        if(!Line.IsEmpty()) Mission.Lines.Add(Line);
    }
    if(Cue.Captions && !Mission.Lines.IsEmpty())
    {
        int Remaining=Cue.Visible();
        int Current=0;
        while(Current+1<Mission.Lines.Num() && Remaining>Mission.Lines[Current].Len()+1)
        {
            Remaining-=Mission.Lines[Current].Len()+1;
            ++Current;
        }
        if(Current>0)
            Label(Mission.Lines[Current-1],X+30,Base-85,24,Paper,5,0,Column);
        const FString& Line=Mission.Lines[Current];
        // Legacy text clocks have character timings. Render complete words
        // even for those recordings, including the last word before a pause.
        while(Remaining>0 && Remaining<Line.Len() && Line[Remaining-1]!=' ' && Line[Remaining]!=' ') ++Remaining;
        Label(Line.Left(Remaining),X+30,Base-(Current>0?53:85),24,Paper,5,0,Column);
    }

    // Only opening requirements belong in the handover. Replaying the call
    // later cannot expose a scheduled inject or an unannounced follow-up.
    TArray<int> Initial;
    for(int I=0;I<int(Game.pirs.size());++I)
        if(Game.pirs[I].issued<=0. && Game.pirs[I].parent.empty()) Initial.Add(I);
    Initial.StableSort([this](int I,int J){
        const auto& A=Game.pirs[I]; const auto& B=Game.pirs[J];
        return A.priority==B.priority?A.deadline<B.deadline:A.priority<B.priority;
    });
    const float Table=L.Tile(2);
    Fill(L.Side,Table,L.SideWidth,Base-Table,Ink(0x102332));
    MapText(TEXT("INITIAL PIRs"),L.Side+16,Table+13,13,1.2f,Teal,1);
    Label(TEXT("LTIOV"),R-16,Table+13,13,Muted,2,2);
    const float RowHeight=(Base-Table-42)/FMath::Clamp(Initial.Num(),3,4);
    for(int N=0;N<FMath::Min(Initial.Num(),4);++N)
    {
        const auto& Q=Game.pirs[Initial[N]];
        const float Row=Table+41+N*RowHeight, Mid=Row+RowHeight*.5f;
        Fill(L.Side+15,Row,L.SideWidth-30,1,Rule);
        const auto Tint=Q.priority==1?Brass:Ice;
        Plate(L.Side+15,Mid-12,32,24,4,Q.priority==1?Ink(0x4c3d29):Ink(0x173c53));
        Label(TEXT("P")+Num(Q.priority),L.Side+31,Mid-8,14,Tint,2,1);
        const auto ShortTitle=Utf(Q.title);
        const int Split=ShortTitle.Find(TEXT(","));
        Label(Utf(Q.id)+TEXT("   ")+(Split<0?ShortTitle:ShortTitle.Left(Split)),L.Side+57,Mid-9,16,Paper,5,0,L.SideWidth-149);
        Label(Hm(Q.deadline),R-16,Mid-9,15,Muted,2,2);
    }

    // Transport. Each speaker has an independent, seekable track.
    const float Strip=L.Bottom;
    const auto Timecode=[](int Ms)
    {
        const int Sec=FMath::Max(0,Ms)/1000;
        return Zero(Sec/60)+TEXT(":")+Zero(Sec%60);
    };
    const auto Move=[&](int ID,float Mid,float Sign)
    {
        const bool Hover=Highlight(ID,Mid-23,Strip+3,46,48);
        Plate(Mid-23,Strip+3,46,48,5,Hover?Raised:Navy);
        const auto Tint=Hover?Teal:Paper;
        const float V=Strip+27;
        Triangle({Mid-Sign*7,V-8},{Mid-Sign*7,V+8},{Mid+Sign*6,V},Tint);
        Stroke(Mid+Sign*8,V-8,Mid+Sign*8,V+8,Tint,2);
        if(Tap(Mid-23,Strip+3,46,48)) Action=ID;
    };
    Move(BackChapter,X+23,-1);
    Move(NextChapter,X+159,1);
    const float PlayX=X+91, PlayY=Strip+27;
    const bool PlayHover=Inside(PlayX-29,PlayY-29,58,58);
    Disc(PlayX,PlayY,28,PlayHover?Paper:Aqua);
    if(Mission.Keyboard && Mission.Tab==Playback) Ring(PlayX,PlayY,31,Gold,2);
    if(Cue.Running)
    {
        Fill(PlayX-8,PlayY-9,5,18,Navy);
        Fill(PlayX+3,PlayY-9,5,18,Navy);
    }
    else Triangle({PlayX-5,PlayY-10},{PlayX-5,PlayY+10},{PlayX+11,PlayY},Navy);
    if(Tap(PlayX-29,PlayY-29,58,58)) Action=Playback;
    for(int I=0;I<Cue.Count();++I)
    {
        const float Left=L.Progress(I), Span=L.Chapter-12;
        const bool Hover=Inside(Left,Strip,Span,57);
        const auto Tint=Mission.Keyboard && Mission.Tab==Speaker+I?Gold:Hover?Paper:I==At?Aqua:Muted;
        const float Progress=I<At?1.f:I>At?0.f:FMath::Min(1.f,float(Cue.Age)/FMath::Max(1,Cue.End()));
        Label(Speakers[I]["name"].str(),Left,Strip+3,16,Tint,5,0,Span-78);
        Label(Timecode(I==At?int(Progress*Cue.Durations[I]):Cue.Durations[I]),Left+Span,Strip+4,13,Tint,2,2);
        Fill(Left,Strip+37,Span,4,Hover?Ink(0x6b8796):Rule);
        Fill(Left,Strip+37,Progress*Span,4,I==At?Tint:Ink(0x509989));
        if(I==At) Disc(Left+Progress*Span,Strip+39,5,Tint);
        if(Hover) Disc(MX,Strip+39,4,Paper);
        if(Tap(Left,Strip,Span,57))
        {
            Action=Speaker+I;
            if(MY>=Strip+25) Seek=FMath::Clamp((MX-Left)/Span,0.f,1.f);
        }
    }
    Highlight(Subtitle,L.Side,Strip-1,52,56);
    if(Button(TEXT("CC"),L.Side,Strip-1,52,56,Cue.Captions?2:0,17)) Action=Subtitle;
    Highlight(MuteVoice,L.Side+62,Strip-1,75,56);
    const TCHAR* SoundLabel=Cue.VoiceFault?TEXT("No audio"):Cue.Muted?TEXT("Unmute"):TEXT("Mute");
    if(Button(SoundLabel,L.Side+62,Strip-1,75,56,Cue.Muted?2:0,15)) Action=MuteVoice;
    Highlight(ExitBrief,L.Side+147,Strip-1,L.SideWidth-147,56);
    if(Button(Mission.Fresh?TEXT("Enter watchfloor   Esc"):TEXT("Return to map   Esc"),L.Side+147,
        Strip-1,L.SideWidth-147,56,1,16)) Action=ExitBrief;
    if(Key(EKeys::Escape)) Action=ExitBrief;
    else if(Key(EKeys::Left)) Action=BackChapter;
    else if(Key(EKeys::Right)) Action=NextChapter;
    else if(Key(EKeys::C)) Action=Subtitle;
    else if(Key(EKeys::M)) Action=MuteVoice;
    else if(Key(EKeys::SpaceBar)) Action=Playback;
    else if(Key(EKeys::Enter)) Action=Mission.Keyboard?Mission.Tab:NextChapter;
    if(Action==INDEX_NONE) return;
    if(PlayerOwner->WasInputKeyJustPressed(EKeys::LeftMouseButton)) Mission.Keyboard=false;
    if(Action==Playback) Cue.Play();
    else if(Action==Subtitle) Cue.Captions=Cue.VoiceFault || !Cue.Captions;
    else if(Action==MuteVoice) { if(!Cue.VoiceFault) Cue.Muted=!Cue.Muted; }
    else if(Action==BackChapter) Cue.Choose(At-1);
    else if(Action>=Speaker && Action<EndControls) Cue.Choose(Action-Speaker,Seek);
    else if(Action==NextChapter && !Cue.Last()) Cue.Choose(At+1);
    else
    {
        BriefVoice(-1,0,false);
        if(Mission.Fresh) { PanelClosed=false; Board.Scroll=0; }
        Mission={};
        Click=false;
        return;
    }
}
