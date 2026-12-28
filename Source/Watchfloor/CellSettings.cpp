#include "CoralHUD.h"
#include "Palette.h"
#include "Simulation/CellClient.h"
#include "Engine/GameViewportClient.h"
#include "Engine/World.h"
#include "Framework/Application/SlateApplication.h"
#include "GameFramework/PlayerController.h"
#include "Styling/CoreStyle.h"
#include "Widgets/Input/SButton.h"
#include "Widgets/Input/SEditableTextBox.h"
#include "Widgets/Layout/SBorder.h"
#include "Widgets/Layout/SBox.h"
#include "Widgets/SBoxPanel.h"
#include "Widgets/Text/STextBlock.h"

using namespace DeskInk;

void ACoralHUD::CloseCellField(bool Apply)
{
    if(!Cells.Editor) return;
    // Removing a focused Slate editor can send another commit notification.
    // Take ownership before removing it, and never mirror the key to a label.
    auto Editor=MoveTemp(Cells.Editor);
    auto Input=MoveTemp(Cells.Input);
    FString Value;
    if(Apply && Input) Value=Input->GetText().ToString().TrimStartAndEnd();
    if(Input) Input->SetText(FText::GetEmpty());
    if(GetWorld() && GetWorld()->GetGameViewport())
        GetWorld()->GetGameViewport()->RemoveViewportWidgetContent(Editor.ToSharedRef());
    const bool Secret=Cells.EditingKey;
    Cells.EditingKey=false;
    Cells.Closing=true;
    if(Cells.Online || Cells.Testing) return;
    if(!Apply) {
        DisconnectCells();
        Cells.Status.Reset();
        return;
    }
    Cells.Status.Reset();
    const int Limit=Secret?8192:256;
    bool Valid=!Value.IsEmpty() && Value.Len()<=Limit;
    for(const TCHAR Ch:Value) if(Ch<33 || Ch>126) Valid=false;
    if(Secret) {
        if(!Valid) Cells.Status=TEXT("Enter a valid API key without spaces.");
        else Cells.Key=MoveTemp(Value);
    } else {
        if(!Valid || Value.StartsWith(TEXT("sk-")) ||
            (!Cells.Key.IsEmpty() && Value.Contains(Cells.Key)))
            Cells.Status=TEXT("Check the model ID. Enter credentials in the API key field.");
        else Cells.Model=MoveTemp(Value);
    }
}

void ACoralHUD::EditCellField(bool Secret)
{
    auto* View=GetWorld()?GetWorld()->GetGameViewport():nullptr;
    if(!View || Cells.Editor || Cells.Testing || Cells.Online || !Cells.Settings) return;
    Cells.EditingKey=Secret;
    // Replacement always starts empty, so a stored credential is never
    // passed back into Slate, even when editing on the same provider.
    if(Secret && !Cells.Key.IsEmpty()) DisconnectCells();
    const TWeakObjectPtr<ACoralHUD> Weak(this);
    const auto Finish=[Weak](bool Apply) {
        if(auto* Self=Weak.Get()) Self->CloseCellField(Apply);
        return FReply::Handled();
    };
    const FString Provider=wf::CellProvider(Cells.Provider);
    const FString Title=Provider+(Secret?TEXT("   /   API key"):TEXT("   /   Model ID"));
    const FString Note=Secret?FString(TEXT("Paste with Command + V. The key stays in memory for this session.")):
        FString(TEXT("Use the model ID from your provider. Default   "))+wf::CellModel(Cells.Provider);
    const auto White=FCoreStyle::Get().GetBrush(TEXT("WhiteBrush"));
    Cells.Editor=
        SNew(SBorder).BorderImage(White).BorderBackgroundColor(Ink(0x01070b,.82f))
        .HAlign(HAlign_Center).VAlign(VAlign_Center)
        [
            SNew(SBox).WidthOverride(610)
            [
                SNew(SBorder).BorderImage(White).BorderBackgroundColor(Panel).Padding(26)
                [
                    SNew(SVerticalBox)
                    + SVerticalBox::Slot().AutoHeight()
                    [
                        SNew(STextBlock).Text(FText::FromString(Title))
                        .Font(FCoreStyle::GetDefaultFontStyle("Bold",16)).ColorAndOpacity(Paper)
                    ]
                    + SVerticalBox::Slot().AutoHeight().Padding(0,10,0,18)
                    [
                        SNew(STextBlock).Text(FText::FromString(Note)).AutoWrapText(true)
                        .Font(FCoreStyle::GetDefaultFontStyle("Regular",12)).ColorAndOpacity(Fog)
                    ]
                    + SVerticalBox::Slot().AutoHeight()
                    [
                        SAssignNew(Cells.Input,SEditableTextBox)
                        .Text(Secret?FText::GetEmpty():FText::FromString(Cells.Model))
                        .IsPassword(Secret).SelectAllTextWhenFocused(true)
                        .MaximumLength(Secret?8193:257)
                        .Font(FCoreStyle::GetDefaultFontStyle("Regular",14))
                        .ForegroundColor(Paper).FocusedForegroundColor(Paper).BackgroundColor(Raised).Padding(12)
                        .OnKeyDownHandler_Lambda([Finish](const FGeometry&,const FKeyEvent& Event){
                            return Event.GetKey()==EKeys::Escape?Finish(false):FReply::Unhandled();
                        })
                        .OnTextCommitted_Lambda([Finish](const FText&,ETextCommit::Type Why) {
                            if(Why==ETextCommit::OnEnter || Why==ETextCommit::OnCleared) Finish(Why==ETextCommit::OnEnter);
                        })
                    ]
                    + SVerticalBox::Slot().AutoHeight().HAlign(HAlign_Right).Padding(0,20,0,0)
                    [
                        SNew(SHorizontalBox)
                        + SHorizontalBox::Slot().AutoWidth().Padding(0,0,12,0)
                        [
                            SNew(SButton).ContentPadding(FMargin(18,8))
                            .Text(FText::FromString(TEXT("Cancel")))
                            .OnClicked_Lambda([Finish]{return Finish(false);})
                        ]
                        + SHorizontalBox::Slot().AutoWidth()
                        [
                            SNew(SButton).ContentPadding(FMargin(22,8))
                            .Text(FText::FromString(TEXT("Apply")))
                            .OnClicked_Lambda([Finish]{return Finish(true);})
                        ]
                    ]
                ]
            ]
        ];
    View->AddViewportWidgetContent(Cells.Editor.ToSharedRef(),510);
    FSlateApplication::Get().SetKeyboardFocus(Cells.Input,EFocusCause::SetDirectly);
}

