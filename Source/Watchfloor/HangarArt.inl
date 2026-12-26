// Tools/Art/blue.mjs preserves the gallery's vertex order but WFR1 doesn't
// store the three hinges. These are the starts of the main legs, total
// vertex count and three pivots in airframe metres, from gallery-aircraft.js
// and highAltitudeGear at the converter's pinned revision (4242bba).
struct FBlueGearRig
{
    int32 FirstMain, SecondMain, Count;
    FVector Nose, Main;
};

const FBlueGearRig BlueGearRigs[]={
    {3424,6868,10312, {2.634588,0.,-.539230}, {-.362077,.314435,-.539230}},
    {4114,7042, 9970, {4.739,0.,-1.698752},   {-.431,-1.5264,-1.638752}},
    {4114,7042, 9970, {4.739,0.,-1.617352},   {-.431,-1.5264,-1.557352}},
    {4264,7832,11400, {1.317987,0.,-.456905}, {-.184604,1.502591,-.189592}},
    {5982,9442,12902, {4.05,0.,-.780279},     {.05,5.5,-.104320}}
};
static_assert(UE_ARRAY_COUNT(BlueGearRigs)==UE_ARRAY_COUNT(BlueTypes));

// Reuse the actual curved glass on the model. A thin illuminated surface
// follows the lens normals and remains occluded by the airframe. M_Solid's
// UV0.x=9 selects emission. Its alpha channel still carries roughness.
enum EBlueLamp { BluePosition=1, BlueWingFlash, BlueCrownFlash, BlueTail };
void BlueLenses(UProceduralMeshComponent* Mesh,bool Landing)
{
    const auto* Source=Mesh->GetProcMeshSection(0);
    if(!Source) return;
    FProcMeshSection Lens[BlueTail+1];
    const auto Add=[&](int32 Kind,const FProcMeshVertex& V,FColor Color)
    {
        auto& Layer=Lens[Kind];
        Layer.ProcIndexBuffer.Add(Layer.ProcVertexBuffer.Num());
        auto& P=Layer.ProcVertexBuffer.Add_GetRef(V);
        P.Position+=P.Normal*.06;
        P.UV0.X=9.;
        Color.A=P.Color.A;
        P.Color=Color;
        Layer.SectionLocalBox+=P.Position;
    };
    for(int32 I=0;I<Source->ProcIndexBuffer.Num();I+=3)
    {
        const auto Vertex=[&](int32 J)->const FProcMeshVertex&
        {
            return Source->ProcVertexBuffer[Source->ProcIndexBuffer[I+J]];
        };
        // COAT.glass is roughness 40/255. Leave the MTS apertures dark.
        if(Vertex(0).Color.A!=40 || Vertex(1).Color.A!=40 || Vertex(2).Color.A!=40) continue;
        const FVector& Center=Vertex(0).Position;
        const bool Wing=FMath::Abs(Center.Y)>100.;
        if(!Landing && !Wing && Center.Z<0.) continue;
        for(int32 J=0;J<3;++J)
        {
            const auto& V=Vertex(J);
            if(Landing) Add(BluePosition,V,FColor(255,222,163));
            else if(Wing)
            {
                Add(BluePosition,V,Center.Y<0. ? FColor(110,3,2) : FColor(2,92,14));
                Add(BlueWingFlash,V,FColor(242,249,255));
            }
            else if(Center.X<0.) Add(BlueTail,V,FColor(75,74,64));
            else Add(BlueCrownFlash,V,FColor(245,6,3));
        }
    }
    for(int32 I=BluePosition;I<=BlueTail;++I)
    {
        if(Lens[I].ProcIndexBuffer.IsEmpty()) continue;
        Lens[I].bSectionVisible=I==BluePosition || I==BlueTail;
        Mesh->SetProcMeshSection(I,Lens[I]);
        Mesh->SetMaterial(I,Mesh->GetMaterial(0));
    }
}

void BlueLamp(UProceduralMeshComponent* Mesh,int32 Slot,bool On)
{
    if(Mesh && Slot<Mesh->GetNumSections() && Mesh->IsMeshSectionVisible(Slot)!=On)
        Mesh->SetMeshSectionVisible(Slot,On);
}

