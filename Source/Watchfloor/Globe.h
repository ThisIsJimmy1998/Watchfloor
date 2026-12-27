#pragma once
#include "CoreMinimal.h"
#include "ImageCore.h"
#include "ChartLens.h"
#include "NightAtlas.h"

class AActor;
class UProceduralMeshComponent;

// All planning geometry uses the same perspective as the imagery and weather.
class FWatchGlobe
{
    FImage Day, Detail, Night, Vapor;
    FNightAtlas Lights;
    // An angle change must never cancel a change in image size or zoom.
    int32 CachedWidth=0,CachedHeight=0;
    double CachedSeconds=-2.;
    int32 EarlyBin=-1,LateBin=-1;
    // Finished textures live on the HUD. These arrays own a partial
    // still only while its rows are being evaluated on the CPU.
    TArray<FColor> StillColor;
    TArray<uint8> StillLand;
    double StillTime=-1.;
    int32 StillColumns=0, StillRow=0;
    double CachedRadius=0.,CachedLat=0.,CachedLon=0.;
    FString CachedEpoch;
    TWeakObjectPtr<UProceduralMeshComponent> TrackSurface;
    double TrackLat=0., TrackLon=0., TrackSpan=0.;
public:
    double Latitude=13., Longitude=125., Radius=1.;
    double Range=65., Pitch=.64, Heading=0., LookHeight=0.;
    bool Whole=false;
    FChartLens Lens;
    void SetCamera(double Height);
    bool Inverse(double ScreenX,double ScreenY,double& U,double& V,double& Z) const;
private:
    double CachedRange=0., CachedPitch=0., CachedHeading=0., CachedLookHeight=0.;
    bool CachedWhole=false;
public:
    FVector2D Origin;
    // Shared between the geographic overlays and the higher-priority
    // interactive labels. Rebuilt with each chart projection.
    TArray<FBox2D,TInlineAllocator<64>> Occupied;
    TArray<FBox2D,TInlineAllocator<48>> ActivePath;
    void Prepare();
    void OrbitGround(AActor* Root,double Lat,double Lon,double Span);
    FVector2D Project(double Lat, double Lon, double AltKm=0.) const;
    float Daylight(int32 Width,int32 Height,double Seconds,const FString& Epoch,
                   TObjectPtr<UTexture2D>& Earlier,TObjectPtr<UTexture2D>& Later);
    UTexture2D* Still(int32 ScreenWidth,double Seconds,bool Export,TObjectPtr<UTexture2D>& Texture);
    UTexture2D* Raster(int32 Width,int32 Height,double LightSeconds,UTexture2D* Reuse,
                       const FString& Epoch={},int32 Refine=0,bool Export=false);
};
