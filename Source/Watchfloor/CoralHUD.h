#pragma once
#include "CoreMinimal.h"
#include "GameFramework/GameModeBase.h"
#include "GameFramework/HUD.h"
#include "Globe.h"
#include "Simulation/WatchSim.h"
#include "World/FlightWorld.h"
#include "CoralHUD.generated.h"

class ACameraActor;
class UMaterialInstanceDynamic;

UCLASS()
class ACoralMode final : public AGameModeBase
{
    GENERATED_BODY()
public:
    ACoralMode();
};

UCLASS()
class ACoralHUD final : public AHUD
{
    GENERATED_BODY()
public:
    void BeginPlay() override;
    void DrawHUD() override;
    void EndPlay(const EEndPlayReason::Type Why) override;
private:
    enum class Screen { Brief, Desk, Plan, Feed, Image, Report, End, Menu };
    Screen Page=Screen::Brief, ReturnTo=Screen::Desk;
    wf::Sim Game;
    FFlightWorld Landscape;
    FWatchGlobe Globe;
    UPROPERTY() TObjectPtr<UTexture2D> Map;
    UPROPERTY() TObjectPtr<UTexture2D> Picture;
    UPROPERTY() TObjectPtr<UTexture2D> ReferenceFrame;
    int ReferenceIndex=-1;
    UPROPERTY() TObjectPtr<ACameraActor> Camera;
    UPROPERTY() TObjectPtr<UMaterialInstanceDynamic> Optics;
    int Pir=0, Asset=0, Rate=1, ResumeRate=1, Scene=-1, Population=-1, Shot=-1, Estimate=0, Confidence=1, Channel=0;
    int Pending=-1, LastSave=-1, PreviewStep=0, PreviewFrame=0, FrameAge=0;
    float W=1600,H=900,S=1,MX=-1,MY=-1,Zoom=1,Pan=0,Tilt=0,Glass=1,Elapsed=0,NotifyUntil=0;
    float MapZoom=1.f, LookAz=0, LookEl=0, LookFOV=60;
    bool InputReady=false, Click=false, Standoff=false, Started=false, Clean=false, Preview=false, CanLoad=false, Orbital=false;
    bool Dragging=false, Locked=true, Compare=false, Measuring=false;
    int NMarks=0;
    double Meters=0;
    FVector2D Previous, Focus{.5,.5}, Marks[2];
    FString Notice, Store, Slot;
    FDelegateHandle Receiver;
    void Say(const FString& What);
    void Notify();
    void Start(bool Resume);
    void SaveGame();
    void Export();
    void TickInput(float Delta);
    void DrawBrief();
    void Header();
    void Timeline();
    void DrawDesk(bool Planning);
    void DrawMap(float X,float Y,float Width,float Height);
    void Requirements(float X,float Y,float Width);
    void Tasking(float X,float Y,float Width);
    void DrawSensor();
    void DrawImages(bool Send);
    void DrawEnd();
    void DrawMenu();
    void OpenSensor(int Index);
    void ResetLens();
    void Advance(double To);
    void PointCamera(const wf::Camera& Sample);
    void Capture();
    void OnFrame(int32 Width,int32 Height,const TArray<FColor>& Pixels);
    void PickShot(int Index);
    void RunPreview();
    void Fill(float X,float Y,float Width,float Height,FLinearColor Color);
    void Stroke(float X,float Y,float X2,float Y2,FLinearColor Color,float Thickness=1);
    void Label(const FString& String,float X,float Y,float Size,FLinearColor Color,int Face=0,int Align=0,float Cap=0);
    void Ring(float X,float Y,float Radius,FLinearColor Tint,float Thickness=1);
    void Mark(float X,float Y,float Radius,FLinearColor Tint);
    bool Inside(float X,float Y,float Width,float Height) const;
    bool Tap(float X,float Y,float Width,float Height);
    bool Button(const FString& Title,float X,float Y,float Width,float Height,int Variant=0,float Size=16);
};
