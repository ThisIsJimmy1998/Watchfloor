// 98f2c95 target-vehicles.js, smokeGeometry + smokeMaterial. All puffs
// share one translucent draw and one 64x64 sampler, only on an active site.
UMaterialInstanceDynamic* SmokeSurface(AActor* Root)
{
    static TWeakObjectPtr<UMaterialInterface> Base;
    if(!Base.IsValid())
    {
        Base=LoadObject<UMaterialInterface>(nullptr,TEXT("/Game/Art/M_CounterSmoke.M_CounterSmoke"));
        if(!Base.IsValid()) return nullptr;
        Base->EnsureIsComplete();
    }
    static TWeakObjectPtr<UTexture2D> Tile;
    if(!Tile.IsValid())
    {
        constexpr int32 Size=WatchSmoke::Resolution;
        TArray<FColor> Pixels;
        Pixels.Reserve(Size*Size);
        for(int32 Row=0;Row<Size;++Row)
            for(int32 Col=0;Col<Size;++Col)
                Pixels.Emplace(255,255,255,WatchSmoke::Texel(Col,Row));
        Tile=UTexture2D::CreateTransient(Size,Size,PF_B8G8R8A8,NAME_None,
            TConstArrayView64<uint8>(reinterpret_cast<const uint8*>(Pixels.GetData()),Size*Size*4));
        if(!Tile.IsValid()) return nullptr;
        Tile->SRGB=true;
        Tile->AddressX=Tile->AddressY=TA_Clamp;
        Tile->Filter=TF_Bilinear;
        Tile->NeverStream=true;
        Tile->UpdateResource();
    }
    auto* Mat=UMaterialInstanceDynamic::Create(Base.Get(),Root);
    if(Mat) Mat->SetTextureParameterValue(TEXT("PuffMask"),Tile.Get());
    return Mat;
}

void UpdateSmoke(FContactLayer& Layer,const wf::Camera& C)
{
    if(C.mode!=wf::Mode::EO && C.mode!=wf::Mode::IR) return;
    const auto Rows=C.data["smoke"];
    if(Rows.count()<1 || Rows.count()>8 || C.data["orbitalPreview"]["regional"].b()) return;
    auto* Root=Layer.Root.Get();
    if(!Root) return;
    const auto Screens=Rows.items();
    int32 Count=0;
    for(const auto& S:Screens)
    {
        const double N=S["n"].n(),R=S["r"].n();
        if(N<1. || N>24. || R<1. || R>560.) return;
        Count+=int32(N)*13;
    }
    if(Count<=0) return;

    auto& Contact=Layer.Objects.FindOrAdd(TEXT("@counter-smoke"));
    Contact.Seen=Layer.Serial;
    auto* Body=Contact.Body.Get();
    if(!Body)
    {
        auto* Mat=SmokeSurface(Root);
        if(!Mat) return;
        Body=NewObject<UProceduralMeshComponent>(Root);
        Root->AddInstanceComponent(Body);
        Body->SetMobility(EComponentMobility::Movable);
        Body->SetupAttachment(Root->GetRootComponent());
        Body->SetCastShadow(false);
        Body->SetCanEverAffectNavigation(false);
        Body->SetCollisionEnabled(ECollisionEnabled::NoCollision);
        Body->SetTranslucentSortPriority(5);
        Body->SetMaterial(0,Mat);
        Contact.Body=Body;
    }

    // The scene plane and eye follow PointCamera. Use the exact time on
    // this lens read, never the world tick, particle age or a running HUD.
    const float Seconds=float(C.data["t"].n());
    const bool Thermal=C.mode==wf::Mode::IR;
    const bool Orbit=C.data["orbital"].b();
    const double North=Heading(C.site),A=FMath::DegreesToRadians(North);
    const double SinA=FMath::Sin(A),CosA=FMath::Cos(A);
    const double Yaw=(C.freeLook?C.yaw:Orbit?0.:C.azimuth+180.)-North;
    const FRotator Facing(Orbit?-89.99:C.pitch,Yaw,0.);
    const FVector Right=Facing.RotateVector(FVector::RightVector);
    const FVector Up=Facing.RotateVector(FVector::UpVector);
    constexpr int32 Sides=WatchSmoke::Sides;
    const auto* Old=Body->GetProcMeshSection(0);
    const TCHAR* Finish=Thermal?TEXT("IR"):TEXT("EO");
    const bool NewTopology=!Old || Old->ProcVertexBuffer.Num()!=Sides*Count || Contact.Model!=Finish;
    Contact.Model=Finish;
    TArray<FVector> Vertices;
    TArray<FVector2D> Weights;
    Vertices.Reserve(Sides*Count);
    Weights.Reserve(Sides*Count);
    for(const auto& S:Screens)
    {
        const int32 N=int32(S["n"].n())*13;
        const double R=S["r"].n(),X=S["x"].n(),Z=S["z"].n();
        for(int32 I=0;I<N;++I)
        {
            const auto P=WatchSmoke::Sample(WatchSmoke::Seed(R,N,I),Seconds,Thermal);
            const double E=X+P.East,D=Z+P.South;
            const FVector At=FVector(E*SinA-D*CosA,E*CosA+D*SinA,P.Height-2.)*100.;
            const FVector Across=Right*(P.Radius*100.),Rise=Up*(P.Radius*100.);
            for(const auto Q:WatchSmoke::Edge)
            {
                Vertices.Add(At+Across*(Q.U/32.-1.)+Rise*(Q.V/32.-1.));
                Weights.Emplace(P.Opacity,P.Tone);
            }
        }
    }
    if(NewTopology)
    {
        TArray<int32> Faces;
        TArray<FVector> Normals;
        TArray<FColor> Paint;
        TArray<FVector2D> Tile;
        const FColor Tint=(Thermal?FLinearColor(.45f,.45f,.45f):Surface(0xd9dcd9)).ToFColor(false);
        Paint.Init(Tint,Sides*Count);
        Normals.Init(FVector::UpVector,Sides*Count);
        Faces.Reserve(3*(Sides-2)*Count);
        Tile.Reserve(Sides*Count);
        for(int32 I=0;I<Sides*Count;I+=Sides)
        {
            for(int32 K=1;K<Sides-1;++K) Faces.Append({I,I+K,I+K+1});
            for(const auto Q:WatchSmoke::Edge) Tile.Emplace(Q.U/64.,Q.V/64.);
        }
        Body->CreateMeshSection(0,Vertices,Faces,Normals,Tile,Weights,{},{},Paint,{},false);
        if(!Body->IsRegistered()) Body->RegisterComponent();
    }
    else Body->UpdateMeshSection(0,Vertices,{},{},Weights,{},{},{},{});
}
