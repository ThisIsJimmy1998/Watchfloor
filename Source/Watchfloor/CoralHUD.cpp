#include "CoralHUD.h"
#include "SensorSteering.h"
#include "Palette.h"
#include "World/ReviewCameras.h"
#include "UnrealClient.h"
#include "InputKeyEventArgs.h"
#include "Camera/CameraActor.h"
#include "Camera/CameraComponent.h"
#include "Components/AudioComponent.h"
#include "CanvasItem.h"
#include "CanvasTypes.h"
#include "BatchedElements.h"
#include "TextureResource.h"
#include "Engine/Canvas.h"
#include "SceneView.h"
#include "SceneManagement.h"
#include "RenderingThread.h"
#include "HAL/IConsoleManager.h"
#include "Engine/Engine.h"
#include "Engine/GameViewportClient.h"
#include "Engine/World.h"
#include "Engine/Texture2D.h"
#include "ImageUtils.h"
#include "Fonts/CompositeFont.h"
#include "Fonts/FontMeasure.h"
#include "Framework/Application/SlateApplication.h"
#include "GameFramework/PlayerController.h"
#include "Kismet/KismetSystemLibrary.h"
#include "Materials/MaterialInstanceDynamic.h"

using namespace DeskInk;

ACoralMode::ACoralMode()
{
    DefaultPawnClass=nullptr;
    HUDClass=ACoralHUD::StaticClass();
}

