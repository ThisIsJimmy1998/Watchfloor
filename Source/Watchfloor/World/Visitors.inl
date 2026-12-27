#pragma once
#include "../Art/WatchArt.h"
#include "../Simulation/WatchSim.h"
#include "FlightWorld.h"
#include "GameFramework/Actor.h"
#include "Materials/MaterialInstanceDynamic.h"
#include "ProceduralMeshComponent.h"

// Local aircraft are scenery. Every pose comes from the original timetable
// and the current watch clock, including landing, diversion and rewind.
namespace WatchVisitors
{
struct FFlapRun { int32 End; double X,Z; };
struct FLeg { FVector Pivot,Slide,Axis; double Angle; };
struct FVisitorRig
{
    const TCHAR* Type;
    const TCHAR* Asset;
    FLeg Legs[3];
    double Angle;
    const FFlapRun* Runs;
    int32 RunCount;
    bool Tandem;
    FVector2D Axle;
    FVector Lamps[4];
    int32 HubCount;
    FVector Hubs[4];
};
#include "VisitorRig.inl"
#include "Afterburner.inl"
#include "VisitorHubs.inl"

// Copy only the lens faces from the original baked geometry. Keep the
// opaque glazing, the M_Solid lighting mask and aircraft occlusion intact.
enum ELens { Side=1, Flash, Beacon, Tail };
void BindLamps(UProceduralMeshComponent* Mesh,const FVector* Lamps,bool Nose)
{
    auto* Section=Mesh?Mesh->GetProcMeshSection(0):nullptr;
    if(!Section) return;
    FProcMeshSection Layers[Tail+1];
    const auto Add=[&](int32 I,const FProcMeshVertex& V,FColor Tint)
    {
        auto& L=Layers[I];
        L.ProcIndexBuffer.Add(L.ProcVertexBuffer.Num());
        auto& P=L.ProcVertexBuffer.Add_GetRef(V);
        P.Position+=P.Normal*.075;
        P.UV0.X=9.;
        Tint.A=V.Color.A;
        P.Color=Tint;
        L.SectionLocalBox+=P.Position;
    };
    for(int32 I=0;I<Section->ProcIndexBuffer.Num();I+=3)
    {
        const auto Get=[&](int32 J)->const FProcMeshVertex&
        { return Section->ProcVertexBuffer[Section->ProcIndexBuffer[I+J]]; };
        if(Get(0).Color.A!=40 || Get(1).Color.A!=40 || Get(2).Color.A!=40) continue;
        FVector P=Get(0).Position*.01;
        const bool Port=P.Y<0.;
        P.Y=FMath::Abs(P.Y);
        const auto Near=[&](int32 Id){ return (P-Lamps[Id]).SizeSquared()<.25*.25; };
        const int32 Slot=Nose?(Near(3)?Side:0):Near(0)?Side:Near(1)?Tail:Near(2)?Beacon:0;
        if(!Slot) continue;
        for(int32 J=0;J<3;++J)
        {
            const auto& V=Get(J);
            if(Nose) Add(Side,V,FColor(255,227,179));
            else if(Slot==Side)
            {
                Add(Side,V,Port?FColor(110,3,2):FColor(2,92,14));
                Add(Flash,V,FColor(242,249,255));
            }
            else Add(Slot,V,Slot==Tail?FColor(75,74,64):FColor(245,6,3));
        }
    }
    for(int32 I=Side;I<=Tail;++I)
    {
        if(Layers[I].ProcIndexBuffer.IsEmpty()) continue;
        Layers[I].bSectionVisible=false;
        Mesh->SetProcMeshSection(I,Layers[I]);
        Mesh->SetMaterial(I,Mesh->GetMaterial(0));
    }
}

void Lamp(UProceduralMeshComponent* Mesh,int32 Slot,bool On)
{
    if(Mesh && Slot<Mesh->GetNumSections() && Mesh->IsMeshSectionVisible(Slot)!=On)
        Mesh->SetMeshSectionVisible(Slot,On);
}

void AnimateLamps(UProceduralMeshComponent* Mesh,bool Running,double Time)
{
    const double Beat=FMath::Fmod(Time,1.2);
    const bool White=(Beat>.55 && Beat<.62) || (Beat>.70 && Beat<.77);
    Lamp(Mesh,Side,Running && !White);
    Lamp(Mesh,Flash,Running && White);
    Lamp(Mesh,Beacon,Running && Beat<.12);
    Lamp(Mesh,Tail,Running);
}

struct FVisit
{
    const FVisitorRig* Rig=nullptr;
    FJetExhaust Exhaust;
    TWeakObjectPtr<UProceduralMeshComponent> Body, Wing, Legs[3], Rotors[4];
    TArray<FVector2D> Tread;
    TArray<FRollingHub> Hubs;
    TArray<FVector> Positions, Normals;
    TArray<FProcMeshTangent> Tangents;
    double LastFlaps=0.;
    bool Seen=false;

