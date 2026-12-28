#pragma once
#include "../World/Visitors.inl"
#include "PatrolLight.h"
#include "PatrolPass.h"

// Flybys share the original visitors' curved navigation lights. Patrol
// fighters have closed bays. Each drone carries its own rotor and pivot.
namespace WatchFlyby
{
struct FType
{
    const TCHAR* Name;
    const TCHAR* Asset;
    FVector Hub,Lamps[3];
};
// The source uses +Y up. The writer and these pivots use +Z up.
static const FType Types[]={
    {TEXT("PATROL"),TEXT("flyby_patrol"),{0.,0.,0.},
        {{-4.975,7.167,2.683},{-8.827,0.,2.643},{.926,0.,3.676}}},
    {TEXT("MALE"),TEXT("flyby_male"),{-3.212,0.,2.218},
        {{-.171658914,11.003,2.990183908},{-6.409,0.,2.591},{2.187,0.,2.956091699}}},
    {TEXT("HALE"),TEXT("flyby_hale"),{1.887,0.,4.823},
        {{-6.208013794,18.934,4.379337442},{-7.779,0.,3.206},{4.598,0.,4.407803396}}}
};

// A single small, depth-tested section for all six point sources. It
// follows the body and never draws on the HUD or into a range pass.
struct FSignals
{
    TWeakObjectPtr<UProceduralMeshComponent> Glow;
    TArray<FVector> Points;
    TArray<FColor> Dyes;
    FTransform Previous=FTransform::Identity;
    double PreviousTime=-1., PreviousFocal=0., PreviousHeight=0.;
    static constexpr int32 Sides=10, Rings=5, Count=1+Rings*Sides;

    void Create(UProceduralMeshComponent* Body)
    {
        static TWeakObjectPtr<UMaterialInterface> Surface;
        if(!Surface.IsValid())
        {
            Surface=LoadObject<UMaterialInterface>(nullptr,TEXT("/Game/Art/M_ExhibitLight.M_ExhibitLight"));
            if(!Surface.IsValid()) return;
            Surface->EnsureIsComplete();
        }
        auto* Owner=Body->GetOwner();
        auto* Mesh=NewObject<UProceduralMeshComponent>(Owner);
        auto* Light=UMaterialInstanceDynamic::Create(Surface.Get(),Mesh);
        if(!Light) return;
        Light->SetScalarParameterValue(TEXT("Coverage"),0.f);
        Light->SetScalarParameterValue(TEXT("Radiance"),2.65f);
        TArray<int32> Faces;
        for(int32 Base=0;Base<6*Count;Base+=Count)
            for(int32 K=0;K<Sides;++K)
            {
                const int32 A=Base+1+K,B=Base+1+(K+1)%Sides;
                Faces.Append({Base,A,B});
                for(int32 J=1;J<Rings;++J)
                {
                    const int32 C=A+J*Sides,D=B+J*Sides;
                    Faces.Append({C-Sides,C,D,C-Sides,D,D-Sides});
                }
            }
        Owner->AddInstanceComponent(Mesh);
        Mesh->SetupAttachment(Body);
        Mesh->SetMobility(EComponentMobility::Movable);
        Mesh->SetCollisionEnabled(ECollisionEnabled::NoCollision);
        Mesh->SetCanEverAffectNavigation(false);
        Mesh->SetCastShadow(false);
        Mesh->CreateMeshSection(0,Points,Faces,{},{},Dyes,{},false);
        Mesh->SetMaterial(0,Light);
        Mesh->RegisterComponent();
        Glow=Mesh;
    }