void ACoralHUD::BeginPlay()
{
    Super::BeginPlay();
    // Keep Unreal's automatic GPU budget by default. A full-resolution
    // session samples the 3D scene at the output grid, before the HUD.
    // The override is process-local and never writes player preferences.
    if(FParse::Param(FCommandLine::Get(),TEXT("WatchNativePixels")))
    {
        if(IConsoleVariable* Scale=IConsoleManager::Get().FindConsoleVariable(TEXT("r.ScreenPercentage")))
            Scale->Set(100.f,ECVF_SetByCommandline);
    }
    Camera=GetWorld()->SpawnActor<ACameraActor>();
    auto* Cine=Camera->GetCameraComponent();
    Cine->bConstrainAspectRatio=false;
    Cine->PostProcessBlendWeight=1;
    if(auto* Mat=LoadObject<UMaterialInterface>(nullptr,TEXT("/Game/Art/M_Optics.M_Optics")))
    {
        Mat->EnsureIsComplete();
        Optics=UMaterialInstanceDynamic::Create(Mat,this);
        Cine->AddOrUpdateBlendable(Optics,1.f);
    }
    PlayerOwner->SetViewTarget(Camera);
    Preview=FParse::Param(FCommandLine::Get(),TEXT("WatchQA"));
    Store=FPaths::ProjectSavedDir()/(Preview?TEXT("QA/Run"):TEXT("Operations"));
    MenuQA=!Preview && FParse::Param(FCommandLine::Get(),TEXT("WatchMenuQA"));
#if WITH_EDITOR
    SmokeQA=!Preview && !MenuQA && FParse::Param(FCommandLine::Get(),TEXT("WatchSmokeQA"));
#endif
    TrafficQA=SmokeQA || (!Preview && !MenuQA && FParse::Param(FCommandLine::Get(),TEXT("WatchTrafficQA")));
    const bool FootprintQA=FParse::Param(FCommandLine::Get(),TEXT("WatchFootprintQA"));
    TransitionQA=!Preview && !MenuQA && !TrafficQA && (FootprintQA || FParse::Param(FCommandLine::Get(),TEXT("WatchTransitionQA")));
    SensorQA=!Preview && !MenuQA && !TrafficQA && !TransitionQA && FParse::Param(FCommandLine::Get(),TEXT("WatchSensorQA"));
    BlueQA=!Preview && !MenuQA && !TrafficQA && !TransitionQA && !SensorQA && FParse::Param(FCommandLine::Get(),TEXT("WatchBlueQA"));
    RadioQA=!Preview && !MenuQA && !TrafficQA && !TransitionQA && !SensorQA && !BlueQA &&
        FParse::Param(FCommandLine::Get(),TEXT("WatchRadioQA"));
    TrackQA=FParse::Param(FCommandLine::Get(),TEXT("WatchTrackQA"));
    FollowQA=!TrackQA && FParse::Param(FCommandLine::Get(),TEXT("WatchFollowQA"));
    MapQA=!Preview && !MenuQA && !TrafficQA && !TransitionQA && !SensorQA && !BlueQA && !RadioQA &&
        (TrackQA || FollowQA || FParse::Param(FCommandLine::Get(),TEXT("WatchMapQA")));
    FeedOrdersQA=FParse::Param(FCommandLine::Get(),TEXT("WatchFeedOrdersQA"));
    PlanningQA=!Preview && !MenuQA && !TrafficQA && !TransitionQA && !SensorQA && !BlueQA && !RadioQA && !MapQA &&
        (FeedOrdersQA || FParse::Param(FCommandLine::Get(),TEXT("WatchPlanningQA")));
    MissionQA=PlanningQA && !FeedOrdersQA && FParse::Param(FCommandLine::Get(),TEXT("WatchMissionQA"));
    BeamQA=FParse::Param(FCommandLine::Get(),TEXT("WatchBeamQA"));
    GalleryQA=!Preview && !MenuQA && !TrafficQA && !TransitionQA && !SensorQA && !BlueQA && !RadioQA && !MapQA && !PlanningQA &&
        (BeamQA || FParse::Param(FCommandLine::Get(),TEXT("WatchGalleryQA")));
    if(MenuQA || TrafficQA || TransitionQA || SensorQA || BlueQA || RadioQA || MapQA || PlanningQA || GalleryQA)
    {
        // Each suite has a fresh store. Only the menu needs the player title.
        Preview=TrafficQA || TransitionQA || SensorQA || BlueQA || RadioQA || MapQA || PlanningQA || GalleryQA;
        const FString Run=FGuid::NewGuid().ToString(EGuidFormats::Digits);
        const FString Suite=MenuQA?TEXT("MenuRun"):SmokeQA?TEXT("SmokeRun"):TrafficQA?TEXT("TrafficRun"):
            TransitionQA?(FootprintQA?TEXT("FootprintRun"):TEXT("TransitionRun")):BlueQA?TEXT("BlueRun"):RadioQA?TEXT("RadioRun"):MapQA?(TrackQA?TEXT("TrackRun"):FollowQA?TEXT("FollowRun"):TEXT("MapRun")):
            PlanningQA?(FeedOrdersQA?TEXT("OrdersRun"):TEXT("PlanRun")):GalleryQA?(BeamQA?TEXT("BeamRun"):TEXT("GalleryRun")):TEXT("SensorRun");
        const FString Folder=FPaths::ProjectSavedDir()/TEXT("QA");
        Store=Folder/Suite/Run;
        IFileManager::Get().MakeDirectory(*Store,true);
        if(!FFileHelper::SaveStringToFile(Run,*(Folder/(Suite+TEXT(".txt"))),
                                         FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM))
            UE_LOG(LogTemp,Error,TEXT("QA cannot record its output directory"));
    }
    else IFileManager::Get().MakeDirectory(*Store,true);
    CanLoad=FPaths::FileExists(Store/TEXT("Current.txt"));
    Cells.QA=PlanningQA && !MissionQA && !FeedOrdersQA && FParse::Param(FCommandLine::Get(),TEXT("WatchCellQA"));
    BeginRadio();
    ShutterReceiver=UGameViewportClient::OnViewportRendered().AddUObject(this,&ACoralHUD::PresentExposure);
    // Global screenshot requests can arrive during a held preview. They
    // may save a screen copy at idle, never an exposure or its metadata.
    Receiver=UGameViewportClient::OnScreenshotCaptured().AddWeakLambda(this,
        [this](int32 Width,int32 Height,const TArray<FColor>& Pixels) {
            if(Pending<0 && !PreviewFrameHold) OnFrame(Width,Height,Pixels);
        });
}

void ACoralHUD::EndPlay(const EEndPlayReason::Type Why)
{
    if(Library.Job.IsValid()) Library.Job.Wait();
    BriefVoice(-1,0,false);
    CloseCellField(false);
    DisconnectCells();
    EndRadio();
    StopFieldSound();
    if(auto* Component=ClickOutput.Get()) Component->Stop();
    if(Page!=Screen::Airfields) SaveGame();
    UGameViewportClient::OnViewportRendered().Remove(ShutterReceiver);
    PreviewFrameHold.Reset();
    UGameViewportClient::OnScreenshotCaptured().Remove(Receiver);
    Landscape.Clear();
    CloseWorksheetEditor(false);
    CloseShelfEditor(false);
    if(auto* Viewport=QAInputViewport.Get()) Viewport->SetIgnoreInput(false);
    Super::EndPlay(Why);
}

