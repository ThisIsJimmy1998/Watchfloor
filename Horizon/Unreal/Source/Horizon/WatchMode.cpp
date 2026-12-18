#include "WatchMode.h"

#include "CanvasItem.h"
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

namespace WatchStyle
{
FLinearColor Ink(const char* Hex, float A=1.f)
{
    FLinearColor C=FLinearColor::FromSRGBColor(FColor::FromHex(UTF8_TO_TCHAR(Hex))); C.A=A; return C;
}
const auto White=Ink("F5F9F7"), Mint=Ink("93E8CE"), Sub=Ink("ADC1CA"), Muted=Ink("7995A5");
const auto Gold=Ink("FFBC6C"), Black=Ink("06131C"), Card=Ink("102432"), Edge=Ink("2B4350");
const int Rates[]={1,10,50,100,1000};
const TCHAR* Titles[]={TEXT("Flight line"),TEXT("Radar complex"),TEXT("Inner harbor")};
const TCHAR* BandName[]={TEXT("EO"),TEXT("IR"),TEXT("SAR")};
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
    HasSave=!Review && FPaths::FileExists(Directory/TEXT("Session.log"));
    Scene.Create(GetWorld(),PlayerOwner);
    Scene.SetPopulation(Game.Scene());
    Scene.Frame(false,0,0,2,Pan,1,90,65,0,false);
    ReviewAt=6.f;
}

void AWatchHUD::EndPlay(const EEndPlayReason::Type Reason)
{
    UGameViewportClient::OnScreenshotCaptured().RemoveAll(this);
    Persist();
    Super::EndPlay(Reason);
}

void AWatchHUD::Start(bool Resume)
{
    if (!Scene.Ready){Notice(TEXT("Missing scene assets. Rebuild the mesh library."));return;}
    if(Resume)
    {
        FString Log;
        if(!FFileHelper::LoadFileToString(Log,*(Directory/TEXT("Session.log"))) || !Game.Load(TCHAR_TO_UTF8(*Log)))
        { Notice(TEXT("This save could not be read.")); return; }
    }
    else Game=Reef::Watch(Review ? 42u : uint32(FDateTime::UtcNow().GetTicks()));
    Scene.SetPopulation(Game.Scene());
    Target=0;
    for(const auto& R:Game.View().pirs) if(Game.View().now>=R.opens && Game.View().now<=R.deadline){ Target=int(R.target); break; }
    Speed=0; ImageId=0; Image=nullptr; LastSave=Game.View().now;
    if (!Game.View().shots.empty()) SelectImage(int(Game.View().shots.size()));
    Started=true; Screen=Game.View().now==Reef::Watch::Day ? Page::Result : Page::Map;
    Persist();
}

void AWatchHUD::Persist()
{
    if(!Started || Pending) return;
    const FString Path=Directory/TEXT("Session.log");
    const FString Temp=Path+TEXT(".new");
    const std::string Data=Game.Save();
    if(FFileHelper::SaveStringToFile(UTF8_TO_TCHAR(Data.c_str()),*Temp,FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM)
        && IFileManager::Get().Move(*Path,*Temp,true))
    { HasSave=true; LastSave=Game.View().now; }
    else Notice(TEXT("Save failed. Check available disk space."));
}

FString AWatchHUD::ShotFile(int Id) const { return Directory / (TEXT("Frame-")+Num(Id)+TEXT(".png")); }

void AWatchHUD::SelectImage(int Id)
{
    if(Id<1 || Id>int(Game.View().shots.size())) return;
    ImageId=Id;
    const auto& S=Game.View().shots[Id-1];
    Image=FImageUtils::ImportFileAsTexture2D(ShotFile(Id));
    Count=S.count==-1 ? 0 : S.count; Unsure=S.uncertain;
    Certainty=S.quality<1 ? 0 : S.quality==1 || Unsure ? 1 : 2;
}

void AWatchHUD::Cue()
{
    Zoom=1; Pan=FVector2D::ZeroVector;
    Bearing=Screen==Page::Hangar ? -125 : -90;
    Elevation=Screen==Page::Hangar ? 18 : Band==2 ? 86 : 62;
}

