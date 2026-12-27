#include "StandShade.h"
// The other Blue collectors on the selected aircraft's field. The watch
// supplies every pose, including gear travel. Reuse the hangar castings
// and their hinge pivots without advancing the gallery's animation clock.
namespace
{
// -WatchBlueQA only, once per live field. Force a parked rotor to copy
// the hidden blades of a running one, then repeat across another stage.
// All probes are temporary and destroyed before the frame is presented.
bool CheckRotorCopy(AActor* Stage,UMaterialInstanceDynamic* Finish)
{
    if(!Finish || !Stage->GetWorld()) return false;
    auto* Studio=Stage->GetWorld()->SpawnActor<AActor>();
    if(!Studio) return false;
    const FVector Below(0.,0.,-5000.);
    const auto* AssetName=TEXT("blue_mq9_prop");
    const auto* Exposure=TEXT("sweep_mq9");
    auto* Dry=WatchArt::Spawn(Studio,nullptr,AssetName,Below);
    UProceduralMeshComponent* Field=nullptr;
    const auto Probe=[&]()
    {
        if(!Dry || !Dry->GetMaterial(0) || Dry->GetMaterial(0)->GetName()!=TEXT("M_Solid")) return false;
        const auto Running=[&](UProceduralMeshComponent* Hub)
        {
            WatchArt::ExposePropeller(Hub,Exposure,true);
            return Hub->GetNumSections()==2 && !Hub->IsMeshSectionVisible(0) && Hub->IsMeshSectionVisible(1)
                && Hub->GetMaterial(1) && Hub->GetMaterial(1)->GetName()==TEXT("M_Propeller");
        };
        const auto Parked=[](UProceduralMeshComponent* Hub,UMaterialInterface* Paint)
        {
            return Hub && Hub->GetNumSections()==1 && Hub->IsMeshSectionVisible(0) && Hub->GetMaterial(0)==Paint;
        };
        if(!Running(Dry)) return false;
        auto* Base=Dry->GetProcMeshSection(0);
        if(!Base || Base->ProcVertexBuffer.IsEmpty()) return false;
        // An impossible optical UV proves that Spawn copied this live
        // section, rather than reading the original file a second time.
        const FVector2D Marker(-9.,-8.),Saved=Base->ProcVertexBuffer[0].UV3;
        Base->ProcVertexBuffer[0].UV3=Marker;
        Field=WatchArt::Spawn(Stage,nullptr,AssetName,Below);
        Base->ProcVertexBuffer[0].UV3=Saved;
        if(!Parked(Field,Finish) || Dry->IsMeshSectionVisible(0)) return false;
        auto* Blades=Field->GetProcMeshSection(0);
        if(!Blades || Blades->ProcVertexBuffer.IsEmpty() || Blades->ProcVertexBuffer[0].UV3!=Marker) return false;
        Blades->ProcVertexBuffer[0].UV3=Saved;
        WatchArt::ExposePropeller(Field,Exposure,false);
        if(!Parked(Field,Finish) || !Running(Field)) return false;
        auto* Alternate=UMaterialInstanceDynamic::Create(Dry->GetMaterial(0),Studio,WatchArt::StageSurface());
        if(!Alternate || Alternate==Finish) return false;
        const float Current=Finish->K2_GetScalarParameterValue(TEXT("WatchTime"));
        Alternate->SetScalarParameterValue(TEXT("WatchTime"),Current+600.f);
        auto* Clone=WatchArt::Spawn(Studio,Dry,AssetName,FVector::ZeroVector);
        if(!Parked(Clone,Alternate) || !Running(Clone)) return false;
        WatchArt::ExposePropeller(Clone,Exposure,false);
        return Clone->IsMeshSectionVisible(0) && !Clone->IsMeshSectionVisible(1)
            && !Field->IsMeshSectionVisible(0) && Field->IsMeshSectionVisible(1)
            && Field->GetMaterial(0)==Finish && Clone->GetMaterial(0)==Alternate
            && Finish->K2_GetScalarParameterValue(TEXT("WatchTime"))==Current
            && Alternate->K2_GetScalarParameterValue(TEXT("WatchTime"))==Current+600.f;
    };
    const bool Passed=Probe();
    if(Field) Field->DestroyComponent();
    Studio->Destroy();
    return Passed;
}

#include "BlueHeat.inl"

struct FFieldCollector
{
    FBlueHeat Heat;
    FBlueHangar Art;
    TArray<FVector2D> Tread;
    TWeakObjectPtr<UProceduralMeshComponent> Stand;
    FString Service;
    bool Opposite=false;
    double Centre=0.;
    bool Seen=false;

