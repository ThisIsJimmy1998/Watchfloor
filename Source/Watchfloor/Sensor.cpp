#include "CoralHUD.h"
#include "Palette.h"
#include "Sites.h"
#include "World/ReviewCameras.h"
#include "World/Visitors.inl"
#include "Localities/Flyby.inl"
#include "Camera/CameraActor.h"
#include "Camera/CameraComponent.h"
#include "Camera/PlayerCameraManager.h"
#include "GameFramework/PlayerController.h"
#include "Materials/MaterialInstanceDynamic.h"

using namespace DeskInk;

#include "CueProjection.h"
#include "SensorSteering.h"
#include "MovingCue.inl"
#include "FeedControls.inl"
#include "FeedOrders.inl"
#include "SensorPanel.inl"

void ACoralHUD::ResetLens()
{
    FollowingTraffic=false;
    FeedDrag={}; GimbalHeld=0;
    Zoom=1; Pan=Tilt=0; Locked=true; Game.panX=Game.panZ=Game.fieldWidth=0;
}
// A moving cue can open much wider than its exposure. Carry the actual
// view through both the mode buttons and the keyboard shortcut. The new
// band can still have a smaller search area or a shorter steering limit.
void ACoralHUD::SelectFeedMode(int ModeIndex)
{
    if(Pending>=0 || !Work.LiveFixID.IsEmpty()) return;
    const auto Before=Game.camera(Asset);
    const bool Ground=!Orbital && Before.canCapture && Before.site>=0;
    const double PreviousField=Game.fieldWidth;
    if(Ground) Game.fieldWidth=Before.span;
    const bool Changed=ModeIndex==INDEX_NONE?Game.cycleMode(Asset):Game.selectMode(Asset,ModeIndex);
    if(!Changed) Game.fieldWidth=PreviousField;
    else
    {
        FeedDrag={}; GimbalHeld=0;
        if(Ground)
        {
            const auto After=Game.camera(Asset);
            if(After.canCapture && After.pir==Before.pir && After.span>0.)
            {
                Game.fieldWidth=After.span;
                Zoom=float(After.data["extent"].n(1800.)/After.span);
                Game.panX=After.data["pan"]["x"].n();
                Game.panZ=After.data["pan"]["z"].n();
            }
            else ResetLens();
        }
    }
    Notify();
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
    else Game.refreshView(); // Re-read the centred cue even with the watch paused.
    ViewingAhead=!Exit && Game.camera(Asset).freeLook;
    if(WasFree!=ViewingAhead) FrameAge=0;
}