#include "InstrumentInk.inl"
static FSlateFontInfo DeskTypeface(int Face,float NativeSize)
{
    auto Typeface=[](const TCHAR* File)
    {
        return MakeShared<FCompositeFont>(FName(TEXT("Regular")), FPaths::EngineContentDir()/TEXT("Slate/Fonts")/File,
            EFontHinting::AutoLight,EFontLoadingPolicy::LazyLoad);
    };
    static const TSharedPtr<const FCompositeFont> Faces[]={Typeface(TEXT("Roboto-Regular.ttf")),
        Typeface(TEXT("Roboto-Bold.ttf")),Typeface(TEXT("DroidSansMono.ttf")),Typeface(TEXT("Roboto-Black.ttf")),
        Typeface(TEXT("Roboto-Light.ttf")),Typeface(TEXT("Roboto-Medium.ttf")),
        Typeface(TEXT("DroidSansFallback.ttf"))};
    return FSlateFontInfo(Faces[FMath::Clamp(Face,0,6)],NativeSize);
}
float ACoralHUD::TextWidth(const FString& String,float Size,int Face) const
{
    return FSlateApplication::Get().GetRenderer()->GetFontMeasureService()->Measure(
        String,DeskTypeface(Face,FMath::Max(7.f,.75f*Size*S))).X/S;
}
void ACoralHUD::Label(const FString& String,float X,float Y,float Size,FLinearColor Color,int Face,int Align,float Cap)
{
    if(String.IsEmpty() || Color.A<=0) return;
    const float NativeSize=FMath::Max(7.f,.75f*Size*S);
    FSlateFontInfo Info=DeskTypeface(Face,NativeSize);
    double Width=0;
    float Scale=1.f;
    if(Align || Cap>0)
    {
        const auto Measure=FSlateApplication::Get().GetRenderer()->GetFontMeasureService();
        Width=Measure->Measure(String,Info).X;
        if(Cap>0 && Width>Cap*S)
        {
            // Rasterize at the target size. Scaling a cached larger glyph
            // blurs counters in narrow labels, especially at Retina scale.
            Info.Size=FMath::Max(7.f,FMath::FloorToFloat(NativeSize*Cap*S/Width));
            Width=Measure->Measure(String,Info).X;
            if(Width>Cap*S) { Scale=Cap*S/Width; Width=Cap*S; }
        }
    }
    const double Left=X*S-Width*(Align==1?.5:Align==2?1.:0.);
    const double Top=Y*S+(NativeSize-Info.Size*Scale)*.76;
    FCanvasTextItem Type({FMath::RoundToDouble(Left),FMath::RoundToDouble(Top)},FText::FromString(String),Info,Color);
    Type.Font=GEngine->GetMediumFont();
    if(Scale!=1.f) Type.Scale=FVector2D(Scale);
    Canvas->DrawItem(Type);
}
void ACoralHUD::Mark(float X,float Y,float Radius,FLinearColor Tint)
{
    for(int Sign:{-1,1}) for(int Side:{-1,1})
        Stroke(X+Radius*Sign,Y,X,Y+Side*Radius,Tint,2);
}
bool ACoralHUD::Inside(float X,float Y,float Width,float Height) const
{
    return MX>=X && MX<X+Width && MY>=Y && MY<Y+Height;
}
bool ACoralHUD::Tap(float X,float Y,float Width,float Height)
{
    if(!Click || !Inside(X,Y,Width,Height)) return false;
    Click=false;
    return true;
}
bool ACoralHUD::Button(const FString& Title,float X,float Y,float Width,float Height,int Variant,float Size)
{
    const bool Hover=Inside(X,Y,Width,Height);
    const bool Press=Hover && PlayerOwner->IsInputKeyDown(EKeys::LeftMouseButton);
    const float R=Height<32.f?3.f:5.f;
    if(Variant==1) Plate(X,Y,Width,Height,R,Press?Ink(0x75c3b5):Hover?Ink(0xeafffa):Ink(0xbceee3));
    else if(Variant!=3 || Hover)
    {
        const bool Active=Variant==2;
        const float D=FMath::Max(1.f,1.f/S);
        Plate(X,Y,Width,Height,R,Hover?Ink(0x74aaac):Active?Ink(0x467e79):Ink(0x345061));
        Plate(X+D,Y+D,Width-2*D,Height-2*D,R-D,Press?Navy:Active?Ink(0x103734):Hover?Ink(0x204457):Raised);
    }
    Label(Title,X+Width/2,Y+Height/2-Size*.60f,Size,Variant==1?Navy:Variant==2?Teal:Paper,
          Variant==1?1:5,1,Width-12);
    return Tap(X,Y,Width,Height);
}
void ACoralHUD::Say(const FString& What)
{
    Notice=What; NotifyUntil=Elapsed+3.5f;
}
void ACoralHUD::Notify()
{
    Say(Utf(Game.message)); SaveGame();
}
void ACoralHUD::Advance(double To)
{
    // Escape and page keys can close the feed inside the same input
    // tick that advances the clock through a patrol encounter.
    if(Page!=Screen::Feed) { Game.observing=false; FeedDrag={}; GimbalHeld=0; }
    const double Limit=CellBoundary();
    if(Limit>=Game.now && Limit<To) {
        if(!Cells.Manual) Cells.Destination=FMath::Min(To,wf::Day);
        To=Limit;
    }
    Game.advance(FMath::Max(0.,To-Game.now));
    if(Limit==To && Limit>=0 && Game.now!=To && FMath::Abs(Game.now-To)<1.e-8) {
        Game.now=Game.highWater=To;
        Game.refresh();
    }
    if(Game.now>=wf::Day && Page!=Screen::End) { if(Page==Screen::Exhibit) CloseExhibit(); Page=Screen::End; Rate=0; SaveGame(); }
}
bool ACoralHUD::AwaitingIntercept() const
{
    const auto Call=Game.state["intercept"];
    return Page==Screen::Feed && Call.object() && !Call["choice"].has() &&
       Asset>=0 && Asset<int(Game.assets.size()) && Call["asset"].s()==Game.assets[Asset].uid &&
       Game.now>=Game.highWater && Game.now>=Call["t"].n() && Game.now<Call["lossAt"].n() &&
       Game.assets[Asset].phase!=wf::Phase::Lost;
}
bool ACoralHUD::HandleNextEventKey()
{
    if(!PlayerOwner->WasInputKeyJustPressed(EKeys::N)) return false;
    // The warning takes the place of Next event. Its keyboard equivalent
    // must not jump past the response window, even from a paused feed.
    if(AwaitingIntercept())
    {
        Say(TEXT("Respond to the warning before skipping ahead."));
        return false; // Let normal playback and the shutter continue.
    }
    Rewinding=false;
    NextWatchEvent();
    if(!Rate && Page!=Screen::End) Rate=ResumeRate;
    return true;
}

