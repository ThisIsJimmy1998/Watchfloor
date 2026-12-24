#pragma once

class UProceduralMeshComponent;

// This is presentation state. Nothing from the Hangar is stored in the watch.
struct FBlueHangar
{
    TWeakObjectPtr<UProceduralMeshComponent> Plane, Gear, Prop;
    TArray<FString> Names[5];
    FString Sensors[5];
    int32 Selected=0, Still=0;
    double Yaw=0., Elevation=0., Zoom=1., PropTime=0.;
    bool Wheels=true, Drag=false;
    FVector2D Last=FVector2D::ZeroVector;
};

#define HANGAR_STATE \
    FBlueHangar Hangar; \
    void OpenHangar(); \
    void CloseHangar(); \
    void SelectHangar(int32 Index); \
    void DrawHangar();
