// Steps 1–25 are the normal watch, image, reporting and snapshot exercise.
// This optional branch runs in a new store and restores the scored slot.
void ACoralHUD::RunTransitionCheck()
{
    const int N=PreviewStep;
    auto Require=[&](bool Good,const TCHAR* Reason)
    {
        if(!Good)
        {
            const FString Why=FString::Printf(TEXT("Transition check %d failed, %s. %s"),N,Reason,
                UTF8_TO_TCHAR(Game.message.c_str()));
            UE_LOG(LogTemp,Error,TEXT("%s"),*Why);
            FFileHelper::SaveStringToFile(Why,*(Store/TEXT("Failure.txt")));
            UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false);
        }
        return Good;
    };
    auto Scored=[&](){
        return CanLoad && Game.seed==42 && FPaths::GetCleanFilename(Slot)==ReviewSlot &&
            Game.now==wf::Day && Game.score()==22 && Game.shots.size()==1 && Game.reports.size()==1 &&
            Game.shots[0].time==14785. && Game.shots[0].available && Game.reports[0].delivered &&
            Picture!=nullptr;
    };
    if(PreviewFrame==1)
    {
        NotifyUntil=0;
        if(N==28 || N==38)
        {
            Game.observing=false;
            const FString Old=Slot;
            Heavy=false; ReviewSeed=42; Start(false); Rate=0;
            if(!Require(CanLoad && Slot!=Old && Game.seed==42 && Game.now==0 && Game.shots.empty() &&
                Game.reports.empty(),TEXT("separate exercise"))) return;
        }
        switch(N)
        {
        case 26:
            ReviewSlot=FPaths::GetCleanFilename(Slot);
            if(!Require(Game.score()==22 && Game.shots.size()==1 && Game.reports.size()==1,TEXT("seed 42 result"))) return;
            ReviewTime(14785.); OpenLogTab(6); RefreshChart(true);
            if(!Require(Game.highWater==wf::Day && Game.now==14785.,TEXT("historical review"))) return;
            break;
        case 27:
            ReviewTime(wf::Day); SaveGame(); Start(true);
            if(!Require(Scored(),TEXT("score and photo after time review"))) return;
            break;
        case 28:
            Advance(14631.509); Pir=Game.target("PIR-3"); Asset=Game.collector("LEGION-6");
            if(!Require(Pir>=0 && Asset>=0,TEXT("orbital observer"))) return;
            OpenSensor(Asset); break;
        case 29: Advance(14669.509); break;
        case 30: Advance(14684.259); break;
        case 31: MX=W-178; MY=H-42; Click=true; break; // actual Pass in button
        case 32: Advance(14785.); break;
        case 33: Advance(15001.); Pir=Game.target("PIR-1"); OpenSensor(Asset); break;
        case 34: Advance(15104.132); break;
        case 35: Advance(15104.133); Game.refreshView(); break; // one millisecond beyond inclusive end
        case 36: Advance(15114.132); break;
        case 37: Advance(15135.132); SaveGame(); break;
        case 38:
            Asset=Game.collector("MQ9-3"); Pir=Game.target("PIR-2");
            if(!Require(Game.task(Asset,Pir),TEXT("order MQ9-3"))) return;
            Advance(15210); OpenSensor(Asset); break;
        case 39: Advance(15255); break;
        case 40: MX=W*.5f+136.f; MY=H*.5f+70.f; Click=true; break; // Continue mission
        case 41: Advance(15479); break;
        case 42: Advance(15480); SaveGame(); break;
        case 43:
            Game.observing=false; Start(true);
            Asset=Game.collector("MQ9-3"); Pir=Game.target("PIR-2"); OpenSensor(Asset); break;
        case 44:
            Game.observing=false; RequestedSlot=ReviewSlot; Start(true);
            if(!Require(Scored(),TEXT("restore completed exercise"))) return;
            Page=Screen::Image; break;
        case 45: Page=Screen::End; OutTab=0; SaveGame(); break;
        default:
            if(!Require(Scored(),TEXT("completed watch still current"))) return;
            UE_LOG(LogTemp,Display,TEXT("Transition check completed with 45 frames, one photo, one report and score 22"));
            UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false);
            return;
        }
    }
    if(PreviewFrame==20)
    {
        const auto C=Game.camera(Asset);
        const auto Pass=C.data["orbitalPreview"],Call=Game.state["intercept"];
        if(N>=28 && N<=43 && !Require(Game.shots.empty() && Game.reports.empty() && Page==Screen::Feed &&
            !Clean && (C.live?(FrameAge>=4 && Scene==C.site+3):Scene==-1),TEXT("stable feed"))) return;
        if(N>=28 && N<=37)
        {
            static constexpr double At[]={14631.509,14669.509,14684.259,14684.509,14785.,15001.,
                                         15104.132,15104.133,15114.132,15135.132};
            const bool Incoming=N<=30,Leaving=N==35 || N==36,Idle=N==37,Regional=N==28 || N>=36;
            if(!Require(FMath::Abs(Game.now-At[N-28])<1.e-6 && C.orbitalPreview==(Incoming||Leaving||Idle) &&
                C.live && C.canCapture==(N>=31 && N<=34) &&
                (Idle?C.pir<0:C.pir==Game.target(N<33?"PIR-3":"PIR-1")),TEXT("orbital shutter edge"))) return;
            if(C.orbitalPreview && !Require(Pass["phase"].s()==(Incoming?"approach":Idle?"idle":"release") &&
                Pass["regional"].b()==Regional && (C.key=="GROUND_TRACK")==Regional &&
                !C.data["liveFix"].object() && !Game.capture(Asset),TEXT("navigation only"))) return;
            if(Idle && !Require(C.count==0 && C.span==40000. && !Pass["opens"].has() &&
                !C.data["targets"].count(),TEXT("ground track without a target"))) return;
        }
        if(N>=38 && N<=41)
        {
            static constexpr int Seconds[]={210,165,225,1};
            const bool Answered=N>=40;
            if(!Require(Call["patrol"].s()=="QRA-LS" && Call["asset"].s()=="MQ9-3" && Call["t"].n()==15210. &&
                Call["lossAt"].n()-Game.now==Seconds[N-38] && C.live && !C.data["lostAt"].has() &&
                (Answered?(Call["choice"].s()=="proceed" && Call["responded"].n()==15255.):
                !Call["choice"].has()),TEXT("warning and revised deadline"))) return;
        }
        if((N==42 || N==43) && !Require(Game.now==15480. && Game.assets[Asset].phase==wf::Phase::Lost &&
            Game.assets[Asset].data["lost"].b() && C.data["state"].s()=="lost" &&
            C.data["lostAt"].n()==15480. && C.data["asset"].s()=="MQ9-3" && !Call.object() &&
            !C.live && !C.canCapture && !Game.capture(Asset),TEXT("actual feed loss"))) return;
        const auto Data=wf::obj({{"step",N},{"slot",FPaths::GetCleanFilename(Slot)},{"t",Game.now},
            {"lat",C.data["lat"].n()},{"lon",C.data["lon"].n()},{"span",C.span},
            {"asset",Game.assets[Asset].uid},{"preview",Pass.object()?Pass:wf::J()},{"live",C.live},{"capture",C.canCapture},
            {"state",C.data["state"].s()},{"lostAt",C.data["lostAt"].n(-1.)},{"intercept",Call.object()?Call:wf::J()},{"scene",C.key},
            {"score",Game.score()},{"shots",int(Game.shots.size())},{"reports",int(Game.reports.size())}}).dump();
        if(!Require(FFileHelper::SaveStringToFile(Data,*(Store/FString::Printf(TEXT("QA-%02d.json"),N)),
            FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM),TEXT("write observations"))) return;
    }
    if(PreviewFrame>=24)
    {
        FScreenshotRequest::RequestScreenshot(false);
        PreviewFrame=0;
    }
}
