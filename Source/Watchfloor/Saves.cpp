#include "CoralHUD.h"
#include "Palette.h"
#include "Engine/GameViewportClient.h"
#include "Engine/World.h"
#include "Framework/Application/SlateApplication.h"
#include "GameFramework/PlayerController.h"
#include "HAL/FileManager.h"
#include "Misc/FileHelper.h"
#include "Styling/CoreStyle.h"
#include "Widgets/Input/SButton.h"
#include "Widgets/Input/SEditableTextBox.h"
#include "Widgets/Layout/SBorder.h"
#include "Widgets/Layout/SBox.h"
#include "Widgets/SBoxPanel.h"
#include "Widgets/Text/STextBlock.h"

using namespace DeskInk;

namespace
{
constexpr int ShelfPageSize=6;

bool ValidSlot(const FString& ID)
{
    FGuid Guid;
    return FGuid::ParseExact(ID,EGuidFormats::Digits,Guid);
}
FString SlotPointer(const FString& Path)
{
    FString ID;
    return FFileHelper::LoadFileToString(ID,*Path) && ValidSlot(ID) ? ID : FString();
}
bool SaveShelfFile(const FString& Path,const FString& Body)
{
    const FString Temp=Path+TEXT(".tmp");
    return FFileHelper::SaveStringToFile(Body,*Temp,FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM)
        && IFileManager::Get().Move(*Path,*Temp,true,true);
}
wf::J ReadShelfFile(const FString& Path)
{
    FString Data;
    return FFileHelper::LoadFileToString(Data,*Path) ? wf::J::parse(Data) : wf::J();
}
wf::J SnapshotInfo(const wf::J& Watch,const FString& Title,bool Quick)
{
    return wf::obj({{"name",Title},{"quick",Quick},{"saved",FDateTime::UtcNow().ToIso8601()},
        {"time",Watch["time"]},{"high",Watch["high"]},{"seed",Watch["seed"]},{"heavy",Watch["heavy"]},
        {"shots",Watch["record"]["shots"].count()},{"reports",Watch["record"]["reports"].count()}});
}

// Only the ordered exposure log determines file names. Rewinding the clock
// hides later shots in the image desk, but the replay still needs their PNGs.
bool CopyWatch(const FString& Source,const FString& Destination,const wf::J& Watch)
{
    IFileManager& Files=IFileManager::Get();
    if(Watch["format"].s()!="sentry-native-1" || !Watch["record"].object()
        || Files.DirectoryExists(*Destination) || !Files.MakeDirectory(*Destination,true)) return false;
    auto Copy=[&](const FString& File) {
        return Files.FileSize(*(Source/File))>0 && Files.Copy(*(Destination/File),*(Source/File),false)==COPY_OK;
    };
    if(!Copy(TEXT("Exercise.json")) || !Copy(TEXT("Watch.txt"))) return false;
    for(int I=1;I<=Watch["record"]["shots"].count();++I)
    {
        // Preserve original ordinals. A preempted order never had
        // evidence, even if an older player left behind a preview file.
        if(Watch["record"]["shots"][I-1]["bumped"].b()) continue;
        const FString Image=FString::Printf(TEXT("Frame-%04d.png"),I);
        const FString View=Image+TEXT(".view");
        if(!Copy(Image) || (Files.FileExists(*(Source/View)) && !Copy(View))) return false;
    }
    return true;
}

FString DefaultTitle(double T)
{
    return TEXT("CORAL SENTRY   /   D1 ")+Clock(T)+TEXT("   /   ")+FDateTime::Now().ToString(TEXT("%d %m %Y  %H:%M"));
}
}

void ACoralHUD::OpenShelf()
{
    Shelf.FromBrief=Page==Screen::Brief;
    Shelf.Archived=false;
    Shelf.Offset=0;
    SeedEdit=false;
    RefreshShelf();
    Page=Screen::Shelf;
}

