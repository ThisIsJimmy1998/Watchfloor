// Final-only surface. Navigation here is entirely local, including the enlarged
// exposure. It cannot advance the clock or change the worksheet under review.
FString ACoralHUD::CloseStamp() const
{
    FDateTime StartUTC;
    if(!FDateTime::ParseIso8601(*Game.rules.epoch,StartUTC)) return TEXT("DAY 02   0000Z");
    return (StartUTC+FTimespan::FromSeconds(wf::Day)).ToString(TEXT("%Y-%m-%d   %H%MZ"));
}

namespace WatchEnd
{
FString Points(double Value)
{
    return FMath::IsNearlyEqual(Value,FMath::RoundToDouble(Value))?Num(FMath::RoundToInt32(Value)):
        FString::Printf(TEXT("%.1f"),Value);
}
// Route the review link to a requirement behind the selected measure.
int FocusRow(wf::J Rows,const FString& Key)
{
    int SelectedPIR=0;
    double Worst=-1;
    for(int I=0;I<Rows.count();++I)
    {
        const auto R=Rows[I];
        double Rate=R["review"][Key].n();
        if(Key==TEXT("timeliness")) Rate=R["timeliness"].n();
        else if(Key==TEXT("satisfaction")) Rate=R["satisfied"].n(R["satisfied"].b()?1:0);
        else if(Key==TEXT("strategy"))
        {
            const bool Answer=R["latest"].has() && R["status"].s()!="withheld";
            const bool Priority=R["pir"]["priority"].n()==1;
            Rate=.5*(Priority?R["satisfied"].n():1.)+.5*(!Answer || R["corroborated"].b()?1.:0.);
        }
        else if(Key==TEXT("matching")) Rate=R["state"]["state"].s()=="STRONG"?1:0;
        const double Loss=(1.-Rate)*R["weight"].n(1);
        if(Loss>Worst) { SelectedPIR=I; Worst=Loss; }
    }
    return SelectedPIR;
}
}

