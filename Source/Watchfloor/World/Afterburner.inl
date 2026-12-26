// Included inside WatchVisitors. The original fighter exhaust uses one
// bounded draw per aircraft, with a second flattened outlet on the F-22.
struct FJetExhaust
{
    struct FNozzle { const TCHAR* Type; double X,Height,HalfGap,Radius; };
    TWeakObjectPtr<UProceduralMeshComponent> Bound;
    TWeakObjectPtr<UMaterialInstanceDynamic> Light;
    double LastTime=-1.,LastPower=-1.;
    bool LastIR=false, Attempted=false;

    void Attach(UProceduralMeshComponent* Body,const TCHAR* Type)
    {
        Attempted=true;
        // Same metal exit stations as traffic-aircraft.js, in metres.
        static const FNozzle Stations[]={
            {TEXT("F35"),-7.2,2.,0.,.75},
            {TEXT("F16"),-7.5,1.92,0.,.63},
            {TEXT("F22"),-8.85,2.,.89,.83}
        };
        const FNozzle* Outlet=nullptr;
        for(const auto& Jet:Stations) if(FCString::Strcmp(Type,Jet.Type)==0) { Outlet=&Jet; break; }
        if(!Outlet) return;
        static TWeakObjectPtr<UMaterialInterface> Flow;
        if(!Flow.IsValid())
        {
            Flow=LoadObject<UMaterialInterface>(nullptr,TEXT("/Game/Art/M_Afterburner.M_Afterburner"));
            if(!Flow.IsValid()) return;
            Flow->EnsureIsComplete();
        }
        auto* Owner=Body->GetOwner();
        auto* Mesh=NewObject<UProceduralMeshComponent>(Owner);
        auto* Instance=UMaterialInstanceDynamic::Create(Flow.Get(),Mesh);
        if(!Instance) return;
        FProcMeshSection Section;
        const int32 Count=Outlet->HalfGap>0.?2:1;
        Section.ProcVertexBuffer.Reserve(Count*24);
        Section.ProcIndexBuffer.Reserve(Count*36);
        const FVector Axes[]={FVector::ForwardVector,FVector::RightVector,FVector::UpVector};
        for(int32 I=0;I<Count;++I)
        {
            const double Sign=Count==1?0.:I?1.:-1.;
            const FVector Lip(Outlet->X,Sign*Outlet->HalfGap,Outlet->Height);
            for(int32 J=0;J<6;++J)
            {
                const FVector N=Axes[J/2]*(J%2?1.:-1.),U=Axes[(J/2+1)%3];
                const FVector V=FVector::CrossProduct(U,N);
                const int32 First=Section.ProcVertexBuffer.Num();
                for(const auto& P:{N-U-V,N+U-V,N+U+V,N-U+V})
                {
                    auto& Vertex=Section.ProcVertexBuffer.AddDefaulted_GetRef();
                    // The two UVs preserve the source aft/up/right ray box
                    // in nozzle radii. Only the physical section flattens.
                    const double Aft=4.*(1.-P.X), Up=P.Z*1.4, Across=P.Y*1.4;
                    Vertex.Position=(Lip+FVector(-Aft,Across,Up*(Count==1?1.:.47))*Outlet->Radius)*100.;
                    Vertex.Normal=N;
                    Vertex.Tangent=FProcMeshTangent(U,false);
                    Vertex.UV0=FVector2D(Aft,Up);
                    Vertex.UV1=FVector2D(Across,Sign);
                    Section.SectionLocalBox+=Vertex.Position;
                }
                for(int32 K:{0,1,2,0,2,3}) Section.ProcIndexBuffer.Add(First+K);
            }
        }
        Owner->AddInstanceComponent(Mesh);
        Mesh->SetupAttachment(Body);
        Mesh->SetMobility(EComponentMobility::Movable);
        Mesh->SetCollisionEnabled(ECollisionEnabled::NoCollision);
        Mesh->SetCanEverAffectNavigation(false);
        Mesh->SetCastShadow(false);
        Mesh->SetProcMeshSection(0,Section);
        Mesh->SetMaterial(0,Instance);
        Mesh->RegisterComponent();
        Bound=Mesh;
        Light=Instance;
    }

    void Update(UProceduralMeshComponent* Body,const TCHAR* Type,const std::string& Phase,
                double Speed,double AGL,double Time,wf::Mode Mode)
    {
        // No orders or flight state are inferred here. Pausing and rewinding
        // replay exactly the same phase of the flow for a given watch second.
        const bool Radar=Mode==wf::Mode::SAR || Mode==wf::Mode::ISAR;
        const double Power=Phase=="roll"?.22+.78*FMath::SmoothStep(0.,4.,Speed):
            Phase=="climb"?1.-FMath::SmoothStep(145.,425.,AGL):0.;
        if(Radar || Power<=.002)
        {
            if(Bound.IsValid() && Bound->IsVisible()) Bound->SetVisibility(false);
            return;
        }
        if(!Attempted) Attach(Body,Type);
        if(!Light.IsValid() || !Bound.IsValid()) return;
        const bool IR=Mode==wf::Mode::IR;
        if(LastTime!=Time)
            Light->SetScalarParameterValue(TEXT("ClockPhase"),float(FMath::Fmod(Time*9.,2.*UE_DOUBLE_PI)));
        if(LastPower!=Power) Light->SetScalarParameterValue(TEXT("Power"),float(Power));
        if(LastIR!=IR) Light->SetScalarParameterValue(TEXT("Infrared"),IR?1.f:0.f);
        LastTime=Time; LastPower=Power; LastIR=IR;
        if(!Bound->IsVisible()) Bound->SetVisibility(true);
    }
};
