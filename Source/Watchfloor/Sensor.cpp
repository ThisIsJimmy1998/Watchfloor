#include "CoralHUD.h"
#include "Palette.h"
#include "Sites.h"
#include "World/ReviewCameras.h"
#include "World/Visitors.inl"
#include "Localities/Flyby.inl"
#include "Camera/CameraActor.h"
#include "Camera/CameraComponent.h"
#include "GameFramework/PlayerController.h"
#include "Materials/MaterialInstanceDynamic.h"

using namespace DeskInk;

#include "FeedControls.inl"
#include "SensorPanel.inl"

void ACoralHUD::ResetLens()
{
    FollowingTraffic=false;
    Zoom=1; Pan=Tilt=0; Locked=true; Game.panX=Game.panZ=Game.fieldWidth=0;
}
// Looking away is a temporary navigation view. It must never create a
// capture, move a saved cue or survive a return to another collector.
void ACoralHUD::ChangeSight(bool Return)
{
    if(Pending>=0) return;
    const bool WasFree=ViewingAhead;
    const bool Exit=Return || WasFree;
    if(!Exit && !Game.camera(Asset).canLookAhead) return;
    ResetLens();
    Dragging=false;
    Work.LiveFixID.Reset();
    if(ViewingAhead) Game.returnToCue();
    else if(!Exit) Game.lookAhead(Asset,false);
    ViewingAhead=!Exit && Game.camera(Asset).freeLook;
    if(WasFree!=ViewingAhead) FrameAge=0;
}

void ACoralHUD::ToggleTracking()
{
    FollowingTraffic=false;
    Pan=Tilt=0;
    const auto C=Game.camera(Asset);
    if(!C.freeLook) { Locked=!Locked; return; }
    if(C.headingLocked) Game.steerView(Asset,C.yaw,C.pitch,C.fov);
    else Game.lookAhead(Asset,true);
}

void ACoralHUD::ToggleTraffic()
{
    if(FollowingTraffic) { ResetLens(); return; }
    const auto C=Game.camera(Asset);
    if(Pending>=0 || !C.live || C.field<0 || !C.data["trafficFollow"].object()) return;
    Dragging=false;
    FollowingTraffic=true;
    Locked=false;
}

void ACoralHUD::OpenSensor(int Index)
{
    SensorBottom=0;
    if(Game.now<Game.highWater) { Say(TEXT("Return to the latest time to open the live feed."));return; }
    // New live sessions default to real time. Retain the paused state
    // and let in-feed changes of collector keep the current clock rate.
    if(Page!=Screen::Feed)
    {
        ResumeRate=1;
        if(Rate>0) Rate=1;
    }
    Rewinding=false;
    CollectorCursor=INDEX_NONE;
    Dragging=ViewingAhead=false;
    Asset=Index; Orbital=Game.assets[Index].field<0; Clean=false; Page=Screen::Feed;
    FrameAge=0; ResetLens(); Work.LiveFixID.Reset();
    Game.observing=true;
    Game.select(Pir,Asset); Game.refresh();
}