void ACoralHUD::DrawEnd()
{
    if(Game.now<wf::Day || Game.highWater<wf::Day) return;
    if(!Debrief.object()) Debrief=Game.request(wf::obj({{"op","assess"},{"t",Game.now}}));
    if(Out.Start<0) Out.Start=Elapsed;
    const float X=W*.5f-670;
    if(Out.Expanded && OutPhoto)
    {
        Fill(0,0,W,H,Black);
        DrawEndFrame(22,78,W-44,H-100);
        const auto Row=Debrief["requirements"][OutRow], Frame=Row["shots"][Out.Frame];
        Label(Row["pir"]["id"].str()+TEXT("    /    ")+Frame["id"].str()+TEXT("     ")+Frame["asset"].str()+
              TEXT("    ·    ")+Frame["mode"].str()+TEXT("    ·    ")+Clock(Frame["t"].n()),32,25,19,Paper,2,0,W-276);
        if(Button(TEXT("Close    Esc"),W-194,14,164,48) || Tap(0,78,W,H-78)) Out.Expanded=false;
        return;
    }
    // Quiet navy falloff, with the same orbital mark as the watch desk.
    for(int I=0;I<45;++I) Fill(0,I*4,W,4,Ink(0x18415a,.28f*(1.f-I/45.f)));
    const float CX=X+28, CY=56;
    for(int I=0;I<72;++I)
    {
        const auto Point=[&](float U)
        {
            const float A=UE_TWO_PI*U/72.f;
            return FVector2D(CX+24*cosf(A)+7*sinf(A),CY-17*cosf(A)+10*sinf(A));
        };
        const auto A=Point(I),B=Point(I+1);
        Stroke(A.X,A.Y,B.X,B.Y,Teal,2);
    }
    Ring(CX,CY,7,Teal,2.5);
    Disc(CX+24,CY-17,3.3f,Paper);
    Label(TEXT("W A T C H F L O O R     /     C O R A L   S E N T R Y"),X+78,18,13,Teal,1);
    Label(TEXT("Mission outbrief"),X+76,36,43,Paper,3);
    const float Right=X+1340;
    Label((Game.heavy?FString(TEXT("HEAVY")):FString(TEXT("STANDARD")))+TEXT("    /    SEED ")+Num(Game.seed),Right,25,15,Fog,2,2);
    Label(CloseStamp(),Right,50,23,Paper,2,2);
    if(OutTab!=0)
    {
        Stroke(Right-322,26,Right-322,81,Rule);
        Label(Debrief["band"].str(),Right-465,42,19,Teal,5,2);
        Label(Num(Game.score()),Right-408,30,38,Paper,3,2);
        Label(TEXT("/ 100"),Right-396,47,16,Fog,2);
    }
    Stroke(X,159,Right,159,Rule);
    const TCHAR* Tabs[]={TEXT("Performance"),TEXT("PIR review"),TEXT("OPFOR decisions"),TEXT("Timeline")};
    for(int I=0;I<4;++I)
    {
        const float L=X+206*I;
        if(Tap(L,113,194,46)) { OutTab=I; RedOrders.Playing=false; }
        const bool Active=OutTab==I;
        const auto Tint=Active?Teal:Inside(L,113,194,46)?Paper:Fog;
        if(Active || Inside(L,113,194,46)) Fill(L,113,194,46,Ink(0x69e2d0,Active?.095f:.04f));
        if(Active) Fill(L,157,194,3,Teal);
        // Small silhouettes stay legible at half-resolution.
        const float A=L+23, B=136;
        if(!I) for(int J=0;J<3;++J) Fill(A-9+7*J,B+2-6*J,4,6+6*J,Tint);
        if(I==1) { Ring(A,B,8,Tint,1.6f); Disc(A,B,3,Tint); }
        if(I==2) { Mark(A,B,9,Tint); Disc(A,B,2,Tint); }
        if(I==3) { Ring(A,B,9,Tint,1.6f); Stroke(A,B,A,B-6,Tint,2); Stroke(A,B,A+5,B+2,Tint,2); }
        Label(Tabs[I],L+46,125,18,Tint,5,0,145);
    }
    Disc(Right-138,136,4,Teal);
    Label(TEXT("WATCH CLOSED"),Right,126,17,Teal,2,2);
    if(OutTab==0) DrawPerformance(X);
    else if(OutTab==1) DrawEvidence(X);
    else if(OutTab==2) DrawRedOrders(X);
    else DrawEndTimeline(X);
    Stroke(X,813,Right,813,Rule);
    if(Button(TEXT("Save outbrief"),X,826,210,52,0,17)) Export();
    if(Button(TEXT("Review watch"),X+225,826,210,52,0,17))
    {
        OutRow=OutTab=0;
        Out=FOutbriefView{}; OutPhoto=nullptr;
        RedOrders=FRedOrders{}; ReplayMap=nullptr;
        OpenLogTab(0); ReviewTime(wf::Day-1);
    }
    if(Button(TEXT("Return to briefing    >"),X+1094,826,246,52,1,18)) { SaveGame(); Page=Screen::Brief; }
}

