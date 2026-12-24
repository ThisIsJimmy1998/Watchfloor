#include "CoralHUD.h"
#include "Palette.h"
#include "UnrealClient.h"
#include "Camera/CameraActor.h"
#include "Camera/CameraComponent.h"
#include "CanvasItem.h"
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
    IFileManager::Get().MakeDirectory(*Store,true);
    CanLoad=FPaths::FileExists(Store/TEXT("Current.txt"));
    Receiver=UGameViewportClient::OnScreenshotCaptured().AddUObject(this,&ACoralHUD::OnFrame);
}

void ACoralHUD::EndPlay(const EEndPlayReason::Type Why)
{
    SaveGame();
    UGameViewportClient::OnScreenshotCaptured().Remove(Receiver);
    Landscape.Clear();
    Super::EndPlay(Why);
}

void ACoralHUD::Fill(float X,float Y,float Width,float Height,FLinearColor Color)
{
    DrawRect(Color,X*S,Y*S,Width*S,Height*S);
}
void ACoralHUD::Stroke(float X,float Y,float X2,float Y2,FLinearColor Color,float Thickness)
{
    DrawLine(X*S,Y*S,X2*S,Y2*S,Color,FMath::Max(1.f,Thickness*S));
}
void ACoralHUD::Label(const FString& String,float X,float Y,float Size,FLinearColor Color,int Face,int Align,float Cap)
{
    auto Typeface=[](const TCHAR* File)
    {
        return MakeShared<FCompositeFont>(FName(TEXT("Regular")), FPaths::EngineContentDir()/TEXT("Slate/Fonts")/File,
            EFontHinting::Default,EFontLoadingPolicy::LazyLoad);
    };
    static const TSharedPtr<const FCompositeFont> Faces[]={Typeface(TEXT("Roboto-Regular.ttf")),
        Typeface(TEXT("Roboto-Bold.ttf")),Typeface(TEXT("DroidSansMono.ttf")),Typeface(TEXT("Roboto-Black.ttf")),
        Typeface(TEXT("Roboto-Light.ttf"))};
    FSlateFontInfo Info(Faces[Face],FMath::Max(7.f,.75f*Size*S));
    FCanvasTextItem Type({FMath::RoundToDouble(X*S),FMath::RoundToDouble(Y*S)},FText::FromString(String),Info,Color);
    Type.Font=GEngine->GetMediumFont();
    if(Align!=0 || Cap>0)
    {
        double Width=FSlateApplication::Get().GetRenderer()->GetFontMeasureService()->Measure(String,Info).X;
        if(Cap>0 && Width>Cap*S) { Type.Scale=FVector2D(Cap*S/Width); Width=Cap*S; }
        Type.Position.X-=FMath::RoundToDouble(Width*(Align==1?.5:Align==2?1.:0.));
    }
    Canvas->DrawItem(Type);
}
void ACoralHUD::Ring(float X,float Y,float Radius,FLinearColor Tint,float Thickness)
{
    for(int I=0;I<48;++I)
    {
        double A=I*UE_PI/24., B=(I+1)*UE_PI/24.;
        Stroke(X+Radius*cos(A),Y+Radius*sin(A),X+Radius*cos(B),Y+Radius*sin(B),Tint,Thickness);
    }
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
    if(Variant!=3 || Hover)
        Fill(X,Y,Width,Height,Variant==1 ? (Hover?Paper:Teal) : Hover ? Ink(0x325267) : Variant==2 ? Ink(0x15403f) : Raised);
    if(Variant==2) Fill(X,Y+Height-2,Width,2,Teal);
    Label(Title,X+Width/2,Y+Height/2-Size*.60f,Size,Variant==1?Navy:Variant==2?Teal:Paper,1,1,Width-12);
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
    if(Game.now>=wf::Day && Page!=Screen::End) { Page=Screen::End; Rate=0; SaveGame(); }
}
void ACoralHUD::TickInput(float Delta)
{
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
    if(Preview) { RunPreview(); return; }
    if(Page==Screen::Brief)
    {
        if(Key(EKeys::Enter)) Start(CanLoad);
        return;
    }
    if(Key(EKeys::Escape))
    {
        if(Page==Screen::Menu) Page=ReturnTo;
        else if(Page==Screen::Feed && Clean) Clean=false;
        else if(Page==Screen::Feed) Page=Screen::Plan;
        else { ReturnTo=Page; Page=Screen::Menu; SaveGame(); }
    }
    if(Page==Screen::Menu || Page==Screen::End) return;
    if(Key(EKeys::SpaceBar)) { if(Rate) { ResumeRate=Rate; Rate=0; } else Rate=ResumeRate; }
    if(Key(EKeys::N)) { Advance(Game.nextEvent()); if(Page==Screen::End) return; Rate=1; }
    if(Key(EKeys::One)) Page=Screen::Desk;
    if(Key(EKeys::Two)) Page=Screen::Plan;
    if(Key(EKeys::Three)) Page=Screen::Image;
    if(Key(EKeys::Four)) Page=Screen::Report;
    if(Page==Screen::Feed)
    {
        if(Key(EKeys::H)) Clean=!Clean;
        if(Key(EKeys::R)) ResetLens();
        if(Key(EKeys::M)) { Game.cycleMode(Asset); Notify(); }
        if(Key(EKeys::L)) { Locked=!Locked; Pan=Tilt=0; }
        auto Held=[this](FKey K) { return int(PlayerOwner->IsInputKeyDown(K)); };
        const int DX=Held(EKeys::Right)-Held(EKeys::Left), DY=Held(EKeys::Up)-Held(EKeys::Down);
        if(DX||DY) { Locked=false; Pan+=DX*Delta*32/Zoom; const float Pitch=Game.camera(Asset).pitch; Tilt=FMath::Clamp(Tilt+DY*Delta*26/Zoom,-89.f-Pitch,36.f-Pitch); }
        const int Wheel=Key(EKeys::MouseScrollUp)-Key(EKeys::MouseScrollDown);
        Zoom=FMath::Clamp(Zoom*FMath::Pow(1.25f,float(Wheel))*(1+Delta*(Held(EKeys::Equals)-Held(EKeys::Hyphen))),Game.camera(Asset).site>=0?.4f:.75f,16.f);
        if(Key(EKeys::C)) Capture();
    }
    if(Pending<0 && Rate>0 && Page!=Screen::End)
    {
        const double Target=Game.now+Rates[Rate]*Delta;
        const double Next=Rate>2 ? Game.nextEvent() : wf::Day;
        if(Next<=Target && Rate>2 && Next>Game.now)
        {
            Advance(Next); Rate=1;
            if(!Game.log.empty()) Say(Utf(Game.log.back().text));
        }
        else Advance(Target);
    }
    if(int(Game.now/60)!=LastSave) SaveGame();
}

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
    TickInput(Delta);
    if(Page!=Screen::Feed && Scene>=0) { Landscape.Clear(); Scene=-1; FrameAge=0; }
    if(Page!=Screen::Feed) Fill(0,0,W,H,Navy);
    if(Page==Screen::Brief) { DrawBrief(); }
    else if(Page==Screen::Menu) DrawMenu();
    else if(Page==Screen::End) DrawEnd();
    else if(Page==Screen::Feed) DrawSensor();
    else
    {
        const auto Shown=Page;
        Header();
        if(Shown==Screen::Desk || Shown==Screen::Plan) DrawDesk(Shown==Screen::Plan);
        else DrawImages(Shown==Screen::Report);
        Timeline();
    }
    if(Pending<0 && Elapsed<NotifyUntil && !(Page==Screen::Feed && Clean))
    {
        Fill(W/2-335,H-134,670,42,Ink(0x0d1b28,.97));
        Fill(W/2-335,H-134,3,42,Teal);
        Label(Notice,W/2,H-123,16,Paper,1,1,632);
    }
}