void ACoralHUD::DrawCellSettings()
{
    const bool Shield=Cells.Editor.IsValid() || Cells.Closing;
    if(Shield) Click=false;
    Cells.Closing=false;
    const float X=W*.5f-540,Y=H*.5f-343,L=X+32,R=X+1048,Side=X+606;
    constexpr float FieldWidth=520;
    const bool LockedFields=Cells.Online || Cells.Testing;
    const int Calls=Cells.Red+Cells.White+Cells.Fallback;
    const bool Capped=Cells.AtLimit();
    const auto Accent=Cells.Testing || Capped?Gold:Cells.Online?Teal:Fog;
    const TCHAR* State=Cells.Testing?TEXT("TESTING"):Cells.Online?
        (Capped?TEXT("LIMIT REACHED"):TEXT("CONNECTED")):TEXT("LOCAL");

    Fill(0,0,W,H,Ink(0x040d15));
    Plate(X-2,Y-1,1084,692,11,Black);
    Plate(X,Y,1080,686,10,Rule);
    Plate(X+1,Y+1,1078,684,9,Navy);
    MapText(TEXT("WATCHFLOOR    /    EXERCISE CONTROL"),L,Y+20,12,1.7f,Teal,2);
    Label(TEXT("Agent settings"),L-1,Y+40,32,Paper,1);
    Disc(R-296,Y+52,4,Accent);
    Label(State,R-280,Y+43,15,Accent,2);
    if(Button(TEXT("Close   Esc"),R-120,Y+31,120,42,0,15) ||
        (!Shield && PlayerOwner->WasInputKeyJustPressed(EKeys::Escape))) {
        if(!Cells.Online) DisconnectCells();
        Cells.Settings=false;
        Click=false;
        return;
    }
    Fill(L,Y+98,R-L,1,Rule);
    Fill(X+578,Y+126,1,522,Rule);

    // The provider owns the endpoint. Changing it discards both the
    // credential and the previous provider's model identifier.
    auto Option=[&](const FString& Caption,int I,float Center,bool Active) {
        const float Left=L+I*177,Top=Center-22;
        if(!LockedFields) return Button(Caption,Left,Top,166,44,Active?2:0,16);
        Plate(Left,Top,166,44,5,Active?Ink(0x103734):Panel);
        Label(Caption,Left+83,Top+12,16,Active?Teal:Fog,5,1,150);
        return false;
    };
    Label(TEXT("PROVIDER"),L,Y+125,14,Fog,2);
    for(int I=0;I<3;++I)
        if(Option(wf::CellProvider(I),I,Y+177,Cells.Provider==I) && Cells.Provider!=I) {
            DisconnectCells();
            Cells.Provider=I;
            Cells.Model=wf::CellModel(I);
            Cells.Status.Reset();
        }

    auto Field=[&](const TCHAR* Title,const FString& Value,float Center,bool Secret) {
        const bool Hover=!LockedFields && Inside(L,Center-22,FieldWidth,44);
        Label(Title,L,Center-47,14,Fog,2);
        Plate(L,Center-22,FieldWidth,44,5,Hover?Teal:Rule);
        Plate(L+1,Center-21,FieldWidth-2,42,4,Hover?Raised:Panel);
        Label(Value,L+14,Center-10,16,Secret && Cells.Key.IsEmpty()?Fog:Paper,2,0,FieldWidth-105);
        if(!LockedFields) {
            Label(Secret&&!Cells.Key.IsEmpty()?TEXT("Replace"):TEXT("Edit"),L+FieldWidth-14,Center-9,15,Teal,5,2);
            if(Tap(L,Center-22,FieldWidth,44)) EditCellField(Secret);
        }
    };
    Field(TEXT("MODEL ID"),Cells.Model,Y+264,false);
    Field(TEXT("API KEY   /   SESSION ONLY"),Cells.Key.IsEmpty()?TEXT("Enter API key"):TEXT("••••••••••••"),Y+354,true);
    Label(TEXT("CALL LIMIT PER WATCH"),L,Y+395,14,Fog,2);
    constexpr int Caps[]={10,30,60};
    for(int I=0;I<3;++I)
        if(Option(Num(Caps[I]),I,Y+445,Cells.Cap==Caps[I])) Cells.Cap=Caps[I];

    Label(TEXT("The provider receives filtered exercise data for each role."),L,Y+488,15,Fog,0,0,FieldWidth);
    Label(TEXT("The connection test and live calls may incur API charges."),L,Y+511,15,Fog,0,0,FieldWidth);
    const bool Ready=!Cells.Key.IsEmpty() && !Cells.Model.IsEmpty();
    FString Message=Cells.Status;
    if(Message.IsEmpty()) Message=Cells.Testing?TEXT("Testing connection…"):Cells.Online?
        TEXT("Disconnect to change these settings."):Ready?
        TEXT("Test the connection to enable both roles."):TEXT("Enter your key to enable model calls.");
    Label(Message,L,Y+549,15,Cells.Online?Teal:Cells.Status.IsEmpty()?Ice:Gold,5,0,FieldWidth);
    if(LockedFields) {
        if(Button(Cells.Testing?TEXT("Cancel test"):TEXT("Disconnect"),L,Y+582,FieldWidth,48,0,17)) DisconnectCells();
    } else if(Ready) {
        if(Button(TEXT("Test and connect"),L,Y+582,FieldWidth,48,1,17)) TestCellLink();
    } else {
        Plate(L,Y+582,FieldWidth,48,5,Raised);
        Label(TEXT("Test and connect"),L+FieldWidth/2,Y+596,17,Fog,5,1);
    }

    MapText(TEXT("AGENT ROLES"),Side,Y+124,14,1.5f,Fog,2);
    auto Role=[&](float Top,int Icon,const FLinearColor& Color,const TCHAR* Name,const TCHAR* First,const TCHAR* Second) {
        Plate(Side,Top,R-Side,109,5,Panel);
        Fill(Side,Top+12,3,85,Color);
        MapIcons(Side+28,Top+26,Icon,Color,.9f);
        Label(Name,Side+50,Top+14,19,Paper,1);
        Label(First,Side+18,Top+49,15,Fog,0,0,R-Side-36);
        Label(Second,Side+18,Top+72,15,Fog,0,0,R-Side-36);
    };
    const bool Legacy=Started && !Game.state["command"].b();
    Role(Y+155,7,Coral,TEXT("Red commander"),
        Legacy?TEXT("Legacy watch · chooses individual orders."):TEXT("Revises OPFOR plans from observed activity."),
        TEXT("Your collection plan and reports stay hidden."));
    Role(Y+276,8,Ice,TEXT("White Cell"),
        Legacy?TEXT("Legacy watch · announces events."):TEXT("Rules on extensions and exercise events."),
        TEXT("The engine enforces limits and scores the watch."));

    Label(TEXT("MODEL CALLS   /   THIS WATCH"),Side,Y+415,14,Fog,2);
    Label(Num(Calls)+TEXT(" / ")+Num(Cells.Cap),R,Y+410,20,Capped?Gold:Paper,2,2);
    Fill(Side,Y+447,R-Side,5,Rule);
    const float Unit=(R-Side)/FMath::Max(Cells.Cap,Calls);
    float At=Side;
    auto Counter=[&](float Left,const TCHAR* Title,int Count,const FLinearColor& Color) {
        if(Count>0) { Fill(At,Y+447,Unit*Count,5,Color); At+=Unit*Count; }
        Label(Num(Count),Left,Y+467,26,Color,1);
        Label(Title,Left,Y+501,14,Fog,5);
    };
    Counter(Side,TEXT("Red decisions"),Cells.Red,Coral);
    Counter(Side+150,Legacy?TEXT("White updates"):TEXT("White rulings"),Cells.White,Ice);
    Counter(Side+306,TEXT("Failed calls"),Cells.Fallback,Gold);
    Fill(Side,Y+536,R-Side,1,Rule);
    Label(TEXT("Both roles keep running"),Side,Y+555,17,Paper,5);
    Label(TEXT("Local decisions cover failed requests, offline play"),Side,Y+584,15,Fog,0,0,R-Side);
    Label(TEXT("and calls past the limit. Replays reuse saved decisions."),Side,Y+607,15,Fog,0,0,R-Side);
    Click=false;
}
