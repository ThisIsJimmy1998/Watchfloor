#include "WatchArt.h"
#include "GameFramework/Actor.h"
#include "Materials/MaterialInterface.h"
#include "Materials/MaterialInstanceDynamic.h"
#include "UObject/UObjectGlobals.h"
#include "Misc/FileHelper.h"
#include "Misc/Paths.h"
#include "ProceduralMeshComponent.h"

namespace
{
#include "VisitorGlass.inl"
#include "ShoreFinish.inl"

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
                              Asset == TEXT("tower_andersen") ||
                              Asset == TEXT("farm_tank") || Asset.StartsWith(TEXT("reef_")) ||
                              Asset.StartsWith(TEXT("shelter_")) || Asset.StartsWith(TEXT("workshop_"));
        // Negative UV0.x values select optical finishes. Keep the original
        // roughness, alloy, radar, thermal and cabin-light bytes untouched.
        const bool ReefUAV=Asset.StartsWith(TEXT("reef_uav_"));
        const bool Airframe=Asset.StartsWith(TEXT("blue_")) || Asset.StartsWith(TEXT("visit_")) ||
            Asset.StartsWith(TEXT("flyby_")) || Asset.StartsWith(TEXT("dragon")) || ReefUAV ||
            Asset==TEXT("falcon") || Asset==TEXT("transport");
        const bool Naval=Asset.StartsWith(TEXT("destroyer")) || Asset.StartsWith(TEXT("amphib")) ||
            Asset.StartsWith(TEXT("ssbn")) || Asset==TEXT("ssn") || Asset==TEXT("submarine");
        const bool Work=Asset.StartsWith(TEXT("trawler")) || Asset.StartsWith(TEXT("workboat")) ||
            Asset==TEXT("dredger");
        const bool Staging=Asset==TEXT("dock_staging");
        const double Kind = Airframe ? (ReefUAV ? -1.25 : -1.) :
            Tree ? 5. : Asset == TEXT("windsock") ? 6. : Building ? 7. : 0.;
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
            const bool Hull = (Source.Slot & 128) != 0;
            double Finish=Kind;
            if (!Hull && Source.Light==9) Finish=9.;
            else if (Airframe && Source.Roughness<=40) Finish=-5.; // canopy, glazing and sensor lenses
            else if (Naval || Work || (Hull && !Staging))
            {
                const uint8 Coat=Source.Slot & 127;
                if (Hull ? Coat==2 : Source.Roughness<56) Finish=-5.;
                else if (Hull && Coat>=3) Finish=-4.; // net, canvas or timber
                else Finish=Naval ? -2. : -3.;
            }
            V.UV0 = FVector2D(Finish, Source.Metal / 255.);
            V.UV1 = FVector2D(P.X, P.Y);
            // Retain pane level in the model-space flag's fractional
            // bits. The material still reads the original [1,1.5) band.
            V.UV2 = FVector2D(P.Z, 1. + (Hull ? Source.Light / 1024. : 0.));
            V.UV3 = FVector2D(Source.Radar / 255., Source.Heat / 255.);
            Section.SectionLocalBox += V.Position;
        }
        Section.ProcIndexBuffer.SetNumUninitialized(Indices);
        FMemory::Memcpy(Section.ProcIndexBuffer.GetData(), Bytes.GetData() + 12 + Vertices*24, Indices*4);
        for (uint32 I : Section.ProcIndexBuffer) if (I >= Vertices) return false;
        if(Asset==TEXT("ex_sam"))
            return WatchShore::Bind(Section,WatchShore::BatteryCount,WatchShore::BatteryBands,WatchShore::BatteryEdges,true);
        if(Asset==TEXT("ex_laser"))
            return WatchShore::Bind(Section,WatchShore::LaserCount,WatchShore::LaserBands,WatchShore::LaserEdges,false);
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
    // Preserve both sections on a cache hit, even when a second aircraft
    // arrives during a first one's departure. Never copy its sensor mode.
    const bool Fighter=Asset==TEXT("visit_f16") || Asset==TEXT("visit_f22") || Asset==TEXT("visit_f35");
    FProcMeshSection Decoded,Pane;
    const FProcMeshSection* Glass=Fighter && Existing.IsValid()?Existing->GetProcMeshSection(CockpitSlot):nullptr;
    const FProcMeshSection* Section = Existing.IsValid() ? Existing->GetProcMeshSection(0) : nullptr;
    if (!Section)
    {
        if (!ReadModel(Asset, Decoded))
        {
            UE_LOG(LogTemp, Error, TEXT("Missing or invalid Watchfloor model %s"), *Asset);
            return nullptr;
        }
        if(Fighter && SeparateCockpit(Decoded,Pane)) Glass=&Pane;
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
    // A cached wing or propeller may have its base section concealed.
    // New components always start with their original geometry visible.
    if (!Section->bSectionVisible) Part->SetMeshSectionVisible(0,true);
    Part->SetCastShadow(true);
    // Share the stage's weather and clock from the first rendered frame,
    // including moving parts that copy section zero for the lamp overlays.
    UMaterialInterface* Surface=FindObjectFast<UMaterialInstanceDynamic>(Owner,StageSurface());
    if (!Surface)
    {
        // Studio and standalone models retain their dry, neutral finish.
        static TWeakObjectPtr<UMaterialInterface> Dry;
        if (!Dry.IsValid())
        {
            Dry=LoadObject<UMaterialInterface>(nullptr,TEXT("/Game/Art/M_Solid.M_Solid"));
            if (Dry.IsValid()) Dry->EnsureIsComplete();
        }
        Surface=Dry.Get();
    }
    if (Surface) Part->SetMaterial(0,Surface);
    if(Glass && !Glass->ProcIndexBuffer.IsEmpty())
    {
        Part->SetProcMeshSection(CockpitSlot,*Glass);
        if(Surface) Part->SetMaterial(CockpitSlot,Surface);
    }
    Part->RegisterComponent();
    Existing = Part;
    return Part;
}

