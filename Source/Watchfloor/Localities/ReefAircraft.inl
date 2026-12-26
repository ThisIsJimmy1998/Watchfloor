// The eight single-engine aircraft of the alternate apron in scenes-reef.js.
// Their direction, attitude and propeller clock come from this exact watch
// sample, so no animation accumulators can drift on pause or seek.
struct FReefAircraft
{
    TWeakObjectPtr<UProceduralMeshComponent> Prop,Legs[3];
    double LastGear=-1.;

    static void Pose(const wf::J& O,FRotator& Rotation,double& Elevation)
    {
        const double Pitch=O["pitch"].n();
        Rotation.Pitch=FMath::RadiansToDegrees(Pitch);
        Rotation.Roll=FMath::RadiansToDegrees(O["bank"].n());
        // Lift around the two main contact patches rather than the datum.
        Elevation+=O["gear"].n(1.)*(.7*FMath::Sin(Pitch)+.26*(1.-FMath::Cos(Pitch)));
    }

    void Animate(UProceduralMeshComponent* Body,const wf::J& O)
    {
        if(!Prop.IsValid())
            Prop=WatchArt::Spawn(Body->GetOwner(),Body,TEXT("reef_uav_prop"),FVector(-5.21,0.,1.78));
        if(Prop.IsValid())
            Prop->SetRelativeRotation(FRotator(0.,0.,FMath::RadiansToDegrees(O["prop"].n())));
        WatchArt::ExposePropeller(Prop.Get(),TEXT("sweep_uav"),O["swept"].b());

        const double Gear=FMath::Clamp(O["gear"].n(1.),0.,1.);
        if(Gear==LastGear) return;
        LastGear=Gear;
        const double Fold=FMath::SmoothStep(0.,.86,1.-Gear);
        const double Slide=FMath::SmoothStep(0.,.92,Fold);
        static const TCHAR* Names[]={TEXT("reef_uav_nose"),TEXT("reef_uav_port"),TEXT("reef_uav_starboard")};
        for(int32 I=0;I<3;++I)
        {
            if(Gear<=0.)
            {
                if(Legs[I].IsValid()) Legs[I]->SetVisibility(false);
                continue;
            }
            // Retain the authored pivot in metres, converting Y-up to
            // Unreal Z-up. The splayed mains tuck in before sweeping aft.
            const double Side=I==1?-1.:1.;
            const FVector Pivot=I?FVector(-.6,Side*.45,1.4):FVector(3.55,0.,1.3);
            const FVector Shift=I?FVector(0.,-Side*.24,.27):FVector(0.,0.,.33);
            const FRotator Rotation=I?FRotator(-88.*Fold,0.,Side*42.65*Fold):FRotator(-89.*Fold,0.,0.);
            const FVector Offset=Pivot-Rotation.RotateVector(Pivot)+Shift*Slide;
            if(auto* Leg=Legs[I].Get())
            {
                Leg->SetRelativeTransform(FTransform(Rotation,Offset*100.));
                Leg->SetVisibility(true);
            }
            else Legs[I]=WatchArt::Spawn(Body->GetOwner(),Body,Names[I],Offset,Rotation);
        }
    }
};
