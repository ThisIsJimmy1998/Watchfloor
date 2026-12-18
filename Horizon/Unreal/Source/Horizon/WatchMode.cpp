#include "WatchMode.h"

#include "CanvasItem.h"
#include "Camera/PlayerCameraManager.h"
#include "Engine/Canvas.h"
#include "Engine/Engine.h"
#include "Engine/GameViewportClient.h"
#include "Engine/Texture2D.h"
#include "Fonts/CompositeFont.h"
#include "GameFramework/PlayerController.h"
#include "ImageUtils.h"
#include "InputCoreTypes.h"
#include "Misc/CommandLine.h"
#include "Misc/FileHelper.h"
#include "Misc/Paths.h"
#include "UnrealClient.h"
#include "OperationsChart.h"
#include "Simulation/WatchSlot.h"
#include "Simulation/Debrief.h"
#include "Simulation/Flightline.h"
#include "Components/AudioComponent.h"
#include "Kismet/GameplayStatics.h"
#include "Sound/SoundWaveProcedural.h"

namespace WatchStyle
{
FLinearColor Ink(const char* Hex, float A=1.f)
{
    FLinearColor C=FLinearColor::FromSRGBColor(FColor::FromHex(UTF8_TO_TCHAR(Hex))); C.A=A; return C;
}
const auto White=Ink("F5F9F7"), Mint=Ink("93E8CE"), Sub=Ink("ADC1CA"), Muted=Ink("7995A5");
const auto Gold=Ink("FFBC6C"), Black=Ink("06131C"), Card=Ink("102432"), Edge=Ink("2B4350");
const int Rates[]={1,10,50,100,1000};
const TCHAR* Titles[]={TEXT("Flight line"),TEXT("Radar complex"),TEXT("Inner harbor"), TEXT("Pier activity"), TEXT("Destroyers"), TEXT("Frigates")};
const TCHAR* BandName[]={TEXT("EO"),TEXT("IR"),TEXT("SAR"),TEXT("Radar")};
const TCHAR* PhaseName[]={TEXT("Ready"),TEXT("En route"),TEXT("On station"),TEXT("Returning"),TEXT("Maintenance")};
const TCHAR* Grades[]={TEXT("Obscured"),TEXT("Limited"),TEXT("Clear")};
FString Num(int I){ return FString::FromInt(I); }
FString Time(int T, bool Full=false)
{
    return Full ? FString::Printf(TEXT("%02d:%02d:%02d"), T/3600, T/60%60,T%60) :
                  FString::Printf(TEXT("%02d:%02dZ"), T/3600, T/60%60);
}
FString Pir(int I){ return TEXT("PIR 0")+Num(I+1); }
FString Reading(int N){ return N==-2 ? TEXT("Indeterminate") : N==-1 ? TEXT("Pending") : Num(N); }

TSharedPtr<const FCompositeFont> Face(int Index)
{
    static const auto Create=[](const TCHAR* Name){
        return MakeShared<FCompositeFont>(FName("Regular"),FPaths::EngineContentDir()/TEXT("Slate/Fonts")/Name,
                                         EFontHinting::Default,EFontLoadingPolicy::LazyLoad);
    };
    static const TSharedPtr<const FCompositeFont> Fonts[]={
        Create(TEXT("Roboto-Regular.ttf")), Create(TEXT("Roboto-Bold.ttf")),
        Create(TEXT("DroidSansMono.ttf")), Create(TEXT("Roboto-Black.ttf")), Create(TEXT("Roboto-Light.ttf"))};
    return Fonts[Index];
}
}
using namespace WatchStyle;

AWatchMode::AWatchMode()
{
    DefaultPawnClass=nullptr;
    HUDClass=AWatchHUD::StaticClass();
}

void AWatchHUD::BeginPlay()
{
    Super::BeginPlay();
    PlayerOwner->bShowMouseCursor=true;
    PlayerOwner->SetInputMode(FInputModeGameAndUI().SetHideCursorDuringCapture(false).SetLockMouseToViewportBehavior(EMouseLockMode::DoNotLock));
    Review=FParse::Param(FCommandLine::Get(),TEXT("WatchCheck"));
    Directory=FPaths::ProjectSavedDir() / (Review ? TEXT("WatchCheck") : TEXT("Watch"));
    IFileManager::Get().MakeDirectory(*Directory,true);
    HasSave=!Review && FPaths::FileExists(Directory/TEXT("Coral.log"));
    Scene.Create(GetWorld(),PlayerOwner);
    Scene.SetPopulation(Run.At(0).Scene(),Run.At(1).Berths());
    Scene.Frame(false,0,0,2,Pan,1,90,65,0,false);
    ReviewAt=6.f;
}

void AWatchHUD::EndPlay(const EEndPlayReason::Type Reason)
{
    UGameViewportClient::OnScreenshotCaptured().RemoveAll(this);
    if(Speaker) Speaker->Stop();
    Persist();
    Super::EndPlay(Reason);
}

void AWatchHUD::Start(bool Resume, const FString& Slot, bool Restart)
{
    if (!Scene.Ready){Notice(TEXT("Missing scene assets. Rebuild the mesh library."));return;}
    if(Resume)
    {
        FString Log;
        const FString File=Slot.IsEmpty() ? TEXT("Coral.log") : Slot;
        if(!FFileHelper::LoadFileToString(Log,*(Directory/File)) ||
            !Reef::WatchSlot::Decode(TCHAR_TO_UTF8(*Log),Run,FrameIds))
        { Notice(TEXT("This save could not be read.")); return; }
    }
    else
    {
        const auto Seed=Restart ? Run.At(0).Seed() : Review ? 42u : uint32(FDateTime::UtcNow().GetTicks());
        Run=Reef::Theatre(Seed); FrameIds={};
    }
    Remainder=0; Confirm=0; Naming=false; AltId=0; Alternate=nullptr;
    Scene.SetPopulation(Run.At(0).Scene(),Run.At(1).Berths());
    PickSector(0);
    Speed=0; LastSave=Game().View().now;
    Started=true; Screen=Game().View().now==Reef::Watch::Day ? Page::Result : Page::Map;
    Persist();
}

void AWatchHUD::PickSector(int To)
{
    Sector=To; Target=0;
    for(const auto& R:Game().View().pirs) if(Game().View().now>=R.opens && Game().View().now<=R.deadline){ Target=int(R.target); break; }
    ImageId=0; Image=nullptr;
    if (!Game().View().shots.empty()) SelectImage(int(Game().View().shots.size()));
}

bool AWatchHUD::SaveSlot(const FString& Path)
{
    if(!Started || Pending) return false;
    const FString Temp=Path+TEXT(".new");
    const std::string Data=Reef::WatchSlot::Encode(Run,FrameIds);
    if(!Data.empty() && FFileHelper::SaveStringToFile(UTF8_TO_TCHAR(Data.c_str()),*Temp,FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM)
        && IFileManager::Get().Move(*Path,*Temp,true)) return true;
    Notice(TEXT("Save failed. Check available disk space."));
    return false;
}

void AWatchHUD::Persist()
{
    if(SaveSlot(Directory/TEXT("Coral.log")))
    { HasSave=true; LastSave=Game().View().now; }
}

FString AWatchHUD::ShotFile(int Id) const
{
    return Directory / (FString(UTF8_TO_TCHAR(FrameIds[Sector][Id-1].c_str()))+TEXT(".png"));
}

void AWatchHUD::RefreshSlots()
{
    Slots.Reset();
    IFileManager::Get().FindFiles(Slots,*(Directory/TEXT("*.wfs")),true,false);
    Slots.Sort([](const FString& A,const FString& B){ return A>B; });
    FirstSlot=0;
}

FString AWatchHUD::Snapshot()
{
    if(!Started || Pending) return {};
    const FString Label=SlotName.TrimStartAndEnd();
    const FString File=FDateTime::Now().ToString(TEXT("%Y-%m-%d %H%M%S"))+TEXT("   ")+
        Time(Game().View().now).Replace(TEXT(":"),TEXT(""))+TEXT("   ")+
        (Label.IsEmpty() ? FString(TEXT("CORAL SENTRY")) : Label)+TEXT("-")+FGuid::NewGuid().ToString(EGuidFormats::Digits).Left(8)+TEXT(".wfs");
    if(!SaveSlot(Directory/File)) return {};
    Notice(TEXT("Snapshot saved.")); SlotName.Empty(); Naming=false; RefreshSlots();
    return File;
}

void AWatchHUD::OpenMenu(int Action)
{
    PreviousPage=Screen; Confirm=Action;
    Screen=Page::Menu; Speed=0; Naming=false; SlotName.Empty();
    Persist(); RefreshSlots();
}

