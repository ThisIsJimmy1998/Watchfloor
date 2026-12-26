#pragma once

#include "CoreMinimal.h"
#include "Components/InstancedStaticMeshComponent.h"
#include "Engine/GameInstance.h"
#include "Engine/StaticMesh.h"
#include "Engine/Texture2D.h"
#include "GameFramework/Actor.h"
#include "Materials/Material.h"
#include "Materials/MaterialInstanceDynamic.h"
#include "Materials/MaterialInterface.h"
#include "MeshDescription.h"
#include "Misc/FileHelper.h"
#include "Misc/Paths.h"
#include "StaticMeshAttributes.h"
#include "StaticMeshResources.h"
#include "TextureResource.h"

// Each species is submitted once. The same instances are used during rollout,
// climb and recovery, with screen-size LOD selection by Unreal for each eye.
class FFieldGrove
{
public:
    enum EPlant : int32 { Broadleaf, Laurel, Olive, Almond, Coconut, Brush, Reeds, Straw, Count };
    void Plant(EPlant Species, FVector Base, double Heading, double Width, double Height,
               double Spread=1.,double Lean=0.)
    {
        Instances[Species].Emplace(FRotator(Lean,Heading,0.).Quaternion(), Base*100.,
            FVector(Width*Spread,Width/Spread,Height));
    }

    // A soft, local loss of skylight beneath the actual crown footprints.
    // Sun shadows still follow the watch clock and are cast by the meshes.
    // Keep the original texel spacing. Basa's wider valley needs 13.5 MiB
    // for the full canopy plus the outer tree belts. Other fields use 4.5.
    void ShadeGround(UMaterialInstanceDynamic* Ground,int32 Field) const
    {
        if(!Ground) return;
        const int32 NX=Field==0?4608:3072,NY=Field==0?3072:1536;
        constexpr float RadiusM[]={5.5f,4.1f,5.2f,4.4f,3.7f,3.1f};
        static_assert(UE_ARRAY_COUNT(RadiusM)==Reeds);
        const float Pitch=Field==0 ? 3.f : 2.f;
        const float Left=Field==0 ? -2688.f : Field==1 ? -1240.f : -648.f;
        const float Top=-NY*Pitch*.5f;
        // A supplied source array triggers an immediate texture upload in
        // UE 5.9. Fill the final G8 mip in place and submit it only once.
        UTexture2D* Map=UTexture2D::CreateTransient(NX,NY,PF_G8);
        if(!Map)
        {
            UE_LOG(LogTemp,Error,TEXT("Watchfloor canopy shade allocation failed"));
            return;
        }
        auto& Mip=Map->GetPlatformData()->Mips[0];
        auto* Mask=static_cast<uint8*>(Mip.BulkData.Lock(LOCK_READ_WRITE));
        FMemory::Memset(Mask,255,NX*NY);
        int32 Painted=0;
        for(int32 I=0;I<Reeds;++I)
        for(const auto& Tree:Instances[I])
        {
            const FVector P=Tree.GetTranslation();
            const float U=(float(P.X*.01)-Left)/Pitch-.5f;
            const float V=(float(P.Y*.01)-Top)/Pitch-.5f;
            const float Rim=FMath::Min(FMath::Min(U,NX-1-U),FMath::Min(V,NY-1-V));
            if(Rim<=0.f) continue;
            const auto Scale=Tree.GetScale3D();
            const float Radius=RadiusM[I]*float(FMath::Sqrt(Scale.X*Scale.Y));
            const float R=FMath::Max(1.28f,1.46f*Radius/Pitch);
            const float InvR2=1.f/(R*R);
            // Isolated palms transmit more sky than the clustered broadleaves.
            const float Shade=(I==Coconut ? 32.f : I==Brush ? 45.f : 61.f)*
                              FMath::SmoothStep(0.f,68.f,Rim);
            const int32 X0=FMath::Max(1,FMath::CeilToInt(U-R));
            const int32 X1=FMath::Min(NX-2,FMath::FloorToInt(U+R));
            const int32 Y0=FMath::Max(1,FMath::CeilToInt(V-R));
            const int32 Y1=FMath::Min(NY-2,FMath::FloorToInt(V+R));
            for(int32 Y=Y0;Y<=Y1;++Y)
            {
                const float Band=1.f-FMath::Square(Y-V)*InvR2;
                for(int32 X=X0;X<=X1;++X)
                {
                    const float Weight=Band-FMath::Square(X-U)*InvR2;
                    if(Weight<=0.f) continue;
                    uint8& Pixel=Mask[Y*NX+X];
                    Pixel=uint8(FMath::Max(157,int32(Pixel)-FMath::RoundToInt(Shade*Weight*Weight)));
                }
            }
            ++Painted;
        }
        Mip.BulkData.Unlock();
        if(!Painted) return;
        Map->SRGB=true;
        Map->AddressX=TA_Clamp;
        Map->AddressY=TA_Clamp;
        Map->Filter=TF_Bilinear;
        Map->UpdateResource();
        Ground->SetTextureParameterValue(TEXT("CrownShade"),Map);
        Ground->SetVectorParameterValue(TEXT("CrownFrame"),FLinearColor(Left,Top,NX*Pitch,NY*Pitch));
        Ground->SetScalarParameterValue(TEXT("CrownWeight"),1.f);
        UE_LOG(LogTemp,Display,TEXT("Watchfloor canopy shade %d uses %d crowns at %.1f m"),Field,Painted,Pitch);
    }