void ACoralHUD::RefreshShelf()
{
    Shelf.Rows.Reset();
    TArray<FString> IDs;
    const FString Root=Store/TEXT("Saves");
    IFileManager::Get().FindFiles(IDs,*(Root/TEXT("*")),false,true);
    for(const FString& ID:IDs)
    {
        if(!ValidSlot(ID)) continue;
        auto Meta=ReadShelfFile(Root/ID/TEXT("Shelf.json"));
        if(!Meta.object() || Meta["archived"].b()!=Shelf.Archived) continue;
        Shelf.Rows.Add(FWatchShelfEntry{ID,Meta});
    }
    Shelf.Rows.Sort([](const FWatchShelfEntry& A,const FWatchShelfEntry& B) {
        return A.Meta["saved"].str().Compare(B.Meta["saved"].str())>0;
    });
    if(!Shelf.Archived)
    {
        const FString Prior=SlotPointer(Store/TEXT("Previous.txt"));
        if(!Prior.IsEmpty() && Prior!=SlotPointer(Store/TEXT("Current.txt")))
        {
            auto Watch=ReadShelfFile(Store/Prior/TEXT("Watch.txt"));
            if(Watch["record"].object())
                Shelf.Rows.Insert(FWatchShelfEntry{Prior,SnapshotInfo(Watch,TEXT("The watch you left"),false),true},0);
        }
    }
    Shelf.Offset=FMath::Clamp(Shelf.Offset,0,FMath::Max(0,Shelf.Rows.Num()-ShelfPageSize));
}

bool ACoralHUD::SaveSnapshot(const FString& Title,bool Quick)
{
    if(!Started || Pending>=0 || Starting) { Say(TEXT("Finish the current action before saving.")); return false; }
    SaveGame();
    if(!CanLoad) return false;
    const FString Destination=Store/TEXT("Saves")/FGuid::NewGuid().ToString();
    const auto Watch=ReadShelfFile(Slot/TEXT("Watch.txt"));
    auto Meta=SnapshotInfo(Watch,Title.Left(80),Quick);
    const Screen Origin=Page==Screen::Menu || Page==Screen::Shelf ? ReturnTo : Page;
    // Layer choices are private display metadata. Do not add them to
    // exercise decisions, radio settings, sensor aim or the evidence log.
    const auto Options=wf::obj({{"labels",Chart.Labels},{"orbits",Chart.Orbits},{"trails",Chart.Trails},
        {"threats",Chart.Denial},{"counterspace",Chart.Space},{"weather",Chart.Weather},{"coverage",Chart.Coverage}});
    Meta.set(TEXT("view"),wf::obj({{"asset",Asset},{"pir",Pir},{"shot",Shot},{"tab",int(Origin)},
        {"rate",Rate?Rate:ResumeRate},{"options",Options},{"lat",Globe.Latitude},{"lon",Globe.Longitude},{"zoom",MapZoom},{"projection",Chart.View},{"following",Chart.Following==Asset},{"panel",!PanelClosed}}));
    // A marked chart contact can differ from the active sensor and even
    // its roster position. Keep the stable identifier in display metadata.
    const int Marked=Chart.Pick.Selected;
    if(Marked>=0 && Marked<int(Game.assets.size()) && Game.assets[Marked].phase!=wf::Phase::Lost)
        Meta["view"].set(TEXT("track"),Game.assets[Marked].uid);
    Meta.set(TEXT("epoch"),Game.rules.epoch);
    // Publish the metadata last. An interrupted copy never appears as loadable.
    if(!CopyWatch(Slot,Destination,Watch) || !SaveShelfFile(Destination/TEXT("Shelf.json"),Meta.dump()))
    { Say(TEXT("Incomplete snapshot. Check free space and original imagery.")); return false; }
    Shelf.Archived=false;
    Shelf.Offset=0;
    RefreshShelf();
    Say(Quick?TEXT("Quick save complete   /   F9 to load"):TEXT("Watch saved with imagery and satellite tracks."));
    return true;
}

bool ACoralHUD::LoadSnapshot(const FWatchShelfEntry& Entry)
{
    if(!ValidSlot(Entry.ID) || Pending>=0 || Starting) return false;
    if(Started) { SaveGame(); if(!CanLoad) return false; }
    const FString Root=Entry.Previous ? Store : Store/TEXT("Saves");
    const FString Source=Root/Entry.ID;
    const FString ID=FGuid::NewGuid().ToString();
    if(!CopyWatch(Source,Store/ID,ReadShelfFile(Source/TEXT("Watch.txt"))))
    { Say(TEXT("Cannot restore this watch. Check its files and free space.")); return false; }
    Shelf.PreviousID=SlotPointer(Store/TEXT("Current.txt"));
    Shelf.View=Entry.Meta["view"];
    Shelf.ForkID=ID;
    RequestedSlot=ID;
    Start(true);
    return true;
}

