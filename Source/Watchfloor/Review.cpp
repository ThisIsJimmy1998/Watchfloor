#include "CoralHUD.h"
#include "UnrealClient.h"
#include "Kismet/KismetSystemLibrary.h"

// Exercise seed 42 using the same projection, command handlers, exposure
// callback, files and Metal renderer as the standalone game.
void ACoralHUD::RunPreview()
{
    Click=false;
    if(Pending>=0 || FScreenshotRequest::IsScreenshotRequested()) return;
    if(++PreviewFrame==1)
    {
        ++PreviewStep; NotifyUntil=0;
        auto Require=[&](bool Success,const TCHAR* Operation) {
            if(!Success) {
                UE_LOG(LogTemp,Error,TEXT("Watchfloor QA failed %s at step %d. %s"),Operation,PreviewStep,UTF8_TO_TCHAR(Game.message.c_str()));
                FFileHelper::SaveStringToFile(FString::Printf(TEXT("Failed %s at step %d. %s"),Operation,PreviewStep,UTF8_TO_TCHAR(Game.message.c_str())),*(Store/TEXT("Failure.txt")));
                UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false);
            }
            return Success;
        };
        if(PreviewStep>2 && !Started) return;
        auto View=[&](double At,const char* Collector,const char* Target) {
            Advance(At);
            Pir=Game.target(Target); Asset=Game.collector(Collector);
            if(!Require(Pir>=0 && Asset>=0,TEXT("select collector"))) return;
            OpenSensor(Asset);
            Require(Game.camera(Asset).live,TEXT("live cue"));
        };
        auto Launch=[&](int Index,const char* Target,int Offset) {
            Pir=Game.target(Target);
            if(!Require(Game.task(Index,Pir),TEXT("task aircraft"))) return;
            OpenSensor(Index);
            for(int I=0;I<30 && Game.assets[Index].lift<0;I++) Advance(Game.now+15);
            const auto Lift=Game.assets[Index].lift;
            if(!Require(Lift>Game.now,TEXT("calculate lift"))) return;
            Advance(Lift+Offset);
            Require(Game.camera(Index).field>=0,TEXT("launch camera"));
        };
        switch(PreviewStep)
        {
        case 1: break;
        case 2: Start(false); Require(Started,TEXT("open exercise")); break;
        case 3: Page=Screen::Plan; break;
        case 4: Launch(0,"PIR-1",-26); break;
        case 5: Advance(Game.assets[0].lift+5); break;
        case 6: Advance(Game.assets[0].lift+42); break;
        case 7:
            Advance(Game.assets[0].lift+59.999); Game.refresh();
            if(!Require(Game.camera(0).field==0,TEXT("visible before cutoff"))) return;
            Advance(Game.assets[0].lift+60); Game.refresh();
            Require(Game.camera(0).field<0,TEXT("exact cutoff")); break;
        case 8: Launch(2,"PIR-2",13); break;
        case 9: Advance(Game.assets[2].lift+18); ResetLens(); break;
        case 10: Launch(6,"PIR-3",6); break;
        case 11: Advance(Game.assets[6].lift+23); Pan=-83; Tilt=-6; Locked=false; break;
        case 12: View(11500,"MQ9-1","PIR-1"); break;
        case 13: Game.cycleMode(0); break;
        case 14: View(14700,"MQ9-1","PIR-1"); Game.cycleMode(0); Game.cycleMode(0); break;
        case 15: View(14785,"LEGION-6","PIR-3"); break;
        case 16: MX=W-178; MY=H-42; Click=true; break;
        case 17: Page=Screen::Image; Require(Game.shots.size()==1,TEXT("capture")); break;
        case 18: {
            if(Game.shots.empty()) return;
            const auto ID=Game.shots[0].id;
            const auto Sheet=Game.request(wf::obj({{"op","worksheet"},{"shot",ID},{"t",Game.now}}));
            TArray<wf::J> Answers;
            for(auto O:Sheet["observables"].items()) Answers.Add(wf::obj({{"id",O["id"]},{"prompt",O["prompt"]},{"answer",O["options"][O["id"].s()=="pads"?1:0]}}));
            const auto Finding=wf::obj({{"t",Game.now},{"note","Two pads with antennas."},{"answers",wf::array(Answers)}});
            if(!Require(Game.action("updateShot",{ID,wf::obj({{"finding",Finding}})}),TEXT("worksheet"))) return;
            const auto Draft=wf::obj({{"pir","PIR-3"},{"action","QUALIFY"},{"reading","CONSISTENT"},{"certainty","PROBABLE"},{"channel","PRIMARY"},
                {"limits",wf::array({"single"})},{"cites",wf::array({ID})},{"comment","Two antennas appear on separate pads. A second view would help confirm the equipment."}});
            if(!Require(Game.action("fileReport",{Draft,Game.now}),TEXT("file report"))) return;
            const auto Receipt=Game.reports.back().data["id"].str();
            SaveGame(); Start(true);
            const auto OriginalFolder=Slot;
            if(!Require(SaveSnapshot(TEXT("QA snapshot"),true),TEXT("save snapshot"))) return;
            const auto* Latest=Shelf.Rows.FindByPredicate([](const FWatchShelfEntry& Entry) {
                return !Entry.Previous && Entry.Meta["quick"].b();
            });
            if(!Require(Latest && LoadSnapshot(*Latest) && Slot!=OriginalFolder && Rate==0 && Picture!=nullptr,TEXT("restore snapshot"))) return;
            NotifyUntil=0;
            if(!Require(Game.reports.size()==1 && Game.reports.back().data["id"].str()==Receipt,TEXT("replay"))) return;
            Page=Screen::Report;
            Work.Directory=Slot; Work.Subject=TEXT("PIR-3"); Work.ViewingReport=Receipt;
            break;
        }
        case 19: View(14852,"LEGION-6","PIR-2"); break;
        case 20: View(14906,"LEGION-6","PIR-4"); break;
        case 21: Page=Screen::Log; break;
        case 22: Advance(51350); Launch(1,"PIR-3",8); break;
        case 23: View(52472,"ICEYE-X49","PIR-6"); break;
        case 24: Advance(wf::Day); Export(); break;
        case 25: OutTab=1; break;
        case 26:
            ReviewTime(14785); OpenLogTab(6); RefreshChart(true);
            if(!Require(Chart.Data["paths"].count()==8 && Chart.Data["sites"].count()>0 &&
                Chart.Data["weather"]["rows"].count()>0,TEXT("operational chart"))) return;
            break;
        case 27:
            Page=Screen::Desk; Asset=Game.collector("LEGION-6"); Pir=Game.target("PIR-3");
            Orbital=true; Chart.Denial=true; Chart.Space=true; break;
        case 28: ReturnTo=Screen::Desk; OpenShelf(); break;
        case 29: OpenHangar(); break;
        case 30: SelectHangar(4); break;
        case 31:
            CloseHangar();
            ReviewTime(wf::Day); Page=Screen::End; SaveGame();
            ReviewSlot=FPaths::GetCleanFilename(Slot);
            Heavy=true; ReviewSeed=38; Start(false);
            if(!Require(Game.heavy && Game.seed==38,TEXT("start heavy watch"))) return;
            Advance(Game.nextEvent());
            if(!Require(Game.cue.object() && Game.now>0,TEXT("next watch alert"))) return;
            break;
        case 32: Game.dismissCue(); View(9395,"PNEO-4","PIR-5b"); break;
        case 33: View(9510,"PNEO-4","PIR-1"); break;
        case 34: View(9612,"PNEO-4","PIR-3"); break;
        case 35: View(15871,"LEGION-6","PIR-1"); break;
        case 36: View(29147,"LEGION-4","PIR-2"); break;
        case 37:
            ReviewSeed=17; Start(false);
            if(!Require(Game.seed==17 && Game.heavy,TEXT("restart heavy watch"))) return;
            View(11936,"PNEO-4","PIR-1"); break;
        case 38: View(24677,"LEGION-6","PIR-3"); break;
        case 39: case 40: {
            if(Page==Screen::Exhibit) CloseExhibit();
            Page=Screen::Log; RefreshChart(true);
            for(auto Site:Chart.Data["sites"].items()) if(Site["id"].s()==(PreviewStep==39?"HQ9-FC":"LASER-ZJ")) {
                OpenExhibit(Site); break;
            }
            if(!Require(Page==Screen::Exhibit,TEXT("site viewer"))) return;
            break;
        }
        case 41: CloseExhibit(); View(74322,"CAPELLA-14","PIR-1"); break;
        case 42:
            // Additional low oblique views independent of the scored watch.
            Heavy=false; ReviewSeed=42; Start(false);
            Launch(0,"PIR-1",54); break;
        case 43: Launch(2,"PIR-2",37); break;
        case 44: Launch(6,"PIR-3",45); break;
        case 45: Advance(Game.assets[6].lift+58); break;
        case 46:
            Heavy=false; ReviewSeed=42; Start(false);
            Launch(0,"PIR-1",46); break;
        case 47: Landscape.DisableSurveyForReview(); break;
        default:
            // Verify two decisions on a separate exercise without changing
            // the archived score or the mission imagery used for comparison.
            Heavy=false; ReviewSeed=42; Start(false);
            if(!Require(Game.recall(Game.collector("RQ4-1")),TEXT("recall starting patrol"))) return;
            Advance(43200);
            if(!Require(!Game.task(0,Game.target("PIR-1")),TEXT("reject expired task"))) return;
            if(!Require(Game.recall(Game.collector("MQ4C-1"),true),TEXT("return for fuel"))) return;
            RequestedSlot=ReviewSlot;
            Start(true);
            if(!Require(Game.seed==42 && Game.now==wf::Day && Game.reports.size()==1,TEXT("restore completed watch"))) return;
            UE_LOG(LogTemp,Display,TEXT("Watchfloor QA completed. Captures %d reports %d score %d"),int(Game.shots.size()),int(Game.reports.size()),Game.score());
            UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false);
            return;
        }
    }
    if(PreviewStep>=42 && PreviewStep<=45 && PreviewFrame==3)
    {
        const float Heading[]={-52,157,106,165};
        const float Dip[]={-18,-12,-20,-15};
        Pan=Heading[PreviewStep-42]; Tilt=Dip[PreviewStep-42]; Locked=false; Zoom=.83f;
    }
    if(PreviewStep==46 && PreviewFrame==3)
    {
        Pan=12; Tilt=-64; Locked=false; Zoom=.75f;
    }
    if(PreviewStep==45 && PreviewFrame==19 && HeightAGL<400.)
    {
        FFileHelper::SaveStringToFile(TEXT("Climb followed the cliff face"),*(Store/TEXT("Failure.txt")));
        UE_LOG(LogTemp,Error,TEXT("Watchfloor QA coastal clearance only %.1f"),HeightAGL);
    }
    if(PreviewStep==8 && PreviewFrame==3) { Pan=-119; Tilt=-10; Locked=false; Zoom=.8f; }
    if((PreviewStep==12 || PreviewStep==13 || PreviewStep==14) && PreviewFrame==3) Zoom=3.3f;
    if(PreviewStep==16 && PreviewFrame==3) Zoom=2.25f;
    if(PreviewStep==32 && PreviewFrame==3) {
        Locked=false; Zoom=1.455f; Game.panX=650; Game.panZ=3250;
    }
    if(PreviewStep==41 && PreviewFrame==3) {
        Locked=false; Zoom=5200.f/5600.f; Game.panX=-8500; Game.panZ=14700;
    }
    if(PreviewFrame>=(Page==Screen::Feed || Page==Screen::Hangar || Page==Screen::Exhibit?24:5)) {
        FScreenshotRequest::RequestScreenshot(false);
        PreviewFrame=0;
    }
}
