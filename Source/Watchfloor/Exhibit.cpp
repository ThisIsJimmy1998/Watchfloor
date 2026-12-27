#include "CoralHUD.h"
#include "Palette.h"
#include "Art/WatchArt.h"
#include "Camera/CameraActor.h"
#include "Camera/CameraComponent.h"
#include "Components/DirectionalLightComponent.h"
#include "Engine/World.h"
#include "GameFramework/PlayerController.h"
#include "Materials/MaterialInstanceDynamic.h"
#include "ProceduralMeshComponent.h"

using namespace DeskInk;

namespace
{
// Original notional diorama coordinates. One gallery unit is 6.5 metres.
constexpr double GalleryUnit=6.5;
FVector ShorePoint(double East,double Up,double South)
{
    return FVector(-South,East,Up)*GalleryUnit;
}
FVector ExhibitFocus(bool Laser)
{
    return Laser ? ShorePoint(0.,.637,-.83) : ShorePoint(0.,.581,-.175);
}
bool HasExhibit(const wf::J& Site)
{
    return Site["kind"].s()=="asat_laser" ||
        (Site["kind"].s()=="sam" && Site["name"].str().StartsWith(TEXT("HQ-9")));
}
FString ExhibitName(const wf::J& Site)
{
    FString Name=Site["name"].str(), Prefix, Suffix;
    if(Name.Split(TEXT(", "),&Prefix,&Suffix)) Name=Suffix;
    if(Name.Split(TEXT(" ("),&Prefix,&Suffix)) Name=Prefix;
    return Name;
}

// Precompute the upper profile of the scenery once. The eye rises gently over
// the trees behind each compound and can descend to sea level from the front.
constexpr int32 Sectors=72, Rings=56;
void ComputeSkyline(FWatchExhibit& State,UProceduralMeshComponent* Model)
{
    State.Skyline.Init(0.f,Sectors*Rings);
    const auto* Mesh=Model ? Model->GetProcMeshSection(0) : nullptr;
    if(!Mesh) return;
    const auto Centre=ExhibitFocus(State.Laser);
    for(const auto& V:Mesh->ProcVertexBuffer)
    {
        const FVector P=V.Position*.01;
        const FVector D=P-Centre;
        if(D.Z<.09*GalleryUnit || (P.X<5.96*GalleryUnit && FMath::Abs(P.Y)<3.9*GalleryUnit)) continue;
        const double R=D.Size2D();
        const int32 Ring=FMath::FloorToInt(2.*R/GalleryUnit);
        if(Ring>=Rings) continue;
        const int32 Sector=FMath::RoundToInt(FMath::Atan2(D.Y,-D.X)*Sectors/(2.*UE_PI));
        const float Elev=float(FMath::Atan2(D.Z+.076*GalleryUnit,R)+.053);
        for(int32 Offset=-5;Offset<=5;++Offset)
        {
            const float Fade=1.f-FMath::SmoothStep(1.f,5.25f,float(FMath::Abs(Offset)));
            auto& Bin=State.Skyline[((Sector+Offset+Sectors)%Sectors)*Rings+Ring];
            Bin=FMath::Max(Bin,Fade*Elev);
        }
    }
}

double OrbitHeight(const FWatchExhibit& State,double Range)
{
    const double Sector=State.Yaw*Sectors/(2.*UE_PI);
    const int32 Centre=FMath::RoundToInt(Sector);
    const double Mix=Sector-Centre+.5;
    double Profile[3]={};
    for(int32 I=0;I<3;++I)
    {
        const int32 Start=((Centre+2*Sectors+I-1)%Sectors)*Rings;
        for(int32 K=0;K<Rings;++K)
        {
            const double R=K*.5;
            const double Weight=FMath::SmoothStep(R*.79-.27,R,Range/GalleryUnit);
            Profile[I]=FMath::Max(Profile[I],State.Skyline[Start+K]*Weight);
        }
    }
    return FMath::Max(State.Pitch,Profile[1]+.5*(Profile[0]-Profile[1])*FMath::Square(1.-Mix)+
        .5*(Profile[2]-Profile[1])*Mix*Mix);
}

// The two site dioramas share a 14-strip double-sided pennant. The
// original 192 samples loop every five turns. Reconstruct them in local
// metres so the hoist stays attached and the moving edge casts its shadow.
void WavePennant(FWatchExhibit& State,double T)
{
    auto* Mesh=State.Pennant.Get();
    if(!Mesh) return;
    constexpr int32 Strips=14, Samples=192, Count=Strips*4;
    constexpr double Period=5.*UE_DOUBLE_PI/2.;
    const int32 Frame=FMath::FloorToInt(FMath::Fmod(T,Period)*Samples/Period)%Samples;
    if(Frame==State.ClothFrame) return;
    const auto* Cloth=Mesh->GetProcMeshSection(0);
    if(!Cloth || Cloth->ProcVertexBuffer.Num()!=Count || Cloth->ProcIndexBuffer.Num()!=Strips*6) return;
    State.ClothFrame=Frame;
    TArray<FVector> Positions, Normals;
    TArray<FProcMeshTangent> Tangents;
    Positions.Reserve(Count); Normals.Reserve(Count); Tangents.Reserve(Count);
    const double Seconds=Frame*Period/Samples;
    for(int32 I=0;I<Count;++I)
    {
        const double U=double(I/4+(I%4==1 || I%4==2 ? 1 : 0))/Strips;
        const double V=I%4>=2 ? 1. : 0.;
        const double Phase=U*9.-Seconds*4.+.55*V;
        Positions.Add(100.*ShorePoint(.91*U,-V*(.52-.21*U)-.08*U+.045*U*FMath::Cos(Phase),
            U*(.27+.12*FMath::Sin(Phase)+.06*FMath::Sin(1.8*Phase))));
        Normals.Add(FVector::ZeroVector);
    }
    for(int32 J=0;J<Cloth->ProcIndexBuffer.Num();J+=3)
    {
        const auto* Tri=Cloth->ProcIndexBuffer.GetData()+J;
        const FVector& A=Positions[Tri[0]];
        const FVector N=FVector::CrossProduct(Positions[Tri[2]]-A,Positions[Tri[1]]-A);
        for(int32 Corner=0;Corner<3;++Corner) Normals[Tri[Corner]]+=N;
    }
    for(auto& N:Normals)
    {
        N.Normalize();
        const FVector Guide=FMath::Abs(N.X)<.9?FVector::ForwardVector:FVector::RightVector;
        Tangents.Emplace((Guide-N*FVector::DotProduct(Guide,N)).GetSafeNormal(),false);
    }
    Mesh->UpdateMeshSection(0,Positions,Normals,{},{},Tangents);
}

// The game's status is authoritative. Smooth short movements, but restore
// the exact pose after a large jump in either direction through the watch.
void PoseExhibit(FWatchExhibit& State,const wf::J& Status,double T,double SunUp)
{
    const double Step=FMath::Abs(T-State.LastMotion);
    const bool Snap=Step>3. || State.LastMotion<0.;
    State.LastMotion=T;
    auto Move=[&](double& Now,double Goal,double RateRad)
    {
        const double Gap=FMath::UnwindRadians(Goal-Now);
        Now=Snap ? Goal : Now+FMath::Clamp(Gap,-RateRad*Step,RateRad*Step);
    };
    const auto Track=Status["tracking"];
    const double Heading=UE_PI-FMath::DegreesToRadians(Track["bearing"].n());
    // The old shore viewer used a continuous twilight cue for lamp faces.
    // These are separate from the stage lighting and sensor materials.
    const double Dusk=FMath::SmoothStep(0.,.15687,.05234-SunUp);
    const bool SkyChanged=Snap || Dusk!=State.Dusk;
    State.Dusk=Dusk;
    if(SkyChanged && State.WorkshopLight.IsValid())
        State.WorkshopLight->SetScalarParameterValue(TEXT("Radiance"),float(.29+.93*Dusk));
    else if(!State.WorkshopLight.IsValid() && State.Lamps.IsValid())
        State.Lamps->SetVisibility(SunUp<.08);
    WavePennant(State,T);
    if(State.Laser)
    {
        Move(State.Azimuth,Track.object()?Heading:.35,.7);
        Move(State.Elevation,Track.object()?FMath::DegreesToRadians(FMath::Clamp(Track["elevation"].n(60.),12.,88.)):1.3,.5);
        for(int I=0;I<2;++I)
        {
            if(State.Dome[I].IsValid()) State.Dome[I]->SetRelativeRotation(FRotator(0.,-FMath::RadiansToDegrees(State.Azimuth),0.));
            if(State.Scope[I].IsValid()) State.Scope[I]->SetRelativeRotation(FRotator(-FMath::RadiansToDegrees(State.Elevation),0.,0.));
        }
        // Original defence-sites.js slew. Only the watch supplies firing.
        // First appearance and jumps over three seconds snap to that state.
        const bool Firing=Status["firing"].object() || Status["firing"].b();
        const double Goal=Firing?1.:0.;
        const double Power=Snap?Goal:State.BeamDrive+FMath::Clamp(Goal-State.BeamDrive,-1.6*Step,1.6*Step);
        if((SkyChanged || Power!=State.BeamDrive) && State.Beam.IsValid())
        {
            if(State.BeamLight.IsValid())
            {
                State.BeamLight->SetScalarParameterValue(TEXT("Radiance"),float(Power*(.55+.45*Dusk)));
                State.Beam->SetVisibility(Power>.01);
            }
            else State.Beam->SetVisibility(Firing);
        }
        State.BeamDrive=Power;
    }
    else
    {
        constexpr int Order[]={1,2,0,3};
        constexpr double Yaws[]={-180.,-180.,-90.,90.};
        for(int Rank=0;Rank<4;++Rank)
        {
            const int I=Order[Rank];
            Move(State.Raised[I],Rank<Status["erected"].n(2.) ? 0. : UE_PI*.5,.16);
            if(State.Pack[I].IsValid()) State.Pack[I]->SetRelativeRotation(
                FRotator(FMath::RadiansToDegrees(State.Raised[I]),Yaws[I],0.));
        }
        Move(State.Azimuth,Track.object()?Heading:UE_PI*.5+.2+.8*FMath::Sin(T*.21),.9);
        if(State.Radar.IsValid()) State.Radar->SetRelativeRotation(FRotator(0.,-FMath::RadiansToDegrees(State.Azimuth),0.));
        if(State.Array.IsValid()) State.Array->SetRelativeRotation(FRotator(0.,90.-FMath::RadiansToDegrees(T*.63),0.));
    }
}
}

