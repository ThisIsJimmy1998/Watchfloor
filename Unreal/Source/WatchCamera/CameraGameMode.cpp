#include "CameraGameMode.h"
#include "WatchGlobe.h"
#include "SensorPass.h"
#include "Async/ParallelFor.h"
#include "Components/DirectionalLightComponent.h"
#include "Components/SceneCaptureComponent2D.h"
#include "Engine/TextureRenderTarget2D.h"
#include "Engine/World.h"
#include "Materials/MaterialInstanceDynamic.h"
#include "ProceduralMeshComponent.h"
#include "Serialization/JsonReader.h"
#include "Serialization/JsonSerializer.h"
#include "Misc/FileHelper.h"
#include "Misc/Paths.h"
#include "HAL/FileManager.h"
#include "TextureResource.h"

namespace
{
    // Native files are authored at game scale. The browser uses +Y up, Unreal +Z up.
    struct FSample
    {
        float X, Y, Z;
        int8 NX, NY, NZ;
        uint8 Radar, R, G, B, Heat, Roughness, Metal, Reserved[2];
    };
    static_assert(sizeof(FSample) == 24);
    constexpr int32 VertexLimit = 1900000;
    constexpr int32 PoolLimit = 420;
    // Keep recently hidden scenery through a short telephoto inspection.
    // Live and hidden sections share the same vertex budget.
    constexpr uint64 KeepFrames = 60;

    template<typename T>
    T* CameraComponent(AActor* Owner)
    {
        T* Component = NewObject<T>(Owner);
        Owner->AddInstanceComponent(Component);
        Component->SetMobility(EComponentMobility::Movable);
        Component->RegisterComponent();
        return Component;
    }

    template<int32 Count>
    bool Numbers(const FJsonObject& Data, const TCHAR* Key, double (&Values)[Count], bool Projection = false)
    {
        const TArray<TSharedPtr<FJsonValue>>* Source;
        if (!Data.TryGetArrayField(Key, Source) || Source->Num() != Count) return false;
        for (int32 I = 0; I < Count; ++I)
        {
            // The two image offsets include range times the satellite
            // shear. At high magnification these can exceed 1e8 even
            // when the lens is aimed directly at the site centre.
            const double Limit = Projection && (I == 12 || I == 13) ? 1.e11 : 1.e8;
            if (!(*Source)[I]->TryGetNumber(Values[I]) || !FMath::IsFinite(Values[I]) ||
                FMath::Abs(Values[I]) > Limit) return false;
        }
        return true;
    }

    // Each surface gets a linear RGB triplet and its two sensor tones.
    // Shipping boxes and bundled materials have one slot, trucks have two.
    template<int32 Count>
    bool ReadPaint(const FJsonObject& Object, TArray<uint8>& Paint)
    {
        double Channels[Count];
        if (!Numbers(Object, TEXT("paint"), Channels)) return false;
        Paint.Reserve(Count);
        for (const double Channel : Channels)
            Paint.Add(static_cast<uint8>(FMath::Clamp(Channel, 0., 255.)));
        return true;
    }

    FVector Axis(const double* M) { return FVector(M[0], M[2], M[1]); }

    // Scale back from the authored metre dimensions to the tree space
    // used by the original canopy shader. The transform carries tree size.
    double CrownScale(const FString& Key)
    {
        if (Key.StartsWith(TEXT("coco_"))) return .1;
        if (Key.StartsWith(TEXT("talisay_"))) return .216;
        if (Key.StartsWith(TEXT("thicket_"))) return .304;
        return 0.;
    }

    bool IsWash(const FString& Id)
    {
        return Id == TEXT("wash_bow") || Id == TEXT("wash_side") || Id == TEXT("wash_stern");
    }

    FString MeshPath(const FString& Exchange, const FString& Id)
    {
        // Browser mesh IDs are SHA-256. Short names select only local baked
        // files in Content/Models, never paths submitted by a client.
        if (Id.Len() >= 2 && Id.Len() <= 32)
        {
            for (TCHAR C : Id)
                if (!(C >= 'a' && C <= 'z') && !(C >= '0' && C <= '9') && C != '_') return {};
            return FPaths::ProjectContentDir() / TEXT("Models") / (Id + TEXT(".wfr"));
        }
        if (Id.Len() != 64) return {};
        for (TCHAR C : Id) if (!FChar::IsHexDigit(C)) return {};
        return Exchange / TEXT("meshes") / (Id + TEXT(".wfr"));
    }
}

ACameraGameMode::ACameraGameMode()
{
    DefaultPawnClass = nullptr;
    PrimaryActorTick.bCanEverTick = true;
    PrimaryActorTick.bStartWithTickEnabled = true;
}