void AWatchHUD::EnterSensor(int Mode)
{
    if(!Game.Available(Reef::Sensor(Mode))) { Notice(TEXT("No access. Advance to the next pass or arrival."));return; }
    Speed=0; Band=Mode; Screen=Page::Sensor; Cue();
}

void AWatchHUD::Capture()
{
    if (Pending || Screen!=Page::Sensor || !Scene.Ready) return;
    // Freeze the watch while Unreal returns the clean pixels. Commit the exposure
    // only after its PNG exists so a failed readback cannot create evidence.
    const auto& S=Game.View(); const auto& R=S.pirs[Target];
    if (S.now<R.opens || S.now>R.deadline || !Game.Available(Reef::Sensor(Band)))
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
    if(!PNG.Num() || !FFileHelper::SaveArrayToFile(PNG,*ShotFile(Id)))
    { Notice(TEXT("Exposure failed. Check the save folder.")); return; }
    // Require the survey area, including empty parking positions. A zoomed
    // detail frame remains useful to the player but cannot prove a total.
    const FVector Edges[][2]={
        {{-651,-48,6},{-439,-48,6}}, {{1356,-122,25},{1544,-122,25}},
        {{465,-125,12},{1195,-125,12}}};
    bool Covers=true;
    for (const auto& EdgePoint : Edges[Target])
    {
        FVector2D Pixel;
        Covers &= PlayerOwner->ProjectWorldLocationToScreen(EdgePoint*100.,Pixel)
            && Pixel.X>=0 && Pixel.X<Width && Pixel.Y>=0 && Pixel.Y<Height;
    }
    Id=Game.Capture(Reef::Target(Target),Reef::Sensor(Band),Covers);
    if(!Id) return;
    SelectImage(Id); Persist();
    Notice(Covers ? TEXT("Frame ")+Num(Id)+TEXT(" saved to Imagery") : FString(TEXT("Partial view saved. Reset for a complete count.")));
    UE_LOG(LogTemp,Display,TEXT("WATCHFLOOR exposure %d, %dx%d"),Id,Width,Height);
}

void AWatchHUD::Next()
{
    Game.Advance(Game.NextEvent()-Game.View().now); Speed=0; Remainder=0; Persist();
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
        TEXT("Count the fighters on the apron at Fiery Cross Reef.\nTwo more requests will arrive during your watch.\nDeliver each assessment before its deadline."),
        TEXT("Task the Reaper for optical and infrared imagery.\nThe first radar satellite passes at 00:10Z.\nUse Next event to reach a pass or arrival."),
        TEXT("Clouds can limit the view. Switch to infrared after\ndark or use radar during a pass. Save a frame,\ninterpret it and report your level of confidence.")};
    Text(Roles[Chapter],62,Y+173,14,Gold,2);
    Text(Lines[Chapter],62,Y+208,19,White);
    float B=H-136;
    for(int I=0;I<3;++I) if(Button(Num(I+1),62+I*52,B,44,46,I==Chapter ? 2 : 0)) Chapter=I;
    if(Button(Chapter==2 ? (Started ? TEXT("Back to watch") : HasSave ? TEXT("New watch") : TEXT("Start watch   >")) : TEXT("Continue   >"),230,B,180,46,1))
    { if(Chapter<2) ++Chapter; else if(Started) Screen=Page::Map; else Start(false); }
    if(HasSave && !Started && Button(TEXT("Resume watch"),430,B,166,46)) Start(true);
    Text(TEXT("FIERY CROSS REEF    /    01"),62,H-52,13,Sub,2);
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
    Text(Game.Cloudy() ? TEXT("CLOUD COVER") : TEXT("CLEAR SKY"),W-437,30,14,Sub,2);
    Text(Time(Game.View().now,true)+TEXT(" Z"),W-261,20,28,White,2);
    if(Button(TEXT("Exit"),W-89,21,60,35,3))
    { Persist(); PlayerOwner->ConsoleCommand(TEXT("quit")); }
}

