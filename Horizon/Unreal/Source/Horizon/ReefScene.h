#pragma once

#include "CoreMinimal.h"
#include "Simulation/ReefWatch.h"

class ACameraActor;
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
    void Frame(bool bSensor, int Subject, int Mode, int Quality, FVector2D Pan,
               float Zoom, float Bearing, float Elevation, float Elapsed, bool bInspect, int DisplayModel=0, int Sector=0);
private:
    Reef::SceneCounts Population{};
    std::array<Reef::Hull,3> Occupants{};
    bool bShowingTargets = false;
    void ApplyPopulation();
};