void ACameraGameMode::BeginPlay()
{
    Super::BeginPlay();
    Exchange = FPaths::ProjectSavedDir() / TEXT("Exchange");
    FParse::Value(FCommandLine::Get(), TEXT("Exchange="), Exchange);
    IFileManager::Get().MakeDirectory(*Exchange, true);
    UMaterialInterface* Master = LoadObject<UMaterialInterface>(nullptr, TEXT("/Game/Camera/M_Sensor.M_Sensor"));
    UMaterialInterface* Foam = LoadObject<UMaterialInterface>(nullptr, TEXT("/Game/Camera/M_Wash.M_Wash"));
    if (!Master || !Foam) { SetActorTickEnabled(false); return; }
    // The first paused image may stay on screen indefinitely. Wait once
    // at startup so that it never uses the default fallback material.
    Master->EnsureIsComplete();
    Foam->EnsureIsComplete();
    Stage = GetWorld()->SpawnActor<AActor>();
    Surface = UMaterialInstanceDynamic::Create(Master, this);
    Wash = UMaterialInstanceDynamic::Create(Foam, this);
    if (UMaterialInterface* Exposure = LoadObject<UMaterialInterface>(nullptr, TEXT("/Game/Camera/M_Rotor.M_Rotor")))
    {
        Exposure->EnsureIsComplete();
        Rotor = UMaterialInstanceDynamic::Create(Exposure, this);
    }
    // The sea is optional. Older content bundles still support solid captures.
    if (UMaterialInterface* Ocean = LoadObject<UMaterialInterface>(nullptr, TEXT("/Game/Camera/M_Sea.M_Sea")))
    {
        Ocean->EnsureIsComplete();
        SeaMaterial = UMaterialInstanceDynamic::Create(Ocean, this);
        Sea = CameraComponent<UProceduralMeshComponent>(Stage);
        Sea->SetVisibleInSceneCaptureOnly(true);
        Sea->SetCollisionEnabled(ECollisionEnabled::NoCollision);
        Sea->SetCastShadow(false);
        Sea->SetVisibility(false);
        Sea->SetMaterial(0, SeaMaterial.Get());
    }
    Sun = CameraComponent<UDirectionalLightComponent>(Stage);
    Sun->SetDynamicShadowCascades(4);
    Sun->SetCascadeDistributionExponent(1.f);
    Sun->SetShadowDistanceFadeoutFraction(.001f);
    Sun->SetShadowBias(.35f);
    Sun->SetShadowSlopeBias(.4f);
    Capture = CameraComponent<USceneCaptureComponent2D>(this);
    Capture->bCaptureEveryFrame = false;
    Capture->bCaptureOnMovement = false;
    Capture->bAlwaysPersistRenderingState = true;
    Capture->bUseCustomProjectionMatrix = true;
    Capture->CaptureSource = ESceneCaptureSource::SCS_SceneColorHDR;
    Capture->ShowFlags.SetAtmosphere(false);
    Capture->ShowFlags.SetFog(false);
    Capture->ShowFlags.SetMotionBlur(false);
    Capture->ShowFlags.SetTemporalAA(false);
    Target = NewObject<UTextureRenderTarget2D>(this);
    Target->ClearColor = FLinearColor(0, 0, 0, 1);
    Capture->TextureTarget = Target;
    UE_LOG(LogTemp, Display, TEXT("WatchCamera exchange at %s"), *Exchange);
}

