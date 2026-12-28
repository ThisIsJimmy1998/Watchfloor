#include "CoralHUD.h"
#include "Palette.h"
#include "Engine/GameViewportClient.h"
#include "Engine/World.h"
#include "Engine/Texture2D.h"
#include <cmath>
#include "GameFramework/PlayerController.h"
#include "Framework/Application/SlateApplication.h"
#include "Styling/CoreStyle.h"
#include "Widgets/Input/SButton.h"
#include "Widgets/Input/SMultiLineEditableTextBox.h"
#include "Widgets/Layout/SBorder.h"
#include "Widgets/Layout/SBox.h"
#include "Widgets/SBoxPanel.h"
#include "Widgets/Text/STextBlock.h"
#include "ImageCore.h"
#include "ImageUtils.h"
#include "FrameStrip.h"
#include "OutbriefFile.h"

using namespace DeskInk;
using wf::J;
using wf::obj;

namespace {
J Values(const TArray<FString>& List)
{
    TArray<J> Entries;
    for(const auto& Item:List) Entries.Emplace(Item);
    return wf::array(Entries);
}

void Toggle(TArray<FString>& Entries,const FString& Choice)
{
    if(!Entries.Remove(Choice)) Entries.Add(Choice);
}

FString OneLine(const FString& Content)
{
    return Content.Replace(TEXT("\n"),TEXT(" ")).Replace(TEXT("\r"),TEXT(""));
}

FString FramePath(const FString& Directory,int Index)
{
    return Directory/FString::Printf(TEXT("Frame-%04d.png"),Index+1);
}

bool GroundOffset(const double (&V)[6],double Aspect,FVector2D UV,FVector2D& Out)
{
    if(Aspect<=0) return false;
    if(V[0]<=0 || V[1]>=0 || V[2]<=0 || V[2]>=180) return false;
    const double Full=2*tan(FMath::DegreesToRadians(V[2]*.5));
    const FRotator Rotation(V[1],V[3],0.);
    const FVector P=Rotation.RotateVector({1.,(UV.X-.5)*Full,(.5-UV.Y)*Full/Aspect});
    const FVector C=Rotation.Vector();
    if(P.Z>=-.001 || C.Z>=-.001) return false;
    const FVector Delta=(C/C.Z-P/P.Z)*V[0];
    Out={V[4]+Delta.Y,V[5]-Delta.X};
    return true;
}

bool ReadFrameView(const FString& File,double (&V)[6])
{
    FString Raw;
    if(!FFileHelper::LoadFileToString(Raw,*(File+TEXT(".view")))) return false;
    TArray<FString> Fields;
    Raw.ParseIntoArrayWS(Fields);
    if(Fields.Num()<6) return false;
    for(int I=0;I<6;++I)
        if(!LexTryParseString(V[I],*Fields[I]) || !FMath::IsFinite(V[I])) return false;
    return true;
}

// Convert an image pixel on the rendered ground plane back into offsets east
// and south of the frozen estimate. The view metadata is in metres and degrees.
bool FramePoint(const FString& File,double Aspect,FVector2D UV,FVector2D& Out)
{
    double V[6]{};
    return ReadFrameView(File,V) && GroundOffset(V,Aspect,UV,Out);
}

J FramePlace(const J& Ref,const FVector2D& P)
{
    // Invert the same azimuthal equidistant frame as world-frame.js.
    const double D=P.Size()/6371008.8, B=atan2(P.X,-P.Y);
    const double L=FMath::DegreesToRadians(Ref["lat"].n());
    const double Phi=asin(FMath::Clamp(sin(L)*cos(D)+cos(L)*sin(D)*cos(B),-1.,1.));
    const double Lon=Ref["lon"].n()+FMath::RadiansToDegrees(atan2(sin(B)*sin(D)*cos(L),cos(D)-sin(L)*sin(Phi)));
    return obj({{"lat",FMath::RadiansToDegrees(Phi)},{"lon",Lon}});
}

FString Receipt(J Item,double Now,double Deadline)
{
    if(Item["action"].s()=="ESCALATE") return Item["adjudication"]["label"].str(TEXT("LTIOV extension granted"));
    if(Item["action"].s()=="WITHHOLD") return TEXT("Withheld");
    const J Delivery=Item["delivery"];
    if(Delivery["status"].s()!="delivered") return TEXT("Channel down   /   not delivered");
    const double At=Delivery["at"].n();
    if(At>Now) return FString(TEXT("In transit   /   Due "))+(At>=wf::Day?TEXT("D2 "):TEXT(""))+Clock(FMath::Fmod(At,wf::Day));
    return FString(TEXT("Delivered "))+Clock(At)+(At>Deadline?TEXT("   LATE"):TEXT(""));
}
}

J FWatchDraft::Payload(const FString& Requirement) const
{
    return obj({{"pir",Requirement},{"action",Action},{"reading",Reading},{"certainty",Certainty},
                {"channel",Via},{"comment",Comment},{"limitsText",Caveats},
                {"limits",Values(Limits)},{"cites",Values(Cited)}});
}

bool ACoralHUD::ReviewKey(FKey Key) const
{
    return !Work.Editor && !Work.Dismissing && !BlockReviewKeys && PlayerOwner->WasInputKeyJustPressed(Key);
}

bool ACoralHUD::WorksheetInput()
{
    // Slate can finish the note before the input tick. Shield that whole
    // frame, including shortcuts polled later while drawing the image.
    bool Modified=false;
    if(Work.Editor || Page==Screen::Image || Page==Screen::Library)
        for(const auto& Mod:{EKeys::LeftCommand,EKeys::RightCommand,EKeys::LeftControl,EKeys::RightControl,
                             EKeys::LeftAlt,EKeys::RightAlt})
            if(PlayerOwner->IsInputKeyDown(Mod) || PlayerOwner->WasInputKeyJustReleased(Mod))
            { Modified=true; break; }
    BlockReviewKeys=Modified || Work.Editor.IsValid() || Work.Dismissing;
    if(Page!=Screen::Image || !Work.Fixing || BlockReviewKeys || MX<0 || MY<0 ||
       PlayerOwner->WasInputKeyJustPressed(EKeys::LeftMouseButton) ||
       (!PlayerOwner->IsInputKeyDown(EKeys::LeftMouseButton) &&
        !PlayerOwner->WasInputKeyJustReleased(EKeys::LeftMouseButton)))
        Work.FixGesture.Cancel();
    if(Work.Editor.IsValid())
    {
        Click=false;
        if(!Modified && PlayerOwner->WasInputKeyJustPressed(EKeys::Escape)) CloseWorksheetEditor(false);
        return true;
    }
    if(Work.Dismissing) { Work.Dismissing=false; Click=false; return true; }
    // A released first click also leaves a draft. Discard it when
    // leaving the frame without consuming Escape or closing an editor.
    if(NMarks==1 && (Page!=Screen::Image || (!Work.Tone && !Work.Keys && ReviewKey(EKeys::Escape))))
    { DrawingRule=false; NMarks=0; }
    if(Page!=Screen::Image)
    {
        Work.Fixing=false;
        Work.BackToReport=INDEX_NONE;
        Work.BackToLibrary=false;
    }
    else if(ReviewKey(EKeys::Escape))
    {
        if(Work.Tone) Work.Tone=false;
        else if(Work.Keys) Work.Keys=false;
        else if(Work.Directory==Slot && Work.BackToReport>=0 && Work.BackToReport<int(Game.pirs.size()))
        { Pir=Work.BackToReport; Page=Screen::Report; }
        else if(Work.Directory==Slot && Work.BackToLibrary) Page=Screen::Library;
        else if(Picture) { Page=Screen::Desk; PanelClosed=true; Chart.Expanded=false; }
        else return false;
        Work.FixGesture.Cancel();
        BlockReviewKeys=true; Click=false; Dragging=false;
        return true;
    }
    if(Page!=Screen::Feed) Work.LiveFixID.Reset();
    if(!Work.LiveFixID.IsEmpty() && PlayerOwner->WasInputKeyJustPressed(EKeys::Escape))
    { Work.LiveFixID.Reset(); Click=false; return true; }
    return false;
}

