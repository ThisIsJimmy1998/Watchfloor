#include "CoralHUD.h"
#include "Palette.h"
#include "Art/WatchArt.h"
#include "Camera/CameraActor.h"
#include "Camera/CameraComponent.h"
#include "Components/DirectionalLightComponent.h"
#include "Components/SkyLightComponent.h"
#include "Components/VolumetricCloudComponent.h"
#include "Engine/World.h"
#include "GameFramework/PlayerController.h"
#include "Materials/MaterialInstanceDynamic.h"
#include "ProceduralMeshComponent.h"
#include "UnrealClient.h"

using namespace DeskInk;

namespace
{
struct FBlueType
{
    const TCHAR* Tag;
    const TCHAR* Mesh;
    const TCHAR* Name;
    const TCHAR* Category;
    double Span, Yaw, Elevation;
    bool Gear;
    const TCHAR* Note;
};

const FBlueType BlueTypes[]={
    {TEXT("MQ9"),TEXT("blue_mq9"),TEXT("MQ-9A Reaper"),TEXT("MALE"),20.,138.,33.,true,TEXT("")},
    {TEXT("MQ4"),TEXT("blue_mq4"),TEXT("MQ-4C Triton"),TEXT("HALE"),39.9,144.,28.,false,TEXT("")},
    {TEXT("RQ4"),TEXT("blue_rq4"),TEXT("RQ-4B Global Hawk (Block 40)"),TEXT("HALE"),39.9,149.,28.,false,TEXT("")},
    {TEXT("RQ170"),TEXT("blue_rq170"),TEXT("RQ-170 Sentinel"),TEXT("LO"),11.6,145.,35.,true,
        TEXT("Span estimates differ. This exercise uses 11.6 m from imagery. The 2017 recognition manual lists 20 m.")},
    {TEXT("RQ180"),TEXT("blue_rq180"),TEXT("RQ-180"),TEXT("LO HALE"),40.,151.,38.,true,
        TEXT("Illustrative flying wing based on public reporting. Its shape and 40 m span are estimates.")}
};

FString BlueSensor(int32 Index,wf::Mode Mode)
{
    switch(Mode)
    {
    case wf::Mode::EO: return Index<2 ? TEXT("EO  MTS-B daylight TV") : TEXT("EO  Daylight video");
    case wf::Mode::IR: return Index<2 ? TEXT("IR  MTS-B infrared") : TEXT("IR  Infrared video");
    case wf::Mode::ISAR: return TEXT("ISAR  AN/ZPY-3 ship imaging");
    case wf::Mode::SAR:
        if(Index==0) return TEXT("SAR  AN/APY-8 Lynx");
        if(Index==1) return TEXT("SAR  AN/ZPY-3 strip map");
        if(Index==2) return TEXT("SAR  AN/ZPY-2 MP-RTIP");
        return TEXT("SAR  Imaging radar");
    }
    return {};
}

void BlueReset(FBlueHangar& State)
{
    const auto& Type=BlueTypes[State.Selected];
    State.Detail=EBluePart::Whole;
    State.Yaw=Type.Yaw;
    State.Elevation=Type.Elevation;
    State.Zoom=1.;
    State.Drag=false;
}

#include "HangarArt.inl"

// The glass below the nose is a separate authored finish on the Reaper
// and Triton. Ignore the wing lights, beacon, landing lamp and tail lens.
void FindBlueDetails(FBlueHangar& State)
{
    State.LensBounds=FBox(ForceInit);
    State.BladeRadius=0.;
    if(auto* Plane=State.Plane.Get())
        if(const auto* Body=Plane->GetProcMeshSection(0))
            for(const auto& V:Body->ProcVertexBuffer)
                if(V.Color.A==40 && FMath::Abs(V.Position.Y)<100. && V.Position.Z<0.)
                    State.LensBounds+=V.Position;
    if(auto* Prop=State.Prop.Get())
        if(const auto* Blades=Prop->GetProcMeshSection(0))
            for(const auto& V:Blades->ProcVertexBuffer)
                State.BladeRadius=FMath::Max(State.BladeRadius,FVector2D(V.Position.Y,V.Position.Z).Size());
}

bool BlueDetail(const FBlueHangar& State,FVector& Point,double& Radius)
{
    if(State.Detail==EBluePart::Lens && State.LensBounds.IsValid)
    {
        Point=State.LensBounds.GetCenter();
        Radius=FMath::Max(61.,State.LensBounds.GetExtent().Size()*4.);
        return true;
    }
    if(State.Detail==EBluePart::Pusher && State.Prop.IsValid() && State.BladeRadius>0.)
    {
        Point=State.Prop->GetRelativeLocation();
        Radius=State.BladeRadius*1.18;
        return true;
    }
    if(State.Detail==EBluePart::NoseGear && State.Legs[0].IsValid())
    {
        auto* Leg=State.Legs[0].Get();
        const auto* Geometry=Leg->GetProcMeshSection(0);
        if(!Geometry) return false;
        const auto& Box=Geometry->SectionLocalBox;
        // Follow the real hinge during retraction. Settle on the bay when
        // fully stowed instead of following the hidden leg into the hull.
        const double Down=FMath::SmoothStep(0.,1.,State.GearPosition);
        Point=Leg->GetRelativeTransform().TransformPosition(Box.GetCenter()*Down);
        Radius=FMath::Max(80.,Box.GetExtent().Size()*1.42);
        return true;
    }
    return false;
}

// Fit the actual projected silhouette, including any lowered wheels. A box
// wastes much of the viewing area in a three-quarter view of a swept wing.
void FrameAircraft(ACameraActor* Camera,const FBlueHangar& State,float Width,float Height)
{
    const auto* Plane=State.Plane.Get();
    if(!Plane) return;
    const FRotator Rotation(-State.Elevation,State.Yaw,0.);
    const FQuat Forward=Rotation.Quaternion(), ToEye=Forward.Inverse();
    FVector Centre;
    double Radius;
    if(BlueDetail(State,Centre,Radius))
    {
        const double Range=Radius*8.;
        const double HalfView=Radius*FMath::Max(1.14,double(Width)/(Height-364.));
        const FVector Target=Plane->GetComponentTransform().TransformPosition(Centre);
        Camera->SetActorLocationAndRotation(Target-Forward.GetForwardVector()*Range,Rotation);
        Camera->GetCameraComponent()->SetFieldOfView(
            float(FMath::RadiansToDegrees(2.*FMath::Atan(HalfView/(Range*State.Zoom)))));
        return;
    }
    const double Distance=BlueTypes[State.Selected].Span*230.;
    FBox2D Silhouette(ForceInit);
    for(auto* Part : {State.Plane.Get(),State.Gear.Get(),State.Legs[0].Get(),State.Legs[1].Get(),State.Legs[2].Get()})
    {
        if(!Part || !Part->IsVisible()) continue;
        auto* Section=Part->GetProcMeshSection(0);
        if(!Section) continue;
        const FTransform Local=Part==Plane?FTransform::Identity:Part->GetRelativeTransform();
        const FQuat Basis=ToEye*Local.GetRotation();
        const FVector Offset=ToEye.RotateVector(Local.GetLocation());
        for(const auto& V:Section->ProcVertexBuffer)
        {
            const FVector P=Basis.RotateVector(V.Position)+Offset;
            Silhouette+=FVector2D(P.Y,P.Z)/(P.X+Distance);
        }
    }
    // Use the full swept outline, so a turning blade cannot shift the
    // gallery camera or leave the fitted frame between successive poses.
    if(State.Prop.IsValid() && State.BladeRadius>0.)
        for(int32 K=0;K<32;++K)
        {
            const double Angle=K*UE_DOUBLE_PI/16.;
            const FVector Edge(0.,FMath::Cos(Angle)*State.BladeRadius,FMath::Sin(Angle)*State.BladeRadius);
            const FVector P=ToEye.RotateVector(State.Prop->GetRelativeLocation()+Edge);
            Silhouette+=FVector2D(P.Y,P.Z)/(P.X+Distance);
        }
    if(!Silhouette.bIsValid) return;
    const FVector2D Half=Silhouette.GetExtent(), Mid=Silhouette.GetCenter();
    const double Window=FMath::Max(Half.X/.88,Half.Y*Width/(Height-364.));
    const FVector Eye=Plane->GetComponentLocation()+Forward.RotateVector(FVector(-1.,Mid.X,Mid.Y))*Distance;
    Camera->SetActorLocationAndRotation(Eye,Rotation);
    Camera->GetCameraComponent()->SetFieldOfView(float(FMath::RadiansToDegrees(2.*FMath::Atan(Window/State.Zoom))));
}
}

