// Optional -WatchPlanningQA -WatchLibraryQA. Use actual shutter events,
// delivery times and replay controls inside the isolated PlanRun directory.
Rate=0;
NotifyUntil=0;
const auto Press=[&](FKey InputKey,int Frame,float X=-1,float Y=-1) {
    if(PreviewFrame==Frame)
        PlayerOwner->InputKey(FInputKeyEventArgs::CreateSimulated(InputKey,IE_Pressed,1.f));
    if(PreviewFrame!=Frame+1) return true;
    const bool Received=PlayerOwner->WasInputKeyJustPressed(InputKey);
    MX=X; MY=Y;
    PlayerOwner->InputKey(FInputKeyEventArgs::CreateSimulated(InputKey,IE_Released,0.f));
    return Require(Received,TEXT("library input"));
};
if(!Require(PreviewFrame<900,TEXT("library decode timeout"))) return;
if(N>22) {
    // No extra captures. Start with an older photo, then compare it to
    // the commercial image whose release falls precisely at 32320.
    if(PreviewFrame==1) {
        ReviewSlot=Game.save();
        PickShot(1); Page=Screen::Image;
    }
    if(!Press(EKeys::LeftMouseButton,3,W-890,114) ||  // Compare
       !Press(EKeys::LeftMouseButton,7,W-110,117) ||  // Image data
       !Press(EKeys::LeftMouseButton,11,W-151,239) || // B
       !Press(EKeys::Equals,15) || PreviewFrame<17) return;
    if(PreviewFrame==17) {
        if(!Require(Shot==1 && Picture && Compare && ReferenceIndex==0 && ReferenceFrame &&
            Work.Keys && Work.ReferenceInfo["id"].s()=="IMG-001" && Glass==1.5f,
            TEXT("replay pair ready"))) return;
        const auto* A=Picture.Get();
        const auto* B=ReferenceFrame.Get();
        ReviewTime(32320.);
        if(!Require(Picture.Get()==A && ReferenceFrame.Get()==B && Compare &&
            Work.ReferenceInfo["id"].s()=="IMG-001",TEXT("pair at exact delivery"))) return;
        Rate=1; Rewinding=true;
        TickWatchClock(1.f/30);
        TickWatchClock(1.f/30);
        if(!Require(Game.now<32320. && Game.now>32319. && Rewinding && !Compare &&
            !ReferenceFrame && !Work.ReferenceInfo.object() && Picture.Get()==A && Glass==1.5f,
            TEXT("reverse playback drops only the unreleased comparison"))) return;
        for(double At:{32319.99,32319.,20000.,14785.}) {
            ReviewTime(At);
            if(!Require(Shot==1 && Picture.Get()==A && Work.ImageID==Utf(Game.shots[1].id) &&
                !Compare && !ReferenceFrame && ReferenceIndex<0 && !Work.ReferenceInfo.object(),
                TEXT("retain A and drop unreleased B"))) return;
        }
        ReviewTime(14784.99);
        if(!Require(Shot<0 && !Picture && Work.ImageID.IsEmpty() && !Work.Sheet.object(),
            TEXT("retire A before exposure"))) return;
        ReturnToLatest(); Rate=0;
        return;
    }
    // Directory identity matters even when the two watches reuse an ID.
    if(!Require(Picture && Shot>=0 && Work.Directory==Slot,TEXT("live image restored"))) return;
    Work.Directory=TEXT("other-watch");
    ReviewTime(Game.now);
    if(!Require(Shot<0 && !Picture && !ReferenceFrame && !ReviewSlot.IsEmpty() &&
        Game.save()==ReviewSlot,TEXT("other slot rejected, watch unchanged"))) return;
    Work.Directory=Slot;
    Page=Screen::Desk;
    SaveGame();
    if(!Require(CanLoad && Game.now==32320. && Game.highWater==Game.now &&
        Game.shots.size()==8 && Game.reports.empty(),TEXT("final library state"))) return;
    UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false);
    return;
}
if(N==1 || (N>=3 && N<=9)) {
    const bool Delayed=N==1;
    const int Expected=Delayed?1:N-1;
    if(PreviewFrame==1) {
        if(Delayed) { Heavy=false; ReviewSeed=42; Start(false); Rate=0; }
        if(Delayed || N==3) {
            Advance(Delayed?10720.:14785.);
            Pir=Game.target("PIR-3");
            OpenSensor(Game.collector(Delayed?"PNEO-4":"LEGION-6"));
        }
        if(!Delayed) { Locked=false; Game.panX=(N-3)*85.; Game.refresh(); }
    }
    const int At=Delayed || N==3?29:11;
    if(!Press(EKeys::C,At)) return;
    if(PreviewFrame<At+5 || Pending>=0) return;
    if(!Require(Page==Screen::Feed && int(Game.shots.size())==Expected &&
        Game.shots.back().available!=Delayed && !Game.shots.back().data["bumped"].b() &&
        (Picture!=nullptr)!=Delayed,TEXT("library shutter and order"))) return;
    PreviewFrame=0;
    return;
}

