#include "CoralHUD.h"
#include "UnrealClient.h"
#include "InputKeyEventArgs.h"
#include "GameFramework/PlayerController.h"
#include "Engine/Canvas.h"
#include "SceneView.h"
#include "SceneManagement.h"
#include "RenderingThread.h"
#include "Kismet/KismetSystemLibrary.h"
#include "Misc/CommandLine.h"
#include "Misc/Parse.h"

namespace
{
// Optional second pass. Each row is a real collector window. Steering is
// in metres east/south of the normal cue, subject to the player's lens
// limits. Index selects the subject to verify, never its rendered position.
// Keep the same aim for 85–87 so the cruiser crosses a fixed field of view.
struct FReviewLook
{
    int Step, Seed, Second;
    const char *Collector, *Target, *Key, *Answer, *Kind;
    int Index;
    const char* Phase;
    int East, South, Width;
};

constexpr FReviewLook VariantLooks[]={
    {54,42,3305,"ICEYE-X49","PIR-2b","SORTIE","true","lhd",1,"",10290,1916,1500},
    {55,42,14785,"LEGION-6","PIR-3","RADARS","true","radar",0,"",-95,-102,340},
    {56,42,28317,"LEGION-4","PIR-4","MILITIA","true","trawler",0,"",-522,-194,410},
    {57,42,52472,"ICEYE-X49","PIR-6","SUBS","benign","ssbn",2,"",345,-515,740},
    {58,42,52603,"ICEYE-X49","PIR-1","COMBATANTS","true","destroyer",0,"",12206,-5403,720},
    {59,38,9395,"PNEO-4","PIR-5b","BARRIER","true","workboat",1,"",720,3410,650},
    {60,38,9612,"PNEO-4","PIR-3","FIGHTERS","benign","decoy",6,"",-64,-33,390},
    {61,38,15871,"LEGION-6","PIR-1","DREDGE","true","dredger",1,"",-330,-20,740},
    {62,38,27207,"CAPELLA-13","PIR-2","AMPHIB","true","lhd",1,"",-183,72,850},
    {63,17,11923,"PNEO-4","PIR-3","SUBS","true","ssbn",0,"",-428,2,750},
    {64,17,32151,"LEGION-4","PIR-6","DREDGE","benign","wreck",0,"",340,185,780},
    {65,17,74322,"CAPELLA-14","PIR-1","SAG","different","replenishment",0,"",-8990,14550,960},
    {66,12,2862,"UMBRA-07","PIR-1","SAG","benign","bulk",0,"",35259,-10828,950},
    {67,12,10677,"MQ9-3","PIR-3","FIGHTERS","true","fighter",6,"parked",-64,-33,175},
    {68,12,10727,"MQ9-3","PIR-3","FIGHTERS","true","fighter",6,"taxi",-38,-90,155},
    {69,12,11109,"MQ9-3","PIR-3","FIGHTERS","true","fighter",6,"roll",833,-1168,145},
    {70,12,11121,"MQ9-3","PIR-3","FIGHTERS","true","fighter",6,"roll",402,-734,125},
    {71,12,11128,"MQ9-3","PIR-3","FIGHTERS","true","fighter",6,"air",-8,-322,120},
    {72,12,11138,"MQ9-3","PIR-3","FIGHTERS","true","fighter",6,"air",-790,463,125},
    {73,12,11142,"MQ9-3","PIR-3","FIGHTERS","true","fighter",6,"air",-1166,841,160},
    {74,12,15714,"MQ9-3","PIR-3","FIGHTERS","true","fighter",6,"air",1107,-1443,180},
    {75,12,15722,"MQ9-3","PIR-3","FIGHTERS","true","fighter",6,"landing",673,-1007,145},
    {76,12,15780,"MQ9-3","PIR-3","FIGHTERS","true","fighter",6,"taxi-in",-167,-163,165},
    {77,12,64388,"CAPELLA-13","PIR-8","RADARS","benign","dome",0,"",-95,-102,330},
    {78,61,20190,"RQ170-1","PIR-5","FIGHTERS","different","uav",3,"parked",-77,95,345},
    {79,61,20300,"RQ170-1","PIR-5","FIGHTERS","different","uav",3,"taxi",-87,85,345},
    {80,61,20774,"RQ170-1","PIR-5","FIGHTERS","different","uav",3,"roll",841,-1175,345},
    {81,61,20812,"RQ170-1","PIR-5","FIGHTERS","different","uav",3,"air",-281,-48,345},
    {82,61,67439,"CAPELLA-14","PIR-8","AMPHIB","benign","hospital",2,"",106,197,810},
    {83,218,880,"LEGION-4","PIR-3","COMBATANTS","different","submarine",1,"",16699,-55,630},
    {84,218,5926,"ICEYE-X49","PIR-1","AMPHIB","different","minelayer",0,"",-462,-44,740},
    {85,218,17785,"LEGION-6","PIR-2","SAG","true","cruiser",0,"",10904,-8127,900},
    {86,218,17809,"LEGION-6","PIR-2","SAG","true","cruiser",0,"",10904,-8127,900},
    {87,218,17831,"LEGION-6","PIR-2","SAG","true","cruiser",0,"",10904,-8127,900},
    {88,15,54225,"ICEYE-X49","PIR-6","SUBS","different","ssbn",1,"",-380,197,910},
    {89,15,54367,"ICEYE-X49","PIR-5","COMBATANTS","benign","cable",0,"",31070,-9520,850},
    {90,14,48097,"UMBRA-07","PIR-7","MILITIA","different","missileboat",0,"",-520,-190,420},
    {91,43,2863,"UMBRA-07","PIR-1","MILITIA","benign","fishing",2,"",16,144,650},
    {92,43,84237,"LEGION-4","PIR-8","SORTIE","benign","lhd",1,"",-170,-360,1080},
    {93,76,2564,"LEGION-4","PIR-4","RADARS","different","tel",0,"",-95,-102,440},
    {94,76,2802,"LEGION-4","PIR-2b","BARRIER","benign","pen",0,"",-9281,9545,580},
    {95,97,19731,"LEGION-6","PIR-1","DREDGE","different","heavylift",0,"",-185,210,845},
    {96,97,67294,"CAPELLA-13","PIR-8","SORTIE","different","lhd",1,"",-143,-1188,1020},
    {97,9,16953,"LEGION-6","PIR-2b","BARRIER","different","workboat",0,"",-1531,3198,460},
};
constexpr int FirstVariant=54;
static_assert(FirstVariant+UE_ARRAY_COUNT(VariantLooks)==98);
}