void ACoralHUD::RestartWatch()
{
    if(!Started || Starting || Pending>=0 || Page!=Screen::Menu) return;
    SaveGame();
    if(!CanLoad) return;
    // Start from the very same compiled world. The active watch, evidence
    // and named snapshots stay in place until the new session is valid.
    const FString Prior=SlotPointer(Store/TEXT("Current.txt"));
    if(Prior.IsEmpty() || Prior!=FPaths::GetCleanFilename(Slot))
    { Say(TEXT("Could not identify the current watch.")); return; }
    const FString ID=FGuid::NewGuid().ToString();
    const FString Folder=Store/ID;
    const FString Exercise=TEXT("Exercise.json");
    IFileManager& Files=IFileManager::Get();
    if(Files.DirectoryExists(*Folder) || !Files.MakeDirectory(*Folder,true) ||
        Files.FileSize(*(Slot/Exercise))<=0 ||
        Files.Copy(*(Folder/Exercise),*(Slot/Exercise),false)!=COPY_OK)
    { Say(TEXT("Could not copy the exercise. Check free space.")); return; }
    const auto Record=ReadShelfFile(Slot/TEXT("Watch.txt"))["record"];
    const bool Keep=Game.highWater>0 || Record["orders"].count() || Record["shots"].count() || Record["reports"].count();
    Shelf.PreviousID=Keep?Prior:FString();
    Shelf.View=wf::J();
    Shelf.Restarting=true;
    Shelf.ForkID=RequestedSlot=ID;
    Start(true);
}

void ACoralHUD::RestoreShelfView()
{
    if(Shelf.ForkID.IsEmpty() || FPaths::GetCleanFilename(Slot)!=Shelf.ForkID) return;
    if(!Shelf.PreviousID.IsEmpty() && !SaveShelfFile(Store/TEXT("Previous.txt"),Shelf.PreviousID))
        Say(TEXT("Loaded watch. Could not index the previous autosave."));
    Shelf.ForkID.Reset();
    auto View=Shelf.View;
    Chart.Hidden=Chart.Expanded=Chart.Snapshot=false;
    Chart.Following=INDEX_NONE;
    const auto Options=View["options"];
    if(Options.object())
    {
        const auto Flag=[&](const char* Key,bool& Value)
        {
            const auto Saved=Options[Key];
            if(Saved.has() && Saved.value->Type==EJson::Boolean) Value=Saved.b();
        };
        Flag("labels",Chart.Labels); Flag("orbits",Chart.Orbits); Flag("trails",Chart.Trails);
        Flag("threats",Chart.Denial); Flag("counterspace",Chart.Space); Flag("weather",Chart.Weather);
        Flag("coverage",Chart.Coverage);
        if(View["projection"].has()) MapPreset(FMath::Clamp(int(View["projection"].n()),0,3));
        if(View["panel"].has()) PanelClosed=!View["panel"].b();
        Globe.Latitude=FMath::Clamp(View["lat"].n(Globe.Latitude),-90.,90.);
        Globe.Longitude=FMath::Clamp(View["lon"].n(Globe.Longitude),-180.,180.);
        MapZoom=float(FMath::Clamp(View["zoom"].n(MapZoom),.012,75.));
    }
    if(!View.object() || Page==Screen::End) return;
    const int SavedPir=int(View["pir"].n()), SavedAsset=int(View["asset"].n()), SavedShot=int(View["shot"].n(-1));
    if(SavedAsset>=0 && SavedAsset<int(Game.assets.size())) Asset=SavedAsset;
    if(View["projection"].has()) {
        Chart.Following=View["following"].b() && Chart.View==3?Asset:INDEX_NONE;
        if(Chart.Following!=INDEX_NONE) Chart.FollowSlot=Slot;
    }
    // MapPreset clears the card. Restore only an existing, eligible track
    // after it runs. Older saves have no track and never imply a selection.
    const auto Marked=View["track"].s();
    if(!Marked.empty()) SelectTrack(Game.collector(Marked));
    if(SavedShot>=0 && SavedShot<int(Game.shots.size())) PickShot(SavedShot);
    if(SavedPir>=0 && SavedPir<int(Game.pirs.size())) Pir=SavedPir;
    for(auto Target:{Screen::Desk,Screen::Plan,Screen::Log,Screen::Image,Screen::Report,Screen::Library})
        if(int(Target)==View["tab"].n()) Page=Target;
    // Loading a snapshot always resumes forward at the normal speed.
    Orbital=Game.assets[Asset].field<0;
    Rate=ResumeRate=1;
}