void ACoralHUD::CloseWorksheetEditor(bool Apply)
{
    if(!Work.Editor.IsValid()) return;
    if(Apply && Work.TextInput)
    {
        const FString Body=Work.TextInput->GetText().ToString().TrimStartAndEnd();
        if(Work.EditedKey==TEXT("Note")) Work.Findings.FindOrAdd(Work.ImageID).Note=Body;
        else if(Work.EditedKey==TEXT("Limitations")) Work.Drafts.FindOrAdd(Work.Subject).Caveats=Body;
        else Work.Drafts.FindOrAdd(Work.Subject).Comment=Body;
    }
    if(GetWorld() && GetWorld()->GetGameViewport())
        GetWorld()->GetGameViewport()->RemoveViewportWidgetContent(Work.Editor.ToSharedRef());
    Work.TextInput.Reset();
    Work.Editor.Reset();
    Work.Dismissing=true;
}

void ACoralHUD::EditWorksheet(const FString& Field,const FString& Initial)
{
    auto* View=GetWorld()->GetGameViewport();
    if(Game.now<Game.highWater) { Say(TEXT("Return to the latest time to edit.")); return; }
    if(!View || Work.Editor) return;
    Work.EditedKey=Field;
    const int Limit=Field==TEXT("Note")?600:Field==TEXT("Limitations")?240:1200;
    const TWeakObjectPtr<ACoralHUD> Weak(this);
    const auto Done=[Weak](bool Apply){
        if(auto* Self=Weak.Get()) Self->CloseWorksheetEditor(Apply);
        return FReply::Handled();
    };
    const FSlateBrush* White=FCoreStyle::Get().GetBrush(TEXT("WhiteBrush"));
    Work.Editor=
        SNew(SBorder).BorderImage(White).BorderBackgroundColor(Ink(0x02080d,.70f))
        .HAlign(HAlign_Center).VAlign(VAlign_Center)
        [
            SNew(SBox).WidthOverride(604)
            [
                SNew(SBorder).BorderImage(White).BorderBackgroundColor(Panel).Padding(24)
                [
                    SNew(SVerticalBox)
                    + SVerticalBox::Slot().AutoHeight().Padding(0,0,0,18)
                    [
                        SNew(STextBlock).Text(FText::FromString(Field+TEXT("     /     ")+Num(Limit)+TEXT(" characters")))
                        .Font(FCoreStyle::GetDefaultFontStyle("Bold",14)).ColorAndOpacity(Paper)
                    ]
                    + SVerticalBox::Slot().AutoHeight()
                    [
                        SNew(SBox).HeightOverride(185)
                        [
                            SAssignNew(Work.TextInput,SMultiLineEditableTextBox)
                            .Text(FText::FromString(Initial)).MaximumLength(Limit).AutoWrapText(true)
                            .OnKeyDownHandler_Lambda([Done](const FGeometry&,const FKeyEvent& Event)
                            {
                                if(Event.GetKey()==EKeys::Escape && !Event.IsAltDown() &&
                                   !Event.IsControlDown() && !Event.IsCommandDown()) return Done(false);
                                return FReply::Unhandled();
                            })
                            .Font(FCoreStyle::GetDefaultFontStyle("Regular",13))
                            .ForegroundColor(Paper).FocusedForegroundColor(Paper).BackgroundColor(Raised).Padding(12)
                        ]
                    ]
                    + SVerticalBox::Slot().AutoHeight().HAlign(HAlign_Right).Padding(0,16,0,0)
                    [
                        SNew(SHorizontalBox)
                        + SHorizontalBox::Slot().AutoWidth().Padding(0,0,12,0)
                        [SNew(SButton).ContentPadding(FMargin(18,8)).Text(FText::FromString(TEXT("Cancel"))).OnClicked_Lambda([Done]{return Done(false);})]
                        + SHorizontalBox::Slot().AutoWidth()
                        [SNew(SButton).ContentPadding(FMargin(23,8)).Text(FText::FromString(TEXT("Apply"))).OnClicked_Lambda([Done]{return Done(true);})]
                    ]
                ]
            ]
        ];
    View->AddViewportWidgetContent(Work.Editor.ToSharedRef(),500);
    FSlateApplication::Get().SetKeyboardFocus(Work.TextInput,EFocusCause::SetDirectly);
}

// Exposure and contrast affect this desk's display texture only. Always read
// the original PNG so repeated tweaks never degrade the evidence.
static bool ReadImageDisplay(const FString& File,double EV,double Contrast,FImage& Pixels)
{
    TArray<uint8> Data;
    if(!FFileHelper::LoadFileToArray(Data,*File) ||
       !FImageUtils::DecompressImage(Data.GetData(),Data.Num(),Pixels) ||
       Pixels.SizeX<1 || Pixels.SizeY<1 || Pixels.NumSlices!=1) return false;
    Pixels.ChangeFormat(ERawImageFormat::BGRA8,EGammaSpace::sRGB);
    uint8 LUT[256];
    for(int I=0;I<256;++I)
    {
        const double ChannelValue=(I*std::exp2(EV/2.2)-127.5)*(1.+Contrast*.01)+127.5;
        LUT[I]=uint8(FMath::Clamp(FMath::RoundToInt(ChannelValue),0,255));
    }
    for(auto& Pixel:Pixels.AsBGRA8())
    {
        Pixel.R=LUT[Pixel.R]; Pixel.G=LUT[Pixel.G]; Pixel.B=LUT[Pixel.B];
    }
    return true;
}

void ACoralHUD::AdjustPicture()
{
    FImage Pixels;
    if(ReadImageDisplay(FramePath(Slot,Shot),Work.Exposure,Work.Contrast,Pixels))
        Picture=FImageUtils::CreateTexture2DFromImage(Pixels);
}