void AWatchHUD::Map()
{
    const auto& S=Game.View();
    const float X=W-458, Y=114;
    Text(TEXT("South China Sea"),34,104,34,White,1);
    Text(TEXT("FIERY CROSS REEF    /    WATCH 01"),36,153,13,Mint,2);
    DrawOperationsChart(*this,Canvas,34*Scale,192*Scale,(X-62)*Scale,(H-353)*Scale,Game);
    Box(X,Y-13,428,H-260,Card);
    Text(TEXT("Collection desk"),X+24,Y+6,25,White,1);
    Text(TEXT("01   REQUIREMENTS"),X+24,Y+58,14,Mint,2);
    for(int I=0;I<3;++I)
    {
        const auto& R=S.pirs[I];
        const float Top=Y+87+I*48;
        if(S.now<R.opens)
        {
            Text(Pir(I)+TEXT("     Opens at ")+Time(R.opens), X+26,Top+10,15,Muted,2);
            continue;
        }
        bool Filed=false;
        for(const auto& Report:S.reports) if(Report.target==R.target && Report.arrival<=R.deadline && Report.arrival<=S.now) Filed=true;
        const auto Status=Filed ? FString(TEXT("Delivered")) : S.now>R.deadline ? FString(TEXT("Closed")) : Time(R.deadline);
        if(Button(Pir(I)+TEXT("     ")+Titles[I]+TEXT("       ")+Status,X+22,Top,384,40,Target==I ? 2 : 0))
            Target=I;
    }
    const auto& R=S.pirs[Target];
    const TCHAR* Question[]={TEXT("How many J-20s are parked on the apron?"),TEXT("How many large radar domes are installed?"),TEXT("How many support vessels are moored?")};
    Text(Question[Target],X+24,Y+244,17,White,1);
    Text(TEXT("Deliver by ")+Time(R.deadline),X+24,Y+276,15,Gold);
    if(S.extensions && !R.extended && S.now>=R.deadline-10800 && S.now<=R.deadline &&
       Button(FString(Target==2 ? TEXT("Extend 2h  (") : TEXT("Extend 4h  ("))+Num(S.extensions)+TEXT(" left)"),X+229,Y+268,176,32)) { Game.Extend(R.target); Persist(); }
    Line(X+24,Y+318,X+403,Y+318,Edge);
    Text(TEXT("02   TASKING & SENSORS"),X+24,Y+342,14,Mint,2);
    Text(TEXT("MQ-9A  /  Reaper"),X+24,Y+375,19,White,1);
    Text(FString(PhaseName[int(S.phase)])+(S.phaseEnd ? TEXT("  /  ")+Time(S.phaseEnd) : TEXT("")),X+24,Y+406,15,Sub);
    if(S.phase==Reef::Phase::Ready && Button(TEXT("Task aircraft"),X+259,Y+374,146,44,1))
    { if(Game.Task()) { Notice(TEXT("Reaper tasked. Arrival ")+Time(S.phaseEnd)); Persist(); } }
    if(S.phase==Reef::Phase::Transit || S.phase==Reef::Phase::Station)
    {
        if(Button(TEXT("Recall"),X+316,Y+396,90,33)) { Game.Recall(); Persist(); }
        if(S.phase==Reef::Phase::Station && Button(TEXT("Open sensor"),X+176,Y+396,132,33,1)) EnterSensor(Game.Quality(Reef::Sensor::EO) ? 0 : 1);
    }
    Text(TEXT("Radar satellite"),X+24,Y+460,19,White,1);
    bool Pass=Game.Available(Reef::Sensor::SAR);
    Text(Game.NextPass()>=86400 ? TEXT("No passes left") : (Pass ? TEXT("Closes ")+Time(Game.NextPass()+360) :
         TEXT("Pass ")+Time(Game.NextPass())+TEXT("  /  6 min")),X+24,Y+490,15,Sub);
    if(Pass && Button(TEXT("Open SAR"),X+262,Y+459,143,44,1)) EnterSensor(2);
    if(!Pass && Game.NextPass()<86400 && Button(TEXT("Next event"),X+262,Y+459,143,44)) Next();
    if(Button(TEXT("03   Imagery   /   ")+Num(int(S.shots.size())),X+22,H-213,186,45)) Screen=Page::Library;
    if(Button(TEXT("04   Reports   /   ")+Num(int(S.reports.size())),X+217,H-213,187,45)) Screen=Page::Report;
}