void AWatchHUD::Menu()
{
    Box(0,0,W,H,Ink("06131C",.93f));
    Text(TEXT("WATCHFLOOR     /     OPERATION CORAL SENTRY"),72,58,16,Mint,2);
    Text(Started ? TEXT("Watch paused") : TEXT("Game menu"),70,129,57,White,3);
    if(Started) Text(Time(Game().View().now,true)+TEXT(" Z"),W-300,143,31,Mint,2);
    if(Confirm)
    {
        Text(Confirm==2 ? TEXT("Restart with the same conditions?") : TEXT("Start a new watch?"),72,288,32,White,1);
        Text(TEXT("This replaces the autosave. Your named snapshots stay available."),73,350,19,Sub);
        if(Button(TEXT("Cancel"),72,424,172,50)) Confirm=0;
        if(Button(TEXT("Continue   >"),263,424,184,50,1)) Start(false,FString(),Confirm==2);
        return;
    }
    if(Button(Started ? TEXT("Return to watch") : TEXT("Back to briefing"),72,250,405,52,1))
    {Screen=PreviousPage;return;}
    if(Started)
    {
        if(Button(Naming ? SlotName+TEXT("_") : TEXT("Name a snapshot"),72,329,405,48,Naming ? 2 : 0))
            Naming=true;
        if(Button(TEXT("Save snapshot"),72,389,405,47)) Snapshot();
        Text(TEXT("A-Z and 0-9    /    Enter to save"),74,449,15,Sub,2);
        if(Button(TEXT("Restart this watch"),72,516,405,46)) Confirm=2;
    }
    if(Button(TEXT("New watch"),72,574,405,46)) Confirm=1;
    if(Button(TEXT("Exit game"),72,632,405,46)) {Persist();PlayerOwner->ConsoleCommand(TEXT("quit"));}
    const float X=560, Width=W-X-76;
    Text(TEXT("SAVED WATCHES"),X,244,15,Mint,2);
    if(HasSave && Button(TEXT("Load autosave    /    The watch you left"),X,283,Width,48)) {Start(true); return;}
    for(int I=0;I<6 && I+FirstSlot<Slots.Num();++I)
    {
        const auto& File=Slots[I+FirstSlot];
        if(Button(File.LeftChop(13),X,345+I*55,Width,45)) {Start(true,File);return;}
    }
    if(!Slots.Num()) Text(TEXT("No named snapshots yet."),X,370,18,Sub);
    if(FirstSlot>0 && Button(TEXT("<  Newer"),X,687,150,41)) FirstSlot-=6;
    if(FirstSlot+6<Slots.Num() && Button(TEXT("Older  >"),X+Width-150,687,150,41)) FirstSlot+=6;
    Text(TEXT("Esc   /   Return     ·     Cmd + S   /   Quick save     ·     Restored watches resume at 1x"),74,H-75,16,Sub);
}

void AWatchHUD::Export()
{
    const std::string Report=Reef::Debrief(Run);
    const FString Name=FString::Printf(TEXT("Outbrief-%08x-"),Run.At(0).Seed())+FDateTime::Now().ToString(TEXT("%Y%m%d-%H%M%S"))+TEXT(".html");
    const FString File=FPaths::ConvertRelativePathToFull(Directory / Name);
    const bool Ok=!Report.empty() && FFileHelper::SaveStringToFile(UTF8_TO_TCHAR(Report.c_str()),*File,FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM);
    if(Review) {ReviewOK &= Ok;return;}
    Notice(Ok ? TEXT("Saved ")+Name : FString(TEXT("Could not write the outbrief.")));
    if(Ok) FPlatformProcess::LaunchFileInDefaultExternalApplication(*File);
}

void AWatchHUD::SelectImage(int Id)
{
    if(Id<1 || Id>int(Game().View().shots.size())) return;
    AltId=0; Alternate=nullptr; Marks=0; Measuring=false; Dragging=false;
    Magnification=1; CentreUV=FVector2D(.5,.5); MeasuredMetres=0;
    TArray<uint8> ViewData;
    Calibrated=FFileHelper::LoadFileToArray(ViewData,*(ShotFile(Id)+TEXT(".view"))) && ViewData.Num()==sizeof(Sight);
    if(Calibrated)
    {
        FMemory::Memcpy(Sight,ViewData.GetData(),sizeof(Sight));
        for(const auto& V:Sight) Calibrated &= !V.ContainsNaN();
    }
    ImageId=Id;
    const auto& S=Game().View().shots[Id-1];
    Image=FImageUtils::ImportFileAsTexture2D(ShotFile(Id));
    Count=S.count==-1 ? 0 : S.count; Unsure=S.uncertain;
    Certainty=S.quality<1 ? 0 : S.quality==1 || Unsure ? 1 : 2;
}

void AWatchHUD::Cue()
{
    Zoom=1; Pan=FVector2D::ZeroVector;
    if(Screen==Page::Airfield) {Bearing=-125;Elevation=14; return;}
    Bearing=Screen==Page::Hangar ? -125 : Sector ? 0 : -90;
    Elevation=Screen==Page::Hangar ? 18 : Band>=2 ? 86 : 62;
}

void AWatchHUD::EnterSensor(int Mode)
{
    if(!Game().Available(Reef::Sensor(Mode))) { Notice(TEXT("No access. Advance to the next pass or arrival."));return; }
    Speed=0; Band=Mode; Screen=Page::Sensor; Cue();
}

void AWatchHUD::Capture()
{
    if (Pending || Screen!=Page::Sensor || !Scene.Ready) return;
    // Freeze the watch while Unreal returns the clean pixels. Commit the exposure
    // only after its PNG exists so a failed readback cannot create evidence.
    const auto& S=Game().View(); const auto& R=S.pirs[Target];
    if (S.now<R.opens || S.now>R.deadline || !Game().Available(Reef::Sensor(Band)))
    { Notice(TEXT("Requirement closed or collector out of range."));return; }
    Pending=int(S.shots.size())+1;
    Readback=false;
}

void AWatchHUD::Received(int32 Width,int32 Height,const TArray<FColor>& Pixels)
{
    UGameViewportClient::OnScreenshotCaptured().RemoveAll(this);
    int Id=Pending; Pending=0;
    TArray64<uint8> PNG;
    if(Width>0 && Height>0 && Pixels.Num()==Width*Height)
    {
        FImageUtils::PNGCompressImageArray(Width,Height,Pixels,PNG);
    }
    const FString Key=FGuid::NewGuid().ToString(EGuidFormats::Digits);
    FrameIds[Sector].emplace_back(TCHAR_TO_UTF8(*Key));
    if(!PNG.Num() || !FFileHelper::SaveArrayToFile(PNG,*ShotFile(Id)))
    { FrameIds[Sector].pop_back(); Notice(TEXT("Exposure failed. Check the save folder.")); return; }
    // Require the survey area, including empty parking positions. A zoomed
    // detail frame remains useful to the player but cannot prove a total.
    const FVector Edges[][2]={
        {{-651,-48,6},{-439,-48,6}}, {{1356,-122,25},{1544,-122,25}},
        {{465,-125,12},{1195,-125,12}}};
    bool Covers=true;
    const FVector Quay[]={FVector(15858,340,6),FVector(15858,-196,6)};
    for (int I=0;I<2;++I)
    {
        FVector2D Pixel;
        Covers &= PlayerOwner->ProjectWorldLocationToScreen((Sector ? Quay[I] : Edges[Target][I])*100.,Pixel)
            && Pixel.X>=0 && Pixel.X<Width && Pixel.Y>=0 && Pixel.Y<Height;
    }
    Id=Game().Capture(Reef::Target(Target),Reef::Sensor(Band),Covers);
    if(!Id) {FrameIds[Sector].pop_back();return;}
    if(Review && !Sector && Id==2)
    {
        for(int I=0;I<2;++I)
        {
            ReviewOK &= PlayerOwner->ProjectWorldLocationToScreen(FVector(-640+I*38,-48,4)*100.,CheckPins[I]);
            CheckPins[I]/=FVector2D(Width,Height);
        }
    }
    SaveView(Id,Width,Height);
    SelectImage(Id); Persist();
    Notice(Covers ? TEXT("Frame ")+Num(Id)+TEXT(" saved to Imagery") : FString(TEXT("Partial view saved. Reset for a complete count.")));
    UE_LOG(LogTemp,Display,TEXT("WATCHFLOOR exposure %d, %dx%d"),Id,Width,Height);
}

void AWatchHUD::Next()
{
    Run.Advance(Run.NextEvent()-Game().View().now); Speed=0; Remainder=0; Persist();
}

void AWatchHUD::Text(const FString& S,float X,float Y,float Points,FLinearColor Color,int Font)
{
    FSlateFontInfo Info(Face(Font),FMath::Max(7.f,Points*Scale*.75f));
    FCanvasTextItem Item(FVector2D(FMath::RoundToFloat(X*Scale),FMath::RoundToFloat(Y*Scale)),FText::FromString(S),Info,Color);
    Item.Font=GEngine->GetMediumFont();
    Canvas->DrawItem(Item);
}