    void Create(AActor* Root,const FVisitorRig& Type)
    {
        Rig=&Type;
        Body=WatchArt::Spawn(Root,Root->GetRootComponent(),Type.Asset,FVector::ZeroVector);
        if(!Body.IsValid()) return;
        BindLamps(Body.Get(),Type.Lamps,false);
        auto Attach=[&](const TCHAR* Suffix,FVector P=FVector::ZeroVector)
        { return WatchArt::Spawn(Root,Body.Get(),FString(Type.Asset)+Suffix,P); };
        const TCHAR* Suffixes[]={TEXT("_nose"),TEXT("_port"),TEXT("_starboard")};
        for(int32 I=0;I<3;++I) Legs[I]=Attach(Suffixes[I]);
        BindLamps(Legs[0].Get(),Type.Lamps,true);
        for(auto& Leg:Legs) AttachHubs(Leg.Get(),Hubs);
        if(Legs[1].IsValid())
            if(const auto* Tire=Legs[1]->GetProcMeshSection(0))
                for(const auto& V:Tire->ProcVertexBuffer)
                    if(V.Position.Z<10.) Tread.Emplace(V.Position.X*.01,V.Position.Z*.01);
        for(int32 I=0;I<Type.HubCount;++I)
            Rotors[I]=Attach(Type.HubCount==1?TEXT("_dome"):TEXT("_prop"),Type.Hubs[I]);
        Wing=Attach(TEXT("_wing"));
        if(Wing.IsValid())
        {
            // Section zero is the neutral pose shared by WatchArt's live
            // mesh cache. Only the small trailing-edge section deforms.
            auto Copy=*Wing->GetProcMeshSection(0);
            Copy.bSectionVisible=true;
            Wing->SetMeshSectionVisible(0,false);
            Wing->SetProcMeshSection(1,Copy);
            Wing->SetMaterial(1,Wing->GetMaterial(0));
            for(const auto& V:Copy.ProcVertexBuffer)
            {
                Positions.Add(V.Position);
                Normals.Add(V.Normal);
                Tangents.Add(V.Tangent);
            }
        }
    }

    // Only the EO view sees through the canopy. Preserve the WFR heat
    // and radar tones, including on a sensor switch while paused.
    void Cockpit(wf::Mode Mode)
    {
        if(Body->GetNumSections()<=WatchArt::CockpitSlot) return;
        static const bool Opaque=FParse::Param(FCommandLine::Get(),TEXT("WatchTrafficQA")) &&
            FParse::Param(FCommandLine::Get(),TEXT("WatchCanopyBaselineQA"));
        auto* Surface=Body->GetMaterial(0);
        if(!Opaque && Mode==wf::Mode::EO)
        {
            static TWeakObjectPtr<UMaterialInterface> Glass;
            static bool Missing=false;
            if(!Missing && !Glass.IsValid())
            {
                Glass=LoadObject<UMaterialInterface>(nullptr,TEXT("/Game/Art/M_Cockpit.M_Cockpit"));
                if(Glass.IsValid()) Glass->EnsureIsComplete();
                else Missing=true;
            }
            if(Glass.IsValid()) Surface=Glass.Get();
        }
        if(Surface && Body->GetMaterial(WatchArt::CockpitSlot)!=Surface)
            Body->SetMaterial(WatchArt::CockpitSlot,Surface);
    }

