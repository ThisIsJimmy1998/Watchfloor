#include "CoralHUD.h"
#include "Palette.h"
#include "Sites.h"
#include "OutbriefFile.h"
#include "Engine/Texture2D.h"
#include "GameFramework/PlayerController.h"
#include "ImageUtils.h"
#include "ImageCore.h"
#include "IImageWrapperModule.h"
#include "Async/Async.h"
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
// Standard watch clocks stop at 24:00Z, but a vendor can quote a
// delivery on the following day. Keep that time separate from watch time.
FString DeliveryStamp(double T,bool Compact=false)
{
    const double Local=FMath::Fmod(T,wf::Day);
    return (T>=wf::Day?FString(TEXT("D2 ")):FString())+(Compact?Hm(Local):Clock(Local));
}
FString PhotoName(const FString& Slot,int Index)
{
    return Slot/FString::Printf(TEXT("Frame-%04d.png"),Index+1);
}
// A receipt can shrink a 4K exposure by more than 20:1 on each axis.
// Align both edges to the viewport before filtering so each tile sample
// lands on exactly one pixel. The full-resolution image remains separate.
FIntRect ReceiptBox(float Width,float Height,float Scale,int SourceWidth,int SourceHeight)
{
    const float Ratio=float(SourceWidth)/FMath::Max(SourceHeight,1);
    const float D=FMath::Min(76.f,42.f*Ratio),E=D/Ratio;
    const float X=Width*.5f-180.f,Y=Height-117.f;
    return FIntRect(FMath::RoundToInt((X-D*.5f)*Scale),FMath::RoundToInt((Y-E*.5f)*Scale),
                    FMath::RoundToInt((X+D*.5f)*Scale),FMath::RoundToInt((Y+E*.5f)*Scale));
}
UTexture2D* LoadFrame(const FString& Slot,int Index)
{
    TArray<uint8> Bytes;
    if (!FFileHelper::LoadFileToArray(Bytes,*PhotoName(Slot,Index)) || Bytes.IsEmpty()) return nullptr;
    return FImageUtils::ImportBufferAsTexture2D(Bytes);
}

