#pragma once
#include "CoreMinimal.h"
#include "ImageCore.h"

class AActor;
class UProceduralMeshComponent;

// The tactical tracks and the historical imagery share one orthographic projection.
class FWatchGlobe
{
    FImage Day, Detail, Night, Vapor;
    double CachedKey = -1;
    TWeakObjectPtr<UProceduralMeshComponent> TrackSurface;
    double TrackLat=0., TrackLon=0., TrackSpan=0.;
public:
    double Latitude=14.5, Longitude=126, Radius=1;
    FVector2D Origin;
    // Shared between the geographic overlays and the higher-priority
    // interactive labels. Rebuilt with each chart projection.
    TArray<FBox2D,TInlineAllocator<64>> Occupied;
    TArray<FBox2D,TInlineAllocator<48>> ActivePath;
    void Prepare();
    void OrbitGround(AActor* Root,double Lat,double Lon,double Span);
    FVector2D Project(double Lat, double Lon) const;
    UTexture2D* Raster(int32 Width, int32 Height, int32 HourBlock, UTexture2D* Reuse);
};