const auto Mouse=EKeys::LeftMouseButton;
const float Right=(W+FMath::Min(W-64,1690.f))*.5f;
if(PreviewFrame==1) {
    if(N==14) Advance(32319.99);
    if(N==15) { Advance(32320.); Game.refresh(); }
    if(N==17) ReviewTime(10719.99);
    if(N==18) ReviewTime(10720.);
    if(N==19) ReviewTime(14785.);
    if(N==21) { ReturnToLatest(); Rate=0; }
    if(N==22) {
        SaveGame(); Start(true); Rate=0;
        if(!Require(Page==Screen::Desk && Game.now==32320.,TEXT("library reload"))) return;
        OpenImageLibrary();
    }
}
if((N==2 || N==10) && !Press(Mouse,1,W-195,H-64)) return;
if(N==11 && !Press(Mouse,1,Right-145,127)) return;
if(N==12 && !Press(EKeys::Enter,1)) return;
if(N==13 && !Press(Mouse,1,89,114)) return;
if((N==14 || N==20) && !Press(EKeys::PageDown,1)) return;
if(N==16 && !Press(Mouse,1,W*.75f,254)) return;
if(N==17 && !Press(EKeys::L,1)) return;
if(PreviewFrame<12) return;
const bool Inspect=N==12 || N==16;
const bool Empty=N==2 || N==17 || N==18;
const bool LastPage=N==11 || N==14 || N==15 || N==20 || N==21;
const int Tiles=Inspect || Empty?0:LastPage?(N==15 || N==21?2:1):6;
if(!Require(Page==(Inspect?Screen::Image:Screen::Library) &&
    Game.shots.size()==size_t(N==2?1:N==17?0:N==18?1:8) &&
    Game.reports.empty() && Pending<0 && int(Game.state["seq"].n())==(N==2?1:8) &&
    Thumbnails.Num()==Tiles && Library.Rows.Num()==Tiles,TEXT("library availability or replay"))) return;
if(Inspect && !Require(Picture && Shot==(N==12?1:0),TEXT("full image selection"))) return;
if(Library.Job.IsValid() || PreviewFrame%4) return;
TArray<wf::J> Indices;
for(int I=0;I<Tiles;++I) {
    if(!Require(Thumbnails[I] && Thumbnails[I]->GetSizeX()<=640 && Thumbnails[I]->GetSizeY()<=400 &&
        Library.Rows[I]==(LastPage?1-I:7-I) && Game.shots[Library.Rows[I]].available,
        TEXT("library thumbnail identity"))) return;
    Indices.Add(Library.Rows[I]+1);
}
const auto Data=wf::obj({{"step",N},{"t",Game.now},{"high",Game.highWater},{"seq",Game.state["seq"]},
    {"score",Game.score()},{"inspect",Inspect?Shot+1:0},{"visible",wf::array(Indices)}}).dump();
if(!Require(FFileHelper::SaveStringToFile(Data,*(Store/FString::Printf(TEXT("QA-%02d.json"),N)),
    FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM),TEXT("library metadata"))) return;
FScreenshotRequest::RequestScreenshot(false);
PreviewFrame=0;