// Exercise seed 42 using the same projection, command handlers, exposure
// callback, files and Metal renderer as the standalone game.
#include "TransitionCheck.inl"

void ACoralHUD::RunPreview()
{
    Click=false;
    if(Pending>=0 || FScreenshotRequest::IsScreenshotRequested()) return;
    if(++PreviewFrame==1) ++PreviewStep;
    const int LookIndex=PreviewStep-FirstVariant;
    const FReviewLook* Look=LookIndex>=0 && LookIndex<int(UE_ARRAY_COUNT(VariantLooks)) &&
        FParse::Param(FCommandLine::Get(),TEXT("WatchVariants")) ? &VariantLooks[LookIndex] : nullptr;
    auto Require=[&](bool Success,const TCHAR* Operation) {
        if(!Success) {
            UE_LOG(LogTemp,Error,TEXT("Watchfloor QA failed %s at step %d. %s"),Operation,PreviewStep,UTF8_TO_TCHAR(Game.message.c_str()));
            FFileHelper::SaveStringToFile(FString::Printf(TEXT("Failed %s at step %d. %s"),Operation,PreviewStep,UTF8_TO_TCHAR(Game.message.c_str())),*(Store/TEXT("Failure.txt")));
            UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false);
        }
        return Success;
    };
#include "SensorPairs.inl"
#include "FootprintCheck.inl"
#include "RetaskCheck.inl"
#include "NightCheck.inl"
#include "ClockCheck.inl"
    if(TransitionQA && PreviewStep>=26) { RunTransitionCheck(); return; }
    if(PreviewFrame==1)
    {
        NotifyUntil=0;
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
        case 3: Page=Screen::Plan; PanelClosed=false; break;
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
        case 16: MX=W*.5f-40; MY=H-72; Click=true; break;
        case 17:
            if(!Require(Game.shots.size()==1 && Picture && !ReceiptID.IsEmpty(),TEXT("capture"))) return;
            MX=W/2+170; MY=H-184; Click=true;
            break;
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
            if(!Require(Latest && LoadSnapshot(*Latest) && Slot!=OriginalFolder && Rate==1 && ResumeRate==1 &&
                !Rewinding && Picture!=nullptr,TEXT("restore snapshot"))) return;
            Rate=0;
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
            Orbital=true; PanelClosed=true; Chart.Denial=true; Chart.Space=true; break;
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
        // Each normal side view is followed by an inspection of that loaded
        // scene from above. Never change an operational flight or its clock.
        case 48:
            // Step 47 disabled the survey on the same field. Reset the
            // scene as well as the watch before the next player capture.
            Landscape.Clear(); Scene=-1;
            Heavy=false; ReviewSeed=42; Start(false);
            Launch(0,"PIR-1",16); break;
        case 50: Launch(2,"PIR-2",-18); break;
        case 52: Launch(6,"PIR-3",17); break;
        case 49: case 51: case 53: Clean=true; break;
        default:
            if(Look)
            {
                Game.observing=false;
                if(LookIndex==0 || VariantLooks[LookIndex-1].Seed!=Look->Seed)
                {
                    // Use a fresh exercise per seed. Reusing the scored slot
                    // here would also reuse its tasking and collection record.
                    Landscape.Clear(); Scene=-1;
                    const FString PriorSlot=Slot;
                    ReviewSeed=Look->Seed; Heavy=ReviewSeed!=42; Start(false);
                    if(!Require(Started && CanLoad && Slot!=PriorSlot && Game.seed==ReviewSeed && Game.heavy==Heavy &&
                        Game.now==0 && Game.shots.empty() && Game.reports.empty(),TEXT("open variant watch"))) return;
                    if(ReviewSeed==12 && !Require(Game.task(Game.collector("MQ9-3"),Game.target("PIR-3")),
                        TEXT("task fighter observer"))) return;
                    if(ReviewSeed==61)
                    {
                        Advance(14640);
                        if(!Require(Game.task(Game.collector("RQ170-1"),Game.target("PIR-5")),TEXT("task UAV observer"))) return;
                    }
                }
                Advance(Look->Second);
                Pir=Game.target(Look->Target); Asset=Game.collector(Look->Collector);
                if(!Require(PreviewStep==Look->Step && Pir>=0 && Asset>=0 && Game.now==Look->Second,
                    TEXT("select variant cue"))) return;
                OpenSensor(Asset); Clean=true;
                const auto C=Game.camera(Asset);
                if(!Require(C.live && C.canCapture && C.pir==Pir && C.key==Look->Key && C.variant==Look->Answer,
                    TEXT("live variant feed"))) return;
                break;
            }
            // Verify two decisions on a separate exercise without changing
            // the archived score or the mission imagery used for comparison.
            Heavy=false; ReviewSeed=42; Start(false);
            if(!Require(Game.recall(Game.collector("RQ4-1")),TEXT("recall starting patrol"))) return;
            Advance(43200);
            if(!Require(!Game.task(0,Game.target("PIR-1")),TEXT("reject expired task"))) return;
            if(!Require(Game.recall(Game.collector("MQ4C-1"),true),TEXT("return for fuel"))) return;
            RequestedSlot=ReviewSlot;
            Start(true);
            if(!Require(CanLoad && FPaths::GetCleanFilename(Slot)==ReviewSlot && Game.seed==42 &&
                Game.now==wf::Day && Game.shots.size()==1 && Game.reports.size()==1,TEXT("restore completed watch"))) return;
            UE_LOG(LogTemp,Display,TEXT("Watchfloor QA completed. Captures %d reports %d score %d"),int(Game.shots.size()),int(Game.reports.size()),Game.score());
            UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false);
            return;
        }
    }
    if(Look && PreviewFrame==3)
    {
        Locked=false; Game.panX=Look->East; Game.panZ=Look->South;
        Zoom=float(Game.camera(Asset).data["extent"].n()/Look->Width);
    }
    if(Look && PreviewFrame==20)
    {
        // Record the actual constrained sensor projection, after the lens and
        // scene have settled. The same metadata is checked against the PNG.
        const auto C=Game.camera(Asset);
        const auto O=C.data["objects"][Look->Index];
        const double East=O["x"].n()-C.data["panX"].n(), South=O["z"].n()-C.data["panZ"].n();
        if(!Require(C.live && C.canCapture && C.pir==Pir && !C.data["ccd"].b() &&
            C.data["jam"].n()==0 && C.data["dazzle"].n()==0 &&
            Scene==C.site+3 && Population==C.count && FrameAge>=4 &&
            O["kind"].s()==Look->Kind && (!Look->Phase[0] || O["phase"].s()==Look->Phase) &&
            East*East+South*South<FMath::Square(.23*C.span),TEXT("frame variant subject"))) return;
        const auto Data=wf::obj({{"step",PreviewStep},{"seed",Game.seed},{"slot",FPaths::GetCleanFilename(Slot)},
            {"t",Game.now},{"asset",Game.assets[Asset].uid},{"pir",Game.pirs[C.pir].id},{"key",C.key},
            {"variant",C.variant},{"mode",wf::name(C.mode)},{"width",C.span},{"panX",C.data["panX"]},
            {"panZ",C.data["panZ"]},{"object",O}}).dump();
        if(!Require(FFileHelper::SaveStringToFile(Data,*(Store/FString::Printf(TEXT("QA-%02d.json"),PreviewStep)),
            FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM),TEXT("save variant metadata"))) return;
    }
    if(PreviewStep>=42 && PreviewStep<=45 && PreviewFrame==3)
    {
        const float Heading[]={-52,157,106,165};
        const float Dip[]={-18,-12,-20,-15};
        Pan=Heading[PreviewStep-42]; Tilt=Dip[PreviewStep-42]; Locked=false; Zoom=.83f;
    }
    if((PreviewStep==48 || PreviewStep==50 || PreviewStep==52) && PreviewFrame==3)
    {
        Locked=false;
        if(PreviewStep==50)
        {
            // Align with the terminal while passing it on the ground roll.
            const auto C=Game.camera(Asset);
            Pan=FMath::RadiansToDegrees(FMath::Atan2(-328.,346.-C.along));
            Tilt=3.f; Zoom=1.08f;
        }
        else
        {
            Pan=PreviewStep==52?96.f:-101.f; Tilt=-11.f; Zoom=.81f;
        }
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
    if(PreviewStep==17 && PreviewFrame==2 && !Require(Page==Screen::Image,TEXT("open saved exposure"))) return;
    if(PreviewStep==17)
    {
        auto Press=[&](float X,float Y){ MX=X; MY=Y; Click=true; };
        if(PreviewFrame==3) Press(264,H-142);
        if(PreviewFrame>=4 && PreviewFrame<=21)
        {
            if(!Require(Measuring,TEXT("ruler toggle"))) return;
            Press(240+225*(PreviewFrame%2),245+34*((PreviewFrame-4)/2));
        }
        if(PreviewFrame==22 || PreviewFrame==23)
        {
            if(!Require(Rulers.Num()==8 && Work.Measurements==8,TEXT("eight retained rulers"))) return;
            Press(W-629,H-142);
        }
        if(PreviewFrame==24)
        {
            if(!Require(LastChipCaption.EndsWith(TEXT("GSD 0.40 m · EL 54°")),TEXT("chip caption"))) return;
            Press(375,H-142);
        }
        if(PreviewFrame==25)
        {
            if(!Require(Rulers.IsEmpty() && !Work.Measurements,TEXT("clear rulers"))) return;
            Press(264,H-142);
        }
        if(PreviewFrame>=26) { MX=MY=-1; NotifyUntil=0; }
    }
    // The held shutter consumes three of the original nine lit draws.
    // Keep those draws fixed so the real-time sky captures stay in phase.
    if(PreviewFrame>=(PreviewStep==17?ReviewHoldTicks:PreviewStep==16?6:
        Page==Screen::Feed || Page==Screen::Hangar || Page==Screen::Exhibit?24:5))
    {
        // Only the scripted regression watch compares pixel positions to
        // pre-shutter builds. The camera cut discards the exposure history,
        // restarting the AA sequence. Recover its phase on the unlit worksheet
        // without changing the lens, the sky, or the number of AA samples.
        if((PreviewStep==15 || PreviewStep==16) && Canvas->SceneView && Canvas->SceneView->State)
        {
            int32 Phase=-1;
            ENQUEUE_RENDER_COMMAND(WatchfloorReadPhase)(
                [State=Canvas->SceneView->State,&Phase](FRHICommandListImmediate&)
                {
                    Phase=int32(State->GetCurrentTemporalAASampleIndex());
                });
            FlushRenderingCommands();
            if(Phase>=0)
            {
                // Original watch had one fewer startup input drain frame.
                // Extra whole periods are harmless. The period itself varies
                // with screen percentage, so never take a fixed modulo here.
                if(PreviewStep==15) ReviewHoldTicks=29+Phase-1+9;
                else ReviewHoldTicks=FMath::Max(29,ReviewHoldTicks-Phase);
                UE_LOG(LogTemp,Display,TEXT("Watchfloor comparison step %d AA %d worksheet %d"),
                       PreviewStep,Phase,ReviewHoldTicks);
            }
        }
        FScreenshotRequest::RequestScreenshot(false);
        PreviewFrame=0;
    }
}
