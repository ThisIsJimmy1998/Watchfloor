#include "CoralHUD.h"
#include "Palette.h"
#include "Sites.h"
#include "OutbriefFile.h"
#include "Engine/Texture2D.h"
#include "GameFramework/PlayerController.h"
#include "ImageUtils.h"
#include "Camera/CameraActor.h"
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
    if(Tokens.Num()<3 || !LexTryParseString(HeightM,*Tokens[0]) ||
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
    Starting=true; Resuming=Resume;
    if(Preview) { Starting=false; BeginWatch(Resume); }
}
void ACoralHUD::BeginWatch(bool Resume)
{
    FString ID=MoveTemp(RequestedSlot),Data; FGuid ParsedID;
    const bool Restart=Shelf.Restarting;
    Shelf.Restarting=false;
    if(Restart && (!Resume || ID!=Shelf.ForkID || !FGuid::ParseExact(ID,EGuidFormats::Digits,ParsedID)))
    { Say(TEXT("Cannot restart from this slot.")); return; }
    if(Resume && !Restart && ((ID.IsEmpty() && !FFileHelper::LoadFileToString(ID,*(Store/TEXT("Current.txt")))) || !FGuid::ParseExact(ID,EGuidFormats::Digits,ParsedID)
        || !FFileHelper::LoadFileToString(Data,*(Store/ID/TEXT("Watch.txt"))) || Data.IsEmpty()))
    { Say(TEXT("Could not read the saved watch.")); return; }
    if(!Resume) ID=FGuid::NewGuid().ToString();
    const auto Folder=Store/ID;
    IFileManager::Get().MakeDirectory(*Folder,true);
    const int Seed=Restart?Game.seed:Preview?ReviewSeed:SeedText.IsEmpty()?FMath::RandRange(1,9999999):FCString::Atoi(*SeedText);
    if(!Game.begin(Folder,Seed,Restart?Game.heavy:Heavy,Data,Restart)) { Say(Utf(Game.message)); return; }
    Shelf.ShowTheatre=Restart;
    Slot=Folder; Debrief=wf::J(); Work=FWatchDesk(); OutRow=OutTab=LogOffset=0;
    Rewinding=false; ResumeRate=1;
    Started=true; Pir=0; Asset=0; Rate=Game.now>=wf::Day?0:1; Orbital=false; Standoff=false; SeedEdit=false;
    PickShot(int(Game.shots.size())-1);
    Page=Game.now>=wf::Day ? Screen::End : Screen::Desk;
    RestoreShelfView();
    SaveGame();
}
void ACoralHUD::SaveGame()
{
    if(!Started || Pending>=0) return;
    const auto Data=Game.save();
    CanLoad=!Data.IsEmpty() && WriteAtomic(Slot/TEXT("Watch.txt"),Data)
        && WriteAtomic(Store/TEXT("Current.txt"),FPaths::GetCleanFilename(Slot));
    if(!CanLoad) Say(TEXT("Watch save failed. Check disk space."));
    LastSave=int(Game.now/60);
}
void ACoralHUD::Capture()
{
    if(Game.now<Game.highWater) { Say(TEXT("Return to the latest time before taking an exposure.")); return; }
    const auto Shown=Game.camera(Asset);
    Game.refresh();
    const auto C=Game.camera(Asset);
    if(!Shown.canCapture || Shown.mode!=C.mode || Shown.pir!=C.pir)
    { Say(TEXT("The picture changed. Confirm the subject and mode before capturing.")); return; }
    if(!C.canCapture) { Say(C.field>=0?TEXT("Navigation video only"):Utf(C.status)); return; }
    if(Pending>=0 || FrameAge<4 || Scene!=C.site+3 || Population!=C.count)
    { Say(TEXT("Waiting for a stable picture.")); return; }
    // An unfilled order has a decision ID but no picture, calibration
    // file or shutter sound. Resolve it before requesting any readback.
    if(C.data["commercial"].b() && Game.capture(Asset,true))
    {
        PickShot(int(Game.shots.size())-1);
        Notify();
        return;
    }
    Pending=Asset;
    // Let the full-resolution exposure reach the render thread before reading it back.
    ShutterWait=2;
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
    if(MenuQA && Pending<0)
    {
        const FString File=Store/FString::Printf(TEXT("Menu-%02d.png"),MenuStep);
        if(!FFileHelper::SaveArrayToFile(PNG,*File)) UE_LOG(LogTemp,Error,TEXT("Menu check cannot save %s"),*File);
        return;
    }
    if(Pending<0)
    {
        const FString File=Preview ? Store/FString::Printf(TEXT("QA-%02d.png"),PreviewStep) :
            Store/((Page==Screen::Hangar?FString::Printf(TEXT("Aircraft-%02d-"),Hangar.Selected+1):FString(TEXT("Screen-")))+
            FDateTime::Now().ToString()+TEXT("-")+FGuid::NewGuid().ToString().Left(8)+TEXT(".png"));
        const bool Saved=FFileHelper::SaveArrayToFile(PNG,*File);
        if(!Preview) Say(Saved?TEXT("Saved   /   ")+FPaths::GetCleanFilename(File):TEXT("Still could not be saved. Check disk space."));
        if(Preview) UE_LOG(LogTemp,Display,TEXT("Watchfloor QA saved %s"),*File);
        return;
    }
    int Index=int(Game.shots.size());
    const FString Name=PhotoName(Slot,Index);
    const int Source=Pending; Pending=-1;
    if(PNG.IsEmpty() || !FFileHelper::SaveArrayToFile(PNG,*Name))
    { Say(TEXT("Image write failed. Check disk space.")); return; }
    bool Calibrated=true;
    const bool Recorded=Game.capture(Source);
    if(Recorded)
    {
        SoundShutter();
        // A ray for each pixel intersects the local datum plane during measurement.
        Calibrated=WriteAtomic(Name+TEXT(".view"),FString::Printf(TEXT("%.9f %.9f %.9f %.9f %.9f %.9f"),
            double(Camera->GetActorLocation().Z*.01),double(LookEl),RasterFOV,double(LookAz),FocusX,FocusZ));
        PickShot(Index);
    }
    Notify();
    if(!Calibrated) Say(TEXT("Image saved without measurement data. Check disk space."));
    else if(Recorded && CanLoad && Shot==Index)
    {
        // Confirm the saved image only after the watch and calibration writes.
        ReceiptStart=Elapsed;
        ReceiptID=Utf(Game.shots[Index].id);
        NotifyUntil=0;
    }
}

