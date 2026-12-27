// Optional instrument readouts. They use the sampled picture and never ask
// the watch for another observation, retarget the lens or change a record.
namespace WatchLens
{
    FString Distance(double Metres)
    {
        if(Metres<1000) return FString::Printf(TEXT("%.0f m"),Metres);
        return FString::Printf(TEXT("%.2f km"),Metres*.001);
    }

    FString Bearing(double Degrees)
    {
        return FString::Printf(TEXT("%03d°"),int32((FMath::RoundToInt(Degrees)%360+360)%360));
    }

    FString FieldAngle(float Degrees)
    {
        // A narrow satellite field can round to zero at one decimal place.
        if(Degrees<.1f) return FString::Printf(TEXT("%.3f°"),Degrees);
        if(Degrees<1.f) return FString::Printf(TEXT("%.2f°"),Degrees);
        return FString::Printf(TEXT("%.1f°"),Degrees);
    }

    FString Delay(double Seconds)
    {
        const int32 Minutes=FMath::Max(1,int32(FMath::RoundToInt(Seconds/60.)));
        return Minutes%60 ? Num(Minutes)+TEXT(" min") : Num(Minutes/60)+TEXT(" h");
    }
}

bool ACoralHUD::DrawSensorPanel(const wf::Camera& C)
{
    SensorBottom=203;
    if(MovingCue) DrawMovingCue(C);
    // Clean feeds, menus, live fixes and pending readbacks leave before this
    // panel. Also suppress framing on the initial shutter and recovery ticks.
    const bool SmallFrame=C.canCapture && C.site>=0 && C.field<0 && !C.freeLook && !C.orbitalPreview &&
        Pending<0 && !PreviewFrameHold && Game.now>=Game.highWater && DrawSiteGuide(C);
    if(Button(TEXT("Info   I"),34,169,C.canCapture?87:182,34,SensorInfo?2:0,15))
        SensorInfo=!SensorInfo;
    if(C.canCapture && Button(TEXT("Frame   B"),127,169,89,34,SiteGuide?2:0,15))
        SiteGuide=!SiteGuide;
    if(HasMovingCue(C) && Button(TEXT("Estimate   U"),222,129,135,34,MovingCue?2:0,15))
        MovingCue=!MovingCue;
    if(SensorInfo) DrawSensorDetail(C);
    return SmallFrame;
}