void AWatchHUD::Box(float X,float Y,float Width,float Height,FLinearColor Color)
{ DrawRect(Color,X*Scale,Y*Scale,Width*Scale,Height*Scale); }

void AWatchHUD::Line(float X,float Y,float X2,float Y2,FLinearColor Color,float Thickness)
{ DrawLine(X*Scale,Y*Scale,X2*Scale,Y2*Scale,Color,FMath::Max(1.f,Scale*Thickness)); }

bool AWatchHUD::Button(const FString& Label,float X,float Y,float Width,float Height,int Style)
{
    const bool Over=MX>=X && MX<X+Width && MY>=Y && MY<Y+Height;
    if(Style!=3 || Over) Box(X,Y,Width,Height,Style==1 ? (Over ? White : Mint) :
        Over ? Ink("315366") : Style==2 ? Ink("20483F") : Ink("182F3E",.97f));
    if(Style==2) Box(X,Y+Height-2,Width,2,Mint);
    const int Pt=Height>=40 ? 16 : 14;
    const int Font=Style==3 ? 0 : 1;
    FSlateFontInfo Info(Face(Font),FMath::Max(7.f,Pt*Scale*.75f));
    FCanvasTextItem Item(FVector2D::ZeroVector,FText::FromString(Label),Info,Style==1 ? Black : Style==2 ? Mint : White);
    Item.bCentreX=Item.bCentreY=true; Item.Position=FVector2D((X+Width*.5f)*Scale,(Y+Height*.5f)*Scale);
    Item.Font=GEngine->GetMediumFont();
    Canvas->DrawItem(Item);
    if(Over && Click) { Click=false; return true; }
    return false;
}

void AWatchHUD::Notice(FString S) { Toast=MoveTemp(S); ToastUntil=Elapsed+3.5f; }

void AWatchHUD::Brief()
{
    // A matte behind the transcript leaves the live aircraft portrait in view.
    for(int I=0;I<92;++I) Box(FMath::RoundToFloat(I*W*Scale/92.f)/Scale,0,(FMath::RoundToFloat((I+1)*W*Scale/92.f)-FMath::RoundToFloat(I*W*Scale/92.f))/Scale,H,Ink("04121C",.93f*FMath::Clamp(1.36f-I/43.f,0.f,1.f)));
    for(int I=0;I<36;++I) Box(0,H-(I+1)*8,W,8,Ink("04121C",.94f-I*.026f));
    Text(TEXT("WATCHFLOOR"),60,46,23,White,3);
    Text(TEXT("/   OPERATIONS"),225,51,13,Mint,2);
    if(Button(Started ? TEXT("Back to watch") : TEXT("Skip briefing  >"),W-222,42,164,40)) { if(Started) Screen=Page::Map; else Start(HasSave); }
    const float Y=H*.31f;
    Text(TEXT("SOUTH CHINA SEA     /     24 HOUR WATCH"),62,Y-58,15,Mint,2);
    Text(TEXT("Operation"),57,Y-10,61,White,4);
    Text(TEXT("Coral Sentry"),55,Y+52,76,White,3);
    const TCHAR* Roles[]={TEXT("J2    /    MISSION"),TEXT("COLLECTION MANAGER    /    ACCESS"),TEXT("METOC    /    CONDITIONS")};
    const TCHAR* Lines[]={
        TEXT("Monitor the airfield at Fiery Cross Reef and the\nnaval piers at Yulin. Six requirements will open.\nDeliver each assessment before its deadline."),
        TEXT("Choose from seven aircraft for the two sites.\nThe first radar pass opens at 00:10Z. Switch sites\nto compare access and check incoming requests."),
        TEXT("Clouds can limit the view. Switch to infrared after\ndark or use radar during a pass. Save a frame,\ninterpret it and report your level of confidence.")};
    Text(Roles[Chapter],62,Y+173,14,Gold,2);
    Text(Lines[Chapter],62,Y+208,19,White);
    float B=H-136;
    for(int I=0;I<3;++I) if(Button(Num(I+1),62+I*52,B,44,46,I==Chapter ? 2 : 0)) Chapter=I;
    if(Button(Chapter==2 ? (Started ? TEXT("Back to watch") : HasSave ? TEXT("New watch") : TEXT("Start watch   >")) : TEXT("Continue   >"),230,B,180,46,1))
    { if(Chapter<2) ++Chapter; else if(Started) Screen=Page::Map; else if(HasSave) OpenMenu(1); else Start(false); }
    if(Button(TEXT("Menu"),W-332,42,96,40)) OpenMenu();
    if(HasSave && !Started && Button(TEXT("Resume watch"),430,B,166,46)) Start(true);
    Text(TEXT("FIERY CROSS REEF    /    YULIN"),62,H-52,13,Sub,2);
    Text(TEXT("MQ-9A    /    REAPER"),W-280,H-52,14,White,2);
}

void AWatchHUD::Header()
{
    Box(0,0,W,79,Black); Line(0,78,W,78,Edge);
    Text(TEXT("WATCHFLOOR"),34,16,23,White,3);
    Text(TEXT("OPERATION CORAL SENTRY"),35,47,11,Mint,2);
    if(Button(TEXT("Watch"),272,20,104,38,Screen==Page::Map ? 2 : 3)) Screen=Page::Map;
    if(Button(TEXT("Hangar"),382,20,111,38,3)) { Screen=Page::Hangar; Cue(); }
    if(Button(TEXT("Briefing"),498,20,107,38,3)) { Persist(); Chapter=0; Screen=Page::Brief; }
    if(Button(TEXT("Basa airfield"),617,20,148,38,3))
    { Screen=Page::Airfield; Speed=0; Viewpoint=0; Cue(); }
    Text(Game().Cloudy() ? TEXT("CLOUD COVER") : TEXT("CLEAR SKY"),W-437,30,14,Sub,2);
    Text(Time(Game().View().now,true)+TEXT(" Z"),W-261,20,28,White,2);
    if(Button(TEXT("Menu"),W-102,21,80,35,3)) OpenMenu();
}

void AWatchHUD::Map()
{
    const auto& S=Game().View();
    const float X=W-458, Y=114;
    Text(TEXT("South China Sea"),34,104,34,White,1);
    Text(Sector ? TEXT("HAINAN    /    YULIN") : TEXT("SPRATLY ISLANDS    /    FIERY CROSS"),36,153,13,Mint,2);
    for(int I=0;I<2;++I)
    {
        const auto& Desk=Run.At(I);
        const FString Label=FString(I==0 ? TEXT("Fiery Cross") : TEXT("Yulin")) +
            (Desk.Available(Reef::Sensor::SAR) ? TEXT("    /   SAR") :
            Desk.View().phase==Reef::Phase::Station ? TEXT("    /   LIVE") : TEXT(""));
        if(Button(Label,X-393+I*185,114,179,44,Sector==I ? 2 : 0) && I!=Sector) { PickSector(I);return; }
    }
    DrawOperationsChart(*this,Canvas,34*Scale,192*Scale,(X-62)*Scale,(H-353)*Scale,Game());
    Box(X,Y-13,428,H-260,Card);
    Text(TEXT("Collection desk"),X+24,Y+6,25,White,1);
    Text(TEXT("01   REQUIREMENTS"),X+24,Y+58,14,Mint,2);
    for(int I=0;I<3;++I)
    {
        const auto& R=S.pirs[I];
        const float Top=Y+87+I*48;
        if(S.now<R.opens)
        {
            Text(Pir(I+Sector*3)+TEXT("     Opens at ")+Time(R.opens), X+26,Top+10,15,Muted,2);
            continue;
        }
        bool Filed=false;
        for(const auto& Report:S.reports) if(Report.target==R.target && Report.arrival<=R.deadline && Report.arrival<=S.now) Filed=true;
        const auto Status=Filed ? FString(TEXT("Delivered")) : S.now>R.deadline ? FString(TEXT("Closed")) : Time(R.deadline);
        if(Button(Pir(I+Sector*3)+TEXT("     ")+Titles[I+Sector*3]+TEXT("       ")+Status,X+22,Top,384,40,Target==I ? 2 : 0))
            Target=I;
    }
    const auto& R=S.pirs[Target];
    const TCHAR* Question[]={TEXT("How many J-20s are parked on the apron?"),TEXT("How many large radar domes are installed?"),TEXT("How many support vessels are moored?")};
    Text(Sector ? FString(UTF8_TO_TCHAR(R.question)) : FString(Question[Target]),X+24,Y+244,17,White,1);
    Text(TEXT("Deliver by ")+Time(R.deadline),X+24,Y+276,15,Gold);
    if(Run.Extensions() && !R.extended && S.now>=R.deadline-10800 && S.now<=R.deadline &&
       Button(FString(Target==2 ? (Sector ? TEXT("Extend 1h  (") : TEXT("Extend 2h  (")) : TEXT("Extend 4h  ("))+Num(Run.Extensions())+TEXT(" left)"),X+229,Y+268,176,32)) { Run.Extend(Sector,R.target); Persist(); }
    Line(X+24,Y+318,X+403,Y+318,Edge);
    Text(TEXT("02   TASKING & SENSORS"),X+24,Y+342,14,Mint,2);
    const int A=S.aircraft;
    Text(A<0 ? FString(TEXT("Aircraft fleet")) : FString(UTF8_TO_TCHAR(Reef::Fleet[A].name)),X+24,Y+375,18,White,1);
    Text(FString(PhaseName[int(S.phase)])+(S.phaseEnd ? TEXT("  /  ")+Time(S.phaseEnd) : TEXT("")),X+24,Y+406,14,Sub);
    if(S.phase==Reef::Phase::Ready && Button(TEXT("Task aircraft"),X+259,Y+374,146,44,1))
    { Speed=0; Screen=Page::Plan; }
    if(S.phase==Reef::Phase::Transit || S.phase==Reef::Phase::Station)
    {
        if(Button(TEXT("Recall"),X+316,Y+396,90,33)) { Game().Recall(); Persist(); }
        if(S.phase==Reef::Phase::Station && Button(TEXT("Open sensor"),X+176,Y+396,132,33,1))
            EnterSensor(Game().Quality(Reef::Sensor::EO) ? 0 : Game().Available(Reef::Sensor::IR) ? 1 : 3);
    }
    Text(TEXT("Radar satellite"),X+24,Y+460,19,White,1);
    bool Pass=Game().Available(Reef::Sensor::SAR);
    Text(Game().NextPass()>=86400 ? TEXT("No passes left") : (Pass ? TEXT("Closes ")+Time(Game().NextPass()+360) :
         TEXT("Pass ")+Time(Game().NextPass())+TEXT("  /  6 min")),X+24,Y+490,15,Sub);
    if(Pass && Button(TEXT("Open SAR"),X+262,Y+459,143,44,1)) EnterSensor(2);
    if(!Pass && Game().NextPass()<86400 && Button(TEXT("Next event"),X+262,Y+459,143,44)) Next();
    if(Button(TEXT("03   Imagery   /   ")+Num(int(S.shots.size())),X+22,H-213,186,45)) Screen=Page::Library;
    if(Button(TEXT("04   Reports   /   ")+Num(int(S.reports.size())),X+217,H-213,187,45)) Screen=Page::Report;
}