    void Flaps(double Amount)
    {
        if(!Wing.IsValid() || Amount==LastFlaps) return;
        LastFlaps=Amount;
        const auto& Base=Wing->GetProcMeshSection(0)->ProcVertexBuffer;
        const FQuat Twist(FVector::RightVector,-Amount*Rig->Angle);
        int32 I=0;
        for(int32 J=0;J<Rig->RunCount;++J)
        {
            const auto& Run=Rig->Runs[J];
            if(Run.End>Base.Num()) return;
            const FVector Pivot(Run.X,0.,Run.Z);
            for(;I<Run.End;++I)
            {
                const auto& V=Base[I];
                Positions[I]=Pivot+Twist.RotateVector(V.Position-Pivot);
                Normals[I]=Twist.RotateVector(V.Normal);
                Tangents[I].TangentX=Twist.RotateVector(V.Tangent.TangentX);
            }
        }
        Wing->UpdateMeshSection(1,Positions,Normals,{},{},Tangents);
    }

    void Pose(const wf::J& Row,double Time,wf::Mode Mode)
    {
        Seen=true;
        if(!Body.IsValid()) return;
        Cockpit(Mode);
        const double Pitch=Row["pitch"].n(),Rad=FMath::DegreesToRadians(Pitch);
        const double Down=FMath::Clamp(Row["gear"].n(),0.,1.), AGL=Row["agl"].n();
        const auto Phase=Row["phase"].s();
        const double Speed=Row["speed"].n();
        const bool Running=Phase!="parked";
        // The original tilt compensation holds a tandem bogie level until
        // the aft axle has left the runway. Sample the lowest tread facet.
        const double Level=Rig->Tandem?Rad*Down*(1.-FMath::SmoothStep(0.,3.,AGL)):0.;
        const double S=FMath::Sin(Rad-Level), C=FMath::Cos(Rad-Level);
        double Low=Tread.IsEmpty()?0.:100.;
        for(const auto& V:Tread) Low=FMath::Min(Low,V.X*S+V.Y*C);
        const FVector Axle(Rig->Axle.X,0.,Rig->Axle.Y);
        Low+=Axle.X*(FMath::Sin(Rad)-S)+Axle.Z*(FMath::Cos(Rad)-C);
        const FVector Position(Row["x"].n(),Row["y"].n(),AGL-Low*Down);
        const FRotator Rotation(Pitch,Row["yaw"].n(),Row["bank"].n());
        Body->SetRelativeLocationAndRotation(Position*100.,Rotation);
        Exhaust.Update(Body.Get(),Rig->Type,Phase,Row["speed"].n(4.),AGL,Time,Mode);
        for(int32 I=0;I<3;++I)
        {
            auto* Mesh=Legs[I].Get();
            if(!Mesh) continue;
            if(Mesh->IsVisible()!=(Down>.001)) Mesh->SetVisibility(Down>.001,true);
            if(Down<=.001) continue;
            const FLeg& Leg=Rig->Legs[I];
            const double Slide=1.-FMath::SmoothStep(.06,I?1.:.8,Down);
            // Reflect the source Y-up axis into the Unreal Z-up basis.
            const FQuat Fold(Leg.Axis,-Leg.Angle*(1.-Down));
            const FQuat Tilt(FVector::RightVector,I?Level:0.);
            const FVector Offset=Leg.Pivot+Slide*Leg.Slide+
                Fold.RotateVector(Axle-Tilt.RotateVector(Axle)-Leg.Pivot);
            Mesh->SetRelativeLocationAndRotation(Offset*100.,Fold*Tilt);
        }
        if(Down>.001)
        {
            const double Travel=Row["wheelTravel"].n();
            for(auto& Hub:Hubs) if(Hub.Mesh.IsValid())
                Hub.Mesh->SetRelativeRotation(FRotator(-FMath::Fmod(Travel*Hub.DegreesPerMetre,360.),0.,0.));
        }
        Flaps(Phase=="final"?Down:Phase=="rollout"?FMath::SmoothStep(12.,43.,Speed):
              Phase=="roll"?.52*FMath::SmoothStep(0.,24.,Speed):Phase=="climb"?.52*Down:0.);
        AnimateLamps(Body.Get(),Running,Time+Row["offset"].n());
        Lamp(Legs[0].Get(),Side,Running && Down>.8);
        for(int32 I=0;I<Rig->HubCount;++I)
        {
            auto* Rotor=Rotors[I].Get();
            if(!Rotor) continue;
            const double T=Running?Time:0.;
            const double Angle=Rig->HubCount==1?-.59*T:.44*I+T*(38.+.021*I);
            const double Turn=FMath::RadiansToDegrees(FMath::Fmod(Angle,2.*UE_DOUBLE_PI));
            Rotor->SetRelativeRotation(Rig->HubCount==1?FRotator(0.,Turn,0.):FRotator(0.,0.,Turn));
            if(Rig->HubCount==4) WatchArt::ExposePropeller(Rotor,TEXT("sweep_kc130"),Running);
        }
    }

