// -WatchPlanningQA -WatchReviewKeysQA. Only setup and clock positioning
// bypass the controls. The selected photo and named save stay in PlanRun.
if(!Require(PreviewFrame<600,TEXT("review input timeout"))) return;
if(N>18)
{
    SaveGame();
    if(!Require(CanLoad && Page==Screen::Report && Game.now==14785. &&
        Game.shots.size()==1 && Game.reports.empty(),TEXT("final review state"))) return;
    UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false);
    return;
}
if(N==1 && PreviewFrame==1)
{
    Heavy=false; ReviewSeed=42; Start(false); Rate=0;
    if(!Require(Started && Game.seed==42 && Game.shots.empty(),TEXT("fresh private watch"))) return;
    Advance(14785.);
    Pir=Game.target("PIR-3");
    OpenSensor(Game.collector("LEGION-6"));
}
const auto Press=[&](FKey InputKey,int At,float X=-1,float Y=-1)
{
    if(PreviewFrame==At)
        PlayerOwner->InputKey(FInputKeyEventArgs::CreateSimulated(InputKey,IE_Pressed,1.f));
    if(PreviewFrame!=At+1) return true;
    if(!Require(PlayerOwner->WasInputKeyJustPressed(InputKey),TEXT("controller key delivery"))) return false;
    if(InputKey==EKeys::LeftMouseButton) { MX=X; MY=Y; }
    PlayerOwner->InputKey(FInputKeyEventArgs::CreateSimulated(InputKey,IE_Released,0.f));
    return true;
};
// Send text through Slate, including the key that ends the edit. Controller
// input on the same frames tests the HUD's separate shortcut polling path.
const auto TypeText=[&](const auto& Field)
{
    if(!Require(Field.IsValid() && (Field->HasFocusedDescendants() || Field->HasKeyboardFocus()),
                TEXT("focused native editor"))) return false;
    for(const TCHAR* C=TEXT("N Mf 03"); *C; ++C)
        FSlateApplication::Get().ProcessKeyCharEvent(FCharacterEvent(*C,FModifierKeysState(),uint32(0),false));
    return Require(Field.IsValid() && Field->GetText().ToString().Contains(TEXT("N Mf 03"),ESearchCase::CaseSensitive),
                   TEXT("native text delivery"));
};
const auto CommitKey=[&](const auto& Field,FKey InputKey)
{
    if(!Require(Field.IsValid() && (Field->HasFocusedDescendants() || Field->HasKeyboardFocus()),
                TEXT("editor owns exit key"))) return false;
    const FKeyEvent Keystroke(InputKey,FModifierKeysState(),uint32(0),false,0,0);
    FSlateApplication::Get().ProcessKeyDownEvent(Keystroke);
    FSlateApplication::Get().ProcessKeyUpEvent(Keystroke);
    return true;
};
const FKey Mouse=EKeys::LeftMouseButton;
if(N>=9 && FParse::Param(FCommandLine::Get(),TEXT("WatchRulerQA")))
{
#include "RulerCheck.inl"
    return;
}
const float ReportRight=FMath::Min(W*.48f,790.f);
int Settle=9;
switch(N)
{
    case 1: Settle=31; break;
    case 2: if(!Press(EKeys::C,1)) return; Settle=5; break;
    case 3: if(!Press(Mouse,1,W-195,H-64)) return; break;
    case 4: if(!Press(EKeys::Enter,1)) return; break;
    case 5: if(!Press(EKeys::Equals,1)) return; break;
    case 6: if(!Press(EKeys::Right,1) || !Press(EKeys::Down,5)) return; Settle=12; break;
    case 7:
        if(!Press(EKeys::Left,1) || !Press(EKeys::Up,5) || !Press(EKeys::Hyphen,9) ||
           !Press(EKeys::Equals,13) || !Press(EKeys::Zero,17)) return;
        if(PreviewFrame==8 && !Require((Focus-FVector2D(.5,.5)).Size()<1.e-5,TEXT("reverse pan"))) return;
        if(PreviewFrame==12 && !Require(Glass==1.f,TEXT("minus zoom"))) return;
        if(PreviewFrame==16 && !Require(Glass==1.5f,TEXT("plus zoom"))) return;
        Settle=23; break;
    case 8: if(!Press(EKeys::M,1)) return; break;
    case 9:
        for(const FKey& K:{EKeys::LeftControl,EKeys::M,EKeys::Equals,EKeys::N,EKeys::One})
            if(!Press(K,1)) return;
        break;
    case 10:
        if(!Press(Mouse,1,377,H-140) || !Press(EKeys::N,5) ||
           !Press(EKeys::SpaceBar,9) || !Press(EKeys::Two,13)) return;
        Settle=19; break;
    case 11:
        if(!Press(EKeys::Escape,1) || !Press(Mouse,5,W-447,628)) return;
        if(PreviewFrame==4 && !Require(Page==Screen::Image && !Work.Tone,TEXT("dismiss adjustments only"))) return;
        if(PreviewFrame==10 && !TypeText(Work.TextInput)) return;
        for(const FKey& K:{EKeys::M,EKeys::F,EKeys::Zero,EKeys::N,EKeys::SpaceBar,EKeys::One,EKeys::F5})
            if(!Press(K,11)) return;
        Settle=17; break;
    case 12:
        if(!Press(EKeys::M,1)) return;
        if(PreviewFrame==2 && !CommitKey(Work.TextInput,EKeys::Escape)) return;
        break;
    case 13: if(!Press(EKeys::Escape,1)) return; break;
    case 14:
        if(!Press(EKeys::Enter,1) || !Press(EKeys::Four,5) || !Press(Mouse,9,81,231)) return;
        Settle=15; break;
    case 15: if(!Press(Mouse,1,ReportRight-154,421)) return; break;
    case 16: if(!Press(EKeys::Escape,1)) return; break;
    case 17:
        if(!Press(EKeys::Escape,1) || !Press(Mouse,5,W*.5f,H*.5f+107) ||
           !Press(Mouse,9,W*.5f+242,H*.5f-342)) return;
        if(PreviewFrame==14 && !TypeText(Shelf.Input)) return;
        for(const FKey& K:{EKeys::N,EKeys::SpaceBar,EKeys::Three,EKeys::F5,EKeys::F9})
            if(!Press(K,15)) return;
        Settle=21; break;
    case 18:
        if(PreviewFrame==1 && !CommitKey(Shelf.Input,EKeys::Enter)) return;
        if(!Press(EKeys::Escape,5) || !Press(EKeys::Escape,9)) return;
        Settle=15; break;
}
if(PreviewFrame<Settle || Pending>=0 || PreviewFrameHold || Library.Job.IsValid()) return;
const bool Photo=N>1, DeskView=(N>=4 && N<=12) || N==15;
const Screen Expected=N<=2?Screen::Feed:(N==3 || N==13)?Screen::Library:
    DeskView?Screen::Image:N==17?Screen::Shelf:Screen::Report;