void AWatchHUD::Timeline()
{
    const auto& S=Game.View();
    const float Y=H-120;
    Box(0,Y,W,120,Ink("081922")); Line(0,Y,W,Y,Edge);
    Text(TEXT("WATCH CLOCK   /   UTC"),35,Y+15,12,Sub,2);
    Text(Time(S.now,true),34,Y+34,25,White,2);
    if(Button(TEXT("Next event   >"),259,Y+19,154,39,1)) Next();
    for(int I=0;I<5;++I)
    {
        if(Button(Num(Rates[I])+TEXT("x"),445+I*78,Y+19,70,39,I==Speed ? 2 : 3)) Speed=I;
    }
    Text(TEXT("NEXT    ")+Time(Game.NextEvent()),W-210,Y+30,15,Mint,2);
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
        if(Button(TEXT("Reaper"),164,28,118,42,Triton ? 0 : 2)) { Triton=false; Cue(); }
        if(Button(TEXT("Triton"),292,28,118,42,Triton ? 2 : 0)) { Triton=true; Cue(); }
        Text(Triton ? TEXT("MQ-4C Triton") : TEXT("MQ-9A Reaper"),42,H-119,36,White,1);
        Text(TEXT("DRAG TO ORBIT    /    SCROLL TO ZOOM    /    R TO RESET"),44,H-62,15,Mint,2);
        return;
    }
    for(int I=0;I<3;++I)
    {
        if(!Game.Available(Reef::Sensor(I))) continue;
        if(Button(BandName[I],162+76*I,28,68,42,Band==I ? 1 : 0)){ Band=I; Cue(); }
    }
    const auto& S=Game.View();
    Text(FString(Band==2 ? TEXT("SATELLITE") : TEXT("MQ-9A  01"))+TEXT("   /   ")+Grades[Game.Quality(Reef::Sensor(Band))],410,40,16,White,2);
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
    Text(Pir(Target)+TEXT("    /    ")+BandName[Band]+TEXT("    /    ")+FString::Printf(TEXT("%.1fx"),Zoom),44,H-98,15,Mint,2);
    Text(Titles[Target],42,H-70,30,White,1);
    Text(TEXT("Drag to pan   /   Scroll to zoom   /   Arrows to orbit"),C-192,H-119,15,White);
    if(Button(TEXT("Capture    [Space]"),C-110,H-84,220,54,1)) Capture();
    if(Button(TEXT("Imagery    /    ")+Num(int(S.shots.size())),W-248,H-78,192,47)) Screen=Page::Library;
}

