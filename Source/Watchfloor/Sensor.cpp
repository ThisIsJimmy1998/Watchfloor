#include "CoralHUD.h"
#include "Palette.h"
#include "Sites.h"
#include "Camera/CameraActor.h"
#include "Camera/CameraComponent.h"
#include "GameFramework/PlayerController.h"
#include "Materials/MaterialInstanceDynamic.h"

using namespace DeskInk;

void ACoralHUD::ResetLens()
{
    Zoom=1; Pan=Tilt=0; Locked=true;
}
void ACoralHUD::OpenSensor(int Index)
{
    Asset=Index; Orbital=Asset>=7; Clean=false; Page=Screen::Feed;
    FrameAge=0; ResetLens();
}

void ACoralHUD::PointCamera(const wf::Camera& C)
{
    const int NextScene=C.field>=0?C.field:C.site+3;
    if(Scene!=NextScene || Population!=C.count)
    {
        Landscape.Build(GetWorld(),NextScene);
        if(C.site>=0) CoralSites::Populate(Landscape,C.site,C.count);
        Scene=NextScene; Population=C.count; FrameAge=0; ResetLens();
        UE_LOG(LogTemp,Display,TEXT("Watchfloor live scene %d at %.3f"),Scene,Game.now);
    }
    ++FrameAge;
    const float Local=FMath::Fmod(float(Game.now)+(C.field==2?10:8)*3600.f,86400.f);
    const bool Radar=C.mode==wf::Mode::SAR || C.mode==wf::Mode::ISAR;
    // Radar illumination represents an active imaging source, independent of sunlight.
    Landscape.Update(Radar?29700:Local,Radar?.04f:C.cloudy?.96f:.16f+.09f*FMath::Sin(Local*.00063f));
    FVector Location;
    double Yaw=C.yaw,Pitch=C.pitch, Bank=0;
    if(C.field>=0)
    {
        Location={C.along,C.lateral,C.height};
        const bool Rolling=Game.assets[Asset].phase==wf::Phase::Roll;
        const double T=Game.now;
        const double Shake=Rolling ? FMath::Clamp(C.along/1200.,.0,1.) : .085;
        // Suspension travel and a small residual gyro error. The path itself is deterministic.
        Location.Z+=Shake*(.005*sin(T*51)+.004*sin(T*77));
        Pitch+=Shake*(.045*sin(T*34)+.026*sin(T*53));
        Yaw+=.028*sin(T*1.9)+.027*cos(T*.73);
        Bank=.13*sin(T*1.83)+.04*cos(T*5.1)+.065*Shake*sin(T*41);
    }
    else
    {
        const double Bearing=Asset>=7 ? 68+32*C.orbit : C.orbit*360;
        const double Range=.5*CoralSites::Span(C.site)/tan(FMath::DegreesToRadians(FMath::Max(C.fov,47.)*.5));
        const FRotator Look(Pitch,Bearing,0);
        Location=FVector(0,0,C.site==0||C.site==3?2:0)-Look.Vector()*Range;
        Yaw=Bearing;
        if(C.pir>=0) Pir=C.pir;
    }
    LookAz=FMath::Fmod(float(Yaw)+Pan+(C.field>=0?Game.fields[C.field].heading:CoralSites::Heading(C.site))+1080.,360.);
    LookEl=FMath::Clamp(float(Pitch)+Tilt,-89.9f,36.f);
    const double WideFov=C.site>=0?FMath::Max(C.fov,47.):C.fov;
    LookFOV=FMath::RadiansToDegrees(2.*atan(tan(FMath::DegreesToRadians(WideFov*.5))/Zoom));
    Camera->SetActorLocationAndRotation(Location*100,FRotator(LookEl,Yaw+Pan,Bank));
    auto* Lens=Camera->GetCameraComponent();
    Lens->SetFieldOfView(LookFOV);
    FPostProcessSettings& PP=Lens->PostProcessSettings;
    PP.bOverride_AutoExposureBias=true;
    const float Twilight=FMath::Min(Local/3600.f-6.f,18.f-Local/3600.f);
    const float Gain=2.f*(1-FMath::SmoothStep(0.f,1.3f,Twilight));
    PP.AutoExposureBias=Radar?-.30f:C.night?(C.mode==wf::Mode::IR?4.5f:1.8f):Gain+(C.field>=0?-.12f:-.38f);
    PP.bOverride_AutoExposureApplyPhysicalCameraExposure=true;
    PP.AutoExposureApplyPhysicalCameraExposure=false;
    PP.bOverride_BloomIntensity=true; PP.BloomIntensity=Radar?0:.23f;
    PP.bOverride_VignetteIntensity=true; PP.VignetteIntensity=.24f;
    PP.bOverride_MotionBlurAmount=true; PP.MotionBlurAmount=Rate==1 && C.field>=0?.14f:0;
    PP.bOverride_MotionBlurMax=true; PP.MotionBlurMax=1.2f;
    PP.bOverride_FilmGrainIntensity=true; PP.FilmGrainIntensity=Radar?.45f:C.night?.29f:.11f;
    PP.bOverride_ColorSaturation=true; PP.ColorSaturation=FVector4(1,1,1,C.mode==wf::Mode::EO?.89:Optics?1.:0.);
    if(Optics) Optics->SetScalarParameterValue(TEXT("Mode"),float(C.mode));
}

