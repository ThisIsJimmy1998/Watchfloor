#pragma once

class UProceduralMeshComponent;
class UMaterialInstanceDynamic;

struct FWatchExhibit
{
    TArray<wf::J> Sites;
    TArray<float> Skyline;
    FString SiteID;
    TWeakObjectPtr<UProceduralMeshComponent> Pack[4], Radar, Array, Pennant, Lamps;
    TWeakObjectPtr<UProceduralMeshComponent> Dome[2], Scope[2], Beam;
    TWeakObjectPtr<UMaterialInstanceDynamic> BeamLight, WorkshopLight;
    double BeamDrive=0., Dusk=-1.;
    double Yaw=.7, Pitch=.42, Zoom=1., LastMotion=-1., LastTime=-1., ReadAt=0.;
    double Raised[4]={}, Azimuth=0., Elevation=0., StartTime=0.;
    bool Laser=false, Drag=false;
    int32 ClothFrame=INDEX_NONE;
    FVector2D Cursor=FVector2D::ZeroVector;
};

#define EXHIBIT_STATE \
    FWatchExhibit Exhibit; \
    void OpenExhibit(const wf::J& Site); \
    void RefreshExhibit(); \
    void DrawExhibit(); \
    void CloseExhibit();