void AWatchHUD::Plan()
{
    const auto& S=Game().View();
    const auto& R=S.pirs[Target];
    Text(TEXT("Task aircraft"),36,105,34,White,1);
    Text(Pir(Target+Sector*3)+FString(Sector ? TEXT("   /   YULIN   /   ") : TEXT("   /   FIERY CROSS   /   "))+Titles[Target+Sector*3]+TEXT("   /   DELIVER BY ")+Time(R.deadline),38,160,15,Mint,2);
    if(Button(TEXT("<   Back to watch"),W-228,106,191,42)) Screen=Page::Map;
    const float Width=W-72;
    const auto Col=[&](float F){return 54+F*Width;};
    Text(TEXT("AIRCRAFT"),54,214,14,Sub,2);
    Text(TEXT("ORIGIN"),Col(.20f),214,14,Sub,2);
    Text(TEXT("SENSORS"),Col(.39f),214,14,Sub,2);
    Text(TEXT("ARRIVAL"),Col(.55f),214,14,Sub,2);
    Text(TEXT("ON SITE"),Col(.66f),214,14,Sub,2);
    Text(TEXT("SERVICE"),Col(.75f),214,14,Sub,2);
    for(int I=0;I<int(Reef::Fleet.size());++I)
    {
        const auto& A=Reef::Fleet[I];
        const float Top=242+I*64;
        const bool Ready=Run.CanTask(Sector,I);
        const auto Color=Ready ? White : Muted;
        Box(36,Top,Width,60,I%2 ? Ink("0D1F2C") : Card);
        Text(UTF8_TO_TCHAR(A.name),54,Top+18,18,Color,1);
        Text(UTF8_TO_TCHAR(A.base),Col(.20f),Top+20,16,Color);
        Text(FString(A.eo ? TEXT("EO  ") : TEXT(""))+(A.ir ? TEXT("IR  ") : TEXT(""))+(A.radar ? TEXT("Radar") : TEXT("")),Col(.39f),Top+20,16,Color);
        const int Arrival=S.now+A.transit;
        Text(Arrival>=86400 ? FString(TEXT("D2")) : Time(Arrival),Col(.55f),Top+20,16,Arrival>R.deadline ? Gold : Color,2);
        Text(Time(A.station).Left(5),Col(.66f),Top+20,16,Color,2);
        Text(Time(A.service).Left(5),Col(.75f),Top+20,16,Color,2);
        if(Ready)
        {
            if(Button(TEXT("Assign   >"),W-210,Top+10,152,40,1) && Run.Task(Sector,I))
            { Persist(); Notice(TEXT("Collector tasked. Arrival ")+Time(Game().View().phaseEnd)); Screen=Page::Map;return; }
        }
        else Text(TEXT("Unavailable"),W-187,Top+19,16,Muted,1);
    }
    Text(TEXT("One aircraft per site. All times are UTC. Amber arrivals leave no time to deliver this report."),38,715,16,Sub);
}

void AWatchHUD::Timeline()
{
    const auto& S=Game().View();
    const float Y=H-120;
    Box(0,Y,W,120,Ink("081922")); Line(0,Y,W,Y,Edge);
    Text(TEXT("WATCH CLOCK   /   UTC"),35,Y+15,12,Sub,2);
    Text(Time(S.now,true),34,Y+34,25,White,2);
    if(Button(TEXT("Next event   >"),259,Y+19,154,39,1)) Next();
    for(int I=0;I<5;++I)
    {
        if(Button(Num(Rates[I])+TEXT("x"),445+I*78,Y+19,70,39,I==Speed ? 2 : 3)) Speed=I;
    }
    Text(TEXT("NEXT    ")+Time(Run.NextEvent()),W-210,Y+30,15,Mint,2);
    const auto& Other=Run.At(1-Sector);
    if(Run.NextEvent()==Other.NextEvent(Run.Extensions()>0) && Run.NextEvent()!=Game().NextEvent(Run.Extensions()>0))
        Text(Sector ? TEXT("FIERY CROSS") : TEXT("YULIN"),W-352,Y+30,14,Gold,2);
    const float Span=W-70;
    Box(35,Y+79,Span,2,Edge);
    Box(35,Y+79,Span*S.now/86400.f,2,Mint);
    for(int I=0;I<=24;++I)
    {
        const float X=35+Span*I/24;
        Box(X,Y+76,1,I%3 ? 5 : 10,Muted);
        if(!(I%3)) Text(FString::Printf(TEXT("%02d"),I),X-6,Y+92,12,Sub,2);
    }
    for(const auto& R:S.pirs) if(S.now>=R.opens) Box(35+Span*R.deadline/86400.f,Y+68,2,14,Gold);
    Box(32+Span*S.now/86400.f,Y+74,6,11,White);
}

void AWatchHUD::TrafficAudio()
{
    if(Screen!=Page::Airfield || MutedAudio)
    {
        if(Speaker && Speaker->IsPlaying()) {Speaker->Stop(); EngineSound->ResetAudio();Volume=0;}
        return;
    }
    if(!EngineSound)
    {
        EngineSound=NewObject<USoundWaveProcedural>(this);
        EngineSound->SetSampleRate(24000);
        EngineSound->NumChannels=1;
        EngineSound->Duration=INDEFINITELY_LOOPING_DURATION;
        EngineSound->bLooping=false;
        Speaker=UGameplayStatics::CreateSound2D(this,EngineSound,1.f,1.f,0.f,nullptr,false,false);
    }
    if(!Speaker) return;
    const auto T=Reef::Departure(Game().View().now+double(Remainder));
    const float TargetVolume=T.visible ? FMath::Min(1.f,120.f/FMath::Max(12.f,Scene.SoundRange)) : 0.f;
    // A low-pass rumble and a variable-speed compressor tone are mixed at
    // 24 kHz. The volume envelope smooths changes between camera positions.
    int16 PCM[1024];
    const int Blocks=FMath::Clamp((8192-EngineSound->GetAvailableAudioByteCount())/2048,0,4);
    for(int Block=0;Block<Blocks;++Block)
    {
        for(int16& Sample:PCM)
        {
            const float V=Noise.FRand()*2.f-1.f;
            Volume+=.0007f*(TargetVolume-Volume);
            Low+=.035f*(V-Low);
            High+=.38f*(V-High);
            Spin+=2*UE_PI*(320.f+610.f*T.throttle)/24000.f;
            if(Spin>2*UE_PI) Spin-=2*UE_PI;
            const float Mix=Volume*(.18f+.82f*T.throttle)*(Low+.16f*High+.019f*FMath::Sin(Spin))+.018f*High;
            Sample=int16(FMath::Clamp(Mix*11500.f,-30000.f,30000.f));
        }
        EngineSound->QueueAudio(reinterpret_cast<const uint8*>(PCM),sizeof(PCM));
    }
    if(!Speaker->IsPlaying()) Speaker->Play();
}