void ACoralHUD::DrawSensor()
{
    const auto& A=Game.assets[Asset];
    const auto C=Game.camera(Asset);
    const float CX=W/2,CY=H/2;
    const bool Blocked=C.site>=0 && !C.canCapture;
    // Process a mouse exposure before drawing any HUD primitives, just like C.
    if(!Clean && C.field<0 && Tap(W-272,H-68,248,50)) Capture();
    if(C.live && !Blocked)
    {
        if(Inside(0,80,W,H-215) && PlayerOwner->IsInputKeyDown(EKeys::RightMouseButton))
        {
            if(Dragging)
            {
                Locked=false; Pan-=(MX-Previous.X)*LookFOV/W;
                Tilt=FMath::Clamp(Tilt+float((MY-Previous.Y)*LookFOV/W),float(-89-C.pitch),float(36-C.pitch));
            }
            Dragging=true; Previous={MX,MY};
        }
        else Dragging=false;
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
        Label(Blocked?TEXT("View unavailable"):TEXT("Standby"),CX,CY+88,40,Paper,1,1);
        Label(Utf(C.status),CX,CY+146,19,Fog,0,1);
        if(Blocked && A.modes.size()>1)
            Label(TEXT("Press M to cycle the available sensor modes."),CX,CY+207,17,Teal,0,1);
        const bool Arriving=A.eta>Game.now && A.eta<wf::Day && !Blocked &&
            (A.phase==wf::Phase::Transit || A.phase==wf::Phase::Return ||
            (A.field<0 && A.pir>=0 && A.eta<Game.pirs[A.pir].deadline));
        if(Arriving && Button(A.field<0?TEXT("Advance to pass    >"):TEXT("Advance to arrival    >"),CX-134,CY+208,268,48,1))
        { Advance(A.eta); Rate=1; }
        Clean=false;
    }
    if(Clean || Pending>=0) return;
    if(C.live && FrameAge>=3)
    {
        const float CX0=W*.5;
        auto Reticle=[&](float X1,float Y1,float X2,float Y2)
        {
            Stroke(X1,Y1,X2,Y2,Ink(0x070c0e,.63),3.5);
            Stroke(X1,Y1,X2,Y2,Ink(0xedf8eb,.94),1.25);
        };
        for(int I:{-1,1})
        {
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
        Label(FString::Printf(TEXT("%s   %04.1fx"),*Utf(wf::name(C.mode)),Zoom),48,110,17,Paper,2);
        Label(FString::Printf(TEXT("FOV %05.1f DEG"),LookFOV),48,135,15,Paper,2);
        Fill(W-216,103,182,60,Ink(0x02080d,.66));
        Label(FString::Printf(TEXT("EL %+05.1f DEG"),LookEl),W-48,110,17,Paper,2,2);
        Label(C.field>=0?FString::Printf(TEXT("AGL %05.1f M"),C.height-Landscape.FieldSurface(C.along,C.lateral)):TEXT("DETAIL  ")+Num(C.quality),W-48,135,15,Paper,2,2);
    }
    Fill(0,0,W,70,Ink(0x060e16,.94));
    if(Button(TEXT("<   Tasking"),20,15,131,40)) Page=Screen::Plan;
    Label(Utf(A.id),178,20,23,Paper,1);
    const FString Subject=C.field>=0?Utf(Game.fields[C.field].name):C.site>=0?Utf(Game.pirs[C.pir].title):Utf(A.type);
    Label(Subject.ToUpper(),340,25,16,Fog,2,0,258);
    Fill(W*.45,30,9,9,C.live?Teal:Gold);
    Label(Utf(C.status),W*.45+20,23,18,C.live?Teal:Gold,1,0,W*.55-338);
    Label(Clock(Game.now),W-171,21,21,Paper,2,2);
    if(Button(TEXT("Imagery  ")+Num(Game.shots.size()),W-150,15,130,40)) Page=Screen::Image;
    Fill(0,H-89,W,89,Ink(0x060e16,.96));
    if(Button(Rate?TEXT("Pause"):TEXT("Play"),20,H-64,94,42)) { if(Rate) { ResumeRate=Rate; Rate=0; } else Rate=ResumeRate; }
    if(Button(Num(Rates[Rate])+TEXT("x"),121,H-64,77,42)) Rate=Rate>=5?1:Rate+1;
    if(Button(TEXT("Next event"),205,H-64,124,42)) { Advance(Game.nextEvent()); Rate=1; }
    if(Button(TEXT("–"),365,H-64,45,42)) Zoom=FMath::Max(C.site>=0?.4f:.75f,Zoom/1.5f);
    if(Button(TEXT("+"),416,H-64,45,42)) Zoom=FMath::Min(16.f,Zoom*1.5f);
    if(Button(Locked?TEXT("Locked   L"):TEXT("Free   L"),468,H-64,128,42,Locked?2:0)) { Locked=!Locked; Pan=Tilt=0; }
    if(Button(TEXT("Reset   R"),603,H-64,103,42)) ResetLens();
    if(Button(TEXT("Hide   H"),713,H-64,100,42)) Clean=true;
    Label(TEXT("ARROWS TO STEER"),836,H-51,13,Fog,2);
    if(C.field<0 && Button(Utf(wf::name(A.mode()))+TEXT("    M"),W-396,H-64,110,42)) { Game.cycleMode(Asset); Notify(); }
    if(C.field>=0 && A.phase==wf::Phase::Ready)
    {
        if(Button(TEXT("Launch to ")+Utf(Game.pirs[Pir].id),W-272,H-68,248,50,1,18))
        { if(Game.task(Asset,Pir,Standoff)) Rate=1; Notify(); }
    }
    else if(C.field>=0) Label(TEXT("NAVIGATION CAMERA"),W-32,H-55,16,Fog,2,2);
    else Button(TEXT("Capture    C"),W-272,H-68,248,50,C.canCapture?1:0,18);
}