void ACoralHUD::CloseShelfEditor(bool Apply)
{
    if(!Shelf.Editor) return;
    const FString Title=Shelf.Input->GetText().ToString().TrimStartAndEnd().Left(80);
    if(GetWorld() && GetWorld()->GetGameViewport())
        GetWorld()->GetGameViewport()->RemoveViewportWidgetContent(Shelf.Editor.ToSharedRef());
    Shelf.Input.Reset();
    Shelf.Editor.Reset();
    Shelf.Dismissing=true;
    if(!Apply) return;
    if(Title.IsEmpty()) { Say(TEXT("A save needs a name.")); return; }
    if(Shelf.RenameID.IsEmpty()) { SaveSnapshot(Title,false); return; }
    const FString Path=Store/TEXT("Saves")/Shelf.RenameID/TEXT("Shelf.json");
    auto Meta=ReadShelfFile(Path);
    Meta.set(TEXT("name"),Title);
    if(Meta.object() && SaveShelfFile(Path,Meta.dump())) RefreshShelf();
    else Say(TEXT("Could not rename this watch."));
}

void ACoralHUD::EditSnapshotName(const FString& Initial,const FString& ID)
{
    auto* View=GetWorld()->GetGameViewport();
    if(!View || Shelf.Editor) return;
    Shelf.RenameID=ID;
    TWeakObjectPtr<ACoralHUD> Weak(this);
    auto Finish=[Weak](bool Apply) {
        if(auto* Self=Weak.Get()) Self->CloseShelfEditor(Apply);
        return FReply::Handled();
    };
    const FSlateBrush* White=FCoreStyle::Get().GetBrush(TEXT("WhiteBrush"));
    Shelf.Editor=
        SNew(SBorder).BorderImage(White).BorderBackgroundColor(Ink(0x02080d,.72f))
        .HAlign(HAlign_Center).VAlign(VAlign_Center)
        [
            SNew(SBox).WidthOverride(620)
            [
                SNew(SBorder).BorderImage(White).BorderBackgroundColor(Panel).Padding(26)
                [
                    SNew(SVerticalBox)
                    + SVerticalBox::Slot().AutoHeight().Padding(0,0,0,16)
                    [
                        SNew(STextBlock).Font(FCoreStyle::GetDefaultFontStyle("Bold",15)).ColorAndOpacity(Paper)
                        .Text(FText::FromString(TEXT("Save name     /     80 characters")))
                    ]
                    + SVerticalBox::Slot().AutoHeight()
                    [
                        SAssignNew(Shelf.Input,SEditableTextBox).Text(FText::FromString(Initial))
                        .MaximumLength(80).SelectAllTextWhenFocused(true)
                        .Font(FCoreStyle::GetDefaultFontStyle("Regular",14)).Padding(FMargin(12))
                        .ForegroundColor(Paper).FocusedForegroundColor(Paper).BackgroundColor(Raised)
                        .OnTextCommitted_Lambda([Finish](const FText&,ETextCommit::Type Why) {
                            if(Why==ETextCommit::OnEnter || Why==ETextCommit::OnCleared)
                                Finish(Why==ETextCommit::OnEnter);
                        })
                    ]
                    + SVerticalBox::Slot().AutoHeight().HAlign(HAlign_Right).Padding(0,18,0,0)
                    [
                        SNew(SHorizontalBox)
                        + SHorizontalBox::Slot().AutoWidth().Padding(0,0,12,0)
                        [SNew(SButton).ContentPadding(FMargin(18,8)).Text(FText::FromString(TEXT("Cancel"))).OnClicked_Lambda([Finish]{return Finish(false);})]
                        + SHorizontalBox::Slot().AutoWidth()
                        [SNew(SButton).ContentPadding(FMargin(22,8)).Text(FText::FromString(ID.IsEmpty()?TEXT("Save"):TEXT("Rename"))).OnClicked_Lambda([Finish]{return Finish(true);})]
                    ]
                ]
            ]
        ];
    View->AddViewportWidgetContent(Shelf.Editor.ToSharedRef(),500);
    FSlateApplication::Get().SetKeyboardFocus(Shelf.Input,EFocusCause::SetDirectly);
}