bool ACameraGameMode::Populate(UProceduralMeshComponent* Part, const FString& Key, const TArray<uint8>& Paint)
{
    const FString Path = MeshPath(Exchange, Key);
    const int64 Size = Path.IsEmpty() ? -1 : IFileManager::Get().FileSize(*Path);
    if (Size < 12 || Size > 24*1024*1024) return false;
    TArray<uint8> Raw;
    if (!FFileHelper::LoadFileToArray(Raw, *Path) || Raw.Num() != Size ||
        FMemory::Memcmp(Raw.GetData(), "WFR1", 4)) return false;
    int32 N, Indices;
    FMemory::Memcpy(&N, Raw.GetData()+4, 4);
    FMemory::Memcpy(&Indices, Raw.GetData()+8, 4);
    if (N < 3 || N > VertexLimit || Indices < 0 || Indices > 3000000 ||
        (Indices ? Indices : N)%3 || 12LL + N*24LL + Indices*4LL != Size) return false;

    TArray<FVector> Points, Normals;
    TArray<FColor> Colors;
    TArray<FVector2D> Sensor, Finish, RockXY, RockZ;
    const bool Stone = Key.StartsWith(TEXT("riprap_")) || Key.StartsWith(TEXT("coral_")) || Key.StartsWith(TEXT("headland_"));
    const double Tree = CrownScale(Key);
    // The last two WFR1 bytes on native ground identify the substrate
    // and (on natural beaches) the normalised cross-shore position.
    const uint8 Terrain = Key.Len() == 64 ? Raw[12 + STRUCT_OFFSET(FSample, Reserved)] : 0;
    if (Terrain > 19) return false;
    // Both inland surfaces use the wooded side of the coastal material.
    // Keep shore distance negative so no noise crest can expose sand.
    const bool Skyline = Terrain == 16;
    const bool Inland = Skyline || Terrain == 17;
    const bool AirfieldWorks = Terrain == 18;
    const bool Hangar = Terrain == 19;
    const double FinishKind = Hangar ? -2. : AirfieldWorks ? -1. : Inland ? 3. :
        Terrain ? 2. + Terrain : Tree > 0. ? 2. : Stone ? 1. : 0.;
    const bool LampTags = Key.Len() == 64 && !Terrain;
    const bool Breaker = IsWash(Key);
    // A running propeller uses byte 20 for blade coverage. Do not
    // substitute an opaque disc if the optional material is absent.
    const bool Spinning = LampTags && Raw[12 + STRUCT_OFFSET(FSample, Reserved) + 1] == 13;
    if (Spinning && !Rotor) return false;
    // Wet streaks stay fixed to each asset when it moves or the camera
    // recentres. The extra UV channels already exist on each proc vertex.
    RockXY.Reserve(N);
    RockZ.Reserve(N);
    TArray<int32> Triangles;
    const bool Afloat = Key.StartsWith(TEXT("workboat")) || Key.StartsWith(TEXT("destroyer")) || Key.StartsWith(TEXT("trawler")) ||
        Key.StartsWith(TEXT("camel_")) || Key == TEXT("pneumatic") ||
        Key == TEXT("amphib") || Key == TEXT("caisson") || Key == TEXT("dredger") || Key == TEXT("ssbn") || Key == TEXT("ssn");
    Points.Reserve(N); Normals.Reserve(N); Colors.Reserve(N); Sensor.Reserve(N); Finish.Reserve(N);
    for (int32 I = 0; I < N; ++I)
    {
        FSample V;
        FMemory::Memcpy(&V, Raw.GetData()+12+I*24, 24);
        if (Spinning && (V.Reserved[0] || V.Reserved[1] != 13)) return false;
        const FVector Position(V.X, V.Z, V.Y);
        if (Position.ContainsNaN() || Position.GetAbsMax() > 1.e6) return false;
        // The water surface covers submerged geometry at the waterline.
        if (Afloat && Position.Z < 0.)
            Points.Emplace(Position.X*100., Position.Y*100., 0.);
        else Points.Add(Position * 100.);
        Normals.Add(FVector(V.NX, V.NZ, V.NY).GetSafeNormal());
        // Slot zero retains the authored glass, straps and hardware.
        const int32 Offset = (int32(V.Reserved[0])-1)*5;
        if (Offset >= 0 && Offset+5 <= Paint.Num())
        {
            V.R = (V.R * Paint[Offset] + 127) / 255;
            V.G = (V.G * Paint[Offset+1] + 127) / 255;
            V.B = (V.B * Paint[Offset+2] + 127) / 255;
            V.Radar = Paint[Offset+3];
            V.Heat = Paint[Offset+4];
        }
        Colors.Emplace(V.R, V.G, V.B, V.Roughness);
        Sensor.Emplace(V.Radar / 255., V.Heat / 255.);
        Finish.Emplace(V.Metal / 255., FinishKind);
        RockXY.Emplace(Position.X, Position.Y);
        // Unused on ordinary solids. Keep emitter tags negative so
        // foliage scale and beach coordinates retain their full range.
        const int32 Tag = LampTags ? V.Reserved[1] : 0;
        const double Detail = Tag >= 9 && Tag <= 12 ? -Tag : Tree;
        RockZ.Emplace(Position.Z, Hangar ? double(V.Reserved[1]) : Inland ? -1. : Terrain ? V.Reserved[1] / 255. : Detail);
    }
    Triangles.SetNumUninitialized(Indices ? Indices : N);
    if (Indices) FMemory::Memcpy(Triangles.GetData(), Raw.GetData()+12+24*N, Indices*4);
    for (int32 I = 0; I < Triangles.Num(); ++I)
    {
        if (!Indices) Triangles[I] = I;
        if (Triangles[I] < 0 || Triangles[I] >= N) return false;
    }
    Part->CreateMeshSection(0, Points, Triangles, Normals, Sensor, Finish, RockXY, RockZ, Colors, {}, false);
    // Foam receives light, but its lace must never cast opaque bars.
    // A recycled slot can next hold an ordinary solid hull.
    Part->SetCastShadow(!Breaker && !Spinning && !Skyline);
    Part->SetMaterial(0, Spinning ? Rotor.Get() : Breaker ? Wash.Get() : Surface.Get());
    return true;
}