void ACoralHUD::RefreshExhibit()
{
    const auto PictureData=Game.request(wf::obj({{"op","picture"},{"t",Game.now},{"details",true}}));
    Exhibit.LastTime=Game.now;
    Exhibit.ReadAt=Elapsed+.25;
    if(!PictureData["sites"].count()) return;
    Exhibit.Sites.Reset();
    for(const auto& Site:PictureData["sites"].items())
        if(HasExhibit(Site) && Site["status"].object()) Exhibit.Sites.Add(Site);
}

void ACoralHUD::OpenExhibit(const wf::J& Site)
{
    if(!HasExhibit(Site)) return;
    const FString ID=Site["id"].str();
    const bool Laser=Site["kind"].s()=="asat_laser";
    const bool Reuse=Page==Screen::Exhibit && Exhibit.Laser==Laser && Landscape.Root();
    if(!Reuse) Exhibit=FWatchExhibit{};
    Exhibit.SiteID=ID;
    Exhibit.Laser=Laser;
    Exhibit.Yaw=.7; Exhibit.Pitch=.42; Exhibit.Zoom=1.; Exhibit.Drag=false;
    Exhibit.LastMotion=-1.; Exhibit.StartTime=Elapsed;
    RefreshExhibit();
    if(Reuse) return;
    Scene=Laser?98:97;
    Landscape.Build(GetWorld(),Scene);
    auto* Stage=Landscape.Root();
    if(!Stage) { Scene=-1; Say(TEXT("Unable to open this exhibit.")); return; }
    ReturnTo=Screen::Log;
    Page=Screen::Exhibit;
    auto* Base=WatchArt::Spawn(Stage,Stage->GetRootComponent(),Laser?TEXT("ex_laser"):TEXT("ex_sam"),{0.,0.,-2.});
    if(!Base) { CloseExhibit(); Say(TEXT("The model is unavailable.")); return; }
    // Only the stationary waterfront receives the site finish. Moving
    // equipment, pennant, lights and all feed cameras keep their materials.
    auto* Shore=LoadObject<UMaterialInterface>(nullptr,TEXT("/Game/Art/M_Shore.M_Shore"));
    if(Shore)
    {
        Shore->EnsureIsComplete();
        Base->SetMaterial(0,Shore);
    }
    ComputeSkyline(Exhibit,Base);
    auto Add=[&](const TCHAR* Name,FVector P)
    {
        return WatchArt::Spawn(Stage,Base,Name,P);
    };
    Exhibit.Lamps=Add(Laser?TEXT("ex_laser_lights"):TEXT("ex_sam_lights"),FVector::ZeroVector);
    if(Exhibit.Lamps.IsValid()) Exhibit.Lamps->SetCastShadow(false);
    Exhibit.Pennant=Add(TEXT("ex_flag"),Laser?ShorePoint(2.62,1.316,1.9):ShorePoint(1.9,1.336,-3.05));
    if(Exhibit.Pennant.IsValid()) Exhibit.Pennant->SetRelativeScale3D(FVector(.5));
    if(Laser)
    {
        for(int I=0;I<2;++I)
        {
            Exhibit.Dome[I]=Add(I?TEXT("ex_dome1"):TEXT("ex_dome0"),I?ShorePoint(1.95,.76,.55):ShorePoint(.12,1.1,-.9));
            if(Exhibit.Dome[I].IsValid()) Exhibit.Scope[I]=WatchArt::Spawn(Stage,Exhibit.Dome[I].Get(),
                I?TEXT("ex_scope1"):TEXT("ex_scope0"),ShorePoint(0.,I?.069:.138,0.));
        }
        if(Exhibit.Scope[0].IsValid())
            Exhibit.Beam=WatchArt::Spawn(Stage,Exhibit.Scope[0].Get(),TEXT("ex_beam"),FVector::ZeroVector);
        if(Exhibit.Beam.IsValid()) { Exhibit.Beam->SetCastShadow(false); Exhibit.Beam->SetVisibility(false); }
    }
    else
    {
        const FVector Pivots[]={ShorePoint(-1.45,.502,1.965),ShorePoint(1.45,.502,1.965),
            ShorePoint(-2.765,.502,-1.),ShorePoint(2.765,.502,-1.)};
        for(int I=0;I<4;++I) Exhibit.Pack[I]=Add(TEXT("ex_pack"),Pivots[I]);
        Exhibit.Radar=Add(TEXT("ex_radar"),ShorePoint(-.115,.502,-.15));
        Exhibit.Array=Add(TEXT("ex_array"),ShorePoint(.48,.54,1.55));
    }
    // Both beam skins share a draw call. Zero coverage adds the bright core
    // through the wider sleeve, while workshop lights retain full coverage.
    if(auto* Light=LoadObject<UMaterialInterface>(nullptr,TEXT("/Game/Art/M_ExhibitLight.M_ExhibitLight")))
    {
        Light->EnsureIsComplete();
        const auto AttachLight=[Light](UProceduralMeshComponent* Part,float Coverage)
        {
            if(!Part) return static_cast<UMaterialInstanceDynamic*>(nullptr);
            auto* Instance=Part->CreateDynamicMaterialInstance(0,Light);
            if(Instance) Instance->SetScalarParameterValue(TEXT("Coverage"),Coverage);
            return Instance;
        };
        Exhibit.WorkshopLight=AttachLight(Exhibit.Lamps.Get(),1.f);
        Exhibit.BeamLight=AttachLight(Exhibit.Beam.Get(),0.f);
    }
    if(auto* Sun=Stage->FindComponentByClass<UDirectionalLightComponent>())
    {
        Sun->SetDynamicShadowDistanceMovableLight(24700.f);
        Sun->SetShadowBias(.21f);
    }
    auto* Lens=Camera->GetCameraComponent();
    if(Optics) Lens->AddOrUpdateBlendable(Optics,0.f);
    auto& PP=Lens->PostProcessSettings;
    PP.bOverride_AutoExposureApplyPhysicalCameraExposure=true;
    PP.AutoExposureApplyPhysicalCameraExposure=false;
    PP.bOverride_AutoExposureBias=true;
    PP.bOverride_ColorSaturation=true; PP.ColorSaturation=FVector4(1,1,1,.96);
    PP.bOverride_VignetteIntensity=true; PP.VignetteIntensity=.16f;
    PP.bOverride_BloomIntensity=true; PP.BloomIntensity=.2f;
    PP.bOverride_MotionBlurAmount=true; PP.MotionBlurAmount=0.f;
    PP.bOverride_FilmGrainIntensity=true; PP.FilmGrainIntensity=0.f;
}