    void Show(UProceduralMeshComponent* Body,const FVector* Lamps,double Time,
              const FTransform& Camera,double Focal,double Height,const PatrolLight::Atmosphere& Sky)
    {
        const FTransform Eye=Camera.GetRelativeTransform(Body->GetComponentTransform());
        const FVector Origin=Eye.GetLocation()*.01;
        const FVector Ahead=Eye.GetUnitAxis(EAxis::X),Right=Eye.GetUnitAxis(EAxis::Y),Up=Eye.GetUnitAxis(EAxis::Z);
        // A nonpositive focal length disables optical glows. Preserve
        // the existing curved lens and its visibility in the other modes.
        if(Focal<=0. || FVector::DotProduct(-Origin,Ahead)<1.)
        {
            if(Glow.IsValid() && Glow->IsVisible()) Glow->SetVisibility(false);
            return;
        }
        // Pausing leaves the watch lighting fixed. Turning the sensor
        // or changing zoom must still resolve the new pixel footprint.
        if(Glow.IsValid() && Glow->IsVisible() && PreviousTime==Time &&
           PreviousHeight==Height && PreviousFocal==Focal && Previous.Equals(Eye)) return;
        Previous=Eye;
        PreviousTime=Time;
        PreviousFocal=Focal;
        PreviousHeight=Height;
        FVector Rim[Sides];
        for(int32 K=0;K<Sides;++K)
        {
            const double Theta=2.*UE_DOUBLE_PI*K/Sides;
            Rim[K]=Right*FMath::Cos(Theta)+Up*FMath::Sin(Theta);
        }
        constexpr double Tint[][3]={{1.,.12,.1},{.15,1.,.4},{1.,1.,.95},
                                    {1.,.1,.08},{1.,1.,1.},{1.,1.,1.}};
        constexpr double Radii[]={0.,.155,.31,.5,.73,1.};
        const double Scale=PatrolLight::Scale(Lamps[0].Y),Beat=FMath::Fmod(Time,1.2);
        Points.Reset(Count*6);
        Dyes.Reset(Count*6);
        for(int32 I=0;I<6;++I)
        {
            FVector At=I==2?Lamps[1]:I==3?Lamps[2]:Lamps[0];
            if(I==0 || I==4) At.Y=-At.Y;
            if(I>=4) At.Z+=.05;
            // Clear only the glass itself. The fuselage, the far wing,
            // intervening terrain and cloud can still obscure the light.
            At-=(At-Origin).GetSafeNormal()*(.131*Scale);
            const double Depth=FVector::DotProduct(At-Origin,Ahead);
            const bool On=Depth>=1. && PatrolLight::Lit(I,Beat);
            const double Ppm=Focal/FMath::Max(1.,Depth);
            const PatrolLight::Profile Profile(I,Scale*Ppm,Height,Sky);
            const double Radius=On?.5*Profile.Diameter/Ppm:0.;
            for(int32 J=0;J<=Rings;++J)
            {
                const auto Channel=[&](int32 Lane)
                {
                    const double X=Profile.Channel(Tint[I][Lane],Radii[J],Sky);
                    return uint8(On?FMath::RoundToInt(255.*X/2.65):0);
                };
                const FColor Dye(Channel(0),Channel(1),Channel(2));
                for(int32 K=0;K<(J?Sides:1);++K)
                {
                    Points.Add((At+Rim[K]*(Radius*Radii[J]))*100.);
                    Dyes.Add(Dye);
                }
            }
        }
        if(!Glow.IsValid()) Create(Body);
        else
        {
            Glow->UpdateMeshSection(0,Points,{},{},Dyes,{});
            if(!Glow->IsVisible()) Glow->SetVisibility(true);
        }
    }
};

struct FPlane
{
    FSignals Signals;
    TWeakObjectPtr<UProceduralMeshComponent> Body,Rotor;
    bool Seen=false;
};

enum class EClosePass { Absent, Visible, Cleared };

EClosePass Update(FFlightWorld& World,const wf::J& Rows,double Time,double Heading,
            const FTransform& Eye,double Focal,double Height,const PatrolLight::Atmosphere& Sky,
            const WatchEscort::Lens& Sight)
{
    auto* Root=World.Root();
    if(!Root) return EClosePass::Absent;
    struct FLayer
    {
        TWeakObjectPtr<AActor> Root;
        TMap<FString,FPlane> Planes;
        TWeakObjectPtr<UProceduralMeshComponent> Escorts[2];
        bool HadPass=false;
    };
    static TArray<FLayer> Layers;
    const auto Poses=Rows.items();
    Layers.RemoveAll([](const FLayer& L){ return !L.Root.IsValid(); });
    auto* Group=Layers.FindByPredicate([&](const FLayer& L){ return L.Root.Get()==Root; });
    if(!Group)
    {
        if(Poses.IsEmpty() && Sight.Age<0.) return EClosePass::Absent;
        Group=&Layers.AddDefaulted_GetRef();
        Group->Root=Root;
    }
    const double Angle=FMath::DegreesToRadians(Heading),S=FMath::Sin(Angle),C=FMath::Cos(Angle);
    const double Turn=FMath::RadiansToDegrees(FMath::Fmod(Time*41.23,2.*UE_DOUBLE_PI));
    for(auto& Pair:Group->Planes) Pair.Value.Seen=false;
    for(const auto& Row:Poses)
    {
        const FString Name=Row["type"].str();
        for(const auto& Type:Types)
        {
            if(Name!=Type.Name) continue;
            auto& Plane=Group->Planes.FindOrAdd(Row["id"].str());
            if(!Plane.Body.IsValid())
            {
                Plane.Body=WatchArt::Spawn(Root,Root->GetRootComponent(),Type.Asset,FVector::ZeroVector);
                if(!Plane.Body.IsValid()) break;
                WatchVisitors::BindLamps(Plane.Body.Get(),Type.Lamps,false);
                if(!Type.Hub.IsNearlyZero())
                    Plane.Rotor=WatchArt::Spawn(Root,Plane.Body.Get(),FString(Type.Asset)+TEXT("_rotor"),Type.Hub);
            }
            Plane.Seen=true;
            const double X=Row["x"].n(), Z=Row["z"].n();
            const FVector Position(X*S-Z*C,X*C+Z*S,Row["height"].n());
            const FRotator Rotation(Row["pitch"].n(),Row["heading"].n()-Heading,Row["bank"].n());
            Plane.Body->SetRelativeLocationAndRotation(Position*100.,Rotation);
            WatchVisitors::AnimateLamps(Plane.Body.Get(),true,Time+Row["offset"].n());
            Plane.Signals.Show(Plane.Body.Get(),Type.Lamps,Time+Row["offset"].n(),Eye,Focal,Height,Sky);
            if(Plane.Rotor.IsValid()) Plane.Rotor->SetRelativeRotation(FRotator(0.,0.,Turn));
            // The HALE's internal fan remains behind its intake.
            if(Name==TEXT("MALE")) WatchArt::ExposePropeller(Plane.Rotor.Get(),TEXT("sweep_male"),true);
            break;
        }
    }
    for(auto It=Group->Planes.CreateIterator();It;++It)
    {
        auto& Plane=It.Value();
        if(Plane.Seen) continue;
        if(Plane.Signals.Glow.IsValid()) Plane.Signals.Glow->DestroyComponent();
        if(Plane.Rotor.IsValid()) Plane.Rotor->DestroyComponent();
        if(Plane.Body.IsValid()) Plane.Body->DestroyComponent();
        It.RemoveCurrent();
    }
    // The free sight already has its own patrol positions. Only the
    // cued, live optical sight supplies a non-negative formation age.
    bool Visible=false;
    for(int32 Wing=0;Wing<2;++Wing)
    {
        auto& Jet=Group->Escorts[Wing];
        if(Sight.Age<0.)
        {
            if(Jet.IsValid()) Jet->DestroyComponent();
            Jet.Reset();
            continue;
        }
        const auto P=WatchEscort::At(Sight,Wing);
        // Include the entire turning airframe, even near a frame edge.
        const double HalfWidth=(P.Depth+14.)*.5*Sight.Span/Sight.Range+14.;
        if(FMath::Abs(P.Across)>HalfWidth)
        {
            if(Jet.IsValid() && Jet->IsVisible()) Jet->SetVisibility(false);
            continue;
        }
        if(!Jet.IsValid())
        {
            Jet=WatchArt::Spawn(Root,Root->GetRootComponent(),TEXT("flyby_patrol"),FVector::ZeroVector);
            if(!Jet.IsValid()) continue;
            // The projected formation must never cast a false shadow at
            // the site. Only these bodies participate in the deck mask.
            Jet->SetCastShadow(false);
            Jet->SetRenderCustomDepth(true);
            Jet->ComponentTags.Add(Wing?TEXT("WatchPatrolWing"):TEXT("WatchPatrolLead"));
        }
        const FRotator Pose(P.Pitch,Eye.Rotator().Yaw+P.Yaw,P.Roll);
        const FVector Centre=Eye.TransformPosition(FVector(P.Depth,P.Across,P.Above)*100.);
        // Pivot is the original gear datum, 2.55 m below the fuselage.
        Jet->SetWorldLocationAndRotation(Centre-Pose.RotateVector(FVector(0.,0.,255.)),Pose);
        if(!Jet->IsVisible()) Jet->SetVisibility(true);
        Visible=true;
    }
    const bool WasVisible=Group->HadPass;
    Group->HadPass=Visible;
    return Visible?EClosePass::Visible:WasVisible?EClosePass::Cleared:EClosePass::Absent;
}
}
