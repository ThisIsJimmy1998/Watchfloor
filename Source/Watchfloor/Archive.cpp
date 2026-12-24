#include "CoralHUD.h"
#include "Palette.h"
#include "Sites.h"
#include "Engine/Texture2D.h"
#include "GameFramework/PlayerController.h"
#include "ImageUtils.h"
#include "UnrealClient.h"

using namespace DeskInk;

namespace
{
bool WriteAtomic(const FString& File,const FString& Data)
{
    const FString Temp=File+TEXT(".tmp");
    if(!FFileHelper::SaveStringToFile(Data,*Temp,FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM)) return false;
    return IFileManager::Get().Move(*File,*Temp,true,true);
}
FString PhotoName(const FString& Slot,int Index)
{
    return Slot/FString::Printf(TEXT("Frame-%04d.png"),Index+1);
}
UTexture2D* LoadFrame(const FString& Slot,int Index)
{
    TArray<uint8> Bytes;
    if (!FFileHelper::LoadFileToArray(Bytes,*PhotoName(Slot,Index)) || Bytes.IsEmpty()) return nullptr;
    return FImageUtils::ImportBufferAsTexture2D(Bytes);
}

double GroundDistance(const FString& Path,double Aspect,FVector2D StartUV,FVector2D EndUV)
{
    FString View;
    if(!FFileHelper::LoadFileToString(View,*Path)) return -1;
    TArray<FString> Tokens;
    View.ParseIntoArrayWS(Tokens);
    double HeightM=0,Pitch=0,Fov=0;
    if(Tokens.Num()!=3 || !LexTryParseString(HeightM,*Tokens[0]) ||
        !LexTryParseString(Pitch,*Tokens[1]) || !LexTryParseString(Fov,*Tokens[2]) ||
        !FMath::IsFinite(HeightM) || !FMath::IsFinite(Pitch) || !FMath::IsFinite(Fov) ||
        HeightM<=0 || FMath::Abs(Pitch)>90 || Fov<=0 || Fov>=180) return -1;
    const FRotator Rot(Pitch,0,0);
    const double Full=2*tan(FMath::DegreesToRadians(Fov*.5));
    auto Ray=[&](FVector2D Point){return Rot.RotateVector({1,(Point.X-.5)*Full,(.5-Point.Y)*Full/Aspect});};
    const FVector A=Ray(StartUV), B=Ray(EndUV);
    if(A.Z>=-.001 || B.Z>=-.001) return -1;
    return (A/A.Z-B/B.Z).Size()*HeightM;
}
}

void ACoralHUD::Start(bool Resume)
{
    FString ID,Data; FGuid ParsedID;
    if(Resume)
    {
        if(!FFileHelper::LoadFileToString(ID,*(Store/TEXT("Current.txt"))) || !FGuid::ParseExact(ID,EGuidFormats::Digits,ParsedID)
            || !FFileHelper::LoadFileToString(Data,*(Store/ID/TEXT("Watch.txt"))) || !Game.load(TCHAR_TO_UTF8(*Data)))
        { Say(TEXT("Could not load this watch. Start a new watch to continue.")); return; }
    }
    else
    {
        ID=FGuid::NewGuid().ToString();
        Game=wf::Sim(Preview?42:FMath::RandRange(1,9999999));
    }
    Slot=Store/ID;
    IFileManager::Get().MakeDirectory(*Slot,true);
    Started=true; Pir=0; Asset=0; Rate=1; Orbital=false; Standoff=false;
    PickShot(int(Game.shots.size())-1);
    Page=Game.now>=wf::Day ? Screen::End : Screen::Desk;
    SaveGame();
}
void ACoralHUD::SaveGame()
{
    if(!Started || Pending>=0) return;
    CanLoad=WriteAtomic(Slot/TEXT("Watch.txt"),Utf(Game.save()))
        && WriteAtomic(Store/TEXT("Current.txt"),FPaths::GetCleanFilename(Slot));
    if(!CanLoad) Say(TEXT("Watch save failed. Check disk space."));
    LastSave=int(Game.now/60);
}
void ACoralHUD::Capture()
{
    const auto C=Game.camera(Asset);
    if(!C.canCapture) { Say(C.field>=0?TEXT("Navigation video only"):Utf(C.status)); return; }
    if(Pending>=0 || FrameAge<4 || Scene!=C.site+3 || Population!=C.count)
    { Say(TEXT("Waiting for a stable picture.")); return; }
    Pending=Asset;
    FScreenshotRequest::RequestScreenshot(false);
}

