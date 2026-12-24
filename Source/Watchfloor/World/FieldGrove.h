#pragma once

#include "CoreMinimal.h"
#include "Components/InstancedStaticMeshComponent.h"
#include "Engine/StaticMesh.h"
#include "GameFramework/Actor.h"
#include "Materials/MaterialInterface.h"
#include "MeshDescription.h"
#include "Misc/FileHelper.h"
#include "Misc/Paths.h"
#include "StaticMeshAttributes.h"
#include "StaticMeshResources.h"

// Each species is submitted once. The same instances are used during rollout,
// climb and recovery, with screen-size LOD selection by Unreal for each eye.
class FFieldGrove
{
public:
    enum EPlant : int32 { Broadleaf, Laurel, Olive, Almond, Coconut, Brush, Reeds, Straw, Count };
    void Plant(EPlant Species, FVector Base, double Heading, double Width, double Height)
    {
        Instances[Species].Emplace(FRotator(0.,Heading,0.).Quaternion(), Base*100., FVector(Width,Width,Height));
    }

    void Submit(AActor* Stage, UMaterialInterface* Material)
    {
        if(!Stage || !Material) return;
        // Distances are upper bounds for tiny blades and the extra foreground
        // palms. Broadleaf forest uses progressively lighter canopy silhouettes.
        const FSpecies Species[Count]={
            // The distant meshes are 48 triangles each. Individual fans
            // appear once the crown spans about 50 pixels at 900p.
            {TEXT("Foliage/branch_0"), TEXT("Foliage/crown_0"), .079f, 0, TEXT("Foliage/crown_4"), .023f},
            {TEXT("Foliage/branch_1"), TEXT("Foliage/crown_1"), .079f, 0, TEXT("Foliage/crown_5"), .023f},
            {TEXT("Foliage/branch_2"), TEXT("Foliage/crown_2"), .079f, 0, TEXT("Foliage/crown_6"), .023f},
            {TEXT("Models/talisay_a"), TEXT("Foliage/crown_3"), .072f, 0},
            {TEXT("Models/coco_a"), TEXT("Foliage/frond"), .063f, 0},
            {TEXT("Models/thicket_a"), TEXT("Foliage/shrub"), .068f, 0},
            {TEXT("Foliage/tussock_0"), nullptr, 0.f, 17200},
            {TEXT("Foliage/tussock_1"), nullptr, 0.f, 14400}
        };
        int32 Trees=0,Tufts=0;
        for(int32 I=0;I<Count;++I)
        {
            if(Instances[I].IsEmpty()) continue;
            UStaticMesh* Mesh=Build(Stage,Material,Species[I]);
            if(!Mesh)
            {
                UE_LOG(LogTemp,Error,TEXT("Failed to load departure foliage %s"),Species[I].Name);
                continue;
            }
            auto* Component=NewObject<UInstancedStaticMeshComponent>(Stage);
            Stage->AddInstanceComponent(Component);
            Component->SetupAttachment(Stage->GetRootComponent());
            Component->SetMobility(EComponentMobility::Movable);
            Component->SetCanEverAffectNavigation(false);
            Component->SetCollisionEnabled(ECollisionEnabled::NoCollision);
            Component->SetStaticMesh(Mesh);
            Component->SetCastShadow(I<Reeds);
            if(Species[I].Cull>0)
                Component->SetCullDistances(Species[I].Cull*3/4,Species[I].Cull);
            Component->AddInstances(Instances[I],false,false,false);
            Component->RegisterComponent();
            if(I<Reeds) Trees+=Instances[I].Num(); else Tufts+=Instances[I].Num();
        }
        UE_LOG(LogTemp,Display,TEXT("Watchfloor vegetation: %d trees and shrubs, %d grass clumps"),Trees,Tufts);
    }

private:
    TArray<FTransform> Instances[Count];
    struct FSpecies
    {
        const TCHAR* Name;
        const TCHAR* Proxy;
        float Transition;
        int32 Cull;
        const TCHAR* Horizon=nullptr;
        float HorizonTransition=0.f;
    };
    struct FVertex
    {
        float X,Up,Right;
        int8 NX,NUp,NRight;
        uint8 Radar,R,G,B,Heat,Roughness,Metal,Slot,Light;
    };
    static_assert(sizeof(FVertex)==24);