#include "World/FieldBlue.inl"

void ACoralHUD::OpenHangar()
{
    FromMapHangar=Page==Screen::Desk || Page==Screen::Plan;
    Hangar=FBlueHangar{};
    for(const auto& Aircraft:Game.assets)
    {
        if(Aircraft.field<0) continue;
        for(int32 I=0;I<int32(UE_ARRAY_COUNT(BlueTypes));++I)
        {
            const auto Matches=[I](const std::string& Text)
            {
                return Utf(Text).ToUpper().Replace(TEXT("-"),TEXT("")).Replace(TEXT(" "),TEXT("")).StartsWith(BlueTypes[I].Tag);
            };
            if(!Matches(Aircraft.uid) && !Matches(Aircraft.type) && !Matches(Aircraft.id)) continue;
            Hangar.Names[I].Add(Utf(Aircraft.id));
            if(Hangar.Sensors[I].IsEmpty())
            {
                TArray<FString> Names;
                for(auto Mode:Aircraft.modes) Names.Add(BlueSensor(I,Mode));
                Hangar.Sensors[I]=FString::Join(Names,TEXT("     /     "));
            }
            break;
        }
    }

    // The existing sun, sky and cloud renderer supplies a separate daylight
    // scene. This private scene index never selects a field or collection site.
    Scene=99;
    Landscape.Build(GetWorld(),Scene);
    auto* Stage=Landscape.Root();
    if(!Stage) { Scene=-1; Say(TEXT("Unable to load the hangar.")); return; }
    Landscape.Update(35400.f,.10f,42.,18.);
    if(auto* Sun=Stage->FindComponentByClass<UDirectionalLightComponent>())
    {
        Sun->SetDynamicShadowDistanceMovableLight(18500.f);
        Sun->SetShadowBias(.18f);
        Sun->SetLightSourceAngle(1.1f);
        Sun->ContactShadowLength=32.f;
        Sun->MarkRenderStateDirty();
    }
    // Diffuse bounce from the bright cloud deck below the aircraft.
    if(auto* Sky=Stage->FindComponentByClass<USkyLightComponent>())
        Sky->SetLowerHemisphereColor(FLinearColor(.18f,.20f,.23f));
    if(auto* Cloud=Stage->FindComponentByClass<UVolumetricCloudComponent>())
    {
        Cloud->SetLayerBottomAltitude(.83f);
        Cloud->SetLayerHeight(1.15f);
        Cloud->SetViewSampleCountScale(1.35f);
        if(auto* Sky=Cast<UMaterialInstanceDynamic>(Cloud->GetMaterial()))
            Sky->SetScalarParameterValue(TEXT("Cloud_GlobalCoverage"),.37f);
    }
    auto* Lens=Camera->GetCameraComponent();
    if(Optics) Lens->AddOrUpdateBlendable(Optics,0.f);
    auto& PP=Lens->PostProcessSettings;
    PP.bOverride_AutoExposureApplyPhysicalCameraExposure=true;
    PP.AutoExposureApplyPhysicalCameraExposure=false;
    PP.bOverride_AutoExposureBias=true; PP.AutoExposureBias=-.32f;
    PP.bOverride_ColorSaturation=true; PP.ColorSaturation=FVector4(1,1,1,1);
    PP.bOverride_VignetteIntensity=true; PP.VignetteIntensity=.18f;
    PP.bOverride_BloomIntensity=true; PP.BloomIntensity=.26f;
    PP.bOverride_MotionBlurAmount=true; PP.MotionBlurAmount=0.f;
    PP.bOverride_FilmGrainIntensity=true; PP.FilmGrainIntensity=0.f;
    Page=Screen::Hangar;
    SelectHangar(0);
}