bool ACameraGameMode::PrepareSea(const FJsonObject& View)
{
    // Centre, span, tangent point and curvature, then six shader vectors.
    double O[30];
    if (!Sea || !SeaMaterial || !Numbers(View, TEXT("ocean"), O)) return false;
    const double Span = O[2], K = O[5];
    if (Span < 1. || Span > 4.e6 || K < 0. || K > 1.e-5 ||
        FMath::Abs(O[0]) > 1.e7 || FMath::Abs(O[1]) > 1.e7 ||
        FMath::Abs(O[3]) > 1.e7 || FMath::Abs(O[4]) > 1.e7) return false;
    const double DX = FMath::Abs(O[0]-O[3]) + Span*.5;
    const double DZ = FMath::Abs(O[1]-O[4]) + Span*.5;
    if (K*(DX*DX+DZ*DZ) > 1.e6 ||
        FMath::Abs(O[6]) > 1.01 || FMath::Abs(O[7]) > 1.01 ||
        O[8] < 0. || O[8] > 200. || O[9] < 0. || O[9] > 5. ||
        FMath::Abs(O[10]) > 5. || O[11] < 0. || O[11] > 1. ||
        FMath::Abs(O[12]) > 100.) return false;
    for (int32 I = 14; I < 30; ++I)
        if (FMath::Abs(O[I]) > 1000.) return false;

    if (FMemory::Memcmp(SeaGrid, O, sizeof(SeaGrid)) != 0)
    {
        // Keep the mesh local and centre it with the component transform.
        // Procedural mesh UVs are half precision. Multiples of 1/128 store
        // exactly, even for a footprint hundreds of kilometres across.
        constexpr int32 Cells = 128, Stride = Cells + 1;
        TArray<FVector> Points, Normals;
        TArray<FVector2D> UV;
        Points.Reserve(Stride*Stride);
        Normals.Init(FVector::UpVector, Stride*Stride);
        UV.Reserve(Stride*Stride);
        for (int32 J = 0; J <= Cells; ++J)
        {
            const double V = double(J)/Cells, Z = (V-.5)*Span;
            for (int32 I = 0; I <= Cells; ++I)
            {
                const double U = double(I)/Cells, X = (U-.5)*Span;
                const double Fall = K*(FMath::Square(O[0]+X-O[3]) + FMath::Square(O[1]+Z-O[4]));
                Points.Emplace(100.*X, 100.*Z, -100.*(Fall+.2));
                UV.Emplace(U,V);
            }
        }
        Sea->SetWorldLocation(FVector(O[0]*100., O[1]*100., 0.));
        if (Sea->GetNumSections() == 0)
        {
            TArray<int32> Triangles;
            Triangles.Reserve(Cells*Cells*6);
            for (int32 J = 0; J < Cells; ++J)
                for (int32 I = 0; I < Cells; ++I)
                {
                    const int32 A = J*Stride+I, B = A+Stride;
                    Triangles.Append({A, B, A+1, B, B+1, A+1});
                }
            Sea->CreateMeshSection(0, Points, Triangles, Normals, UV, {}, {}, false);
        }
        else Sea->UpdateMeshSection(0, Points, Normals, UV, {}, {});
        FMemory::Memcpy(SeaGrid, O, sizeof(SeaGrid));
        SeaMaterial->SetVectorParameterValue(TEXT("Domain"), FLinearColor(O[0],O[1],Span,0.));
    }
    static const FName Parameters[] = { TEXT("Wind"), TEXT("Weather"), TEXT("Train0"),
                                        TEXT("Train1"), TEXT("Train2"), TEXT("Train3") };
    int32 Offset = 6;
    for (const FName& Parameter : Parameters)
    {
        SeaMaterial->SetVectorParameterValue(Parameter,
            FLinearColor(O[Offset],O[Offset+1],O[Offset+2],O[Offset+3]));
        Offset += 4;
    }
    return true;
}

void ACameraGameMode::Tick(float Delta)
{
    Super::Tick(Delta);
    const double Now = FPlatformTime::Seconds();
    if (Now >= NextHeartbeat)
    {
        const FString Heartbeat = Exchange / TEXT("ready.tmp");
        if (FFileHelper::SaveStringToFile(TEXT("WatchCamera/2"), *Heartbeat, FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM))
            IFileManager::Get().Move(*(Exchange / TEXT("ready.txt")), *Heartbeat, true, true);
        NextHeartbeat = Now + 2.;
    }
    const FString File = Exchange / TEXT("view.json");
    if (IFileManager::Get().FileSize(*File) <= 0) return;
    // Take each request once. The service serializes clients and publishes by rename.
    const FString Reading = Exchange / TEXT("reading.json");
    if (!IFileManager::Get().Move(*Reading, *File, true, true)) return;
    FString Raw;
    if (IFileManager::Get().FileSize(*Reading) > 1024*1024 || !FFileHelper::LoadFileToString(Raw, *Reading)) return;
    TSharedPtr<FJsonObject> View;
    if (!FJsonSerializer::Deserialize(TJsonReaderFactory<>::Create(Raw), View) || !View) return;
    int32 Seq;
    if (!View->TryGetNumberField(TEXT("seq"), Seq) || Seq <= 0 || Seq == LastSeq) return;
    LastSeq = Seq;
    Render(View);
}

