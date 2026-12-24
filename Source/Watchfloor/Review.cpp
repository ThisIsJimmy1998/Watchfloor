#include "CoralHUD.h"
#include "UnrealClient.h"
#include "Kismet/KismetSystemLibrary.h"

// -WatchQA uses a separate operation directory. Exercise the real HUD, game clock,
// screenshot delegate and disk persistence on Metal without changing player saves.
void ACoralHUD::RunPreview()
{
    Click=false;
    if(Pending>=0 || FScreenshotRequest::IsScreenshotRequested()) return;
    if(++PreviewFrame==1)
    {
        ++PreviewStep; NotifyUntil=0;
        switch(PreviewStep)
        {
        case 1: break;
        case 2: Start(false); break;
        case 3: Page=Screen::Plan; break;
        case 4: Game.task(0,0); OpenSensor(0); Advance(12); break;
        case 5: Advance(45); break;
        case 6: Advance(82); break;
        case 7: Advance(100); break;
        case 8: Advance(180); OpenSensor(7); break;
        case 9: MX=W-178; MY=H-42; Click=true; break;
        case 10: Page=Screen::Image; break;
        case 11:
            if(!Game.shots.empty()) { Game.analyze(0,Game.shots[0].camera.count); Game.report(0,1,0); }
            SaveGame(); Start(true); Page=Screen::Report; break;
        case 12: Game.task(2,1); OpenSensor(2); Advance(Game.assets[2].lift+13); break;
        case 13: ResetLens(); Advance(Game.assets[2].lift+18); break;
        case 14: Game.task(6,2); OpenSensor(6); Advance(Game.assets[6].lift+6); break;
        case 15: Advance(Game.assets[6].lift+23); Pan=-83; Tilt=-6; Locked=false; break;
        case 16: Advance(1712); OpenSensor(9); break;
        case 17: Advance(5475); OpenSensor(8); break;
        case 18: Advance(12400); OpenSensor(0); break;
        case 19: Game.cycleMode(0); break;
        case 20: Advance(19735); OpenSensor(14); break;
        case 21: Advance(35200); OpenSensor(8); break;
        case 22: Advance(51350); OpenSensor(14); break;
        case 23: Game.task(1,5); OpenSensor(1); Advance(Game.assets[1].lift+8); break;
        case 24: Advance(wf::Day); Export(); break;
        default:
            UE_LOG(LogTemp,Display,TEXT("Watchfloor QA completed. Captures %d reports %d score %d"),int(Game.shots.size()),int(Game.reports.size()),Game.score());
            UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false);
            return;
        }
    }
    // After capturing the frame at 1x, pull back to check the apron surroundings.
    if(PreviewStep==9 && PreviewFrame==3) Zoom=.4f;
    if(PreviewStep==12 && PreviewFrame==3) { Pan=-119; Tilt=-10; Locked=false; Zoom=.8f; }
    if(PreviewStep==18 && PreviewFrame==3) Zoom=.6f;
    if(PreviewFrame>=(Page==Screen::Feed?26:5))
    {
        FScreenshotRequest::RequestScreenshot(false);
        PreviewFrame=0;
    }
}