void ACoralHUD::PointCamera(const wf::Camera& C)
{
    const int NextScene=C.field>=0?C.field:C.site+3;
    FString Subject=Utf(C.key+"-"+C.variant)+(C.data["ccd"].b()?TEXT("-ccd"):TEXT(""));
    // A fresh estimate can shift the local origin. Only a shore-anchored
    // scene needs to move the static island with that change of reference.
    if(C.key=="BARRIER" && (C.data["part"].s()!="moving" || C.variant=="true") &&
        !C.data["orbitalPreview"]["regional"].b())
        Subject+=FString::Printf(TEXT("-%s-%lld-%lld"),*C.data["part"].str(),
            FMath::RoundToInt(C.data["dx"].n()),FMath::RoundToInt(C.data["dz"].n()));
    if(Scene!=NextScene || Population!=C.count || SubjectKey!=Subject)
    {
        Landscape.Build(GetWorld(),NextScene);
        if(C.site>=0) CoralSites::Populate(Landscape,C);
        if(Scene!=NextScene || SubjectKey!=Subject) ResetLens();
        SubjectKey=Subject; Scene=NextScene; Population=C.count; FrameAge=0;
        UE_LOG(LogTemp,Display,TEXT("Watchfloor live scene %d at %.3f"),Scene,Game.now);
    }
    if(C.site>=0) CoralSites::Animate(Landscape,C);
    if(C.orbitalPreview && C.data["orbitalPreview"]["regional"].b())
        Globe.OrbitGround(Landscape.Root(),C.data["lat"].n(),C.data["lon"].n(),C.span);
    // Paired control images hide one scenery layer in the QA view only.
    if(C.field>=0) WatchVisitors::Update(Landscape,TrafficMask==1?wf::J():C.data["visitors"],Game.now);
    WatchFlyby::Update(Landscape,TrafficMask==2?wf::J():C.data["redAir"],Game.now,
        C.field>=0?0.:CoralSites::Heading(C.site));
    ++FrameAge;
    const float Local=FMath::Fmod(float(Game.now)+(C.field==2?10:8)*3600.f,86400.f);
    const bool Radar=C.mode==wf::Mode::SAR || C.mode==wf::Mode::ISAR;
    // Radar illumination represents an active imaging source, independent of sunlight.
    Landscape.Update(Radar?29700:Local,Radar?.04f:C.site>=0?float(C.cloud):float(C.data["fieldWeather"].n(.16)),
        Radar?100.:C.data["solar"]["elevation"].n(100.),
        C.data["solar"]["azimuth"].n()- (C.field>=0?Game.fields[C.field].heading:CoralSites::Heading(C.site)),C.freeLook);
    FVector Location;
    double Yaw=C.yaw,Pitch=C.pitch, Bank=0;
    if(C.field>=0)
    {
        // The standard climb is measured from the runway. Flying over a
        // cliff increases terrain clearance without dropping the aircraft.
        const double Ground=Landscape.FieldSurface(C.along,C.lateral);
        const double Lift=Game.assets[Asset].lift;
        const bool Departing=Lift>=0. && Game.now>=Lift && Game.now-Lift<wf::LaunchSeconds;
        Location={C.along,C.lateral,C.height+(Departing?0.:Ground)};
        UpdateBlueCollectors(C,Location);
        HeightAGL=Location.Z-Ground;
        const bool Rolling=Game.assets[Asset].phase==wf::Phase::Roll;
        const double T=Game.now;
        const double Shake=Rolling ? FMath::Clamp(C.along/1200.,.0,1.) : .085;
        // Suspension travel and a small residual gyro error. The path itself is deterministic.
        Location.Z+=Shake*(.005*sin(T*51)+.004*sin(T*77));
        Pitch+=Shake*(.045*sin(T*34)+.026*sin(T*53));
        Yaw+=.028*sin(T*1.9)+.027*cos(T*.73);
        Bank=.13*sin(T*1.83)+.04*cos(T*5.1)+.065*Shake*sin(T*41);
    }
    else if(C.freeLook)
    {
        // The free lens is at the actual collector eye. Apply the site's
        // geographic rotation to both the eye and the sight line.
        const double BearingOffset=CoralSites::Heading(C.site), A=FMath::DegreesToRadians(BearingOffset);
        const double Sine=FMath::Sin(A), Cosine=FMath::Cos(A);
        Location={C.along*Sine-C.lateral*Cosine,C.along*Cosine+C.lateral*Sine,C.height};
        Yaw=C.yaw-BearingOffset;
        FocusX=C.data["panX"].n(); FocusZ=C.data["panZ"].n();
        SensorRange=FMath::Max(1.,FVector(C.along-FocusX,C.lateral-FocusZ,C.height).Size());
    }
    else
    {
        // Plan-view satellite and radar products, oblique turret from the
        // propagated collector bearing. The local range avoids rendering the
        // entire atmosphere and keeps floating-point precision at the target.
        const bool PlanView=Orbital || Radar;
        Yaw=(PlanView?0.:C.azimuth+180.)-CoralSites::Heading(C.site);
        if(PlanView) Pitch=-89.99;
        FocusX=C.data["panX"].n(); FocusZ=C.data["panZ"].n();
        const double Angle=FMath::DegreesToRadians(CoralSites::Heading(C.site));
        const FVector Centre(FocusX*sin(Angle)-FocusZ*cos(Angle),FocusX*cos(Angle)+FocusZ*sin(Angle),0);
        SensorRange=FMath::Clamp(C.span*(PlanView?2.2:1.14),550.,15000.);
        Location=Centre-FRotator(Pitch,Yaw,0).Vector()*SensorRange;
        if(C.pir>=0 && !C.orbitalPreview) Pir=C.pir;
    }
    const double Bias=C.field>=0?Pan:0;
    LookAz=FMath::Fmod(float(Yaw+Bias)+(C.field>=0?Game.fields[C.field].heading:CoralSites::Heading(C.site))+1080.,360.);
    LookEl=FMath::Clamp(float(Pitch)+(C.field>=0?Tilt:0),-89.99f,36.f);
    LookFOV=C.freeLook?C.fov:C.site>=0?FMath::RadiansToDegrees(2.*atan(C.span/(2.*SensorRange))):
        FMath::RadiansToDegrees(2.*atan(tan(FMath::DegreesToRadians(C.fov*.5))/Zoom));
    // A separate north-up diagnostic for matching scene proportions. Only
    // the QA watch can select the inspection camera from a live feed.
    const bool Overview=Preview && (PreviewStep==49 || PreviewStep==51 || PreviewStep==53);
    if(Overview && C.field>=0 && C.field<3)
    {
        Location=AirfieldReview::Position(C.field);
        Yaw=-Game.fields[C.field].heading-Bias;
        Bank=0.; LookAz=0.f; LookEl=-90.f;
        LookFOV=AirfieldReview::FieldOfView();
        if(PreviewFrame==1) Landscape.ClearSkyForReview();
    }
    Camera->SetActorLocationAndRotation(Location*100,FRotator(LookEl,Yaw+Bias,Bank));
    auto* Lens=Camera->GetCameraComponent();
    Lens->bOverrideAspectRatioAxisConstraint=Overview || C.freeLook;
    if(Overview || C.freeLook) Lens->SetAspectRatioAxisConstraint(AspectRatio_MaintainXFOV);
    RasterFOV=LookFOV; Lens->SetFieldOfView(LookFOV);
    // Show the physical angle for collection. The renderer uses a shorter
    // local range to maintain depth precision.
    if(C.site>=0) LookFOV=C.fov;
    FPostProcessSettings& PP=Lens->PostProcessSettings;
    PP.bOverride_AutoExposureBias=true;
    const float Twilight=FMath::Min(Local/3600.f-6.f,18.f-Local/3600.f);
    const float Gain=2.f*(1-FMath::SmoothStep(0.f,1.3f,Twilight));
    PP.AutoExposureBias=Radar?-.30f:C.night?(C.mode==wf::Mode::IR?4.5f:1.8f):Gain+(C.field>=0?-.10f:-.73f);
    if(C.site>=0 && C.mode==wf::Mode::EO && !C.freeLook)
    {
        // The low-light flag is a collection rule. A camera's automatic
        // gain should be continuous across that threshold, including at
        // longitudes far from the nominal time-zone meridian.
        const float Sun=float(C.data["sun"].n(C.data["solar"]["elevation"].n(45.)));
        const float Early=1.f-FMath::SmoothStep(-1.f,13.f,Sun);
        const float Light=FMath::SmoothStep(-8.f,0.f,Sun);
        PP.AutoExposureBias=-.73f+Early*(3.32f+1.48f*Light);
    }
    PP.bOverride_AutoExposureApplyPhysicalCameraExposure=true;
    PP.AutoExposureApplyPhysicalCameraExposure=false;
    const bool DayOptical=C.mode==wf::Mode::EO && !C.night;
    PP.bOverride_BloomIntensity=true; PP.BloomIntensity=Radar?0:DayOptical?.15f:.23f;
    PP.bOverride_VignetteIntensity=true; PP.VignetteIntensity=DayOptical?.11f:.24f;
    PP.bOverride_MotionBlurAmount=true; PP.MotionBlurAmount=Rate==1 && C.field>=0?.14f:0;
    PP.bOverride_MotionBlurMax=true; PP.MotionBlurMax=1.2f;
    PP.bOverride_FilmGrainIntensity=true; PP.FilmGrainIntensity=Radar?.45f:C.night?.29f:DayOptical?.025f:.11f;
    PP.bOverride_ColorSaturation=true; PP.ColorSaturation=FVector4(1,1,1,DayOptical?.99:C.mode==wf::Mode::EO?.89:Optics?1.:0.);
    if(Optics) {
        auto Parameter=[&](FName Key,double Value){ Optics->SetScalarParameterValue(Key,float(Value)); };
        Parameter(TEXT("Mode"),float(C.mode)); Parameter(TEXT("WatchSeconds"),Game.now);
        Parameter(TEXT("SiteIndex"),C.site);
        // A level look has no finite ground sample distance. Keep the
        // forward lens and let depth and fog shape the airborne picture.
        Parameter(TEXT("FieldMeters"),C.site>=0 && !C.freeLook?C.span:0);
        Parameter(TEXT("GSD"),C.freeLook?0.:Pending>=0?C.gsd:C.data["previewGsd"].n(C.gsd));
        Parameter(TEXT("Cloud"),C.cloud); Parameter(TEXT("ClearSight"),C.data["cflos"].n(1));
        Parameter(TEXT("Jam"),C.data["jam"].n()); Parameter(TEXT("Dazzle"),C.data["dazzle"].n());
        Parameter(TEXT("SunAngle"),C.data["sun"].n(45)); Parameter(TEXT("Elevation"),C.data["elevation"].n(90));
        Parameter(TEXT("Azimuth"),C.azimuth); Parameter(TEXT("Orbital"),Orbital?1:0);
        Parameter(TEXT("AimEast"),FocusX); Parameter(TEXT("AimSouth"),FocusZ); Parameter(TEXT("FrameRange"),SensorRange);
        const auto Deck=C.data["deck"];
        Parameter(TEXT("DeckX"),Deck["x"].n()); Parameter(TEXT("DeckZ"),Deck["z"].n());
        Parameter(TEXT("Threshold"),Deck["threshold"].n(2)); Parameter(TEXT("GradientX"),Deck["dx"].n());
        Parameter(TEXT("GradientZ"),Deck["dz"].n());
    }
}

