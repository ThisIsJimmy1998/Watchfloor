#pragma once

#include "CoreMinimal.h"
#include "Simulation/ReefWatch.h"

class ACameraActor;
class UDirectionalLightComponent;
class USkyLightComponent;
class UExponentialHeightFogComponent;
class UMaterialInstanceDynamic;
class UProceduralMeshComponent;

// Site coordinates are Blender metres, with Y reflected at the engine boundary.
struct FReefScene
{
    ACameraActor* Camera = nullptr;
    UMaterialInstanceDynamic* Optics = nullptr;
    TArray<UProceduralMeshComponent*> Fleet;
    TArray<UProceduralMeshComponent*> Berths[3];
    TArray<UProceduralMeshComponent*> Jets, Domes, Ships;
    bool Ready = false;
    void Create(UWorld* World, APlayerController* PC);
    void SetPopulation(Reef::SceneCounts Counts, std::array<Reef::Hull,3> Hulls);
    float SoundRange=100;
    void Field(double Seconds,int Angle,float Bearing,float Elevation,float Zoom);
    void Conditions(bool bLiveOptical, int Seconds, bool bCloudy);
    void Frame(bool bSensor, int Subject, int Mode, int Quality, FVector2D Pan,
               float Zoom, float Bearing, float Elevation, float Elapsed, bool bInspect, int DisplayModel=0, int Sector=0);
private:
    TArray<UProceduralMeshComponent*> Fighters,Airborne;
    UDirectionalLightComponent* Sun = nullptr;
    UDirectionalLightComponent* Fill = nullptr;
    USkyLightComponent* Sky = nullptr;
    UExponentialHeightFogComponent* Mist = nullptr;
    FLinearColor DefaultFog = FLinearColor::Black;
    int LightingMinute = -2;
    bool bOvercast = false;
    Reef::SceneCounts Population{};
    std::array<Reef::Hull,3> Occupants{};
    bool bShowingTargets = false;
    void ApplyPopulation();
};