void AWatchHUD::Airfield()
{
    const auto T=Reef::Departure(Game().View().now+double(Remainder));
    for(int I=0;I<24;++I)
    {
        Box(0,I*6,W,6,Ink("03121C",.91f-I*.038f));
        Box(0,H-(I+1)*8,W,8,Ink("03121C",.92f-I*.038f));
    }
    if(Button(TEXT("<  Watch"),32,28,124,42)) Screen=Page::Map;
    const TCHAR* Views[]={TEXT("Follow"),TEXT("Runway"),TEXT("Overview")};
    for(int I=0;I<3;++I)
        if(Button(Views[I],181+I*130,28,122,42,Viewpoint==I ? 2 : 0))
        {Viewpoint=I; Cue();}
    if(Button(MutedAudio ? TEXT("Unmute") : TEXT("Mute"),W-375,29,117,40)) MutedAudio=!MutedAudio;
    Text(Time(Game().View().now,true)+TEXT(" Z"),W-219,34,23,White,2);
    Text(TEXT("LUZON    /    FLIGHT LINE"),45,H-148,15,Mint,2);
    Text(TEXT("Basa Air Base"),42,H-118,38,White,1);
    const FString Phase=!T.visible ? TEXT("Runway clear") : T.z>4.5 ? TEXT("Climbing") : T.speed>4 ? TEXT("Takeoff roll") : TEXT("Lined up");
    Text(FString(TEXT("F-16   /   "))+Phase+(T.visible ? TEXT("    /    ")+Num(int(T.speed*1.944))+TEXT(" kt") : FString()),45,H-60,17,White,2);
    Text(TEXT("Drag to orbit    /    Scroll to zoom    /    R to reset"),W-620,H-60,15,White);
    const int Skip=90-Game().View().now%90;
    if(Game().View().now+Skip<86400 && Button(TEXT("Next departure   >"),W-237,H-125,197,46,1))
    {Run.Advance(Skip);Remainder=0;Persist();}
}

void AWatchHUD::Sensor()
{
    const bool Hangar=Screen==Page::Hangar;
    for(int I=0;I<20;++I)
    {
        Box(0,I*6,W,6,Ink("03121C",.9f-I*.045f));
        Box(0,H-(I+1)*8,W,8,Ink("03121C",.9f-I*.045f));
    }
    if(Button(TEXT("<  Watch"),32,28,112,42)) Screen=Page::Map;
    if(Hangar)
    {
        const TCHAR* Types[]={TEXT("MQ-9A Reaper"),TEXT("MQ-4C Triton"),TEXT("RQ-4B Global Hawk"),TEXT("RQ-170 Sentinel"),TEXT("RQ-180"),TEXT("Type 055"),TEXT("Type 054B"),TEXT("Support vessel")};
        const float Slot=(W-185)/8;
        for(int I=0;I<8;++I) if(Button(Types[I],164+Slot*I,28,Slot-6,38,DisplayModel==I ? 2 : 0))
        { DisplayModel=I; Cue(); }
        Text(Types[DisplayModel],42,H-119,36,White,1);
        if(DisplayModel>=5)
        {
            const TCHAR* Descriptions[]={TEXT("DESTROYER   /   180 m"),TEXT("FRIGATE   /   147 m"),TEXT("AUXILIARY   /   130 m")};
            Text(Descriptions[DisplayModel-5],W-334,H-89,17,Mint,2);
        }
        Text(TEXT("DRAG TO ORBIT    /    SCROLL TO ZOOM    /    R TO RESET"),44,H-62,15,Mint,2);
        return;
    }
    for(int I=0;I<4;++I)
    {
        if(!Game().Available(Reef::Sensor(I))) continue;
        if(Button(BandName[I],162+76*I,28,68,42,Band==I ? 1 : 0)){ Band=I; Cue(); }
    }
    const auto& S=Game().View();
    if(Band==3 && S.aircraft==3 && !Sector && Target!=2)
        Text(TEXT("Ground strip detects activity only. Use EO or IR for counts."),490,72,16,Gold,1);
    Text((Band==2 || S.aircraft<0 ? FString(TEXT("SATELLITE")) : FString(UTF8_TO_TCHAR(Reef::Fleet[S.aircraft].name)))+TEXT("   /   ")+Grades[Game().Quality(Reef::Sensor(Band))],490,40,16,White,2);
    Text(Time(S.now,true)+TEXT(" Z"),W-214,34,22,White,2);
    const float C=W/2,D=H/2;
    for(int I : {-1,1})
    {
        Line(C+8*I,D,C+26*I,D,White); Line(C,D+8*I,C,D+26*I,White);
        for(int J : {-1,1})
        {
            float X=C+I*(C-43),Y=D+J*(D-118);
            Line(X,Y,X-I*28,Y,White); Line(X,Y,X,Y-J*28,White);
        }
    }
    if(Button(TEXT("+"),W-100,D-83,52,46)) Zoom=FMath::Min(6.f,Zoom*1.22f);
    if(Button(TEXT("-"),W-100,D-28,52,46)) Zoom=FMath::Max(.65f,Zoom/1.22f);
    if(Button(TEXT("Reset"),W-114,D+28,80,37)) Cue();
    Text(Pir(Target+Sector*3)+TEXT("    /    ")+BandName[Band]+TEXT("    /    ")+FString::Printf(TEXT("%.1fx"),Zoom),44,H-98,15,Mint,2);
    Text(Titles[Target+Sector*3],42,H-70,30,White,1);
    Text(TEXT("Drag to pan   /   Scroll to zoom   /   Arrows to orbit"),C-192,H-119,15,White);
    if(Button(TEXT("Capture    [Space]"),C-110,H-84,220,54,1)) Capture();
    if(Button(TEXT("Imagery    /    ")+Num(int(S.shots.size())),W-248,H-78,192,47)) Screen=Page::Library;
}

// Store the actual lens rays with each PNG. Interpolating rays divided by
// their forward depth keeps the ruler in perspective at any display size.
void AWatchHUD::SaveView(int Id,int Width,int Height)
{
    FVector Ray[4],Forward,Origin;
    if(!PlayerOwner->DeprojectScreenPositionToWorld(Width*.5f,Height*.5f,Origin,Forward)) return;
    const FVector2D UV[]={{0,0},{1,0},{0,1}};
    for(int I=0;I<3;++I)
    {
        if(!PlayerOwner->DeprojectScreenPositionToWorld(UV[I].X*Width,UV[I].Y*Height,Origin,Ray[I+1])) return;
        const double Dot=FVector::DotProduct(Forward,Ray[I+1]);
        if(Dot<.1) return;
        Ray[I+1]/=Dot;
    }
    Ray[0]=PlayerOwner->PlayerCameraManager->GetCameraLocation();
    Ray[0].Z-=Sector || Target==2 ? 0 : 400; // chart datum at the sea or apron surface
    TArray<uint8> Raw;
    Raw.Append(reinterpret_cast<const uint8*>(Ray),sizeof(Ray));
    if(!FFileHelper::SaveArrayToFile(Raw,*(ShotFile(Id)+TEXT(".view"))))
        Notice(TEXT("Frame saved without ruler calibration."));
}

void AWatchHUD::Compare()
{
    if(AltId) { AltId=0; Alternate=nullptr; return; }
    const auto& Shots=Game().View().shots;
    const int Length=int(Shots.size());
    for(int J=1;J<Length;++J)
    {
        const int Index=(ImageId-1+Length-J)%Length;
        if(!Sector && Shots[Index].target!=Shots[ImageId-1].target) continue;
        Alternate=FImageUtils::ImportFileAsTexture2D(ShotFile(Index+1));
        if(Alternate) {AltId=Index+1;return;}
    }
    Notice(TEXT("Capture another view of this site to compare."));
}

