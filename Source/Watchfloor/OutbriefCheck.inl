// Only invoked with -WatchPlanningQA -WatchOutbriefQA. Copy the fixture
// to a fresh proctor slot. All subsequent navigation uses normal input.
if(N==1 && PreviewFrame==1)
{
    const FString Input=FPaths::ProjectSavedDir()/TEXT("QA/Fixture");
    const auto ID=FGuid::NewGuid().ToString();
    const auto Target=Store/ID;
    IFileManager::Get().MakeDirectory(*Target,true);
    for(auto Name:{TEXT("Exercise.json"),TEXT("Watch.txt")})
        if(!Require(IFileManager::Get().Copy(*(Target/Name),*(Input/Name))==COPY_OK,TEXT("load fixture files"))) return;
    if(FPaths::FileExists(Input/TEXT("Frame-0001.png")))
        if(!Require(IFileManager::Get().Copy(*(Target/TEXT("Frame-0001.png")),*(Input/TEXT("Frame-0001.png")))==COPY_OK,TEXT("load exposure"))) return;
    RequestedSlot=ID;
    Start(true);
    if(!Require(Started && Page==Screen::End && Game.now==wf::Day && Game.highWater==wf::Day && Rate==0,TEXT("completed watch"))) return;
    ReviewSlot=Game.save();
}
const int Rows=Game.heavy?8:6;
const bool Photo=FPaths::FileExists(Slot/TEXT("Frame-0001.png"));
const int I=N-Rows-10;
if(I>12)
{
    ReviewTime(Game.now+60.);
    if(!Require(Page==Screen::End && Game.now==wf::Day && Game.save()==ReviewSlot &&
       !Game.action("report",{}) && Game.message=="The watch is closed." && Game.save()==ReviewSlot,
       TEXT("closed watch stays read only at the end of replay"))) return;
    UE_LOG(LogTemp,Display,TEXT("Full watch passed at score %d"),Game.score());
    UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false);
    return;
}
if(N>1 && PreviewFrame==2)
    PlayerOwner->InputKey(FInputKeyEventArgs::CreateSimulated(EKeys::LeftMouseButton,IE_Pressed,1.f));
if(N>1 && PreviewFrame==3)
{
    if(!Require(PlayerOwner->WasInputKeyJustPressed(EKeys::LeftMouseButton),TEXT("outbrief controller input"))) return;
    FVector2D Point;
    if(N<=10) Point={740,248.+(N-2)*39+(N>6?57:0)};
    else if(N==11) Point={300,135};
    else if(I<=0 && !(Photo && I==0)) Point={108,244.+(N-11)*FMath::Min(86.f,576.f/Rows)};
    else
    {
        const FVector2D Steps[]={{0,0},{623,302},{779,770},{512,135},{563,212},{1107,212},{729,135},{1111,210},{1255,210},{103,847},{103,847},{105,135},{325,847}};
        Point=Steps[I];
        if(Photo && I==0) Point=FVector2D(108,244+2*86);
        if(Photo && (I==1 || I==2)) Point=I==1?FVector2D(1099,480):FVector2D(667,430);
    }
    MX=W*.5f-670+Point.X; MY=Point.Y;
    PlayerOwner->InputKey(FInputKeyEventArgs::CreateSimulated(EKeys::LeftMouseButton,IE_Released,0.f));
}
if(PreviewFrame<9 || (N==1 && (Out.Start<0 || Elapsed-Out.Start<1.25f))) return;
if(I<12)
{
    if(!Require(Page==Screen::End && Debrief["requirements"].count()==Rows && Game.now==wf::Day &&
        Game.highWater==wf::Day && Rate==0 && Game.save()==ReviewSlot,TEXT("preserved watch"))) return;
    if(N>1 && N<=10 && !Require(OutTab==0 && Out.Criterion==N-2,TEXT("select criterion"))) return;
    if(N>10 && I<=0 && !Require(OutTab==1 && OutRow==(Photo && I==0?2:N-11),TEXT("select PIR"))) return;
    if(I==1 && Photo && !Require(Out.Expanded && OutPhoto,TEXT("open delivered exposure"))) return;
    if(I==1 && !Photo && Debrief["requirements"][OutRow]["reports"].count() && !Require(Out.Dispatch,TEXT("open report"))) return;
    if(I==2 && !Require(!Out.Expanded,TEXT("exit enlargement"))) return;
    if(I>=3 && I<=5 && !Require(OutTab==2 && RedOrders.Data["stages"].count()==3 && RedOrders.Stage==I-3,TEXT("all decisions"))) return;
    if(I>=6 && I<=8 && !Require(OutTab==3 && RedOrders.Replay["events"].count()>0,TEXT("watch timeline"))) return;
    if(I==7 && !Require(RedOrders.Event>0,TEXT("step playback"))) return;
    if(I>=9 && !Require(FPaths::FileExists(Slot/TEXT("Assessment.json")),TEXT("export"))) return;
} else if(!Require(Page==Screen::Log && Game.now==wf::Day-1 && Game.highWater==wf::Day,TEXT("history exit"))) return;
FScreenshotRequest::RequestScreenshot(false);
PreviewFrame=0;
