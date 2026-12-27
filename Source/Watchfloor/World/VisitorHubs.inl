// Included inside WatchVisitors. Only the alloy rims, nuts and eight
// studs reveal rotation. Keep the circular rubber on its original contact
// patch to avoid facet chatter, including while tandem bogies level out.
struct FRollingHub
{
    TWeakObjectPtr<UProceduralMeshComponent> Mesh;
    double DegreesPerMetre;
};

void AttachHubs(UProceduralMeshComponent* Leg,TArray<FRollingHub>& Hubs)
{
    const auto* Source=Leg?Leg->GetProcMeshSection(0):nullptr;
    if(!Source) return;
    // WFR1 indices from the aircraftWheel castings. Three concentric
    // cylinders of 84 vertices, then eight studs of 28 vertices each.
    // C-17 mains have no studs. An unknown bake keeps the original leg.
    constexpr int32 Count=3*84+8*28;
    struct FLayout { int32 Vertices,First,PairStride,AxleStride; };
    static constexpr FLayout Layouts[]={
        {1444,808,0,0}, {1354,782,0,0},              // fighter nose, main
        {2362,844,882,0},                            // paired transport noses
        {2612,782,0,1258}, {4448,818,882,2176}       // KC-130 and E-3 mains
    };
    const auto& Points=Source->ProcVertexBuffer;
    const FLayout* Layout=nullptr;
    for(const auto& Item:Layouts) if(Item.Vertices==Points.Num()) Layout=&Item;
    if(!Layout) return;
    const int32 Axles=Layout->AxleStride?2:1, Across=Layout->PairStride?2:1;
    FProcMeshSection Fixed=*Source, Wheels[2];
    FVector Pivot[2];
    Fixed.ProcIndexBuffer.Reset();
    for(int32 I=0;I<Axles;++I)
    {
        auto& Part=Wheels[I];
        for(int32 J=0;J<Across;++J)
        {
            const int32 Start=Layout->First+I*Layout->AxleStride+J*Layout->PairStride;
            if(Start+Count>Points.Num()) return;
            Part.ProcVertexBuffer.Append(Points.GetData()+Start,Count);
        }
        FBox Box(ForceInit);
        for(const auto& V:Part.ProcVertexBuffer) Box+=V.Position;
        Pivot[I]=Box.GetCenter();
        const double Radius=Pivot[I].Z;
        if(!(Radius>20. && Radius<70.) || FMath::Abs(Box.GetExtent().X-.57*Radius)>.01 ||
            FMath::Abs(Box.GetExtent().Z-.57*Radius)>.01) return;
        for(auto& V:Part.ProcVertexBuffer)
        {
            V.Position-=Pivot[I];
            Part.SectionLocalBox+=V.Position;
        }
    }
    const auto& Faces=Source->ProcIndexBuffer;
    for(int32 F=0;F<Faces.Num();F+=3)
    {
        int32 Part=INDEX_NONE,Offset=0;
        for(int32 I=0;I<Axles;++I) for(int32 J=0;J<Across;++J)
        {
            const int32 Start=Layout->First+I*Layout->AxleStride+J*Layout->PairStride;
            const auto Inside=[&](int32 K){ const int32 Index=Faces[F+K]; return Index>=Start && Index<Start+Count; };
            if(Inside(0)!=Inside(1) || Inside(0)!=Inside(2)) return;
            if(Inside(0)) { Part=I; Offset=Start-J*Count; }
        }
        auto& Out=Part==INDEX_NONE?Fixed:Wheels[Part];
        for(int32 K=0;K<3;++K) Out.ProcIndexBuffer.Add(Faces[F+K]-Offset);
    }
    for(int32 I=0;I<Axles;++I)
        if(Wheels[I].ProcIndexBuffer.Num()!=Across*432*3) return;

    // WatchArt can clone section zero for another aircraft. Preserve all
    // its faces and leave the landing light on its own section.
    Leg->SetMeshSectionVisible(0,false);
    Leg->SetProcMeshSection(2,Fixed);
    Leg->SetMaterial(2,Leg->GetMaterial(0));
    for(int32 I=0;I<Axles;++I)
    {
        auto* Hub=NewObject<UProceduralMeshComponent>(Leg->GetOwner());
        Leg->GetOwner()->AddInstanceComponent(Hub);
        Hub->SetMobility(EComponentMobility::Movable);
        Hub->SetupAttachment(Leg);
        Hub->SetRelativeLocation(Pivot[I]);
        Hub->SetCollisionEnabled(ECollisionEnabled::NoCollision);
        Hub->SetCanEverAffectNavigation(false);
        Hub->SetProcMeshSection(0,Wheels[I]);
        Hub->SetMaterial(0,Leg->GetMaterial(0));
        Hub->RegisterComponent();
        Hubs.Add(FRollingHub{Hub,FMath::RadiansToDegrees(100./Pivot[I].Z)});
    }
}