void AWatchHUD::Plate(bool Submit)
{
    const float X=W-458, AreaW=X-64, AreaH=H-429;
    if(!Submit)
    {
        if(Button(AltId ? TEXT("Back to frame ")+Num(ImageId) : FString(TEXT("Compare")),X-197,110,167,38,AltId ? 2 : 0)) Compare();
        if(!AltId && Calibrated && Button(Measuring ? TEXT("Finish ruler") : TEXT("Measure"),X-345,110,136,38,Measuring ? 2 : 0))
        { Measuring=!Measuring; if(Measuring) Marks=0; }
    }
    const bool Other=AltId>0 && !Submit;
    const int Shown=Other ? AltId : ImageId;
    UTexture2D* Picture=Other ? Alternate.Get() : Image.Get();
    const auto& Shot=Game().View().shots[Shown-1];
    const int P=int(Shot.target)+Sector*3;
    const FString Source=Shot.aircraft<0 ? FString(TEXT("Satellite")) : FString(UTF8_TO_TCHAR(Reef::Fleet[Shot.aircraft].name));
    Text(Pir(P)+TEXT("  /  ")+Titles[P]+TEXT("  /  ")+Source+TEXT("  /  ")+BandName[int(Shot.sensor)]+TEXT("  /  ")+Time(Shot.time)+TEXT("  /  ")+(Shot.coversSubject ? Grades[Shot.quality] : TEXT("Partial view")),38,161,15,Other ? Gold : Mint,2);
    Text(TEXT("FRAME  ")+Num(Shown)+TEXT(" / ")+Num(int(Game().View().shots.size())),36,H-199,15,Other ? Gold : White,2);
    Box(34,202,AreaW,AreaH,Ink("030B13"));
    if(!Picture) {Text(TEXT("Frame unavailable on disk"),70,262,16,Gold);return;}
    const double Ratio=Picture->GetSizeX()/double(Picture->GetSizeY());
    const double Width=FMath::Min(double(AreaW),AreaH*Ratio),Height=Width/Ratio;
    const FVector2D Size(Width,Height),Corner(34+(AreaW-Width)*.5,202+(AreaH-Height)*.5);
    const FVector2D Cursor(MX,MY),Local=(Cursor-Corner)/Size;
    auto Inside=[](FVector2D U){return U.X>=0 && U.Y>=0 && U.X<1 && U.Y<1;};
    const bool Over=Inside(Local);
    const FVector2D Mid(.5,.5);
    if(!Other && !Submit)
    {
        const bool Smaller=Button(TEXT("-"),211,H-208,40,39) || (Over && PlayerOwner->WasInputKeyJustPressed(EKeys::MouseScrollDown));
        const bool Larger=Button(TEXT("+"),256,H-208,40,39) || (Over && PlayerOwner->WasInputKeyJustPressed(EKeys::MouseScrollUp));
        if(Smaller || Larger)
        {
            const double Prev=Magnification;
            Magnification=FMath::Clamp(Prev*(Smaller ? .66666667 : 1.5),1.,8.);
            if(Over) CentreUV+=(Local-Mid)*(1./Prev-1./Magnification);
        }
        if(Button(TEXT("Reset"),302,H-208,79,39)) {Magnification=1;CentreUV=Mid;Marks=0;Measuring=false;}
        if(Dragging && Over && !Measuring) CentreUV-=(Cursor-PreviousCursor)/Size/Magnification;
        Dragging=Over && !Measuring && PlayerOwner->IsInputKeyDown(EKeys::LeftMouseButton);
        PreviousCursor=Cursor;
        const double Border=.5/Magnification;
        CentreUV.X=FMath::Clamp(CentreUV.X,Border,1.-Border);
        CentreUV.Y=FMath::Clamp(CentreUV.Y,Border,1.-Border);
        Text(FString::Printf(TEXT("%.1fx"),Magnification),398,H-198,15,Sub,2);
        if(Over && Measuring && Click)
        {
            if(Marks==2) Marks=0;
            Pin[Marks++]=CentreUV+(Local-Mid)/Magnification;
            Click=false;
        }
    }
    else Dragging=false;
    const double Z=Other ? 1 : Magnification;
    const FVector2D From=Other ? FVector2D::ZeroVector : CentreUV-Mid/Z;
    DrawTexture(Picture,Corner.X*Scale,Corner.Y*Scale,Width*Scale,Height*Scale,From.X,From.Y,1./Z,1./Z);
    if(Other)
    {
        Box(42,212,364,38,Ink("081822",.95f));
        Text(TEXT("Comparing with worksheet frame ")+Num(ImageId),58,220,16,Gold,1);
        return;
    }
    if(Submit || (!Measuring && Marks<2)) return;
    FVector2D A{},B{};
    for(int I=0;I<Marks;++I)
    {
        const auto Pct=(Pin[I]-From)*Z;
        auto& Point=I ? B : A; Point=Corner+Pct*Size;
        if(Inside(Pct)) {Box(Point.X-5,Point.Y-5,10,10,Black);Box(Point.X-3,Point.Y-3,6,6,Gold);}
    }
    FString Caption=TEXT("Click two points on the ground or water.");
    if(Marks==2)
    {
        if(Inside((Pin[0]-From)*Z) && Inside((Pin[1]-From)*Z))
        { Line(A.X,A.Y,B.X,B.Y,Black,4); Line(A.X,A.Y,B.X,B.Y,Gold,2); }
        FVector Ground[2]; bool Valid=true;
        for(int I=0;I<2;++I)
        {
            const auto Dir=Sight[1]+(Sight[2]-Sight[1])*Pin[I].X+(Sight[3]-Sight[1])*Pin[I].Y;
            if(Dir.Z>=-.001) { Valid=false; break; }
            Ground[I]=Sight[0]-Dir*(Sight[0].Z/Dir.Z);
        }
        MeasuredMetres=Valid ? FVector::Dist(Ground[0],Ground[1])*.01 : -1;
        Caption=Valid ? FString::Printf(TEXT("Approx. %.1f m   /   Surface distance"),MeasuredMetres) : TEXT("Point above horizon");
    }
    Box(42,212,362,38,Ink("081822",.95f));
    Text(Caption,56,220,16,Gold,1);
}

void AWatchHUD::Library(bool Submit)
{
    const auto& S=Game().View();
    const float X=W-458, Y=122;
    Text(Submit ? TEXT("Report desk") : TEXT("Imagery"),34,108,34,White,1);
    if(!ImageId)
    {
        Text(TEXT("No exposures yet. Open a collector during access, then capture a frame."),36,208,20,Sub);
        if(Button(TEXT("Plan collection  >"),36,270,220,47,1)) Screen=Page::Map;
        return;
    }
    const auto& Shot=S.shots[ImageId-1];
    int N=int(Shot.target);
    Plate(Submit);
    if(ImageId>1 && Button(TEXT("<  Previous"),X-306,H-208,124,39)) {SelectImage(ImageId-1);return;}
    if(ImageId<int(S.shots.size()) && Button(TEXT("Next  >"),X-168,H-208,132,39)) {SelectImage(ImageId+1);return;}
    Box(X,Y-20,428,H-260,Card);
    Text(FString(Submit ? TEXT("04    REPORT") : TEXT("03    WORKSHEET"))+TEXT("     /     FRAME ")+Num(ImageId),X+24,Y+11,14,Mint,2);
    Text(Titles[N+Sector*3],X+23,Y+47,29,White,1);
    const auto& R=S.pirs[N];
    Text(TEXT("Deliver by ")+Time(R.deadline),X+24,Y+94,15,Gold);
    if(!Submit)
    {
        Text(Sector ? UTF8_TO_TCHAR(R.question) : N==0 ? TEXT("How many J-20s are parked here?") : N==1 ? TEXT("How many large radar domes?") :
            TEXT("How many support vessels?"),X+24,Y+162,19,White,1);
        if(Button(TEXT("-"),X+24,Y+213,62,52)) Count=FMath::Max(0,Count-1);
        if(Button(TEXT("+"),X+344,Y+213,62,52)) Count=FMath::Clamp(Count+1,0,20);
        Text(Count<0 ? FString(TEXT("?")) : Num(Count),X+194,Y+210,39,White,1);
        if(Button(TEXT("Cannot determine from this frame"),X+24,Y+294,381,42,Count==-2 ? 2 : 0))
        { Count=-2; Unsure=true; }
        if(Button(Unsure ? TEXT("Caveat included") : TEXT("Add a visibility caveat"),X+24,Y+349,381,42,Unsure ? 2 : 0) && Count>=0) Unsure=!Unsure;
        Text(TEXT("Recorded count     /     ")+Reading(Shot.count),X+25,Y+434,15,Sub,2);
        if(Button(TEXT("Save interpretation   >"),X+24,H-224,381,46,1))
        {
            if(Game().Interpret(ImageId,Count,Unsure)){ Certainty=Count<0 ? 0 : Unsure || Shot.quality<2 ? 1 : 2; Persist(); Screen=Page::Report; }
        }
        return;
    }
    Text(TEXT("Cited frame  ")+Num(ImageId)+TEXT("     /     Count  ")+Reading(Shot.count),X+24,Y+149,16,White,1);
    if(Button(TEXT("Edit interpretation"),X+24,Y+184,381,38)) Screen=Page::Library;
    if(Shot.count==-1) {Text(TEXT("Interpret the image before filing."),X+24,Y+257,17,Gold);return;}
    Text(Shot.uncertain ? TEXT("CONFIDENCE    /    CAVEAT INCLUDED") : TEXT("CONFIDENCE"),X+24,Y+250,13,Sub,2);
    const TCHAR* Degrees[]={TEXT("Possible"),TEXT("Probable"),TEXT("Confirmed")};
    for(int I=0;I<3;++I) if(Button(Degrees[I],X+24+I*129,Y+280,123,38,Certainty==I ? 2 : 0)) Certainty=I;
    Text(TEXT("CHANNEL    /    ESTIMATED DELIVERY"),X+24,Y+350,13,Sub,2);
    for(int I=0;I<2;++I)
    {
        if(Button(FString(I ? TEXT("Courier  ") : TEXT("Direct  "))+Time(Game().Arrival(Reef::Channel(I))),
                  X+24+I*194,Y+380,187,41,Route==I ? 2 : 0)) Route=I;
    }
    FString Last=TEXT("No reports filed for this requirement");
    bool Supplement=false;
    for(const auto& Report:S.reports) if(Report.target==Shot.target)
    {
        Supplement=true;
        Last=FString(Report.supplemental ? TEXT("SUPIR") : TEXT("IPIR"))+
            (S.now>=Report.arrival ? TEXT(" delivered ") : TEXT(" in transit until "))+Time(Report.arrival);
    }
    Text(Last,X+24,Y+449,16,Sub);
    bool Late=Game().Arrival(Reef::Channel(Route))>R.deadline;
    if(Late) Text(TEXT("Delivery will miss the deadline"),X+24,Y+484,15,Gold);
    if(S.now<=R.deadline && Button(Supplement ? TEXT("File supplemental report") : TEXT("File initial report"),X+24,H-224,381,46,1))
    {
        if(Game().File(ImageId,Reef::Confidence(Certainty),Reef::Channel(Route)))
        { Notice(TEXT("Filed. Delivery ")+Time(S.reports.back().arrival)); Persist(); }
    }
}