FString RulerCaption(double Length,double Bearing)
{
    const FString Span=Length>=1000. ? FString::Printf(TEXT("%.2f km"),Length*.001) :
        Length>=20. ? FString::Printf(TEXT("%d m"),FMath::RoundToInt32(Length)) :
        FString::Printf(TEXT("%.1f m"),Length);
    return Span+FString::Printf(TEXT(" · %03d°"),FMath::RoundToInt32(Bearing)%360);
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
    // Validate the complete title entry before creating a slot or narrowing to int.
    const bool Manual=!Resume && !SeedText.IsEmpty();
    const int64 Entered=Manual?FCString::Atoi64(*SeedText):0;
    if(Manual && (Entered<1 || Entered>2147483646))
    { SeedEdit=true; Say(TEXT("Enter a seed from 1 to 2147483646.")); return; }
    if(!Resume) ID=FGuid::NewGuid().ToString();
    const auto Folder=Store/ID;
    IFileManager::Get().MakeDirectory(*Folder,true);
    const int Seed=Restart?Game.seed:Manual?int(Entered):Preview?ReviewSeed:FMath::RandRange(1,9999999);
    if(!Game.begin(Folder,Seed,Restart?Game.heavy:Heavy,Data,Restart)) { Say(Utf(Game.message)); return; }
    // A quick-save receipt from the old watch can outlive a fast F9 restore.
    // Retire it only after the new watch is valid, before any load warnings.
    Notice.Reset(); NotifyUntil=0;
    Shelf.ShowTheatre=Restart;
    ClearImageLibrary(); Library.Cursor=0; Library.OrderPage=INDEX_NONE; Library.Back=Screen::Plan;
    RedOrders=FRedOrders{};
    Slot=Folder; Debrief=wf::J(); Work=FWatchDesk(); OutRow=OutTab=LogOffset=0;
    Rewinding=false; ResumeRate=1;
    Started=true; Pir=0; Asset=0; Rate=Game.now>=wf::Day?0:1; Orbital=false; Standoff=false; SeedEdit=false;
    PickShot(int(Game.shots.size())-1);
    Page=Game.now>=wf::Day ? Screen::End : Screen::Desk;
    Board=FWatchBoard{};
    PanelClosed=!Shelf.ShowTheatre;
    Chart=FChart{};
    MapPreset(0);
    RestoreShelfView();
    SaveGame();
    // Resume and restored saves never replay the introductory briefing.
    if(!Resume && !MenuQA && (!Preview || MissionQA)) OpenMission(true);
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
    if(Pending>=0 || PreviewFrameHold || FScreenshotRequest::IsScreenshotRequested() || !SiteSettled(C))
    { Say(TEXT("Waiting for a stable picture.")); return; }
    // An unfilled order has a decision ID but no picture, calibration
    // file or shutter sound. Resolve it before requesting any readback.
    if(C.data["commercial"].b() && Game.capture(Asset,true))
    {
        PickShot(int(Game.shots.size())-1);
        Notify();
        return;
    }
    ExposureField=Game.exposureField(Asset);
    if(!(ExposureField>0.) || !FMath::IsFinite(ExposureField))
    { Say(TEXT("Exposure unavailable. Check the current sensor view.")); return; }
    Pending=Asset;
    // A console zoom can shift the render camera by kilometres when the
    // shutter restores the site frame. Let the new shadow and temporal
    // history settle for one eight-sample AA cycle. The clock and aim
    // remain frozen. A freshly built site also needs its first time-sliced
    // skylight update. Count the existing frames and overlap both waits
    // so an established, unzoomed view still reads back in two ticks.
    const int FrameWait=FMath::IsNearlyEqual(C.span,ExposureField,.01)?2:9;
    ShutterWait=FMath::Max(FrameWait,20-FrameAge);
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
    const FImageView Captured(Pixels.GetData(),Width,Height);
    if(Recorded)
    {
        SoundShutter();
        // A ray for each pixel intersects the local datum plane during measurement.
        Calibrated=WriteAtomic(Name+TEXT(".view"),FString::Printf(TEXT("%.9f %.9f %.9f %.9f %.9f %.9f"),
            double(Camera->GetActorLocation().Z*.01),double(LookEl),RasterFOV,double(LookAz),FocusX,FocusZ));
        PickShot(Index,&Captured);
    }
    Notify();
    if(!Calibrated) Say(TEXT("Image saved without measurement data. Check disk space."));
    else if(Recorded && CanLoad && Shot==Index)
    {
        // Confirm the saved image only after the watch and calibration writes.
        if(Game.shots[Index].available && Picture) {
            const auto Box=ReceiptBox(W,H,S,Width,Height);
            if(Box.Width()>0 && Box.Height()>0) {
                FImage Tile;
                FImageCore::ResizeImageAllocDest(Captured,Tile,Box.Width(),Box.Height(),
                    FImageCore::EResizeImageFilter::Box);
                ReceiptPreview=FImageUtils::CreateTexture2DFromImage(Tile);
            }
        }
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
        const auto Box=ReceiptBox(W,H,S,Picture->GetSizeX(),Picture->GetSizeY());
        DrawTexture(ReceiptPreview?ReceiptPreview.Get():Picture.Get(),Box.Min.X,Box.Min.Y,Box.Width(),Box.Height(),
                    0,0,1,1,FLinearColor::White,BLEND_Opaque);
        if(Button(TEXT("Exploit it now"),X+326,Y+10,116,39,2,15))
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
        if(!Record.available) Label(TEXT("ETA  ")+DeliveryStamp(Record.data["availableAt"].n(),true),X+438,Y+20,15,Gold,2,2,118);
    }
    FString Caption=ReceiptID+(Record.available?TEXT("  /  Saved"):TEXT("  /  Ordered"));
    if(Record.available && Record.pir>=0 && Record.pir<int(Game.pirs.size()))
        Caption+=TEXT("  ·  ")+Utf(Game.pirs[Record.pir].id);
    Label(Caption,X+98,Y+8,16,Accent,5,0,222);
    Label(Utf(Game.assets[Asset].id)+TEXT("  ")+Utf(wf::name(Record.camera.mode))+TEXT("  ")+
        Clock(Record.time),X+98,Y+31,14,Paper,2,0,226);
    Fill(X+9,Y+57,434.f*FMath::Clamp(1.f-Age/3.2f,0.f,1.f),2,Accent);
}

