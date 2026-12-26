// Geometry from the original dry docks. Native sea level is -2 m.
// Keep the scaffold floor .5 m above it and the keel on 1.4 m blocks.
constexpr double DockFloor=-2.+.5;
constexpr double KeelTop=DockFloor+1.4;

void DryDock(FFlightWorld& W,const FVector& P,double Yaw)
{
    const FRotator Axis(0.,Yaw,0.);
    const auto Part=[&](double Along,double Across,double Up,const FVector& Size,int32 Paint)
    {
        W.Box(P+Axis.RotateVector({Along,Across,Up}),Size,Surface(Paint),Yaw);
    };
    Part(1.,0.,DockFloor-.45,{188.,40.,.9},0x7f8082);
    Part(1.,-15.,DockFloor+.046,{186.,.8,.054},0x47494b);
    Part(-96.5,0.,-.35,{7.,41.6,5.9},0x4a5056);
    Part(-96.5,0.,2.65,{3.,41.6,.06},0x9b9fa1);
    for(double Side:{-1.,1.})
        Part(-96.5+1.6*Side,0.,3.1,{.08,41.6,1.},0x9b9fa1);
    for(double Z=-326.;Z<-170.;Z+=5.5)
    {
        const double Along=-250.-Z;
        Part(Along,0.,DockFloor+.7,{1.3,1.8,1.4},0x907459);
        if(FMath::RoundToInt(Z)%2)
            for(double Side:{-1.,1.})
                Part(Along,4.4*Side,DockFloor+.7,{1.2,1.4,1.4},0x907459);
    }
    W.LoadModel(TEXT("dock_staging"),P+FVector(0.,0.,DockFloor),Yaw+90.);
}

// The forty scattered fishing boats and the five hauled in close use
// separate size and tint sequences. Background traffic carries its own
// two values from trafficNear. Neither sequence advances a random stream.
FString FishingHull(const wf::J& O,int32 Index,bool InFleet)
{
    const int32 Size=InFleet?(Index<40?Index%3:0):int32(O["size"].n())%3;
    const int32 Tint=InFleet?(Index<40?Index:Index-38)%15:int32(O["tint"].n())%15;
    const int32 Kind=Size*15+Tint;
    return Kind?FString(TEXT("fishing"))+FString::FromInt(Kind):FString(TEXT("fishing"));
}

// Cabin panes in hull-finish.js encode the light level in the upper
// nibble and window height in the lower. A separate optical section
// leaves the cached hull, dry paint and sensor channels unchanged.
struct FCabinLights
{
    int32 Level=0;
    void Update(UProceduralMeshComponent* Mesh,const wf::Camera& C)
    {
        if(Level==INDEX_NONE) return;
        const double Solar=C.data["solar"]["elevation"].n(C.data["sun"].n(90.));
        const double SunY=FMath::Sin(FMath::DegreesToRadians(Solar));
        const int32 Next=C.mode==wf::Mode::EO?
            FMath::RoundToInt(32.*FMath::SmoothStep(0.,.15687,.05234-SunY)):0;
        if(Next==Level) return;
        Level=Next;
        if(!Level)
        {
            Mesh->SetMeshSectionVisible(1,false);
            return;
        }
        const auto PaneColor=[this](const FProcMeshVertex& V)
        {
            const double Code=(V.UV2.Y-1.)*1024.+.25;
            const double Room=FMath::FloorToDouble(Code/16.);
            const double Height=(Code-Room*16.)/12.;
            const double Shade=.49+.66*FMath::SmoothStep(.01,.54,Height)
                -.3*FMath::SmoothStep(.81,1.,Height);
            const float Cool=FMath::SmoothStep(.61,.86,FMath::Frac(.373*Room+.27));
            const FLinearColor Hue=FMath::Lerp(FLinearColor(1.,.626,.343),FLinearColor(.594,.781,1.),Cool);
            // Solid's emissive band multiplies linear vertex colour by six.
            FColor Tint=(Hue*float(Level/32.*(.019+.0127*Room)*Shade/6.)).ToFColor(false);
            Tint.A=82;
            return Tint;
        };
        // Window topology never changes with the sun. After the first
        // twilight, update only the pane vertices. Replacing the section
        // would recreate the render proxy for the entire vessel each time.
        if(const auto* Panes=Mesh->GetProcMeshSection(1))
        {
            TArray<FVector> Positions;
            TArray<FColor> Colors;
            Positions.Reserve(Panes->ProcVertexBuffer.Num());
            Colors.Reserve(Panes->ProcVertexBuffer.Num());
            for(const auto& V:Panes->ProcVertexBuffer)
            {
                Positions.Add(V.Position);
                Colors.Add(PaneColor(V));
            }
            Mesh->UpdateMeshSection(1,Positions,{},{},Colors,{});
            if(!Mesh->IsMeshSectionVisible(1)) Mesh->SetMeshSectionVisible(1,true);
            return;
        }
        const auto* Hull=Mesh->GetProcMeshSection(0);
        if(!Hull) { Level=INDEX_NONE; return; }
        FProcMeshSection Lights;
        for(int32 I=0;I<Hull->ProcIndexBuffer.Num();I+=3)
        {
            const auto& First=Hull->ProcVertexBuffer[Hull->ProcIndexBuffer[I]];
            if(First.UV2.Y<=1.) continue;
            for(int32 J=0;J<3;++J)
            {
                auto V=Hull->ProcVertexBuffer[Hull->ProcIndexBuffer[I+J]];
                V.Color=PaneColor(V);
                V.UV0.X=9.;
                V.Position+=V.Normal*.9; // 9 mm proud of the original glazing
                Lights.SectionLocalBox+=V.Position;
                Lights.ProcIndexBuffer.Add(Lights.ProcVertexBuffer.Add(V));
            }
        }
        if(Lights.ProcIndexBuffer.IsEmpty()) { Level=INDEX_NONE; return; }
        Mesh->SetProcMeshSection(1,Lights);
        Mesh->SetMaterial(1,Mesh->GetMaterial(0));
    }
};