void ACoralHUD::DrawCaptureReceipt()
{
    const float Age=Elapsed-ReceiptStart;
    if(Age>3.2f || Shot<0 || Shot>=int(Game.shots.size()) || Game.now<Game.highWater)
    { ReceiptID.Reset(); return; }
    const auto& Record=Game.shots[Shot];
    if(Record.asset!=Asset || Utf(Record.id)!=ReceiptID) { ReceiptID.Reset(); return; }
    if(Pending>=0 || Clean || Elapsed<NotifyUntil || CollectorCursor!=INDEX_NONE ||
        !Work.LiveFixID.IsEmpty() || ShowAlert() || Game.state["intercept"].object()) return;
    const float X=W*.5f-226, Y=H-146;
    const bool Ready=Record.available && Picture;
    const FLinearColor Accent=Ready?Teal:Gold;
    Plate(X-1,Y-1,454,61,9,Ink(0x07101b,.60f));
    Plate(X,Y,452,59,8,Ink(0x456370));
    Plate(X+1,Y+1,450,57,7,Ink(0x091923));
    if(Ready)
    {
        const float Ratio=float(Picture->GetSizeX())/FMath::Max(Picture->GetSizeY(),1);
        const float D=FMath::Min(76.f,42.f*Ratio), E=D/Ratio;
        DrawTexture(Picture,(X+46-D/2)*S,(Y+29-E/2)*S,D*S,E*S,0,0,1,1,FLinearColor::White,BLEND_Opaque);
        if(Button(TEXT("Review"),X+350,Y+10,92,39,2,16))
        {
            ReceiptID.Reset(); Dragging=false; Page=Screen::Image;
            return;
        }
    }
    else
    {
        // A commercial order cannot disclose image content until it arrives.
        Ring(X+46,Y+29,13,Gold,1.6f);
        Stroke(X+46,Y+20,X+46,Y+29,Gold,1.6f);
        Stroke(X+46,Y+29,X+52,Y+33,Gold,1.6f);
        if(!Record.available) Label(TEXT("ETA  ")+Hm(Record.data["availableAt"].n()),X+438,Y+20,15,Gold,2,2);
    }
    Label(ReceiptID+(Record.available?TEXT("   /   Frame saved"):TEXT("   /   Ordered")),X+98,Y+8,16,Accent,5,0,222);
    Label(Utf(Game.assets[Asset].id)+TEXT("   ")+Utf(wf::name(Record.camera.mode))+TEXT("   ")+
        Clock(Record.time),X+98,Y+31,14,Paper,2,0,226);
    Fill(X+9,Y+57,434.f*FMath::Clamp(1.f-Age/3.2f,0.f,1.f),2,Accent);
}