bool ACoralHUD::DrawSiteGuide(const wf::Camera& C)
{
    // camera-session.js uses the *width* of the site at the current
    // aspect ratio. The native archive also keeps the full view as a PNG.
    const double Site=C.data["extent"].n()*FMath::Min(1.,.75*W/H);
    if(!(Site>0 && C.span>0)) return false;
    // Use only the cued site, as in the original viewfinder. The shutter
    // resolves which PIR the evidence belongs to after the player commits.
    const double Share=Site/C.span;
    const bool Box=Share<.97;
    if((!SiteGuide && !Box && Share<=1.03) || !SiteSettled(C)) return false;
    const float HalfW=float(.5*W*Share), HalfH=float(.5*H*Share);
    const bool Tiny=Box && (HalfW<94 || HalfH<71);
    if(Box)
    {
        const float X0=W*.5f-HalfW,X1=W*.5f+HalfW,Y0=H*.5f-HalfH,Y1=H*.5f+HalfH;
        auto Edge=[&](float AX,float AY,float BX,float BY)
        {
            Stroke(AX,AY,BX,BY,Ink(0x02080d,SiteGuide?.75f:.52f),SiteGuide?3.5f:3.f);
            Stroke(AX,AY,BX,BY,SiteGuide?Gold:Ink(0xf0fbff,.84f),SiteGuide?1.5f:1.f);
        };
        // Clip at the instrument rails without moving the actual edge.
        const float Top=FMath::Max(Y0,71.f),Bottom=FMath::Min(Y1,H-90.f);
        for(float X:{X0,X1}) Edge(X,Top,X,Bottom);
        if(Y0>=71) Edge(X0,Y0,X1,Y0);
        if(Y1<=H-90) Edge(X0,Y1,X1,Y1);
    }
    if(!SiteGuide)
    {
        // A quiet label above the outline, or beside Frame when its top
        // edge is outside the view or too close to another instrument.
        const FString Caption=Box?TEXT("Exposure frame   ")+WatchLens::Distance(Site):
            TEXT("Exposure collects the whole ")+WatchLens::Distance(Site)+TEXT(" frame");
        const float Span=FMath::Min(344.f,TextWidth(Caption,14,5)+20.f);
        const bool Above=Box && W*.5f-HalfW>=380 && H*.5f-HalfH>=236;
        const float Left=Above?W*.5f-(Tiny?Span*.5f:HalfW):223.f;
        const float Top=Above?H*.5f-HalfH-32.f:172.f;
        Plate(Left,Top,Span,28,4,Ink(0x061522,.89f));
        Label(Caption,Left+10,Top+5,14,Paper,5,0,Span-20);
        return Tiny;
    }
    const bool Plan=Orbital || C.mode==wf::Mode::SAR || C.mode==wf::Mode::ISAR;
    // The original scale is valid for the plan products only. Keep it
    // above the loss timer and to the right of any watch notification.
    const float Width=FMath::Max(322.f,.18f*W+110.f);
    const float X=W-34-Width,Y=H-(Plan?234.f:206.f);
    Plate(X,Y,Width,Plan?68:40,6,Ink(0x06111b,.92f));
    Fill(X+1,Y+10,3,20,Gold);
    Label(TEXT("Site frame   ")+WatchLens::Distance(Site),X+16,Y+10,15,Gold,1,0,151);
    Label(TEXT("View  ")+WatchLens::Distance(C.span),W-49,Y+10,15,Paper,2,2,132);
    if(Plan)
    {
        int Scale=1;
        for(int Metres:{1,2,5,10,20,50,100,200,500,1000,2000,5000,10000})
            if(Metres<=.18*C.span) Scale=Metres;
        const float Left=X+16,Right=Left+float(Scale*W/C.span);
        Stroke(Left,Y+49,Right,Y+49,Paper,1.5f);
        for(int I=0;I<=4;++I)
        {
            const float Tick=FMath::Lerp(Left,Right,I*.25f);
            Stroke(Tick,Y+(I%2?46:42),Tick,Y+(I%2?51:54),Paper,1.5f);
        }
        Label(Scale<1000?Num(Scale)+TEXT(" m"):Num(Scale/1000)+TEXT(" km"),W-49,Y+39,15,Paper,2,2,72);
    }
    // At wide zoom use the true outline itself for aiming. Fixed reticle
    // brackets would otherwise straddle the site or obscure it entirely.
    return Tiny;
}