void ACoralHUD::CloseExhibit()
{
    if(Optics) Camera->GetCameraComponent()->AddOrUpdateBlendable(Optics,1.f);
    Landscape.Clear();
    Scene=-1; FrameAge=0;
    Exhibit=FWatchExhibit{};
    Page=ReturnTo;
}

void ACoralHUD::DrawExhibit()
{
    if(Game.now!=Exhibit.LastTime && (Elapsed>=Exhibit.ReadAt || Game.now<Exhibit.LastTime || !Rate))
        RefreshExhibit();
    const auto* Active=Exhibit.Sites.FindByPredicate([this](const wf::J& S0){return S0["id"].str()==Exhibit.SiteID;});
    if(!Active)
    {
        CloseExhibit();
        Say(TEXT("This site is unavailable at the current watch time."));
        return;
    }
    const auto Site=*Active, Status=Site["status"], Sun=Site["sun"];
    const bool Laser=Exhibit.Laser;
    const double Up=FMath::Clamp(Sun["y"].n(.54),-1.,1.);
    const double Elev=FMath::RadiansToDegrees(FMath::Asin(Up));
    const double Az=FMath::RadiansToDegrees(FMath::Atan2(Sun["x"].n(),-Sun["z"].n(-1.)));
    const double Moving=Game.now+Elapsed-Exhibit.StartTime;
    Landscape.Update(float(Moving),.16f,Elev,Az);
    PoseExhibit(Exhibit,Status,Moving,Up);
    auto* Lens=Camera->GetCameraComponent();
    Lens->PostProcessSettings.AutoExposureBias=2.95f-3.16f*float(FMath::SmoothStep(-.07,.16,Up));

    const float Top=110, Bottom=H-135, PanelX=W-338;
    Fill(0,0,W,Top,Ink(0x091622,.97f));
    Fill(0,Bottom,W,H-Bottom,Ink(0x091622,.96f));
    Fill(PanelX,Top,W-PanelX,Bottom-Top,Ink(0x091622,.94f));
    if(Button(TEXT("<   Threat"),22,17,150,42)) { CloseExhibit(); return; }
    Label(Laser?TEXT("LASER DAZZLING SITE"):TEXT("HQ-9B BATTERY"),198,12,15,Teal,2);
    Label(ExhibitName(Site),196,32,27,Paper,1,0,PanelX-524);
    const FString SunLabel=Up>.14?TEXT("Daylight"):Up>-.10?TEXT("Twilight"):TEXT("Night");
    Label(Clock(Game.now)+TEXT("    /    ")+SunLabel,PanelX-20,18,18,Paper,2,2);
    Label(Rate?FString::Printf(TEXT("%d x"),Rates[Rate]):TEXT("Watch paused"),PanelX-20,44,14,Fog,2,2);
    Label(Status["text"].str(Site["text"].str()),23,76,16,Status["alert"].b()?Gold:Fog,0,0,W-46);
    if(Button(TEXT("Reset view"),PanelX+20,17,138,42))
    { Exhibit.Yaw=.7; Exhibit.Pitch=.42; Exhibit.Zoom=1.; }
    if(Button(TEXT("Overhead"),PanelX+168,17,148,42,Exhibit.Pitch>1.42?2:0))
    { Exhibit.Yaw=0.; Exhibit.Pitch=1.45; Exhibit.Zoom=1.; }

    Label(TEXT("RECOGNITION GUIDE"),PanelX+22,Top+24,16,Teal,2);
    const auto Cue=[&](int I,const TCHAR* Title,const TCHAR* A,const TCHAR* B,const TCHAR* C)
    {
        const float Y=Top+69+I*(Bottom-Top-150)*.25f;
        Label(Title,PanelX+22,Y,18,Paper,1,0,294);
        Label(A,PanelX+22,Y+29,15,Fog,0,0,294);
        Label(B,PanelX+22,Y+50,15,Fog,0,0,294);
        Label(C,PanelX+22,Y+71,15,Fog,0,0,294);
    };
    if(Laser)
    {
        Cue(0,TEXT("Beam director"),TEXT("The larger roof dome turns to follow"),TEXT("a satellite. When parked, the slit"),TEXT("points high above the horizon."));
        Cue(1,TEXT("Optical tracker"),TEXT("The smaller dome on a separate pier"),TEXT("follows the same pass as the main"),TEXT("director."));
        Cue(2,TEXT("Cooling plant"),TEXT("Look for the tanks and chillers beside"),TEXT("the building. They distinguish this"),TEXT("model from an observatory."));
        Cue(3,TEXT("Beam"),TEXT("The beam appears only when the"),TEXT("watch records a dazzling event"),TEXT("during an optical satellite pass."));
    }
    else
    {
        Cue(0,TEXT("Launchers"),TEXT("Each truck carries four canisters."),TEXT("Two raised packs show standing"),TEXT("readiness. Alerts raise a third and fourth."));
        Cue(1,TEXT("Engagement radar"),TEXT("The flat, tilted face in the centre"),TEXT("scans the sector or turns to follow"),TEXT("an aircraft tracked in the watch."));
        Cue(2,TEXT("Acquisition radar"),TEXT("A second antenna turns continuously."),TEXT("Look for a tall, narrow panel on a"),TEXT("mast above its own truck."));
        Cue(3,TEXT("Layout"),TEXT("Blast walls surround the launchers."),TEXT("Cables lead back to the command"),TEXT("post and generator."));
    }
    Stroke(PanelX+22,Bottom-72,W-22,Bottom-72,Rule);
    Label(TEXT("Notional OPFOR site"),PanelX+22,Bottom-58,15,Gold,1);
    Label(TEXT("Locations and layouts are illustrative."),PanelX+22,Bottom-34,15,Fog,0,0,295);
    Label(TEXT("Drag or use arrow keys to rotate     /     Scroll or use + and - to zoom     /     Space pauses the watch"),
        23,Bottom+12,15,Fog);
    Label(FString::Printf(TEXT("%.2f x"),Exhibit.Zoom),W-23,Bottom+12,16,Teal,2,2);
    const int32 Count=Exhibit.Sites.Num();
    const float Width=(W-46.f-8.f*(Count-1))/Count;
    for(int I=0;I<Count;++I)
    {
        const auto Entry=Exhibit.Sites[I];
        const bool Selected=Entry["id"].str()==Exhibit.SiteID;
        const float X=23+(Width+8)*I,Y=Bottom+44;
        Fill(X,Y,Width,70,Selected?Ink(0x17403f):Inside(X,Y,Width,70)?Rule:Raised);
        if(Selected) Fill(X,Y,Width,3,Teal);
        Label(Entry["short"].str(Entry["kind"].s()=="sam"?TEXT("HQ-9B"):TEXT("LASER")),
            X+12,Y+10,14,Selected?Teal:Fog,2,0,Width-24);
        Label(ExhibitName(Entry),X+12,Y+34,16,Paper,1,0,Width-24);
        if(Tap(X,Y,Width,70)) { OpenExhibit(Entry); return; }
    }
    const auto Held=[this](FKey K){return int(PlayerOwner->IsInputKeyDown(K));};
    const auto Key=[this](FKey K){return int(PlayerOwner->WasInputKeyJustPressed(K));};
    const double Delta=FMath::Min(.1,double(GetWorld()->GetDeltaSeconds()));
    if(Tap(0,Top,PanelX,Bottom-Top)) { Exhibit.Drag=true; Exhibit.Cursor=FVector2D(MX,MY); }
    if(!Held(EKeys::LeftMouseButton) || MX<0 || MY<0) Exhibit.Drag=false;
    if(Exhibit.Drag)
    {
        const FVector2D Current(MX,MY), Change=Current-Exhibit.Cursor;
        Exhibit.Cursor=Current;
        Exhibit.Yaw-=Change.X*.008;
        Exhibit.Pitch+=Change.Y*.006;
    }
    Exhibit.Yaw=FMath::Fmod(Exhibit.Yaw+Delta*1.36*(Held(EKeys::Right)-Held(EKeys::Left)),2.*UE_PI);
    Exhibit.Pitch=FMath::Clamp(Exhibit.Pitch+Delta*(Held(EKeys::Up)-Held(EKeys::Down)),.08,1.45);
    const int Wheel=Key(EKeys::MouseScrollUp)-Key(EKeys::MouseScrollDown);
    const double FocusDelta=Wheel*.145+Delta*1.18*(Held(EKeys::Equals)-Held(EKeys::Hyphen));
    Exhibit.Zoom=FMath::Clamp(Exhibit.Zoom*FMath::Exp(FocusDelta),.6,4.5);
    // Fit the original photo bounds within the unobscured viewport.
    const double Radius=(Laser?FVector(5.44,1.34,4.06):FVector(6.44,1.18,5.25)).Size();
    const double Distance=Radius*GalleryUnit*1.55/Exhibit.Zoom;
    const double HalfWidth=FMath::Tan(FMath::DegreesToRadians(15.))*W/(Bottom-Top);
    const FRotator View(-FMath::RadiansToDegrees(OrbitHeight(Exhibit,Distance)),-FMath::RadiansToDegrees(Exhibit.Yaw),0.);
    const FVector Target=ExhibitFocus(Laser)+FVector(0.,0.,-2.);
    const FVector Offset(-1.,HalfWidth*(W-PanelX)/W,HalfWidth*(Top+Bottom-H)/W);
    Camera->SetActorLocationAndRotation((Target+View.RotateVector(Offset)*Distance)*100.,View);
    Lens->SetFieldOfView(float(2.*FMath::RadiansToDegrees(FMath::Atan(HalfWidth))));
}