void ACoralHUD::DrawPerformance(float X)
{
    using WatchEnd::Points;
    const auto Criteria=Debrief["components"], Rows=Debrief["requirements"];
    if(Criteria.count()!=9) { Label(TEXT("Assessment unavailable"),X,230,20,Gold); return; }
    if(Out.Criterion<0)
    {
        double Largest=-1;
        for(int I=0;I<Criteria.count();++I)
        {
            const double Loss=Criteria[I]["weight"].n()-Criteria[I]["points"].n();
            if(Loss>Largest) { Largest=Loss; Out.Criterion=I; }
        }
    }
    const float Time=FMath::Clamp((Elapsed-Out.Start)/1.05f,0.f,1.f);
    const float Reveal=Time*Time*(3-2*Time);
    const int Total=Game.score();
    const float CX=X+265,CY=391, Radius=177;
    if(!OutEarth)
    {
        // Reuse the loaded Earth rasters. Keep the player's chart pose intact.
        const double Lat=Globe.Latitude,Lon=Globe.Longitude,OldRadius=Globe.Radius;
        Globe.Latitude=17.; Globe.Longitude=121.; Globe.Radius=166;
        OutEarth=Globe.Raster(530,424,-1,nullptr);
        Globe.Latitude=Lat; Globe.Longitude=Lon; Globe.Radius=OldRadius;
    }
    if(OutEarth) DrawTexture(OutEarth,X*S,(CY-212)*S,530*S,424*S,0,0,1,1,Ink(0x88c4e9));
    for(int I=0;I<16;++I)
    {
        const auto Edge=Ink(0x06111b,1.f-I/16.f);
        Fill(X+4*I,CY-212,4,424,Edge); Fill(X+526-4*I,CY-212,4,424,Edge);
        Fill(X,CY-212+I*2,530,2,Edge); Fill(X,CY+210-I*2,530,2,Edge);
    }
    Disc(CX,CY,165,Ink(0x03131f,.43));
    for(int I=0;I<80;++I)
    {
        const float A=UE_TWO_PI*I/80;
        const float D=I%4?192:199;
        Stroke(CX+sinf(A)*187,CY-cosf(A)*187,CX+sinf(A)*D,CY-cosf(A)*D,
               I%4?Ink(0x355365):Ink(0x7196a5),I%4?1:1.8);
    }
    auto Arc=[&](float Portion,float Thickness,FLinearColor From,FLinearColor To)
    {
        for(int I=0;I<240*Portion;++I)
        {
            const float F=I/240.f, A=UE_TWO_PI*F, B=UE_TWO_PI*FMath::Min((I+1)/240.f,Portion);
            Stroke(CX+sinf(A)*Radius,CY-cosf(A)*Radius,CX+sinf(B)*Radius,CY-cosf(B)*Radius,
                   FLinearColor::LerpUsingHSV(From,To,F),Thickness);
        }
    };
    Arc(1,7,Ink(0x243f4f),Ink(0x243f4f));
    const float Portion=Reveal*Total*.01f;
    Arc(Portion,7,Ice,Teal);
    if(Portion>0)
    {
        const float A=Portion*UE_TWO_PI, U=CX+sinf(A)*Radius,V=CY-cosf(A)*Radius;
        Disc(U,V,14,Ink(0x84e5ce,.16)); Disc(U,V,7,Teal); Disc(U,V,4,Paper);
    }
    Label(TEXT("W A T C H   S C O R E"),CX,CY-109,15,Paper,1,1);
    Label(Num(FMath::RoundToInt32(Reveal*Total)),CX,CY-97,137,Paper,3,1,265);
    Label(TEXT("O U T   O F   1 0 0"),CX,CY+55,14,Ice,1,1);
    Label(Debrief["band"].str(),CX,CY+85,24,Teal,1,1,229);
    // In-game counters use the same outcome buckets as the PIR list.
    const auto Delivery=Debrief["delivery"];
    const FString Stats[]={Num(Delivery["delivered"].n())+TEXT(" / ")+Num(Rows.count()),
        Num(Debrief["captures"]["taken"].n()),Num(Delivery["withheld"].n()),Num(Debrief["aircraft"]["lost"].n())};
    const TCHAR* Captions[]={TEXT("On time"),TEXT("Captures"),TEXT("Withheld"),TEXT("Aircraft lost")};
    Stroke(X+10,637,X+520,637,Rule);
    for(int I=0;I<4;++I)
    {
        const float L=X+9+128*I;
        if(I) Stroke(L,667,L,735,Rule);
        const bool Hot=Inside(L,652,128,104);
        if(Hot) Plate(L+3,652,122,104,6,Raised);
        Label(Stats[I],L+64,662,30,I==3 && Stats[I]!=TEXT("0")?Coral:Paper,1,1);
        Label(Captions[I],L+64,706,16,Hot?Teal:Fog,5,1,117);
        if(Tap(L,652,128,104))
        {
            if(I==3) { RedOrders.Lane=-1; RedOrders.Event=RedOrders.EventOffset=0; RedOrders.Playing=false; OutTab=3; }
            else
            {
                OutTab=1; Out.SelectPIR(); OutRow=0;
                for(int J=0;J<Rows.count();++J)
                    if(I==1?Rows[J]["shots"].count()>0:Rows[J]["status"].s()==(I==2?"withheld":"delivered"))
                    { OutRow=J; break; }
            }
        }
    }
    const float L=X+570,Span=770;
    Stroke(X+546,189,X+546,792,Rule);
    const auto RowY=[](int I){ return 229.f+39*I+(I>=5?57.f:0.f); };
    for(int I=0;I<9;++I) if(Tap(L,RowY(I),Span,38)) Out.Criterion=I;
    for(int Group=0;Group<2;++Group)
    {
        const float Y=Group?439:187;
        const auto Hue=Group?Ice:Teal;
        Label(Group?TEXT("Collection management"):TEXT("Analytic tradecraft"),L+15,Y,23,Paper,1);
        const auto Value=Debrief[Group?"collection":"tradecraft"].n();
        Label(Points(Value)+(Group?TEXT(" / 40"):TEXT(" / 60")),L+Span-30,Y,22,Hue,2,2);
        Stroke(L+15,Y+35,L+Span-15,Y+35,Rule);
    }
    for(int I=0;I<Criteria.count();++I)
    {
        const auto C=Criteria[I];
        const float Y=RowY(I);
        const bool Active=I==Out.Criterion, Hover=Inside(L,Y,Span,38);
        const auto Tint=I>=5?Ice:Teal;
        if(Active || Hover) Plate(L,Y,Span,38,4,Active?(I>=5?Ink(0x133347):Ink(0x103331)):Panel);
        if(Active) Fill(L,Y+5,3,28,Tint);
        Label(C["name"].str(),L+16,Y+8,17,Active?Tint:Paper,Active?1:0,0,332);
        const float RateValue=FMath::Clamp(float(C["rate"].n()),0.f,1.f)*Reveal;
        for(int J=0;J<25;++J)
        {
            const float A=L+370+9*J, Done=FMath::Clamp(RateValue*25-J,0.f,1.f);
            Fill(A,Y+14,7,10,Ink(0x233d4c));
            if(Done>0) Fill(A,Y+14,7*Done,10,Tint);
        }
        Label(Points(C["points"].n()),L+675,Y+8,17,Paper,2,2);
        Label(TEXT("/ ")+C["weight"].str(),L+686,Y+9,16,Fog,2);
        if(Hover || Active)
        {
            Stroke(L+741,Y+14,L+746,Y+19,Tint,2); Stroke(L+746,Y+19,L+741,Y+24,Tint,2);
        }
    }
    const auto C=Criteria[Out.Criterion];
    const auto Key=C["key"].str();
    const int SelectedPIR=WatchEnd::FocusRow(Rows,Key);
    const float Loss=C["weight"].n()-C["points"].n();
    Plate(L,656,Span,139,8,Ink(0x0f2533));
    Label(C["name"].str(),L+18,670,19,Paper,1,0,398);
    Label(Loss>.01f?TEXT("−")+Points(Loss)+TEXT(" pts"):TEXT("Full marks"),L+535,673,16,Loss>.01f?Gold:Teal,2,2,118);
    Label(C["detail"].str(),L+18,708,16,Paper,0,0,734);
    Label(C["tip"].str(),L+18,746,16,Fog,5,0,734);
    const bool Fleet=Key==TEXT("preservation");
    if(Button(Fleet?FString(TEXT("View timeline")):TEXT("Review ")+Rows[SelectedPIR]["pir"]["id"].str()+TEXT("    >"),L+567,665,184,36,2))
    { OutRow=SelectedPIR; Out.SelectPIR(); OutTab=Fleet?3:1;
      if(Fleet) { RedOrders.Lane=-1; RedOrders.Event=RedOrders.EventOffset=0; RedOrders.Playing=false; } }
}
void ACoralHUD::DrawEndFrame(float X,float Y,float Width,float Height)
{
    if(!OutPhoto) return;
    const float Factor=FMath::Min(Width/OutPhoto->GetSizeX(),Height/OutPhoto->GetSizeY());
    const float Dx=OutPhoto->GetSizeX()*Factor, Dy=OutPhoto->GetSizeY()*Factor;
    DrawTexture(OutPhoto,(X+(Width-Dx)/2)*S,(Y+(Height-Dy)/2)*S,Dx*S,Dy*S,
                0,0,1,1,FLinearColor::White,BLEND_Opaque);
}

