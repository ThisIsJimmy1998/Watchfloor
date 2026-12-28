#pragma once
#include "CoreMinimal.h"

class AActor;
class FFlightWorld;
struct FProcMeshSection;

// A place is immutable. Mission truth, sensors and save files never read
// its heights or pigments. X/Y are in the camera's local metre frame.
class FCoastGrid
{
    int32 W=0, H=0, Left=0, Top=0, Cell=1, Zone=-1;
    FVector2D Shift=FVector2D::ZeroVector;
    TOptional<FVector2D> OtherBasin;
    TArray<uint8> Samples;
    int32 Index(double X,double Y) const;
    double Elevation(int32 K) const;
    FLinearColor Pigment(int32 K) const;
    void TintWater(AActor* Root) const;
    bool LoadGrid(const FString& File);
    void AppendLand(FProcMeshSection& Skin) const;
    void BuildMesh(FFlightWorld& World) const;
public:
    void OtherBasinAt(FVector2D Origin) { OtherBasin=Origin; }
    bool Attach(FFlightWorld& World,int Site,FVector2D Offset=FVector2D::ZeroVector);
    void Decorate(FFlightWorld& World) const;
    double Height(double X,double Y) const;
};
