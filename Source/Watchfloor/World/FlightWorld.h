#pragma once

#include "CoreMinimal.h"
#include "NavigationLight.h"

class AActor;
class UWorld;
class UMaterialInstanceDynamic;
struct FFlightWorldData;

// Local tangential coordinates, in metres. The main threshold is (0,0,0)
// and +X follows the departure heading. +Y is starboard, +Z is height.
class FFlightWorld
{
public:
    FFlightWorld();
    ~FFlightWorld();
    FFlightWorld(const FFlightWorld&) = delete;
    FFlightWorld& operator=(const FFlightWorld&) = delete;

    void Build(UWorld* World, int32 Scene);
    void Update(float TimeOfDaySeconds, float Weather01,double Elevation=100.,double SunBearing=0.,
                bool FreeCamera=false,bool OpticalPaint=true,FNavigationLight Moon={});
    void Clear();
    void NavigationDeck(FVector2D Drift,double Threshold,FVector2D Gradient,double Bearing);
    void DisableSurveyForReview();
    void ClearSkyForReview(bool Inspector=false,bool Oblique=false);
    AActor* Root() const;
    void RegisterGround(UMaterialInstanceDynamic* Ground);
    double FieldSurface(double X, double Y) const;
    void ShadeAirframe(const FString& Type,double X,double Y,double Yaw,double AGL);
    void ShadeVehicle(double X,double Y,double Angle,double Length,double Width,double Strength);
    void FinishRampShade();
    void Box(FVector Center, FVector Dimensions, FLinearColor Tint, float YawDeg = 0);
    void RoadFace(TConstArrayView<FVector> Points,FVector Normal,FLinearColor Tint,bool Asphalt);
    void PavingMark(FVector Center,double Length,double Width,FLinearColor Tint,double Yaw,bool Slab=false);
    void Sphere(FVector Center, FVector Dimensions, FLinearColor Tint, float YawDeg = 0);
    // All landforms submitted before Update share one continuous terrain.
    void Landform(FVector Center, FVector Dimensions, FLinearColor Tint, float YawDeg = 0);
    void Earthwork(FVector Centre);
    void Cylinder(FVector Center, float Radius, float Height, FLinearColor Tint);
    void LoadModel(const FString& Name, FVector Center, float YawDeg = 0, float Scale = 1);

private:
    TUniquePtr<FFlightWorldData> Data;
};
