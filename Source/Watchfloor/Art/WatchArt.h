#pragma once

#include "CoreMinimal.h"

class AActor;
class USceneComponent;
class UProceduralMeshComponent;

namespace WatchArt
{
    /** Instantiate one baked Blender model. The transform is relative to Parent,
        in metres, with +X forward, +Y starboard and +Z up. Omit the .wfr suffix. */
    UProceduralMeshComponent* Spawn(AActor* Owner, USceneComponent* Parent, const FString& Asset,
                                    FVector PosMeters, FRotator Rotation = FRotator::ZeroRotator,
                                    FVector Scale = FVector::OneVector);
}
