#include "CameraGameMode.h"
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
    if (!Master) { SetActorTickEnabled(false); return; }
    // The first paused image may stay on screen indefinitely. Wait once
    // at startup so that it never uses the default fallback material.
    Master->EnsureIsComplete();
    Stage = GetWorld()->SpawnActor<AActor>();
    Surface = UMaterialInstanceDynamic::Create(Master, this);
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

bool ACameraGameMode::Populate(UProceduralMeshComponent* Part, const FString& Key)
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
    // The last two WFR1 bytes on a native strand identify the sand
    // profile and the normalised cross-shore position respectively.
    const uint8 Beach = Key.Len() == 64 ? Raw[12 + STRUCT_OFFSET(FSample, Reserved)] : 0;
    if (Beach > 2) return false;
    if (Beach || Stone || Tree > 0.) { RockXY.Reserve(N); RockZ.Reserve(N); }
    TArray<int32> Triangles;
    const bool Afloat = Key.StartsWith(TEXT("workboat")) || Key.StartsWith(TEXT("destroyer")) || Key.StartsWith(TEXT("trawler")) ||
        Key.StartsWith(TEXT("camel_")) || Key == TEXT("pneumatic") ||
        Key == TEXT("amphib") || Key == TEXT("caisson") || Key == TEXT("dredger") || Key == TEXT("ssbn") || Key == TEXT("ssn");
    Points.Reserve(N); Normals.Reserve(N); Colors.Reserve(N); Sensor.Reserve(N); Finish.Reserve(N);
    for (int32 I = 0; I < N; ++I)
    {
        FSample V;
        FMemory::Memcpy(&V, Raw.GetData()+12+I*24, 24);
        const FVector Position(V.X, V.Z, V.Y);
        if (Position.ContainsNaN() || Position.GetAbsMax() > 1.e6) return false;
        // The optical sea and wakes stay in the browser's water pass.
        if (Afloat && Position.Z < 0.)
            Points.Emplace(Position.X*100., Position.Y*100., 0.);
        else Points.Add(Position * 100.);
        Normals.Add(FVector(V.NX, V.NZ, V.NY).GetSafeNormal());
        Colors.Emplace(V.R, V.G, V.B, V.Roughness);
        Sensor.Emplace(V.Radar / 255., V.Heat / 255.);
        Finish.Emplace(V.Metal / 255., Beach ? 2. + Beach : Tree > 0. ? 2. : Stone ? 1. : 0.);
        if (Beach || Stone || Tree > 0.)
        {
            RockXY.Emplace(Position.X, Position.Y);
            RockZ.Emplace(Position.Z, Beach ? V.Reserved[1] / 255. : Tree);
        }
    }
    Triangles.SetNumUninitialized(Indices ? Indices : N);
    if (Indices) FMemory::Memcpy(Triangles.GetData(), Raw.GetData()+12+24*N, Indices*4);
    for (int32 I = 0; I < Triangles.Num(); ++I)
    {
        if (!Indices) Triangles[I] = I;
        if (Triangles[I] < 0 || Triangles[I] >= N) return false;
    }
    Part->CreateMeshSection(0, Points, Triangles, Normals, Sensor, Finish, RockXY, RockZ, Colors, {}, false);
    Part->SetMaterial(0, Surface);
    return true;
}

