#include "CoralHUD.h"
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
#include "Engine/Engine.h"
#include "Engine/GameViewportClient.h"
#include "Engine/World.h"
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
    TrafficQA=!Preview && !MenuQA && FParse::Param(FCommandLine::Get(),TEXT("WatchTrafficQA"));
    const bool FootprintQA=FParse::Param(FCommandLine::Get(),TEXT("WatchFootprintQA"));
    TransitionQA=!Preview && !MenuQA && !TrafficQA && (FootprintQA || FParse::Param(FCommandLine::Get(),TEXT("WatchTransitionQA")));
    SensorQA=!Preview && !MenuQA && !TrafficQA && !TransitionQA && FParse::Param(FCommandLine::Get(),TEXT("WatchSensorQA"));
    BlueQA=!Preview && !MenuQA && !TrafficQA && !TransitionQA && !SensorQA && FParse::Param(FCommandLine::Get(),TEXT("WatchBlueQA"));
    RadioQA=!Preview && !MenuQA && !TrafficQA && !TransitionQA && !SensorQA && !BlueQA &&
        FParse::Param(FCommandLine::Get(),TEXT("WatchRadioQA"));
    TrackQA=FParse::Param(FCommandLine::Get(),TEXT("WatchTrackQA"));
    MapQA=!Preview && !MenuQA && !TrafficQA && !TransitionQA && !SensorQA && !BlueQA && !RadioQA &&
        (TrackQA || FParse::Param(FCommandLine::Get(),TEXT("WatchMapQA")));
    FeedOrdersQA=FParse::Param(FCommandLine::Get(),TEXT("WatchFeedOrdersQA"));
    PlanningQA=!Preview && !MenuQA && !TrafficQA && !TransitionQA && !SensorQA && !BlueQA && !RadioQA && !MapQA &&
        (FeedOrdersQA || FParse::Param(FCommandLine::Get(),TEXT("WatchPlanningQA")));
    BeamQA=FParse::Param(FCommandLine::Get(),TEXT("WatchBeamQA"));
    GalleryQA=!Preview && !MenuQA && !TrafficQA && !TransitionQA && !SensorQA && !BlueQA && !RadioQA && !MapQA && !PlanningQA &&
        (BeamQA || FParse::Param(FCommandLine::Get(),TEXT("WatchGalleryQA")));
    if(MenuQA || TrafficQA || TransitionQA || SensorQA || BlueQA || RadioQA || MapQA || PlanningQA || GalleryQA)
    {
        // Each suite has a fresh store. Only the menu needs the player title.
        Preview=TrafficQA || TransitionQA || SensorQA || BlueQA || RadioQA || MapQA || PlanningQA || GalleryQA;
        const FString Run=FGuid::NewGuid().ToString(EGuidFormats::Digits);
        const FString Suite=MenuQA?TEXT("MenuRun"):TrafficQA?TEXT("TrafficRun"):
            TransitionQA?(FootprintQA?TEXT("FootprintRun"):TEXT("TransitionRun")):BlueQA?TEXT("BlueRun"):RadioQA?TEXT("RadioRun"):MapQA?(TrackQA?TEXT("TrackRun"):TEXT("MapRun")):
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
    BeginRadio();
    Receiver=UGameViewportClient::OnScreenshotCaptured().AddUObject(this,&ACoralHUD::OnFrame);
}