void ACoralHUD::TickInput(float Delta)
{
    if(Pending>=0 || PreviewFrameHold) { Click=false; return; }
    float X,Y;
    if(!Preview && !MenuQA && PlayerOwner->GetMousePosition(X,Y)) { MX=X/S; MY=Y/S; }
    else MX=MY=-1;
    auto Key=[this](FKey K) { return PlayerOwner->WasInputKeyJustPressed(K); };
    Click=Key(EKeys::LeftMouseButton);
    if(TrafficQA) { if(SmokeQA) RunSmokeCheck(); else RunTrafficCheck(); return; }
    if(BlueQA) { RunBlueCheck(); return; }
    if(RadioQA) { RunRadioCheck(); return; }
    if(GalleryQA) { if(BeamQA) RunBeamCheck(); else RunGalleryCheck(); return; }
    if(PlanningQA && FeedOrdersQA) RunFeedOrderCheck();
    else if(PlanningQA) RunPlanningCheck();
    else if(MapQA && TrackQA) RunTrackCheck();
    else if(MapQA && FollowQA) { RunFollowCheck(); return; }
    else if(MapQA) RunMapCheck();
    else if(SensorQA) RunSensorCheck();
    else if(Preview) { RunPreview(); return; }
    if(MenuQA) RunMenuCheck();
    // No timeline, map gestures, menu or watch hotkeys behind a transmission.
    if(Mission.Active) return;
    if(Page==Screen::Airfields) return;
    if(Page==Screen::End && Out.Expanded && Key(EKeys::Escape))
    { Out.Expanded=false; Click=false; return; }
    if(Page==Screen::Hangar) { if(Key(EKeys::Escape)) CloseHangar(); return; }
    if(Page==Screen::Exhibit && Key(EKeys::Escape)) { CloseExhibit(); return; }
    if(Page==Screen::Menu && WatchSummary.object())
    {
        if(Key(EKeys::Escape)) { WatchSummary=wf::J(); Click=false; }
        return;
    }
    if(Page!=Screen::Feed) FeedMenu=FFeedMenu{};
    if(FeedMenu.Open()) {
        FeedMenuInput();
        TickWatchClock(Delta);
        return;
    }
    if(Page!=Screen::Exhibit && ShelfInput()) return;
    if(Page==Screen::Brief)
    {
        if(SeedEdit) {
            const FKey Numerals[]={EKeys::Zero,EKeys::One,EKeys::Two,EKeys::Three,EKeys::Four,EKeys::Five,EKeys::Six,EKeys::Seven,EKeys::Eight,EKeys::Nine};
            for(int I=0;I<10;++I) if(Key(Numerals[I]) && SeedText.Len()<10) SeedText+=Num(I);
            if(Key(EKeys::BackSpace)) SeedText.LeftChopInline(1);
            if(Key(EKeys::Escape)||Key(EKeys::Enter)) SeedEdit=false;
        }
        else if(Key(EKeys::Enter)) Start(CanLoad);
        return;
    }
    if(WorksheetInput()) return;
    // A modified chord or an active image tool must not skip to a cue,
    // change the watch rate or switch pages. Keep normal playback running.
    if((Page==Screen::Image && (BlockReviewKeys || Work.Tone || Work.Keys)) ||
       (Page==Screen::Library && (BlockReviewKeys || (Library.OrderPage!=INDEX_NONE && !Key(EKeys::Escape)))))
    { TickWatchClock(Delta); return; }
    if(Page==Screen::Desk || Page==Screen::Plan)
    {
        if(TrackKey() || BoardInput()) { TickWatchClock(Delta); return; }
        if(Chart.Expanded && Key(EKeys::Escape)) { Chart.Expanded=false; Click=false; return; }
        if(Chart.Hidden && Key(EKeys::Escape)) { Chart.Hidden=false; Click=false; return; }
        if(Key(EKeys::H)) { Chart.Hidden=!Chart.Hidden; Chart.Expanded=false; }
        if(Key(EKeys::P) && !Preview && Pending<0 && !FScreenshotRequest::IsScreenshotRequested())
            Chart.Snapshot=true;
    }
    if(Page==Screen::Feed && CollectorCursor!=INDEX_NONE && Key(EKeys::Escape))
    {
        CollectorCursor=INDEX_NONE;
        return;
    }
    if(Page==Screen::Feed && !Clean && SensorInfo && SensorBottom>0 && Key(EKeys::Escape))
    {
        SensorInfo=false;
        return;
    }
    if(Key(EKeys::Escape))
    {
        if(Page==Screen::Menu) Page=ReturnTo;
        else if(Page==Screen::Library) {
            if(Library.OrderPage!=INDEX_NONE) Library.OrderPage=INDEX_NONE;
            else Page=Library.Back;
            Click=false; return;
        }
        else if(Page==Screen::Feed && Clean) Clean=false;
        else if(Page==Screen::Feed) { Page=Screen::Plan; PanelClosed=false; }
        else { ReturnTo=Page; Page=Screen::Menu; SaveGame(); }
    }
    if(Page==Screen::Menu || Page==Screen::End) return;
    if(Key(EKeys::SpaceBar)) { if(Rate) { ResumeRate=Rate; Rate=0; } else Rate=ResumeRate; }
    if(HandleNextEventKey()) return;
    if(Page==Screen::Exhibit && (Key(EKeys::One) || Key(EKeys::Two) || Key(EKeys::Three) || Key(EKeys::Four) || Key(EKeys::Five) || Key(EKeys::Six)))
        CloseExhibit();
    if(Key(EKeys::One)) { Page=Screen::Desk; PanelClosed=false; }
    if(Key(EKeys::Two)) { Page=Screen::Plan; PanelClosed=false; }
    if(Key(EKeys::Three)) Page=Screen::Image;
    if(Key(EKeys::L) && Page==Screen::Image) OpenImageLibrary();
    if(Key(EKeys::Four)) Page=Screen::Report;
    if(Key(EKeys::Five)) Page=Screen::Log;
    if(Key(EKeys::Six)) OpenLogTab(6);
    if(Key(EKeys::BackSpace) && ShowAlert()) Game.dismissCue();
    if(Page==Screen::Feed && !FeedShortcuts())
    {
        if(Key(EKeys::H)) Clean=!Clean;
        if(Key(EKeys::V)) ChangeSight(false);
        if(Key(EKeys::R)) ChangeSight(true);
        if(Key(EKeys::M) && Asset>=0 && Asset<int(Game.assets.size()) && Game.assets[Asset].modes.size()>1)
            SelectFeedMode();
        if(Key(EKeys::L)) ToggleTracking();
        if(Key(EKeys::T)) ToggleTraffic();
        auto Held=[this](FKey K) { return int(PlayerOwner->IsInputKeyDown(K)); };
        const int DX=Held(EKeys::Right)-Held(EKeys::Left), DY=Held(EKeys::Up)-Held(EKeys::Down);
        const auto PictureNow=Game.camera(Asset);
        // Match the original six-percent fine nudge and stepped
        // pan/swivel controls. Keep ordinary arrow steering continuous.
        const bool Modified=Held(EKeys::LeftCommand)||Held(EKeys::RightCommand)||
            Held(EKeys::LeftControl)||Held(EKeys::RightControl)||Held(EKeys::LeftAlt)||Held(EKeys::RightAlt);
        const bool Fine=!Modified && (Held(EKeys::LeftShift)||Held(EKeys::RightShift));
        const int NudgeX=int(Key(EKeys::Right))-int(Key(EKeys::Left));
        const int NudgeY=int(Key(EKeys::Up))-int(Key(EKeys::Down));
        const int Turn=int(Key(EKeys::D))-int(Key(EKeys::A));
        const int Raise=int(Key(EKeys::PageUp))-int(Key(EKeys::PageDown));
        const bool Ground=PictureNow.site>=0 && !PictureNow.freeLook;
        if(!Modified && PictureNow.live && FrameAge>=3 &&
           (Turn || (!Ground && Raise) || (Fine && (NudgeX||NudgeY)))) {
            FollowingTraffic=false;
            Locked=false;
            Pan+=Turn*(Ground?.18f*LookFOV:FMath::Max(.02f,.24f*LookFOV));
            if(!Ground) Tilt+=Raise*FMath::Max(.02f,.18f*LookFOV);
            if(Fine) { Pan+=.06f*NudgeX*LookFOV; Tilt+=.06f*NudgeY*LookFOV*H/W; }
            if(PictureNow.field>=0) Tilt=FMath::Clamp(Tilt,float(-89.-PictureNow.pitch),float(36.-PictureNow.pitch));
        }
        else if(!Modified && !Fine && (DX||DY)) {
            FollowingTraffic=false;
            Locked=false;
            if(Ground || PictureNow.freeLook) { Pan+=DX*Delta*.53f*LookFOV; Tilt+=DY*Delta*.53f*LookFOV; }
            else { Pan+=DX*Delta*32/Zoom; const float Pitch=PictureNow.pitch; Tilt=FMath::Clamp(Tilt+DY*Delta*26/Zoom,-89.f-Pitch,36.f-Pitch); }
        }
        const int Wheel=Key(EKeys::MouseScrollUp)-Key(EKeys::MouseScrollDown);
        const int LensKey=Held(EKeys::Equals)-Held(EKeys::Hyphen);
        if(Wheel || LensKey) {
            FollowingTraffic=false;
            const float Factor=FMath::Pow(1.25f,float(Wheel))*(1+Delta*LensKey);
            if(Ground && PictureNow.span>0.) {
                const auto& Data=PictureNow.data;
                Zoom=WatchLens::StepSiteZoom(PictureNow.span,Data["extent"].n(1800.),
                    Data["narrowest"].n(50.),Data["widest"].n(40000.),Factor);
            }
            else Zoom=FMath::Clamp(Zoom*Factor,PictureNow.site>=0?.025f:.75f,PictureNow.site>=0?128.f:16.f);
        }
        if(!Modified && Key(EKeys::C)) {
            if(PictureNow.freeLook) Say(TEXT("Press R to return to the cue before taking an exposure."));
            else Capture();
        }
    }
    TickWatchClock(Delta);
}

