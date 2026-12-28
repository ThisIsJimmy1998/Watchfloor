#include "Sites.h"
#include "Camera/PlayerCameraManager.h"

// Seed 42. Each odd field step and each heading-locked step has a second
// exposure with only the relevant aircraft layer suppressed. Keep the
// observer, projection, lighting, world and game clock fixed in each pair.
void ACoralHUD::RunTrafficCheck()
{
    Click=false;
    if(Pending>=0 || FScreenshotRequest::IsScreenshotRequested()) return;
    if(++PreviewFrame==1) ++PreviewStep;
    const auto Require=[&](bool Good,const TCHAR* What)
    {
        if(!Good)
        {
            const FString ErrorText=FString::Printf(TEXT("Traffic check failed at %d, %s. %s"),
                PreviewStep,What,UTF8_TO_TCHAR(Game.message.c_str()));
            UE_LOG(LogTemp,Error,TEXT("%s"),*ErrorText);
            FFileHelper::SaveStringToFile(ErrorText,*(Store/TEXT("Failure.txt")));
            UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false);
        }
        return Good;
    };
    struct FFieldLook
    {
        int32 Second;
        const char *Observer,*ID,*Type,*Phase;
        float Power;
    };
    // Aim at the sampled aircraft from this field's actual holding point.
    // Magnification remains within the player's 16x limit for both scouts.
    static constexpr FFieldLook Windows[]={
        {   23,"MQ9-1","VISIT-BASA-0","F35","roll",5.f},
        { 4573,"MQ9-1","VISIT-BASA-5","F22","roll",5.f},
        { 7343,"MQ9-1","VISIT-BASA-8","C17","roll",1.8f},
        { 8327,"MQ9-1","VISIT-BASA-9","E3","roll",1.9f},
        { 9246,"MQ9-1","VISIT-BASA-10","F16","roll",5.f},
        {12108,"MQ9-1","VISIT-BASA-13","KC130","lineup",2.f},
        {12115,"MQ9-1","VISIT-BASA-13","KC130","roll",2.f},
        {14081,"MQ9-3","VISIT-BAUTISTA-16","F35","taxi-in",5.f},
        {14190,"MQ9-3","PATROL-1","MALE","",16.f},
        {14400,"MQ9-1","SCOUT-2","HALE","",16.f}
    };
    static_assert(UE_ARRAY_COUNT(Windows)==10);
    const bool FieldStep=PreviewStep<=20;
    const bool LockedStep=PreviewStep>=23 && PreviewStep<=30;
    const FFieldLook* Window=FieldStep?&Windows[(PreviewStep-1)/2]:nullptr;
    const bool Visitor=Window && Window->Phase[0];
    const bool Follow=PreviewStep>=11 && PreviewStep<=14;
    // Removing a visitor between paired QA frames is an instantaneous
    // cut. Discard the prior cockpit history before measuring the blank
    // treeline through the same lens. Live traffic stays continuous.
    if(Visitor && TrafficMask==1 && PreviewFrame==2 && PlayerOwner->PlayerCameraManager)
        PlayerOwner->PlayerCameraManager->SetGameCameraCutThisFrame();
    if(PreviewFrame==1)
    {
        NotifyUntil=0;
        TrafficMask=0;
        if(PreviewStep==1 || PreviewStep==21)
        {
            // Never task the holding-pad observers. The later intercept
            // starts with its own legal order in a fresh, isolated exercise.
            Game.observing=false;
            const auto PreviousSlot=Slot;
            Heavy=false; ReviewSeed=42; Start(false); Rate=0;
            if(!Require(Started && CanLoad && Slot!=PreviousSlot && Game.seed==42 && !Game.heavy &&
                Game.now==0 && Game.shots.empty() && Game.reports.empty(),TEXT("fresh standard watch"))) return;
        }
        if(Window)
        {
            if(PreviewStep%2)
            {
                Game.observing=false;
                Advance(Window->Second);
                Asset=Game.collector(Window->Observer); Pir=Game.target("PIR-1");
                if(!Require(Asset>=0 && Pir>=0,TEXT("holding observer"))) return;
                // The KC-130 pair uses the optional Follow traffic control
                // and keeps it active through the second time sample.
                if(PreviewStep!=13) OpenSensor(Asset);
                else Game.observing=true;
                Clean=true;
            }
            else TrafficMask=Visitor?1:2;
        }
        else if(LockedStep)
        {
            static constexpr int32 Moments[]={15214,15217,15219,15221};
            if(PreviewStep==23) ToggleTracking();
            if(PreviewStep%2) Advance(Moments[(PreviewStep-23)/2]);
            else TrafficMask=2;
            Clean=true;
        }
        else switch(PreviewStep)
        {
        case 21:
            Asset=Game.collector("MQ9-3"); Pir=Game.target("PIR-2");
            if(!Require(Game.task(Asset,Pir),TEXT("MQ9-3 order"))) return;
            Advance(15210);
            OpenSensor(Asset);
            if(!Require(Game.state["intercept"]["patrol"].s()=="QRA-LS" &&
                !Game.state["intercept"]["choice"].has() && Game.camera(Asset).canLookAhead,
                TEXT("player warning"))) return;
            break;
        case 22:
            if(!Require(Game.action("respond",{Game.state["intercept"]["asset"],"proceed",Game.now}),
                TEXT("acknowledge warning"))) return;
            ChangeSight(false);
            if(!Require(ViewingAhead && Game.camera(Asset).freeLook,TEXT("open navigation view"))) return;
            if(!Require(!Game.capture(Asset) && Game.shots.empty(),TEXT("no shutter in free look"))) return;
            break;
        case 31:
            ToggleTracking();
            Pan=-3.f; Tilt=4.8f; Zoom=1.7f; Clean=false;
            break;
        case 32:
            ChangeSight(true); Clean=false;
            break;
        default:
        {
            const FString Original=Slot;
            SaveGame();
            if(!Require(CanLoad,TEXT("save isolated intercept"))) return;
            Start(true);
            if(!Require(Started && Slot==Original && Game.now==15221 && !ViewingAhead &&
                Game.state["intercepts"].count()==1 && Game.state["intercepts"][0]["choice"].s()=="proceed" &&
                Game.shots.empty() &&
                Game.reports.empty(),TEXT("restore decision without exposure"))) return;
            UE_LOG(LogTemp,Display,TEXT("Traffic check completed with 32 frames and zero exposures"));
            UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false);
            return;
        }
        }
    }
    if(Window && (PreviewStep%2) && PreviewFrame==3)
    {
        if(Follow) { if(PreviewStep==11) ToggleTraffic(); }
        else
        {
            Locked=false;
            const auto Lens=Game.camera(Asset);
            const FVector From=Camera->GetActorLocation()*.01;
            bool Found=false;
            for(const auto& Row:Lens.data[Visitor?"visitors":"redAir"].items())
            {
                if(Row["id"].s()!=Window->ID || Row["type"].s()!=Window->Type) continue;
                const FVector To=Visitor ? FVector(Row["x"].n(),Row["y"].n(),Row["agl"].n()+3.) :
                    FVector(-Row["z"].n(),Row["x"].n(),Row["height"].n());
                const FRotator Aim=(To-From).Rotation();
                Pan=float(FMath::UnwindDegrees(Aim.Yaw-Lens.yaw));
                Tilt=float(Aim.Pitch-Lens.pitch);
                Zoom=Window->Power;
                Found=true;
                break;
            }
            if(!Require(Found,TEXT("aircraft position for hold view"))) return;
        }
    }
    if(PreviewFrame==20)
    {
        const auto C=Game.camera(Asset);
        if(!Require(Page==Screen::Feed && C.live && FrameAge>=4 && Game.shots.empty() &&
            Game.reports.empty() && Scene==(C.field>=0?C.field:C.site+3),TEXT("stable live view"))) return;
        if(Window && !Require(C.field>=0 && Game.now==Window->Second && FollowingTraffic==Follow &&
            Game.assets[Asset].data["flight"]["phase"].s()=="hold",TEXT("hold camera"))) return;
        if(!FieldStep)
        {
            const bool Navigation=PreviewStep!=21 && PreviewStep!=32;
            if(!Require(C.freeLook==Navigation && C.canCapture!=Navigation &&
                C.headingLocked==LockedStep && Game.state["intercept"]["patrol"].s()=="QRA-LS",
                TEXT("free view, heading lock or cue"))) return;
            if(PreviewStep==31 && !Require(FMath::Abs(C.pitch-4.8)<.1 && C.fov<20.,TEXT("steer view"))) return;
        }
        // Project the aircraft position using the camera actually sent to
        // Metal. The image check compares local contrast at this position.
        TArray<wf::J> Points;
        if(Window || LockedStep)
        {
            const double A=FMath::DegreesToRadians(FieldStep?0.:CoralSites::Heading(C.site));
            const double Sine=FMath::Sin(A), Cosine=FMath::Cos(A);
            const double Scale=.5/FMath::Tan(FMath::DegreesToRadians(.5*RasterFOV));
            for(const auto& Row:C.data[Visitor?"visitors":"redAir"].items())
            {
                if(Window && (Row["id"].s()!=Window->ID || Row["type"].s()!=Window->Type)) continue;
                if(Visitor && !Require(Row["phase"].s()==Window->Phase && Row["gear"].n()==1.,
                    TEXT("ground phase and gear"))) return;
                if(LockedStep && Row["type"].s()!="PATROL") continue;
                const double X=Row["x"].n(),Z=Row["z"].n();
                const FVector Position=Visitor ? FVector(X,Row["y"].n(),Row["agl"].n()+3.) :
                    FVector(X*Sine-Z*Cosine,X*Cosine+Z*Sine,Row["height"].n());
                const FVector Local=Camera->GetActorTransform().InverseTransformPosition(Position*100.);
                if(Local.X<=0.) continue;
                const double U=.5+Scale*Local.Y/Local.X;
                const double V=.5-Scale*Local.Z/Local.X*Game.width/Game.height;
                if(U<=0. || U>=1. || V<=0. || V>=1.) continue;
                Points.Add(wf::obj({{"u",U},{"v",V},{"row",Row}}));
            }
            if(!Require(Points.Num()==(PreviewStep==25 || PreviewStep==26 || PreviewStep==27 || PreviewStep==28?2:1),
                TEXT("expected contacts inside viewport"))) return;
        }
        const auto Record=wf::obj({{"step",PreviewStep},{"t",Game.now},{"slot",FPaths::GetCleanFilename(Slot)},
            {"asset",Game.assets[Asset].uid},{"cloud",C.data["fieldWeather"]},{"control",TrafficMask},{"free",C.freeLook},{"follow",FollowingTraffic},
            {"locked",C.headingLocked},{"capture",C.canCapture},{"fov",RasterFOV},
            {"azimuth",LookAz},{"elevation",LookEl},{"contacts",wf::array(Points)}}).dump();
        if(!Require(FFileHelper::SaveStringToFile(Record,*(Store/FString::Printf(TEXT("QA-%02d.json"),PreviewStep)),
            FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM),TEXT("write projected contacts"))) return;
    }
    if(PreviewFrame>=24)
    {
        // The opaque and glass controls use separate launches. Match the
        // temporal sample before readback so tree edges seen through the
        // canopy stay registered across launches and on the blank frame.
        if(Visitor)
        {
            const int32 Phase=WatchSamplePhase(Canvas->SceneView);
            if(!Require(Phase>=0 && PreviewFrame<=152,TEXT("visitor AA sample unavailable"))) return;
            if(Phase!=0) return;
            UE_LOG(LogTemp,Display,TEXT("Visitor test %d frame %d AA sample %d"),PreviewStep,PreviewFrame,Phase);
        }
        FScreenshotRequest::RequestScreenshot(false);
        PreviewFrame=0;
    }
}