void BlueRigGear(FBlueHangar& State)
{
    auto* Gear=State.Gear.Get();
    if(!Gear) return;
    Gear->SetVisibility(State.Wheels);
    const auto* Source=Gear->GetProcMeshSection(0);
    const auto& Rig=BlueGearRigs[State.Selected];
    if(!Source || Source->ProcVertexBuffer.Num()!=Rig.Count) return;
    const int32 Start[]={0,Rig.FirstMain,Rig.SecondMain,Rig.Count};
    const FVector Pivot[]={Rig.Nose*100.,Rig.Main*100.,FVector(Rig.Main.X,-Rig.Main.Y,Rig.Main.Z)*100.};
    FProcMeshSection Legs[3];
    // If the bake changes, retain the intact static wheels instead of
    // connecting triangles across hinges. Keep the cached mesh intact.
    for(int32 I=0;I<Source->ProcIndexBuffer.Num();I+=3)
    {
        const int32 First=Source->ProcIndexBuffer[I];
        const int32 Leg=First<Start[1]?0:First<Start[2]?1:2;
        for(int32 J=0;J<3;++J)
        {
            const int32 V=Source->ProcIndexBuffer[I+J];
            if(V<Start[Leg] || V>=Start[Leg+1]) return;
            Legs[Leg].ProcIndexBuffer.Add(V-Start[Leg]);
        }
    }
    Gear->SetVisibility(false);
    for(int32 I=0;I<3;++I)
    {
        auto& Part=Legs[I];
        Part.ProcVertexBuffer.Append(Source->ProcVertexBuffer.GetData()+Start[I],Start[I+1]-Start[I]);
        for(auto& V:Part.ProcVertexBuffer)
        {
            V.Position-=Pivot[I];
            Part.SectionLocalBox+=V.Position;
        }
        auto* Leg=NewObject<UProceduralMeshComponent>(Gear->GetOwner());
        Gear->GetOwner()->AddInstanceComponent(Leg);
        Leg->SetMobility(EComponentMobility::Movable);
        Leg->SetupAttachment(State.Plane.Get());
        Leg->SetRelativeLocation(Pivot[I]);
        Leg->SetCollisionEnabled(ECollisionEnabled::NoCollision);
        Leg->SetCanEverAffectNavigation(false);
        Leg->SetProcMeshSection(0,Part);
        Leg->SetMaterial(0,Gear->GetMaterial(0));
        Leg->SetVisibility(State.Wheels);
        if(I==0) BlueLenses(Leg,true);
        Leg->RegisterComponent();
        State.Legs[I]=Leg;
    }
}

void BlueSignals(FBlueHangar& State,double T,double Angle,bool Running)
{
    if(auto* Prop=State.Prop.Get())
        Prop->SetRelativeRotation(FRotator(0.,0.,FMath::RadiansToDegrees(FMath::Fmod(Angle,2.*UE_DOUBLE_PI))));
    const double Beat=FMath::Fmod(T,1.2);
    const bool White=(Beat>.55 && Beat<.62) || (Beat>.70 && Beat<.77);
    BlueLamp(State.Plane.Get(),BluePosition,Running && !White);
    BlueLamp(State.Plane.Get(),BlueWingFlash,Running && White);
    BlueLamp(State.Plane.Get(),BlueCrownFlash,Running && Beat<.12);
    BlueLamp(State.Plane.Get(),BlueTail,Running);
}

void BlueGearPose(FBlueHangar& State,double Down)
{
    // Match blue-aircraft.js in Unreal's forward/right/up basis. Nose legs
    // fold aft. The Reaper's splayed mains sweep back and the others roll
    // inboard. Hide the castings at full stow so no doors pierce the skin.
    if(!State.Legs[0].IsValid())
    {
        if(State.Gear.IsValid()) State.Gear->SetVisibility(Down>.5);
        return;
    }
    const double Fold=FMath::RadiansToDegrees(1.-Down);
    const bool Reaper=State.Selected==0;
    for(int32 I=0;I<3;++I)
    {
        auto* Leg=State.Legs[I].Get();
        if(!Leg) continue;
        const double Side=FMath::Sign(Leg->GetRelativeLocation().Y);
        Leg->SetVisibility(Down>.001);
        if(I==0) Leg->SetRelativeRotation(FRotator(-Fold*(Reaper?1.941:UE_PI*.5),0.,0.));
        else if(Reaper) Leg->SetRelativeRotation(FRotator(-Fold*1.616,Side*Fold*.65,0.));
        else Leg->SetRelativeRotation(FRotator(0.,0.,Side*Fold*1.51));
    }
}

void BlueMotion(FBlueHangar& State,double Delta,bool WheelCommand=false)
{
    if(!State.Paused) State.MotionTime+=Delta;
    // The gallery deliberately spins more slowly than the in-flight blades.
    BlueSignals(State,State.MotionTime,State.MotionTime*18.,true);
    const double Target=State.Wheels?1.:0.;
    if(State.GearPosition!=Target && (!State.Paused || WheelCommand))
    {
        State.GearPosition=State.Paused?Target:FMath::FInterpConstantTo(State.GearPosition,Target,Delta,.65);
        BlueGearPose(State,FMath::SmoothStep(0.,1.,State.GearPosition));
    }
    // Initial selection may already be fully down without a gear cycle.
    BlueLamp(State.Legs[0].Get(),BluePosition,FMath::SmoothStep(0.,1.,State.GearPosition)>.985);
}