void ACoralHUD::TickWatchClock(float Delta)
{
    if(Pending<0 && Rate>0 && Page!=Screen::End)
    {
        if(Rewinding) {
            const int Speed=Rate;
            ReviewTime(Game.now-Rates[Speed]*Delta);
            Rewinding=Game.now>0;
            Rate=Rewinding?Speed:0;
            return;
        }
        const double Limit=CellBoundary();
        const double Target=FMath::Min(Game.now+Rates[Rate]*Delta,Limit<0.?wf::Day:Limit);
        Game.autoCue(Target,Limit);
        Advance(Target);
    }
    if(int(Game.now/60)!=LastSave) SaveGame();
}

#include "Mission.inl"
#include "Airfields.inl"
#include "MenuCheck.inl"
// Only used for paused optical QA controls. The temporal sequence
// belongs to the render thread and can advance independently of the HUD.
static int32 WatchSamplePhase(const FSceneView* View)
{
    if(!View || !View->State) return -1;
    int32 Phase=-1;
    ENQUEUE_RENDER_COMMAND(WatchfloorSensorPhase)(
        [State=View->State,&Phase](FRHICommandListImmediate&)
        {
            Phase=int32(State->GetCurrentTemporalAASampleIndex());
        });
    FlushRenderingCommands();
    return Phase;
}

