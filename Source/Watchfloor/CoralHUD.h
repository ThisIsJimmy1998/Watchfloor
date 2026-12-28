#pragma once
#include "CoreMinimal.h"
#include "GameFramework/GameModeBase.h"
#include "GameFramework/HUD.h"
#include "Globe.h"
#include "Simulation/WatchSim.h"
#include "World/FlightWorld.h"
#include "Worksheet.inc"
#include "Operations.inc"
#include "Saves.inc"
#include "Hangar.inc"
#include "Exhibit.inc"
#include "TrackSelection.h"
#include "MissionSequence.h"
#include "CoralHUD.generated.h"
class ACameraActor;
class UAudioComponent;
class USoundWaveProcedural;
namespace WatchFX { struct Mixer; }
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
    WORKSHEET_STATE
    OPERATIONS_STATE
    SAVES_STATE
    HANGAR_STATE
    EXHIBIT_STATE
    bool Heavy=false, SeedEdit=false, Starting=false, Resuming=false;
    FString SeedText, SubjectKey, ReviewSlot, PlannedPass;
    int ReviewSeed=42, ShutterWait=0;
    wf::J Debrief,WatchSummary;
    void DrawWatchSummary();
    struct FRedOrders
    {
        wf::J Data,Replay;
        int Stage=0, Move=0, First=0, Offset=0;
        int Event=0, Lane=0, EventOffset=0;
        float PlayStart=0;
        bool Playing=false;
    } RedOrders;
    void DrawRedOrders(float X);
    void DrawEndTimeline(float X);
    void DrawReplayMap(float X,float Y,float Width,float Height,const wf::J& Selected,double At);
    UPROPERTY() TObjectPtr<UTexture2D> ReplayMap;
    UPROPERTY() TObjectPtr<UTexture2D> OutPhoto;
    UPROPERTY() TObjectPtr<UTexture2D> OutEarth;
    struct FOutbriefView {
        float Start=-1;
        int Criterion=-1, Frame=0, Loaded=INDEX_NONE, Report=0, Page=0;
        bool Expanded=false, Dispatch=false;
        void SelectPIR() { Frame=Page=Report=0; Expanded=Dispatch=false; }
    } Out;
    void DrawPerformance(float X);
    void DrawEvidence(float X);
    void DrawEndFrame(float X,float Y,float Width,float Height);
    FString CloseStamp() const;
    int OutRow=0, OutTab=0, LogOffset=0;
    double SensorRange=0, FocusX=0, FocusZ=0, RasterFOV=60;
    void DrawLog();
    void OpenLogTab(int Index,const FString& ID={});
    void DrawAlert();
    struct FAirBrief {
        FString Directory;
        int Revision=-1,Count=-1;
        wf::J Sighting;
        TSet<FString> Hidden;
    } AirBrief;
    void UpdateAirBrief();
    void DrawAirBrief();
    bool ShowAlert() const;
    FBox2D AlertBounds() const;
    enum class EBoardDialog { Closed, Requirement, Plan, Aircraft, Sensors, Dispatch, Reports };
    struct FWatchBoard
    {
        EBoardDialog Dialog=EBoardDialog::Closed;
        FString Slot;
        wf::J View;
        TArray<wf::J> Read;
        int Revision=-1,Subject=-1,Collector=-1;
        TSet<FString> Forecasts;
        TMap<FString,FVector4f> OrderButtons;
        double Sample=-1,Boundary=0;
        float LastPaint=-1,Scroll=0,Limit=0,DialogScroll=0,DialogLimit=0;
        bool Expired=false,OnCollect=false;
        bool ReportsCollect=false,ReportsClosed=true,FromReports=false;
    } Board;
    void RefreshBoard();
    void DrawSteps();
    void GlobalTimeline();
    void Collectors(float X,float Y,float Width);
    void DrawBoardPanel(float X,float Y,float Width,bool Collect);
    void DrawBoardDialog();
    void OpenBoard(EBoardDialog Kind,int Requirement=-1,int Aircraft=-1);
    bool BoardInput();
    struct FBoardPaint;

    bool PanelClosed=true,FromMapHangar=false;
    TSharedPtr<class FWatchWeather> WeatherLayer;
    UPROPERTY() TObjectPtr<UTexture2D> WeatherMap;
    void PrepareWeather(float X,float Y,float Width,float Height);
    void PlotChartSurface(float X,float Y,float Width,float Height);
    void SensorRing(double Lat,double Lon,double Km);
    void MapHeader();
    UPROPERTY() TArray<TObjectPtr<UTexture2D>> AircraftTextures;
    uint64 AircraftTextureKeys[32]={};
    // Hold only the current map tiles, sharing the existing immutable upload.
    TSharedPtr<TArray<uint8>,ESPMode::ThreadSafe> AircraftMapPixels[8];
    void AircraftPin(float X,float Y,float Size,double Degrees,int AircraftIndex,int Surface=1);
    void MapIcons(float X,float Y,int Kind,FLinearColor Color,float Scale=1.f);
    void MapText(const FString& Text,float X,float Y,float Size,float Space,FLinearColor Color,int Face=5);
    void MapPreset(int Index);
    void MapEntities();
    void SelectTrack(int Index);
    bool TrackKey();
    void FocusTrack();
    void DrawTrackCard();
    FTrackSelection::FBounds TrackBounds() const;
    struct FChart {
        FTrackSelection Pick;
        int View=0;

        bool Labels=true, Orbits=true, Trails=true, Denial=true, Space=true, Weather=true, Coverage=true, Expanded=false, Details=false;
        int Revision=-1, Count=-1;
        double Time=-1, Boundary=-1;
        bool Recheck=false;
        TArray<FVector2D> OrbitPins;
        FString Directory, FollowSlot;
        int32 Following=INDEX_NONE;
        float NextPan=0.f;
        bool Hidden=false, Snapshot=false;
        wf::J Data;
    } Chart;
    void RefreshChart(bool Details);
    void ChartNames(float X,float Y,float Width,float Height);
    void PlotLayers(float X,float Y,float Width,float Height);
    void ChartTools(float X,float Y,float Width);
    void TrackCollector();
    void MoveMap(float X,float Y,float Width,float Height);
    void DrawIntercept(const FString& Remaining);
    void BeginWatch(bool Resume);
    void ReviewTime(double T);
    void ReturnToLatest();
    enum class Screen { Brief, Desk, Plan, Feed, Image, Report, End, Menu, Log, Shelf, Hangar, Exhibit, Airfields, Library };
    Screen Page=Screen::Brief, ReturnTo=Screen::Desk;
    wf::Sim Game;
    FFlightWorld Landscape;
    FWatchGlobe Globe;
    UPROPERTY() TObjectPtr<UTexture2D> Map;
    UPROPERTY() TObjectPtr<UTexture2D> MapLater;
    UPROPERTY() TObjectPtr<UTexture2D> MapStill;
    UPROPERTY() TObjectPtr<UTexture2D> Picture;
    UPROPERTY() TObjectPtr<UTexture2D> ReferenceFrame;
    int ReferenceIndex=-1;
    // Each library page has at most six small textures. The background job
    // owns plain pixels only and is never allowed to update a previous slot.
    struct FLibraryView {
        Screen Back=Screen::Plan;
        FString Directory;
        TArray<int> Rows;
        TArray<wf::J> Metadata;
        TArray<bool> Failed;
        int Cursor=0, Loading=INDEX_NONE, OrderPage=INDEX_NONE;
        TFuture<TSharedPtr<struct FImage,ESPMode::ThreadSafe>> Job;
    } Library;
    UPROPERTY() TArray<TObjectPtr<UTexture2D>> Thumbnails;
    void OpenImageLibrary();
    void ClearImageLibrary();
    void DrawImageLibrary();
    void LoadImagePage(const TArray<int>& Rows);
    UPROPERTY() TObjectPtr<ACameraActor> Camera;
    UPROPERTY() TObjectPtr<UMaterialInstanceDynamic> Optics;
    int Pir=0, Asset=0, Rate=1, ResumeRate=1, Scene=-1, Population=-1, Shot=-1, Estimate=0, Confidence=1, Channel=0;
    double ExposureField=0.;
    int Pending=-1, LastSave=-1, PreviewStep=0, PreviewFrame=0, FrameAge=0;
    int32 ReviewHoldTicks=29;
    int32 BlueThermalPhase=-1;
    float W=1600,H=900,S=1,MX=-1,MY=-1,Zoom=1,Pan=0,Tilt=0,Glass=1,Elapsed=0,NotifyUntil=0;
    double HeightAGL=0.;
    float MapZoom=1.f, LookAz=0, LookEl=0, LookFOV=60;
    TWeakObjectPtr<class UGameViewportClient> QAInputViewport;
    bool InputReady=false, Click=false, Standoff=false, Started=false, Clean=false, Preview=false, CanLoad=false, Orbital=false;
    bool Rewinding=false;
    bool Dragging=false, Locked=true, Compare=false, Measuring=false;
    struct FRuler
    {
        FVector2D A,B;
        double Length, Bearing;
    };
    TArray<FRuler> Rulers;
    bool DrawingRule=false;
    int NMarks=0;
    double Meters=0;
    FVector2D Previous, Focus{.5,.5}, Marks[2];
    FString Notice, Store, Slot;
    FDelegateHandle Receiver, ShutterReceiver;
    TSharedPtr<struct FWatchPreviewFrame,ESPMode::ThreadSafe> PreviewFrameHold;
    void PresentExposure(FViewport* Viewport);
    void Say(const FString& What);
    void Notify();
    void Start(bool Resume);
    void SaveGame();
    void Export();
    void TickInput(float Delta);
    bool AwaitingIntercept() const;
    bool HandleNextEventKey();
    void DrawBrief();
    // Provider sessions are process-local. Only the rules engine serializes decisions.
    struct FCellLink {
        bool Settings=false, Online=false, Testing=false, EditingKey=false, Closing=false;
        int Provider=0, Cap=30, Red=0, White=0, Fallback=0;
        FString Model, Key, Status;
        TSharedPtr<class SWidget> Editor;
        TSharedPtr<class SEditableTextBox> Input;
        bool Pending=false, Manual=false, QA=false;
        double Destination=-1, StartedAt=0;
        uint64 Generation=0;
        int Errors=0;
        wf::J Ticket;
        bool AtLimit() const {return Red+White+Fallback>=Cap;}
    } Cells;
    void OpenCells();
    void DrawCellSettings();
    void EditCellField(bool Secret);
    void CloseCellField(bool Apply);
    void TestCellLink();
    void DisconnectCells();
    void ResetCellWatch();
    void CellCounts(const wf::J& Entry);
    void NextWatchEvent();
    double CellBoundary();
    bool PumpCells();
    void FinishCell(bool Success,const FString& Answer,const FString& Issue);
    void RunCellsQA();
    struct FMissionPresentation {
        WatchMission::FSequence Sequence;
        TSharedPtr<struct FWatchCallMedia> Media;
        wf::J Data;
        TArray<FString> Lines;
        int Wrapped=-1, Tab=0, Font=25;
        float Width=0, Scale=0;
        bool Active=false, Opening=false, Fresh=false, Keyboard=false;
    } Mission;
    void PrepareCall();
    void ApplyBriefTiming();
    void BriefVoice(int Index,double AgeMs,bool Playing);
    UTexture2D* BriefCamera(int Index,double AgeMs,bool Speaking);
    void LoadBriefFrames();
    UPROPERTY() TArray<TObjectPtr<UTexture2D>> CallFrames;
    UPROPERTY() TObjectPtr<UAudioComponent> CallAudio;
    int VoiceIndex=-1;
    double VoiceStart=0;
    wf::J CallData;
    int LastExpression=-1;
    void BriefTranscript(wf::J& Brief);
    void OpenMission(bool FirstWatch);
    void DrawMission(float Delta);
    // Review is available from the title screen, separate from a watch.
    struct FFieldReview
    {
        int32 Field=0, View=0, Coast=0;
        bool Coastal=false;
        double Magnification=1.;
        FVector2D Shift{0.,0.};
        bool Hide=false;
    } FieldReview;
    void DrawAirfields(float Delta);
    void Header();
    void Timeline();
    void DrawDesk(bool Planning);
    void DrawMap(float X,float Y,float Width,float Height);
    void Requirements(float X,float Y,float Width);
    void Tasking(float X,float Y,float Width);
    void DrawSensor();
    void FeedShade();
    struct FFeedMenu
    {
        enum class EPanel { Closed, Speed, Orders };
        EPanel Panel=EPanel::Closed;
        int Aircraft=INDEX_NONE, Speed=1;
        std::string Target, Recall;
        wf::J Options, Passes;
        TMap<FString,FVector4f> OrderButtons;
        double At=-1;
        bool Withdrawing=false;
        bool Open() const { return Panel!=EPanel::Closed; }
    } FeedMenu;
    void OpenFeedMenu(bool Speed,bool Withdrawing=false);
    void FeedMenuInput();
    void ApplyFeedSpeed(int Index);
    void DrawFeedMenu();
    void TickWatchClock(float Delta);
    int CollectorCursor=INDEX_NONE;
    bool FeedGrid=false;
    struct FFeedDrag
    {
        FKey Button;
        FVector2D Last=FVector2D::ZeroVector;
        float Width=0, Height=0;
        wf::Mode Mode=wf::Mode::EO;
        bool Moving=false, Free=false;
    } FeedDrag;
    int32 GimbalHeld=0, LensCue=INDEX_NONE;
    float GimbalRepeatAt=0.f;
    FString LensSubject;
    bool SensorInfo=false, SiteGuide=false, MovingCue=false;
    bool HasMovingCue(const wf::Camera& C) const;
    void DrawMovingCue(const wf::Camera& C);
    float SensorBottom=0;
    bool DrawSensorPanel(const wf::Camera& C);
    void DrawSensorDetail(const wf::Camera& C);
    bool DrawSiteGuide(const wf::Camera& C);
    TArray<int32> FeedTargets(const wf::Camera& C) const;
    void CycleFeedTarget(int Step);
    void ChooseCollector(int Index);
    bool FeedShortcuts();
    void DrawCollectors();
    bool DrawFeedSelection(const wf::Camera& C);
    void DrawImages(bool Send);
    void DrawEnd();
    void DrawMenu();
    void BeginRadio();
    void EndRadio();
    void SilenceRadio();
    void PlayRadio(const wf::J& Call,double Wall);
    void UpdateRadio();
    void UpdateFieldSound();
    void StopFieldSound();
    void SoundShutter();
    TSharedPtr<WatchFX::Mixer> FieldMixer;
    TWeakObjectPtr<UAudioComponent> FieldOutput, ClickOutput;
    TWeakObjectPtr<USoundWaveProcedural> FieldStream;
    int32 JetLevel=55, AmbientLevel=0, SoundSource=INDEX_NONE;
    double ClickUntil=0., SoundPoll=0., SoundTime=0., LastWeather=-1.;
    bool WasFlying=false;
    void RadioOptions(float X,float Y);
    TWeakObjectPtr<UAudioComponent> RadioOutput;
    TArray<uint8> RadioBank;
    FString RadioSubtitle;
    double RadioUntil=0, RadioHide=0, RadioPoll=0, RadioTime=0;
    int32 RadioLevel=70, RadioLastAsset=INDEX_NONE, RadioRate=0;
    bool RadioCaptions=true, RadioFault=false, RadioEnabled=false;
    void OpenSensor(int Index);
    void ResetLens();
    void SelectFeedMode(int ModeIndex=INDEX_NONE);
    void ChangeSight(bool Return);
    void ToggleTracking();
    void ToggleTraffic();
    bool FollowingTraffic=false;
    bool ViewingAhead=false;
    void Advance(double To);
    void PointCamera(const wf::Camera& Sample);
    FString ReefPads;
    bool SiteSettled(const wf::Camera& C) const;
    void Capture();
    void DrawCaptureReceipt();
    void SaveChip(int Index);
    FString LastChipCaption;
    UPROPERTY() TObjectPtr<UTexture2D> ReceiptPreview;
    FString ReceiptID;
    float ReceiptStart=-10.f;
    void OnFrame(int32 Width,int32 Height,const TArray<FColor>& Pixels);
    void PickShot(int Index,const struct FImageView* Fresh=nullptr);
    void RunPreview();
    bool MenuQA=false, TrafficQA=false, TransitionQA=false, SensorQA=false;
    int32 MenuStep=0, MenuFrame=0, TrafficMask=0;
    void RunMenuCheck();
    void RunTrafficCheck();
    bool SmokeQA=false;
    double SmokeStamp=0.;
    TArray<double> SmokeIntervals;
    void RunSmokeCheck();
    bool BlueQA=false;
    FString BlueHidden;
    TArray<wf::J> BlueModels;
    void RunBlueCheck();
    bool RadioQA=false;
    int32 RadioChecked=0, RadioCheckedBytes=0;
    void RunRadioCheck();
    bool MapQA=false,TrackQA=false,FollowQA=false,FollowDraw=false;
    double FollowSince=0.;
    void RunFollowCheck();
    void RunTrackCheck();
    void RunMapCheck();
    bool PlanningQA=false, FeedOrdersQA=false, MissionQA=false;
    void RunFeedOrderCheck();
    void RunPlanningCheck();
    bool GalleryQA=false, GalleryProbe=false, BeamQA=false;
    int32 GalleryAction=0, GalleryScore=0;
    double GalleryClock=0.;
    FString GalleryRecord;
    void RunGalleryCheck();
    void RunBeamCheck();
    void RunTransitionCheck();
    void RunSensorCheck();
    void Fill(float X,float Y,float Width,float Height,FLinearColor Color);
    void Plate(float X,float Y,float Width,float Height,float Radius,FLinearColor Color);
    void Disc(float X,float Y,float Radius,FLinearColor Color);
    void Stroke(float X,float Y,float X2,float Y2,FLinearColor Color,float Thickness=1);
    float TextWidth(const FString& String,float Size,int Face=0) const;
    void Label(const FString& String,float X,float Y,float Size,FLinearColor Color,int Face=0,int Align=0,float Cap=0);
    void Ring(float X,float Y,float Radius,FLinearColor Tint,float Thickness=1);
    void Mark(float X,float Y,float Radius,FLinearColor Tint);
    bool Inside(float X,float Y,float Width,float Height) const;
    bool Tap(float X,float Y,float Width,float Height);
    bool Button(const FString& Title,float X,float Y,float Width,float Height,int Variant=0,float Size=16);
};
