#pragma once

#include "CoreMinimal.h"
#include "GameFramework/GameModeBase.h"
#include "GameFramework/HUD.h"
#include "ReefScene.h"
#include "Simulation/Theatre.h"
#include "WatchMode.generated.h"

UCLASS()
class AWatchMode final : public AGameModeBase
{
    GENERATED_BODY()
public:
    AWatchMode();
};

UCLASS()
class AWatchHUD final : public AHUD
{
    GENERATED_BODY()
public:
    void BeginPlay() override;
    void DrawHUD() override;
    void EndPlay(const EEndPlayReason::Type Reason) override;
private:
    enum class Page { Brief, Map, Sensor, Library, Report, Result, Hangar, Plan, Menu, Airfield };
    Page Screen=Page::Brief;
    FReefScene Scene;
    Reef::Theatre Run;
    int Sector=0, DisplayModel=0;
    Reef::Watch& Game() { return Run.At(Sector); }
    void PickSector(int To);
    int Target=0, Band=0, Speed=0, Chapter=0, ImageId=0, Count=0, Certainty=1, Route=0;
    int Pending=0, ReviewIndex=0, LastSave=0;
    bool Unsure=false, Started=false, HasSave=false, Review=false, Hide=false;
    float Scale=1, W=1440, H=900, MX=-1, MY=-1, Zoom=1, Bearing=90, Elevation=65;
    float Elapsed=0, Remainder=0, ToastUntil=0, ReviewAt=0;
    FVector2D Pan=FVector2D::ZeroVector;
    FString Toast, Directory;
    bool Click=false, Readback=false;
    UPROPERTY() TObjectPtr<UTexture2D> Image;
    void Text(const FString& S, float X,float Y,float Points,FLinearColor Color,int Font=0);
    void Box(float X,float Y,float Width,float Height,FLinearColor Color);
    void Line(float X,float Y,float X2,float Y2,FLinearColor Color,float Thickness=1);
    bool Button(const FString& Label,float X,float Y,float Width,float Height,int Style=0);
    void Notice(FString S);
    void Brief();
    void Header();
    void Map();
    void Plan();
    void Airfield();
    void TrafficAudio();
    int Viewpoint=0;
    bool MutedAudio=false;
    FRandomStream Noise{42};
    float Low=0, High=0, Spin=0,Volume=0;
    UPROPERTY() TObjectPtr<class USoundWaveProcedural> EngineSound;
    UPROPERTY() TObjectPtr<class UAudioComponent> Speaker;
    void Timeline();
    void Sensor();
    void Library(bool Submit);
    void Outbrief();
    void UpdateKeys(float Seconds);
    void Cue();
    void EnterSensor(int Mode);
    UPROPERTY() TObjectPtr<UTexture2D> Alternate;
    int AltId=0, Marks=0;
    bool Measuring=false, Calibrated=false, Dragging=false;
    double Magnification=1;
    FVector2D CentreUV{.5,.5}, PreviousCursor{}, Pin[2]{};
    FVector Sight[4]{};
    double MeasuredMetres=0;
    bool ReviewOK=true;
    FVector2D CheckPins[2]{};
    void SaveView(int Id,int Width,int Height);
    void Compare();
    void Plate(bool Submit);
    void SelectImage(int Id);
    void Capture();
    void Received(int32 Width,int32 Height,const TArray<FColor>& Pixels);
    Page PreviousPage=Page::Map;
    std::array<std::vector<std::string>,2> FrameIds;
    TArray<FString> Slots;
    FString SlotName;
    int Confirm=0,FirstSlot=0;
    bool Naming=false;
    void Menu();
    void OpenMenu(int Action=0);
    void RefreshSlots();
    bool SaveSlot(const FString& Path);
    FString Snapshot();
    void Export();
    void Start(bool Resume, const FString& Slot=FString(),bool Restart=false);
    void Persist();
    void Next();
    void CheckRun();
    FString ShotFile(int Id) const;
};
