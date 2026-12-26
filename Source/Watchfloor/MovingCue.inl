// An optional navigation graphic. DrawSensor returns before this layer
// whenever the shutter is armed, including its settling and readback frames.
bool ACoralHUD::HasMovingCue(const wf::Camera& C) const
{
    return Pending<0 && !Clean && CollectorCursor==INDEX_NONE && Work.LiveFixID.IsEmpty() &&
        FrameAge>=3 && C.live && !C.freeLook && C.site>=0 && C.pir>=0 && C.pir<int(Game.pirs.size()) &&
        C.data["moving"].b() && C.data["ref"].object() && Game.pirs[C.pir].data["estimate"]["datum"].object();
}

void ACoralHUD::DrawMovingCue(const wf::Camera& C)
{
    if(!MovingCue || !HasMovingCue(C)) return;
    const auto Fix=Game.pirs[C.pir].data["estimate"], Datum=Fix["datum"];
    const auto Place=[](const wf::J& Row){return WatchCue::Geo{Row["lat"].n(),Row["lon"].n()};};
    const WatchCue::Lens Lens{Place(C.data["ref"]),FocusX,FocusZ,SensorRange,LookAz,LookEl,RasterFOV,W,H};
    using Spot=WatchCue::ImagePoint;
    const FLinearColor Amber=Ink(0xffd98a), Pale=Ink(0xffe9b8);
    auto Dash=[&](Spot A,Spot B,double Length,double Gap,float Alpha)
    {
        if(!Lens.Clip(A,B)) return;
        const double DX=B.X-A.X,DY=B.Y-A.Y,Distance=std::hypot(DX,DY);
        if(Distance<.1) return;
        for(double I=0;I<Distance;I+=Length+Gap)
        {
            const double U=I/Distance,V=FMath::Min(I+Length,Distance)/Distance;
            Stroke(A.X+DX*U,A.Y+DY*U,A.X+DX*V,A.Y+DY*V,Ink(0xffd98a,Alpha),1.4f);
        }
    };
    auto Circle=[&](WatchCue::Geo Centre,double Km,int Segments,bool Outer)
    {
        if(!(Km>0)) return;
        auto Last=Lens.Project(WatchCue::Destination(Centre,0,Km));
        for(int I=1;I<=Segments;++I)
        {
            const auto Next=Lens.Project(WatchCue::Destination(Centre,360.*I/Segments,Km));
            Dash(Last,Next,Outer?2.:7.,Outer?7.:5.,Outer?.6f:1.f);
            Last=Next;
        }
    };
    Circle(Place(Datum),Fix["farthestKm"].n(),96,true);
    Circle(Place(Fix),Fix["radiusKm"].n(),72,false);
    const auto Then=Lens.Project(Place(Datum)),Now=Lens.Project(Place(Fix));
    Dash(Then,Now,10.,4.,.8f);
    auto Within=[&](Spot P) { return P.Visible && P.X>=9 && P.X<=W-9 && P.Y>=83 && P.Y<=H-103; };
    auto Caption=[&](Spot P,float Offset,const FString& Words)
    {
        const float Left=FMath::Clamp(float(P.X)+(P.X>W-278?-254.f:14.f),6.f,W-250.f);
        const float Top=FMath::Clamp(float(P.Y)+Offset,72.f,H-114.f);
        Fill(Left,Top,244,22,Ink(0x04111a,.86f));
        Label(Words,Left+6,Top+3,13,Pale,2,0,233);
    };
    if(Within(Then))
    {
        const bool Marked=Datum["kind"].s()=="fix";
        if(Marked)
        {
            Stroke(Then.X-6,Then.Y-6,Then.X+6,Then.Y+6,Amber,1.5f);
            Stroke(Then.X+6,Then.Y-6,Then.X-6,Then.Y+6,Amber,1.5f);
        }
        else
        {
            for(int I:{-1,1}) Stroke(Then.X,Then.Y-8,Then.X+I*7,Then.Y+5,Amber,1.5f);
            Stroke(Then.X-7,Then.Y+5,Then.X+7,Then.Y+5,Amber,1.5f);
        }
        const auto Kind=Fix["report"]["kind"].s();
        const TCHAR* Source=Marked?TEXT("FIX"):Datum["kind"].s()=="contact"?TEXT("CREW CONTACT"):
            Kind=="reckoned"?TEXT("RECKONED FROM"):Kind=="sighting"?TEXT("SIGHTING"):TEXT("REPORT");
        const double At=FMath::Fmod(FMath::Fmod(Datum["at"].n(),wf::Day)+wf::Day,wf::Day);
        Caption(Then,-32,FString(Source)+TEXT("   ")+Hm(At));
    }
    if(Within(Now))
    {
        Ring(Now.X,Now.Y,9,Amber,1.5f);
        for(int I:{-1,1})
        {
            Stroke(Now.X+I*7,Now.Y,Now.X+I*15,Now.Y,Amber,1.5f);
            Stroke(Now.X,Now.Y+I*7,Now.X,Now.Y+I*15,Amber,1.5f);
        }
        const FString Way=Fix["kn"].n()<2.?FString(TEXT("NO WAY ON")):
            FString::Printf(TEXT("%03d° %d kt"),int32(FMath::RoundToInt(Fix["course"].n())%360),int32(FMath::RoundToInt(Fix["kn"].n())));
        Caption(Now,17,TEXT("EST  ")+Way+TEXT("   ±")+Num(FMath::RoundToInt(Fix["radiusKm"].n()))+TEXT(" km"));
    }
}