bool ACoralHUD::ShelfInput()
{
    if(Shelf.Editor || Shelf.Dismissing) { Shelf.Dismissing=false; Click=false; return true; }
    if(Work.Editor || Work.Dismissing || Pending>=0) return Page==Screen::Shelf;
    auto Key=[this](FKey K) { return PlayerOwner->WasInputKeyJustPressed(K); };
    if(Page==Screen::Menu && Shelf.ConfirmRestart)
    {
        if(Key(EKeys::Escape)) { Shelf.ConfirmRestart=false; Click=false; }
        return true;
    }
    const auto Either=[this](FKey Left,FKey Right) {
        return PlayerOwner->IsInputKeyDown(Left) || PlayerOwner->IsInputKeyDown(Right);
    };
    const bool SaveKey=Key(EKeys::S) &&
        (Either(EKeys::LeftCommand,EKeys::RightCommand) || Either(EKeys::LeftControl,EKeys::RightControl)) &&
        !Either(EKeys::LeftAlt,EKeys::RightAlt) && !Either(EKeys::LeftShift,EKeys::RightShift);
    if((SaveKey || Key(EKeys::F5)) && Started && Page!=Screen::Brief && !(Page==Screen::Shelf && Shelf.FromBrief))
    {
        SaveSnapshot(TEXT("Quick save   /   ")+Clock(Game.now),true);
        return true;
    }
    if(Key(EKeys::F9))
    {
        Shelf.Archived=false;
        RefreshShelf();
        for(const auto& Row:Shelf.Rows)
            if(Row.Meta["quick"].b()) { LoadSnapshot(Row); return true; }
        Say(TEXT("No quick save available. Press F5 during a watch to create one."));
        return true;
    }
    if(Page!=Screen::Shelf) return false;
    if(Key(EKeys::Escape)) Page=Shelf.FromBrief?Screen::Brief:Screen::Menu;
    if(Key(EKeys::MouseScrollUp) || Key(EKeys::Up)) Shelf.Offset=FMath::Max(0,Shelf.Offset-1);
    if(Key(EKeys::MouseScrollDown) || Key(EKeys::Down))
        Shelf.Offset=FMath::Min(FMath::Max(0,Shelf.Rows.Num()-ShelfPageSize),Shelf.Offset+1);
    return true;
}