void ACoralHUD::DrawEvidence(float X)
{
    const auto Rows=Debrief["requirements"];
    if(!Rows.count()) { Label(TEXT("No requirements issued"),X,192,22,Fog); return; }
    OutRow=FMath::Clamp(OutRow,0,Rows.count()-1);
    const float Step=FMath::Min(86.f,576.f/Rows.count()), L=X+405, Right=X+1340;
    Label(TEXT("REQUIREMENTS    /    ")+Zero(Rows.count()),X+12,187,15,Teal,2);
    Stroke(X+380,185,X+380,793,Rule);
    for(int I=0;I<Rows.count();++I)
    {
        const auto R=Rows[I], P=R["pir"];
        const float T=222+I*Step;
        if(Tap(X,T,359,Step-4)) { OutRow=I; Out.SelectPIR(); }
        const bool Active=I==OutRow;
        const auto Tint=R["status"].s()=="delivered"?Teal:R["status"].s()=="failed"?Coral:Gold;
        if(Active || Inside(X,T,359,Step-4)) Plate(X,T,359,Step-4,5,Active?Raised:Panel);
        if(Active) Fill(X,T+6,3,Step-16,Teal);
        const float M=T+Step*.5f;
        Label(P["id"].str(),X+14,M-24,15,Active?Teal:Fog,2);
        Label(R["delivery"].str(),X+345,M-24,15,Tint,5,2,243);
        Label(P["title"].str(),X+14,M,17,Paper,Active?1:0,0,331);
        if(!Active) Stroke(X+12,T+Step-2,X+345,T+Step-2,Ink(0x162e3d));
    }
    const auto Row=Rows[OutRow], P=Row["pir"], Frames=Row["shots"], Reports=Row["reports"];
    const auto Id=P["id"].str();
    Label(Id+TEXT("    /    PRIORITY ")+P["priority"].str(),L,187,15,Teal,2);
    Label(TEXT("LTIOV   ")+Hm(P["deadline"].n()),Right,187,15,Gold,2,2);
    Label(P["question"].str(),L,220,24,Paper,1,0,935);
    Stroke(L,265,Right,265,Rule);
    if(Button(TEXT("Assessment"),L,281,161,42,Out.Dispatch?0:2) && Out.Dispatch) { Out.Dispatch=false; Out.Page=Out.Report=0; }
    if(Reports.count() && Button(TEXT("Filed reports   ")+Num(Reports.count()),L+170,281,177,42,Out.Dispatch?2:0) && !Out.Dispatch)
    { Out.Dispatch=true; Out.Page=0; }
    if(Out.Dispatch && Reports.count()>1)
    {
        const int Count=Reports.count();
        if(Button(TEXT("<"),L+350,342,46,38)) { Out.Report=(Out.Report+1)%Count; Out.Page=0; }
        if(Button(TEXT(">"),L+405,342,46,38)) { Out.Report=(Out.Report+Count-1)%Count; Out.Page=0; }
    }
    const float A=L+489;
    Label(TEXT("IMAGERY    /    ")+Zero(Frames.count()),A,292,15,Fog,2);
    if(Frames.count())
    {
        if(Frames.count()>1)
        {
            if(Button(TEXT("<"),Right-151,281,43,42)) Out.Frame=(Out.Frame+Frames.count()-1)%Frames.count();
            if(Button(TEXT(">"),Right-43,281,43,42)) Out.Frame=(Out.Frame+1)%Frames.count();
            Label(Num(Out.Frame+1)+TEXT("/")+Num(Frames.count()),Right-75,293,15,Paper,2,1,56);
        }
        const auto Frame=Frames[Out.Frame];
        int Index=INDEX_NONE;
        for(int I=0;I<int(Game.shots.size());++I)
            if(Game.shots[I].id==Frame["id"].s() && Game.shots[I].available) { Index=I; break; }
        if(Out.Loaded!=Index)
        {
            Out.Loaded=Index;
            OutPhoto=Index!=INDEX_NONE && FPaths::FileExists(PhotoName(Slot,Index))?LoadFrame(Slot,Index):nullptr;
        }
        if(OutPhoto)
        {
            Plate(A-1,341,448,280,4,Inside(A,342,446,278)?Teal:Rule);
            Fill(A,342,446,278,Black);
            DrawEndFrame(A,342,446,278);
            Plate(Right-105,577,96,33,4,Ink(0x06111b,.88));
            Label(TEXT("Enlarge"),Right-57,584,15,Paper,5,1);
            if(Tap(A,342,446,278)) Out.Expanded=true;
        }
        else
        {
            // Image-less or damaged archives retain their genuine collection
            // metadata. Do not substitute a regenerated view of the target.
            Plate(A,342,446,278,7,Panel);
            Label(Frame["id"].str()+TEXT("    /    ")+Frame["mode"].str(),A+20,362,18,Ice,2);
            Label(TEXT("Image file unavailable"),A+20,394,17,Fog);
            Stroke(A+20,428,Right-20,428,Rule);
            const TCHAR* Keys[]={TEXT("Collection"),TEXT("Delivery"),TEXT("Elevation"),TEXT("Azimuth")};
            const FString V[]={Clock(Frame["t"].n()),DeliveryStamp(Frame["availableAt"].n(Frame["t"].n())),
                FString::Printf(TEXT("%.1f°"),Frame["elevation"].n()),FString::Printf(TEXT("%.1f°"),Frame["azimuth"].n())};
            for(int I=0;I<4;++I)
            {
                Label(Keys[I],A+20,447+41*I,16,Fog);
                Label(V[I],Right-20,447+41*I,16,Paper,2,2);
            }
        }
        bool Cited=false;
        for(const auto& Ref:Reports[Out.Report]["cites"].items()) if(Ref.str()==Frame["id"].str()) Cited=true;
        const int OwnerIndex=Game.collector(Frame["asset"].s());
        const FString SourceName=OwnerIndex>=0?Utf(Game.assets[OwnerIndex].id):Frame["asset"].str();
        Label(Frame["id"].str()+TEXT("    /    ")+SourceName+TEXT("    ·    ")+Frame["mode"].str(),A,641,18,Paper,1,0,304);
        Label(Cited?TEXT("CITED"):TEXT("UNCITED"),Right,643,15,Cited?Teal:Fog,2,2);
        Label(Hm(Frame["t"].n())+FString::Printf(TEXT("    GSD %.2f m    CLOUD %.0f%%"),Frame["gsd"].n(),Frame["cloud"].n()*100),A,674,15,Fog,2,0,446);
        Stroke(A,711,Right,711,Rule);
        Label(TEXT("EVIDENCE BY LTIOV"),A,733,14,Fog,2);
        Label(Row["state"]["state"].str(),A,757,21,Ice,1);
        const bool Corroborated=(Out.Dispatch?Row["versions"][Out.Report]:Row)["corroborated"].b();
        Label(Corroborated?TEXT("Corroborated"):TEXT("No corroboration"),Right,758,16,Corroborated?Teal:Fog,5,2);
    }
    else
    {
        Plate(A,342,446,278,6,Panel);
        Label(TEXT("No imagery delivered"),A+223,441,23,Paper,1,1);
        Label(TEXT("No frames available at watch close."),A+223,480,16,Fog,0,1);
    }
    // Page long messages by measured line width, including comments, source
    // lists and every failed attempt. No hidden truncation of a report.
    struct FLine { FString Text; FLinearColor Hue; int Face; };
    TArray<FLine> Lines;
    auto Add=[&](const FString& Body,FLinearColor Hue,int Face=0)
    {
        TArray<FString> Paras;
        Body.ParseIntoArrayLines(Paras,true);
        for(auto& Para:Paras)
        {
            Para.TrimStartAndEndInline();
            while(!Para.IsEmpty())
            {
                int Start=1,End=FMath::Min(Para.Len(),85);
                while(Start<End)
                {
                    int Mid=(Start+End+1)/2;
                    if(TextWidth(Para.Left(Mid),17,Face)<=456) Start=Mid;
                    else End=Mid-1;
                }
                int Cut=Start;
                if(Cut<Para.Len() && Para[Cut]!=' ')
                {
                    const int Space=Para.Left(Cut).Find(TEXT(" "),ESearchCase::CaseSensitive,ESearchDir::FromEnd);
                    if(Space>4) Cut=Space;
                }
                Lines.Add({Para.Left(Cut),Hue,Face});
                Para=Para.Mid(Cut).TrimStart();
            }
        }
    };
    float Top=343;
    if(Out.Dispatch && Reports.count())
    {
        const int Count=Reports.count();
        const auto Report=Reports[Out.Report];
        Label(Report["id"].str()+TEXT("    ")+Hm(Report["t"].n())+TEXT("    ")+Num(Count-Out.Report)+TEXT(" / ")+Num(Count),L,351,16,Teal,2);
        Top=397;
        Add(Row["versions"][Out.Report]["delivery"].str(),Gold,1);
        Add(Report["text"].str(),Paper);
    }
    else
    {
        const auto R=Row["latest"];
        Add(TEXT("GROUND TRUTH"),Teal,2);
        Add(P["truth"].str(),Paper);
        Lines.Add({FString(),Fog,0});
        Add(TEXT("YOUR JUDGMENT"),Ice,2);
        if(!R.has()) Add(TEXT("No report filed."),Fog);
        else
        {
            if(R["action"].s()=="WITHHOLD") Add(TEXT("Judgment withheld"),Gold,5);
            else
            {
                const auto Reading=R["reading"].s();
                const FString Finding=Reading=="CONFIRMED"?TEXT("Activity present"):Reading=="NEGATIVE"?TEXT("Activity absent"):
                    Reading=="CONSISTENT"?TEXT("Consistent with activity"):TEXT("Different threat");
                const auto Certainty=R["certainty"].s();
                Add(Finding+TEXT("   /   ")+(Certainty=="CONFIRMED"?TEXT("High confidence"):
                    Certainty=="PROBABLE"?TEXT("Moderate confidence"):TEXT("Low confidence")),Paper,5);
            }
            Add(R["comment"].str(),Paper);
            Add(Row["delivery"].str(),Row["timeliness"].n()?Teal:Gold,5);
        }
        Lines.Add({FString(),Fog,0});
        Add(TEXT("REVIEW"),Gold,2);
        for(const auto& Note:Row["review"]["notes"].items()) Add(Note.str(),Paper);
        if(!Row["review"]["notes"].count() && Row["timeliness"].n()) Add(TEXT("The cited imagery supports the judgment."),Paper);
        else if(Row["status"].s()=="withheld" && !Row["review"]["notes"].count()) Add(TEXT("Evidence was insufficient to support a report."),Paper);
        if(Row["status"].s()=="transit" || Row["status"].s()=="late") Add(TEXT("Allow for channel delay before the reporting deadline."),Paper);
        else if(Row["status"].s()=="failed") Add(TEXT("Retry on an available channel before the deadline."),Paper);
        else if(!Row["satisfied"].n()) Add(TEXT("The images available by the deadline could not resolve this requirement."),Paper);
        else if(!Row["corroborated"].b() && R.has() && Row["status"].s()!="withheld")
            Add(TEXT("The report lacked confirmation from a second collector."),Paper);
    }
    const int PerPage=Out.Dispatch?13:15, Pages=FMath::Max(1,FMath::DivideAndRoundUp(Lines.Num(),PerPage));
    if(Pages>1)
    {
        if(Button(TEXT("Previous"),L,749,128,42)) Out.Page=(Out.Page+Pages-1)%Pages;
        if(Button(TEXT("Next"),L+326,749,128,42)) Out.Page=(Out.Page+1)%Pages;
        Label(Num(Out.Page+1)+TEXT(" / ")+Num(Pages),L+228,760,16,Fog,2,1);
    }
    Out.Page=FMath::Clamp(Out.Page,0,Pages-1);
    for(int I=0;I<PerPage && Lines.IsValidIndex(Out.Page*PerPage+I);++I)
    {
        const auto& Line=Lines[Out.Page*PerPage+I];
        Label(Line.Text,L,Top+26*I,Line.Face==2?15:17,Line.Hue,Line.Face,0,456);
    }
}