// Export the entire displayed exposure at native resolution. No ruler, fix,
// icon, viewport crop or neighboring comparison frame enters this file.
void ACoralHUD::SaveChip(int Index)
{
    if(Preview) LastChipCaption.Reset();
    if(Page!=Screen::Image || Index<0 || Index>=int(Game.shots.size()) ||
       (Index!=Shot && (!Compare || Index!=ReferenceIndex || !ReferenceFrame))) return;
    const auto& Record=Game.shots[Index];
    if(!Record.available || Record.data["bumped"].b() || Record.time>Game.now ||
       Record.data["availableAt"].n()>Game.now || Game.rules.classification.IsEmpty())
    { Say(TEXT("This image is unavailable for export.")); return; }
    // The projected timeline omits elevation. Resolve the full delivery
    // record independently for each image, including B in a comparison.
    const J Sheet=Game.request(obj({{"op","worksheet"},{"shot",Record.id},{"t",Game.now}}));
    const J Source=Sheet["shot"];
    if(!Sheet["ok"].b() || Source["id"].s()!=Record.id || !Source["gsd"].has() || !Source["elevation"].has())
    { Say(TEXT("Image metadata unavailable.")); return; }
    FImage Pixels;
    if(!ReadImageDisplay(FramePath(Slot,Index),Index==Shot?Work.Exposure:0.,
                         Index==Shot?Work.Contrast:0.,Pixels))
    { Say(TEXT("Could not read the original exposure.")); return; }
    const auto& Requirement=Game.pirs[Record.pir];
    const FString Tag=Utf(Record.id)+TEXT(" · ")+Utf(Requirement.id)+TEXT(" ")+Utf(Requirement.title)+
        TEXT(" · ")+Utf(Game.assets[Record.asset].id)+TEXT(" ")+Utf(wf::name(Record.camera.mode))+
        TEXT(" · ")+Clock(Record.time)+FString::Printf(TEXT(" · GSD %.2f m · EL %.0f°"),
            Source["gsd"].n(),Source["elevation"].n());
    const int64 End=Pixels.RawData.AddUninitialized(4LL*Pixels.SizeX*WatchChip::Rows);
    Pixels.SizeY+=WatchChip::Rows;
    TArray64<uint8> Bytes;
    if(!WatchChip::Caption(Pixels.RawData.GetData()+End,Pixels.SizeX,TCHAR_TO_UTF8(*Game.rules.classification),
                            TCHAR_TO_UTF8(*Tag)) || !FImageUtils::CompressImage(Bytes,TEXT("png"),Pixels))
    { Say(TEXT("Could not create the labeled PNG.")); return; }
    const FString Stem=FPaths::MakeValidFileName(TEXT("Watchfloor-")+Utf(Record.id)+TEXT("-")+Utf(Requirement.id));
    FString Name=Stem+TEXT(".png");
    if(FPaths::FileExists(Slot/Name) || FPaths::DirectoryExists(Slot/Name))
        Name=Stem+TEXT("-")+FGuid::NewGuid().ToString().Left(8)+TEXT(".png");
    const FString Path=IFileManager::Get().ConvertToAbsolutePathForExternalAppForWrite(*(Slot/Name));
    if(WatchExport::WriteOnce(TCHAR_TO_UTF8(*Path),reinterpret_cast<const char*>(Bytes.GetData()),Bytes.Num()))
    {
        if(Preview) LastChipCaption=Tag;
        Say(TEXT("Saved to this watch    /    ")+Name);
    }
    else Say(TEXT("Could not write the labeled PNG. Check disk space."));

}

void FWatchRulerView::Read(const FString& File)
{
    Ready=ReadFrameView(File,Camera) && Camera[0]>0 && Camera[1]>=-90. && Camera[1]<0 &&
        Camera[2]>0 && Camera[2]<180.;
}

bool FWatchRulerView::Measure(double Aspect,FVector2D A,FVector2D B,double& Length,double& Bearing) const
{
    FVector2D P,Q;
    if(!Ready || !GroundOffset(Camera,Aspect,A,P) || !GroundOffset(Camera,Aspect,B,Q)) return false;
    const double Span=(Q-P).Size();
    if(!FMath::IsFinite(Span) || Span<=0.) return false;
    Length=Span;
    Bearing=FMath::Fmod(FMath::RadiansToDegrees(atan2(Q.X-P.X,P.Y-Q.Y))+360.,360.);
    return true;
}

void ACoralHUD::WriteLiveFix(const wf::Camera& View,FVector2D UV,double Height)
{
    // The live picture can be steered after exposure. Intersect the current
    // Unreal camera ray, then let the rules check the frozen exposure bounds.
    const double V[6]={Height,LookEl,RasterFOV,LookAz,FocusX,FocusZ};
    const auto Ref=View.data["ref"];
    FVector2D Point;
    if(!Ref.object() || !GroundOffset(V,W/H,UV,Point))
    { Say(TEXT("This point has no usable ground intersection.")); return; }
    const auto Place=FramePlace(Ref,Point);
    if(!Game.action("liveFix",{View.data["asset"],View.data["pir"],Work.LiveFixID,Game.now,Place}))
    { Say(Utf(Game.message)); return; }
    Say(TEXT("Fix recorded on ")+Work.LiveFixID+TEXT(". The estimate has been updated."));
    Work.LiveFixID.Reset();
    Work.LastFixQuery=-1;
    Game.panX=Game.panZ=0.;
    Pan=Tilt=0;
    Game.refresh();
    SaveGame();
}

void ACoralHUD::WriteFix(FVector2D UV,double Aspect)
{
    Work.Fixing=false;
    const J Ref=Work.Sheet["shot"]["ref"];
    FVector2D P;
    if(!Ref.object() || !FramePoint(FramePath(Slot,Shot),Aspect,UV,P))
    { Say(TEXT("This point has no usable ground intersection.")); return; }
    const auto Place=FramePlace(Ref,P);
    if(Game.action("markFix",{Work.ImageID,Place,Game.now})) Work.LastFixQuery=-1;
    Notify();
}