#include "TrafficCheck.inl"
#include "SmokeCheck.inl"
#include "BlueCheck.inl"
#include "RadioCheck.inl"
#include "MapCheck.inl"
#include "FollowCheck.inl"
#include "TrackCheck.inl"
#include "PlanningCheck.inl"
#include "FeedOrderCheck.inl"
#include "GalleryCheck.inl"
#include "BeamCheck.inl"
#include "SensorCheck.inl"

void ACoralHUD::DrawHUD()
{
    Super::DrawHUD();
    if(!Canvas || !PlayerOwner || !Camera || Canvas->SizeX<1 || Canvas->SizeY<1) return;
    if(Preview || MenuQA)
    {
        // Clear hover even on held capture and startup frames that skip TickInput.
        MX=MY=-1; Click=false;
        if(!InputReady)
        {
            auto* Viewport=GetWorld()->GetGameViewport();
            if(!Viewport || !PlayerOwner->PlayerInput) return;
            // Reject device input upstream of the controller. Scripted presses
            // still go directly through PlayerOwner->InputKey and normal HUD code.
            if(!Viewport->IgnoreInput())
            {
                Viewport->SetIgnoreInput(true);
                QAInputViewport=Viewport;
            }
            PlayerOwner->FlushPressedKeys();
            InputReady=true;
            return; // Let any pressed-this-frame events retire before step one.
        }
    }
    else if(!InputReady && PlayerOwner->PlayerInput)
    {
        InputReady=true;
        PlayerOwner->bShowMouseCursor=true;
        PlayerOwner->SetInputMode(FInputModeGameAndUI().SetLockMouseToViewportBehavior(EMouseLockMode::DoNotLock).SetHideCursorDuringCapture(false));
    }
    S=FMath::Min(Canvas->SizeX/1440.f,Canvas->SizeY/900.f);
    W=Canvas->SizeX/S; H=Canvas->SizeY/S;
    const float Delta=FMath::Min(GetWorld()->GetDeltaSeconds(),.25f);
    Elapsed+=Delta;
    Game.observing=Page==Screen::Feed;
    Game.width=Canvas->SizeX; Game.height=Canvas->SizeY;
    if(Cells.QA) { RunCellsQA(); return; }
    if(Cells.Settings) {
        float Px,Py;
        if(PlayerOwner->GetMousePosition(Px,Py)) { MX=Px/S; MY=Py/S; }
        else MX=MY=-1;
        Click=PlayerOwner->WasInputKeyJustPressed(EKeys::LeftMouseButton);
        DrawCellSettings();
        return;
    }
    if(Starting) { Starting=false; BeginWatch(Resuming); }
    else if(PumpCells()) { Click=false; MX=MY=-1; }
    else TickInput(Delta);
    // A paused exit or F9 restore can still refresh planning below.
    if(Page!=Screen::Feed) { Game.observing=false; FeedDrag={}; GimbalHeld=0; }
    if(Mission.Active) { DrawMission(Delta); return; }
    if(GalleryQA && GalleryProbe) return;
    if(Page!=Screen::Feed && ViewingAhead) ChangeSight(true);
    if(Page!=Screen::Desk && Page!=Screen::Plan) { Chart.Hidden=false; Chart.Snapshot=false; }
    const bool FullMap=Chart.Hidden || Chart.Snapshot;
    if(Page==Screen::Airfields) { DrawAirfields(Delta); return; }
    if(Started && Page!=Screen::Brief) {
        Pir=FMath::Clamp(Pir,0,int(Game.pirs.size())-1);
        Asset=FMath::Clamp(Asset,0,int(Game.assets.size())-1);
        Game.select(Pir,Asset,Page==Screen::Plan);
    }
    // The alert floats above the desk. Consume clicks before testing underlying controls.
    const bool BoardActive=(Page==Screen::Desk || Page==Screen::Plan) && Board.Dialog!=EBoardDialog::Closed;
    const bool AlertClick=!BoardActive && !FeedMenu.Open() && Click && ShowAlert() &&
        AlertBounds().IsInside(FVector2D(MX,MY));
    if(AlertClick) Click=false;
    if(Page!=Screen::Feed && Page!=Screen::Hangar && Page!=Screen::Exhibit && Scene>=0) { Landscape.Clear(); Scene=-1; FrameAge=0; }
    if(Page!=Screen::Feed && Page!=Screen::Hangar && Page!=Screen::Exhibit) Fill(0,0,W,H,Navy);
    if(Page==Screen::Brief) { DrawBrief(); }
    else if(Page==Screen::Shelf) DrawShelf();
    else if(Page==Screen::Hangar) DrawHangar();
    else if(Page==Screen::Exhibit) DrawExhibit();
    else if(Page==Screen::Menu) DrawMenu();
    else if(Page==Screen::End) DrawEnd();
    else if(Page==Screen::Feed) DrawSensor();
    else if(FullMap)
    {
        DrawMap(0,0,W,H);
        if(Chart.Snapshot)
        {
            // Uses the existing non-evidence PNG path. Never arm the shutter.
            if(!Preview && Pending<0 && !FScreenshotRequest::IsScreenshotRequested())
                FScreenshotRequest::RequestScreenshot(false);
            Chart.Snapshot=false;
        }
    }
    else if(Page==Screen::Desk || Page==Screen::Plan)
    {
        const bool Input=Click;
        if(BoardActive) Click=false;
        DrawDesk(Page==Screen::Plan);
        MapHeader();
        GlobalTimeline();
        if(Board.Dialog!=EBoardDialog::Closed)
        {
            Click=BoardActive && Input;
            DrawBoardDialog();
        }
    }
    else
    {
        const auto Shown=Page;
        Header();
        if(Shown==Screen::Library) { if(Page==Shown) DrawImageLibrary(); }
        else if(Shown==Screen::Log) DrawLog();
        else DrawImages(Shown==Screen::Report);
        Timeline();
    }
    if(Page!=Screen::Library && !Library.Directory.IsEmpty()) ClearImageLibrary();
    if(Page!=Screen::Image && DrawingRule) { DrawingRule=false; NMarks=0; }
    if(Page!=Screen::Feed) ReceiptID.Reset();
    else if(!FeedMenu.Open() && !ReceiptID.IsEmpty()) DrawCaptureReceipt();
    UpdateRadio();
    UpdateFieldSound();
    if(!FullMap && !BoardActive && !FeedMenu.Open() && ShowAlert()) { Click=AlertClick; DrawAlert(); }
    if(Starting) {
        Fill(0,0,W,H,Ink(0x06101a,.95));
        Label(Resuming?TEXT("Replaying the watch"):TEXT("Preparing the exercise"),W/2,H/2-52,32,Paper,1,1);
        Label(Resuming?TEXT("Restoring decisions and imagery"):TEXT("Computing the satellite tracks and briefing"),W/2,H/2+13,18,Teal,0,1);
    }
    if(Cells.Pending && Pending<0) {
        Plate(W*.5f-207,H-160,414,42,6,Navy);
        Label(Cells.Ticket["field"].s()=="ruling"?TEXT("White Cell ruling pending    /    Esc to skip"):TEXT("Exercise update in progress    /    Esc to skip"),W*.5f,H-149,16,Teal,2,1);
    }
    if(!FullMap && Pending<0 && Elapsed<NotifyUntil && !(Page==Screen::Feed && Clean))
    {
        // Keep the outbrief's Review watch button visible after exporting.
        const bool End=Page==Screen::End;
        const float NoticeTop=End?831.f:H-(Page==Screen::Brief?101.f:Page==Screen::Feed?185.f:134.f);
        const float Left=End?W/2-216:W/2-335, Span=End?620:670;
        Fill(Left,NoticeTop,Span,42,Ink(0x0d1b28,.97));
        Fill(Left,NoticeTop,3,42,Teal);
        Label(Notice,Left+Span/2,NoticeTop+11,16,Paper,1,1,Span-38);
    }
}
