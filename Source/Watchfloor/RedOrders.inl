// Read the commander's completed decisions only when the final tab opens.
// Keep this view separate from the assessed rows and the JSON export.
void ACoralHUD::DrawRedOrders(float X)
{
    if(Page!=Screen::End || Game.now<wf::Day || Game.highWater<wf::Day) return;
    auto& View=RedOrders;
    if(!View.Data.object()) View.Data=Game.request(wf::obj({{"op","redOrders"},{"t",Game.now}}));
    const auto Stages=View.Data["stages"];
    if(!View.Data["ok"].b() || Stages.count()!=3)
    {
        Label(TEXT("OPFOR decisions unavailable"),X,277,18,Gold);
        return;
    }
    Label(Num(int(View.Data["reviews"].n()))+TEXT(" reviews    /    ")+Num(int(View.Data["capacity"].n()))+
        TEXT(" measures at once"),X+1194,207,16,Fog,2,2,518);
    // Stage boundaries and order issue times are both in watch time.
    for(int I=0;I<3;++I)
    {
        const float L=X+401*I;
        if(Tap(L,255,392,60)) { View.Stage=I; View.First=View.Move=View.Offset=0; }
    }
    for(int I=0;I<3;++I)
    {
        const auto Item=Stages[I];
        const int Count=int(Item["count"].n());
        const float L=X+401*I;
        const bool On=View.Stage==I;
        Plate(L,255,392,60,5,On?Ink(0x143636):Inside(L,255,392,60)?Raised:Panel);
        if(On) Fill(L+7,312,378,3,Teal);
        Label(Item["name"].str(),L+14,262,18,On?Teal:Paper,1,0,259);
        Label(Num(Count)+(Count==1?TEXT(" order"):TEXT(" orders")),L+378,264,15,On?Teal:Fog,2,2,96);
        Label(Item["from"].str()+TEXT("  to  ")+Item["until"].str(),L+14,287,14,Fog,2);
    }
    const auto Stage=Stages[View.Stage], Moves=Stage["moves"];
    const int Count=Moves.count(), Per=Count>7?6:7;
    if(!Count) View.Move=INDEX_NONE;
    if(Button(Count?TEXT("Commander's estimate"):TEXT("Stage brief"),X,333,434,41,View.Move<0?2:0,16))
    { View.Move=INDEX_NONE; View.Offset=0; }
    if(Count>Per)
    {
        const bool Over=Inside(X,380,434,334);
        const bool Prev=Button(TEXT("<"),X,668,56,40) || (Over && ReviewKey(EKeys::MouseScrollUp));
        const bool Next=Button(TEXT(">"),X+378,668,56,40) || (Over && ReviewKey(EKeys::MouseScrollDown));
        const int To=FMath::Clamp(View.First+Per*(int(Next)-int(Prev)),0,(Count-1)/Per*Per);
        if(To!=View.First) { View.First=View.Move=To; View.Offset=0; }
        Label(Num(View.First+1)+TEXT(" – ")+Num(FMath::Min(Count,View.First+Per))+TEXT(" of ")+Num(Count),
            X+217,679,15,Fog,2,1);
    }
    if(!Count) Label(TEXT("No order."),X+16,399,17,Fog);
    for(int I=View.First;I<FMath::Min(Count,View.First+Per);++I)
    {
        const float Y=382+(I-View.First)*47;
        if(Tap(X,Y,434,43)) { View.Move=I; View.Offset=0; }
        const bool On=I==View.Move;
        Plate(X,Y,434,43,4,On?Ink(0x123635):Inside(X,Y,434,43)?Raised:Panel);
        if(On) Fill(X,Y+3,3,37,Teal);
        Label(Moves[I]["issued"].str().Right(5),X+14,Y+12,15,On?Teal:Fog,2);
        Label(Moves[I]["label"].str(),X+89,Y+11,17,Paper,5,0,333);
    }
    const float R=X+452, L=R+20, End=X+1174;
    Plate(R,333,742,379,6,Panel);
    if(View.Move<0)
    {
        Label(View.Data["role"].str(),L,349,17,Teal,1,0,552);
        if(Count) Label(Moves[0]["issued"].str(),End,350,16,Fog,2,2);
        Fill(L,382,702,1,Rule);
        FString Body=View.Data["objective"].str()+TEXT("\n\n")+Stage["intent"].str();
        if(Count) Body+=TEXT("\n\n")+Stage["estimate"].str();
        SheetText(Body,L,394,702,301,View.Offset);
        return;
    }
    const auto Move=Moves[View.Move];
    Label(Move["label"].str(),L,347,22,Paper,1,0,486);
    Label(TEXT("Issued  ")+Move["issued"].str(),End,351,16,Teal,2,2,205);
    Label(TEXT("Target   /   ")+Move["target"].str(),L,379,16,Fog,2,0,702);
    Fill(L,410,702,1,Rule);
    // Distinguish intent, rationale and the effect after its delay. Longer
    // cases use the same scrollable text as the after-action report.
    const FString Headings[]={TEXT("Stage intent"),TEXT("Rationale"),TEXT("Effect")};
    const FString Detail[]={Stage["intent"].str(),Move["rationale"].str(),Move["effect"].str()};
    TArray<FString> Lines[3];
    int Rows=0;
    for(int I=0;I<3;++I)
    {
        FString Line=Detail[I];
        while(!Line.IsEmpty())
        {
            int At=FMath::Min(Line.Len(),80);
            if(At<Line.Len()) while(At>40 && Line[At]!=' ') --At;
            Lines[I].Add(Line.Left(At)); ++Rows;
            Line=Line.Mid(At).TrimStart();
        }
    }
    if(Rows>9)
    {
        FString Body;
        for(int I=0;I<3;++I) Body+=Headings[I].ToUpper()+TEXT("\n")+Detail[I]+TEXT("\n\n");
        SheetText(Body,L,426,702,274,View.Offset);
        return;
    }
    float Y=423;
    for(int I=0;I<3;++I)
    {
        Label(Headings[I],L,Y,16,I==2?Gold:Teal,1);
        Y+=22;
        for(const auto& Line:Lines[I]) { Label(Line,L,Y,16,Paper,0,0,702); Y+=20; }
        Y+=14;
    }
}