void ACoralHUD::CloseHangar()
{
    if(Optics) Camera->GetCameraComponent()->AddOrUpdateBlendable(Optics,1.f);
    Landscape.Clear();
    Scene=-1; FrameAge=0;
    Hangar=FBlueHangar{};
    Page=FromMapHangar?ReturnTo:Screen::Menu;
    FromMapHangar=false;
}

void ACoralHUD::SelectHangar(int32 Index)
{
    auto* Stage=Landscape.Root();
    if(!Stage || Index<0 || Index>=int32(UE_ARRAY_COUNT(BlueTypes))) return;
    for(auto& Leg:Hangar.Legs)
    {
        if(Leg.IsValid()) Leg->DestroyComponent();
        Leg.Reset();
    }
    for(auto* Part:{Hangar.Prop.Get(),Hangar.Gear.Get(),Hangar.Plane.Get()})
        if(Part) Part->DestroyComponent();
    const auto& Type=BlueTypes[Index];
    Hangar.Selected=Index;
    Hangar.Wheels=Type.Gear;
    Hangar.GearPosition=Type.Gear?1.:0.;
    Hangar.Gear.Reset();
    Hangar.Prop.Reset();
    BlueReset(Hangar);
    Hangar.Plane=WatchArt::Spawn(Stage,Stage->GetRootComponent(),Type.Mesh,{0.,0.,2750.});
    if(!Hangar.Plane.IsValid()) { Say(TEXT("Airframe unavailable.")); return; }
    BlueLenses(Hangar.Plane.Get(),false);
    Hangar.Gear=WatchArt::Spawn(Stage,Hangar.Plane.Get(),FString(Type.Mesh)+TEXT("_gear"),FVector::ZeroVector);
    BlueRigGear(Hangar);
    if(Index==0)
    {
        // The converter emits the original propeller hub in airframe metres.
        Hangar.Prop=WatchArt::Spawn(Stage,Hangar.Plane.Get(),TEXT("blue_mq9_prop"),{-5.326346,0.,-.153332});
    }
    FindBlueDetails(Hangar);
    BlueMotion(Hangar,0.);
    FrameAircraft(Camera,Hangar,W,H);
}

