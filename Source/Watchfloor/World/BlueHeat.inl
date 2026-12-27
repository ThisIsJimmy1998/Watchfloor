// The companion engines in Watchfloor 98f2c95, blue-aircraft.js.
// X is forward of the aircraft origin, Z above the deployed tread.
// Preserve the five original model transforms, including the buried
// flying-wing exhausts. All dimensions are metres.
struct FBlueEngine
{
    double X,Z,Length,Width,Warmth;
};
constexpr FBlueEngine Engines[]={
    {-4.383754017,1.45, 2.6,.9, .97}, // MQ9
    {-3.963275179,3.586,4.6,1.5,.95}, // MQ4
    {-3.955138826,3.637,4.6,1.5,.95}, // RQ4
    {-1.369627424,1.5,  1.4,1., .72}, // RQ170
    {-5.349999619,2.,   2.2,2.4,.70}  // RQ180
};
static_assert(UE_ARRAY_COUNT(Engines)==UE_ARRAY_COUNT(BlueTypes));

// Same 10 by 6 ellipsoid and capped 8-sided cone as the original
// emitter, converted from Y up to Z up. No camera-facing graphics.
template<class Emit>
void BlueEngineFaces(const FBlueEngine& E,bool Plume,Emit Face)
{
    if(Plume)
    {
        const double R=.32*E.Width,H=.7*E.Length;
        const auto Rim=[&](int32 K)
        {
            const double A=UE_DOUBLE_PI*K/4.;
            return FVector(-H,R*FMath::Cos(A),-R*FMath::Sin(A));
        };
        for(int32 K=0;K<8;++K)
        {
            Face(FVector(H,0.,0.),Rim(K),Rim(K+1));
            Face(Rim(K+1),Rim(K),FVector(-H,0.,0.));
        }
        return;
    }
    const auto Point=[&](int32 I,int32 J)
    {
        const double A=UE_DOUBLE_PI*I/5.,B=UE_DOUBLE_PI*J/6.,S=FMath::Sin(B);
        return FVector(-.5*E.Length*FMath::Cos(A)*S,.5*E.Width*FMath::Sin(A)*S,.5*E.Width*FMath::Cos(B));
    };
    for(int32 J=0;J<6;++J) for(int32 I=0;I<10;++I)
    {
        const FVector A=Point(I+1,J), B=Point(I,J), C=Point(I,J+1), D=Point(I+1,J+1);
        if(J>0) Face(A,B,D);
        if(J<5) Face(B,C,D);
    }
}

struct FBlueHeat
{
    TWeakObjectPtr<UProceduralMeshComponent> Core,Trail;

    static UProceduralMeshComponent* Make(UProceduralMeshComponent* Body,const FBlueEngine& E,
                                         double Centre,bool Plume)
    {
        auto* Surface=Body->GetMaterial(0);
        if(Plume)
        {
            Surface=LoadObject<UMaterialInterface>(nullptr,TEXT("/Game/Art/M_ExhibitLight.M_ExhibitLight"));
            if(Surface) Surface->EnsureIsComplete();
        }
        if(!Surface) return nullptr;
        auto* Owner=Body->GetOwner();
        auto* Part=NewObject<UProceduralMeshComponent>(Owner);
        if(Plume)
        {
            // The existing translucent surface uses premultiplied RGB.
            auto* Mist=UMaterialInstanceDynamic::Create(Surface,Part);
            if(!Mist) return nullptr;
            Mist->SetScalarParameterValue(TEXT("Coverage"),.55f);
            Mist->SetScalarParameterValue(TEXT("Radiance"),.55f);
            Surface=Mist;
        }
        // Dispatch only in white-hot navigation. M_Solid's emissive
        // band supplies a diffuse and a radiance return. Compensate
        // the square-root response in the existing IR transfer function.
        const double Heat=Plume?.08+.8*.92*E.Warmth:FMath::Square(FMath::Square(E.Warmth));
        const uint8 Value=uint8(FMath::RoundToInt(255.*Heat));
        FProcMeshSection Section;
        BlueEngineFaces(E,Plume,[&](FVector A,FVector B,FVector C)
        {
            const FVector N=FVector::CrossProduct(C-A,B-A).GetSafeNormal();
            for(FVector P:{A,B,C})
            {
                Section.ProcIndexBuffer.Add(Section.ProcVertexBuffer.Num());
                auto& V=Section.ProcVertexBuffer.AddDefaulted_GetRef();
                V.Position=P*100.;
                V.Normal=N;
                V.Color=FColor(Value,Value,Value,255);
                V.UV0=FVector2D(9.,E.Warmth);
                Section.SectionLocalBox+=V.Position;
            }
        });
        Owner->AddInstanceComponent(Part);
        Part->SetupAttachment(Body);
        Part->SetMobility(EComponentMobility::Movable);
        Part->SetRelativeLocation(FVector(E.X-(Plume?1.1*E.Length:0.),0.,E.Z-Centre)*100.);
        Part->SetCollisionEnabled(ECollisionEnabled::NoCollision);
        Part->SetCanEverAffectNavigation(false);
        Part->SetCastShadow(false);
        Part->SetProcMeshSection(0,Section);
        Part->SetMaterial(0,Surface);
        Part->SetHiddenInGame(Body->bHiddenInGame);
        Part->RegisterComponent();
        return Part;
    }

    void Pose(UProceduralMeshComponent* Body,int32 Kind,double Centre,bool Hot,bool Starting)
    {
        if(Hot && !Core.IsValid()) Core=Make(Body,Engines[Kind],Centre,false);
        // In flightAt the ground start phase is stationary. The
        // original core is already warm but its plume has not begun.
        const bool Blow=Hot && !Starting;
        if(Blow && !Trail.IsValid()) Trail=Make(Body,Engines[Kind],Centre,true);
        if(Core.IsValid() && Core->GetVisibleFlag()!=Hot) Core->SetVisibility(Hot);
        if(Trail.IsValid() && Trail->GetVisibleFlag()!=Blow) Trail->SetVisibility(Blow);
    }
};