#include "ImageLibrary.inl"

void ACoralHUD::PickShot(int Index,const FImageView* Fresh)
{
    ReceiptID.Reset(); ReceiptPreview=nullptr;
    if(Page==Screen::Library)
    {
        if(Work.Directory!=Slot) { Work=FWatchDesk{}; Work.Directory=Slot; }
        Work.BackToLibrary=true;
    }
    Work.Tone=Work.Keys=Work.Fixing=false;
    Work.FixGesture.Cancel();
    Rulers.Reset(); DrawingRule=false; Work.ImageID.Reset();
    Work.NativePixels=false; Shot=Index; Glass=1; NMarks=0; Measuring=false; Focus={.5,.5}; Dragging=false;
    Work.DraggingReference.Reset();
    Picture=nullptr; Compare=false; ReferenceIndex=-1; ReferenceFrame=nullptr;
    if(Index<0 || Index>=int(Game.shots.size())) { Shot=-1; return; }
    const auto& Record=Game.shots[Index];
    Estimate=Record.estimate; Pir=Record.pir;
    if(Record.available) {
        // An immediate release is already in memory, exactly as submitted
        // to the PNG writer. Avoid a second disk read and full-size decode.
        if(Fresh) Picture=FImageUtils::CreateTexture2DFromImage(*Fresh);
        if(!Picture) Picture=LoadFrame(Slot,Index);
    }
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
        Label(TEXT("No exposures yet"),W/2,310,37,Paper,1,1);
        Label(TEXT("Open a sensor with a PIR in reach and press C to take an exposure."),W/2,382,19,Fog,0,1);
        if(Button(TEXT("Tasking & Sensors"),W/2-120,464,240,54,1,18)) { Page=Screen::Plan; PanelClosed=false; Chart.Expanded=false; Board.Scroll=0; }
        return;
    }
    const auto& Record=Game.shots[Shot];
    if(!Record.available)
    {
        Work.Tone=Work.Keys=Work.Fixing=false;
        Rulers.Reset(); DrawingRule=false; NMarks=0; Measuring=false;
        Work.ImageID.Reset();
        Picture=nullptr; ReferenceFrame=nullptr; Compare=false;
    }
    else if(Work.ImageID!=Utf(Record.id))
    {
        Work.ImageID=Utf(Record.id); Work.Fixing=Work.Keys=Work.Tone=Work.NativePixels=false;
        Work.LastFixQuery=-1; Work.Observation=Work.KeysOffset=Work.Measurements=0;
        Work.Exposure=Work.Contrast=0;
        if(!Picture) Picture=LoadFrame(Slot,Shot);
        Work.Sheet=Game.request(wf::obj({{"op","worksheet"},{"imageData",true},{"shot",Record.id},{"t",Game.now}}));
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
    if(!Compare || !PlayerOwner->IsInputKeyDown(EKeys::LeftMouseButton)) Work.DraggingReference.Reset();
    const int Total=int(Game.shots.size());
    const auto Pressed=[this](FKey Key) { return ReviewKey(Key); };
    // At fit, left and right retain their existing frame shortcuts.
    // At magnification the imagery keys pan A and any linked reference.
    const bool Browse=!Work.Tone && (!Picture || Glass<=1.f);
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
                Work.DraggingReference.Reset();
                ReferenceFrame=Loaded;
                ReferenceIndex=Candidate;
                Compare=true;
                return;
            }
        }
        Say(TEXT("Collect another image for this PIR to compare."));
    };
    auto Metadata=[&](int I)
    {
        const auto& Photo=Game.shots[I];
        return Utf(Game.assets[Photo.asset].id)+TEXT("   ")+Utf(wf::name(Photo.camera.mode))+TEXT("   ")+Clock(Photo.time);
    };
    // Exposure metadata stays outside the image at every zoom level.
    if(Tap(30,93,146,42)) { OpenImageLibrary(); return; }
    Plate(30,93,146,42,5,Inside(30,93,146,42)?Ink(0x205250):Ink(0x113435));
    Stroke(42,108,42,122,Teal,1.4f);
    Stroke(42,122,59,122,Teal,1.4f);
    Plate(45,105,18,14,2,Teal);
    Plate(46.5,106.5,15,11,1,Panel);
    Disc(57.5f,110,1.4f,Teal);
    Stroke(47,116,51,112,Teal,1.3f); Stroke(51,112,56,117,Teal,1.3f);
    Label(TEXT("Library   L"),119,96,14,Teal,1,1,94);
    Label(Zero(Shot+1)+TEXT(" / ")+Zero(Total),119,113,13,Paper,2,1,98);
    // At 16:10 the transport leaves just 202 logical pixels beside Library.
    // Keep the timestamp readable and clear of the zoom readout.
    const float HeadRoom=Total>1?X-720:X-490;
    const FString Stamp=Metadata(Shot);
    if(Total>1 && TextWidth(Stamp,17,2)>HeadRoom)
    {
        Label(Utf(Game.assets[Record.asset].id)+TEXT("   ")+Utf(wf::name(Record.camera.mode)),197,93,16,Paper,2,0,HeadRoom);
        Label(Clock(Record.time),197,115,15,Fog,2,0,HeadRoom);
    }
    else Label(Stamp,197,103,17,Paper,2,0,HeadRoom);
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
        const FString ZoomText=Work.NativePixels?(Compare?TEXT("A 1:1"):TEXT("1:1")):
            Glass<=1.f?TEXT("Fit"):FString::Printf(TEXT("%.1f×"),Glass);
        Label((Total==1?Size+TEXT("   /   "):FString())+ZoomText,
              Total>1?X-444:X-58,105,15,Fog,2,2,Total>1?74:276);
    }
    if(!Record.available)
    {
        const bool Bumped=Record.data["bumped"].b();
        const double At=Record.data["availableAt"].n();
        Label(Bumped?TEXT("Order preempted"):TEXT("On order"),X/2,H/2-65,36,Paper,1,1);
        Label(Bumped?TEXT("This order will not be delivered."):TEXT("Delivery   ")+DeliveryStamp(At),X/2,H/2+1,20,Fog,0,1);
        if(!Bumped && At>Game.now && At<wf::Day && Button(TEXT("Advance to delivery"),X/2-130,H/2+61,260,49,1))
        { Advance(At); return; }
        Label(Utf(Record.id),X,112,25,Teal,2);
        Label(Utf(Game.pirs[Record.pir].title),X,163,19,Paper,1,0,Width);
        if(Button(TEXT("Tasking & Sensors"),X,216,Width,46)) { Pir=Record.pir; Page=Screen::Plan; PanelClosed=false; Chart.Expanded=false; Board.Scroll=0; }
        return;
    }
    auto Magnify=[&](float Value)
    {
        Work.NativePixels=false;
        Glass=FMath::Clamp(Value,1.f,32.f);
    };
    auto FitImage=[&]{ Magnify(1.f); Focus={.5,.5}; };
    if(Picture)
    {
        const double Aspect=double(Picture->GetSizeX())/Picture->GetSizeY();
        const double FrameW=Compare?(AreaW-16)*.5:AreaW;
        const double FrameH=Compare?AreaH-112:AreaH;
        if(Pressed(EKeys::Equals) || Pressed(EKeys::Add)) Magnify(Glass*1.5f);
        if(Pressed(EKeys::Hyphen) || Pressed(EKeys::Subtract)) Magnify(Glass/1.5f);
        if(Pressed(EKeys::Zero) || Pressed(EKeys::NumPadZero)) FitImage();
        // A true one-to-one view maps saved pixels to physical display
        // pixels, including after a window resize or opening comparison.
        const double Natural=double(Picture->GetSizeX())/S;
        const double FitWidth=FMath::Min(FrameW,FrameH*Aspect);
        const double D=Work.NativePixels?FMath::Min(FitWidth,Natural):FitWidth, E=D/Aspect;
        if(Work.NativePixels) Glass=float(Natural/D);
        auto Aligned=[&](double Position) {
            return Work.NativePixels && D==Natural?FMath::RoundToDouble(Position*S)/S:Position;
        };
        const double Left=Aligned(30+(FrameW-D)*.5), Top=Aligned(154+(AreaH-E)*.5);
        const int DX=int(Pressed(EKeys::Right))-int(Pressed(EKeys::Left));
        const int DY=int(Pressed(EKeys::Down))-int(Pressed(EKeys::Up));
        // D and E are logical pixels. Dividing by the display scale again
        // would reduce a 60-pixel arrow step to 25 at UHD.
        if(!Work.Tone && Glass>1.f && (DX || DY)) Focus+=FVector2D(60.*DX/D,60.*DY/E)/Glass;
        if(Inside(Left,Top,D,E))
        {
            const float Before=Glass;
            if(Pressed(EKeys::MouseScrollUp)) Magnify(Glass*1.25f);
            if(Pressed(EKeys::MouseScrollDown)) Magnify(Glass/1.25f);
            // Keep the inspected ground point under the pointer until the
            // edge of the source image is reached.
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
        if(Work.NativePixels)
        {
            // Match source and destination texel centres. Keep cursor
            // coordinates and saved ruler endpoints in this same transform.
            auto Snap=[&](double UV,double Centre,int Pixels)
            {
                return FMath::Clamp((FMath::RoundToDouble(UV*Pixels-Centre*S)+Centre*S)/Pixels,R,1.-R);
            };
            Focus.X=Snap(Focus.X,Left+D*.5,Picture->GetSizeX());
            Focus.Y=Snap(Focus.Y,Top+E*.5,Picture->GetSizeY());
        }
        const auto Mount=[&](UTexture2D* Frame,float L,float T,float DimsX,float DimsY,FLinearColor Bracket,
                             FVector2D Centre,double Half)
        {
            Plate(L-6,T-6,DimsX+12,DimsY+12,4,Black);
            for(int I:{-1,1}) for(int J:{-1,1})
            {
                const float U=L+(I>0?DimsX+4:-4), V=T+(J>0?DimsY+4:-4);
                Stroke(U,V,U-I*13,V,Bracket,1.4f);
                Stroke(U,V,U,V-J*13,Bracket,1.4f);
            }
            DrawTexture(Frame,L*S,T*S,DimsX*S,DimsY*S,Centre.X-Half,Centre.Y-Half,2*Half,2*Half,FLinearColor::White,BLEND_Opaque);
        };
        Mount(Picture,Left,Top,D,E,Teal,Focus,R);
        if(Compare)
        {
            const double Right=46+FrameW;
            const double RefAspect=double(ReferenceFrame->GetSizeX())/ReferenceFrame->GetSizeY();
            const double RefW=FMath::Min(FrameW,FrameH*RefAspect);
            const double RefH=RefW/RefAspect;
            const double Row=154+(AreaH-FMath::Max(E,RefH))*.5-40;
            const double RefLeft=Right+(FrameW-RefW)*.5,RefTop=154+(AreaH-RefH)*.5;
            const FString ID=Utf(Game.shots[ReferenceIndex].id);
            auto& Crops=Work.ReferenceCrops;
            const auto* SavedCrop=Crops.Find(ID);
            bool Linked=SavedCrop==nullptr;
            auto Current=Linked?FWatchDesk::FCrop{Focus,Glass}:*SavedCrop;
            if(Button(Linked?TEXT("Linked"):TEXT("Link to A"),Right+FrameW-218,Row-9,98,34,Linked?2:0,15))
            {
                Linked=!Linked;
                Current={Focus,Glass};
                Work.DraggingReference.Reset();
                if(Linked) Crops.Remove(ID);
            }
            if(Inside(RefLeft,RefTop,RefW,RefH) && !Dragging && !DrawingRule)
            {
                const int Wheel=int(Pressed(EKeys::MouseScrollUp))-int(Pressed(EKeys::MouseScrollDown));
                if(Wheel)
                {
                    Current.ZoomAt({(MX-RefLeft)/RefW-.5,(MY-RefTop)/RefH-.5},Wheel>0?1.25f:.8f);
                    Linked=false;
                }
                if(Current.Scale>1.f && Tap(RefLeft,RefTop,RefW,RefH))
                {
                    Previous={MX,MY};
                    Work.DraggingReference=ID;
                }
            }
            if(Work.DraggingReference==ID && (MX!=Previous.X || MY!=Previous.Y))
            {
                Current.Centre-=FVector2D((MX-Previous.X)/RefW,(MY-Previous.Y)/RefH)/Current.Scale;
                Current.Limit();
                Previous={MX,MY};
                Linked=false;
            }
            if(!Linked) Crops.Add(ID,Current);
            Mount(ReferenceFrame,RefLeft,RefTop,RefW,RefH,Ice,Current.Centre,.5/Current.Scale);
            Label(TEXT("A    /    FRAME ")+Zero(Shot+1)+TEXT("    /    EVIDENCE"),30,Row,15,Teal,2);
            const FString Detail=Linked?TEXT("REFERENCE"):FString::Printf(TEXT("%.2f×"),Current.Scale);
            Label(TEXT("B  /  FRAME ")+Zero(ReferenceIndex+1)+TEXT("   /   ")+Detail,Right,Row,15,Ice,2,0,FrameW-224);
            if(OtherExposure(ReferenceIndex)!=ReferenceIndex && Button(TEXT("Cycle B"),X-172,Row-9,114,34))
            { NextReference(); return; }
            const double Base=154+(AreaH+FMath::Max(E,RefH))*.5+14;
            Label(Metadata(Shot),30,Base,15,Fog,2,0,FrameW);
            Label(Metadata(ReferenceIndex),Right,Base,15,Fog,2,0,FrameW);
        }
        const FVector2D CursorUV=Focus+FVector2D((MX-Left)/D-.5,(MY-Top)/E-.5)/Glass;
        auto FinishRule=[&](const FVector2D& UV)
        {
            DrawingRule=false;
            if((UV-Marks[0]).Size()<=.004) return;
            Marks[1]=UV; NMarks=2;
            double Bearing;
            if(!Work.RulerView.Measure(Aspect,Marks[0],Marks[1],Meters,Bearing)) { Meters=-1; return; }
            if(Rulers.Num()>=8) Rulers.RemoveAt(0);
            Rulers.Add(FRuler{Marks[0],Marks[1],Meters,Bearing});
            Work.Measurements=Rulers.Num();
        };
        if(Tap(Left,Top,D,E))
        {
            if(Work.Fixing && !BlockReviewKeys) Work.FixGesture.Press(Shot,MX,MY);
            if(Measuring)
            {
                if(NMarks==1) FinishRule(CursorUV);
                else
                {
                    Work.RulerView.Read(PhotoName(Slot,Shot));
                    Marks[0]=CursorUV; NMarks=1; DrawingRule=true;
                }
            }
            else { Dragging=true; Previous={MX,MY}; }
        }
        // A pointer drag can inspect the image while the fix tool is
        // armed. Write only on a matching release inside this exposure.
        if(Work.Fixing && PlayerOwner->WasInputKeyJustReleased(EKeys::LeftMouseButton) &&
           Work.FixGesture.Release(Shot,MX,MY,Inside(Left,Top,D,E)))
        {
            Dragging=false;
            WriteFix(CursorUV,Aspect);
            return;
        }
        if(Measuring && DrawingRule && !PlayerOwner->IsInputKeyDown(EKeys::LeftMouseButton))
        {
            DrawingRule=false;
            if(Inside(Left,Top,D,E)) FinishRule(CursorUV);
        }
        const auto ScreenPoint=[&](FVector2D UV)
        {
            const auto V=(UV-Focus)*Glass+FVector2D(.5);
            return FVector2D(Left+V.X*D,Top+V.Y*E);
        };
        const auto InsideFrame=[&](const FVector2D& P)
        { return P.X>=Left && P.X<=Left+D && P.Y>=Top && P.Y<=Top+E; };
        auto Handle=[&](FVector2D P)
        {
            if(!InsideFrame(P)) return;
            Disc(P.X,P.Y,6,Black); Ring(P.X,P.Y,4.5,Gold,1.6f); Disc(P.X,P.Y,1.2f,Paper);
        };
        auto Line=[&](FVector2D A,FVector2D B)
        {
            const FVector2D Delta=B-A;
            double First=0,Last=1;
            const auto Clip=[&](double From,double Step,double Min,double Max)
            {
                if(FMath::Abs(Step)<1.e-10) return From>=Min && From<=Max;
                const double M=(Min-From)/Step,N=(Max-From)/Step;
                First=FMath::Max(First,FMath::Min(M,N)); Last=FMath::Min(Last,FMath::Max(M,N));
                return First<=Last;
            };
            if(!Clip(A.X,Delta.X,Left,Left+D) || !Clip(A.Y,Delta.Y,Top,Top+E)) return false;
            const auto StartPoint=A+First*Delta, EndPoint=A+Last*Delta;
            Stroke(StartPoint.X,StartPoint.Y,EndPoint.X,EndPoint.Y,Black,3.6f);
            Stroke(StartPoint.X,StartPoint.Y,EndPoint.X,EndPoint.Y,Gold,1.6f);
            return true;
        };
        if(!Work.Fixing)
        {
            const auto Annotate=[&](FVector2D A,FVector2D B,double Length,double Bearing)
            {
                const auto Middle=(A+B)*.5;
                if(!InsideFrame(Middle)) return;
                const FString Summary=RulerCaption(Length,Bearing);
                const double Pad=FMath::Min(D*.5,TextWidth(Summary,14,2)*.5+9);
                const double LabelX=FMath::Clamp(Middle.X,Left+Pad,Left+D-Pad);
                const double LabelY=FMath::Clamp(Middle.Y-37.,Top,Top+E-24.);
                Plate(LabelX-Pad,LabelY,Pad*2,24,4,Ink(0x06111a,.91f));
                Label(Summary,LabelX,LabelY+3,14,Gold,2,1,2*Pad-8);
            };
            for(const FRuler& Ruler:Rulers)
            {
                const auto A=ScreenPoint(Ruler.A), B=ScreenPoint(Ruler.B);
                if(!Line(A,B)) continue;
                Handle(A); Handle(B);
                Annotate(A,B,Ruler.Length,Ruler.Bearing);
            }
            if(Measuring && NMarks==1)
            {
                const auto A=ScreenPoint(Marks[0]);
                const FVector2D B(MX,MY);
                if(Inside(Left,Top,D,E) && Line(A,B) && (CursorUV-Marks[0]).Size()>.004)
                {
                    // The draft is visual only. Only FinishRule records a line.
                    double Span,Bearing;
                    if(Work.RulerView.Measure(Aspect,Marks[0],CursorUV,Span,Bearing))
                    {
                        Handle(B);
                        Annotate(A,B,Span,Bearing);
                    }
                }
                Handle(A);
            }
        }
    }
    else Label(TEXT("Original image file unavailable"),X/2,H/2,20,Gold,1,1);
    if(Button(TEXT("–"),31,H-161,50,43)) Magnify(Glass/1.5f);
    if(Button(TEXT("+"),86,H-161,50,43)) Magnify(Glass*1.5f);
    if(Button(TEXT("Fit"),141,H-161,68,43)) FitImage();
    if(Button(TEXT("Measure"),218,H-161,108,43,Measuring?2:0) ||
       (Picture && Pressed(EKeys::M)))
    { Measuring=!Measuring; DrawingRule=false; Work.Fixing=false; Work.Tone=false; NMarks=0; }
    if(Measuring && (NMarks || !Rulers.IsEmpty()))
    {
        if(Button(TEXT("Clear"),333,H-161,91,43))
        { Rulers.Reset(); Work.Measurements=0; NMarks=0; DrawingRule=false; }
    }
    else if(Button(TEXT("Adjust"),333,H-161,91,43,Work.Tone?2:0))
    { Work.Tone=!Work.Tone; Measuring=false; Work.Fixing=false; NMarks=0; }
    FString Help;
    if(Measuring)
    {
        Help=NMarks==1?TEXT("Select the second ground point."):Compare?TEXT("Mark two ground points on A."):TEXT("Drag or pick two points.");
        if(NMarks && !Work.RulerView.Ready) Help=TEXT("No calibration");
        else if(NMarks==2 && Picture)
        {
            Help=Meters>=0 && !Rulers.IsEmpty() ? RulerCaption(Meters,Rulers.Last().Bearing)+TEXT(" true") :
                FString(TEXT("Ground distance unavailable."));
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
        const float EndTools=Total>1?X-172:X-58;
        const float SaveLeft=EndTools-(Compare?146.f:106.f);
        if(Picture)
        {
            if(Button(Compare?TEXT("Save A"):TEXT("Save chip"),SaveLeft,H-161,Compare?70:106,43,0,15))
                SaveChip(Shot);
            if(Compare && Button(TEXT("Save B"),SaveLeft+76,H-161,70,43,0,15))
                SaveChip(ReferenceIndex);
        }
        float HelpX=441;
        if(Picture && !Work.Fixing && !Measuring)
        {
            if(Button(Compare?TEXT("A  1:1"):TEXT("1:1"),433,H-161,66,43,Work.NativePixels?2:0,15))
            {
                if(Work.NativePixels) FitImage();
                else Work.NativePixels=true;
            }
            HelpX=513;
            const float Space=SaveLeft-HelpX-9;
            if(Glass<=1.f)
            {
                if(Total>1 && Space>=114) Help=Space<218?TEXT("Left/Right browse"):TEXT("Left/Right browse    + zoom");
                else Help=Space<84?TEXT("Fit"):TEXT("+ zoom in");
            }
            else if(Space<218) Help=Space<84?TEXT("Drag"):Space<138?TEXT("Drag to pan"):TEXT("Drag or use arrows");
            else if(Work.NativePixels) Help=Compare?TEXT("Frame A at actual size"):TEXT("Actual size    Drag to pan");
            else if(Compare && Work.ReferenceCrops.Contains(Utf(Game.shots[ReferenceIndex].id)))
                Help=TEXT("Pan either frame separately.");
            else Help=Compare?TEXT("Pan A to move both frames."):TEXT("+ / – zoom    0 fit    Arrows pan");
        }
        Label(Help,HelpX,H-149,16,Measuring?Gold:Fog,Measuring?5:0,0,SaveLeft-HelpX-9);
        if(Total>1 && Button(TEXT("Next PIR"),X-161,H-161,102,43))
        {
            for(int I=1;I<Total;++I)
            {
                const int Other=(Shot+I)%Total;
                if(Game.shots[Other].pir!=Record.pir){ PickShot(Other); return; }
            }
            Say(TEXT("No other PIR has imagery yet."));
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
    Data+=TEXT("\n\nWatch log\n");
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
    Say(Saved?TEXT("Outbrief and assessment saved in this watch."):TEXT("Export incomplete. Check the watch folder."));
}

#include "RedOrders.inl"

void ACoralHUD::DrawEnd()
{
    if(!Debrief.object()) Debrief=Game.request(wf::obj({{"op","assess"},{"t",Game.now}}));
    const float X=W/2-597;
    Label(TEXT("DAY 02    /    0000Z     +     ")+Game.rules.epoch.Left(10)+TEXT("    /    SEED ")+Num(Game.seed),X,62,15,Teal,2);
    Label(TEXT("End of watch · outbrief"),X,101,48,Paper,3);
    Label(Num(Game.score())+TEXT(" / 100"),X+1194,95,44,Teal,2,2);
    Label(Debrief["band"].str(),X+1194,153,18,Fog,1,2);
    if(Button(TEXT("PIRs"),X,195,212,43,OutTab==0?2:0)) OutTab=0;
    if(Button(TEXT("Scoring criteria"),X+218,195,212,43,OutTab==1?2:0)) OutTab=1;
    const bool Closed=Game.now>=wf::Day && Game.highWater>=wf::Day;
    if(Closed && Button(TEXT("OPFOR decisions"),X+436,195,212,43,OutTab==2?2:0)) OutTab=2;
    if(Closed && OutTab==2) DrawRedOrders(X);
    else if(OutTab==1) {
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
    if(Button(TEXT("Save the outbrief"),X,762,227,54)) Export();
    if(Button(TEXT("Review watch"),X+239,762,227,54))
    {
        // Each new outbrief opens on the PIRs, including after scoring review.
        OutTab=0;
        RedOrders=FRedOrders{};
        OpenLogTab(0); ReviewTime(wf::Day-1);
    }
    if(Button(TEXT("Return to briefing"),X+938,762,256,54,1,18)) { SaveGame(); Page=Screen::Brief; }
}