void ACoralHUD::DrawShelf()
{
    const float Width=FMath::Min(1232.f,W-120), L=(W-Width)/2,R=L+Width,T=(H-780)/2;
    const bool Active=Started && !Shelf.FromBrief;
    Label(TEXT("CORAL SENTRY     /     WATCH ARCHIVE"),L,T,14,Teal,2);
    Label(Shelf.Archived?TEXT("Archived saves"):TEXT("Load game"),L,T+26,40,Paper,1);
    Label(TEXT("Loads resume at the latest time reached. The original decisions and imagery stay with the save."),L,T+86,17,Fog);
    if(Button(TEXT("Back   /   Esc"),R-138,T+26,138,44))
    { Page=Shelf.FromBrief?Screen::Brief:Screen::Menu; return; }
    if(Button(Shelf.Archived?TEXT("Saved"):TEXT("Archived"),R-286,T+26,136,44,Shelf.Archived?2:0))
    { Shelf.Archived=!Shelf.Archived; Shelf.Offset=0; RefreshShelf(); return; }
    if(Active && Button(TEXT("Save game"),R-450,T+26,152,44,1))
    { EditSnapshotName(DefaultTitle(Game.now)); return; }

    const float C=L+Width*.41f,D=R-535;
    Label(TEXT("WATCH     /     SAVED IN UTC"),L+22,T+137,13,Fog,2);
    Label(TEXT("SIMULATION"),C,T+137,13,Fog,2);
    Label(TEXT("RECORD"),D,T+137,13,Fog,2);
    Fill(L,T+163,Width,1,Rule);
    if(Shelf.Rows.IsEmpty())
    {
        Label(Shelf.Archived?TEXT("Archive is empty"):TEXT("No saved games"),W/2,T+351,28,Paper,1,1);
        Label(Shelf.Archived?TEXT("Move a save here to keep it out of the active list."):
            TEXT("During a watch, choose Save game or press F5 for a quick save."),W/2,T+400,17,Fog,0,1);
    }
    for(int I=0;I<ShelfPageSize && Shelf.Rows.IsValidIndex(I+Shelf.Offset);++I)
    {
        const auto& Entry=Shelf.Rows[I+Shelf.Offset];
        auto Meta=Entry.Meta;
        const float Y=T+174+I*78;
        Fill(L,Y,Width,72,Panel);
        Fill(L,Y,3,72,Entry.Previous?Gold:Meta["quick"].b()?Teal:Rule);
        Label(Meta["name"].str(),L+22,Y+11,19,Paper,1,0,C-L-42);
        const FString Stamp=Meta["saved"].str().Left(19).Replace(TEXT("T"),TEXT("  "));
        Label(Entry.Previous?FString(TEXT("AUTOSAVE   /   Replaced at next load")):Stamp+
            (Meta["quick"].b()?TEXT("   ·   QUICK"):TEXT("")),L+22,Y+43,14,Entry.Previous?Gold:Fog,2);
        Label(Clock(Meta["time"].n()),C,Y+12,18,Ice,2);
        Label(Num(int(Meta["seed"].n()))+(Meta["heavy"].b()?TEXT("  ·  Heavy"):TEXT("  ·  Standard")),C,Y+43,14,Fog,0,0,D-C-8);
        Label(Num(int(Meta["shots"].n()))+TEXT(" exposures"),D,Y+13,16,Paper);
        Label(Num(int(Meta["reports"].n()))+TEXT(" reports"),D,Y+42,15,Fog);
        if(!Entry.Previous)
        {
            if(Button(Shelf.Archived?TEXT("Restore"):TEXT("Archive"),R-354,Y+16,108,40,3))
            {
                Meta.set(TEXT("archived"),!Shelf.Archived);
                if(!SaveShelfFile(Store/TEXT("Saves")/Entry.ID/TEXT("Shelf.json"),Meta.dump()))
                    Say(TEXT("Could not update the archive."));
                RefreshShelf();
                return;
            }
            if(Button(TEXT("Rename"),R-236,Y+16,102,40))
            { EditSnapshotName(Meta["name"].str(),Entry.ID); return; }
        }
        if(Button(TEXT("Load"),R-122,Y+16,102,40,1))
        { LoadSnapshot(Entry); return; }
    }
    const int Count=Shelf.Rows.Num();
    Fill(L,T+689,Width,1,Rule);
    Label(TEXT("F5, Ctrl+S or Cmd+S   Quick save      /      F9   Load last quick save"),L,T+722,15,Fog,2);
    Label(Count?Num(Shelf.Offset+1)+TEXT(" – ")+Num(FMath::Min(Shelf.Offset+ShelfPageSize,Count))+TEXT("   /   ")+Num(Count):TEXT("0 saves"),
        R-254,T+722,16,Fog,2,2);
    if(Shelf.Offset>0 && Button(TEXT("Previous"),R-226,T+710,108,42)) Shelf.Offset=FMath::Max(0,Shelf.Offset-ShelfPageSize);
    if(Shelf.Offset+ShelfPageSize<Count && Button(TEXT("Next"),R-106,T+710,106,42))
        Shelf.Offset=FMath::Min(Count-ShelfPageSize,Shelf.Offset+ShelfPageSize);
}
