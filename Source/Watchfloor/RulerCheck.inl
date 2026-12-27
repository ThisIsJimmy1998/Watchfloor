// Extra -WatchRulerQA after the review-key suite opens its real exposure
// and activates Measure. No inputs or files are shared with a player watch.
if(N==9 && PreviewFrame==1) ReviewSlot=Game.save();
if(N>15)
{
    SaveGame();
    if(!Require(CanLoad && ReviewSlot==Game.save(),TEXT("ruler changed saved watch"))) return;
    UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false);
    return;
}
const bool Draft=N==9 || N==10, Finished=N==11 || N==12;
if(N<=11)
{
    // Keep the pointer at the endpoint through the deferred release.
    const bool Anchor=N==9 && PreviewFrame<=2;
    MX=Anchor?317.f:N==9?486.f:737.f;
    MY=Anchor || N==9?434.f:328.f;
    if(PreviewFrame==1 && N!=10)
        PlayerOwner->InputKey(FInputKeyEventArgs::CreateSimulated(Mouse,N==9?IE_Pressed:IE_Released,N==9?1.f:0.f));
    if(N==9 && PreviewFrame==2 && !Require(Click,TEXT("missed ruler anchor"))) return;
}
if(N==12 && (!Press(EKeys::Equals,1) || !Press(EKeys::Right,5))) return;
if(N==13 && (!Press(EKeys::Zero,1) || !Press(Mouse,5,375,H-140))) return;
if(N==14 && !Press(EKeys::Escape,1)) return;
if(N==15 && !Press(EKeys::Enter,1)) return;
if(PreviewFrame<10 || Library.Job.IsValid()) return;
if(!Require(!ReviewSlot.IsEmpty() && Game.save()==ReviewSlot && Rate==0 && !Rewinding &&
    Game.now==14785. && Game.highWater==Game.now && Game.state["seq"].n()==1 &&
    Game.shots.size()==1 && Game.shots[0].available && Game.reports.empty() &&
    Page==(N==14?Screen::Library:Screen::Image) && Shot==0 &&
    (N==14?Library.Cursor==0:Picture && Measuring==(N<14)) &&
    !Compare && !Work.Fixing && !Work.Tone && Glass==(N==12?1.5f:1.f) &&
    DrawingRule==Draft && PlayerOwner->IsInputKeyDown(Mouse)==Draft &&
    NMarks==(Draft?1:Finished?2:0) && Rulers.Num()==int(Finished) && Work.Measurements==int(Finished),
    TEXT("ruler, image, score or replay state"))) return;
double Length=0.,Bearing=0.;
if(Draft)
{
    const double Aspect=double(Picture->GetSizeX())/Picture->GetSizeY();
    const double D=FMath::Min(double(W)-606.,double(H-349.)*Aspect), E=D/Aspect;
    const FVector2D End(.5+(MX-(W-546.)*.5)/D,.5+(MY-(H-41.)*.5)/E);
    if(!Require(Work.RulerView.Measure(Aspect,Marks[0],End,Length,Bearing),TEXT("calibrated draft"))) return;
}
if(Finished) { Length=Rulers[0].Length; Bearing=Rulers[0].Bearing; }
const auto Result=wf::obj({{"step",N},{"slot",FPaths::GetCleanFilename(Slot)},{"t",Game.now},
    {"score",Game.score()},{"seq",Game.state["seq"]},{"draft",Draft},{"count",Rulers.Num()},
    {"glass",Glass},{"x",Focus.X},{"y",Focus.Y},{"length",Length},{"bearing",Bearing}}).dump();
if(!Require(FFileHelper::SaveStringToFile(Result,*(Store/FString::Printf(TEXT("QA-%02d.json"),N)),
    FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM),TEXT("ruler comparison metadata"))) return;
FScreenshotRequest::RequestScreenshot(false);
PreviewFrame=0;