void ACoralHUD::DrawSensorDetail(const wf::Camera& C)
{
    const auto& D=C.data;
    const bool Radar=C.mode==wf::Mode::SAR || C.mode==wf::Mode::ISAR;
    const bool Nav=C.freeLook || C.field>=0;
    const bool PreviewLoss=!Nav && D["previewGsd"].n()>C.gsd;
    const bool Track=Radar && D["radarTrack"].has();
    const bool Delay=C.canCapture && (D["commercial"].b() || D["latency"].n()>0);
    const bool Warning=C.canCapture && (D["dark"].b() || D["jam"].n()>0 || D["dazzle"].n()>0);
    const int Rows=Nav?6:6+int(!Radar)+int(PreviewLoss)+int(Track)+int(Delay)+int(Warning);
    const int Gaps=Nav?1:2+int(Delay || Warning);
    const float Height=56+Rows*26+Gaps*14;
    SensorBottom=210+Height;
    Plate(34,210,338,Height,6,Ink(0x06111b,.96f));
    Fill(39,210,328,2,Teal);
    const TCHAR* ModeText=C.mode==wf::Mode::SAR?TEXT("Synthetic aperture radar"):
        C.mode==wf::Mode::ISAR?TEXT("Inverse synthetic aperture radar"):
        C.mode==wf::Mode::IR?TEXT("Infrared"):TEXT("Electro-optical");
    Label(Nav?TEXT("Navigation camera"):ModeText,50,222,17,Paper,1,0,249);
    if(Button(TEXT("Esc"),308,217,49,30,3,14)) SensorInfo=false;
    float Y=256;
    auto Row=[&](const TCHAR* Title,const FString& Value,FLinearColor Tint=Paper)
    {
        Label(Title,50,Y,15,Fog,0,0,115);
        Label(Value,356,Y,15,Tint,2,2,183);
        Y+=26;
    };
    auto Divide=[&]() { Fill(50,Y+4,306,1,Rule); Y+=14; };
    using WatchLens::Bearing;
    auto Angle=[](double Degrees) { return FString::Printf(TEXT("%+.1f°"),Degrees); };
    if(Nav)
    {
        const auto Flight=Game.assets[Asset].data["flight"];
        const double Heading=C.field>=0?Game.fields[C.field].heading+C.yaw:Flight["heading"].n();
        Row(TEXT("Look bearing"),Bearing(LookAz),Teal);
        Row(TEXT("Pitch"),Angle(LookEl));
        Row(TEXT("Field of view"),WatchLens::FieldAngle(LookFOV));
        Divide();
        Row(TEXT("Heading"),Bearing(Heading));
        if(C.field>=0) Row(TEXT("Above ground"),FString::Printf(TEXT("%.1f m"),HeightAGL));
        else Row(TEXT("Altitude"),FString::Printf(TEXT("%.1f km"),Flight["alt"].n(D["free"]["alt"].n()*.001)));
        Row(TEXT("Sun elevation"),Angle(D["sun"].n(D["solar"]["elevation"].n())));
        return;
    }

    // Same tier boundaries as sensors.js, including exactly 1 and 2.5 m.
    const TCHAR* Tier=C.gsd<.4?TEXT("Very high"):C.gsd<=1?TEXT("High"):C.gsd<=2.5?TEXT("Medium"):TEXT("Low");
    Row(TEXT("GSD"),FString::Printf(TEXT("%.2f m   %s"),C.gsd,Tier),Teal);
    if(PreviewLoss) Row(TEXT("Preview"),FString::Printf(TEXT("%.2f m"),D["previewGsd"].n()),Gold);
    Row(TEXT("NIIRS"),FString::Printf(TEXT("%.1f"),D["niirs"].n()));
    Divide();
    const double Lat=D["lat"].n(), Lon=D["lon"].n();
    Row(TEXT("Aim"),FString::Printf(TEXT("%.4f%s  %.4f%s"),FMath::Abs(Lat),Lat<0?TEXT("S"):TEXT("N"),
        FMath::Abs(Lon),Lon<0?TEXT("W"):TEXT("E")));
    Row(TEXT("Elevation / az."),Angle(D["elevation"].n())+TEXT("  /  ")+Bearing(C.azimuth));
    Row(TEXT("Slant range"),FString::Printf(TEXT("%.1f km"),D["slantKm"].n()));
    if(Track) Row(TEXT("Radar track"),Bearing(D["radarTrack"].n()));
    Divide();
    if(Radar) Row(TEXT("Cloud"),TEXT("Not a factor"),Fog);
    else
    {
        Row(TEXT("Cloud / CFLOS"),FString::Printf(TEXT("%.0f%%  /  %.0f%%"),100*C.cloud,100*D["cflos"].n()));
        Row(TEXT("Sun elevation"),Angle(D["sun"].n()));
    }
    if(Delay || Warning) Divide();
    if(Delay)
    {
        const double Seconds=D["latency"].n();
        Row(D["commercial"].b()?TEXT("Commercial"):TEXT("PED backlog"),
            Seconds>0?WatchLens::Delay(Seconds)+TEXT(" delay"):FString(TEXT("No delay")),Gold);
    }
    if(Warning)
        Row(TEXT("Interference"),D["dark"].b()?TEXT("Low light"):D["dazzle"].n()>0?TEXT("Laser dazzle"):TEXT("Radar jamming"),Gold);
}
