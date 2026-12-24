#pragma once

#include "CoreMinimal.h"

class FJsonObject;

namespace WatchGlobe
{
    // Complete a planning view in the Unreal process before encoding it.
    // Pixels contain the captured sphere with camera-forward depth in cm.
    bool Shade(const FJsonObject& View, int32 Width, int32 Height, TArray<FLinearColor>& Pixels);
}