void ACoralHUD::PickShot(int Index)
{
    ReceiptID.Reset();
    Shot=Index; Glass=1; NMarks=0; Measuring=false; Focus={.5,.5}; Dragging=false;
    Picture=nullptr; Compare=false; ReferenceIndex=-1; ReferenceFrame=nullptr;
    if(Index<0 || Index>=int(Game.shots.size())) { Shot=-1; return; }
    const auto& Record=Game.shots[Index];
    Estimate=Record.estimate; Pir=Record.pir;
    if(Record.available) Picture=LoadFrame(Slot,Index);
}
void ACoralHUD::DrawImages(bool Send)
{
    if(Work.Directory!=Slot) { Work=FWatchDesk{}; Work.Directory=Slot; }
    if(Send) { DrawReport(); return; }
    const float X=W-518, Width=487;
    if((Shot<0 || Shot>=int(Game.shots.size())) && !Game.shots.empty()) PickShot(int(Game.shots.size())-1);
    Fill(X-30,76,Width+62,H-162,Panel);
    Stroke(X-30,76,X-30,H-86,Rule);
    if(Shot<0 || Shot>=int(Game.shots.size()))
    {
        Label(TEXT("No imagery yet"),W/2,310,37,Paper,1,1);
        Label(TEXT("Open a live sensor over a requirement and press C to capture an image."),W/2,382,19,Fog,0,1);
        if(Button(TEXT("Plan collection"),W/2-120,464,240,54,1,18)) Page=Screen::Plan;
        return;
    }
    const auto& Record=Game.shots[Shot];
    if(!Record.available)
    {
        Work.ImageID.Reset();
        Picture=nullptr; ReferenceFrame=nullptr; Compare=false;
    }
    else if(Work.ImageID!=Utf(Record.id))
    {
        Work.ImageID=Utf(Record.id); Work.Fixing=Work.Keys=Work.Tone=false;
        Work.LastFixQuery=-1; Work.Observation=Work.KeysOffset=Work.Measurements=0;
        Work.Exposure=Work.Contrast=0;
        if(!Picture) Picture=LoadFrame(Slot,Shot);
        Work.Sheet=Game.request(wf::obj({{"op","worksheet"},{"shot",Record.id},{"t",Game.now}}));
        if(!Work.Findings.Contains(Work.ImageID))
        {
            auto& Entry=Work.Findings.Add(Work.ImageID);
            const auto Existing=Work.Sheet["finding"];
            Entry.Note=Existing["note"].str();
            Work.Measurements=int(Existing["measured"].n());
            for(const auto& Answer:Existing["answers"].items()) Entry.Answers.Add(Answer["id"].str(),Answer["answer"].str());
        }
    }
    const auto SameRequirement=[&](int I){
        return Game.shots[I].available && Game.subject(Game.shots[I].pir)==Game.subject(Record.pir);
    };
    if(Compare && (ReferenceIndex<0 || ReferenceIndex>=int(Game.shots.size()) || !SameRequirement(ReferenceIndex)))
    { Compare=false; ReferenceFrame=nullptr; ReferenceIndex=-1; }
    const int Total=int(Game.shots.size());
    const auto Pressed=[this](FKey Key) {
        return !Work.Editor && !Work.Dismissing && PlayerOwner->WasInputKeyJustPressed(Key);
    };
    // At fit, left and right retain their existing frame shortcuts.
    // At magnification the original imagery keys pan both views together.
    const bool Browse=!Picture || Glass<=1.f;
    const float AreaW=X-88, AreaH=H-349;
    // Frame A owns the assessment, measurement, and report citation. B is a
    // read-only view of another exposure of this same requirement.
    auto OtherExposure=[&](int From)
    {
        for(int Step=1;Step<=Total;++Step)
        {
            const int I=(From+Total-Step)%Total;
            if(I!=Shot && SameRequirement(I)) return I;
        }
        return -1;
    };
    auto NextReference=[&]()
    {
        const int From=Compare?ReferenceIndex:Shot;
        for(int Step=1;Step<Total;++Step)
        {
            const int Candidate=(From+Total-Step)%Total;
            if(Candidate==Shot || !SameRequirement(Candidate)) continue;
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
    // Exposure metadata stays outside the image at every zoom level.
    Plate(30,96,146,36,5,Ink(0x113435));
    Stroke(42,108,42,122,Teal,1.4f);
    Stroke(42,122,59,122,Teal,1.4f);
    Plate(45,105,18,14,2,Teal);
    Plate(46.5,106.5,15,11,1,Panel);
    Disc(57.5f,110,1.4f,Teal);
    Stroke(47,116,51,112,Teal,1.3f); Stroke(51,112,56,117,Teal,1.3f);
    Label(Zero(Shot+1)+TEXT(" / ")+Zero(Total),119,104,16,Teal,2,1,94);
    Label(Metadata(Shot),197,103,17,Paper,2,0,Total>1?X-720:X-490);
    if(Total>1 && Record.available && Button(Compare?TEXT("Single view"):TEXT("Compare"),X-428,93,112,42,Compare?2:0))
    {
        if(Compare) { Compare=false; ReferenceFrame=nullptr; ReferenceIndex=-1; }
        else if(Picture) NextReference();
    }
    if(Total>1)
    {
        if(Button(TEXT("<   Previous"),X-308,93,128,42) || (Browse && Pressed(EKeys::Left)))
        { PickShot((Shot+Total-1)%Total); return; }
        if(Button(TEXT("Next   >"),X-170,93,112,42) || (Browse && Pressed(EKeys::Right)))
        { PickShot((Shot+1)%Total); return; }
    }
    if(Picture)
    {
        const FString Size=Num(Picture->GetSizeX())+TEXT(" × ")+Num(Picture->GetSizeY());
        Label((Total==1?Size+TEXT("   /   "):FString())+FString::Printf(TEXT("%.0f%%"),Glass*100),
              Total>1?X-444:X-58,105,15,Fog,2,2,Total>1?74:276);
    }
    if(!Record.available)
    {
        const bool Bumped=Record.data["bumped"].b();
        const double At=Record.data["availableAt"].n();
        Label(Bumped?TEXT("Collection preempted"):TEXT("Awaiting delivery"),X/2,H/2-65,36,Paper,1,1);
        Label(Bumped?TEXT("This order will not be delivered."):TEXT("Expected at ")+Clock(At),X/2,H/2+1,20,Fog,0,1);
        if(!Bumped && At>Game.now && At<wf::Day && Button(TEXT("Advance to delivery"),X/2-130,H/2+61,260,49,1))
        { Advance(At); return; }
        Label(Utf(Record.id),X,112,25,Teal,2);
        Label(Utf(Game.pirs[Record.pir].title),X,163,19,Paper,1,0,Width);
        if(Button(TEXT("Plan another collection"),X,216,Width,46)) { Pir=Record.pir; Page=Screen::Plan; }
        return;
    }
    if(Picture)
    {
        const double Aspect=double(Picture->GetSizeX())/Picture->GetSizeY();
        const double FrameW=Compare?(AreaW-16)*.5:AreaW;
        const double FrameH=Compare?AreaH-112:AreaH;
        const double D=FMath::Min(FrameW,FrameH*Aspect), E=D/Aspect;
        const double Left=30+(FrameW-D)*.5, Top=154+(AreaH-E)*.5;
        if(Pressed(EKeys::Equals) || Pressed(EKeys::Add)) Glass=FMath::Min(32.f,Glass*1.5f);
        if(Pressed(EKeys::Hyphen) || Pressed(EKeys::Subtract)) Glass=FMath::Max(1.f,Glass/1.5f);
        if(Pressed(EKeys::Zero) || Pressed(EKeys::NumPadZero)) { Glass=1; Focus={.5,.5}; }
        const int DX=int(Pressed(EKeys::Right))-int(Pressed(EKeys::Left));
        const int DY=int(Pressed(EKeys::Down))-int(Pressed(EKeys::Up));
        if(Glass>1.f && (DX || DY)) Focus+=FVector2D(60.*DX/D,60.*DY/E)/(Glass*S);
        if(Inside(Left,Top,D,E))
        {
            const float Before=Glass;
            if(Pressed(EKeys::MouseScrollUp)) Glass=FMath::Min(32.f,Glass*1.25f);
            if(Pressed(EKeys::MouseScrollDown)) Glass=FMath::Max(1.f,Glass/1.25f);
            // Keep the inspected ground point under the pointer until the
            // edge of the source image is reached. B uses the same UVs.
            Focus+=FVector2D((MX-Left)/D-.5,(MY-Top)/E-.5)*(1./Before-1./Glass);
        }
        if(Dragging && PlayerOwner->IsInputKeyDown(EKeys::LeftMouseButton))
        {
            Focus-=FVector2D((MX-Previous.X)/D,(MY-Previous.Y)/E)/Glass;
            Previous={MX,MY};
        }
        else Dragging=false;
        const double R=.5/Glass;
        Focus.X=FMath::Clamp(Focus.X,R,1-R); Focus.Y=FMath::Clamp(Focus.Y,R,1-R);
        const auto Mount=[&](UTexture2D* Frame,float L,float T,float DimsX,float DimsY,FLinearColor Bracket)
        {
            Plate(L-6,T-6,DimsX+12,DimsY+12,4,Black);
            for(int I:{-1,1}) for(int J:{-1,1})
            {
                const float U=L+(I>0?DimsX+4:-4), V=T+(J>0?DimsY+4:-4);
                Stroke(U,V,U-I*13,V,Bracket,1.4f);
                Stroke(U,V,U,V-J*13,Bracket,1.4f);
            }
            DrawTexture(Frame,L*S,T*S,DimsX*S,DimsY*S,Focus.X-R,Focus.Y-R,2*R,2*R,FLinearColor::White,BLEND_Opaque);
        };
        Mount(Picture,Left,Top,D,E,Teal);
        if(Compare)
        {
            const double Right=46+FrameW;
            const double RefAspect=double(ReferenceFrame->GetSizeX())/ReferenceFrame->GetSizeY();
            const double RefW=FMath::Min(FrameW,FrameH*RefAspect);
            const double RefH=RefW/RefAspect;
            const double Row=154+(AreaH-FMath::Max(E,RefH))*.5-40;
            Mount(ReferenceFrame,Right+(FrameW-RefW)*.5,154+(AreaH-RefH)*.5,RefW,RefH,Ice);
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
            if(Work.Fixing) { WriteFix(UV,Aspect); return; }
            if(Measuring)
            {
                if(NMarks>=2) NMarks=0;
                Marks[NMarks++]=UV;
                if(NMarks==2)
                {
                    Meters=GroundDistance(PhotoName(Slot,Shot)+TEXT(".view"),Aspect,Marks[0],Marks[1]);
                    if(Meters>=0) ++Work.Measurements;
                }
            }
            else { Dragging=true; Previous={MX,MY}; }
        }
        FVector2D Handles[2];
        bool Visible[2]={};
        for(int I=0;I<NMarks;++I)
        {
            const auto V=(Marks[I]-Focus)*Glass+FVector2D(.5);
            Visible[I]=V.X>=0 && V.Y>=0 && V.X<=1 && V.Y<=1;
            Handles[I]=FVector2D(Left+V.X*D,Top+V.Y*E);
        }
        if(Visible[0] && Visible[1])
        {
            Stroke(Handles[0].X,Handles[0].Y,Handles[1].X,Handles[1].Y,Black,3.6f);
            Stroke(Handles[0].X,Handles[0].Y,Handles[1].X,Handles[1].Y,Gold,1.6f);
        }
        for(int I=0;I<NMarks;++I) if(Visible[I])
        {
            const auto& P=Handles[I];
            Disc(P.X,P.Y,7.5f,Black);
            Ring(P.X,P.Y,5.5f,Gold,1.8f);
            Disc(P.X,P.Y,1.2f,Paper);
        }
    }
    else Label(TEXT("Original image file unavailable"),X/2,H/2,20,Gold,1,1);
    if(Button(TEXT("–"),31,H-161,50,43)) Glass=FMath::Max(1.f,Glass/1.5f);
    if(Button(TEXT("+"),86,H-161,50,43)) Glass=FMath::Min(32.f,Glass*1.5f);
    if(Button(TEXT("Fit"),141,H-161,68,43)) { Glass=1; Focus={.5,.5}; }
    if(Button(TEXT("Measure"),218,H-161,108,43,Measuring?2:0) ||
       (!Work.Editor && PlayerOwner->WasInputKeyJustPressed(EKeys::M)))
    { Measuring=!Measuring; Work.Fixing=false; Work.Tone=false; NMarks=0; }
    if(Button(TEXT("Adjust"),333,H-161,91,43,Work.Tone?2:0))
    { Work.Tone=!Work.Tone; Measuring=false; Work.Fixing=false; NMarks=0; }
    FString Help=Compare?TEXT("Pan A and zoom both views together."):TEXT("+ / – zoom    0 fit    Arrows pan");
    if(Measuring)
    {
        Help=NMarks==1?TEXT("Select the second ground point."):Compare?TEXT("Mark two ground points on A."):TEXT("Select the first ground point.");
        if(NMarks==2 && Picture)
        {
            const double Bearing=SheetBearing(Marks[0],Marks[1],double(Picture->GetSizeX())/Picture->GetSizeY());
            Help=Meters>=0 ? FString::Printf(TEXT("~ %.1f m   /   %03.0f° true"),Meters,Bearing) : FString(TEXT("Ground distance unavailable."));
        }
    }
    if(Work.Tone)
    {
        const double OldExposure=Work.Exposure, OldContrast=Work.Contrast;
        if(Button(TEXT("–"),434,H-161,35,43)) Work.Exposure=FMath::Max(-2.,Work.Exposure-.1);
        Label(FString::Printf(TEXT("%+.1f EV"),Work.Exposure),514,H-148,15,Fog,2,1);
        if(Button(TEXT("+"),558,H-161,35,43)) Work.Exposure=FMath::Min(2.,Work.Exposure+.1);
        if(Button(TEXT("–"),605,H-161,35,43)) Work.Contrast=FMath::Max(-80.,Work.Contrast-5);
        Label(FString::Printf(TEXT("C %+.0f"),Work.Contrast),680,H-148,15,Fog,2,1);
        if(Button(TEXT("+"),718,H-161,35,43)) Work.Contrast=FMath::Min(120.,Work.Contrast+5);
        if(Button(TEXT("Reset"),761,H-161,74,43)) Work.Exposure=Work.Contrast=0;
        if(Work.Exposure!=OldExposure || Work.Contrast!=OldContrast) AdjustPicture();
    }
    else
    {
        if(Work.Fixing) Help=TEXT("Click the subject in frame A.");
        Label(Help,441,H-149,16,Measuring?Gold:Fog,Measuring?5:0,0,Total>1?AreaW-527:AreaW-426);
        if(Total>1 && Button(TEXT("Next PIR"),X-161,H-161,102,43))
        {
            for(int I=1;I<Total;++I)
            {
                const int Other=(Shot+I)%Total;
                if(Game.shots[Other].pir!=Record.pir){ PickShot(Other); return; }
            }
            Say(TEXT("No other requirement has imagery yet."));
        }
    }
    DrawWorksheet(X,Width);
}

void ACoralHUD::Export()
{
    if(Game.now<wf::Day) return;
    if(!Debrief.object()) Debrief=Game.request(wf::obj({{"op","assess"},{"t",Game.now}}));
    const auto Events=Game.request(wf::obj({{"op","events"},{"limit",int(Game.state["eventCount"].n())},{"t",Game.now}}));
    FString Data=TEXT("WATCHFLOOR    /    OPERATION CORAL SENTRY\n")+Game.rules.epoch+TEXT("   Seed ")+Num(Game.seed)+
        TEXT("\n")+Num(Game.score())+TEXT(" / 100    ")+Debrief["band"].str()+TEXT("\n");
    for(auto Item:Debrief["components"].items()) Data+=TEXT("\n")+Item["key"].str()+TEXT("    ")+Item["points"].str()+TEXT(" / ")+Item["weight"].str()+TEXT("    ")+Item["detail"].str();
    for(auto Row:Debrief["requirements"].items()) {
        auto P=Row["pir"];
        Data+=TEXT("\n\n")+P["id"].str()+TEXT("    ")+P["question"].str()+TEXT("\n")+P["truth"].str()+TEXT("\n")+Row["delivery"].str();
        for(auto Note:Row["review"]["notes"].items()) Data+=TEXT("\n")+Note.str();
        for(auto Report:Row["reports"].items()) Data+=TEXT("\n\n")+Report["text"].str();
    }
    Data+=TEXT("\n\nActivity log\n");
    for(int I=Events["events"].count()-1;I>=0;--I) {
        auto E=Events["events"][I];
        Data+=Clock(E["t"].n())+TEXT("    ")+E["title"].str()+TEXT("\n")+E["text"].str()+TEXT("\n");
    }
    const auto Reply=Game.request(wf::obj({{"op","outbrief"},{"t",Game.now}}));
    const FString PageText=Reply["html"].str();
    if(!Reply["ok"].b() || PageText.IsEmpty()) { Say(TEXT("Could not prepare the outbrief.")); return; }
    // Preserve the original filenames for the first export. Subsequent sets
    // use a shared suffix even if just one of the old files remains.
    const FString Title=TEXT("Watchfloor-outbrief-seed")+Num(Game.seed);
    const auto Present=[&](const FString& Name) {
        return FPaths::FileExists(Slot/Name) || FPaths::DirectoryExists(Slot/Name);
    };
    const bool Repeat=Present(TEXT("Debrief.txt")) || Present(TEXT("Assessment.json")) || Present(Title+TEXT(".html"));
    const FString Suffix=Repeat ? TEXT("-")+FGuid::NewGuid().ToString(EGuidFormats::Digits) : FString();
    const auto StoreNew=[&](const FString& Name,const FString& Body) {
        const FString Path=IFileManager::Get().ConvertToAbsolutePathForExternalAppForWrite(*(Slot/Name));
        const FTCHARToUTF8 Bytes(*Body,Body.Len());
        return WatchExport::WriteOnce(TCHAR_TO_UTF8(*Path),Bytes.Get(),Bytes.Length());
    };
    const bool Saved=StoreNew(TEXT("Debrief")+Suffix+TEXT(".txt"),Data) &&
        StoreNew(TEXT("Assessment")+Suffix+TEXT(".json"),Debrief.dump()) &&
        StoreNew(Title+Suffix+TEXT(".html"),PageText);
    Say(Saved?TEXT("HTML, debrief and scoring details saved in this watch."):TEXT("Export incomplete. Check the watch folder."));
}

void ACoralHUD::DrawEnd()
{
    if(!Debrief.object()) Debrief=Game.request(wf::obj({{"op","assess"},{"t",Game.now}}));
    const float X=W/2-597;
    Label(TEXT("DAY 02    /    0000Z     +     ")+Game.rules.epoch.Left(10)+TEXT("    /    SEED ")+Num(Game.seed),X,62,15,Teal,2);
    Label(TEXT("Watch complete"),X,101,48,Paper,3);
    Label(Num(Game.score())+TEXT(" / 100"),X+1194,95,44,Teal,2,2);
    Label(Debrief["band"].str(),X+1194,153,18,Fog,1,2);
    if(Button(TEXT("Requirements"),X,195,212,43,OutTab==0?2:0)) OutTab=0;
    if(Button(TEXT("Scoring criteria"),X+218,195,212,43,OutTab==1?2:0)) OutTab=1;
    if(OutTab==1) {
        int I=0;
        for(auto Item:Debrief["components"].items()) {
            const float Top=266+I++*50;
            const float RateValue=FMath::Clamp(float(Item["rate"].n()),0.f,1.f);
            Label(Item["key"].str().ToUpper(),X,Top,15,Paper,2);
            Fill(X+164,Top+7,140,5,Rule); Fill(X+164,Top+7,140*RateValue,5,Teal);
            Label(FString::Printf(TEXT("%4.1f / %2d"),Item["points"].n(),int(Item["weight"].n())),X+330,Top,16,Teal,2);
            Label(Item["detail"].str(),X+455,Top,16,Fog,0,0,740);
        }
    } else {
        auto Rows=Debrief["requirements"];
        for(int I=0;I<Rows.count();++I) {
            const auto Row=Rows[I]; const float Top=263+I*56;
            const auto P=Row["pir"];
            Fill(X,Top,601,53,OutRow==I?Raised:Panel);
            Label(P["id"].str(),X+14,Top+16,15,OutRow==I?Teal:Paper,2);
            Label(P["title"].str(),X+93,Top+15,16,Paper,1,0,289);
            Label(Row["delivery"].str(),X+581,Top+16,15,Row["timeliness"].n()?Teal:Gold,0,2,185);
            if(Tap(X,Top,601,53)) OutRow=I;
        }
        const auto Row=Rows[OutRow], P=Row["pir"];
        float Top=268;
        auto Paragraph=[&](FString Body,FLinearColor Tint) {
            Body.ReplaceInline(TEXT("\n"),TEXT(" "));
            while(!Body.IsEmpty() && Top<713) {
                int Cut=FMath::Min(63,Body.Len());
                if(Body.Len()>Cut) {
                    int Split=Body.Left(Cut).Find(TEXT(" "),ESearchCase::CaseSensitive,ESearchDir::FromEnd);
                    if(Split>3) Cut=Split;
                }
                Label(Body.Left(Cut),X+646,Top,17,Tint,0,0,540); Top+=24;
                Body=Body.Mid(Cut).TrimStart();
            }
            Top+=18;
        };
        Paragraph(P["question"].str(),Paper);
        Paragraph(P["truth"].str(),Teal);
        Paragraph(TEXT("Evidence    /    ")+Row["state"]["state"].str()+TEXT("     •     ")+Num(Row["shots"].count())+TEXT(" images"),Fog);
        for(auto Note:Row["review"]["notes"].items()) Paragraph(Note.str(),Gold);
    }
    Stroke(X,730,X+1194,730,Rule);
    if(Button(TEXT("Export debrief"),X,762,227,54)) Export();
    if(Button(TEXT("Review watch"),X+239,762,227,54)) { OpenLogTab(0); ReviewTime(wf::Day-1); }
    if(Button(TEXT("Return to briefing"),X+938,762,256,54,1,18)) { SaveGame(); Page=Screen::Brief; }
}