    void Create(AActor* Stage,int32 Kind)
    {
        Art.Selected=Kind;
        const auto& Type=BlueTypes[Kind];
        Art.Plane=WatchArt::Spawn(Stage,Stage->GetRootComponent(),Type.Mesh,FVector::ZeroVector);
        if(!Art.Plane.IsValid()) return;
        BlueLenses(Art.Plane.Get(),false);
        Art.Gear=WatchArt::Spawn(Stage,Art.Plane.Get(),FString(Type.Mesh)+TEXT("_gear"),FVector::ZeroVector);
        BlueRigGear(Art);
        if(Kind==0)
            Art.Prop=WatchArt::Spawn(Stage,Art.Plane.Get(),TEXT("blue_mq9_prop"),{-5.326346,0.,-.153332});
        // The blue.mjs export is centred for the gallery. Reconstruct the
        // original runway datum and low main tread once, in metres.
        const auto* Gear=Art.Gear.IsValid()?Art.Gear->GetProcMeshSection(0):nullptr;
        if(!Gear) return;
        Centre=-Gear->SectionLocalBox.Min.Z*.01;
        const auto& Rig=BlueGearRigs[Kind];
        if(Gear->ProcVertexBuffer.Num()!=Rig.Count) return;
        for(int32 I=Rig.FirstMain;I<Rig.SecondMain;++I)
        {
            const auto& P=Gear->ProcVertexBuffer[I].Position;
            const double Z=P.Z*.01+Centre;
            if(Z<.096) Tread.Emplace(P.X*.01,Z);
        }
    }

    // One child per stand. The source model includes the truck, crew,
    // lines and chocks together, aligned to the deployed tyre contacts.
    // Remove it before taxi and during every change of service state.
    void SetSupport(const FString& State,bool Basa,double Along)
    {
        const bool OnPad=Basa && State==TEXT("ready");
        const bool Far=OnPad && Along>1300.;
        if(Service==State && Opposite==Far) return;
        Opposite=Far;
        if(auto* Old=Stand.Get()) Old->DestroyComponent();
        Stand.Reset();
        Service=State;
        if(State!=TEXT("ready") && State!=TEXT("start") && State!=TEXT("parked") &&
           State!=TEXT("turnaround") && State!=TEXT("repair")) return;
        const FString Model=FString(BlueTypes[Art.Selected].Mesh)+TEXT("_")+State;
        // The Basa holding pads are graded to zero. Other ramp pours
        // sit 64 mm below the runway datum.
        const double Surface=OnPad?0.:-.064;
        // Reversing the active runway also reverses the holding bays.
        // Keep the ready truck on the concrete behind the wing, clear
        // of the next aircraft and the outer edge of the far pad.
        const FRotator Facing(0.,Far?90.:0.,0.);
        Stand=WatchArt::Spawn(Art.Plane->GetOwner(),Art.Plane.Get(),Model,{0.,0.,Surface-Centre},Facing);
        if(Stand.IsValid()) Stand->SetHiddenInGame(Art.Plane->bHiddenInGame);
    }

    void Pose(const wf::J& Row,double Time,const FVector& Eye,bool Basa,bool Infrared)
    {
        if(!Art.Plane.IsValid()) return;
        Seen=true;
        const double Pitch=Row["pitch"].n(), Down=FMath::SmoothStep(0.,1.,Row["gear"].n(1.));
        const FRotator Rotation(Pitch,Row["yaw"].n(),Row["bank"].n());
        const double Rad=FMath::DegreesToRadians(Pitch),Sine=FMath::Sin(Rad),Cosine=FMath::Cos(Rad);
        double Low=Tread.IsEmpty()?0.:100.;
        for(const auto& Point:Tread) Low=FMath::Min(Low,Point.X*Sine+Point.Y*Cosine);
        const FVector Datum(Row["x"].n(),Row["y"].n(),Row["agl"].n()-Low*Down);
        const FVector Position=Datum+Rotation.RotateVector(FVector(0.,0.,Centre));
        Art.Plane->SetRelativeLocationAndRotation(Position*100.,Rotation);
        // The player camera sits over the threshold link during a hold.
        // Never let a passing wing sweep through that camera.
        const FVector Local=Rotation.UnrotateVector(Eye-Position);
        const bool Inside=FMath::Abs(Local.X)<10. && FMath::Abs(Local.Z)<4. &&
            FMath::Abs(Local.Y)<BlueTypes[Art.Selected].Span*.5+1.;
        SetSupport(Row["support"].str(),Basa,Row["x"].n());
        Art.Plane->SetHiddenInGame(Inside,true);
        const bool Running=Row["running"].b();
        Heat.Pose(Art.Plane.Get(),Art.Selected,Centre,Infrared && Running,Infrared && Row["phase"].s()=="start");
        BlueSignals(Art,Time+Row["offset"].n(),Running?Time*41.:.5,Running);
        WatchArt::ExposePropeller(Art.Prop.Get(),TEXT("sweep_mq9"),Running);
        BlueGearPose(Art,Down);
        BlueLamp(Art.Legs[0].Get(),BluePosition,Running && Row["gear"].n(1.)>.8);
    }