    void Release()
    {
        if(!Body.IsValid()) return;
        // Departed traffic leaves the stage before a full scene teardown.
        // The render proxy has its own copy. Drop the private CPU buffers
        // after unregistering, without waiting for a later garbage collection.
        const auto Retire=[](USceneComponent* Part)
        {
            if(!IsValid(Part)) return;
            auto* Mesh=Cast<UProceduralMeshComponent>(Part);
            if(Mesh && Mesh->GetCollisionEnabled()==ECollisionEnabled::NoCollision)
            {
                if(Mesh->IsRegistered()) Mesh->UnregisterComponent();
                for(int32 I=0;I<Mesh->GetNumSections();++I)
                    if(auto* Section=Mesh->GetProcMeshSection(I)) Section->Reset();
            }
            Part->DestroyComponent();
        };
        TArray<USceneComponent*> Children;
        Body->GetChildrenComponents(true,Children);
        for(auto* Child:Children) Retire(Child);
        Retire(Body.Get());
    }
};

void Update(FFlightWorld& World,const wf::J& Rows,double Time,wf::Mode Mode)
{
    auto* Root=World.Root();
    if(!Root) return;
    struct FLayer
    {
        TWeakObjectPtr<AActor> Root;
        TMap<FString,FVisit> Planes;
    };
    static TArray<FLayer> Layers;
    Layers.RemoveAll([](const FLayer& Layer){ return !Layer.Root.IsValid(); });
    auto* Group=Layers.FindByPredicate([&](const FLayer& Layer){ return Layer.Root.Get()==Root; });
    if(!Group)
    {
        Group=&Layers.AddDefaulted_GetRef();
        Group->Root=Root;
    }
    for(auto& Pair:Group->Planes) Pair.Value.Seen=false;
    for(const auto& Row:Rows.items())
    {
        const FString Type=Row["type"].str();
        for(const auto& Rig:Rigs)
        {
            if(Type!=Rig.Type) continue;
            auto& Plane=Group->Planes.FindOrAdd(Row["id"].str());
            if(!Plane.Rig) Plane.Create(Root,Rig);
            Plane.Pose(Row,Time,Mode);
            if(Mode==wf::Mode::EO && Plane.Body.IsValid() && !Plane.Body->bHiddenInGame)
                World.ShadeAirframe(Type,Row["x"].n(),Row["y"].n(),Row["yaw"].n(),Row["agl"].n(-1.));
            break;
        }
    }
    for(auto It=Group->Planes.CreateIterator();It;++It)
    {
        if(It.Value().Seen) continue;
        It.Value().Release();
        It.RemoveCurrent();
    }
}
}