void ACoralHUD::DrawSensor()
{
    // Sample the watch at the lens rate during close passes. Waiting on
    // the pad cannot open a collection or trigger a new airborne warning.
    if(FollowingTraffic) Game.refreshView(true);
    const auto A=Game.assets[Asset];
    auto C=Game.camera(Asset);
    const float CX=W/2,CY=H/2;
    if(ViewingAhead && !C.freeLook) {
        ChangeSight(true);
        C=Game.camera(Asset);
    }
    ViewingAhead=C.freeLook;
    const auto Follow=C.data["trafficFollow"];
    const bool Available=C.live && C.field>=0 && Follow.object();
    if(FollowingTraffic && !Available) ResetLens();
    const bool Blocked=C.site>=0 && !C.canCapture && !C.freeLook && !C.orbitalPreview;
    const bool OnPanel=!Clean && Work.LiveFixID.IsEmpty() && SensorBottom>0 &&
        (Inside(34,169,182,34) || (SensorInfo && Inside(34,210,338,SensorBottom-210)));
    SensorBottom=0;
    // Process a mouse exposure before drawing any HUD primitives, just like C.
    if(CollectorCursor==INDEX_NONE && !Clean && !C.freeLook && !C.orbitalPreview &&
       C.field<0 && Tap(W-272,H-68,248,50)) Capture();
    if(C.live && !Blocked)
    {
        if(CollectorCursor==INDEX_NONE && Pending<0 && !OnPanel && Inside(0,80,W,H-215) && PlayerOwner->IsInputKeyDown(EKeys::RightMouseButton))
        {
            if(Dragging)
            {
                FollowingTraffic=false;
                Locked=false; Pan-=(MX-Previous.X)*LookFOV/W;
                Tilt+=float((MY-Previous.Y)*LookFOV/W);
                if(C.site<0) Tilt=FMath::Clamp(Tilt,float(-89-C.pitch),float(36-C.pitch));
            }
            Dragging=true; Previous={MX,MY};
        }
        else Dragging=false;
        if(C.freeLook) {
            if(Pan || Tilt || Zoom!=1.f) {
                const double Field=FMath::RadiansToDegrees(2.*atan(tan(FMath::DegreesToRadians(C.fov*.5))/Zoom));
                Game.steerView(Asset,C.yaw+Pan,C.pitch+Tilt,Field);
                Pan=Tilt=0; Zoom=1.f;
                C=Game.camera(Asset);
                if(!C.live || !C.freeLook) return;
            }
            Locked=C.headingLocked;
        }
        else if(C.site>=0) {
            const double Base=C.data["extent"].n(1800);
            double UserField=Zoom==1?0:std::clamp(Base/Zoom,C.data["narrowest"].n(50.),C.data["widest"].n(40000.));
            const double Bearing=FMath::DegreesToRadians(LookAz);
            const double Dx=C.span*Pan/FMath::Max(.001f,LookFOV), Dy=C.span*Tilt/FMath::Max(.001f,LookFOV);
            if(Pan || Tilt || Game.fieldWidth!=UserField || (Locked && (Game.panX || Game.panZ))) {
                Game.fieldWidth=UserField;
                Game.panX=Locked?0.:Game.panX+cos(Bearing)*Dx+sin(Bearing)*Dy;
                Game.panZ=Locked?0.:Game.panZ+sin(Bearing)*Dx-cos(Bearing)*Dy;
                Pan=Tilt=0;
                Game.refresh();
                C=Game.camera(Asset);
                if(!C.live || C.site<0) return;
                Game.panX=C.data["pan"]["x"].n(); Game.panZ=C.data["pan"]["z"].n();
            }
        }
        if(FollowingTraffic)
        {
            Pan=Follow["pan"].n();
            Tilt=FMath::Clamp(float(Follow["pitch"].n()-C.pitch),float(-89.-C.pitch),float(36.-C.pitch));
            const double Fov=Follow["fov"].n(C.fov);
            Zoom=FMath::Clamp(float(tan(FMath::DegreesToRadians(C.fov*.5))/
                tan(FMath::DegreesToRadians(Fov*.5))),.75f,16.f);
        }
        PointCamera(C);
        if(FrameAge<3)
        {
            Fill(0,0,W,H,Navy);
            Label(TEXT("ACQUIRING VIDEO"),CX,CY-12,18,Teal,2,1);
        }
    }
    else
    {
        if(Scene!=-1) { Landscape.Clear(); Scene=-1; FrameAge=0; }
        Fill(0,0,W,H,Navy);
        for(int I=0;I<3;++I) Ring(CX,CY-66,56+I*30,Rule,1);
        Mark(CX,CY-66,21,Ice);
        const double LostAt=C.data["lostAt"].n(-1.);
        const bool Lost=A.phase==wf::Phase::Lost && A.data["lost"].b() &&
            C.data["state"].s()=="lost" && C.data["asset"].s()==A.uid && LostAt>=0. && LostAt<=Game.now;
        Label(Lost?TEXT("Feed Lost"):Blocked?TEXT("View unavailable"):TEXT("Standby"),CX,CY+88,40,Paper,1,1);
        const FString Detail=Lost?Utf(A.id)+TEXT("   /   D1 ")+Clock(LostAt).Left(8)+TEXT(" UTC"):Utf(C.status);
        Label(Detail,CX,CY+146,19,Fog,0,1);
        if(Blocked && A.modes.size()>1)
            Label(TEXT("Press M to cycle the available sensor modes."),CX,CY+207,17,Teal,0,1);
        const bool Arriving=A.eta>Game.now && A.eta<wf::Day && !Blocked &&
            (A.phase==wf::Phase::Transit || A.phase==wf::Phase::Return ||
            (A.field<0 && A.pir>=0 && A.eta<Game.pirs[A.pir].deadline));
        if(CollectorCursor==INDEX_NONE && Arriving && Button(A.field<0?TEXT("Advance to pass    >"):TEXT("Advance to arrival    >"),CX-134,CY+208,268,48,1))
        { Advance(A.eta); Rate=1; }
        Clean=false;
    }
    if(Pending>=0) { Work.LiveFixID.Reset(); return; }
    // The original warning stayed on this feed after Proceed. Never
    // expose a future response, a replay decision or another crew's timer.
    const auto Call=Game.state["intercept"];
    if(Call.object() && Call["asset"].s()==A.uid && Game.now>=Game.highWater &&
       Game.now>=Call["t"].n() && Game.now<Call["lossAt"].n() && A.phase!=wf::Phase::Lost)
    {
        const int Seconds=FMath::CeilToInt(Call["lossAt"].n()-Game.now);
        const FString Remaining=FString::Printf(TEXT("%02d:%02d"),Seconds/60,Seconds%60);
        if(!Call["choice"].has()) {
            CollectorCursor=INDEX_NONE;
            Work.LiveFixID.Reset();
            Fill(CX-290,CY+124,580,44,Panel);
            Label(TEXT("Time to respond   ")+Remaining,CX,CY+134,18,Gold,2,1);
            DrawIntercept();
            return;
        }
        if(!Clean && Call["choice"].s()=="proceed" && Call["responded"].has() &&
           Game.now>=Call["responded"].n()) {
            Fill(W-440,H-154,408,44,Ink(0x060e16,.94));
            Fill(W-440,H-154,4,44,Gold);
            Label(TEXT("Proceeding   /   Feed loss in ")+Remaining,W-236,H-144,17,Gold,2,1);
        }
    }
    if(Clean) { Work.LiveFixID.Reset(); return; }
    if(CollectorCursor!=INDEX_NONE) { DrawCollectors(); return; }
    if(FeedGrid && C.live && FrameAge>=3)
    {
        for(int I:{1,2}) {
            Stroke(W*I/3,70,W*I/3,H-89,Ink(0xffffff,.33f),1);
            Stroke(0,H*I/3,W,H*I/3,Ink(0xffffff,.33f),1);
        }
    }
    const auto Fix=C.data["liveFix"];
    const bool Moving=C.live && C.canCapture && C.data["moving"].b() && FrameAge>=3;
    const double Left=Fix["until"].n(-1)-Game.now;
    const FString Eligible=Moving && Left>=0 && Game.now>=Game.highWater ? Fix["id"].str() : FString();
    if(!Work.LiveFixID.IsEmpty() && Work.LiveFixID!=Eligible) {
        Work.LiveFixID.Reset();
        Say(TEXT("Live fix closed. Mark the exposure in Imagery."));
    }
    if(!Work.LiveFixID.IsEmpty() && Tap(0,70,W,H-159)) {
        WriteLiveFix(C,FVector2D(MX/W,MY/H),Camera->GetActorLocation().Z*.01);
        return;
    }
    if(C.live && FrameAge>=3)
    {
        const bool SmallFrame=Work.LiveFixID.IsEmpty() && DrawSensorPanel(C);
        const float CX0=W*.5;
        auto Reticle=[&](float X1,float Y1,float X2,float Y2)
        {
            Stroke(X1,Y1,X2,Y2,Ink(0x070c0e,.63),3.5);
            Stroke(X1,Y1,X2,Y2,Ink(0xedf8eb,.94),1.25);
        };
        for(int I:{-1,1})
        {
            if(SmallFrame) break;
            Reticle(CX+I*8,CY,CX+I*39,CY);
            Reticle(CX,CY+I*8,CX,CY+I*39);
            for(int J:{-1,1})
            {
                Reticle(CX+I*86,CY+J*63,CX+I*70,CY+J*63);
                Reticle(CX+I*86,CY+J*63,CX+I*86,CY+J*47);
            }
        }
        for(int K=-16;K<=16;++K)
        {
            const float At=CX0+K*13;
            Reticle(At,98,At,98+(K%4?5:11));
        }
        Fill(CX0-37,112,74,27,Ink(0x02080d,.72));
        Label(FString::Printf(TEXT("%03d"),FMath::RoundToInt(LookAz)%360),CX0,114,17,Paper,2,1);
        Fill(34,103,182,60,Ink(0x02080d,.66));
        Label(FString::Printf(TEXT("%s   %04.1fx"),*Utf(wf::name(C.mode)),C.freeLook?C.data["widest"].n(42.)/FMath::Max(.001,double(C.fov)):Zoom),48,110,17,Paper,2);
        Label(FString::Printf(TEXT("FOV %05.1f DEG"),LookFOV),48,135,15,Paper,2);
        Fill(W-216,103,182,60,Ink(0x02080d,.66));
        Label(FString::Printf(TEXT("EL %+05.1f DEG"),LookEl),W-48,110,17,Paper,2,2);
        Label(C.freeLook?FString::Printf(TEXT("ALT %.0f M"),C.height):C.field>=0?FString::Printf(TEXT("AGL %05.1f M"),HeightAGL):FString::Printf(TEXT("GSD %.2f M"),C.gsd),W-48,135,15,Paper,2,2);
    }
    Fill(0,0,W,70,Ink(0x060e16,.94));
    if(Button(TEXT("<   Tasking"),20,15,131,40)) Page=Screen::Plan;
    if(DrawFeedSelection(C)) return;
    Fill(W*.45,30,9,9,C.live?Teal:Gold);
    Label(Utf(C.status),W*.45+20,23,18,C.live?Teal:Gold,1,0,W*.55-((C.freeLook || C.canLookAhead)?548:338));
    Label(Clock(Game.now),W-171,21,21,Paper,2,2);
    if(Button(TEXT("Imagery  ")+Num(Game.shots.size()),W-150,15,130,40)) Page=Screen::Image;
    Fill(0,H-89,W,89,Ink(0x060e16,.96));
    if(Button(Rate?TEXT("Pause"):TEXT("Play"),20,H-64,94,42)) { if(Rate) { ResumeRate=Rate; Rate=0; } else Rate=ResumeRate; }
    if(Button(Num(Rates[Rate])+TEXT("x"),121,H-64,77,42)) Rate=Rate>=5?1:Rate+1;
    if(Button(TEXT("Next event"),205,H-64,124,42)) { Advance(Game.nextEvent()); if(!Rate && Page!=Screen::End) Rate=ResumeRate; }
    if(Button(TEXT("–"),365,H-64,45,42)) { FollowingTraffic=false; Zoom=FMath::Max(C.site>=0?.025f:.75f,Zoom/1.5f); }
    if(Button(TEXT("+"),416,H-64,45,42)) { FollowingTraffic=false; Zoom=FMath::Min(C.site>=0?128.f:16.f,Zoom*1.5f); }
    if(Button(Locked?TEXT("Locked   L"):TEXT("Free   L"),468,H-64,128,42,Locked?2:0)) ToggleTracking();
    if(Button(C.freeLook?TEXT("Cue   R"):TEXT("Reset   R"),603,H-64,103,42)) ChangeSight(true);
    if((C.canLookAhead || C.freeLook) && Button(C.freeLook?TEXT("Return   V"):TEXT("Ahead   V"),W-516,14,112,42,C.freeLook?2:0,16)) ChangeSight(false);
    if(Button(TEXT("Hide   H"),713,H-64,100,42)) Clean=true;
    if(Moving) {
        const FString Prompt=Work.LiveFixID.IsEmpty() ?
            (Eligible.IsEmpty()?FString(TEXT("Mark fix    F")):TEXT("Fix    F    /    ")+Num(FMath::CeilToInt(Left))+TEXT(" s")) :
            FString(TEXT("Cancel fix    F"));
        if(Button(Prompt,826,H-64,188,42,Eligible.IsEmpty()?0:2,16) || PlayerOwner->WasInputKeyJustPressed(EKeys::F)) {
            if(!Work.LiveFixID.IsEmpty()) Work.LiveFixID.Reset();
            else if(Eligible.IsEmpty()) Say(TEXT("Take an exposure. Mark here within 30 s of capture, or later in Imagery."));
            else Work.LiveFixID=Eligible;
        }
        if(!Work.LiveFixID.IsEmpty()) {
            Fill(CX-222,151,444,35,Ink(0x02080d,.86));
            Label(TEXT("Click the subject on ")+Work.LiveFixID+TEXT("    /    Esc to cancel"),CX,159,16,Teal,1,1,422);
            if(Inside(0,70,W,H-159)) Ring(MX,MY,12,Teal,2);
        }
    } else if(Available) {
        if(Button(FollowingTraffic?TEXT("Stop following   T"):TEXT("Follow traffic   T"),
                  826,H-64,188,42,FollowingTraffic?2:0,16)) ToggleTraffic();
    } else Label(TEXT("ARROWS TO STEER"),836,H-51,13,Fog,2);
    if((C.field<0 || C.data["sensors"].count()>1) && Button(Utf(wf::name(A.mode()))+TEXT("    M"),W-396,H-64,110,42)) { Game.cycleMode(Asset); Notify(); }
    if(C.freeLook) Label(TEXT("NAVIGATION CAMERA"),W-32,H-55,16,Fog,2,2);
    else if(C.orbitalPreview)
    {
        const double Opening=C.data["orbitalPreview"]["opens"].n();
        if(Opening>Game.now && Opening<wf::Day) {
            const FString Title=TEXT("Pass in ")+Num(FMath::CeilToInt(Opening-Game.now))+TEXT(" s    >");
            if(Button(Title,W-272,H-68,248,50,1,18)) { Advance(Opening); Rate=1; }
        } else Label(TEXT("SHUTTER UNAVAILABLE"),W-32,H-55,16,Fog,2,2);
    }
    else if(C.field>=0 && A.phase==wf::Phase::Ready)
    {
        if(Button(TEXT("Launch to ")+Utf(Game.pirs[Pir].id),W-272,H-68,248,50,1,18))
        { if(Game.task(Asset,Pir,Standoff)) Rate=1; Notify(); }
    }
    else if(C.field>=0) Label(TEXT("NAVIGATION CAMERA"),W-32,H-55,16,Fog,2,2);
    else Button(TEXT("Capture    C"),W-272,H-68,248,50,C.canCapture?1:0,18);
}
