#include "WatchArt.h"
#include "GameFramework/Actor.h"
#include "Materials/MaterialInterface.h"
#include "Misc/FileHelper.h"
#include "Misc/Paths.h"
#include "ProceduralMeshComponent.h"

namespace
{
    // WFR1 is an indexed triangle list with positions in metres. The source
    // basis is right handed, Y up. Swapping Y and Z gives Unreal winding.
    struct FBakedVertex
    {
        float X, Up, Right;
        int8 NX, NUp, NRight;
        uint8 Radar, R, G, B, Heat, Roughness, Metal, Slot, Light;
    };
    static_assert(sizeof(FBakedVertex) == 24);

    bool ReadModel(const FString& Asset, FProcMeshSection& Section)
    {
        if (Asset.IsEmpty() || Asset.Contains(TEXT("..")) || Asset.Contains(TEXT("/")) ||
            Asset.Contains(TEXT("\\"))) return false;
        const FString Path = FPaths::ProjectContentDir() / TEXT("Art/Models") / (Asset + TEXT(".wfr"));
        TArray<uint8> Bytes;
        if (!FFileHelper::LoadFileToArray(Bytes, *Path) || Bytes.Num() < 12 ||
            FMemory::Memcmp(Bytes.GetData(), "WFR1", 4)) return false;

        uint32 Vertices, Indices;
        FMemory::Memcpy(&Vertices, Bytes.GetData() + 4, 4);
        FMemory::Memcpy(&Indices, Bytes.GetData() + 8, 4);
        if (Vertices < 3 || Vertices > 500000 || Indices < 3 || Indices > 3000000 ||
            Indices % 3 || 12 + Vertices * 24 + Indices * 4 != uint32(Bytes.Num())) return false;

        // UV0.x keeps motion and weathering on the appropriate substrates.
        const bool Tree = Asset == TEXT("palm") || Asset == TEXT("grove") ||
                          Asset.StartsWith(TEXT("talisay_")) || Asset.StartsWith(TEXT("coco_")) ||
                          Asset.StartsWith(TEXT("thicket_"));
        const bool Building = Asset == TEXT("hangar") || Asset == TEXT("tower") ||
                              Asset == TEXT("farm_tank") || Asset.StartsWith(TEXT("reef_")) ||
                              Asset.StartsWith(TEXT("shelter_")) || Asset.StartsWith(TEXT("workshop_"));
        const double Kind = Tree ? 5. : Asset == TEXT("windsock") ? 6. : Building ? 7. : 0.;
        Section.ProcVertexBuffer.Reserve(Vertices);
        for (uint32 I = 0; I < Vertices; ++I)
        {
            FBakedVertex Source;
            FMemory::Memcpy(&Source, Bytes.GetData() + 12 + I*24, 24);
            const FVector P(Source.X, Source.Right, Source.Up);
            if (P.ContainsNaN() || P.GetAbsMax() > 10000.) return false;
            FProcMeshVertex& V = Section.ProcVertexBuffer.AddDefaulted_GetRef();
            V.Position = P * 100.;
            V.Normal = FVector(Source.NX, Source.NRight, Source.NUp).GetSafeNormal();
            if (V.Normal.IsNearlyZero()) return false;
            const FVector Guide = FMath::Abs(V.Normal.X) < .9 ? FVector::ForwardVector : FVector::RightVector;
            V.Tangent = FProcMeshTangent((Guide - V.Normal * FVector::DotProduct(V.Normal, Guide)).GetSafeNormal(), false);
            V.Color = FColor(Source.R, Source.G, Source.B, Source.Roughness);
            V.UV0 = FVector2D(Source.Light == 9 ? 9. : Kind, Source.Metal / 255.);
            V.UV1 = FVector2D(P.X, P.Y);
            V.UV2 = FVector2D(P.Z, 1.);
            V.UV3 = FVector2D(Source.Radar / 255., Source.Heat / 255.);
            Section.SectionLocalBox += V.Position;
        }
        Section.ProcIndexBuffer.SetNumUninitialized(Indices);
        FMemory::Memcpy(Section.ProcIndexBuffer.GetData(), Bytes.GetData() + 12 + Vertices*24, Indices*4);
        for (uint32 I : Section.ProcIndexBuffer) if (I >= Vertices) return false;
        return true;
    }
}

UProceduralMeshComponent* WatchArt::Spawn(AActor* Owner, USceneComponent* Parent, const FString& Asset,
                                          FVector PosMeters, FRotator Rotation, FVector Scale)
{
    check(IsInGameThread());
    if (!IsValid(Owner)) return nullptr;
    // Copy repeated meshes from a live component. This avoids both repeated
    // disk reads on the flight line and retaining a second mesh after teardown.
    static TMap<FString, TWeakObjectPtr<UProceduralMeshComponent>> LiveModels;
    TWeakObjectPtr<UProceduralMeshComponent>& Existing = LiveModels.FindOrAdd(Asset);
    FProcMeshSection Decoded;
    const FProcMeshSection* Section = Existing.IsValid() ? Existing->GetProcMeshSection(0) : nullptr;
    if (!Section)
    {
        if (!ReadModel(Asset, Decoded))
        {
            UE_LOG(LogTemp, Error, TEXT("Missing or invalid Watchfloor model %s"), *Asset);
            return nullptr;
        }
        Section = &Decoded;
    }

    auto* Part = NewObject<UProceduralMeshComponent>(Owner);
    Owner->AddInstanceComponent(Part);
    Part->SetMobility(EComponentMobility::Movable);
    if (!Parent) Parent = Owner->GetRootComponent();
    if (Parent) Part->SetupAttachment(Parent);
    else Owner->SetRootComponent(Part);
    Part->SetRelativeTransform(FTransform(Rotation, PosMeters * 100., Scale));
    Part->SetCollisionEnabled(ECollisionEnabled::NoCollision);
    Part->SetCanEverAffectNavigation(false);
    Part->SetProcMeshSection(0, *Section);
    Part->SetCastShadow(true);
    static TWeakObjectPtr<UMaterialInterface> Surface;
    if (!Surface.IsValid())
    {
        Surface = LoadObject<UMaterialInterface>(nullptr, TEXT("/Game/Art/M_Solid.M_Solid"));
    }
    if (Surface.IsValid()) Part->SetMaterial(0, Surface.Get());
    Part->RegisterComponent();
    Existing = Part;
    return Part;
}