void AWatchHUD::Library(bool Submit)
{
    const auto& S=Game.View();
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
    Text( Pir(N)+TEXT("    /    ")+Titles[N]+TEXT("    /    ")+BandName[int(Shot.sensor)]+TEXT("    /    ")+Time(Shot.time)+TEXT("    /    ")+(Shot.coversSubject ? Grades[Shot.quality] : TEXT("Partial view")),38,161,15,Mint,2);
    float AreaW=X-64, AreaH=H-429;
    Box(34,202,AreaW,AreaH,Ink("030B13"));
    if(Image)
    {
        float Ratio=Image->GetSizeX()/float(Image->GetSizeY());
        float Width=FMath::Min(AreaW,AreaH*Ratio),Height=Width/Ratio;
        DrawTexture(Image,(34+(AreaW-Width)/2)*Scale,(202+(AreaH-Height)/2)*Scale,Width*Scale,Height*Scale,0,0,1,1);
    }
    else Text(TEXT("Frame unavailable on disk"),70,262,16,Gold);
    Text(TEXT("FRAME   ")+Num(ImageId)+TEXT("   /   ")+Num(int(S.shots.size())),36,H-199,15,White,2);
    if(ImageId>1 && Button(TEXT("<  Previous"),X-306,H-208,124,39)) {SelectImage(ImageId-1);return;}
    if(ImageId<int(S.shots.size()) && Button(TEXT("Next  >"),X-168,H-208,132,39)) {SelectImage(ImageId+1);return;}
    Box(X,Y-20,428,H-260,Card);
    Text(Submit ? TEXT("04    REPORT") : TEXT("03    WORKSHEET"),X+24,Y+11,14,Mint,2);
    Text(Titles[N],X+23,Y+47,29,White,1);
    const auto& R=S.pirs[N];
    Text(TEXT("Deliver by ")+Time(R.deadline),X+24,Y+94,15,Gold);
    if(!Submit)
    {
        Text(N==0 ? TEXT("How many J-20s are parked here?") : N==1 ? TEXT("How many large radar domes?") :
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
            if(Game.Interpret(ImageId,Count,Unsure)){ Certainty=Count<0 ? 0 : Unsure || Shot.quality<2 ? 1 : 2; Persist(); Screen=Page::Report; }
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
        if(Button(FString(I ? TEXT("Courier  ") : TEXT("Direct  "))+Time(Game.Arrival(Reef::Channel(I))),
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
    bool Late=Game.Arrival(Reef::Channel(Route))>R.deadline;
    if(Late) Text(TEXT("Delivery will miss the deadline"),X+24,Y+484,15,Gold);
    if(S.now<=R.deadline && Button(Supplement ? TEXT("File supplemental report") : TEXT("File initial report"),X+24,H-224,381,46,1))
    {
        if(Game.File(ImageId,Reef::Confidence(Certainty),Reef::Channel(Route)))
        { Notice(TEXT("Filed. Delivery ")+Time(S.reports.back().arrival)); Persist(); }
    }
}

void AWatchHUD::Outbrief()
{
    Reef::Result Result{};
    if(!Game.Outbrief(Result)) return;
    Box(0,0,W,H,Ink("03101A",.87f));
    Text(TEXT("WATCHFLOOR    /    D2  0000Z"),72,64,17,Mint,2);
    Text(TEXT("Watch complete"),68,125,60,White,3);
    Text(Num(Result.score)+TEXT(" / 100"),W-388,121,55,Mint,1);
    Text(TEXT("Only reports delivered by the deadline count. The last timely assessment sets each score."),72,225,19,Sub);
    const int Counts[]={Result.truth.aircraft,Result.truth.radomes,Result.truth.ships};
    for(int I=0;I<3;++I)
    {
        const float Y=314+I*100;
        Line(72,Y,W-72,Y,Edge);
        Text(Pir(I),76,Y+36,16,Gold,2); Text(Titles[I],233,Y+30,24,White,1);
        Text(TEXT("Actual    ")+Num(Counts[I]),W*.43,Y+36,17,White);
        FString Filed=TEXT("No timely report");
        for(const auto& R:Game.View().reports) if(int(R.target)==I && R.arrival<=Game.View().pirs[I].deadline) Filed=TEXT("Reported    ")+Reading(R.count);
        Text(Filed,W*.61,Y+36,17,Sub);
        Text(Num(Result.points[I])+TEXT(" pts"),W-220,Y+32,22,Mint,1);
    }
    if(Button(TEXT("Start new watch"),72,H-138,245,55,1)) Start(false);
    if(Button(TEXT("Exit game"),339,H-138,170,55)) PlayerOwner->ConsoleCommand(TEXT("quit"));
}

void AWatchHUD::UpdateKeys(float Dt)
{
    auto Press=[this](FKey K){return PlayerOwner->WasInputKeyJustPressed(K);};
    auto Held=[this](FKey K){return PlayerOwner->IsInputKeyDown(K) ? 1 : 0;};
    if(Press(EKeys::Escape))
    {
        if(Screen==Page::Brief) { if(Started) Screen=Page::Map; else Start(HasSave); }
        else if(Screen!=Page::Result) { if(Screen==Page::Map){ Persist(); Screen=Page::Brief; } else Screen=Page::Map; }
        return;
    }
    if(Screen==Page::Brief)
    {
        if(Press(EKeys::Enter)){if(Chapter<2) ++Chapter; else if(Started) Screen=Page::Map; else Start(false);}
        return;
    }
    if(Screen==Page::Result) return;
    if(Screen==Page::Sensor || Screen==Page::Hangar)
    {
        const bool Inspect=Screen==Page::Hangar;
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
        Elevation=FMath::Clamp(Elevation,Inspect ? -25.f : 24.f,89.f);
        if(!Inspect && Press(EKeys::M))
        {
            for(int J=1;J<=3;++J) if(Game.Available(Reef::Sensor((Band+J)%3))) {Band=(Band+J)%3;break;}
        }
        if(!Inspect && Press(EKeys::SpaceBar)) Capture();
        return;
    }
    if(Press(EKeys::N)) Next();
    if(Press(EKeys::One)) Screen=Page::Map;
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
    if(Review) CheckRun(); else UpdateKeys(Dt);
    if(Pending) return;
    if(Started && Screen!=Page::Brief && Screen!=Page::Result && !Review)
    {
        Remainder+=Dt*Rates[Speed];
        int Seconds=int(Remainder); Remainder-=Seconds;
        if(Seconds>0) Game.Advance(Seconds);
        if(Game.View().now-LastSave>=60) Persist();
        if(Game.View().now>=86400) { Screen=Page::Result; Persist(); }
        else if(Screen==Page::Sensor && !Game.Available(Reef::Sensor(Band)))
        { Screen=Page::Map; Notice(TEXT("Access ended. Select another collector.")); }
    }
    Scene.Frame(Screen==Page::Sensor,Target,Band,Game.Quality(Reef::Sensor(Band)),Pan,Zoom,Bearing,Elevation,Elapsed,Screen==Page::Hangar,Triton);
    if(Hide) return;
    if(Screen==Page::Brief) Brief();
    else if(Screen==Page::Sensor || Screen==Page::Hangar) Sensor();
    else if(Screen==Page::Result) Outbrief();
    else
    {
        Box(0,0,W,H,Black); Header();
        if(Screen==Page::Map) Map();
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
        case 1: Start(false);Game.Task();break;
        case 2: Still(TEXT("02-Chart"));break;
        case 3: Next();EnterSensor(2);break;
        case 4: Still(TEXT("03-SAR"));break;
        case 5: Capture();break;
        case 6: Game.Advance(5400-Game.View().now); EnterSensor(0);break;
        case 7: Still(TEXT("04-Optical"));break;
        case 8: Capture();break;
        case 9: Screen=Page::Library; Count=Game.Scene().aircraft;break;
        case 10: Still(TEXT("05-Imagery"));break;
        case 11: Game.Interpret(ImageId,Count,false); Screen=Page::Report;break;
        case 12: Still(TEXT("06-Report"));break;
        case 13: Game.File(ImageId,Reef::Confidence(Certainty),Reef::Channel::Direct);
                 Game.Advance(14400-Game.View().now); Target=1;EnterSensor(1);break;
        case 14: Still(TEXT("07-RadarSite"));break;
        case 15: Capture();break;
        case 16: Game.Interpret(ImageId,Game.Scene().radomes,false);Game.File(ImageId,Reef::Confidence(Certainty),Reef::Channel::Direct);
                 Game.Advance(43800-Game.View().now); Target=2;EnterSensor(2);break;
        case 17: Still(TEXT("08-Port"));break;
        case 18: Capture();break;
        case 19: Game.Interpret(ImageId,Game.Scene().ships,false);Game.File(ImageId,Reef::Confidence(Certainty),Reef::Channel::Direct);
                 Game.Advance(86400);Screen=Page::Result;Persist();break;
        case 20: Still(TEXT("09-Outbrief"));break;
        case 21: Screen=Page::Hangar; Triton=true; Cue(); break;
        case 22: Still(TEXT("10-Hangar")); break;
        default:
        {
            Reef::Result R{};
            bool Pass=Scene.Ready && Game.Outbrief(R) && R.score==100 && ImageId==4 && Image;
            UE_LOG(LogTemp,Display,TEXT("WATCHFLOOR full day %s  score %d"), Pass ? TEXT("PASS") : TEXT("FAIL"),R.score);
            PlayerOwner->ConsoleCommand(TEXT("quit")); break;
        }
    }
}
