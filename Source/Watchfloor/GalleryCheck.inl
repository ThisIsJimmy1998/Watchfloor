// Only -WatchGalleryQA. All menu, hangar, Conditions and exhibit actions
// below are HUD clicks. Probe shots are test-only camera inspections.
#include "ProceduralMeshComponent.h"

void ACoralHUD::RunGalleryCheck()
{
    Click=false;
    if(FScreenshotRequest::IsScreenshotRequested()) return;
    const auto Require=[&](bool Good,const TCHAR* What)
    {
        if(!Good)
        {
            const FString Detail=FString::Printf(TEXT("Gallery action %d, frame %d failed: %s"),
                GalleryAction,PreviewFrame,What);
            FFileHelper::SaveStringToFile(Detail,*(Store/TEXT("Failure.txt")));
            UE_LOG(LogTemp,Error,TEXT("%s"),*Detail);
            UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false);
        }
        return Good;
    };
    enum class EVisit { Begin,Menu,Enter,Pause,Choose,BlueButton,Time,MidFold,CheckGear,Exit,Desk,
        Requirements,Log,Conditions,Row,View,RedButton,Site,CheckSite,Back,Still,Probe,Panel,End };
    enum EPart : int32 { Wing=1, LeftLeg, RightLeg, BatteryFlag, Search, Engage, Truck0, Truck1, Truck2, Truck3,
        Director, Tracker, LaserFlag };
    struct FVisit { EVisit Op; int32 Value=0; const TCHAR* Name=nullptr; };
    // Distances in BlueButton are from the right edge of the logical HUD.
    // Time samples use the idle display clock only. No decisions are queued.
    static constexpr FVisit Visits[]={
        {EVisit::Begin},{EVisit::Menu},{EVisit::Enter},{EVisit::Pause},
        {EVisit::Panel,0,TEXT("hangar")},{EVisit::BlueButton,1088},
        {EVisit::Still,1,TEXT("mq9-optics")},{EVisit::BlueButton,1088},{EVisit::CheckGear,1},
        {EVisit::BlueButton,866},{EVisit::Time,20},
        {EVisit::Still,3,TEXT("mq9-pusher-a")},{EVisit::Probe,Wing,TEXT("wing-steady")},
        {EVisit::Time,580},{EVisit::Still,3,TEXT("mq9-pusher-b")},{EVisit::Probe,Wing,TEXT("wing-flash")},
        {EVisit::BlueButton,977},{EVisit::Still,2,TEXT("mq9-nose")},{EVisit::Probe,LeftLeg,TEXT("mq9-port")},
        {EVisit::Probe,RightLeg,TEXT("mq9-starboard")},
        {EVisit::BlueButton,715},{EVisit::BlueButton,574},{EVisit::MidFold},
        {EVisit::Still,2,TEXT("mq9-fold")},{EVisit::Probe,LeftLeg,TEXT("mq9-port-fold")},
        {EVisit::Probe,RightLeg,TEXT("mq9-starboard-fold")},
        {EVisit::BlueButton,574},{EVisit::BlueButton,574},{EVisit::CheckGear,0},
        {EVisit::Choose,1},{EVisit::CheckGear,0},{EVisit::BlueButton,977},
        {EVisit::Still,1,TEXT("mq4-optics")},{EVisit::BlueButton,866},{EVisit::Still,2,TEXT("mq4-nose")},
        {EVisit::Choose,2},{EVisit::CheckGear,0},{EVisit::BlueButton,866},{EVisit::Still,2,TEXT("rq4-nose")},
        {EVisit::Choose,3},{EVisit::CheckGear,1},{EVisit::BlueButton,866},{EVisit::Still,2,TEXT("rq170-nose")},
        {EVisit::Choose,4},{EVisit::CheckGear,1},{EVisit::BlueButton,866},{EVisit::Still,2,TEXT("rq180-nose")},
        {EVisit::BlueButton,456},{EVisit::BlueButton,338},{EVisit::BlueButton,216},
        {EVisit::Exit},{EVisit::Enter},{EVisit::Exit},{EVisit::Desk},
        {EVisit::Requirements},{EVisit::Log},{EVisit::Conditions},{EVisit::Row},{EVisit::View},
        {EVisit::CheckSite,0},{EVisit::RedButton,96},{EVisit::Panel,97,TEXT("battery-overhead")},
        {EVisit::RedButton,249},{EVisit::Time,0},
        {EVisit::Probe,BatteryFlag,TEXT("battery-flag-a")},{EVisit::Probe,Search,TEXT("search-a")},
        {EVisit::Probe,Engage,TEXT("engagement-a")},{EVisit::Time,2100},
        {EVisit::Probe,BatteryFlag,TEXT("battery-flag-b")},{EVisit::Probe,Search,TEXT("search-b")},
        {EVisit::Probe,Engage,TEXT("engagement-b")},
        {EVisit::Probe,Truck0,TEXT("pack-0")},{EVisit::Probe,Truck1,TEXT("pack-1")},
        {EVisit::Probe,Truck2,TEXT("pack-2")},{EVisit::Probe,Truck3,TEXT("pack-3")},
        {EVisit::Site,1},{EVisit::CheckSite,1},{EVisit::Site,2},{EVisit::CheckSite,2},
        {EVisit::Site,5},{EVisit::CheckSite,5},{EVisit::Probe,Director,TEXT("director-parked")},
        {EVisit::Probe,Tracker,TEXT("tracker-parked")},{EVisit::Site,4},{EVisit::CheckSite,4},
        {EVisit::Site,3},{EVisit::CheckSite,3},{EVisit::Panel,98,TEXT("laser")},
        {EVisit::Probe,Director,TEXT("director-tracking")},{EVisit::Probe,Tracker,TEXT("tracker-tracking")},
        {EVisit::Probe,LaserFlag,TEXT("laser-flag")},
        {EVisit::Back},{EVisit::View},{EVisit::CheckSite,0},{EVisit::Back},{EVisit::End}
    };
    const auto& V=Visits[GalleryAction];
    const int32 N=V.Value;
    if(!Require(++PreviewFrame<360,TEXT("input or screenshot timed out"))) return;
    if(V.Op==EVisit::Begin)
    {
        Heavy=false; ReviewSeed=42; Start(false); Rate=0;
        if(!Require(Started && CanLoad && Game.seed==42,TEXT("isolated seed 42"))) return;
        Advance(1800.);
        GalleryScore=Game.score();
        GalleryRecord=Game.save();
        if(!Require(!GalleryRecord.IsEmpty() && FFileHelper::SaveStringToFile(GalleryRecord,*(Store/TEXT("Before.txt")),
            FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM),TEXT("starting record"))) return;
    }
    if(!Require(Pending<0 && Rate==0 && Game.now==1800. && Game.highWater==Game.now && Game.score()==GalleryScore &&
        Game.shots.empty() && Game.reports.empty() && Pir==0 && Asset==0,TEXT("watch changed"))) return;

    const auto Press=[&](float X,float Y){MX=X; MY=Y; Click=true;};
    const auto Closed=[&](Screen Expected)
    {
        return Page==Expected && Scene==-1 && !Landscape.Root() && !Hangar.Plane.IsValid() &&
            !Exhibit.Pennant.IsValid() && Exhibit.Sites.IsEmpty() && Game.save()==GalleryRecord;
    };
    const auto Same=[](double A,double B){return FMath::Abs(FMath::UnwindDegrees(A-B))<.002;};
    if(Page==Screen::Hangar)
    {
        if(!Require(Scene==99 && Hangar.Plane.IsValid() && Hangar.Gear.IsValid() && !Hangar.Gear->IsVisible() &&
            Hangar.Legs[0].IsValid() && Hangar.Legs[1].IsValid() && Hangar.Legs[2].IsValid() &&
            Hangar.Prop.IsValid()==(Hangar.Selected==0) && bool(Hangar.LensBounds.IsValid)==(Hangar.Selected<2),
            TEXT("airframe and detail availability"))) return;
        const double Beat=FMath::Fmod(Hangar.MotionTime,1.2);
        const bool Flash=(Beat>.55 && Beat<.62) || (Beat>.70 && Beat<.77);
        const double Down=FMath::SmoothStep(0.,1.,Hangar.GearPosition);
        if(!Require(Hangar.Plane->GetNumSections()>=5 && Hangar.Plane->IsMeshSectionVisible(1)!=Flash &&
            Hangar.Plane->IsMeshSectionVisible(2)==Flash && Hangar.Plane->IsMeshSectionVisible(3)==(Beat<.12) &&
            Hangar.Plane->IsMeshSectionVisible(4) && Hangar.Legs[0]->IsMeshSectionVisible(1)==(Down>.985) &&
            (!Hangar.Prop.IsValid() || (Hangar.Prop->IsMeshSectionVisible(0) &&
            Same(Hangar.Prop->GetRelativeRotation().Roll,FMath::RadiansToDegrees(18.*Hangar.MotionTime)))),
            TEXT("propeller and lights"))) return;
        const double Fold=FMath::RadiansToDegrees(1.-Down);
        for(int32 I=0;I<3;++I)
        {
            const auto* Leg=Hangar.Legs[I].Get();
            const double Side=FMath::Sign(Leg->GetRelativeLocation().Y);
            const FRotator Expected=I==0?FRotator(-Fold*(Hangar.Selected==0?1.941:UE_DOUBLE_PI*.5),0.,0.):
                Hangar.Selected==0?FRotator(-Fold*1.616,Side*Fold*.65,0.):FRotator(0.,0.,Side*Fold*1.51);
            if(!Require(Leg->IsVisible()==(Down>.001) && (!Leg->IsVisible() ||
                Leg->GetRelativeRotation().Quaternion().Equals(Expected.Quaternion(),.0001)),
                TEXT("three gear hinges"))) return;
        }
    }
    if(Page==Screen::Exhibit)
    {
        // Hold decorative time for paired probes, leaving the true pass and site status untouched.
        Exhibit.StartTime=Elapsed-GalleryClock;
        if(!Require(Exhibit.Pennant.IsValid() && Exhibit.Sites.Num()==6,TEXT("exhibit components"))) return;
    }
    // Frame a true mesh, keeping one fixed camera for both states of each animated part.
    const auto Probe=[&]() -> bool
    {
        auto* Part=Exhibit.Pennant.Get();
        FVector DeltaCM(-85.,148.,-92.), Toward(1.,.27,.2);
        double HalfCM=145.;
        if(N==Wing)
        {
            Part=Hangar.Plane.Get();
            const auto* Glazing=Part?Part->GetProcMeshSection(1):nullptr;
            if(!Glazing) return false;
            FBox Tip(ForceInit);
            for(const auto& Vertex:Glazing->ProcVertexBuffer) if(Vertex.Position.Y>0.) Tip+=Vertex.Position;
            if(!Tip.IsValid) return false;
            DeltaCM=Tip.GetCenter(); Toward=FVector(.8,1.,.22); HalfCM=29.;
        }
        else if(N==LeftLeg || N==RightLeg)
        {
            const double Side=N==LeftLeg?-1.:1.;
            Part=Hangar.Plane.Get();
            DeltaCM=FVector(-83.,Side*84.,-122.); Toward=FVector(-.5,Side,-.32); HalfCM=125.;
        }
        else if(N==Search || N==Engage)
        {
            Part=N==Search?Exhibit.Array.Get():Exhibit.Radar.Get();
            DeltaCM=FVector(0.,0.,270.); Toward=FVector(-.54,.82,.53); HalfCM=410.;
        }
        else if(N>=Truck0 && N<=Truck3)
        {
            const int32 I=N-Truck0;
            Part=Exhibit.Pack[I].Get();
            if(!Part) return false;
            const auto* Pack=Part->GetProcMeshSection(0);
            if(!Pack) return false;
            DeltaCM=Part->GetComponentQuat().RotateVector(Pack->SectionLocalBox.GetCenter());
            Toward=FVector(I<2?-1.:.57,I%2?.74:-.74,.82); HalfCM=450.;
        }
        else if(N==Director || N==Tracker)
        {
            Part=Exhibit.Dome[N==Director?0:1].Get();
            const double Radius=N==Director?303.:151.;
            DeltaCM=FVector(0.,0.,Radius*.39); Toward=FVector(-.34,-.93,.81); HalfCM=Radius*1.12;
        }
        if(!Part || !Part->IsVisible() || !Part->IsRegistered() || !Part->GetMaterial(0)) return false;
        const FVector Target=Part->GetComponentLocation()+DeltaCM;
        const FVector Eye=Target+Toward.GetSafeNormal()*(HalfCM*3.2);
        Camera->SetActorLocationAndRotation(Eye,(Target-Eye).Rotation());
        Camera->GetCameraComponent()->SetFieldOfView(float(2.*FMath::RadiansToDegrees(FMath::Atan(double(W)/(3.2*H)))));
        return true;
    };

    const float Split=FMath::Min(.397f*W,716.f);
    const float MenuX=W*.5f+129, MenuY=H*.5f-87;
    switch(V.Op)
    {
    case EVisit::Begin: break;
    case EVisit::Menu: Press(FMath::Clamp(W*.0215f,14.f,40.f)+764,32); break;
    case EVisit::Enter:
        if(!Require(Closed(Screen::Menu),TEXT("menu, isolated save and previous stage teardown"))) return;
        Press(MenuX,MenuY); break;
    case EVisit::Pause:
        if(!Require(Page==Screen::Hangar && !Hangar.Paused && Hangar.Selected==0,TEXT("fresh Blue hangar"))) return;
        Press(W-715,34); break;
    case EVisit::Choose:
        Press(23+(N+.5f)*((W-82)/5+9)-4.5f,H-64); break;
    case EVisit::BlueButton:
        if(!Require(Page==Screen::Hangar,TEXT("hangar controls"))) return;
        if(N==574 && !Hangar.Paused && !Require(Hangar.MotionTime>GalleryClock,TEXT("resumed motion"))) return;
        if(N==338 && !Require(Hangar.Detail==EBluePart::Whole && Hangar.Elevation==1.8,TEXT("side view"))) return;
        if(N==216 && !Require(Hangar.Elevation==89.95,TEXT("top view"))) return;
        Press(W-N,34); break;
    case EVisit::Time:
        GalleryClock=N*.001;
        if(Page==Screen::Hangar)
        {
            if(!Require(Hangar.Paused,TEXT("pose while paused"))) return;
            Hangar.MotionTime=GalleryClock;
        }
        else
        {
            if(!Require(Page==Screen::Exhibit && Exhibit.Pitch==.42,TEXT("reset exhibit view"))) return;
            Exhibit.StartTime=Elapsed-GalleryClock;
        }
        break;
    case EVisit::MidFold:
        if(Hangar.GearPosition>.55) return;
        if(!Require(!Hangar.Wheels && Hangar.GearPosition>.45 && !Hangar.Paused,TEXT("continuous wheel travel"))) return;
        GalleryClock=Hangar.MotionTime;
        Press(W-715,34); break;
    case EVisit::CheckGear:
        if(!Require(Page==Screen::Hangar && Hangar.Wheels==bool(N) && Hangar.GearPosition==N &&
            Hangar.Paused && (N==0 || Hangar.Detail==EBluePart::Whole),TEXT("gear and camera reset"))) return;
        break;
    case EVisit::Exit:
        if(!Require(Page==Screen::Hangar && Hangar.Detail==EBluePart::Whole && Hangar.Zoom==1. &&
            ((Hangar.Selected==4 && Hangar.Elevation==38.) ||
             (Hangar.Selected==0 && !Hangar.Paused && Hangar.Elevation==33. && Hangar.Wheels)),TEXT("hangar reset"))) return;
        Press(76,34); break;
    case EVisit::Desk:
        if(!Require(Closed(Screen::Menu),TEXT("second hangar teardown"))) return;
        Press(W-MenuX,MenuY); break;
    case EVisit::Requirements:
        if(!Require(Page==Screen::Desk,TEXT("resume desk"))) return;
        if(PanelClosed) Press(W-520,H-158);
        break;
    case EVisit::Log:
        if(!Require(Page==Screen::Desk && !PanelClosed,TEXT("requirements panel"))) return;
        Press(W-FMath::Clamp(W*.0215f,14.f,40.f)-42,155); break;
    case EVisit::Conditions:
        if(!Require(Page==Screen::Log,TEXT("watch log"))) return;
        Press(30+6.5f*FMath::Min(168.f,(W-401)/7),124); break;
    case EVisit::Row:
    {
        if(!Require(Ops.Tab==6,TEXT("conditions tab"))) return;
        int32 Index=1+Chart.Data["risks"].count();
        for(const auto& Sat:Game.state["satellites"].items()) if(Sat["down"].b()) ++Index;
        for(const auto& Site:Chart.Data["sites"].items()) { if(Site["id"].s()=="HQ9-FC") break; ++Index; }
        if(!Require(Index<int32((H-436)/60),TEXT("HQ9-FC in first page"))) return;
        Press(150,247+60*Index); break;
    }
    case EVisit::View:
        if(!Require(Closed(Screen::Log) && Ops.Tab==6 && Ops.EventID==TEXT("HQ9-FC"),TEXT("Conditions selection and teardown"))) return;
        GalleryClock=0.;
        Press(Split+31+1.5f*FMath::Min(210.f,(W-Split-91)/3),H-233); break;
    case EVisit::RedButton: Press(W-N,38); break;
    case EVisit::Site:
        if(!Require(Page==Screen::Exhibit,TEXT("site carousel"))) return;
        Press(23+(N+.5f)*((W-86)/6+8)-4,H-56); break;
    case EVisit::CheckSite:
    {
        if(PreviewFrame==1) return;
        static constexpr const TCHAR* IDs[]={TEXT("HQ9-FC"),TEXT("HQ9-YL"),TEXT("HQ9-XW"),
            TEXT("LASER-ZJ"),TEXT("LASER-WC"),TEXT("LASER-ST")};
        if(!Require(Page==Screen::Exhibit && Exhibit.SiteID==IDs[N] && Exhibit.Laser==(N>=3) && Scene==(N>=3?98:97) &&
            Exhibit.ClothFrame>=0 && Exhibit.Lamps.IsValid() && Exhibit.Lamps->IsVisible() && Exhibit.WorkshopLight.IsValid() &&
            FMath::IsNearlyEqual(Exhibit.WorkshopLight->K2_GetScalarParameterValue(TEXT("Radiance")),.29f),
            TEXT("daylight lamp faces and flag"))) return;
        const auto Status=Exhibit.Sites[N]["status"];
        if(N<3)
        {
            if(!Require(Exhibit.Array.IsValid() && Exhibit.Radar.IsValid() && !Exhibit.Beam.IsValid() &&
                Status["erected"].n()==2. && !Status["tracking"].object(),TEXT("standing readiness"))) return;
            for(int32 I=0;I<4;++I)
                if(!Require(Exhibit.Pack[I].IsValid() && Same(Exhibit.Pack[I]->GetRelativeRotation().Pitch,
                    I==1 || I==2?0.:90.),TEXT("two raised and two stowed launcher packs"))) return;
        }
        else
        {
            const auto Track=Status["tracking"];
            if(!Require(!Exhibit.Array.IsValid() && Exhibit.Beam.IsValid() && !Exhibit.Beam->IsVisible() &&
                !Status["firing"].object() && (N==5?!Track.object():Track["sat"].s()=="SKYSAT-C3"),TEXT("tracking without firing"))) return;
            const double Yaw=N==5?FMath::RadiansToDegrees(-.35):Track["bearing"].n()-180.;
            const double ExpectedTilt=N==5?FMath::RadiansToDegrees(-1.3):-Track["elevation"].n();
            for(int32 I=0;I<2;++I)
                if(!Require(Exhibit.Dome[I].IsValid() && Exhibit.Scope[I].IsValid() &&
                    Same(Exhibit.Dome[I]->GetRelativeRotation().Yaw,Yaw) &&
                    Same(Exhibit.Scope[I]->GetRelativeRotation().Pitch,ExpectedTilt),TEXT("pass-driven director and tracker"))) return;
        }
        break;
    }
    case EVisit::Back: Press(95,38); break;
    case EVisit::Still:
    case EVisit::Panel:
    case EVisit::Probe:
    {
        if(PreviewFrame==1)
        {
            if(V.Op==EVisit::Still)
            {
                if(!Require(Page==Screen::Hangar && Hangar.Paused && Hangar.MotionTime==GalleryClock &&
                    int32(Hangar.Detail)==N && (N!=2 || Hangar.GearPosition>0.),TEXT("clean detail selection"))) return;
                const TCHAR* Types[]={TEXT("mq9"),TEXT("mq4"),TEXT("rq4"),TEXT("rq170"),TEXT("rq180")};
                if(!Require(FString(V.Name).StartsWith(Types[Hangar.Selected]),TEXT("airframe card"))) return;
            }
            if(V.Op==EVisit::Panel && !Require(N==0?(Scene==99 && Hangar.Paused):
                (Scene==N && (N!=97 || Exhibit.Pitch==1.45)),TEXT("player view"))) return;
            if(V.Op==EVisit::Probe)
            {
                if(!Require(Probe(),TEXT("visible inspection geometry"))) return;
                GalleryProbe=true;
                if(N==BatteryFlag || N==LaserFlag)
                {
                    const auto* Cloth=Exhibit.Pennant->GetProcMeshSection(0);
                    constexpr double Period=5.*UE_DOUBLE_PI/2.;
                    const int32 Sample=FMath::FloorToInt(FMath::Fmod(Game.now+GalleryClock,Period)*192./Period);
                    const double Phase=9.55-Sample*Period/48.;
                    const FVector Tip(-650.*(.27+.12*FMath::Sin(Phase)+.06*FMath::Sin(1.8*Phase)),591.5,
                        650.*(-.39+.045*FMath::Cos(Phase)));
                    if(!Require(Cloth && Cloth->ProcVertexBuffer.Num()==56 && Sample==Exhibit.ClothFrame &&
                        Cloth->ProcVertexBuffer[0].Position.IsNearlyZero() &&
                        Cloth->ProcVertexBuffer[54].Position.Equals(Tip,.001),TEXT("attached and moving pennant"))) return;
                }
                if(N==Search || N==Engage)
                {
                    const double T=Game.now+GalleryClock;
                    if(!Require(Same(Exhibit.Array->GetRelativeRotation().Yaw,90.-FMath::RadiansToDegrees(T*.63)) &&
                        Same(Exhibit.Radar->GetRelativeRotation().Yaw,-90.-FMath::RadiansToDegrees(.2+.8*FMath::Sin(T*.21))),
                        TEXT("acquisition spin and engagement scan"))) return;
                }
            }
            ++PreviewStep;
            UE_LOG(LogTemp,Display,TEXT("Gallery QA-%02d %s"),PreviewStep,V.Name);
        }
        if(PreviewFrame==5)
        {
            if(V.Op==EVisit::Still) Press(W-86,34);
            else FScreenshotRequest::RequestScreenshot(false);
        }
        if(PreviewFrame<=5 || !FPaths::FileExists(Store/FString::Printf(TEXT("QA-%02d.png"),PreviewStep))) return;
        GalleryProbe=false;
        break;
    }
    case EVisit::End:
        if(!Require(Closed(Screen::Log) && Ops.EventID==TEXT("HQ9-FC"),TEXT("final return to Conditions"))) return;
        SaveGame();
        UE_LOG(LogTemp,Display,TEXT("Gallery check completed with %d frames and zero exposures"),PreviewStep);
        UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false);
        return;
    }
    ++GalleryAction;
    PreviewFrame=0;
}