void ACoralHUD::OnFrame(int32 Width,int32 Height,const TArray<FColor>& Pixels)
{
    if(Width<1 || Height<1 || Pixels.Num()!=int64(Width)*Height)
    {
        if(Pending>=0) Say(TEXT("Capture failed. Wait for the picture to stabilize."));
        Pending=-1;
        return;
    }
    TArray64<uint8> PNG;
    FImageUtils::PNGCompressImageArray(Width,Height,Pixels,PNG);
    if(Pending<0)
    {
        const FString File=Preview ? Store/FString::Printf(TEXT("QA-%02d.png"),PreviewStep) :
            Store/(TEXT("Screen-")+FDateTime::Now().ToString()+TEXT(".png"));
        FFileHelper::SaveArrayToFile(PNG,*File);
        if(Preview) UE_LOG(LogTemp,Display,TEXT("Watchfloor QA saved %s"),*File);
        return;
    }
    int Index=int(Game.shots.size());
    const FString Name=PhotoName(Slot,Index);
    const int Source=Pending; Pending=-1;
    if(PNG.IsEmpty() || !FFileHelper::SaveArrayToFile(PNG,*Name))
    { Say(TEXT("Image write failed. Check disk space.")); return; }
    bool Calibrated=true;
    if(Game.capture(Source))
    {
        // A ray for each pixel intersects the local datum plane during measurement.
        const auto& C=Game.shots.back().camera;
        const double Range=.5*CoralSites::Span(C.site)/tan(FMath::DegreesToRadians(FMath::Max(C.fov,47.)*.5));
        const double HeightM=-sin(FMath::DegreesToRadians(C.pitch))*Range;
        Calibrated=WriteAtomic(Name+TEXT(".view"),FString::Printf(TEXT("%.9f %.9f %.9f"),HeightM, double(LookEl), double(LookFOV)));
        PickShot(Index);
    }
    Notify();
    if(!Calibrated) Say(TEXT("Image saved without measurement data. Check disk space."));
}
void ACoralHUD::PickShot(int Index)
{
    Shot=Index; Glass=1; NMarks=0; Measuring=false; Focus={.5,.5}; Dragging=false;
    Picture=nullptr; Compare=false; ReferenceIndex=-1; ReferenceFrame=nullptr;
    if(Index<0 || Index>=int(Game.shots.size())) { Shot=-1; return; }
    const auto& Record=Game.shots[Index];
    Estimate=Record.estimate; Pir=Record.pir;
    Picture=LoadFrame(Slot,Index);
}
void ACoralHUD::DrawImages(bool Send)
{
    const float X=W-483, Width=452;
    Fill(X-30,76,Width+62,H-162,Panel);
    if(Shot<0 || Shot>=int(Game.shots.size()))
    {
        Label(TEXT("No imagery yet"),W/2,310,37,Paper,1,1);
        Label(TEXT("Open a live sensor over a requirement and press C to capture an image."),W/2,382,19,Fog,0,1);
        if(Button(TEXT("Plan collection"),W/2-120,464,240,54,1,18)) Page=Screen::Plan;
        return;
    }
    const auto& Record=Game.shots[Shot]; const auto& Q=Game.pirs[Record.pir];
    const int Total=int(Game.shots.size());
    const float AreaW=X-88, AreaH=H-349;
    // Frame A owns the assessment, measurement, and report citation. B is a
    // read-only view of another exposure of this same requirement.
    auto OtherExposure=[&](int From)
    {
        for(int Step=1;Step<=Total;++Step)
        {
            const int I=(From+Total-Step)%Total;
            if(I!=Shot && Game.shots[I].pir==Record.pir) return I;
        }
        return -1;
    };
    auto NextReference=[&]()
    {
        const int From=Compare?ReferenceIndex:Shot;
        for(int Step=1;Step<Total;++Step)
        {
            const int Candidate=(From+Total-Step)%Total;
            if(Candidate==Shot || Game.shots[Candidate].pir!=Record.pir) continue;
            if(UTexture2D* Loaded=LoadFrame(Slot,Candidate))
            {
                ReferenceFrame=Loaded;
                ReferenceIndex=Candidate;
                Compare=true;
                return;
            }
        }
        Say(TEXT("Capture another image for this requirement to compare."));
    };
    auto Metadata=[&](int I)
    {
        const auto& Photo=Game.shots[I];
        return Utf(Game.assets[Photo.asset].id)+TEXT("   ")+Utf(wf::name(Photo.camera.mode))+TEXT("   ")+Clock(Photo.time);
    };
    Label(TEXT("FRAME   ")+Zero(Shot+1)+TEXT("   /   ")+Zero(Total),32,105,16,Teal,2);
    Label(Metadata(Shot),238,104,17,Fog,2,0,X-674);
    if(Total>1 && Button(Compare?TEXT("Single view"):TEXT("Compare"),X-428,93,112,42,Compare?2:0))
    {
        if(Compare) { Compare=false; ReferenceFrame=nullptr; ReferenceIndex=-1; }
        else if(Picture) NextReference();
    }
    if(Total>1)
    {
        if(Button(TEXT("<   Previous"),X-308,93,128,42) || PlayerOwner->WasInputKeyJustPressed(EKeys::Left))
        { PickShot((Shot+Total-1)%Total); return; }
        if(Button(TEXT("Next   >"),X-170,93,112,42) || PlayerOwner->WasInputKeyJustPressed(EKeys::Right))
        { PickShot((Shot+1)%Total); return; }
    }
    else Label(TEXT("One exposure on file"),X-58,106,15,Fog,0,2);
    if(Picture)
    {
        const double Aspect=double(Picture->GetSizeX())/Picture->GetSizeY();
        const double FrameW=Compare?(AreaW-16)*.5:AreaW;
        const double FrameH=Compare?AreaH-112:AreaH;
        const double D=FMath::Min(FrameW,FrameH*Aspect), E=D/Aspect;
        const double Left=30+(FrameW-D)*.5, Top=154+(AreaH-E)*.5;
        const double R=.5/Glass;
        Focus.X=FMath::Clamp(Focus.X,R,1-R); Focus.Y=FMath::Clamp(Focus.Y,R,1-R);
        DrawTexture(Picture,Left*S,Top*S,D*S,E*S,Focus.X-R,Focus.Y-R,2*R,2*R,FLinearColor::White,BLEND_Opaque);
        if(Compare)
        {
            const double Right=46+FrameW;
            const double RefAspect=double(ReferenceFrame->GetSizeX())/ReferenceFrame->GetSizeY();
            const double RefW=FMath::Min(FrameW,FrameH*RefAspect);
            const double RefH=RefW/RefAspect;
            const double Row=154+(AreaH-FMath::Max(E,RefH))*.5-40;
            DrawTexture(ReferenceFrame,(Right+(FrameW-RefW)*.5)*S,(154+(AreaH-RefH)*.5)*S,
                RefW*S,RefH*S,Focus.X-R,Focus.Y-R,2*R,2*R,FLinearColor::White,BLEND_Opaque);
            Label(TEXT("A    /    FRAME ")+Zero(Shot+1)+TEXT("    /    EVIDENCE"),30,Row,15,Teal,2);
            Label(TEXT("B    /    FRAME ")+Zero(ReferenceIndex+1)+TEXT("    /    REFERENCE"),Right,Row,15,Ice,2,0,FrameW-126);
            if(OtherExposure(ReferenceIndex)!=ReferenceIndex && Button(TEXT("Cycle B"),X-172,Row-9,114,34))
            { NextReference(); return; }
            const double Base=154+(AreaH+FMath::Max(E,RefH))*.5+14;
            Label(Metadata(Shot),30,Base,15,Fog,2,0,FrameW);
            Label(Metadata(ReferenceIndex),Right,Base,15,Fog,2,0,FrameW);
        }
        if(Tap(Left,Top,D,E))
        {
            const FVector2D UV=Focus+FVector2D((MX-Left)/D-.5,(MY-Top)/E-.5)/Glass;
            if(Measuring)
            {
                if(NMarks>=2) NMarks=0;
                Marks[NMarks++]=UV;
                if(NMarks==2)
                {
                    Meters=GroundDistance(PhotoName(Slot,Shot)+TEXT(".view"),Aspect,Marks[0],Marks[1]);
                }
            }
            else { Dragging=true; Previous={MX,MY}; }
        }
        if(Dragging && PlayerOwner->IsInputKeyDown(EKeys::LeftMouseButton))
        {
            Focus-=FVector2D((MX-Previous.X)/D,(MY-Previous.Y)/E)/Glass; Previous={MX,MY};
        }
        else Dragging=false;
        if(Inside(Left,Top,D,E))
        {
            if(PlayerOwner->WasInputKeyJustPressed(EKeys::MouseScrollUp)) Glass=FMath::Min(8.f,Glass*1.25f);
            if(PlayerOwner->WasInputKeyJustPressed(EKeys::MouseScrollDown)) Glass=FMath::Max(1.f,Glass/1.25f);
        }
        FVector2D First;
        for(int I=0;I<NMarks;++I)
        {
            const auto V=(Marks[I]-Focus)*Glass+FVector2D(.5);
            if(V.X<0 || V.Y<0 || V.X>1 || V.Y>1) break;
            const FVector2D P(Left+V.X*D,Top+V.Y*E);
            Ring(P.X,P.Y,6,Gold,2);
            if(I==0) First=P; else Stroke(P.X,P.Y,First.X,First.Y,Gold,2);
        }
    }
    else Label(TEXT("Original image file unavailable"),X/2,H/2,20,Gold,1,1);
    if(Button(TEXT("–"),31,H-161,50,43)) Glass=FMath::Max(1.f,Glass/1.5f);
    if(Button(TEXT("+"),86,H-161,50,43)) Glass=FMath::Min(8.f,Glass*1.5f);
    if(Button(TEXT("Fit"),141,H-161,68,43)) { Glass=1; Focus={.5,.5}; }
    if(Button(TEXT("Measure"),226,H-161,131,43,Measuring?2:0)) { Measuring=!Measuring; NMarks=0; }
    FString Help=Compare?TEXT("Pan A and zoom both views together."):TEXT("Scroll to zoom. Drag to pan.");
    if(Measuring)
    {
        Help=Compare?TEXT("Mark two ground points on A."):TEXT("Mark two points on the ground.");
        if(NMarks==2) Help=Meters>=0 ? FString::Printf(TEXT("~ %.1f m on ground plane"),Meters) : FString(TEXT("Ground distance unavailable."));
    }
    Label(Help,378,H-149,16,Fog,0,0,AreaW-365);
    Label(Send?TEXT("File assessment"):TEXT("Image analysis"),X,108,30,Paper,1);
    // Jump to the newest evidence available for the next imaged requirement.
    // Keep this distinct from previous/next, which also cycle repeat exposures.
    const int RequirementsCount=int(Game.pirs.size());
    int CandidateShot=-1, BestOffset=RequirementsCount;
    for(int I=Total-1;I>=0;--I)
    {
        const int Offset=(Game.shots[I].pir-Record.pir+RequirementsCount)%RequirementsCount;
        if(Offset>0 && Offset<BestOffset) { BestOffset=Offset; CandidateShot=I; }
        if(BestOffset==1) break;
    }
    if(CandidateShot>=0 && Button(TEXT("Next PIR   >"),X+Width-128,107,128,40))
    { PickShot(CandidateShot); return; }
    Label(Utf(Q.id)+TEXT("     /     ")+Utf(Q.title).ToUpper(),X,177,15,Teal,2,0,Width);
    Label(Utf(Q.question),X,216,20,Paper,1,0,Width);
    Label(TEXT("Due ")+Clock(Q.deadline)+TEXT("     /     Detail ")+Num(Record.camera.quality)+TEXT(" of ")+Num(Q.level)+TEXT(" required"),X,259,15,Record.camera.quality>=Q.level?Fog:Gold,2,0,Width);
    Stroke(X,304,X+Width,304,Rule);
    if(!Picture)
    {
        Label(TEXT("Missing evidence"),X,335,19,Gold,1);
        Label(TEXT("Choose another frame or collect a new image."),X,385,17,Fog);
        if(Button(TEXT("Plan collection"),X,H-156,Width,51,1)) { Pir=Record.pir; Page=Screen::Plan; }
        return;
    }
    if(!Send)
    {
        Label(TEXT("Observed count"),X,335,19,Paper,1);
        for(int I=0;I<10;++I) if(Button(Num(I),X+I%5*91,386+(I/5)*58,84,51,Estimate==I?2:0,20)) Estimate=I;
        Label(Record.estimate<0?TEXT("Unassessed"):TEXT("Saved count    ")+Num(Record.estimate),X,531,18,Fog);
        if(Compare) Label(TEXT("Use frame A for the assessment."),X,575,16,Teal);
        const bool SaveOnly=Button(TEXT("Save assessment"),X,H-217,Width,49);
        const bool Draft=Button(TEXT("Save and draft report    >"),X,H-156,Width,51,1,18);
        if(SaveOnly || Draft)
        {
            if(Estimate<0) Say(TEXT("Select a count first. Choose 0 only if the scene supports it."));
            else
            {
                if(Game.analyze(Shot,Estimate) && Draft) Page=Screen::Report;
                Notify();
            }
        }
    }
    else if(Record.estimate<0)
    {
        Label(TEXT("Assess this image before reporting."),X,354,19,Fog);
        if(Button(TEXT("Open analysis"),X,412,Width,55,1)) Page=Screen::Image;
    }
    else
    {
        Label(TEXT("Citing frame ")+Zero(Shot+1)+TEXT("      Count   ")+Num(Record.estimate),X,328,18,Paper,1);
        if(Button(TEXT("Edit count"),X+Width-112,317,112,40)) Page=Screen::Image;
        Label(TEXT("CONFIDENCE"),X,397,14,Fog,2);
        Label(TEXT("CHANNEL"),X,515,14,Fog,2);
        const TCHAR* Levels[]={TEXT("Possible"),TEXT("Probable"),TEXT("Confirmed")};
        const TCHAR* Routes[]={TEXT("Direct"),TEXT("Relay"),TEXT("Courier")};
        for(int I=0;I<3;++I)
        {
            if(Button(Levels[I],X+I*152,427,145,47,Confidence==I?2:0)) Confidence=I;
            if(Button(Routes[I],X+I*152,545,145,47,Channel==I?2:0)) Channel=I;
        }
        const double Arrival=Game.now+(Channel==0?120:Channel==1?600:1800);
        Label(TEXT("Estimated delivery   ")+Clock(Arrival),X,610,17,Arrival<=Q.deadline?Teal:Coral,2);
        bool Prior=false;
        for(auto It=Game.reports.rbegin();It!=Game.reports.rend();++It)
            if(It->pir==Record.pir)
            {
                Label(TEXT("Frame ")+Zero(It->shot+1)+(It->delivered?TEXT("    Delivered   "):TEXT("    In transit   "))+Clock(It->arrival),X,657,16,Fog);
                Prior=true; break;
            }
        if(Button(Prior?TEXT("Send supplemental report"):TEXT("Send initial report"),X,H-159,Width,52,1,18))
        { Game.report(Shot,Confidence,Channel); Notify(); }
    }
}