if(!Require(Started && Page==Expected && Rate==0 && !Rewinding &&
    Game.now==14785. && Game.highWater==Game.now && Game.shots.size()==size_t(Photo) &&
    (!Photo || (Shot==0 && Picture && Game.shots[0].available)) && Game.reports.empty() &&
    Game.state["seq"].n()==int(Photo) && !Game.state["intercepts"].count(),TEXT("review changed watch or selection"))) return;
if(N==2 && !Require(!ReceiptID.IsEmpty() && ReceiptPreview,TEXT("immediate release receipt"))) return;
if((N==3 || N==13) && !Require(Library.Cursor==0 && Library.Rows.Num()==1 && Library.Rows[0]==0 &&
    Thumbnails.Num()==1 && Thumbnails[0],TEXT("library return to selected tile"))) return;
if(DeskView)
{
    if(!Require(Work.Sheet["ok"].b() && Work.BackToLibrary==(N!=15) && !Compare &&
        !Work.Fixing && Measuring==(N==8 || N==9) && Work.Tone==(N==10) && !Work.NativePixels &&
        Glass==((N==5 || N==6)?1.5f:1.f) && Work.Editor.IsValid()==(N==11),
        TEXT("review tool or zoom shortcut"))) return;
    const double D=FMath::Min(double(W)-606.,double(H-349.)*W/H);
    const FVector2D Travel((Focus.X-.5)*D*Glass,(Focus.Y-.5)*D*H/W*Glass);
    const double Step=N==6?60.:0.;
    if(!Require((Travel-FVector2D(Step,Step)).Size()<.001,TEXT("logical arrow step"))) return;
}
if(N==11 && !Require(Work.TextInput && Work.TextInput->GetText().ToString()==TEXT("N Mf 03"),
    TEXT("note owns typing"))) return;
if(N==12 && !Require(Work.Findings.Contains(Work.ImageID) && Work.Findings[Work.ImageID].Note.IsEmpty() &&
    !Work.Dismissing,TEXT("note cancellation and key release"))) return;
if(N==15 && !Require(Work.BackToReport==Game.target("PIR-3"),TEXT("report source link"))) return;
if((N==14 || N==16 || N==18) && !Require(Pir==Game.target("PIR-3") && Work.Tab==0 &&
    Work.Drafts.Contains(Work.Subject) && Work.Drafts[Work.Subject].Action==TEXT("DISSEMINATE") &&
    Work.Drafts[Work.Subject].Cited.IsEmpty(),TEXT("draft return without filing"))) return;
if(N==17 && !Require(Shelf.Input && Shelf.Input->GetText().ToString().Contains(TEXT("N Mf 03")) &&
    Shelf.Rows.IsEmpty(),TEXT("save title owns typing"))) return;
if(N==18 && !Require(!Shelf.Editor && Shelf.Rows.Num()==1 && !Shelf.Rows[0].Meta["quick"].b() &&
    Shelf.Rows[0].Meta["name"].str().Contains(TEXT("N Mf 03")),TEXT("one intentional named save"))) return;
const auto Data=wf::obj({{"step",N},{"slot",FPaths::GetCleanFilename(Slot)},{"t",Game.now},{"high",Game.highWater},
    {"rate",Rate},{"seq",Game.state["seq"]},{"score",Game.score()},{"image",Page==Screen::Image},
    {"glass",Glass},{"x",Focus.X},{"y",Focus.Y},{"measure",Measuring},{"tone",Work.Tone},
    {"note",Work.Editor.IsValid()},{"title",Shelf.Editor.IsValid()},{"source",Work.BackToReport}}).dump();
if(!Require(FFileHelper::SaveStringToFile(Data,*(Store/FString::Printf(TEXT("QA-%02d.json"),N)),
    FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM),TEXT("review metadata"))) return;
FScreenshotRequest::RequestScreenshot(false);
PreviewFrame=0;
