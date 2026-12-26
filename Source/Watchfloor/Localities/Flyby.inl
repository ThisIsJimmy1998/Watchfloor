#pragma once
#include "../World/Visitors.inl"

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

struct FPlane
{
    TWeakObjectPtr<UProceduralMeshComponent> Body,Rotor;
    bool Seen=false;
};

void Update(FFlightWorld& World,const wf::J& Rows,double Time,double Heading)
{
    auto* Root=World.Root();
    if(!Root) return;
    struct FLayer
    {
        TWeakObjectPtr<AActor> Root;
        TMap<FString,FPlane> Planes;
    };
    static TArray<FLayer> Layers;
    const auto Poses=Rows.items();
    Layers.RemoveAll([](const FLayer& L){ return !L.Root.IsValid(); });
    auto* Group=Layers.FindByPredicate([&](const FLayer& L){ return L.Root.Get()==Root; });
    if(!Group)
    {
        if(Poses.IsEmpty()) return;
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
        if(Plane.Rotor.IsValid()) Plane.Rotor->DestroyComponent();
        if(Plane.Body.IsValid()) Plane.Body->DestroyComponent();
        It.RemoveCurrent();
    }
}
}