    // Import the same WFR1 local positions and optical channels as WatchArt.
    // The static mesh path stores vertex colours through an sRGB conversion.
    static bool Decode(FMeshDescription& Data,const TCHAR* Name,FName Slot)
    {
        TArray<uint8> Blob;
        const FString Path=FPaths::ProjectContentDir()/TEXT("Art")/(FString(Name)+TEXT(".wfr"));
        if(!FFileHelper::LoadFileToArray(Blob,*Path) || Blob.Num()<12 ||
           FMemory::Memcmp(Blob.GetData(),"WFR1",4)) return false;
        int32 Vertices,Indices;
        FMemory::Memcpy(&Vertices,Blob.GetData()+4,4);
        FMemory::Memcpy(&Indices,Blob.GetData()+8,4);
        if(Vertices<3 || Vertices>50000 || Indices<3 || Indices>150000 ||
           Indices%3 || 12+Vertices*24+Indices*4!=Blob.Num()) return false;
        FStaticMeshAttributes Attr(Data);
        Attr.Register();
        Data.ReserveNewVertices(Vertices);
        Data.ReserveNewVertexInstances(Vertices);
        Data.ReserveNewTriangles(Indices/3);
        const FPolygonGroupID Group=Data.CreatePolygonGroup();
        Attr.GetPolygonGroupMaterialSlotNames()[Group]=Slot;
        auto Positions=Attr.GetVertexPositions();
        auto Normals=Attr.GetVertexInstanceNormals();
        auto Tangents=Attr.GetVertexInstanceTangents();
        auto Signs=Attr.GetVertexInstanceBinormalSigns();
        auto Colors=Attr.GetVertexInstanceColors();
        auto UV=Attr.GetVertexInstanceUVs();
        UV.SetNumChannels(3);
        const uint8* Cursor=Blob.GetData()+12;
        for(int32 I=0;I<Vertices;++I)
        {
            FVertex V;
            FMemory::Memcpy(&V,Cursor,sizeof(V));
            Cursor+=sizeof(V);
            const FVector3f P(V.X,V.Right,V.Up);
            const FVector3f Normal=FVector3f(V.NX,V.NRight,V.NUp).GetSafeNormal();
            if(P.ContainsNaN() || P.GetAbsMax()>100.f || Normal.IsNearlyZero()) return false;
            const FVertexID Id=Data.CreateVertex();
            Positions[Id]=P*100.f;
            const FVertexInstanceID Corner=Data.CreateVertexInstance(Id);
            Normals[Corner]=Normal;
            const FVector3f Guide=FMath::Abs(Normal.X)<.9f ? FVector3f(1,0,0) : FVector3f(0,1,0);
            Tangents[Corner]=(Guide-Normal*FVector3f::DotProduct(Guide,Normal)).GetSafeNormal();
            Signs[Corner]=1.f;
            const FLinearColor Tint=FLinearColor::FromSRGBColor(FColor(V.R,V.G,V.B,V.Roughness));
            Colors[Corner]=FVector4f(Tint.R,Tint.G,Tint.B,Tint.A);
            // Keep trunk and bark opaque even at the edge of a leaf mask.
            UV.Set(Corner,0,FVector2f(V.Slot==1 ? 4.f : 5.f,0.f));
            UV.Set(Corner,1,FVector2f(P.X,P.Y));
            UV.Set(Corner,2,FVector2f(P.Z,1.f));
        }
        for(int32 I=0;I<Indices;I+=3)
        {
            FVertexInstanceID Tri[3];
            for(auto& K:Tri)
            {
                int32 Number;
                FMemory::Memcpy(&Number,Cursor,4);
                Cursor+=4;
                if(Number<0 || Number>=Vertices) return false;
                K=FVertexInstanceID(Number);
            }
            Data.CreateTriangle(Group,Tri);
        }
        return true;
    }

    static UStaticMesh* Build(AActor* Stage,UMaterialInterface* Material,const FSpecies& Species)
    {
        const FName Slot(TEXT("Foliage"));
        FMeshDescription NearMesh,FarMesh,HorizonMesh;
        if(!Decode(NearMesh,Species.Name,Slot)) return nullptr;
        TArray<const FMeshDescription*> Levels{&NearMesh};
        if(Species.Proxy)
        {
            if(!Decode(FarMesh,Species.Proxy,Slot)) return nullptr;
            Levels.Add(&FarMesh);
        }
        if(Species.Horizon)
        {
            if(!Decode(HorizonMesh,Species.Horizon,Slot)) return nullptr;
            Levels.Add(&HorizonMesh);
        }
        UStaticMesh* Mesh=NewObject<UStaticMesh>(Stage,NAME_None,RF_Transient);
        Mesh->GetStaticMaterials().Emplace(Material,Slot);
        UStaticMesh::FBuildMeshDescriptionsParams Settings;
        Settings.bFastBuild=true;
        Settings.bCommitMeshDescription=false;
        Settings.bMarkPackageDirty=false;
        if(!Mesh->BuildFromMeshDescriptions(Levels,Settings)) return nullptr;
        if(Species.Proxy)
            Mesh->GetRenderData()->ScreenSize[1].Default=Species.Transition;
        if(Species.Horizon)
            Mesh->GetRenderData()->ScreenSize[2].Default=Species.HorizonTransition;
        return Mesh;
    }
};
