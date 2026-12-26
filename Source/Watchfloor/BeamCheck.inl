// -WatchBeamQA inspects actual LASER-WC activity in a fresh, untouched watch.
// The pair controls hide only the beam mesh after the real pose has been checked.
void ACoralHUD::RunBeamCheck()
{
    Click=false;
    if(FScreenshotRequest::IsScreenshotRequested()) return;
    if(++PreviewFrame==1) ++PreviewStep;
    const auto Require=[&](bool Good,const TCHAR* What)
    {
        if(!Good)
        {
            const FString Detail=FString::Printf(TEXT("Exhibit light frame %d failed at %.3f, %s"),PreviewStep,Game.now,What);
            FFileHelper::SaveStringToFile(Detail,*(Store/TEXT("Failure.txt")));
            UE_LOG(LogTemp,Error,TEXT("%s"),*Detail);
            UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false);
        }
        return Good;
    };
    enum class EShotKind { Profile, Control, Player, Window };
    struct FSample { double At; const char* TargetID; double Power; EShotKind Kind=EShotKind::Profile; };
    static constexpr FSample Samples[]={
        {14743.750,"",0.}, {14743.875,"PIR-2b",.2}, {14744.375,"PIR-2b",1.},
        {14744.375,"PIR-2b",1.,EShotKind::Control}, {14744.375,"PIR-2b",1.,EShotKind::Window},
        {14850.000,"PIR-2",1.,EShotKind::Player}, {14924.860,"PIR-2",1.}, {14924.985,"",.8}, {14925.485,"",0.},
        {83245.458,"",0.}, {83246.208,"PIR-6",1.}, {83246.208,"PIR-6",1.,EShotKind::Control},
        {83246.208,"PIR-6",1.,EShotKind::Window}, {83280.000,"PIR-6",1.,EShotKind::Player},
        {83318.307,"PIR-6",1.}, {83318.432,"",.8}, {83318.932,"",0.}
    };
    if(PreviewStep>int32(UE_ARRAY_COUNT(Samples)))
    {
        CloseExhibit();
        if(!Require(Page==Screen::Log && Game.save()==GalleryRecord && !Landscape.Root(),TEXT("exhibit teardown"))) return;
        SaveGame();
        UE_LOG(LogTemp,Display,TEXT("Exhibit light check completed with 17 frames and zero exposures"));
        UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false);
        return;
    }
    const auto& Sample=Samples[PreviewStep-1];
    if(!Require(PreviewFrame<90,TEXT("capture timeout"))) return;
    if(PreviewFrame==1)
    {
        if(PreviewStep==1)
        {
            Heavy=false; ReviewSeed=42; Start(false); Rate=0;
            if(!Require(Started && CanLoad && Game.seed==42 && Game.now==0.,TEXT("clean watch"))) return;
            if(!Require(FFileHelper::SaveStringToFile(Game.save(),*(Store/TEXT("Before.txt")),
                FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM),TEXT("initial record"))) return;
        }
        if(Game.now<Sample.At) Advance(Sample.At);
        GalleryRecord=Game.save();
        GalleryScore=Game.score();
        if(PreviewStep==1)
        {
            Page=Screen::Log;
            RefreshChart(true);
            for(const auto& Entry:Chart.Data["sites"].items())
                if(Entry["id"].s()=="LASER-WC") { OpenExhibit(Entry); break; }
        }
    }
    if(!Require(Page==Screen::Exhibit && Exhibit.SiteID==TEXT("LASER-WC") && Rate==0 && Pending<0 &&
        Game.shots.empty() && Game.reports.empty() && Game.score()==GalleryScore &&
        FMath::IsNearlyEqual(Game.now,Sample.At,.000001),TEXT("read-only pass"))) return;
    // Remove wall-clock jitter solely from the model animation. The watch
    // still resolves the satellite, pass bounds, target and illumination.
    Exhibit.StartTime=Elapsed;
    if(PreviewFrame==2)
    {
        const auto* Active=Exhibit.Sites.FindByPredicate([](const wf::J& S0){return S0["id"].s()=="LASER-WC";});
        if(!Require(Active && Exhibit.Beam.IsValid() && Exhibit.BeamLight.IsValid() && Exhibit.WorkshopLight.IsValid() &&
            Exhibit.Lamps.IsValid() && Exhibit.Scope[0].IsValid(),TEXT("exhibit lights loaded"))) return;
        const auto Status=(*Active)["status"];
        const auto Track=Status["tracking"], Firing=Status["firing"];
        const double Night=FMath::SmoothStep(0.,.15687,.05234-(*Active)["sun"]["y"].n());
        const auto Matches=[](double A,double B){return FMath::Abs(A-B)<.00002;};
        if(!Require(Track["sat"].s()==(Sample.At<50000.?"LEGION-6":"LEGION-4") &&
            Firing.object()==(Sample.TargetID[0]!=0) && Firing["pir"].s()==Sample.TargetID &&
            Matches(Exhibit.BeamDrive,Sample.Power) && Exhibit.Beam->IsVisible()==(Sample.Power>.01),
            TEXT("real pass boundaries and display fade"))) return;
        auto* Light=Exhibit.BeamLight.Get();
        auto* Workshop=Exhibit.WorkshopLight.Get();
        if(!Require(Exhibit.Beam->GetMaterial(0)==Light && Exhibit.Lamps->GetMaterial(0)==Workshop &&
            Light->GetBlendMode()==BLEND_AlphaComposite && Light->GetShadingModels().IsUnlit() &&
            Matches(Light->K2_GetScalarParameterValue(TEXT("Coverage")),0.) &&
            Matches(Workshop->K2_GetScalarParameterValue(TEXT("Coverage")),1.) &&
            Matches(Light->K2_GetScalarParameterValue(TEXT("Radiance")),Sample.Power*(.55+.45*Night)) &&
            Matches(Workshop->K2_GetScalarParameterValue(TEXT("Radiance")),.29+.93*Night),
            TEXT("additive core and sleeve, opaque lamp faces, dusk response"))) return;
        GalleryProbe=Sample.Kind!=EShotKind::Player;
        if(Sample.Kind==EShotKind::Window)
        {
            // A lit pane next to the operations building door, clear of its mullions.
            const FVector Centre=Exhibit.Lamps->GetComponentLocation()+FVector(151.,-541.,392.);
            const FVector Eye=Centre+FVector(-450.,130.,35.);
            Camera->SetActorLocationAndRotation(Eye,(Centre-Eye).Rotation());
            Camera->GetCameraComponent()->SetFieldOfView(38.f);
        }
        else if(GalleryProbe)
        {
            // Put the beam axis exactly along the image row. Both samples in
            // a pair use the same light, time and camera to reveal both radii.
            const FVector Axis=-Exhibit.Beam->GetForwardVector();
            const FVector Across=FVector::CrossProduct(Axis,FVector::UpVector);
            const FVector Aim=(Axis*Axis.Z-FVector::UpVector+Across*.37).GetSafeNormal();
            const FVector Centre=Exhibit.Beam->GetComponentLocation()+Axis*770.;
            Camera->SetActorLocationAndRotation(Centre-Aim*2000.,FRotationMatrix::MakeFromXY(Aim,Axis).Rotator());
            Camera->GetCameraComponent()->SetFieldOfView(float(2.*FMath::RadiansToDegrees(FMath::Atan(.525))));
            if(Sample.Kind==EShotKind::Control) Exhibit.Beam->SetVisibility(false);
        }
    }
    if(PreviewFrame==7) FScreenshotRequest::RequestScreenshot(false);
    if(PreviewFrame<=7 || !FPaths::FileExists(Store/FString::Printf(TEXT("QA-%02d.png"),PreviewStep))) return;
    if(!Require(Game.save()==GalleryRecord,TEXT("unchanged watch during inspection"))) return;
    if(Sample.Kind==EShotKind::Control) Exhibit.Beam->SetVisibility(true);
    GalleryProbe=false;
    PreviewFrame=0;
}
