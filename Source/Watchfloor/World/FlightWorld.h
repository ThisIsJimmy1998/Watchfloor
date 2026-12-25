#pragma once

#include "CoreMinimal.h"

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
    void Update(float TimeOfDaySeconds, float Weather01,double Elevation=100.,double SunBearing=0.);
    void Clear();
    void DisableSurveyForReview();
    void ClearSkyForReview();
    AActor* Root() const;
    void RegisterGround(UMaterialInstanceDynamic* Ground);
    double FieldSurface(double X, double Y) const;
    void Box(FVector Center, FVector Dimensions, FLinearColor Tint, float YawDeg = 0);
    void Sphere(FVector Center, FVector Dimensions, FLinearColor Tint, float YawDeg = 0);
    // All landforms submitted before Update share one continuous terrain.
    void Landform(FVector Center, FVector Dimensions, FLinearColor Tint, float YawDeg = 0);
    void Cylinder(FVector Center, float Radius, float Height, FLinearColor Tint);
    void LoadModel(const FString& Name, FVector Center, float YawDeg = 0, float Scale = 1);

private:
    TUniquePtr<FFlightWorldData> Data;
};