void AWatchHUD::Outbrief()
{
    if(Run.Score()<0) return;
    Box(0,0,W,H,Ink("03101A",.87f));
    Text(TEXT("WATCHFLOOR    /    D2  0000Z"),72,64,17,Mint,2);
    Text(TEXT("Watch complete"),68,125,60,White,3);
    Reef::Result South{},North{};
    Run.At(0).Outbrief(South); Run.At(1).Outbrief(North);
    const int Total=South.score+North.score;
    Text(Num(Total/2)+(Total%2 ? TEXT(".5 / 100") : TEXT(" / 100")),W-388,121,55,Mint,1);
    Text(TEXT("Only reports delivered by the deadline count. The last timely assessment sets each score."),72,225,19,Sub);
    for(int I=0;I<6;++I)
    {
        const int J=I%3;
        const auto& Desk=Run.At(I/3);
        Reef::Result Result{};
        Desk.Outbrief(Result);
        const float Y=277+I*70;
        Line(72,Y,W-72,Y,Edge);
        Text(Pir(I),76,Y+24,16,Gold,2);
        Text(FString(I<3 ? TEXT("Reef    /    ") : TEXT("Yulin    /    "))+Titles[I],208,Y+21,21,White,1);
        Text(TEXT("Actual    ")+Num(Desk.Answers()[J]),W*.43,Y+24,17,White);
        FString Filed=TEXT("No timely report");
        for(const auto& R:Desk.View().reports)
            if(int(R.target)==J && R.arrival<=Desk.View().pirs[J].deadline) Filed=TEXT("Reported    ")+Reading(R.count);
        Text(Filed,W*.61,Y+24,17,Sub);
        Text(FString::Printf(TEXT("%.1f pts"),Result.points[J]/2.),W-220,Y+21,20,Mint,1);
    }
    if(Button(TEXT("Start new watch"),72,H-138,245,55,1)) OpenMenu(1);
    if(Button(TEXT("Export HTML"),529,H-138,190,55)) Export();
    if(Button(TEXT("Menu"),740,H-138,140,55)) OpenMenu();
    if(Button(TEXT("Exit game"),339,H-138,170,55)) PlayerOwner->ConsoleCommand(TEXT("quit"));
}

void AWatchHUD::UpdateKeys(float Dt)
{
    auto Press=[this](FKey K){return PlayerOwner->WasInputKeyJustPressed(K);};
    auto Held=[this](FKey K){return PlayerOwner->IsInputKeyDown(K) ? 1 : 0;};
    if(Press(EKeys::Escape))
    {
        if(Screen==Page::Menu)
        {
            if(Confirm || Naming) {Confirm=0; Naming=false;}
            else Screen=PreviousPage;
        }
        else if(Screen==Page::Brief && Started) Screen=Page::Map;
        else if(Screen==Page::Airfield || Screen==Page::Hangar || Screen==Page::Plan || Screen==Page::Report || Screen==Page::Library) Screen=Page::Map;
        else OpenMenu();
        return;
    }
    if(Started && Press(EKeys::S) && (Held(EKeys::LeftCommand) || Held(EKeys::RightCommand) || Held(EKeys::LeftControl) || Held(EKeys::RightControl)))
    { Snapshot(); return; }
    if(Screen==Page::Menu)
    {
        if(Naming && !Confirm)
        {
            if(Press(EKeys::Enter)) {Snapshot();return;}
            if(Press(EKeys::BackSpace) && SlotName.Len()) SlotName.LeftChopInline(1);
            for(TCHAR C='A'; C<='Z' && SlotName.Len()<24;++C)
                if(Press(FKey(FName(*FString::Chr(C))))) SlotName.AppendChar(C);
            const FKey Digits[]={EKeys::Zero,EKeys::One,EKeys::Two,EKeys::Three,EKeys::Four,EKeys::Five,EKeys::Six,EKeys::Seven,EKeys::Eight,EKeys::Nine};
            for(int I=0;I<10 && SlotName.Len()<24;++I) if(Press(Digits[I])) SlotName.AppendChar('0'+I);
            if(Press(EKeys::SpaceBar) && SlotName.Len()<24) SlotName.AppendChar(' ');
        }
        return;
    }
    if(Screen==Page::Brief)
    {
        if(Press(EKeys::Enter)){if(Chapter<2) ++Chapter; else if(Started) Screen=Page::Map; else if(HasSave) OpenMenu(1); else Start(false);}
        return;
    }
    if(Screen==Page::Result) return;
    if(Screen==Page::Sensor || Screen==Page::Hangar || Screen==Page::Airfield)
    {
        const bool Inspect=Screen==Page::Hangar || Screen==Page::Airfield;
        if(Press(EKeys::R)) Cue();
        if(Press(EKeys::MouseScrollUp)) Zoom=FMath::Min(6.f,Zoom*1.15f);
        if(Press(EKeys::MouseScrollDown)) Zoom=FMath::Max(.65f,Zoom/1.15f);
        Bearing+=Dt*48*(Held(EKeys::Right)-Held(EKeys::Left));
        Elevation+=Dt*35*(Held(EKeys::Up)-Held(EKeys::Down));
        if(Held(EKeys::LeftMouseButton))
        {
            float DX=0,DY=0; PlayerOwner->GetInputMouseDelta(DX,DY);
            if(Inspect) {Bearing+=DX*.4f; Elevation+=DY*.45f;}
            else
            {
                const FRotator Yaw(0,Bearing,0);
                const FVector Shift=Yaw.RotateVector(FVector(-DY,-DX,0))*(Target==2 ? 1.0 : .3)/Zoom;
                Pan=(Pan+FVector2D(Shift.X,Shift.Y)).GetClampedToMaxSize(1750);
            }
        }
        Elevation=FMath::Clamp(Elevation,Screen==Page::Airfield ? 2.f : Inspect ? -25.f : 24.f,89.f);
        if(!Inspect && Press(EKeys::M))
        {
            for(int J=1;J<=4;++J) if(Game().Available(Reef::Sensor((Band+J)%4))) {Band=(Band+J)%4; Cue();break;}
        }
        if(!Inspect && Press(EKeys::SpaceBar)) Capture();
        return;
    }
    if(Press(EKeys::N)) Next();
    if(Press(EKeys::One)) Screen=Page::Map;
    if(Press(EKeys::Two)) { Speed=0; Screen=Page::Plan; }
    if(Press(EKeys::Three)) Screen=Page::Library;
    if(Press(EKeys::Four)) Screen=Page::Report;
}