// Show the exact message produced by the rules. Preserve newlines and wrap
// long unbroken words as well as ordinary paragraphs in the mono typeface.
void ACoralHUD::SheetText(const FString& Text,float X,float Y,float Width,float Height,int& Offset)
{
    const int MaxChars=FMath::Max(18,int((Width-22)/9.15)), Rows=FMath::Max(1,int(Height/21));
    TArray<FString> Lines,Paras;
    Text.ParseIntoArrayLines(Paras,false);
    for(auto Line:Paras)
    {
        while(Line.Len()>MaxChars)
        {
            int At=MaxChars;
            while(At>MaxChars/2 && Line[At]!=' ') --At;
            if(At<=MaxChars/2) At=MaxChars;
            Lines.Add(Line.Left(At));
            Line=Line.Mid(At).TrimStart();
        }
        Lines.Add(Line);
    }
    const int Overflow=FMath::Max(0,Lines.Num()-Rows);
    if(Overflow)
    {
        if(Inside(X,Y,Width,Height))
        {
            if(ReviewKey(EKeys::MouseScrollUp)) Offset-=3;
            if(ReviewKey(EKeys::MouseScrollDown)) Offset+=3;
        }
        if(Button(TEXT("^"),X+Width-26,Y,26,28,0,13)) Offset-=Rows-1;
        if(Button(TEXT("v"),X+Width-26,Y+Height-28,26,28,0,13)) Offset+=Rows-1;
        Offset=FMath::Clamp(Offset,0,Overflow);
        const float Track=Height-70, Thumb=Track*Rows/Lines.Num();
        Fill(X+Width-15,Y+35,3,Track,Rule);
        Fill(X+Width-15,Y+35+(Track-Thumb)*Offset/Overflow,3,Thumb,Teal);
    }
    else Offset=0;
    for(int I=0;I<Rows && Lines.IsValidIndex(I+Offset);++I)
    {
        const auto& Line=Lines[I+Offset];
        Label(Line,X,Y+I*21,15,Line.StartsWith(TEXT("SUBJ")) || Line.StartsWith(TEXT("REF"))?Teal:Paper,2,0,Width-37);
    }
}