    void Release()
    {
        if(auto* Mesh=Art.Plane.Get())
        {
            TArray<USceneComponent*> Parts;
            Mesh->GetChildrenComponents(true,Parts);
            for(auto* Part:Parts) Part->DestroyComponent();
            Mesh->DestroyComponent();
        }
    }
};
}

void ACoralHUD::UpdateBlueCollectors(const wf::Camera& C,const FVector& Eye)
{
    if(BlueQA) BlueModels.Reset();
    const bool HeatCheck=BlueQA && FParse::Param(FCommandLine::Get(),TEXT("WatchBlueThermalQA"));
    const bool Infrared=C.field>=0 && !C.canCapture && C.mode==wf::Mode::IR;
    struct FFieldLayer
    {
        TWeakObjectPtr<AActor> Stage;
        TMap<FString,FFieldCollector> Planes;
        TOptional<bool> RotorCopy;
    };
    auto* Stage=Landscape.Root();
    if(!Stage) return;
    static TArray<FFieldLayer> Layers;
    Layers.RemoveAll([](const FFieldLayer& L){ return !L.Stage.IsValid(); });
    auto* Layer=Layers.FindByPredicate([&](const FFieldLayer& L){ return L.Stage.Get()==Stage; });
    const auto Rows=C.data["blue"].items();
    if(!Layer)
    {
        if(Rows.IsEmpty()) return;
        Layer=&Layers.AddDefaulted_GetRef();
        Layer->Stage=Stage;
    }
    StandShade::Nearest Nearby;
    for(auto& Pair:Layer->Planes) Pair.Value.Seen=false;
    for(const auto& Row:Rows)
    {
        const FString Id=Row["id"].str(),Type=Row["type"].str();
        if(Id.IsEmpty() || Id==Utf(Game.assets[Asset].uid)) continue;
        for(int32 I=0;I<int32(UE_ARRAY_COUNT(BlueTypes));++I)
        {
            if(Type!=BlueTypes[I].Tag) continue;
            auto& Peer=Layer->Planes.FindOrAdd(Id);
            if(!Peer.Art.Plane.IsValid()) Peer.Create(Stage,I);
            Peer.Pose(Row,Game.now,Eye,C.field==0,Infrared && !(HeatCheck && Id==BlueHidden));
            if(C.mode==wf::Mode::EO && Peer.Art.Plane.IsValid() && !Peer.Art.Plane->bHiddenInGame &&
               !(BlueQA && !HeatCheck && Id==BlueHidden))
            {
                const double X=Row["x"].n(),Y=Row["y"].n(),Yaw=Row["yaw"].n();
                Landscape.ShadeAirframe(Type,X,Y,Yaw,Row["agl"].n(-1.));
                if(Peer.Stand.IsValid())
                    Nearby.Collect(Type,Peer.Service,X,Y,FMath::DegreesToRadians(Yaw+(Peer.Opposite?90.:0.)),Eye.X,Eye.Y);
            }
            break;
        }
    }
    // Visitors and Blue aircraft have first call on the eight uniforms.
    for(int32 I=0;I<Nearby.Count;++I)
    {
        const auto& V=Nearby.Items[I];
        Landscape.ShadeVehicle(V.X,V.Y,V.Angle,V.Length,V.Width,V.Strength);
    }
    for(auto It=Layer->Planes.CreateIterator();It;++It)
    {
        if(It.Value().Seen) continue;
        It.Value().Release();
        It.RemoveCurrent();
    }
    // Record the actual component transforms after stale aircraft have
    // gone. The control hides just one aircraft and all of its children.
    if(BlueQA) for(const auto& Pair:Layer->Planes)
    {
        const auto& Art=Pair.Value.Art;
        auto* Mesh=Art.Plane.Get();
        if(!Mesh) continue;
        if(Pair.Key==BlueHidden && !HeatCheck) Mesh->SetHiddenInGame(true,true);
        const FVector P=Mesh->GetComponentLocation()*.01;
        auto* Finish=Cast<UMaterialInstanceDynamic>(Mesh->GetMaterial(0));
        if(!Layer->RotorCopy.IsSet()) Layer->RotorCopy=CheckRotorCopy(Stage,Finish);
        const auto Bound=[&](UProceduralMeshComponent* Part)
        {
            if(!Part || !Finish || Part->GetMaterial(0)!=Finish) return false;
            for(int32 I=1;I<Part->GetNumSections();++I)
            {
                const auto* Section=Part->GetProcMeshSection(I);
                if(!Section || Section->ProcVertexBuffer.IsEmpty()) continue;
                if(Part==Art.Prop.Get() && I==1)
                {
                    if(!Part->GetMaterial(I) || Part->GetMaterial(I)->GetName()!=TEXT("M_Propeller")) return false;
                    continue;
                }
                if(Part->GetMaterial(I)!=Finish) return false;
            }
            return true;
        };
        bool Shared=Finish && Finish->GetOuter()==Stage && Finish->GetFName()==WatchArt::StageSurface()
            && Bound(Mesh) && Bound(Art.Gear.Get()) && (Art.Selected!=0 || Bound(Art.Prop.Get()));
        int32 Deployed=0;
        for(const auto& Leg:Art.Legs)
        {
            Shared=Shared && Bound(Leg.Get());
            if(Leg.IsValid() && Leg->GetVisibleFlag()) ++Deployed;
        }
        auto* Stand=Pair.Value.Stand.Get();
        const auto* Station=Stand?Stand->GetProcMeshSection(0):nullptr;
        if(Stand) Shared=Shared && Bound(Stand) && Stand->GetAttachParent()==Mesh &&
            Stand->bHiddenInGame==Mesh->bHiddenInGame;
        auto Model=wf::obj({{"id",Pair.Key},{"hidden",bool(Mesh->bHiddenInGame)},
            {"support",Station?Pair.Value.Service:FString()},
            {"standVertices",Station?Station->ProcVertexBuffer.Num():0},
            {"standZ",Stand?Stand->GetComponentLocation().Z*.01:0.},
            {"copy",Layer->RotorCopy.GetValue()},
            {"bound",Shared},{"weather",Finish?Finish->K2_GetScalarParameterValue(TEXT("Weather")):-1.f},
            {"clock",Finish?Finish->K2_GetScalarParameterValue(TEXT("WatchTime")):-1.f},
            {"position",Mesh->IsMeshSectionVisible(BluePosition)},
            {"flash",Mesh->IsMeshSectionVisible(BlueWingFlash)},
            {"beacon",Mesh->IsMeshSectionVisible(BlueCrownFlash)},
            {"tail",Mesh->IsMeshSectionVisible(BlueTail)},
            {"landing",Art.Legs[0].IsValid() && Art.Legs[0]->IsMeshSectionVisible(BluePosition)},
            {"blades",Art.Prop.IsValid() && Art.Prop->IsMeshSectionVisible(0)},
            {"sweep",Art.Prop.IsValid() && Art.Prop->GetNumSections()>1 && Art.Prop->IsMeshSectionVisible(1)},
            {"x",P.X},{"y",P.Y},{"z",P.Z},{"legs",Deployed},
            {"nose",Art.Legs[0].IsValid()?Art.Legs[0]->GetRelativeRotation().Pitch:0.},
            {"rotor",Art.Prop.IsValid()?Art.Prop->GetRelativeRotation().Roll:0.}});
        if(HeatCheck)
        {
            const auto& Heat=Pair.Value.Heat;
            Model.set(TEXT("infrared"),C.mode==wf::Mode::IR);
            Model.set(TEXT("core"),Heat.Core.IsValid() && Heat.Core->GetVisibleFlag());
            Model.set(TEXT("plume"),Heat.Trail.IsValid() && Heat.Trail->GetVisibleFlag());
        }
        BlueModels.Add(Model);
    }
}
