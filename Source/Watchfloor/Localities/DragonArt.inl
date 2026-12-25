// Native fighter pose from 4242bba frontend/src/sortie-rig.js. The watch
// supplies position and heading, and sortie-attitude.js samples the same
// programme for each frame, so a seek or rewind needs no integration.
struct FDragonRig
{
    TWeakObjectPtr<UProceduralMeshComponent> Parts[6];
    double LastGear=-1.;

    static bool Pose(const wf::J& O,FRotator& Rotation,double& Elevation)
    {
        const auto Phase=O["phase"].s();
        if(Phase!="roll" && Phase!="air" && Phase!="landing") return false;
        const double Pitch=O["pitch"].n();
        Rotation.Pitch=FMath::RadiansToDegrees(Pitch);
        Rotation.Roll=FMath::RadiansToDegrees(O["bank"].n());
        // Lift about the main tyre contact patches, including the 52 cm
        // rolling radius. Keep the descriptor's original ground track.
        Elevation+=O["gear"].n(1.)*(.9*FMath::Sin(Pitch)+.52*(1.-FMath::Cos(Pitch)));
        return true;
    }

    void Animate(UProceduralMeshComponent* Body,const wf::J& O)
    {
        const double Gear=FMath::Clamp(O["gear"].n(1.),0.,1.);
        if(Gear==LastGear) return;
        LastGear=Gear;
        // All seven original meshes share an origin. Pivots and inboard
        // shifts are metres in Unreal's forward, starboard, up coordinates.
        // Yaw changes sign with the axis swap. The forward hatch uses the
        // native Blender hinge on the port side.
        struct FHinge
        {
            const TCHAR* Asset;
            FVector Pivot, Shift;
            FRotator Fold;
        };
        static const FHinge Hinges[]={
            {TEXT("dragon_nose"),           {5.45,0.,2.1},      {0.,0.,.34},      {-89.,0.,0.}},
            {TEXT("dragon_port"),           {-.55,-2.02,2.38}, {-.05,.20,.14},   {0.,40.,-90.}},
            {TEXT("dragon_starboard"),      {-.55,2.02,2.38},  {-.05,-.20,.14},  {0.,-40.,90.}},
            {TEXT("dragon_nose_door"),      {4.903,-.227,1.827},{0.,0.,.23},     {0.,0.,-110.94}},
            {TEXT("dragon_port_door"),      {-.667,-2.305,2.535},{0.,.22,.10},   {0.,0.,-107.12}},
            {TEXT("dragon_starboard_door"), {-.667,2.305,2.535},{0.,-.22,.10},   {0.,0.,107.12}}
        };
        static_assert(UE_ARRAY_COUNT(Hinges)==UE_ARRAY_COUNT(Parts));
        const double Strut=FMath::SmoothStep(0.,.86,1.-Gear);
        const double Door=FMath::SmoothStep(.60,1.,1.-Gear);
        for(int32 I=0;I<int32(UE_ARRAY_COUNT(Hinges));++I)
        {
            const auto& H=Hinges[I];
            if(Gear<=0.)
            {
                if(Parts[I].IsValid()) Parts[I]->SetVisibility(false);
                continue;
            }
            const double Amount=I<3?Strut:Door;
            const FRotator Rotation=H.Fold*Amount;
            const FVector Offset=H.Pivot-Rotation.RotateVector(H.Pivot)
                +H.Shift*FMath::SmoothStep(0.,.92,Amount);
            if(auto* Part=Parts[I].Get())
            {
                Part->SetRelativeTransform(FTransform(Rotation,Offset*100.));
                Part->SetVisibility(true);
            }
            else Parts[I]=WatchArt::Spawn(Body->GetOwner(),Body,H.Asset,Offset,Rotation);
        }
    }
};