void ACoralHUD::EndPlay(const EEndPlayReason::Type Why)
{
    EndRadio();
    StopFieldSound();
    if(auto* Component=ClickOutput.Get()) Component->Stop();
    if(Page!=Screen::Airfields) SaveGame();
    UGameViewportClient::OnScreenshotCaptured().Remove(Receiver);
    Landscape.Clear();
    CloseWorksheetEditor(false);
    CloseShelfEditor(false);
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
    Game.advance(FMath::Max(0.,To-Game.now));
    if(Game.now>=wf::Day && Page!=Screen::End) { if(Page==Screen::Exhibit) CloseExhibit(); Page=Screen::End; Rate=0; SaveGame(); }
}
void ACoralHUD::TickInput(float Delta)
{
    if(Pending>=0 && ShutterWait>0) return;
    if(Pending>=0 && !FScreenshotRequest::IsScreenshotRequested())
    {
        Pending=-1;
        Say(TEXT("Capture unavailable. Try another exposure."));
    }
    float X,Y;
    if(PlayerOwner->GetMousePosition(X,Y)) { MX=X/S; MY=Y/S; }
    else MX=MY=-1;
    auto Key=[this](FKey K) { return PlayerOwner->WasInputKeyJustPressed(K); };
    Click=Key(EKeys::LeftMouseButton);
    if(TrafficQA) { RunTrafficCheck(); return; }
    if(BlueQA) { RunBlueCheck(); return; }
    if(RadioQA) { RunRadioCheck(); return; }
    if(GalleryQA) { if(BeamQA) RunBeamCheck(); else RunGalleryCheck(); return; }
    if(PlanningQA && FeedOrdersQA) RunFeedOrderCheck();
    else if(PlanningQA) RunPlanningCheck();
    else if(MapQA && TrackQA) RunTrackCheck();
    else if(MapQA) RunMapCheck();
    else if(SensorQA) RunSensorCheck();
    else if(Preview) { RunPreview(); return; }
    if(MenuQA) RunMenuCheck();
    if(Page==Screen::Airfields) return;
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
            for(int I=0;I<10;++I) if(Key(Numerals[I]) && SeedText.Len()<9) SeedText+=Num(I);
            if(Key(EKeys::BackSpace)) SeedText.LeftChopInline(1);
            if(Key(EKeys::Escape)||Key(EKeys::Enter)) SeedEdit=false;
        }
        else if(Key(EKeys::Enter)) Start(CanLoad);
        return;
    }
    if(WorksheetInput()) return;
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
        else if(Page==Screen::Feed && Clean) Clean=false;
        else if(Page==Screen::Feed) { Page=Screen::Plan; PanelClosed=false; }
        else { ReturnTo=Page; Page=Screen::Menu; SaveGame(); }
    }
    if(Page==Screen::Menu || Page==Screen::End) return;
    if(Key(EKeys::SpaceBar)) { if(Rate) { ResumeRate=Rate; Rate=0; } else Rate=ResumeRate; }
    if(Key(EKeys::N)) { Rewinding=false; Advance(Game.nextEvent()); if(!Rate && Page!=Screen::End) Rate=ResumeRate; return; }
    if(Page==Screen::Exhibit && (Key(EKeys::One) || Key(EKeys::Two) || Key(EKeys::Three) || Key(EKeys::Four) || Key(EKeys::Five) || Key(EKeys::Six)))
        CloseExhibit();
    if(Key(EKeys::One)) { Page=Screen::Desk; PanelClosed=false; }
    if(Key(EKeys::Two)) { Page=Screen::Plan; PanelClosed=false; }
    if(Key(EKeys::Three)) Page=Screen::Image;
    if(Key(EKeys::Four)) Page=Screen::Report;
    if(Key(EKeys::Five)) Page=Screen::Log;
    if(Key(EKeys::Six)) OpenLogTab(6);
    if(Key(EKeys::BackSpace) && ShowAlert()) Game.dismissCue();
    if(Page==Screen::Feed && !FeedShortcuts())
    {
        if(Key(EKeys::H)) Clean=!Clean;
        if(Key(EKeys::V)) ChangeSight(false);
        if(Key(EKeys::R)) ChangeSight(true);
        if(Key(EKeys::M)) { Game.cycleMode(Asset); Notify(); }
        if(Key(EKeys::L)) ToggleTracking();
        if(Key(EKeys::T)) ToggleTraffic();
        auto Held=[this](FKey K) { return int(PlayerOwner->IsInputKeyDown(K)); };
        const int DX=Held(EKeys::Right)-Held(EKeys::Left), DY=Held(EKeys::Up)-Held(EKeys::Down);
        const auto PictureNow=Game.camera(Asset);
        if(DX||DY) {
            FollowingTraffic=false;
            Locked=false;
            if(PictureNow.site>=0) { Pan+=DX*Delta*.53f*LookFOV; Tilt+=DY*Delta*.53f*LookFOV; }
            else { Pan+=DX*Delta*32/Zoom; const float Pitch=PictureNow.pitch; Tilt=FMath::Clamp(Tilt+DY*Delta*26/Zoom,-89.f-Pitch,36.f-Pitch); }
        }
        const int Wheel=Key(EKeys::MouseScrollUp)-Key(EKeys::MouseScrollDown);
        if(Wheel || Held(EKeys::Equals) || Held(EKeys::Hyphen)) FollowingTraffic=false;
        Zoom=FMath::Clamp(Zoom*FMath::Pow(1.25f,float(Wheel))*(1+Delta*(Held(EKeys::Equals)-Held(EKeys::Hyphen))),PictureNow.site>=0?.025f:.75f,PictureNow.site>=0?128.f:16.f);
        if(Key(EKeys::C)) {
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
        const double Target=Game.now+Rates[Rate]*Delta;
        Game.autoCue(Target);
        Advance(Target);
    }
    if(int(Game.now/60)!=LastSave) SaveGame();
}

#include "Airfields.inl"
#include "MenuCheck.inl"
#include "TrafficCheck.inl"
#include "BlueCheck.inl"
#include "RadioCheck.inl"
#include "MapCheck.inl"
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
    if(!InputReady && PlayerOwner->PlayerInput)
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
    if(Starting) { Starting=false; BeginWatch(Resuming); }
    else TickInput(Delta);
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
    const bool AlertClick=!BoardActive && !FeedMenu.Open() && ShowAlert() && Click && Inside(24,H-247,660,145);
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
        if(Shown==Screen::Log) DrawLog();
        else DrawImages(Shown==Screen::Report);
        Timeline();
    }
    if(Page!=Screen::Image && DrawingRule) { DrawingRule=false; NMarks=0; }
    if(Page!=Screen::Feed) ReceiptID.Reset();
    else if(!FeedMenu.Open() && !ReceiptID.IsEmpty()) DrawCaptureReceipt();
    UpdateRadio();
    UpdateFieldSound();
    if(Pending>=0 && ShutterWait>0 && --ShutterWait==0) FScreenshotRequest::RequestScreenshot(false);
    if(!FullMap && !BoardActive && !FeedMenu.Open() && ShowAlert()) { Click=AlertClick; DrawAlert(); }
    if(Starting) {
        Fill(0,0,W,H,Ink(0x06101a,.95));
        Label(Resuming?TEXT("Replaying the watch"):TEXT("Preparing the exercise"),W/2,H/2-52,32,Paper,1,1);
        Label(Resuming?TEXT("Restoring decisions and imagery"):TEXT("Computing the satellite tracks and briefing"),W/2,H/2+13,18,Teal,0,1);
    }
    if(!FullMap && Pending<0 && Elapsed<NotifyUntil && !(Page==Screen::Feed && Clean))
    {
        Fill(W/2-335,H-134,670,42,Ink(0x0d1b28,.97));
        Fill(W/2-335,H-134,3,42,Teal);
        Label(Notice,W/2,H-123,16,Paper,1,1,632);
    }
}