void WatchArt::ExposePropeller(UProceduralMeshComponent* Rotor,const TCHAR* Sweep,bool Running)
{
    if(!Rotor) return;
    if(Running && Rotor->GetNumSections()<2)
    {
        // Four immutable blade skins. Decode each once on the game thread
        // instead of reading a KC-130's file for each of its four engines.
        // Never retain a component or the owning stage across a transition.
        static TMap<FString,FProcMeshSection> Skins;
        static TSet<FString> Unavailable;
        const FString Name(Sweep);
        if(Unavailable.Contains(Name)) return;
        static TWeakObjectPtr<UMaterialInterface> Film;
        if(!Film.IsValid())
        {
            Film=LoadObject<UMaterialInterface>(nullptr,TEXT("/Game/Art/M_Propeller.M_Propeller"));
            if(Film.IsValid()) Film->EnsureIsComplete();
        }
        const FProcMeshSection* Skin=Skins.Find(Name);
        if(!Skin && Film.IsValid())
        {
            FProcMeshSection Decoded;
            if(ReadModel(Name,Decoded)) Skin=&Skins.Add(Name,MoveTemp(Decoded));
        }
        if(!Skin || !Film.IsValid())
        {
            // A damaged package keeps its original blades. Do not block
            // rendering with a filesystem lookup and error every frame.
            Unavailable.Add(Name);
            UE_LOG(LogTemp,Error,TEXT("Watchfloor propeller exposure unavailable for %s"),Sweep);
            return;
        }
        Rotor->SetMaterial(1,Film.Get());
        Rotor->SetProcMeshSection(1,*Skin);
    }
    // Hiding only the blade section keeps the model's own phase, axial
    // offset and all parent motion. The swept volume casts no solid disc.
    if(Rotor->IsMeshSectionVisible(0)==Running)
    {
        Rotor->SetMeshSectionVisible(0,!Running);
        Rotor->SetCastShadow(!Running);
    }
    if(Rotor->GetNumSections()>1 && Rotor->IsMeshSectionVisible(1)!=Running)
        Rotor->SetMeshSectionVisible(1,Running);
}