    // Once unregistered, the render proxy no longer needs the game-thread
    // matrices. Release them before allocating a replacement landscape.
    static int64 Retire(AActor* Stage)
    {
        int64 Bytes=0;
        TInlineComponentArray<UInstancedStaticMeshComponent*> Parts;
        Stage->GetComponents(Parts);
        for(auto* Part:Parts)
        {
            if(!IsValid(Part) || !Part->ComponentHasTag(TEXT("WatchfloorGrove"))) continue;
            if(Part->IsRegistered()) Part->UnregisterComponent();
            Bytes+=Part->PerInstanceSMData.GetAllocatedSize();
            Part->ClearInstances();
        }
        return Bytes;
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
            {TEXT("Foliage/tussock_0"), nullptr, 0.f, 32600},
            {TEXT("Foliage/tussock_1"), nullptr, 0.f, 30200}
        };
        int32 Trees=0,Tufts=0;
        for(int32 I=0;I<Count;++I)
        {
            if(Instances[I].IsEmpty()) continue;
            UStaticMesh* Mesh=SharedMesh(Stage,Material,Species[I],I);
            if(!Mesh)
            {
                UE_LOG(LogTemp,Error,TEXT("Failed to load departure foliage %s"),Species[I].Name);
                continue;
            }
            auto* Component=NewObject<UInstancedStaticMeshComponent>(Stage);
            Component->ComponentTags.Add(TEXT("WatchfloorGrove"));
            Stage->AddInstanceComponent(Component);
            Component->SetupAttachment(Stage->GetRootComponent());
            Component->SetMobility(EComponentMobility::Movable);
            Component->SetCanEverAffectNavigation(false);
            Component->SetCollisionEnabled(ECollisionEnabled::NoCollision);
            Component->SetStaticMesh(Mesh);
            // Field-specific light, wind and weather belong to the instance
            // component, never the shared geometric template.
            Component->SetMaterial(0,Material);
            Component->SetCastShadow(I<Reeds);
            if(Species[I].Cull>0)
                Component->SetCullDistances(Species[I].Cull*3/4,Species[I].Cull);
            Component->AddInstances(Instances[I],false,false,false);
            if(I<Reeds) Trees+=Instances[I].Num(); else Tufts+=Instances[I].Num();
            // AddInstances copies into PerInstanceSMData synchronously.
            Instances[I].Empty();
            Component->RegisterComponent();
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
        // The blade mesh has its own transmission and wind response.
        const float FoliageClass=FCString::Strstr(Name,TEXT("tussock_")) ? 2.f : 1.f;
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
            UV.Set(Corner,2,FVector2f(P.Z,FoliageClass));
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

    // The eight WFR species never vary with the field or the exercise.
    // Keep one of each per game instance. An editor preview with no game
    // instance owns its mesh locally. No stage, MID or tree transforms are
    // retained by the cache.
    static UStaticMesh* SharedMesh(AActor* Stage,UMaterialInterface* Material,
                                   const FSpecies& Species,int32 Index)
    {
        auto* Game=Stage->GetGameInstance();
        const FName Key=Game?FName(TEXT("WatchfloorTreeMesh"),Index+1):NAME_None;
        if(Game)
        {
            if(auto* Existing=FindObjectFast<UStaticMesh>(Game,Key))
                return Existing->GetRenderData()?Existing:nullptr;
        }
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
        UObject* Owner=Game?static_cast<UObject*>(Game):Stage;
        UStaticMesh* Mesh=NewObject<UStaticMesh>(Owner,Key,RF_Transient);
        Mesh->GetStaticMaterials().Emplace(Material->GetMaterial(),Slot);
        UStaticMesh::FBuildMeshDescriptionsParams Settings;
        Settings.bFastBuild=true;
        Settings.bCommitMeshDescription=false;
        Settings.bMarkPackageDirty=false;
        if(!Mesh->BuildFromMeshDescriptions(Levels,Settings)) return nullptr;
        if(Species.Proxy)
            Mesh->GetRenderData()->ScreenSize[1].Default=Species.Transition;
        if(Species.Horizon)
            Mesh->GetRenderData()->ScreenSize[2].Default=Species.HorizonTransition;
        if(Game) Game->RegisterReferencedObject(Mesh);
        UE_LOG(LogTemp,Display,TEXT("Watchfloor prepared foliage mesh %s"),Species.Name);
        return Mesh;
    }
};