void ACoralHUD::DrawHangar()
{
    // Hold both the model and camera steady until the viewport has rendered
    // the selection. The ordinary screenshot handler saves a clean PNG.
    if(Hangar.Still>0)
    {
        if(--Hangar.Still==0) FScreenshotRequest::RequestScreenshot(false);
        return;
    }
    const auto& Type=BlueTypes[Hangar.Selected];
    const float Bottom=H-154;
    Fill(0,0,W,146,Ink(0x091622,.95f));
    Fill(0,Bottom,W,H-Bottom,Ink(0x091622,.96f));
    if(Button(TEXT("<  Menu"),22,15,108,39)) { CloseHangar(); return; }
    Label(TEXT("BLUE HANGAR"),152,24,17,Teal,2);
    Label(Type.Name,24,67,29,Paper,1,0,484);
    Label(FString::Printf(TEXT("%s     /     %.1f m span"),Type.Category,Type.Span),25,109,15,Fog,2);
    const auto& Names=Hangar.Names[Hangar.Selected];
    Label(Names.IsEmpty()?FString(TEXT("Not in this exercise")):FString::Join(Names,TEXT("     /     ")),522,66,17,Paper,1,0,W-551);
    Label(Hangar.Sensors[Hangar.Selected],522,93,15,Teal,0,0,W-551);
    Label(Type.Note,522,116,14,Fog,0,0,W-551);
    if(Button(Hangar.Paused?TEXT("Resume motion"):TEXT("Pause motion"),W-795,15,160,39,Hangar.Paused?2:0)
       || PlayerOwner->WasInputKeyJustPressed(EKeys::SpaceBar)) Hangar.Paused=!Hangar.Paused;
    bool WheelCommand=Button(TEXT("Wheels"),W-627,15,106,39,Hangar.Wheels?2:0) && Hangar.Gear.IsValid();
    if(WheelCommand) Hangar.Wheels=!Hangar.Wheels;
    float LeftEdge=W-807;
    const auto Inspect=[&](const TCHAR* Title,EBluePart Part,double Yaw,double Elevation)
    {
        LeftEdge-=111.f;
        const bool Active=Hangar.Detail==Part;
        if(!Button(Title,LeftEdge,15,103,39,Active?2:0)) return;
        BlueReset(Hangar);
        if(Active) return;
        Hangar.Detail=Part;
        Hangar.Yaw=Yaw; Hangar.Elevation=Elevation;
        if(Part==EBluePart::NoseGear && !Hangar.Wheels)
        {
            Hangar.Wheels=true;
            WheelCommand=true;
        }
    };
    if(Hangar.BladeRadius>0.) Inspect(TEXT("Propeller"),EBluePart::Pusher,25.,9.);
    if(Hangar.Legs[0].IsValid()) Inspect(TEXT("Nose gear"),EBluePart::NoseGear,112.,-9.);
    if(Hangar.LensBounds.IsValid) Inspect(TEXT("Optics"),EBluePart::Lens,165.,-25.);
    if(Button(TEXT("Side view"),W-513,15,113,39)) { BlueReset(Hangar); Hangar.Yaw=90.; Hangar.Elevation=1.8; }
    if(Button(TEXT("Top view"),W-392,15,108,39)) { BlueReset(Hangar); Hangar.Yaw=90.; Hangar.Elevation=89.95; }
    if(Button(TEXT("Reset view"),W-276,15,120,39)) BlueReset(Hangar);
    if(Button(TEXT("Save still"),W-148,15,125,39,1) && Hangar.Plane.IsValid())
    {
        Hangar.Still=3;
        Hangar.Drag=false;
        NotifyUntil=0;
    }
    Label(TEXT("Drag or use arrow keys to rotate      /      Scroll or use + and - to zoom"),25,Bottom+15,16,Fog);
    Label(FString::Printf(TEXT("%.2f x"),Hangar.Zoom),W-26,Bottom+15,16,Teal,2,2);
    const float Card=(W-46.f-4*9.f)/5.f;
    for(int32 I=0;I<int32(UE_ARRAY_COUNT(BlueTypes));++I)
    {
        const float X=23+(Card+9)*I,Y=Bottom+49;
        const bool Selected=I==Hangar.Selected;
        Fill(X,Y,Card,82,Selected ? Ink(0x17403f) : Inside(X,Y,Card,82)?Rule:Raised);
        if(Selected) Fill(X,Y,Card,3,Teal);
        AircraftPin(X+32,Y+41,32,0.,I,3);
        Label(FString(BlueTypes[I].Name).Replace(TEXT(" (Block 40)"),TEXT("")),X+60,Y+15,18,Selected?Teal:Paper,1,0,Card-74);
        const int32 Count=Hangar.Names[I].Num();
        Label(Count ? FString::Printf(TEXT("%s    × %d"),BlueTypes[I].Category,Count) : TEXT("Not in this exercise"),
              X+60,Y+48,15,Count?Fog:Gold,2,0,Card-74);
        if(Tap(X,Y,Card,82)) SelectHangar(I);
    }
    if(Hangar.Still) return;
    const auto Held=[this](FKey K) { return int(PlayerOwner->IsInputKeyDown(K)); };
    const auto Key=[this](FKey K) { return int(PlayerOwner->WasInputKeyJustPressed(K)); };
    const double Delta=FMath::Min(.1,double(GetWorld()->GetDeltaSeconds()));
    if(Tap(0,146,W,Bottom-146)) { Hangar.Drag=true; Hangar.Last=FVector2D(MX,MY); }
    if(!Held(EKeys::LeftMouseButton) || MX<0 || MY<0) Hangar.Drag=false;
    if(Hangar.Drag)
    {
        const FVector2D Now(MX,MY), Move=Now-Hangar.Last;
        Hangar.Last=Now;
        Hangar.Yaw-=Move.X*.51;
        Hangar.Elevation+=Move.Y*.51;
    }
    Hangar.Yaw=FMath::Fmod(Hangar.Yaw+Delta*77.*(Held(EKeys::Left)-Held(EKeys::Right)),360.);
    Hangar.Elevation=FMath::Clamp(Hangar.Elevation+Delta*58.*(Held(EKeys::Up)-Held(EKeys::Down)),-88.,89.95);
    const int Wheel=Key(EKeys::MouseScrollUp)-Key(EKeys::MouseScrollDown);
    const double Scale=Wheel*.135+Delta*1.13*(Held(EKeys::Equals)-Held(EKeys::Hyphen));
    Hangar.Zoom=FMath::Clamp(Hangar.Zoom*FMath::Exp(Scale),.58,2.8);
    BlueMotion(Hangar,Delta,WheelCommand);
    FrameAircraft(Camera,Hangar,W,H);
}
