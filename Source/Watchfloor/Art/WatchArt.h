#pragma once

#include "CoreMinimal.h"

class AActor;
class USceneComponent;
class UProceduralMeshComponent;

namespace WatchArt
{
    // Look up the current scene's material only inside its owning actor.
    // Rebuilding a scene creates a fresh actor with its own weather state.
    inline FName StageSurface() { return FName(TEXT("WatchfloorStageSurface")); }

    // Visitor body sections 1 to 4 are the existing lamp overlays.
    inline constexpr int32 CockpitSlot=5;

    // The parked blades and their short exposure share one hub transform.
    void ExposePropeller(UProceduralMeshComponent* Rotor, const TCHAR* Sweep, bool Running);

    /** Instantiate one baked Blender model. The transform is relative to Parent,
        in metres, with +X forward, +Y starboard and +Z up. Omit the .wfr suffix. */
    UProceduralMeshComponent* Spawn(AActor* Owner, USceneComponent* Parent, const FString& Asset,
                                    FVector PosMeters, FRotator Rotation = FRotator::ZeroRotator,
                                    FVector Scale = FVector::OneVector);
}
