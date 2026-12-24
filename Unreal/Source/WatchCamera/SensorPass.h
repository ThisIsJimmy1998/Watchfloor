#pragma once

#include "CoreMinimal.h"

class FJsonObject;

namespace WatchSensor
{
    // Scene capture pixels are linear colour and camera-forward depth in cm.
    // Resolve the sensor background, atmospheric path and blade coverage in
    // the native process. Preserve zero depth at the sky.
    bool Resolve(const FJsonObject& View, int32 Width, int32 Height, double Limit,
        const double* Camera, const double* Projection, const double* Sun, bool HasSea,
        TArray<FLinearColor>& Pixels, const TArray<FLinearColor>& Blades);
}