void AWatchHUD::DrawHUD()
{
    Super::DrawHUD();
    if(!Canvas || !PlayerOwner || !Scene.Camera) return;
    const float Dt=FMath::Min(.25f,GetWorld()->GetDeltaSeconds());
    Elapsed+=Dt;
    Scale=FMath::Min(Canvas->SizeX/1440.f,Canvas->SizeY/900.f);
    if(Scale<=0.f) return;
    W=Canvas->SizeX/Scale; H=Canvas->SizeY/Scale;
    if(Pending)
    {
        if(!Readback)
        {
            Readback=true;
            UGameViewportClient::OnScreenshotCaptured().AddUObject(this,&AWatchHUD::Received);
            FScreenshotRequest::RequestScreenshot(false);
        }
        return;
    }
    MX=MY=-1;
    if(PlayerOwner->GetMousePosition(MX,MY)) {MX/=Scale; MY/=Scale;}
    Click=PlayerOwner->WasInputKeyJustPressed(EKeys::LeftMouseButton);
    if(Review) {Click=false;CheckRun();} else UpdateKeys(Dt);
    if(Pending) return;
    if(Started && Screen!=Page::Brief && Screen!=Page::Menu && Screen!=Page::Result && !Review)
    {
        Remainder+=Dt*Rates[Speed];
        int Seconds=int(Remainder); Remainder-=Seconds;
        if(Seconds>0) Run.Advance(Seconds);
        if(Game().View().now-LastSave>=60) Persist();
        if(Game().View().now>=86400) { Screen=Page::Result; Persist(); }
        else if(Screen==Page::Sensor && !Game().Available(Reef::Sensor(Band)))
        { Screen=Page::Map; Notice(TEXT("Access ended. Select another collector.")); }
    }
    Scene.Conditions(Screen==Page::Airfield || (Screen==Page::Sensor && Band==0),Game().View().now,Game().Cloudy());
    TrafficAudio();
    if(Screen==Page::Airfield) Scene.Field(Game().View().now+double(Remainder),Viewpoint,Bearing,Elevation,Zoom);
    else Scene.Frame(Screen==Page::Sensor,Target,FMath::Min(2,Band),Game().Quality(Reef::Sensor(Band)),Pan,Zoom,Bearing,Elevation,Elapsed,Screen==Page::Hangar,DisplayModel,Sector);
    if(Hide) return;
    if(Screen==Page::Brief) Brief();
    else if(Screen==Page::Sensor || Screen==Page::Hangar) Sensor();
    else if(Screen==Page::Airfield) Airfield();
    else if(Screen==Page::Result) Outbrief();
    else if(Screen==Page::Menu) Menu();
    else
    {
        Box(0,0,W,H,Black); Header();
        if(Screen==Page::Map) Map();
        else if(Screen==Page::Plan) Plan();
        else if(Screen==Page::Library || Screen==Page::Report) Library(Screen==Page::Report);
        Timeline();
    }
    if(Elapsed<ToastUntil && !Review)
    {
        Box(W*.5-266,83,532,47,Ink("11272F",.98f));
        Box(W*.5-266,83,4,47,Mint); Text(Toast,W*.5-245,95,16,Mint,1);
    }
}

void AWatchHUD::CheckRun()
{
    // Opt-in integration run. An isolated save slot keeps the player's watch untouched.
    if(Elapsed<ReviewAt || FScreenshotRequest::IsScreenshotRequested()) return;
    auto Still=[this](const TCHAR* Name)
    {
        const auto Path=FPaths::ConvertRelativePathToFull(Directory/(FString(Name)+TEXT(".png")));
        FScreenshotRequest::RequestScreenshot(Path,false,false);
    };
    ReviewAt=Elapsed+.75f;
    switch(ReviewIndex++)
    {
        case 0: Still(TEXT("01-Brief"));break;
        case 1: Start(false); Screen=Page::Airfield; Cue(); Run.Advance(17); break;
        case 2: Still(TEXT("15-Runway"));break;
        case 3: Run.Advance(5);break;
        case 4: Still(TEXT("16-Climb"));break;
        case 5: Viewpoint=2; break;
        case 6: Still(TEXT("17-Basa")); break;
        case 7: Viewpoint=1;break;
        case 8: Still(TEXT("18-Airfield"));break;
        case 9: Start(false);Screen=Page::Plan; break;
        case 10: Still(TEXT("01-Fleet")); break;
        case 11: MX=W-145; MY=270; Click=true; Run.Task(1,3); break;
        case 12: ReviewOK &= Screen==Page::Map && Game().View().aircraft==0; Still(TEXT("02-Chart"));break;
        case 13: Next();EnterSensor(2);break;
        case 14: Still(TEXT("03-SAR"));break;
        case 15: Capture();break;
        case 16: Run.Advance(5400-Game().View().now); EnterSensor(0);break;
        case 17: Still(TEXT("04-Optical"));break;
        case 18: Capture();break;
        case 19: Screen=Page::Library; Count=Game().Scene().aircraft;break;
        case 20: Still(TEXT("05-Imagery"));break;
        case 21: MX=W-560; MY=128; Click=true; break;
        case 22: ReviewOK &= AltId==1 && Alternate!=nullptr; Still(TEXT("05-Compare")); break;
        case 23: Compare(); Measuring=true; Marks=2; Pin[0]=CheckPins[0]; Pin[1]=CheckPins[1]; break;
        case 24: ReviewOK &= Calibrated && FMath::Abs(MeasuredMetres-38.)<.2;
                 UE_LOG(LogTemp,Display,TEXT("WATCHFLOOR check ruler %.2f m, expected 38 m"),MeasuredMetres);
                 Still(TEXT("05-Ruler")); break;
        case 25: Measuring=false; Marks=0;break;
        case 26: MX=W-250; MY=H-204; Click=true; break;
        case 27: ReviewOK &= Screen==Page::Report; Still(TEXT("06-Report"));break;
        case 28: Game().File(ImageId,Reef::Confidence(Certainty),Reef::Channel::Direct);
                 PickSector(1); Target=0; EnterSensor(0);break;
        case 29: Still(TEXT("07-YulinOptical")); break;
        case 30: Capture(); break;
        case 31: Game().Interpret(ImageId,Game().Answers()[0],false); Game().File(ImageId,Reef::Confidence(Certainty),Reef::Channel::Direct);
                 Target=1; EnterSensor(1);break;
        case 32: Capture();break;
        case 33: Game().Interpret(ImageId,Game().Answers()[1],false); Game().File(ImageId,Reef::Confidence(Certainty),Reef::Channel::Direct);
                 PickSector(0); Run.Advance(14400-Game().View().now); Target=1;EnterSensor(1);break;
        case 34: Still(TEXT("07-RadarSite"));break;
        case 35: Capture();break;
        case 36: Game().Interpret(ImageId,Game().Scene().radomes,false);Game().File(ImageId,Reef::Confidence(Certainty),Reef::Channel::Direct);
                 Run.Advance(43800-Game().View().now); Target=2;EnterSensor(2);break;
        case 37: Still(TEXT("08-Port"));break;
        case 38: Capture();break;
        case 39: Game().Interpret(ImageId,Game().Scene().ships,false);Game().File(ImageId,Reef::Confidence(Certainty),Reef::Channel::Direct);
                 PickSector(1); Screen=Page::Map; break;
        case 40: Still(TEXT("09-North"));break;
        case 41: Run.Advance(46200-Game().View().now); Target=2;EnterSensor(2);break;
        case 42: Still(TEXT("10-Yulin"));break;
        case 43: Capture();break;
        case 44: Game().Interpret(ImageId,Game().Answers()[2],false);Game().File(ImageId,Reef::Confidence(Certainty),Reef::Channel::Direct);
                 Run.Advance(86400);Screen=Page::Result;Persist();break;
        case 45: Still(TEXT("11-Outbrief"));break;
        case 46: Screen=Page::Hangar; DisplayModel=1; Cue(); break;
        case 47: Still(TEXT("12-Hangar")); break;
        case 48: DisplayModel=5; Cue(); break;
        case 49: Still(TEXT("13-Recognition")); break;
        case 50: OpenMenu();SlotName=TEXT("END OF WATCH");
                 ReviewOK &= !Snapshot().IsEmpty();break;
        case 51: Still(TEXT("14-Menu"));break;
        case 52: if(Slots.Num())
                 {
                    const auto Copy=FrameIds; const auto Data=Run.Save();
                    Start(false); Start(true,Slots[0]);
                    ReviewOK &= Copy==FrameIds && Data==Run.Save() && Screen==Page::Result && Image && Calibrated;
                    PickSector(1);
                 }
                 else ReviewOK=false;
                 break;
        default:
        {
            Reef::Result R{};
            FString SavedLog;
            Reef::Theatre Reload;
            decltype(FrameIds) Ids;
            Export();
            ReviewOK &= FFileHelper::LoadFileToString(SavedLog,*(Directory/TEXT("Coral.log"))) &&
                        Reef::WatchSlot::Decode(TCHAR_TO_UTF8(*SavedLog),Reload,Ids) && Ids==FrameIds && Reload.Save()==Run.Save() && Reload.Score()==100;
            bool Pass=ReviewOK && Scene.Ready && Run.At(0).Outbrief(R) && R.score==100 && Run.Score()==100 && ImageId==3 && Image;
            R.score=Run.Score();
            UE_LOG(LogTemp,Display,TEXT("WATCHFLOOR full day %s  score %d"), Pass ? TEXT("PASS") : TEXT("FAIL"),R.score);
            FPlatformMisc::RequestExitWithStatus(false, Pass ? 0 : 1, TEXT("WatchCheck")); break;
        }
    }
}
