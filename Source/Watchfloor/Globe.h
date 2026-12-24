#pragma once
#include "CoreMinimal.h"
#include "ImageCore.h"

// The tactical tracks and the historical imagery share one orthographic projection.
class FWatchGlobe
{
    FImage Day, Detail, Night, Vapor;
    double CachedKey = -1;
public:
    double Latitude=14.5, Longitude=126, Radius=1;
    FVector2D Origin;
    void Prepare();
    FVector2D Project(double Lat, double Lon) const;
    UTexture2D* Raster(int32 Width, int32 Height, int32 HourBlock, UTexture2D* Reuse);
};
