// Reuse the original Watchfloor meshes converted by Tools/Art/yard.mjs.
// Keep grouped artwork separate from the exercise objects and random stream.
struct FYardArt
{
    enum EModel : int32 { Coach0,Coach1,Coach2,Passenger0,Passenger1,Vehicle,Cradle,Truck,Count };
    TArray<FTransform> Poses[Count];

    void Add(EModel Model,FVector Position,double Heading)
    {
        Poses[Model].Emplace(FRotator(0.,Heading,0.).Quaternion(),Position*100.);
    }

    // Use WatchArt for the WFR1 decode and material selection. As for the
    // field groves, a single indexed mesh can carry every pose of its type.
    static UStaticMesh* Shared(AActor* Stage,UProceduralMeshComponent* First)
    {
        const auto* Source=First->GetProcMeshSection(0);
        auto* Material=First->GetMaterial(0);
        if(!Source || !Material) return nullptr;
        const FName Slot(TEXT("Quay"));
        FMeshDescription Data;
        FStaticMeshAttributes Attributes(Data);
        Attributes.Register();
        Data.ReserveNewVertices(Source->ProcVertexBuffer.Num());
        Data.ReserveNewVertexInstances(Source->ProcVertexBuffer.Num());
        Data.ReserveNewTriangles(Source->ProcIndexBuffer.Num()/3);
        const FPolygonGroupID Group=Data.CreatePolygonGroup();
        Attributes.GetPolygonGroupMaterialSlotNames()[Group]=Slot;
        auto Positions=Attributes.GetVertexPositions();
        auto Normals=Attributes.GetVertexInstanceNormals();
        auto Tangents=Attributes.GetVertexInstanceTangents();
        auto Signs=Attributes.GetVertexInstanceBinormalSigns();
        auto Colors=Attributes.GetVertexInstanceColors();
        auto UV=Attributes.GetVertexInstanceUVs();
        UV.SetNumChannels(4);
        for(const auto& V:Source->ProcVertexBuffer)
        {
            const auto Id=Data.CreateVertex();
            const auto Corner=Data.CreateVertexInstance(Id);
            Positions[Id]=FVector3f(V.Position);
            Normals[Corner]=FVector3f(V.Normal);
            Tangents[Corner]=FVector3f(V.Tangent.TangentX);
            Signs[Corner]=V.Tangent.bFlipTangentY?-1.f:1.f;
            const auto Tint=FLinearColor::FromSRGBColor(V.Color);
            Colors[Corner]=FVector4f(Tint.R,Tint.G,Tint.B,Tint.A);
            UV.Set(Corner,0,FVector2f(V.UV0));
            UV.Set(Corner,1,FVector2f(V.UV1));
            UV.Set(Corner,2,FVector2f(V.UV2));
            UV.Set(Corner,3,FVector2f(V.UV3));
        }
        const auto& Indices=Source->ProcIndexBuffer;
        for(int32 I=0;I<Indices.Num();I+=3)
        {
            FVertexInstanceID Face[]={FVertexInstanceID(Indices[I]),FVertexInstanceID(Indices[I+1]),
                                      FVertexInstanceID(Indices[I+2])};
            Data.CreateTriangle(Group,Face);
        }
        UStaticMesh* Mesh=NewObject<UStaticMesh>(Stage,NAME_None,RF_Transient);
        Mesh->GetStaticMaterials().Emplace(Material,Slot);
        UStaticMesh::FBuildMeshDescriptionsParams Params;
        Params.bFastBuild=true;
        Params.bCommitMeshDescription=false;
        Params.bMarkPackageDirty=false;
        const TArray<const FMeshDescription*> Levels{&Data};
        return Mesh->BuildFromMeshDescriptions(Levels,Params)?Mesh:nullptr;
    }

    void Submit(AActor* Stage)
    {
        if(!Stage) return;
        constexpr const TCHAR* Keys[]={TEXT("yard_coach0"),TEXT("yard_coach1"),TEXT("yard_coach2"),
            TEXT("yard_passenger0"),TEXT("yard_passenger1"),TEXT("yard_vehicle"),TEXT("yard_cradle"),
            TEXT("delivery_tarp")};
        static_assert(UE_ARRAY_COUNT(Keys)==Count);
        for(int32 Model=0;Model<Count;++Model)
        {
            const auto& Set=Poses[Model];
            if(Set.IsEmpty()) continue;
            auto Spawn=[&](const FTransform& Pose)
            {
                return WatchArt::Spawn(Stage,Stage->GetRootComponent(),Keys[Model],
                    Pose.GetTranslation()*.01,Pose.GetRotation().Rotator());
            };
            auto* First=Spawn(Set[0]);
            if(!First || Set.Num()==1) continue;
            if(auto* Mesh=Shared(Stage,First))
            {
                auto* Part=NewObject<UInstancedStaticMeshComponent>(Stage);
                Stage->AddInstanceComponent(Part);
                Part->SetupAttachment(Stage->GetRootComponent());
                Part->SetMobility(EComponentMobility::Movable);
                Part->SetCanEverAffectNavigation(false);
                Part->SetCollisionEnabled(ECollisionEnabled::NoCollision);
                Part->SetStaticMesh(Mesh);
                Part->SetCastShadow(true);
                Part->AddInstances(Set,false,false,false);
                Part->RegisterComponent();
                First->DestroyComponent();
            }
            else
            {
                // A platform lacking transient static meshes can still
                // display all objects through the normal procedural path.
                for(int32 I=1;I<Set.Num();++I) Spawn(Set[I]);
            }
        }
    }
};

void Park(FFlightWorld& W,FVector P,const wf::J& O,FRandomStream& Dice)
{
    const auto Kind=O["kind"].s();
    const bool Bus=Kind=="bus",Truck=Kind=="truck",Cradle=Kind=="mines";
    const int Columns=int(O["columns"].n(17));
    const double Angle=23.;
    const FRotator Quay(0.,Angle,0.);
    FYardArt Yard;
    for(int I=0;I<int(O["count"].n());++I)
    {
        const auto A=P+Quay.RotateVector({(I%Columns)*O["dx"].n(5.),(I/Columns)*O["dz"].n(9.),.53});
        if(Cradle || Truck)
        {
            Yard.Add(Cradle?FYardArt::Cradle:FYardArt::Truck,A,Angle);
            continue;
        }
        if(!Bus)
        {
            // Preserve the original paint draw for subsequent board items.
            (void)Dice.RandBool();
            Yard.Add(FYardArt::Vehicle,A,Angle+90.);
            continue;
        }
        Yard.Add(FYardArt::EModel(FYardArt::Coach0+I%3),A,Angle+90.);
        const FRotator Yaw(0.,Angle+90.,0.);
        const auto At=[&](double X,double Y,double Z){return A+Yaw.RotateVector({X,Y,Z});};
        for(int J=0;J<14;++J)
        {
            // Keep native call order, random draws and exact traveller centres.
            auto Person=[&](FVector Centre,double Radius,double Height,bool Dark)
            {
                Yard.Add(Dark?FYardArt::Passenger0:FYardArt::Passenger1,
                    Centre-FVector(0.,0.,Height*.5),double((83*I+137*J)%360));
            };
            Person(At(Dice.FRandRange(-5,5),Dice.FRandRange(1.9,5.6),.83),.25,1.66,Dice.RandBool());
        }
    }
    Yard.Submit(W.Root());
}