void ACoralHUD::DrawWorksheet(float X,float Width)
{
    const auto& Record=Game.shots[Shot];
    const int Root=Game.subject(Record.pir);
    if(Root<0) return;
    const auto& Q=Game.pirs[Root];
    const FString Subject=Utf(Q.id);
    if(Button(Work.Keys?TEXT("Worksheet"):TEXT("Image data & keys"),X+Width-157,98,157,38,Work.Keys?2:0,15))
        Work.Keys=!Work.Keys;
    // A moving subject can still be marked from the recognition guide.
    if(Work.Keys && Game.pirs[Record.pir].moving && ReviewKey(EKeys::F)) Work.Keys=false;
    // The original comparison inspector changes the displayed facts without
    // changing the exposure being exploited, measured, fixed or cited.
    const bool Pair=Work.Keys && Compare && Picture && ReferenceFrame && ReferenceIndex>=0 &&
        ReferenceIndex<int(Game.shots.size()) && ReferenceIndex!=Shot && Game.shots[ReferenceIndex].available &&
        Game.subject(Game.shots[ReferenceIndex].pir)==Root;
    if(!Pair && Work.ReferenceInfo.object()) Work.ReferenceInfo=J();
    Label(Pair?TEXT("Worksheet for ")+Work.ImageID:TEXT("Image exploitation"),X,100,28,Paper,1,0,Width-170);
    const FString IDs=(Pair?FString():Work.ImageID+TEXT("  /  "))+Utf(Game.pirs[Record.pir].id);
    const float TitleStart=TextWidth(IDs,15,2)+17;
    Label(IDs,X,146,15,Teal,2);
    Label(Utf(Q.title),X+TitleStart,146,15,Teal,5,0,Width-TitleStart);
    // Wrap the question at a word boundary. Keep the worksheet controls at
    // the same position across exposures, including longer requirements.
    const FString Question=Utf(Q.question);
    int Split=0;
    if(TextWidth(Question,18,5)>Width)
    {
        float Best=MAX_flt;
        for(int I=1;I<Question.Len()-1;++I) if(Question[I]==' ')
        {
            const float Score=FMath::Max(TextWidth(Question.Left(I),18,5),TextWidth(Question.Mid(I+1),18,5));
            if(Score<Best) { Best=Score; Split=I; }
        }
    }
    if(Split)
    {
        Label(Question.Left(Split),X,169,18,Paper,5,0,Width);
        Label(Question.Mid(Split+1),X,191,18,Paper,5,0,Width);
    }
    else Label(Question,X,178,18,Paper,5,0,Width);
    if(!Work.Sheet["ok"].b() || !Picture)
    {
        Label(!Picture?TEXT("Missing image file"):Work.Sheet["why"].str(),X,281,18,Gold,1,0,Width);
        return;
    }
    if(Pair)
    {
        const auto& Other=Game.shots[ReferenceIndex];
        const auto Caption=[&](const TCHAR* Mark,const wf::Shot& Photo) {
            return FString(Mark)+Utf(Photo.id)+TEXT("   /   ")+Utf(Game.pirs[Photo.pir].id)+
                TEXT("   /   ")+Utf(wf::name(Photo.camera.mode));
        };
        const float Half=(Width-7)*.5f;
        if(Button(Caption(TEXT("A    "),Record),X,221,Half,37,Work.ReferenceInfo.object()?0:2,15))
            Work.ReferenceInfo=J();
        const bool OpenB=Button(Caption(TEXT("B    "),Other),X+Half+7,221,Half,37,Work.ReferenceInfo.object()?2:0,15);
        // Cycling the reference while paused must refresh its facts, too.
        if((OpenB || Work.ReferenceInfo.object()) && Work.ReferenceInfo["id"].s()!=Other.id)
        {
            const auto Reply=Game.request(obj({{"op","worksheet"},{"imageData",true},{"shot",Other.id},{"t",Game.now}}));
            if(Reply["ok"].b() && Reply["shot"]["id"].s()==Other.id && Reply["imageData"].object())
                Work.ReferenceInfo=obj({{"id",Other.id},{"data",Reply["imageData"]}});
            else { Work.ReferenceInfo=J(); Say(TEXT("Reference data unavailable. Showing A.")); }
        }
    }
    const bool ReadingB=Pair && Work.ReferenceInfo.object();
    const J Data=ReadingB?Work.ReferenceInfo["data"]:Work.Sheet["imageData"];
    const FString Aim=Data["aimed"].str();
    const FString Need=TEXT("Needs ")+Data["required"].str()+TEXT(" imagery");
    if(Work.Keys)
    {
        const float DY=Pair?46.f:0.f;
        Plate(X,221+DY,Width,152,5,Ink(0x07151f));
        Label(Data["sensor"].str(),X+12,230+DY,16,Teal,1,0,Width-207);
        Label(Need,X+Width-12,231+DY,15,Paper,0,2,173);
        Fill(X+12,257+DY,Width-24,1,Rule);
        auto Fact=[&](int Col,int Row,const TCHAR* Name,const FString& Value)
        {
            const float L=X+12+Col*241, Y=265+DY+Row*26;
            Label(Name,L,Y,15,Fog,0);
            Label(Value,L+221,Y,15,Paper,2,2,211-TextWidth(Name,15,0));
        };
        Fact(0,0,TEXT("GSD"),Data["gsd"].str()+TEXT("  ")+Data["tier"].str());
        Fact(1,0,TEXT("NIIRS"),Data["niirs"].str());
        Fact(0,1,TEXT("Elevation"),Data["elevation"].str());
        Fact(1,1,TEXT("Azimuth"),Data["azimuth"].str());
        Fact(0,2,TEXT("Slant"),Data["slant"].str());
        Fact(1,2,TEXT("Cloud"),Data["cloud"].str());
        if(Data["sun"].has()) Fact(0,3,TEXT("Sun"),Data["sun"].str());
        else if(Data["track"].has()) Fact(0,3,TEXT("Flight track"),Data["track"].str());
        else Fact(0,3,TEXT("Taken"),Clock(ReadingB?Game.shots[ReferenceIndex].time:Record.time));
        if(!Aim.IsEmpty()) Fact(1,3,TEXT("Aim"),Aim);
        else Fact(1,3,TEXT("Task"),Q.data["level"].str());
        Label(TEXT("Recognition keys"),X,389+DY,18,Paper,1);
        FString Guide=Work.Sheet["place"].str()+TEXT("\n\n");
        Guide+=TEXT("Measure a hull before you name it. Imaging radar shows size, outline and layout, never colour or markings.\n\n");
        for(const auto& Entry:Work.Sheet["keys"].items()) Guide+=Entry[0].str().ToUpper()+TEXT("\n")+Entry[1].str()+TEXT("\n\n");
        SheetText(Guide,X,420+DY,Width,H-594-DY,Work.KeysOffset);
        if(Button(TEXT("Back to observations"),X,H-155,Width,45,2)) Work.Keys=false;
        return;
    }
    Plate(X,221,Width,30,4,Ink(0x07151f));
    const FString Cloud=Data["sun"].has()?Data["cloud"].str()+TEXT(" CLOUD"):TEXT("CLOUD N/A");
    Label(Data["gsd"].str()+TEXT(" GSD  /  ")+Data["elevation"].str()+TEXT(" EL  /  ")+Cloud+
          TEXT("  /  ")+Q.data["level"].str().ToUpper(),X+10,228,14,Fog,2,0,Width-20);
    const bool History=Game.now<Game.highWater;
    auto& Finding=History?Work.Historical:Work.Findings.FindOrAdd(Work.ImageID);
    const auto Rows=Work.Sheet["observables"].items();
    if(Rows.IsEmpty()) { Label(TEXT("No worksheet for this exposure."),X,281,17,Gold); return; }
    Work.Observation=FMath::Clamp(Work.Observation,0,Rows.Num()-1);
    int Answered=0;
    const float TabStep=FMath::Min(54.f,(Width-120)/Rows.Num());
    for(int I=0;I<Rows.Num();++I)
    {
        const bool Done=Finding.Answers.Contains(Rows[I]["id"].str());
        if(Button(Zero(I+1),X+TabStep*I,268,TabStep-6,38,I==Work.Observation?2:0)) Work.Observation=I;
        if(Done)
        {
            Disc(X+TabStep*(I+1)-13,275,2.8f,Teal);
            ++Answered;
        }
    }
    Label(Num(Answered)+TEXT(" of ")+Num(Rows.Num())+TEXT(" answered"),X+Width,270,15,Fog,0,2,117);
    Plate(X+Width-110,298,110,3,1.5f,Rule);
    Plate(X+Width-110,298,110.f*Answered/Rows.Num(),3,1.5f,Teal);
    const J Item=Rows[Work.Observation];
    const FString Key=Item["id"].str(), Part=Work.Sheet["parts"][Item["part"].str()].str();
    Label(Item["prompt"].str(),X,323,18,Paper,1,0,Width);
    Label((Part.IsEmpty()?FString():Part.ToUpper()+TEXT("   /   "))+Item["level"].str().ToUpper(),X,351,14,Fog,2,0,Width-196);
    if(Aim.IsEmpty()) Label(Need,X+Width,350,15,Fog,0,2,185);
    else Label(TEXT("Aim  ·  ")+Aim,X+Width,350,15,Part==Aim?Teal:Gold,5,2,185);
    auto Options=Item["options"].items();
    Options.Add(Work.Sheet["undetermined"]);
    const int Cols=Options.Num()>5?2:1;
    const float Step=(Width+7)/Cols;
    for(int I=0;I<Options.Num();++I)
    {
        const auto Value=Options[I].str();
        const bool Chosen=Finding.Answers.FindRef(Key)==Value;
        const float Left=X+I%Cols*Step, Top=381+43*(I/Cols);
        const bool Over=Inside(Left,Top,Step-7,38);
        Plate(Left,Top,Step-7,38,5,Chosen?Ink(0x448379):Over?Ink(0x5d8496):Rule);
        Plate(Left+1,Top+1,Step-9,36,4,Chosen?Ink(0x103734):Over?Ink(0x204457):Raised);
        Ring(Left+19,Top+19,6.5f,Chosen?Teal:Over?Paper:Fog,1.4f);
        if(Chosen) Disc(Left+19,Top+19,3.4f,Teal);
        // Keep the complete undetermined choice readable in the two-column
        // course/speed lists without changing answer text or the hit region.
        const int BreakAt=Cols>1 && TextWidth(Value,16,5)>Step-55 ?
            Value.Find(TEXT(" "),ESearchCase::CaseSensitive,ESearchDir::FromStart,Value.Len()/2):INDEX_NONE;
        if(BreakAt>0)
        {
            Label(Value.Left(BreakAt),Left+36,Top+2,14,Chosen?Teal:Paper,Chosen?5:0,0,Step-55);
            Label(Value.Mid(BreakAt+1),Left+36,Top+19,14,Chosen?Teal:Paper,Chosen?5:0,0,Step-55);
        }
        else Label(Value,Left+36,Top+9,16,Chosen?Teal:Paper,Chosen?5:0,0,Step-55);
        if(!History && Tap(Left,Top,Step-7,38))
        {
            Finding.Answers.Add(Key,Value);
            if(Work.Observation+1<Rows.Num()) ++Work.Observation;
        }
    }
    if(History) Label(TEXT("Recorded note"),X,617,15,Fog);
    else if(Button(Finding.Note.IsEmpty()?TEXT("+   Analyst note"):TEXT("Edit note"),X,609,147,37))
        EditWorksheet(TEXT("Note"),Finding.Note);
    Label(OneLine(Finding.Note).Left(38),X+164,617,15,Fog,0,0,Width-164);
    if(Game.pirs[Record.pir].moving)
    {
        // Switching comparison images while paused must refresh the pair too.
        const FString Other=Compare && ReferenceIndex>=0 && ReferenceIndex<int(Game.shots.size()) ?
            Utf(Game.shots[ReferenceIndex].id):FString();
        if(Game.now<Work.LastFixQuery || Work.LastFixQuery<0 || Game.now-Work.LastFixQuery>2. ||
           Other!=Work.Fixes["comparison"].str())
        {
            Work.Fixes=Game.request(obj({{"op","fixes"},{"pir",Game.pirs[Record.pir].id},{"t",Game.now},
                {"shot",Work.ImageID},{"comparison",Other}}));
            Work.LastFixQuery=Game.now;
        }
        J Fix;
        for(auto F:Work.Fixes["fixes"].items()) if(F["shot"].str()==Work.ImageID) Fix=F;
        if(Button(Work.Fixing?TEXT("Cancel"):TEXT("Mark fix    F"),X,666,125,38,Work.Fixing?2:0) ||
           ReviewKey(EKeys::F))
        { Work.Fixing=!Work.Fixing; Work.Tone=false; Measuring=DrawingRule=false; NMarks=0; }
        if(Fix.has())
        {
            if(Button(TEXT("Withdraw fix"),X+132,666,107,38,0,15))
            {
                Game.action("clearFix",{Work.ImageID,Game.now});
                Work.Fixing=false; Work.LastFixQuery=-1;
                Notify(); return;
            }
            Label(FString::Printf(TEXT("%.5f N  %.5f E"),Fix["lat"].n(),Fix["lon"].n()),X+245,677,14,Ice,2,0,Width-245);
        }
        else Label(TEXT("Mark the subject on frame A."),X+143,676,15,Work.Fixing?Teal:Fog);
        Label(Work.Fixes["readout"].str(),X,710,15,Fix.has()?Ice:Fog,0,0,Width);
    }
    else Label(Record.data["exploited"].b()?TEXT("Findings on file"):TEXT("Record every observation before filing."),X,675,16,Fog);
    if(History)
    {
        Label(TEXT("Replay   /   Return to the latest time to edit findings."),X,H-152,16,Gold,5,0,Width);
        return;
    }
    const bool SaveOnly=Button(TEXT("Record findings"),X,H-163,158,49);
    const bool Send=Button(TEXT("Record and open the report    >"),X+166,H-163,Width-166,49,1,17);
    if(SaveOnly || Send)
    {
        TArray<J> Answers;
        for(int I=0;I<Rows.Num();I++)
        {
            const auto ID=Rows[I]["id"];
            FString Answer=Finding.Answers.FindRef(ID.str());
            if(Answer.IsEmpty()) { Work.Observation=I; Say(TEXT("Answer each line. Choose “")+Work.Sheet["undetermined"].str()+TEXT("” when necessary.")); return; }
            Answers.Add(obj({{"id",ID},{"prompt",Rows[I]["prompt"]},{"answer",Answer}}));
        }
        const auto Patch=obj({{"finding",obj({{"answers",wf::array(Answers)},{"note",Finding.Note},{"t",Game.now},{"measured",Work.Measurements}})}});
        if(!Game.action("updateShot",{Work.ImageID,Patch})) { Notify(); return; }
        SaveGame();
        Work.DraftTime=-1;
        if(Send)
        {
            Work.Drafts.FindOrAdd(Subject).Cited.AddUnique(Work.ImageID);
            Work.Tab=0; Work.Scroll=0; Work.ViewingReport.Reset(); Pir=Root;
            Page=Screen::Report;
        }
        else Say(TEXT("Findings recorded on ")+Work.ImageID);
    }
}