void ACoralHUD::ToggleTracking()
{
    FeedDrag={};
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
    FeedMenu=FFeedMenu{};
    SensorBottom=0;
    if(Game.now<Game.highWater) { Say(TEXT("Return to the latest time to open the live feed."));return; }
    if(Chart.Pick.Selected>=0 && Chart.Pick.Selected!=Index) {
        Chart.Pick.Clear(); Board.Revision=-1;
    }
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

// Fiery Cross shares fixed pads between two cues. Concealment can
// replace the neighbouring radar stations with tarps without changing
// the fighter roster or its own mask. The first row distinguishes all
// four authored pad layouts. Ignore moving parts and nearby traffic.
static FString ReefPadLayout(const wf::Camera& C)
{
    // A steered shot may need the other harbour survey or shoal works
    // even when the original task, object count and sensor do not change.
    if(C.site==1 || C.site==2)
        return C.data["scene"].str()+TEXT("/")+CoralSites::FixedScene(C)["scene"].str();
    // Looking away makes the lens neutral. The TEL layout and its
    // concealed substitute both have four rows, even across expiry.
    if(C.site==0 && C.key=="RADARS") return C.data["objects"][0]["kind"].str();
    if(C.site==0 && C.key=="FIGHTERS")
        for(const auto& Other:C.data["neighbors"].items())
            if(Other["scene"].s()=="RADARS") return Other["objects"][0]["kind"].str();
    return {};
}

bool ACoralHUD::SiteSettled(const wf::Camera& C) const
{
    // A fresh shutter read can cross a mask boundary before PointCamera.
    return FrameAge>=4 && Scene==C.site+3 && Population==C.count && ReefPads==ReefPadLayout(C);
}

// All bands on a given aircraft share the sight line. Only a satellite
// has a north-up plan image. Use these angles for both the raster and
// the ground under the zoom cursor.
static double SiteBearing(const wf::Camera& C,bool Orbital)
{
    return Orbital?0.:C.azimuth+180.;
}

static double SitePitch(const wf::Camera& C,bool Orbital)
{
    return Orbital?-89.99:C.pitch;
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
    const FString NextPads=ReefPadLayout(C);
    if(Scene!=NextScene || Population!=C.count || SubjectKey!=Subject || ReefPads!=NextPads)
    {
        Landscape.Build(GetWorld(),NextScene);
        if(C.site>=0) CoralSites::Populate(Landscape,C);
        // A change in camouflage, position or traffic rebuilds meshes,
        // but the operator keeps the same sight line on the same cue.
        if(Scene!=NextScene || LensCue!=C.pir || LensSubject!=Utf(C.key)) ResetLens();
        LensCue=C.pir; LensSubject=Utf(C.key);
        // Replacing only the far pads must preserve the user's pan and zoom.
        ReefPads=NextPads;
        SubjectKey=Subject; Scene=NextScene; Population=C.count; FrameAge=0;
        UE_LOG(LogTemp,Display,TEXT("Watchfloor live scene %d at %.3f"),Scene,Game.now);
    }
    if(C.site>=0) CoralSites::Animate(Landscape,C,!SmokeQA || PreviewStep==5 || PreviewStep%2==0);
    if(C.orbitalPreview && C.data["orbitalPreview"]["regional"].b())
        Globe.OrbitGround(Landscape.Root(),C.data["lat"].n(),C.data["lon"].n(),C.span);
    // Paired control images hide one scenery layer in the QA view only.
    if(C.field>=0) WatchVisitors::Update(Landscape,TrafficMask==1?wf::J():C.data["visitors"],Game.now,C.mode);
    ++FrameAge;
    const float Local=FMath::Fmod(float(Game.now)+(C.field==2?10:8)*3600.f,86400.f);
    const bool Radar=C.mode==wf::Mode::SAR || C.mode==wf::Mode::ISAR;
    // Radar illumination represents an active imaging source, independent of sunlight.
    const auto Moon=C.data["moon"];
    const double Compass=C.field>=0?Game.fields[C.field].heading:CoralSites::Heading(C.site);
    const bool Natural=C.mode==wf::Mode::EO && (C.field>=0 || C.freeLook) &&
        Moon.object() && C.data["solar"]["elevation"].has();
    const FNavigationLight Lunar=Natural?FNavigationLight{Moon["altitude"].n(-100.),
        Moon["azimuth"].n()-Compass,Moon["lit"].n()}:FNavigationLight{};
    // Turning the free camera must not change sunlight over the entire scene.
    const float SceneCloud=C.freeLook?float(C.data["navigationCloud"].n(C.cloud)):
        C.site>=0?float(C.cloud):float(C.data["fieldWeather"].n(.16));
    Landscape.Update(Radar?29700:Local,Radar?.04f:SceneCloud,
        Radar?100.:C.data["solar"]["elevation"].n(100.),
        C.data["solar"]["azimuth"].n()-Compass,C.freeLook,C.mode==wf::Mode::EO,Lunar);
    if(C.freeLook && C.site>=0)
    {
        const auto SkyDeck=C.data["deck"];
        Landscape.NavigationDeck({SkyDeck["x"].n(),SkyDeck["z"].n()},SkyDeck["threshold"].n(2),
            {SkyDeck["dx"].n(),SkyDeck["dz"].n()},CoralSites::Heading(C.site));
    }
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
        Landscape.FinishRampShade();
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
        Yaw=SiteBearing(C,Orbital)-CoralSites::Heading(C.site);
        Pitch=SitePitch(C,Orbital);
        FocusX=C.data["panX"].n(); FocusZ=C.data["panZ"].n();
        const double Angle=FMath::DegreesToRadians(CoralSites::Heading(C.site));
        const FVector Centre(FocusX*sin(Angle)-FocusZ*cos(Angle),FocusX*cos(Angle)+FocusZ*sin(Angle),0);
        SensorRange=WatchLens::SiteRange(C.span,Orbital);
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
    // Every live lens specifies the horizontal angle, including the
    // waiting pad, traffic follow and the common takeoff camera.
    Lens->bOverrideAspectRatioAxisConstraint=true;
    Lens->SetAspectRatioAxisConstraint(AspectRatio_MaintainXFOV);
    RasterFOV=LookFOV; Lens->SetFieldOfView(LookFOV);
    // Show the physical angle for collection. The renderer uses a shorter
    // local range to maintain depth precision.
    if(C.site>=0) LookFOV=C.fov;
    FPostProcessSettings& PP=Lens->PostProcessSettings;
    PP.bOverride_AutoExposureBias=true;
    const float Twilight=FMath::Min(Local/3600.f-6.f,18.f-Local/3600.f);
    const float Gain=2.f*(1-FMath::SmoothStep(0.f,1.3f,Twilight));
    PP.AutoExposureBias=Radar?-.30f:C.night?(C.mode==wf::Mode::IR?4.5f:1.8f):Gain+(C.field>=0?-.10f:-.73f);
    const double LightAngle=C.data["solar"]["elevation"].n(45.);
    // Use the final physical lens angle and camera transform, including
    // this frame's heading lock and gimbal motion. Never light evidence.
    static const bool NoGlows=FParse::Param(FCommandLine::Get(),TEXT("WatchTrafficQA")) &&
        FParse::Param(FCommandLine::Get(),TEXT("WatchPatrolBaselineQA"));
    const bool Navigation=!NoGlows && C.mode==wf::Mode::EO && !C.canCapture && (C.field>=0 || C.freeLook);
    const double Focal=Navigation && RasterFOV>0.?.5*Game.width/FMath::Tan(FMath::DegreesToRadians(.5*RasterFOV)):0.;
    WatchEscort::Lens Escort;
    // Pending clears only after evidence readback. The held preview
    // remains for one recovery frame while the live scene is restored.
    if(C.site>=0 && C.live && C.canCapture && !Orbital && !Radar && !C.freeLook &&
        Page==Screen::Feed && Pending<0 && Work.LiveFixID.IsEmpty() &&
        TrafficMask!=2 && Game.now>=Game.highWater)
    {
        const auto Challenge=Game.state["intercept"];
        if(Challenge.object() && Challenge["asset"].s()==Game.assets[Asset].uid &&
           Challenge["patrol"].has() && Game.now>=Challenge["t"].n() && Game.now<Challenge["lossAt"].n() &&
           (!Challenge["choice"].has() || Challenge["choice"].s()=="proceed"))
        {
            const auto Steer=C.data["pan"];
            Escort={Game.now-Challenge["t"].n(),C.data["extent"].n(C.span),C.span,SensorRange,
                    Steer["x"].n(),Steer["z"].n(),C.azimuth+180.,C.pitch};
        }
    }
    const auto PassState=WatchFlyby::Update(Landscape,TrafficMask==2?wf::J():C.data["redAir"],Game.now,
        C.field>=0?0.:CoralSites::Heading(C.site),Camera->GetActorTransform(),Focal,Game.height,{LightAngle,SceneCloud},Escort);
    // Clear temporal history once before an exposure or a paired blank
    // control. No camera or clock change is needed on subsequent frames.
    if(PassState==WatchFlyby::EClosePass::Cleared && (Pending>=0 || TrafficMask==2) &&
        PlayerOwner->PlayerCameraManager) PlayerOwner->PlayerCameraManager->SetGameCameraCutThisFrame();
    if(Natural) PP.AutoExposureBias=float(FNavigationLight::Gain(LightAngle,C.field>=0)
        +.68*FNavigationLight::Twilight(LightAngle));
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
    const bool Optical=C.mode==wf::Mode::EO;
    const float Sunlit=Natural?float(FNavigationLight::Day(LightAngle)):C.night?0.f:1.f;
    const float DayOptical=Optical?Sunlit:0.f;
    PP.bOverride_BloomIntensity=true; PP.BloomIntensity=Radar?0:FMath::Lerp(.23f,.15f,DayOptical);
    PP.bOverride_VignetteIntensity=true; PP.VignetteIntensity=FMath::Lerp(.24f,.11f,DayOptical);
    PP.bOverride_MotionBlurAmount=true; PP.MotionBlurAmount=Rate==1 && C.field>=0?.14f:0;
    PP.bOverride_MotionBlurMax=true; PP.MotionBlurMax=1.2f;
    PP.bOverride_FilmGrainIntensity=true; PP.FilmGrainIntensity=Radar?.45f:FMath::Lerp(.29f,Optical?.025f:.11f,Sunlit);
    PP.bOverride_ColorSaturation=true; PP.ColorSaturation=FVector4(1,1,1,Optical?FMath::Lerp(.89,.99,double(Sunlit)):Optics?1.:0.);
    if(Optics) {
        auto Parameter=[&](FName Key,double Value){ Optics->SetScalarParameterValue(Key,float(Value)); };
        Parameter(TEXT("Mode"),float(C.mode)); Parameter(TEXT("WatchSeconds"),Game.now);
        Parameter(TEXT("SiteIndex"),C.site);
        Parameter(TEXT("ThermalPuffs"),C.site>=0 && C.mode==wf::Mode::IR &&
            C.data["smoke"].count()>0 && !C.data["orbitalPreview"]["regional"].b());
        Parameter(TEXT("ClosePatrol"),PassState==WatchFlyby::EClosePass::Visible?1.f:0.f);
        // A level look has no finite ground sample distance. Keep the
        // forward lens and let depth and fog shape the airborne picture.
        Parameter(TEXT("FieldMeters"),C.site>=0 && !C.freeLook?C.span:0);
        Parameter(TEXT("GSD"),C.freeLook?0.:Pending>=0 && PreviewFrameHold?C.gsd:C.data["previewGsd"].n(C.gsd));
        Parameter(TEXT("Cloud"),C.cloud); Parameter(TEXT("ClearSight"),C.data["cflos"].n(1));
        Parameter(TEXT("Jam"),C.data["jam"].n()); Parameter(TEXT("Dazzle"),C.data["dazzle"].n());
        Parameter(TEXT("SunAngle"),C.data["sun"].n(45)); Parameter(TEXT("Elevation"),C.data["elevation"].n(90));
        // The material weights radar returns along the range direction in
        // screen space. The aircraft is down-screen in every oblique image.
        // Cloud projection and north-up orbital radar use geographic azimuth.
        Parameter(TEXT("Azimuth"),Radar && !Orbital?180.:C.azimuth);
        Parameter(TEXT("Orbital"),Orbital?1:0);
        Parameter(TEXT("AimEast"),FocusX); Parameter(TEXT("AimSouth"),FocusZ); Parameter(TEXT("FrameRange"),SensorRange);
        const auto Deck=C.data["deck"];
        Parameter(TEXT("DeckX"),Deck["x"].n()); Parameter(TEXT("DeckZ"),Deck["z"].n());
        Parameter(TEXT("Threshold"),Deck["threshold"].n(2)); Parameter(TEXT("GradientX"),Deck["dx"].n());
        Parameter(TEXT("GradientZ"),Deck["dz"].n());
    }
}

#include "AirBrief.inl"

void ACoralHUD::DrawSensor()
{
    // Sample the watch at the lens rate during close passes. Waiting on
    // the pad cannot open a collection or trigger a new airborne warning.
    if(FollowingTraffic) Game.refreshView(true);
    else Game.sampleFieldMotion(Rate==0);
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
    UpdateAirBrief();
    const auto Call=Game.state["intercept"];
    const bool Intercept=Call.object() && Call["asset"].s()==A.uid && Game.now>=Game.highWater &&
        Game.now>=Call["t"].n() && Game.now<Call["lossAt"].n() && A.phase!=wf::Phase::Lost;
    const bool Decision=Intercept && !Call["choice"].has();
    const bool HUD=!FeedMenu.Open() && CollectorCursor==INDEX_NONE && !Clean;
    const bool FeedInput=HUD && !Decision && Pending<0 && Work.LiveFixID.IsEmpty();
    const float ShutterX=CX-40, DockY=H-72;
    const bool OverShutter=FVector2D(MX-ShutterX,MY-DockY).SizeSquared()<=41.f*41.f;
    const bool ShutterShown=HUD && !C.freeLook && !C.orbitalPreview && C.field<0;
    if(ShutterShown && Click && OverShutter) { Click=false; Capture(); }
    const bool OnPanel=(ShowAlert() && AlertBounds().IsInside(FVector2D(MX,MY))) || (HUD && (
        Inside(42,32,372+104*A.modes.size(),57) || Inside(W-412,32,370,57) || Inside(W-108,122,66,36) ||
        Inside(CX-170,DockY-42,340,84) || Inside(W-304,H-94,262,63) ||
        (Inside(42,H-85,96,48) && FeedTargets(C).Num()>1) ||
        (C.field>=0 && A.phase==wf::Phase::Ready && Inside(W-272,H-156,232,48)) ||
        ((Available || C.data["moving"].b()) && Inside(W-494,H-90,180,42)) ||
        (!ReceiptID.IsEmpty() && Inside(CX-226,H-213,452,59)) ||
        (AirBrief.Sighting.object() && Inside(W-566,177,320,144)) ||
        (SensorBottom>0 && (Inside(34,169,182,34) || (HasMovingCue(C) && Inside(222,169,135,34)) ||
        (SensorInfo && Inside(34,210,338,SensorBottom-210))))));
    SensorBottom=0;
#include "FeedGimbal.inl"
#include "FeedDrag.inl"
    if(C.live && !Blocked)
    {
        if(C.freeLook) {
            if(Pan || Tilt || Zoom!=1.f) {
                const double Field=FMath::RadiansToDegrees(2.*atan(tan(FMath::DegreesToRadians(C.fov*.5))/Zoom));
                Game.steerView(Asset,C.yaw+Pan,C.pitch+Tilt,Field,C.headingLocked && !Pan && !Tilt);
                Pan=Tilt=0; Zoom=1.f;
                C=Game.camera(Asset);
                if(!C.live || !C.freeLook) return;
            }
            Locked=C.headingLocked;
        }
        else if(Pending==Asset && PreviewFrameHold)
        {
            // The shutter records the site frame, even at a different
            // console zoom. Use that span for geometry, optics and ray
            // calibration together, leaving the live aim and zoom intact.
            C=Game.camera(Asset);
            C.span=ExposureField;
        }
        else if(C.site>=0 && Pending<0) {
            const double Base=C.data["extent"].n(1800);
            // A manual step may return to exactly 1x. Only a reset clears
            // fieldWidth and asks the simulator to frame the subject again.
            const double UserField=Zoom==1 && Game.fieldWidth==0.?0.:
                std::clamp(Base/Zoom,C.data["narrowest"].n(50.),C.data["widest"].n(40000.));
            const double Bearing=FMath::DegreesToRadians(LookAz);
            const double Dx=C.span*Pan/FMath::Max(.001f,LookFOV), Dy=C.span*Tilt/FMath::Max(.001f,LookFOV);
            if(DragEast || DragSouth || Pan || Tilt || Game.fieldWidth!=UserField || (Locked && (Game.panX || Game.panZ))) {
                // Zoom about the pointer on an unlocked ground picture.
                // Airfield, heading lock and off-target views retain their
                // centre. Authored pan and lens limits still apply on refresh.
                const auto Wheel=[this](FKey Key) { return PlayerOwner->WasInputKeyJustPressed(Key); };
                if(!Locked && C.canCapture && !FeedDrag.Button.IsValid() && Surface &&
                   (Wheel(EKeys::MouseScrollUp) || Wheel(EKeys::MouseScrollDown))) {
                    const double Az=SiteBearing(C,Orbital), Dip=SitePitch(C,Orbital);
                    const double U=MX/W-.5, V=(MY-H*.5)/W;
                    const auto Before=WatchLens::GroundAt(U,V,C.span,Az,Dip,Orbital);
                    const auto After=WatchLens::GroundAt(U,V,UserField>0.?UserField:Base,Az,Dip,Orbital);
                    if(Before.Valid && After.Valid) {
                        Game.panX+=Before.East-After.East;
                        Game.panZ+=Before.South-After.South;
                    }
                }
                Game.fieldWidth=UserField;
                Game.panX=Locked?0.:Game.panX+DragEast+cos(Bearing)*Dx+sin(Bearing)*Dy;
                Game.panZ=Locked?0.:Game.panZ+DragSouth+sin(Bearing)*Dx-cos(Bearing)*Dy;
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
        // Sample only after input. A pending shutter always draws the exact
        // full read at exposure time, including its restored evidence span.
        if(Pending<0 && C.canCapture && !Orbital && Work.LiveFixID.IsEmpty())
            Game.sampleSiteMotion(Asset,C,Rate==0);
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
        if(!FeedMenu.Open() && CollectorCursor==INDEX_NONE && Arriving && Button(A.field<0?TEXT("Advance to pass    >"):TEXT("Advance to arrival    >"),CX-134,CY+208,268,48,1))
        { Advance(A.eta); Rate=1; }
        Clean=false;
    }
    if(Pending>=0) {
        Work.LiveFixID.Reset();
        if(PreviewFrameHold) return;
        Click=false;
    }
    const bool Historical=Game.now<Game.highWater;
    const auto DrawShutter=[&]()
    {
        const bool Ready=ShutterShown && C.canCapture && !Historical && SiteSettled(C);
        const auto Rim=Ready?(OverShutter?Teal:Paper):Ink(0xc5d8df,.7f);
        Disc(ShutterX,DockY,40,Ink(0x061420,.68f));
        if(Ready) Ring(ShutterX,DockY,39,Rim,2.5f);
        else for(int I=0;I<32;++I) {
            const float T=I*UE_PI/16.f;
            Stroke(ShutterX+39*cos(T),DockY+39*sin(T),ShutterX+39*cos(T+.115f),DockY+39*sin(T+.115f),Rim,2.f);
        }
        if(Pending>=0) Plate(ShutterX-10,DockY-10,20,20,4,Teal);
        else Disc(ShutterX,DockY,33,Ready?Rim:Ink(0x657a88,.53f));
    };
    if(HUD && !Decision) FeedShade();
    // The original warning stayed on this feed after Proceed. Never
    // expose a future response, a replay decision or another crew's timer.
    if(Intercept)
    {
        const int Seconds=FMath::CeilToInt(Call["lossAt"].n()-Game.now);
        const FString Remaining=FString::Printf(TEXT("%02d:%02d"),Seconds/60,Seconds%60);
        if(!Call["choice"].has()) {
            if(FeedMenu.Open()) { FeedMenu=FFeedMenu{}; Click=false; }
            CollectorCursor=INDEX_NONE;
            Work.LiveFixID.Reset();
            // The warning overlays the feed. Keep the available shutter
            // visible at its normal hit target while the operator decides.
            if(ShutterShown) DrawShutter();
            DrawIntercept(Remaining);
            return;
        }
        if(!Clean && Call["choice"].s()=="proceed" && Call["responded"].has() &&
           Game.now>=Call["responded"].n()) {
            Fill(W-440,H-154,408,44,Ink(0x060e16,.94));
            Fill(W-440,H-154,4,44,AlertRed);
            Label(TEXT("J-20 INTERCEPT  /  LOSS IN ")+Remaining,W-236,H-144,17,AlertRed,2,1);
        }
    }
    if(Clean) { Work.LiveFixID.Reset(); return; }
    if(CollectorCursor!=INDEX_NONE) { DrawCollectors(); return; }
    if(FeedMenu.Open()) { DrawFeedMenu(); return; }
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
    if(!Work.LiveFixID.IsEmpty() && !OnPanel && Tap(0,90,W,H-200)) {
        WriteLiveFix(C,FVector2D(MX/W,MY/H),Camera->GetActorLocation().Z*.01);
        return;
    }
    if(C.live && FrameAge>=3)
    {
        const bool SmallFrame=Work.LiveFixID.IsEmpty() && DrawSensorPanel(C);
        auto Reticle=[&](float X1,float Y1,float X2,float Y2)
        {
            Stroke(X1,Y1,X2,Y2,Ink(0x02080d,.64f),3.f);
            Stroke(X1,Y1,X2,Y2,Ink(0xf7fcff,.94f),1.25f);
        };
        for(int I:{-1,1})
        {
            if(SmallFrame) break;
            Reticle(CX+I*7,CY,CX+I*24,CY);
            Reticle(CX,CY+I*7,CX,CY+I*24);
            for(int J:{-1,1})
            {
                Reticle(CX+I*76,CY+J*55,CX+I*62,CY+J*55);
                Reticle(CX+I*76,CY+J*55,CX+I*76,CY+J*41);
            }
        }
    }
#include "Viewfinder.inl"
    if(Moving) {
        const FString Prompt=Work.LiveFixID.IsEmpty() ?
            (Eligible.IsEmpty()?FString(TEXT("Mark fix    F")):TEXT("Fix    F    /    ")+Num(FMath::CeilToInt(Left))+TEXT(" s")) :
            FString(TEXT("Cancel fix    F"));
        if(Button(Prompt,W-494,H-90,180,42,Eligible.IsEmpty()?0:2,16) || PlayerOwner->WasInputKeyJustPressed(EKeys::F)) {
            if(!Work.LiveFixID.IsEmpty()) Work.LiveFixID.Reset();
            else if(Eligible.IsEmpty()) Say(TEXT("Take an exposure. Mark here within 30 s of capture, or later in Imagery."));
            else Work.LiveFixID=Eligible;
        }
        if(!Work.LiveFixID.IsEmpty()) {
            Fill(CX-222,151,444,35,Ink(0x02080d,.86));
            Label(TEXT("Click the subject on ")+Work.LiveFixID+TEXT("    /    Esc to cancel"),CX,159,16,Teal,1,1,422);
            if(!OnPanel && Inside(0,90,W,H-200)) Ring(MX,MY,12,Teal,2);
        }
    } else if(Available) {
        if(Button(FollowingTraffic?TEXT("Stop following   T"):TEXT("Follow traffic   T"),
                  W-494,H-90,180,42,FollowingTraffic?2:0,16)) ToggleTraffic();
    }
    if(C.orbitalPreview)
    {
        // The former standby view also offered a jump to the next pass.
        const bool Idle=C.data["orbitalPreview"]["phase"].s()=="idle";
        const double Opening=Idle && A.pir>=0 && A.eta<Game.pirs[A.pir].deadline ?
            A.eta:C.data["orbitalPreview"]["opens"].n();
        if(Opening>Game.now && Opening<wf::Day) {
            const FString Title=TEXT("Pass in ")+Num(FMath::CeilToInt(Opening-Game.now))+TEXT(" s    >");
            if(Button(Title,W-272,H-156,232,48,1,18)) { Advance(Opening); Rate=1; }
        }
    }
    else if(C.field>=0 && A.phase==wf::Phase::Ready)
    {
        const auto Order=A.data["assignment"];
        if(Order["stage"].s()=="pending" && Order["pir"].s()==Game.pirs[Pir].id)
            Label(Order["detail"].str(),W-43,H-144,16,Teal,2,2,232);
        else if(Button(TEXT("Launch to ")+Utf(Game.pirs[Pir].id),W-272,H-156,232,48,1,18))
        { if(Game.task(Asset,Pir,Standoff)) Rate=1; Notify(); }
    }

    if(Page==Screen::Feed && !Clean && Pending<0 && !FeedMenu.Open() && CollectorCursor==INDEX_NONE &&
        Work.LiveFixID.IsEmpty() && !Game.state["intercept"].object()) DrawAirBrief();
}