void ACameraGameMode::Render(const TSharedPtr<FJsonObject>& View)
{
    int32 W, H;
    double C[16], Q[16], Light[3], Tint[3], Power, Ambient;
    FString Mode;
    const TArray<TSharedPtr<FJsonValue>>* Objects;
    if (!View->TryGetNumberField(TEXT("width"), W) || !View->TryGetNumberField(TEXT("height"), H) ||
        W < 16 || H < 16 || W > 1920 || H > 1920 || W*H > 2100000 ||
        !Numbers(*View, TEXT("camera"), C) || !Numbers(*View, TEXT("projection"), Q, true) ||
        !Numbers(*View, TEXT("sun"), Light) || !Numbers(*View, TEXT("tint"), Tint) ||
        !View->TryGetNumberField(TEXT("power"), Power) || !View->TryGetNumberField(TEXT("ambient"), Ambient) ||
        !View->TryGetStringField(TEXT("mode"), Mode) ||
        !View->TryGetArrayField(TEXT("objects"), Objects) || Objects->Num() > PoolLimit ||
        Axis(C+8).IsNearlyZero() || Axis(C+4).IsNearlyZero()) return;
    ++Frame;
    // Source clip -w..w to reversed Z, preserving the original asymmetric crop.
    // Camera-forward is -z in Three, +z in Unreal's projection space.
    FMatrix P;
    for (int32 I = 0; I < 4; ++I)
    {
        const double Scale = I == 2 ? -1. : I == 3 ? 100. : 1.;
        for (int32 J = 0; J < 4; ++J)
            P.M[I][J] = Scale * (J == 2 ? .5 * (Q[I*4+3]-Q[I*4+2]) : Q[I*4+J]);
    }
    if (FMath::Abs(P.Determinant()) < 1.e-20 || P.M[0][0] <= 0 || P.M[1][1] <= 0) return;
    Capture->SetWorldLocationAndRotation(Axis(C+12)*100., FRotationMatrix::MakeFromXZ(-Axis(C+8), Axis(C+4)).Rotator());
    Capture->FOVAngle = FMath::Clamp(float(FMath::RadiansToDegrees(2.*FMath::Atan(1./P.M[0][0]))), .05f, 165.f);
    const float Sensor = Mode == TEXT("EO") ? 0.f : Mode == TEXT("IR") ? 2.f : 1.f;
    Surface->SetScalarParameterValue(TEXT("Sensor"), Sensor);
    if (Rotor)
    {
        Rotor->SetScalarParameterValue(TEXT("Sensor"), Sensor);
        Rotor->SetScalarParameterValue(TEXT("Sky"), FMath::Clamp(Ambient, 0., 10.));
    }
    Surface->SetScalarParameterValue(TEXT("Sky"), FMath::Clamp(Ambient, 0., 10.));
    double ShoreClock = 0.;
    View->TryGetNumberField(TEXT("shoreClock"), ShoreClock);
    Surface->SetScalarParameterValue(TEXT("BeachClock"), FMath::Clamp(ShoreClock, -256., 256.));
    Wash->SetScalarParameterValue(TEXT("Sky"), FMath::Clamp(Ambient, 0., 10.));
    // The capture component serves all collectors. Reset the wet film
    // on every request, including dry, non-optical and legacy packets.
    FLinearColor Film(0.f,0.f,0.f,0.f), Impacts(0.f,0.f,0.f,0.f);
    FVector Observer = FVector::UpVector;
    double R[8];
    if (Mode == TEXT("EO") && Numbers(*View, TEXT("precipitation"), R) &&
        R[0] >= 0. && R[0] <= 1. && R[1] >= 0. && R[1] <= 1. &&
        R[2] >= 0. && R[2] <= 1. && FMath::Abs(R[3]) <= 256. &&
        FMath::Abs(R[4]) <= 256. && FMath::IsNearlyEqual(Axis(R+5).SizeSquared(), 1., .002))
    {
        Film = FLinearColor(FMath::Max(R[0],R[1]), R[1], R[2], 0.);
        Impacts = FLinearColor(R[3], R[4], 0., 0.);
        Observer = Axis(R+5).GetSafeNormal();
    }
    Surface->SetVectorParameterValue(TEXT("RainFilm"), Film);
    Surface->SetVectorParameterValue(TEXT("RainImpact"), Impacts);
    double GroundFill = 0.;
    View->TryGetNumberField(TEXT("groundFill"), GroundFill);
    Surface->SetVectorParameterValue(TEXT("Observer"), FLinearColor(Observer.X, Observer.Y, Observer.Z, FMath::Clamp(GroundFill,0.,1.)));
    // Reset on every capture. Earlier clients and non-optical views
    // must never inherit light from a previous night exposure.
    double L[2];
    FLinearColor Lamps(0.f, 0.f, 0.f, 0.f);
    if (Mode == TEXT("EO") && Numbers(*View, TEXT("lamps"), L) &&
        L[0] >= 0. && L[0] <= 1. && L[1] >= 0. && L[1] < 3600.)
    {
        Lamps = FLinearColor(L[0], L[1], Film.B, 0.f);
    }
    Surface->SetVectorParameterValue(TEXT("SurfaceLights"), Lamps);

    Sun->SetIntensity(FMath::Clamp(Power, 0., 10.));
    Sun->SetLightColor(FLinearColor(Tint[0], Tint[1], Tint[2]));
    Sun->SetWorldRotation((-Axis(Light)).Rotation());
    Sun->SetCastShadows(Mode != TEXT("IR"));

    // Telescope cameras can be tens of kilometres from a 60 m subject.
    // Fit the cascade interval to the submitted scene instead of spending
    // most of the shadow atlas on space between the camera and the ground.
    const FVector Eye = Capture->GetComponentLocation();
    const FVector Forward = Capture->GetForwardVector();
    double Nearest = TNumericLimits<double>::Max(), Farthest = 0., ShadowEnd = 0.;
    TArray<UProceduralMeshComponent*, TInlineAllocator<4>> Rotors;
    int32 LiveVertices = 0, Submitted = 0;
    for (const auto& Value : *Objects)
    {
        const TSharedPtr<FJsonObject>* Object;
        FString Key;
        double M[16];
        if (!Value->TryGetObject(Object) || !(*Object)->TryGetStringField(TEXT("id"), Key) ||
            !Numbers(**Object, TEXT("m"), M)) continue;
        // Colour is part of the pool identity, never part of the file
        // path. A slew or a rewind can change the order of parked trucks.
        TArray<uint8> Paint;
        FString MeshKey = Key;
        if (Key == TEXT("delivery_box") || Key == TEXT("delivery_tarp"))
        {
            if (!ReadPaint<10>(**Object, Paint)) continue;
        }
        else if (Key.StartsWith(TEXT("stock_")) || Key == TEXT("freight_40") || Key == TEXT("freight_20"))
        {
            if (!ReadPaint<5>(**Object, Paint)) continue;
        }
        if (!Paint.IsEmpty())
        {
            MeshKey += TEXT("#");
            MeshKey += BytesToHex(Paint.GetData(), Paint.Num());
        }
        int32 Slot = INDEX_NONE, Oldest = INDEX_NONE;
        for (int32 I = 0; I < Pool.Num(); ++I)
        {
            if (LastUsed[I] == Frame) continue;
            if (MeshKeys[I] == MeshKey) { Slot = I; break; }
            if (Oldest == INDEX_NONE || LastUsed[I] < LastUsed[Oldest]) Oldest = I;
        }
        if (Slot == INDEX_NONE)
        {
            if (Pool.Num() < PoolLimit && (Oldest == INDEX_NONE ||
                (!MeshKeys[Oldest].IsEmpty() && LastUsed[Oldest]+KeepFrames >= Frame)))
            {
                Slot = Pool.Add(CameraComponent<UProceduralMeshComponent>(Stage));
                Pool[Slot]->SetVisibleInSceneCaptureOnly(true);
                Pool[Slot]->SetCollisionEnabled(ECollisionEnabled::NoCollision);
                MeshKeys.AddDefaulted();
                LastUsed.Add(0);
            }
            else Slot = Oldest;
            if (Slot == INDEX_NONE || !Populate(Pool[Slot], Key, Paint)) continue;
            MeshKeys[Slot] = MeshKey;
        }
        auto* Part = Pool[Slot].Get();
        LiveVertices += Part->GetProcMeshSection(0)->ProcVertexBuffer.Num();
        if (LiveVertices > VertexLimit) break;
        LastUsed[Slot] = Frame;
        const FVector X = Axis(M), Y = Axis(M+8), Z = Axis(M+4);
        const FVector Scale(X.Size(), Y.Size(), Z.Size());
        if (Scale.GetMin() <= 0.000001 || Scale.GetMax() > 1.e5) { Part->SetVisibility(false); continue; }
        Part->SetWorldTransform(FTransform(FRotationMatrix::MakeFromXZ(X, Z).ToQuat(), Axis(M+12)*100., Scale));
        if (IsWash(Key))
        {
            double Flow[3];
            if (Mode != TEXT("EO") || !Numbers(**Object, TEXT("flow"), Flow))
            {
                Part->SetVisibility(false);
                continue;
            }
            // Strength, advected phase and stable per-hull phase offset.
            Part->SetCustomPrimitiveDataVector3(0, FVector(
                FMath::Clamp(Flow[0],0.,1.), FMath::Clamp(Flow[1],0.,256.), FMath::Clamp(Flow[2],0.,1.)));
        }
        else if (CrownScale(Key) > 0.)
        {
            // The instance pool is reused between samples. Clear any old
            // gust when returning to a stationary lens or to still air.
            double Canopy[8];
            const bool Valid = Numbers(**Object, TEXT("crown"), Canopy);
            auto ValueAt = [&](int32 Index, double Limit, double Fallback = 0.) {
                return Valid ? FMath::Clamp(Canopy[Index], -Limit, Limit) : Fallback;
            };
            Part->SetCustomPrimitiveDataVector3(0, FVector(ValueAt(0,2.,1.), ValueAt(1,2.,1.), ValueAt(2,2.,1.)));
            Part->SetCustomPrimitiveDataVector3(4, FVector(ValueAt(3,200.), ValueAt(4,200.), ValueAt(5,1.e5)));
            Part->SetCustomPrimitiveDataVector2(8, FVector2D(ValueAt(6,30.), ValueAt(7,30.)));
        }
        else if (Key.Len() == 64 && (*Object)->HasField(TEXT("curve")))
        {
            double Curve[4];
            if (!Numbers(**Object,TEXT("curve"),Curve)) return;
            Part->SetCustomPrimitiveDataVector2(4, FVector2D(FMath::Clamp(Curve[0],-.1,.1), FMath::Clamp(Curve[1],-.1,.1)));
            Part->SetCustomPrimitiveDataVector2(8, FVector2D(FMath::Clamp(Curve[2],0.,1.e-5), FMath::Clamp(Curve[3],0.,1.e-5)));
        }
        Part->SetVisibility(true);
        if (Rotor && Part->GetMaterial(0) == Rotor.Get()) Rotors.Add(Part);
        ++Submitted;
        const double Depth = FVector::DotProduct(Part->Bounds.Origin - Eye, Forward);
        const double Extent = FVector::DotProduct(Part->Bounds.BoxExtent, Forward.GetAbs());
        Nearest = FMath::Min(Nearest, Depth - Extent);
        Farthest = FMath::Max(Farthest, Depth + Extent);
        // A skyline tens of kilometres away needs depth, but must not
        // take resolution from the aircraft and buildings on the apron.
        if (Part->CastShadow) ShadowEnd = FMath::Max(ShadowEnd, Depth + Extent);
    }
    int32 Remaining = FMath::Max(0, VertexLimit - LiveVertices);
    for (int32 I = 0; I < Pool.Num(); ++I)
    {
        if (LastUsed[I] == Frame) continue;
        Pool[I]->SetVisibility(false);
        if (MeshKeys[I].IsEmpty()) continue;
        const auto* Section = Pool[I]->GetProcMeshSection(0);
        if (Section && LastUsed[I]+KeepFrames >= Frame && Section->ProcVertexBuffer.Num() <= Remaining)
        {
            Remaining -= Section->ProcVertexBuffer.Num();
        }
        else
        {
            Pool[I]->ClearAllMeshSections();
            MeshKeys[I].Empty();
            LastUsed[I] = 0;
        }
    }

    bool WithDepth = false;
    View->TryGetBoolField(TEXT("depth"), WithDepth);
    int32 Presentation = 0;
    View->TryGetNumberField(TEXT("presentation"), Presentation);
    const bool Native = Presentation == 2;
    bool SensorView = false;
    View->TryGetBoolField(TEXT("sensor"),SensorView);
    SensorView = Native && SensorView;
    // Never present an incomplete batch as evidence. Older raw mesh
    // inspection tools still receive their original linear diagnostic data.
    if (Native && (!WithDepth || Submitted != Objects->Num())) return;
    WithDepth = WithDepth && Submitted == Objects->Num();
    const bool WithSea = WithDepth && Mode == TEXT("EO") && PrepareSea(*View);
    if (Sea) Sea->SetVisibility(WithSea);

    // For a finite reversed-Z perspective only adjust the depth column.
    // Keep every visible bounding box, the asymmetric satellite shear,
    // image-space projection, and the original near/far limits intact.
    if (Farthest > 0. && P.M[2][2] < 0. && P.M[3][2] > 0. &&
        FMath::IsNearlyEqual(P.M[2][3], 1.) && FMath::IsNearlyZero(P.M[3][3]))
    {
        const double Far = -P.M[3][2]/P.M[2][2];
        const double Near = P.M[3][2]/(1. - P.M[2][2]);
        // An oblique look can include nearer water than the first hull.
        // Widen the projection only. The giant sea sheet must never enlarge
        // the shadow cascades or the distance limit for solid pixels.
        double Fit = Nearest;
        if (WithSea)
        {
            const double Depth = FVector::DotProduct(Sea->Bounds.Origin - Eye, Forward);
            Fit = FMath::Min(Fit, Depth - FVector::DotProduct(Sea->Bounds.BoxExtent, Forward.GetAbs()));
        }
        const double Start = FMath::Max(Near, Fit - 2500.);
        if (Start < Far && Start > Near)
        {
            P.M[2][2] = Start/(Start - Far);
            P.M[3][2] = -Far*P.M[2][2];
        }
    }
    Capture->CustomProjectionMatrix = P;
    Sun->SetDynamicShadowDistanceMovableLight(float(FMath::Clamp(ShadowEnd * 1.002 + 5000., 10000., 1.e8)));

    // Read colour and depth together. The depth channel is in centimetres.
    // A half float overflows beyond 655 metres.
    const EPixelFormat Format = WithDepth ? PF_A32B32G32R32F : PF_FloatRGBA;
    Capture->CaptureSource = WithDepth ? SCS_SceneColorSceneDepth : SCS_SceneColorHDR;
    if (Target->SizeX != W || Target->SizeY != H || Target->GetFormat() != Format)
    {
        Target->InitCustomFormat(W, H, Format, true);
        Target->UpdateResourceImmediate(true);
    }
    if (Frame <= 4) UE_LOG(LogTemp, Display, TEXT("WatchCamera frame %llu vertices %d position %s direction %s"), Frame, LiveVertices, *Capture->GetComponentLocation().ToString(), *Capture->GetForwardVector().ToString());
    // The next request can jump from a ship to an overhead replay, or
    // replace dock equipment in the same view. Never reuse visibility
    // queries from a different sample to hide newly submitted geometry.
    auto ReadScene = [&](TArray<FLinearColor>& Samples)
    {
        Capture->bCameraCutThisFrame = true;
        Capture->CaptureScene();
        FReadSurfaceDataFlags Flags(RCM_MinMax);
        Flags.SetLinearToGamma(false);
        // Retain absolute radiance across shots, including specular peaks.
        return Target->GameThread_GetRenderTargetResource()->ReadLinearColorPixels(Samples, Flags)
            && Samples.Num() == W*H;
    };
    // Preserve the scene behind a turning blade. Only shots containing
    // rotors need the extra pass. Both use the same frozen camera, clock
    // and projection, including on a backwards satellite seek.
    TArray<FLinearColor> Pixels, Blades;
    for (auto* Part : Rotors) Capture->HideComponent(Part);
    const bool ValidScene = ReadScene(Pixels);
    if (!Rotors.IsEmpty()) Capture->ClearHiddenComponents();
    if (!ValidScene) return;
    if (WithDepth && !Rotors.IsEmpty())
    {
        const auto PreviousMode = Capture->PrimitiveRenderMode;
        Capture->PrimitiveRenderMode = ESceneCapturePrimitiveRenderMode::PRM_UseShowOnlyList;
        for (auto* Part : Rotors) Capture->ShowOnlyComponent(Part);
        const bool ValidBlades = ReadScene(Blades);
        Capture->ClearShowOnlyComponents();
        Capture->PrimitiveRenderMode = PreviousMode;
        if (!ValidBlades) return;
    }
    TArray<uint8> Reply;
    Reply.SetNumUninitialized(4 + (WithDepth ? 8 : 4)*Pixels.Num());
    FMemory::Memcpy(Reply.GetData(), &LastSeq, 4);
    // The clear value is reconstructed at the far plane. Exclude it
    // using the bounds of the objects actually submitted to this lens.
    const double Clip = P.M[2][2] < 0. ? -P.M[3][2]/P.M[2][2] : TNumericLimits<double>::Max();
    const double Limit = FMath::Min(Farthest + 500., Clip * .999998);
    if (Native && View->HasField(TEXT("globe")) && !WatchGlobe::Shade(*View, W, H, Pixels)) return;
    if (SensorView && !WatchSensor::Resolve(*View,W,H,Limit,C,Q,Light,WithSea,Pixels,Blades)) return;
    // Encode independent strips directly into their final slots. The camera
    // and UObject state stay on the game thread. Each worker writes just
    // its own colour, depth and coverage byte before the frame is published.
    constexpr int32 StripPixels = 128 * 1024;
    const int32 StripCount = FMath::DivideAndRoundUp(Pixels.Num(), StripPixels);
    TArray<uint8, TInlineAllocator<16>> Coverage;
    Coverage.SetNumUninitialized(StripCount);
    uint8* const Image = Reply.GetData() + 4;
    ParallelFor(StripCount, [&](int32 Strip)
    {
        const int32 First = Strip * StripPixels;
        const int32 End = FMath::Min(First + StripPixels, Pixels.Num());
        uint8* Out = Image + 4*First;
        uint8* Distances = WithDepth ? Out + 4*Pixels.Num() : nullptr;
        bool Covered = false;
        for (int32 I = First; I < End; ++I)
        {
            const FLinearColor& Linear = Pixels[I];
            if (Native)
            {
                const bool Visible = Linear.A > 0.f && (SensorView || Linear.A < Limit);
                const float Metres = Visible ? Linear.A*.01f : 0.f;
                FMemory::Memcpy(Distances, &Metres, sizeof(Metres));
                Distances += sizeof(Metres);
                const FColor RGB = Linear.ToFColor(true);
                *Out++ = RGB.R; *Out++ = RGB.G; *Out++ = RGB.B;
                *Out++ = (Visible || SensorView) ? 255 : 0;
                Covered |= Visible || SensorView;
                continue;
            }
            const bool SeaPixel = WithSea && Linear.R >= 16.f && Linear.R <= 17.f &&
                Linear.G >= 16.f && Linear.G <= 17.f && Linear.B >= 16.f && Linear.B <= 17.f;
            if (!Blades.IsEmpty())
            {
                const FLinearColor& Blade = Blades[I];
                // A nearer strut or spinner occludes the exposure. Blend in
                // linear light over a native surface. For sky or wave data
                // pass coverage on to the lens with the blade's own depth.
                const bool Solid = !SeaPixel && Linear.A > 0.f && Linear.A < Limit;
                if (Blade.B > .5f && Blade.G > .006f && Blade.A > 0.f && Blade.A < Limit &&
                    (!Solid || Blade.A < Linear.A))
                {
                    const float Opacity = FMath::Clamp(Blade.G, 0.f, 1.f);
                    const FLinearColor Pigment(Blade.R, Blade.R, Blade.R);
                    const FColor Pixel = (Solid ? FMath::Lerp(Linear, Pigment, Opacity) : Pigment).ToFColor(false);
                    const float Metres = Blade.A * .01f;
                    FMemory::Memcpy(Distances, &Metres, sizeof(float));
                    Distances += sizeof(float);
                    *Out++ = Pixel.R; *Out++ = Pixel.G; *Out++ = Pixel.B;
                    *Out++ = Solid ? 255 : FMath::Clamp(FMath::RoundToInt(Opacity*255.f), 2, 254);
                    Covered = true;
                    continue;
                }
            }
            // M_Sea occupies a reserved HDR band. Hardware depth has already
            // selected the nearest surface. Only visible water gets alpha 1
            // and zero depth, leaving browser terrain and hulls in front of it.
            if (SeaPixel)
            {
                *Out++ = uint8(FMath::RoundToInt((Linear.R - 16.f)*255.f));
                *Out++ = uint8(FMath::RoundToInt((Linear.G - 16.f)*255.f));
                *Out++ = uint8(FMath::RoundToInt((Linear.B - 16.f)*255.f));
                *Out++ = 1;
                FMemory::Memzero(Distances, sizeof(float));
                Distances += sizeof(float);
                Covered = true;
                continue;
            }
            const FColor Pixel = Linear.ToFColor(false);
            if (WithDepth)
            {
                const float Metres = Linear.A > 0.f && Linear.A < Limit ? Linear.A * .01f : 0.f;
                Covered |= Metres > 0.f;
                FMemory::Memcpy(Distances, &Metres, sizeof(Metres));
                Distances += sizeof(Metres);
                *Out++ = Metres ? Pixel.R : 0; *Out++ = Metres ? Pixel.G : 0;
                *Out++ = Metres ? Pixel.B : 0; *Out++ = Metres ? 255 : 0;
            }
            else
            {
                *Out++ = Pixel.R; *Out++ = Pixel.G; *Out++ = Pixel.B; *Out++ = 255 - Pixel.A;
            }
        }
        Coverage[Strip] = Covered ? 1 : 0;
    });
    if (WithDepth && !Coverage.Contains(1)) Reply.SetNum(4 + 4*Pixels.Num(), EAllowShrinking::No);
    const FString Pending = Exchange / TEXT("rendering.tmp");
    if (FFileHelper::SaveArrayToFile(Reply, *Pending))
        IFileManager::Get().Move(*(Exchange / TEXT("frame.bin")), *Pending, true, true);
}