void ACoralHUD::DrawReport()
{
    const int Root=Game.subject(Pir);
    if(Root<0) return;
    const auto& Q=Game.pirs[Root];
    const FString Subject=Utf(Q.id);
    const float X=32, Width=FMath::Min(W*.48f,790.f)-X, Right=X+Width+54, Span=W-Right-X;
    if(Work.Subject!=Subject)
    {
        Work.HistoricalDraft=FWatchDraft{};
        Work.Subject=Subject; Work.CiteOffset=Work.Scroll=Work.Tab=0;
        Work.ViewingReport.Reset(); Work.DraftTime=-1;
    }
    auto& Draft=Game.now<Game.highWater?Work.HistoricalDraft:Work.Drafts.FindOrAdd(Subject);
    const int Count=int(Game.pirs.size());
    Label(Subject+TEXT("     /     ")+Utf(Q.title),X,100,23,Paper,1,0,Width-117);
    if(Button(TEXT("<"),X+Width-99,94,46,39) || Button(TEXT(">"),X+Width-46,94,46,39))
    {
        const int Direction=MX<X+Width-50?-1:1;
        for(int I=1;I<=Count;++I)
        {
            const int Next=(Root+I*Direction+Count)%Count;
            if(Game.subject(Next)==Next) { Pir=Next; break; }
        }
        return;
    }
    Label(Utf(Q.question),X,144,18,Paper,0,0,Width);
    Label(TEXT("LTIOV   ")+Clock(Q.deadline)+TEXT("     /     ")+Q.data["level"].str().ToUpper(),X,177,14,Gold,2);
    const auto Payload=Draft.Payload(Subject);
    const bool Replay=Game.now<Game.highWater;
    // A commercial release may fall between two ticks of the draft clock.
    const FString Version=Payload.dump()+(Replay?TEXT(" past "):TEXT(" live "))+Num(int(Q.data["held"].n()));
    if(Version!=Work.LastDraft || floor(Game.now)!=Work.DraftTime)
    {
        Work.DraftView=Game.request(obj({{"op","draft"},{"sources",true},{"draft",Payload},{"t",Game.now},{"replay",Replay}}));
        // A rewind can hide a future capture or put an image back on
        // order. Keep the evidence list and the preview on the same clock.
        if(Work.DraftView["ok"].b() && Work.DraftView["cites"].has())
        {
            Draft.Cited.Reset();
            for(const auto& ID:Work.DraftView["cites"].items()) Draft.Cited.Add(ID.str());
        }
        Work.DraftTime=floor(Game.now); Work.LastDraft=Version;
    }
    const auto& Form=Work.DraftView;
    J SourcePreview;
    const bool Report=Draft.Action==TEXT("DISSEMINATE") || Draft.Action==TEXT("QUALIFY");
    auto Choice=[&](const TCHAR* Caption,const TCHAR* Value,FString& Selection,float Left,float Top,float Size,float Height=42)
    {
        if(Button(Caption,Left,Top,Size,Height,Selection==Value?2:0,16)) Selection=Value;
    };
    const float Step=Width+6, Third=Step/3, Half=Step/2;
    Choice(TEXT("Report"),TEXT("DISSEMINATE"),Draft.Action,X,212,Step*.18f-6);
    Choice(TEXT("Report with caveats"),TEXT("QUALIFY"),Draft.Action,X+Step*.18f,212,Step*.28f-6);
    Choice(TEXT("Withhold"),TEXT("WITHHOLD"),Draft.Action,X+Step*.46f,212,Step*.21f-6);
    Choice(TEXT("Request LTIOV extension"),TEXT("ESCALATE"),Draft.Action,X+Step*.67f,212,Step*.33f-6);
    Label(Form["actions"][Draft.Action]["help"].str(TEXT("Choose an action for this PIR.")),X,266,15,Fog,0,0,Width);
    if(Report)
    {
        const TCHAR* Tabs[]={TEXT("Sources"),TEXT("Assessment"),TEXT("Limitations")};
        for(int I=0;I<3;++I)
            if(Button(Tabs[I],X+I*Third,306,Third-6,40,Work.Tab==I?2:0)) Work.Tab=I;
        if(Work.Tab==0)
        {
            TArray<int> Index;
            for(int I=int(Game.shots.size())-1;I>=0;--I) if(Game.subject(Game.shots[I].pir)==Root) Index.Add(I);
            Work.CiteOffset=FMath::Clamp(Work.CiteOffset,0,FMath::Max(0,Index.Num()-5));
            // Orders stay in their existing slots. Count only held exposures
            // on each part of the question, as the original source desk did.
            const auto Groups=Form["sources"]["groups"];
            const float CountWidth=Width-(Index.Num()>5?184.f:0.f);
            for(int I=0;I<Groups.count();++I)
            {
                const auto Group=Groups[I];
                const float Y=Groups.count()>1?352.f+I*20.f:363.f;
                const FString Name=Groups.count()>1?Group["id"].str()+TEXT("   ")+Group["name"].str():Group["name"].str();
                Label(Name,X,Y,15,Paper,5,0,CountWidth-241);
                Label(Group["count"].str(),X+CountWidth,Y,14,Teal,2,2,232);
            }
            if(Index.Num()>5)
            {
                if(Button(TEXT("Earlier"),X+Width-172,357,82,32)) Work.CiteOffset+=5;
                if(Button(TEXT("Later"),X+Width-84,357,84,32)) Work.CiteOffset-=5;
                Work.CiteOffset=FMath::Clamp(Work.CiteOffset,0,FMath::Max(0,Index.Num()-5));
            }
            if(Index.IsEmpty())
            {
                Label(TEXT("No imagery held."),X,425,19,Paper,1);
                if(Button(TEXT("Tasking & Sensors"),X,477,180,43)) { Page=Screen::Plan; PanelClosed=false; Chart.Expanded=false; Board.Scroll=0; }
            }
            for(int I=0;I<5 && Index.IsValidIndex(Work.CiteOffset+I);++I)
            {
                const int Idx=Index[Work.CiteOffset+I];
                const auto& Photo=Game.shots[Idx];
                const FString ID=Utf(Photo.id);
                const float Y=398+I*50;
                const bool Cited=Draft.Cited.Contains(ID);
                const auto Entry=Photo.available?Form["sources"]["rows"][ID]:J();
                const bool Inspect=Entry.object() && Work.ViewingReport.IsEmpty() &&
                    !Work.Editor && Inside(X,Y,Width-207,46);
                if(Inspect) SourcePreview=Entry;
                Fill(X,Y,Width,46,Inspect?Raised:Panel);
                if(Cited || Inspect) Fill(X,Y+3,2,40,Teal);
                FString Line=ID+TEXT("  ")+Utf(Game.pirs[Photo.pir].id)+TEXT("  ")+Clock(Photo.time)+TEXT("  ")+
                    Utf(Game.assets[Photo.asset].id)+TEXT("  ")+Utf(wf::name(Photo.camera.mode));
                if(Entry.object()) Line+=FString::Printf(TEXT("   %.2f m GSD"),Photo.camera.gsd);
                Label(Line,X+11,Y+(Entry.object()?4:13),14,Paper,2,0,Width-222);
                if(!Photo.available)
                {
                    Label(Photo.data["bumped"].b()?TEXT("Preempted"):TEXT("Due ")+Form["sources"]["due"][ID].str(Clock(Photo.data["availableAt"].n())),X+Width-9,Y+12,16,Gold,0,2);
                    continue;
                }
                const bool Ready=Photo.data["exploited"].b();
                if(Entry.object())
                {
                    const auto Note=Entry["note"].str();
                    FString Detail=OneLine(Note.IsEmpty()?Entry["finding"].str():Note);
                    const int Capacity=int((Width-242)/8.5f);
                    if(Detail.Len()>Capacity) Detail=Detail.Left(Capacity)+TEXT("…");
                    Label(Detail,X+11,Y+24,14,Inspect?Teal:Fog,0,0,Width-222);
                }
                if(Button(Ready?TEXT("Review"):TEXT("Exploit"),X+Width-202,Y+3,96,40))
                { Work.BackToReport=Root; PickShot(Idx); Page=Screen::Image; return; }
                if(Ready && Button(Cited?TEXT("Cited"):TEXT("Cite"),X+Width-100,Y+3,97,40,Cited?2:0)) Toggle(Draft.Cited,ID);
            }
        }
        else if(Work.Tab==1)
        {
            Choice(TEXT("Confirmed"),TEXT("CONFIRMED"),Draft.Reading,X,363,Half-6);
            Choice(TEXT("Consistent, not identified"),TEXT("CONSISTENT"),Draft.Reading,X+Half,363,Half-6);
            Choice(TEXT("Not a threat"),TEXT("NEGATIVE"),Draft.Reading,X,411,Half-6);
            Choice(TEXT("A different threat"),TEXT("OTHER_THREAT"),Draft.Reading,X+Half,411,Half-6);
            Label(TEXT("CERTAINTY"),X,465,14,Fog,2);
            Choice(TEXT("Possible"),TEXT("POSSIBLE"),Draft.Certainty,X,489,Third-6);
            Choice(TEXT("Probable"),TEXT("PROBABLE"),Draft.Certainty,X+Third,489,Third-6);
            Choice(TEXT("Confirmed"),TEXT("CONFIRMED"),Draft.Certainty,X+2*Third,489,Third-6);
            Label(TEXT("DISSEMINATION    /    EXPECTED ARRIVAL"),X,544,14,Fog,2);
            int I=0;
            for(const auto& Row:Form["channels"].items())
            {
                const float Left=X+(I++)*Third;
                const bool Up=Row["up"].b();
                const double At=Game.now+Row["delay"].n();
                Choice(*Row["name"].str(),*Row["id"].str(),Draft.Via,Left,570,Third-6,39);
                Label(Up?Clock(At):TEXT("Down until ")+Hm(Row["until"].n()),Left+(Third-6)/2,616,15,
                      Up && At<=Q.deadline?Teal:Coral,2,1,Third-8);
            }
        }
        else
        {
            const char* Ids[]={"cloud","oblique","radar","infrared","coarse","single","ccd","age","degraded","pending"};
            const TCHAR* Names[]={TEXT("Cloud"),TEXT("Oblique view"),TEXT("Radar"),TEXT("Infrared"),TEXT("Low resolution"),
                TEXT("Single source"),TEXT("Concealment"),TEXT("Age"),TEXT("Sensor degradation"),TEXT("Pending imagery")};
            FString Tip=TEXT("Choose any limitations that affect your assessment.");
            for(int I=0;I<10;++I)
            {
                const float Left=X+(I%2)*Half, Y=364+(I/2)*40;
                const FString ID=UTF8_TO_TCHAR(Ids[I]);
                if(Button(Names[I],Left,Y,Half-6,35,Draft.Limits.Contains(ID)?2:0,15)) Toggle(Draft.Limits,ID);
                if(Inside(Left,Y,Half-6,35)) Tip=Form["limits"][ID].str();
            }
            Label(Tip,X,570,15,Fog,0,0,Width);
            if(Button(Draft.Caveats.IsEmpty()?TEXT("+   Other limitation"):OneLine(Draft.Caveats).Left(74),X,599,Width,38))
                EditWorksheet(TEXT("Limitations"),Draft.Caveats);
        }
    }
    else
    {
        if(Draft.Action==TEXT("ESCALATE"))
        {
            const J Check=Form["escalation"];
            Label(Check["ok"].b()?(Game.state["command"].b()?TEXT("Requested LTIOV     "):TEXT("New LTIOV     "))+Clock(Check["deadline"].n()):Check["why"].str(),X,322,19,Gold,1,0,Width);
        }
        if(!Draft.Comment.IsEmpty()) SheetText(Draft.Comment,X,384,Width,238,Work.HistoryOffset);
    }
    const bool NeedsReason=Draft.Action==TEXT("ESCALATE") || Draft.Action==TEXT("WITHHOLD");
    const TCHAR* Prompt=NeedsReason?TEXT("Reason"):TEXT("Analyst comment");
    if(Button(FString(Draft.Comment.IsEmpty()?TEXT("+   "):TEXT("Edit   "))+Prompt,X,659,Width,41,0))
        EditWorksheet(Prompt,Draft.Comment);
    const bool HasIssues=Replay || Form["problems"].count()>0 || !Form["ok"].b();
    Label(Replay?FString(TEXT("Return to the latest time to file a report.")):Form["problems"][0].str(Form["why"].str(TEXT("Ready to file"))),
          X,H-169,16,HasIssues?Gold:Teal,0,0,Width-290);
    const TCHAR* FileAction=Draft.Action==TEXT("ESCALATE")?TEXT("Send the request"):
        Draft.Action==TEXT("WITHHOLD")?TEXT("Record the decision to withhold"):
        Draft.Action==TEXT("QUALIFY")?TEXT("File and send with caveats"):
        Draft.Action==TEXT("DISSEMINATE")?TEXT("File and send"):TEXT("File");
    if(Button(FileAction,X+Width-270,H-175,270,50,HasIssues?0:1,16))
    {
        if(HasIssues) return;
        if(Game.action("fileReport",{Draft.Payload(Subject),Game.now}))
        {
            Draft=FWatchDraft{}; Work.DraftTime=-1; Work.Scroll=0; Work.Tab=0;
            Work.ViewingReport.Reset(); Work.ReportIndex=0;
            SaveGame();
            if(!Game.reports.empty())
            {
                const auto& R=Game.reports.back().data;
                Work.ViewingReport=R["id"].str();
                if(R["adjudication"].object() && Cells.Online && !Cells.AtLimit())
                    Say(TEXT("Extension request sent to White Cell."));
                else Say(Work.ViewingReport+TEXT("    /    ")+Receipt(R,Game.now,Game.pirs[Root].deadline));
            }
        }
        else Say(Utf(Game.message));
        return;
    }
    Fill(Right-25,76,Span+57,H-162,Panel);
    TArray<J> Filed;
    for(auto It=Game.reports.rbegin();It!=Game.reports.rend();++It)
        if(It->pir==Root) Filed.Add(It->data);
    if(Button(TEXT("Draft"),Right,98,116,40,Work.ViewingReport.IsEmpty()?2:0))
    { Work.ViewingReport.Reset(); Work.Scroll=0; }
    if(Button(TEXT("Filed   ")+Num(Filed.Num()),Right+123,98,127,40,Work.ViewingReport.IsEmpty()?0:2))
    {
        if(Filed.Num()){ Work.ReportIndex=Work.Scroll=0; Work.ViewingReport=Filed[0]["id"].str(); }
        else Say(TEXT("No reports filed on this PIR."));
    }
    const auto Retry=Form["retry"];
    const bool MayRetry=Retry.object() && !Replay && Game.now<Q.deadline &&
        Draft.Action.IsEmpty() && Draft.Cited.IsEmpty() && Draft.Comment.IsEmpty();
    // Never overwrite work in progress or copy the channel that failed.
    if(MayRetry && Button(TEXT("Reuse ")+Retry["id"].str(),Right+266,98,173,40,2,16))
    {
        Draft=FWatchDraft{};
        Draft.Action=Retry["action"].str(); Draft.Reading=Retry["reading"].str(); Draft.Certainty=Retry["certainty"].str();
        Draft.Comment=Retry["comment"].str(); Draft.Caveats=Retry["limitsText"].str();
        for(const auto& ID:Retry["cites"].items()) Draft.Cited.Add(ID.str());
        for(const auto& ID:Retry["limits"].items()) Draft.Limits.Add(ID.str());
        Work.ViewingReport.Reset(); Work.Tab=1; Work.Scroll=0; Work.DraftTime=-1;
        return;
    }
    if(SourcePreview.object() && Work.ViewingReport.IsEmpty())
    {
        // Hover the source text to read it without opening a frame or
        // changing the scroll position, citations or filed report.
        Label(TEXT("SOURCE DETAILS"),W-32,110,14,Teal,2,2);
        Label(TEXT("Imagery and source"),Right,164,19,Teal,5);
        int TopLine=0;
        SheetText(SourcePreview["source"].str(),Right,201,Span,105,TopLine);
        Label(TEXT("Recorded observations"),Right,310,19,Teal,5);
        SheetText(OneLine(SourcePreview["finding"].str()),Right,348,Span,H-464,TopLine);
    }
    else if(Work.ViewingReport.IsEmpty() || Filed.IsEmpty())
    {
        Label(MayRetry?TEXT("CHECK DELIVERY"):TEXT("LIVE PREVIEW"),W-32,110,14,MayRetry?Gold:Teal,2,2);
        SheetText(Form["text"].str(),Right,161,Span,H-287,Work.Scroll);
    }
    else
    {
        Work.ReportIndex=FMath::Clamp(Work.ReportIndex,0,Filed.Num()-1);
        if(Filed.Num()>1)
        {
            if(Button(TEXT("<"),W-128,98,43,40)) { Work.ReportIndex=(Work.ReportIndex+1)%Filed.Num(); Work.Scroll=0; }
            if(Button(TEXT(">"),W-78,98,43,40)) { Work.ReportIndex=(Work.ReportIndex+Filed.Num()-1)%Filed.Num(); Work.Scroll=0; }
        }
        Work.ViewingReport=Filed[Work.ReportIndex]["id"].str();
        if(Work.Prior["id"].str()!=Work.ViewingReport)
            Work.Prior=Game.request(obj({{"op","report"},{"report",Work.ViewingReport},{"t",Game.now}}))["report"];
        const auto& Prior=Work.Prior;
        const bool AwaitingWhite=Prior["adjudication"].object() && Prior["t"].n(-1)==Game.now &&
            Cells.Pending && Cells.Ticket["field"].s()=="ruling";
        Label(Work.ViewingReport+TEXT("    /    ")+(AwaitingWhite?TEXT("Awaiting White Cell"):Receipt(Prior,Game.now,Q.deadline)),Right,171,16,Gold,1,0,Span-147);
        SheetText(Prior["text"].str(),Right,216,Span,H-339,Work.Scroll);
    }
}