void ACoralHUD::Export()
{
    FString Data=TEXT("Watchfloor   /   Coral Sentry\nScore   ")+Num(Game.score())+TEXT(" / 100\n\n");
    for(auto& R:Game.reports)
    {
        Data+=Utf(Game.pirs[R.pir].id)+TEXT("    ")+Clock(R.sent)+TEXT("   Frame ")+Num(R.shot+1)+TEXT("   Assessed ")+Num(R.estimate)+TEXT("   Actual ")+Num(Game.shots[R.shot].camera.count)+(R.delivered?TEXT("   Delivered\n"):TEXT("   In transit\n"));
    }
    Data+=TEXT("\nActivity log\n");
    for(auto& E:Game.log) Data+=Clock(E.time)+TEXT("   ")+Utf(E.text)+TEXT("\n");
    Say(WriteAtomic(Slot/TEXT("Debrief.txt"),Data)?TEXT("Debrief saved with this watch."):TEXT("Export failed."));
}

void ACoralHUD::DrawEnd()
{
    const float X=W/2-539;
    Label(TEXT("DAY 02    /    0000Z"),X,91,16,Teal,2);
    Label(TEXT("Watch complete"),X,138,51,Paper,3);
    Label(Num(Game.score())+TEXT(" / 100"),X+1078,140,44,Teal,2,2);
    Label(TEXT("REQUIREMENT"),X,258,15,Fog,2);
    Label(TEXT("ASSESSMENT"),X+447,258,15,Fog,2);
    Label(TEXT("IN FRAME"),X+642,258,15,Fog,2);
    Label(TEXT("DELIVERY"),X+855,258,15,Fog,2);
    for(int I=0;I<int(Game.pirs.size());++I)
    {
        const auto& P=Game.pirs[I]; const float At=292+65*I;
        Stroke(X,At,X+1078,At,Rule);
        Label(Utf(P.id)+TEXT("     ")+Utf(P.title),X,At+20,20,Paper,1);
        const wf::Report* Last=nullptr;
        for(auto& R:Game.reports) if(R.pir==I && R.delivered && R.arrival<=P.deadline) Last=&R;
        if(Last)
        {
            const auto& Img=Game.shots[Last->shot];
            Label(Num(Last->estimate),X+449,At+20,19,Img.camera.count==Last->estimate?Teal:Coral,2);
            Label(Num(Img.camera.count),X+645,At+20,19,Paper,2);
            Label(Clock(Last->arrival),X+855,At+20,19,Teal,2);
        }
        else Label(TEXT("No timely report"),X+448,At+20,18,Gold);
    }
    if(Button(TEXT("Export debrief"),X,730,227,54)) Export();
    if(Button(TEXT("New watch"),X+841,730,237,54,1,18)) Start(false);
}