void ACameraGameMode::Tick(float Delta)
{
    Super::Tick(Delta);
    const double Now = FPlatformTime::Seconds();
    if (Now >= NextHeartbeat)
    {
        FFileHelper::SaveStringToFile(TEXT("WatchCamera/1"), *(Exchange / TEXT("ready.txt")));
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
    // WebGL clip -w..w to reversed Z, preserving the original asymmetric crop.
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
    Surface->SetScalarParameterValue(TEXT("Sensor"), Mode == TEXT("EO") ? 0 : Mode == TEXT("IR") ? 2 : 1);
    Surface->SetScalarParameterValue(TEXT("Sky"), FMath::Clamp(Ambient, 0., 10.));
    double ShoreClock = 0.;
    View->TryGetNumberField(TEXT("shoreClock"), ShoreClock);
    Surface->SetScalarParameterValue(TEXT("BeachClock"), FMath::Clamp(ShoreClock, -256., 256.));
    Sun->SetIntensity(FMath::Clamp(Power, 0., 10.));
    Sun->SetLightColor(FLinearColor(Tint[0], Tint[1], Tint[2]));
    Sun->SetWorldRotation((-Axis(Light)).Rotation());
    Sun->SetCastShadows(Mode != TEXT("IR"));

    // Telescope cameras can be tens of kilometres from a 60 m subject.
    // Fit the cascade interval to the submitted scene instead of spending
    // most of the shadow atlas on space between the camera and the ground.
    const FVector Eye = Capture->GetComponentLocation();
    const FVector Forward = Capture->GetForwardVector();
    double Nearest = TNumericLimits<double>::Max(), Farthest = 0.;
    int32 LiveVertices = 0, Submitted = 0;
    for (const auto& Value : *Objects)
    {
        const TSharedPtr<FJsonObject>* Object;
        FString Key;
        double M[16];
        if (!Value->TryGetObject(Object) || !(*Object)->TryGetStringField(TEXT("id"), Key) ||
            !Numbers(**Object, TEXT("m"), M)) continue;
        int32 Slot = INDEX_NONE, Oldest = INDEX_NONE;
        for (int32 I = 0; I < Pool.Num(); ++I)
        {
            if (LastUsed[I] == Frame) continue;
            if (MeshKeys[I] == Key) { Slot = I; break; }
            if (Oldest == INDEX_NONE || LastUsed[I] < LastUsed[Oldest]) Oldest = I;
        }
        if (Slot == INDEX_NONE)
        {
            if (Pool.Num() < PoolLimit && (Oldest == INDEX_NONE || LastUsed[Oldest]+3 >= Frame))
            {
                Slot = Pool.Add(CameraComponent<UProceduralMeshComponent>(Stage));
                Pool[Slot]->SetVisibleInSceneCaptureOnly(true);
                Pool[Slot]->SetCollisionEnabled(ECollisionEnabled::NoCollision);
                MeshKeys.AddDefaulted();
                LastUsed.Add(0);
            }
            else Slot = Oldest;
            if (Slot == INDEX_NONE || !Populate(Pool[Slot], Key)) continue;
            MeshKeys[Slot] = Key;
        }
        auto* Part = Pool[Slot].Get();
        LiveVertices += Part->GetProcMeshSection(0)->ProcVertexBuffer.Num();
        if (LiveVertices > VertexLimit) break;
        LastUsed[Slot] = Frame;
        const FVector X = Axis(M), Y = Axis(M+8), Z = Axis(M+4);
        const FVector Scale(X.Size(), Y.Size(), Z.Size());
        if (Scale.GetMin() <= 0.000001 || Scale.GetMax() > 1.e5) { Part->SetVisibility(false); continue; }
        Part->SetWorldTransform(FTransform(FRotationMatrix::MakeFromXZ(X, Z).ToQuat(), Axis(M+12)*100., Scale));
        if (CrownScale(Key) > 0.)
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
        ++Submitted;
        const double Depth = FVector::DotProduct(Part->Bounds.Origin - Eye, Forward);
        const double Extent = FVector::DotProduct(Part->Bounds.BoxExtent, Forward.GetAbs());
        Nearest = FMath::Min(Nearest, Depth - Extent);
        Farthest = FMath::Max(Farthest, Depth + Extent);
    }
    for (int32 I = 0; I < Pool.Num(); ++I)
    {
        if (LastUsed[I] == Frame) continue;
        Pool[I]->SetVisibility(false);
        if (LastUsed[I]+3 < Frame && !MeshKeys[I].IsEmpty())
        {
            Pool[I]->ClearAllMeshSections();
            MeshKeys[I].Empty();
        }
    }

    // For a finite reversed-Z perspective only adjust the depth column.
    // Keep every visible bounding box, the asymmetric satellite shear,
    // image-space projection, and the original near/far limits intact.
    if (Farthest > 0. && P.M[2][2] < 0. && P.M[3][2] > 0. &&
        FMath::IsNearlyEqual(P.M[2][3], 1.) && FMath::IsNearlyZero(P.M[3][3]))
    {
        const double Far = -P.M[3][2]/P.M[2][2];
        const double Near = P.M[3][2]/(1. - P.M[2][2]);
        const double Start = FMath::Max(Near, Nearest - 2500.);
        if (Start < Far && Start > Near)
        {
            P.M[2][2] = Start/(Start - Far);
            P.M[3][2] = -Far*P.M[2][2];
        }
    }
    Capture->CustomProjectionMatrix = P;
    Sun->SetDynamicShadowDistanceMovableLight(float(FMath::Clamp(Farthest * 1.002 + 5000., 10000., 1.e8)));

    // Use a single colour and depth capture so a move or a replay seek can
    // never pair surfaces with the previous request. The depth channel is
    // in centimetres. A half float overflows beyond 655 metres.
    bool WithDepth = false;
    View->TryGetBoolField(TEXT("depth"), WithDepth);
    // Missing meshes, invalid poses and budget cuts must leave the
    // local fallback intact. Only a full submission can replace it.
    WithDepth = WithDepth && Submitted == Objects->Num();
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
    Capture->bCameraCutThisFrame = true;
    Capture->CaptureScene();
    FReadSurfaceDataFlags Flags(RCM_MinMax);
    Flags.SetLinearToGamma(false);
    // ReadPixels on a float surface normalizes by the brightest specular
    // highlight in each channel. Retain absolute radiance across shots.
    TArray<FLinearColor> Pixels;
    if (!Target->GameThread_GetRenderTargetResource()->ReadLinearColorPixels(Pixels, Flags) || Pixels.Num() != W*H) return;
    TArray<uint8> Reply;
    Reply.SetNumUninitialized(4 + (WithDepth ? 8 : 4)*Pixels.Num());
    FMemory::Memcpy(Reply.GetData(), &LastSeq, 4);
    uint8* Out = Reply.GetData()+4;
    uint8* Distances = Out + 4*Pixels.Num();
    // The clear value is reconstructed at the far plane. Exclude it
    // using the bounds of the objects actually submitted to this lens.
    const double Clip = P.M[2][2] < 0. ? -P.M[3][2]/P.M[2][2] : TNumericLimits<double>::Max();
    const double Limit = FMath::Min(Farthest + 500., Clip * .999998);
    bool Covered = false;
    for (const FLinearColor& Linear : Pixels)
    {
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
    if (WithDepth && !Covered) Reply.SetNum(4 + 4*Pixels.Num(), EAllowShrinking::No);
    const FString Pending = Exchange / TEXT("rendering.tmp");
    if (FFileHelper::SaveArrayToFile(Reply, *Pending))
        IFileManager::Get().Move(*(Exchange / TEXT("frame.bin")), *Pending, true, true);
}
